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
            var depth = this.thickness * 0.8;
            ctx.quadraticCurveTo(-w + depth, 0, -w, h);
        }

        ctx.lineTo(w, h);

        if (rightCurve === 0) {
            ctx.lineTo(w, -h);
        } else if (rightCurve === 1) {
            var depth = this.thickness * 1.5;
            ctx.quadraticCurveTo(w + depth, 0, w, -h);
        } else {
            var depth = this.thickness * 0.8;
            ctx.quadraticCurveTo(w - depth, 0, w, -h);
        }
    }

intersectRay(origin, direction, maxDistance) {
    var d = this.diameter / 2;
    var t = this.thickness;
    var minX = this.position.x - t / 2;
    var maxX = this.position.x + t / 2;
    var minY = this.position.y - d;
    var maxY = this.position.y + d;

    var hits = [];

    if (Math.abs(direction.x) > 1e-8) {
        // Superficie izquierda
        var tLeft = (minX - origin.x) / direction.x;
        if (tLeft > 5.0 && tLeft < maxDistance) {
            var y = origin.y + direction.y * tLeft;
            if (y >= minY && y <= maxY) {
                // Calcular normal basada en la curvatura REAL
                var normal = this.getNormalAtSurface(minX, y, true);
                hits.push({
                    distance: tLeft,
                    point: new Vector2(minX, y),
                    normal: normal,
                    surface: "left"
                });
            }
        }

        // Superficie derecha
        var tRight = (maxX - origin.x) / direction.x;
        if (tRight > 5.0 && tRight < maxDistance) {
            var y = origin.y + direction.y * tRight;
            if (y >= minY && y <= maxY) {
                var normal = this.getNormalAtSurface(maxX, y, false);
                hits.push({
                    distance: tRight,
                    point: new Vector2(maxX, y),
                    normal: normal,
                    surface: "right"
                });
            }
        }
    }

    if (hits.length === 0) return null;

    hits.sort(function(a, b) { return a.distance - b.distance; });
    var hit = hits[0];
    hit.type = "lens_surface";
    hit.object = this;
    hit.lens = this;
    return hit;
}

getNormalAtSurface(x, y, isLeftSurface) {
    var d = this.diameter / 2;
    var R = this.radiusOfCurvature;
    
    // Calcular offset del centro
    var maxD = Math.min(d, R * 0.95);
    var offset = Math.sqrt(Math.max(0, R * R - maxD * maxD));
    
    // Determinar tipo de superficie
    var curve = 0;
    switch (this.lensType) {
        case "biconvex": curve = isLeftSurface ? 1 : 1; break;
        case "biconcave": curve = isLeftSurface ? -1 : -1; break;
        case "plano-convex": curve = isLeftSurface ? 0 : 1; break;
        case "plano-concave": curve = isLeftSurface ? 0 : -1; break;
        case "convex-meniscus": curve = isLeftSurface ? 1 : -1; break;
        case "concave-meniscus": curve = isLeftSurface ? -1 : 1; break;
    }
    
    // Superficie plana
    if (curve === 0) {
        return new Vector2(isLeftSurface ? -1 : 1, 0);
    }
    
    // Calcular centro del círculo
    var centerY = this.position.y;
    var centerX;
    
    if (isLeftSurface) {
        // Superficie izquierda
        if (curve === 1) {
            // Convexa: centro a la DERECHA de la superficie
            centerX = x + offset;
        } else {
            // Cóncava: centro a la IZQUIERDA de la superficie
            centerX = x - offset;
        }
    } else {
        // Superficie derecha
        if (curve === 1) {
            // Convexa: centro a la IZQUIERDA de la superficie
            centerX = x - offset;
        } else {
            // Cóncava: centro a la DERECHA de la superficie
            centerX = x + offset;
        }
    }
    
    // Vector del centro al punto
    var nx = x - centerX;
    var ny = y - centerY;
    
    // Normalizar
    var len = Math.sqrt(nx * nx + ny * ny);
    if (len > 0) {
        nx /= len;
        ny /= len;
    }
    
    return new Vector2(nx, ny);
}
calculateCurvedNormal(x, y, isLeftSurface) {
    var d = this.diameter / 2;
    var R = this.radiusOfCurvature;
    
    // Calcular offset del centro del círculo
    var offset = Math.sqrt(Math.max(0, R * R - d * d));
    var centerX, centerY = this.position.y;
    
    // Determinar tipo de curvatura
    var curve = 0;
    switch (this.lensType) {
        case "biconvex":
            curve = isLeftSurface ? 1 : 1;
            break;
        case "biconcave":
            curve = isLeftSurface ? -1 : -1;
            break;
        case "plano-convex":
            curve = isLeftSurface ? 0 : 1;
            break;
        case "plano-concave":
            curve = isLeftSurface ? 0 : -1;
            break;
        case "convex-meniscus":
            curve = isLeftSurface ? 1 : -1;
            break;
        case "concave-meniscus":
            curve = isLeftSurface ? -1 : 1;
            break;
    }
    
    // Superficie plana: normal horizontal
    if (curve === 0) {
        return new Vector2(isLeftSurface ? -1 : 1, 0);
    }
    
    // Calcular posición del centro del círculo
    if (isLeftSurface) {
        if (curve === 1) {
            // Convexa izquierda: centro a la DERECHA
            centerX = x + offset;
        } else {
            // Cóncava izquierda: centro a la IZQUIERDA
            centerX = x - offset;
        }
    } else {
        if (curve === 1) {
            // Convexa derecha: centro a la IZQUIERDA
            centerX = x - offset;
        } else {
            // Cóncava derecha: centro a la DERECHA
            centerX = x + offset;
        }
    }
    
    // Normal: vector desde el centro hacia el punto
    var nx = x - centerX;
    var ny = y - centerY;
    
    // Normalizar
    var len = Math.sqrt(nx * nx + ny * ny);
    if (len > 0) {
        nx = nx / len;
        ny = ny / len;
    }
    
    return new Vector2(nx, ny);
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