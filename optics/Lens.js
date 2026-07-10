/**
 * Lentes ópticas - Versión final
 */
class Lens extends SceneObject {
    constructor(lensType) {
        var names = {
            "biconvex": "Lente Biconvexa",
            "plano-convex": "Lente Plano-Convexa",
            "convex-meniscus": "Menisco Convexo",
            "biconcave": "Lente Bicóncava",
            "plano-concave": "Lente Plano-Cóncava",
            "concave-meniscus": "Menisco Cóncavo"
        };
        var type = lensType || "biconvex";
        super(names[type] || "Lente");

        this.type = "Lens";
        this.lensType = type;
        this.diameter = 80;
        this.thickness = 10;
        this.radiusOfCurvature = 150;
        this.refractiveIndex = 1.5;
        this.color = this.getDefaultColor();
        this.length = this.diameter;
        this.focalLength = 150;
    }

    getDefaultColor() {
        if (this.lensType === "biconcave" ||
            this.lensType === "plano-concave" ||
            this.lensType === "concave-meniscus") {
            return "#FFAB91";
        }
        return "#81D4FA";
    }

    render(r) {
        var ctx = r.context;
        var z = r.camera.zoom;
        var pos = this.position;
        var d = this.diameter / 2;

        ctx.save();
        ctx.translate(pos.x, pos.y);
        ctx.rotate(this.rotation);

        ctx.fillStyle = this.color + "44";
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 2 / z;

        ctx.beginPath();
        this.drawLensShape(ctx);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.restore();

        if (this.selected) {
            ctx.strokeStyle = "#2196F3";
            ctx.lineWidth = 1 / z;
            ctx.setLineDash([4 / z, 4 / z]);
            ctx.strokeRect(pos.x - d - 10, pos.y - d - 10, (d + 10) * 2, (d + 10) * 2);
            ctx.setLineDash([]);

            var f = this.focalLength;
            var cos = Math.cos(this.rotation);
            var sin = Math.sin(this.rotation);
            ctx.fillStyle = "#FF9800";
            ctx.beginPath();
            ctx.arc(pos.x + f * cos, pos.y + f * sin, 4 / z, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(pos.x - f * cos, pos.y - f * sin, 4 / z, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = "#FFFFFF";
            ctx.font = (11 / z) + "px sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(this.getShortName(), pos.x, pos.y - d - 15 / z);
        }
    }

    drawLensShape(ctx) {
        var h = this.diameter / 2;
        var w = this.thickness / 2;

        var leftCurve = 0;
        var rightCurve = 0;

        switch (this.lensType) {
            case "biconvex":
                leftCurve = 1;
                rightCurve = 1;
                break;
            case "biconcave":
                leftCurve = -1;
                rightCurve = -1;
                break;
            case "plano-convex":
                leftCurve = 0;
                rightCurve = 1;
                break;
            case "plano-concave":
                leftCurve = 0;
                rightCurve = -1;
                break;
            case "convex-meniscus":
                leftCurve = 1;
                rightCurve = -1;
                break;
            case "concave-meniscus":
                leftCurve = -1;
                rightCurve = 1;
                break;
        }

        ctx.moveTo(-w, -h);

        if (leftCurve === 0) {
            ctx.lineTo(-w, h);
        } else if (leftCurve === 1) {
            var depth = this.thickness * 1.5;
            ctx.quadraticCurveTo(-w - depth, 0, -w, h);
        } else {
            // CAMBIO: Menisco cóncavo usa depth mayor para verse más delgado en el centro
            var depth = (this.lensType === "concave-meniscus") ? 
                        this.thickness * 1.8 : this.thickness * 0.8;
            ctx.quadraticCurveTo(-w + depth, 0, -w, h);
        }

        ctx.lineTo(w, h);

        if (rightCurve === 0) {
            ctx.lineTo(w, -h);
        } else if (rightCurve === 1) {
            // CAMBIO: Menisco cóncavo usa depth menor en el lado convexo
            var depth = (this.lensType === "concave-meniscus") ? 
                        this.thickness * 0.6 : this.thickness * 1.5;
            ctx.quadraticCurveTo(w + depth, 0, w, -h);
        } else {
            var depth = this.thickness * 0.8;
            ctx.quadraticCurveTo(w - depth, 0, w, -h);
        }
    }

    intersectRay(origin, direction, maxDistance) {
        var d = this.diameter / 2;
        var t = this.thickness;

        // Transformar a coordenadas locales
        var cos = Math.cos(-this.rotation);
        var sin = Math.sin(-this.rotation);
        var dx = origin.x - this.position.x;
        var dy = origin.y - this.position.y;
        var localOriginX = dx * cos - dy * sin;
        var localOriginY = dx * sin + dy * cos;
        var localDirX = direction.x * cos - direction.y * sin;
        var localDirY = direction.x * sin + direction.y * cos;

        var hits = [];

        // Calcular intersección con superficie izquierda (curva)
        var leftHit = this.intersectCurvedSurface(localOriginX, localOriginY, localDirX, localDirY, true, d, t, maxDistance);
        if (leftHit) hits.push(leftHit);

        // Calcular intersección con superficie derecha (curva)
        var rightHit = this.intersectCurvedSurface(localOriginX, localOriginY, localDirX, localDirY, false, d, t, maxDistance);
        if (rightHit) hits.push(rightHit);

        if (hits.length === 0) return null;

        hits.sort(function(a, b) { return a.distance - b.distance; });
        var hit = hits[0];

        // Convertir punto y normal a coordenadas globales
        hit.point = this.localToWorld(hit.localPoint.x, hit.localPoint.y);
        hit.normal = this.rotateVector(hit.localNormal);

        // Asegurar que la normal apunte CONTRA el rayo
        if (direction.x * hit.normal.x + direction.y * hit.normal.y > 0) {
            hit.normal.x = -hit.normal.x;
            hit.normal.y = -hit.normal.y;
        }

        hit.type = "lens_surface";
        hit.object = this;
        hit.lens = this;
        return hit;
    }

    intersectCurvedSurface(ox, oy, dx, dy, isLeft, d, t, maxDist) {
        var R = this.radiusOfCurvature;
        var surfaceR = R;
        var curve = 0;

        // Determinar curvatura y radio de esta superficie
        switch (this.lensType) {
            case "biconvex":
                curve = 1;
                break;
            case "biconcave":
                curve = -1;
                break;
            case "plano-convex":
                curve = isLeft ? 0 : 1;
                break;
            case "plano-concave":
                curve = isLeft ? 0 : -1;
                break;
            case "convex-meniscus":
                curve = isLeft ? 1 : -1;
                if (!isLeft) surfaceR = R * 1.5;
                break;
            case "concave-meniscus":
                curve = isLeft ? -1 : 1;
                if (!isLeft) surfaceR = R * 0.7;
                break;
        }

        // Superficie plana
        if (curve === 0) {
            var planeX = isLeft ? -t/2 : t/2;
            if (Math.abs(dx) < 1e-8) return null;
            var tHit = (planeX - ox) / dx;
            if (tHit < 0.1 || tHit > maxDist) return null;
            var hitY = oy + dy * tHit;
            if (Math.abs(hitY) > d) return null;
            return {
                distance: tHit,
                localPoint: {x: planeX, y: hitY},
                localNormal: new Vector2(isLeft ? -1 : 1, 0),
                surface: isLeft ? "left" : "right"
            };
        }

        // Superficie curva - calcular centro del círculo
        var centerX, centerY = 0;
        var surfaceMaxD = Math.min(d, surfaceR * 0.95);
        var offset = Math.sqrt(Math.max(0, surfaceR * surfaceR - surfaceMaxD * surfaceMaxD));

        if (isLeft) {
            centerX = curve === 1 ? -t/2 + offset : -t/2 - offset;
        } else {
            centerX = curve === 1 ? t/2 - offset : t/2 + offset;
        }

        // Intersección rayo-círculo
        var ocx = ox - centerX;
        var ocy = oy - centerY;
        var a = dx * dx + dy * dy;
        var b = 2 * (ocx * dx + ocy * dy);
        var c = ocx * ocx + ocy * ocy - surfaceR * surfaceR;
        var discriminant = b * b - 4 * a * c;

        if (discriminant < 0) return null;

        var sqrtDisc = Math.sqrt(discriminant);
        var t1 = (-b - sqrtDisc) / (2 * a);
        var t2 = (-b + sqrtDisc) / (2 * a);

        // Evaluar ambas intersecciones y elegir la correcta
        var tHit = null;
        var bestHitX = null, bestHitY = null;

        // Función para verificar si un punto está sobre el arco visible de la superficie
        var isOnSurfaceArc = function(hx, hy) {
            if (Math.abs(hy) > d) return false;
            if (curve === 1) {
                // Convexa: el arco abulta hacia afuera del borde
                if (isLeft) return hx <= -t/2 + 0.1;
                else return hx >= t/2 - 0.1;
            } else {
                // Cóncava: el arco abulta hacia adentro del borde
                if (isLeft) return hx >= -t/2 - 0.1;
                else return hx <= t/2 + 0.1;
            }
        };

        if (t1 > 0.1 && t1 < maxDist) {
            var x1 = ox + dx * t1;
            var y1 = oy + dy * t1;
            if (isOnSurfaceArc(x1, y1)) {
                tHit = t1; bestHitX = x1; bestHitY = y1;
            }
        }
        if (tHit === null && t2 > 0.1 && t2 < maxDist) {
            var x2 = ox + dx * t2;
            var y2 = oy + dy * t2;
            if (isOnSurfaceArc(x2, y2)) {
                tHit = t2; bestHitX = x2; bestHitY = y2;
            }
        }
        if (tHit === null) return null;

        var hitX = bestHitX;
        var hitY = bestHitY;

        // Calcular normal en el punto de intersección
        var nx = hitX - centerX;
        var ny = hitY - centerY;
        var len = Math.sqrt(nx * nx + ny * ny);
        if (len > 0) {
            nx /= len;
            ny /= len;
        }

        return {
            distance: tHit,
            localPoint: {x: hitX, y: hitY},
            localNormal: new Vector2(nx, ny),
            surface: isLeft ? "left" : "right"
        };
    }

    localToWorld(localX, localY) {
        var cos = Math.cos(this.rotation);
        var sin = Math.sin(this.rotation);
        return new Vector2(
            this.position.x + localX * cos - localY * sin,
            this.position.y + localX * sin + localY * cos
        );
    }

    rotateVector(v) {
        var cos = Math.cos(this.rotation);
        var sin = Math.sin(this.rotation);
        return new Vector2(
            v.x * cos - v.y * sin,
            v.x * sin + v.y * cos
        );
    }

    containsPoint(p) {
        var d = this.diameter / 2;
        var cos = Math.cos(-this.rotation);
        var sin = Math.sin(-this.rotation);
        var dx = p.x - this.position.x;
        var dy = p.y - this.position.y;
        var localX = dx * cos - dy * sin;
        var localY = dx * sin + dy * cos;

        var halfWidth = this.thickness / 2 + d * 0.3;
        return Math.abs(localX) < halfWidth && Math.abs(localY) < d;
    }

    getShortName() {
        var names = {
            "biconvex": "BICONV",
            "plano-convex": "PL-CONV",
            "convex-meniscus": "MEN-CONV",
            "biconcave": "BICONC",
            "plano-concave": "PL-CONC",
            "concave-meniscus": "MEN-CONC"
        };
        return names[this.lensType] || "LENS";
    }

    toJSON() {
        return {
            type: this.type,
            name: this.name,
            position: this.position.toJSON(),
            rotation: this.rotation,
            lensType: this.lensType,
            diameter: this.diameter,
            thickness: this.thickness,
            radiusOfCurvature: this.radiusOfCurvature,
            refractiveIndex: this.refractiveIndex,
            color: this.color
        };
    }
}