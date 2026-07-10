/**
 * Espejos curvos - Cóncavo y Convexo
 * Reflexión con normales curvas para enfoque/desviación correcta
 */
class CurvedMirror extends SceneObject {
    constructor(mirrorType) {
        var names = {
            "concave": "Espejo Cóncavo",
            "convex": "Espejo Convexo"
        };
        var type = mirrorType || "concave";
        super(names[type] || "Espejo");

        this.type = "CurvedMirror";
        this.mirrorType = type;
        this.diameter = 80;
        this.thickness = 6;
        this.radiusOfCurvature = 200;
        this.reflectivity = 0.95;
        this.color = "#B0BEC5";
        this.length = this.diameter;
        this.focalLength = this.radiusOfCurvature / 2;
    }

    render(r) {
        var ctx = r.context;
        var z = r.camera.zoom;
        var pos = this.position;
        var d = this.diameter / 2;
        var t = this.thickness;

        ctx.save();
        ctx.translate(pos.x, pos.y);
        ctx.rotate(this.rotation);

        // Calcular profundidad de la curva
        var R = this.radiusOfCurvature;
        var depth = 0;
        if (R > d) {
            depth = R - Math.sqrt(R * R - d * d);
        } else {
            depth = d * 0.3;
        }

        // ============================================================
        // PARTE POSTERIOR (opaca, con patrón de rayas)
        // Está en el lado DERECHO (x = t/2)
        // ============================================================
        ctx.fillStyle = "#37474F";
        ctx.beginPath();
        if (this.mirrorType === "concave") {
            // Cóncavo: parte posterior curva hacia la DERECHA (menos curvada)
            ctx.moveTo(t/2, -d);
            ctx.quadraticCurveTo(t/2 + depth * 0.3, 0, t/2, d);
            ctx.lineTo(-t/2, d);
            ctx.lineTo(-t/2, -d);
            ctx.closePath();
        } else {
            // Convexo: parte posterior curva hacia la IZQUIERDA (menos curvada)
            ctx.moveTo(t/2, -d);
            ctx.quadraticCurveTo(t/2 - depth * 0.3, 0, t/2, d);
            ctx.lineTo(-t/2, d);
            ctx.lineTo(-t/2, -d);
            ctx.closePath();
        }
        ctx.fill();

        // Patrón de rayas diagonales en la parte posterior
        ctx.strokeStyle = "#263238";
        ctx.lineWidth = 1 / z;
        for (var i = -d; i < d; i += 8) {
            ctx.beginPath();
            ctx.moveTo(t/2 - 2, i);
            ctx.lineTo(t/2 + 4, i + 4);
            ctx.stroke();
        }

        // ============================================================
        // SUPERFICIE REFLECTANTE FRONTAL
        // Está en el lado IZQUIERDO (x = -t/2) - donde llegan los rayos
        // ============================================================
        var gradient = ctx.createLinearGradient(-t/2, -d, -t/2, d);
        gradient.addColorStop(0, "#ECEFF1");
        gradient.addColorStop(0.3, "#FFFFFF");
        gradient.addColorStop(0.5, "#CFD8DC");
        gradient.addColorStop(0.7, "#FFFFFF");
        gradient.addColorStop(1, "#90A4AE");
        ctx.fillStyle = gradient;

        ctx.beginPath();
        ctx.moveTo(-t/2, -d);
        if (this.mirrorType === "concave") {
            // CÓNCAVO: curva hacia la DERECHA (hacia adentro, como una "C")
            // La superficie se hunde hacia el interior del espejo
            ctx.quadraticCurveTo(-t/2 + depth, 0, -t/2, d);
        } else {
            // CONVEXO: curva hacia la IZQUIERDA (hacia afuera, como una ")")
            // La superficie sobresale hacia el exterior
            ctx.quadraticCurveTo(-t/2 - depth, 0, -t/2, d);
        }
        ctx.lineTo(-t/2, -d);
        ctx.closePath();
        ctx.fill();

        // Borde de la superficie reflectante (línea curva brillante)
        ctx.strokeStyle = "#546E7A";
        ctx.lineWidth = 2.5 / z;
        ctx.beginPath();
        ctx.moveTo(-t/2, -d);
        if (this.mirrorType === "concave") {
            ctx.quadraticCurveTo(-t/2 + depth, 0, -t/2, d);
        } else {
            ctx.quadraticCurveTo(-t/2 - depth, 0, -t/2, d);
        }
        ctx.stroke();

        // Bordes superior e inferior (conectan frente y atrás)
        ctx.strokeStyle = "#455A64";
        ctx.lineWidth = 1.5 / z;
        ctx.beginPath();
        ctx.moveTo(-t/2, -d);
        ctx.lineTo(t/2, -d);
        ctx.moveTo(-t/2, d);
        ctx.lineTo(t/2, d);
        ctx.stroke();

        // Borde posterior
        ctx.beginPath();
        if (this.mirrorType === "concave") {
            ctx.moveTo(t/2, -d);
            ctx.quadraticCurveTo(t/2 + depth * 0.3, 0, t/2, d);
        } else {
            ctx.moveTo(t/2, -d);
            ctx.quadraticCurveTo(t/2 - depth * 0.3, 0, t/2, d);
        }
        ctx.strokeStyle = "#263238";
        ctx.stroke();

        // Línea central decorativa (eje óptico)
        ctx.strokeStyle = "#78909C";
        ctx.lineWidth = 1 / z;
        ctx.setLineDash([3 / z, 3 / z]);
        ctx.beginPath();
        ctx.moveTo(-t/2, 0);
        ctx.lineTo(t/2, 0);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.restore();

        // Selección
        if (this.selected) {
            ctx.strokeStyle = "#2196F3";
            ctx.lineWidth = 1 / z;
            ctx.setLineDash([4 / z, 4 / z]);
            ctx.strokeRect(pos.x - d - 10, pos.y - d - 10, (d + 10) * 2, (d + 10) * 2);
            ctx.setLineDash([]);

            // Punto focal (delante del espejo para ambos tipos)
            var f = this.focalLength;
            var cos = Math.cos(this.rotation);
            var sin = Math.sin(this.rotation);
            ctx.fillStyle = "#FF9800";
            ctx.beginPath();
            ctx.arc(pos.x - f * cos, pos.y - f * sin, 4 / z, 0, Math.PI * 2);
            ctx.fill();

            // Etiqueta
            ctx.fillStyle = "#FFFFFF";
            ctx.font = (11 / z) + "px sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            var label = this.mirrorType === "concave" ? "C-ESPEJO" : "V-ESPEJO";
            ctx.fillText(label, pos.x, pos.y - d - 15 / z);
        }
    }

    intersectRay(origin, direction, maxDistance) {
        var d = this.diameter / 2;
        var t = this.thickness;
        var R = this.radiusOfCurvature;

        // Transformar a coordenadas locales
        var cos = Math.cos(-this.rotation);
        var sin = Math.sin(-this.rotation);
        var dx = origin.x - this.position.x;
        var dy = origin.y - this.position.y;

        var localOriginX = dx * cos - dy * sin;
        var localOriginY = dx * sin + dy * cos;

        var localDirX = direction.x * cos - direction.y * sin;
        var localDirY = direction.x * sin + direction.y * cos;

        // CORRECCIÓN: La superficie reflectante está en x = -t/2 (lado IZQUIERDO)
        var surfaceX = -t / 2;

        // Calcular profundidad de la curva
        var depth = 0;
        if (R > d) {
            depth = R - Math.sqrt(R * R - d * d);
        } else {
            depth = d * 0.3;
        }

        // Centro del círculo de curvatura en coords locales
        var centerX, centerY = 0;
        
        // Física correcta:
        // Cóncavo: centro DELANTE del espejo (izquierda) → CONVERGE
        // Convexo: centro DETRÁS del espejo (derecha) → DIVERGE
        if (this.mirrorType === "concave") {
            centerX = surfaceX - R;
        } else {
            centerX = surfaceX + R;
        }

        // Intersección rayo-círculo
        var ocX = localOriginX - centerX;
        var ocY = localOriginY - centerY;

        var a = localDirX * localDirX + localDirY * localDirY;
        var b = 2 * (ocX * localDirX + ocY * localDirY);
        var c = ocX * ocX + ocY * ocY - R * R;

        var discriminant = b * b - 4 * a * c;
        if (discriminant < 0) return null;

        var sqrtDisc = Math.sqrt(discriminant);
        var t1 = (-b - sqrtDisc) / (2 * a);
        var t2 = (-b + sqrtDisc) / (2 * a);

        var solutions = [];
        if (t1 > 0.1 && t1 < maxDistance) solutions.push(t1);
        if (t2 > 0.1 && t2 < maxDistance) solutions.push(t2);

        for (var i = 0; i < solutions.length; i++) {
            var tt = solutions[i];
            var hitLocalX = localOriginX + localDirX * tt;
            var hitLocalY = localOriginY + localDirY * tt;

            // Verificar que esté dentro del diámetro del espejo
            if (hitLocalY >= -d && hitLocalY <= d) {
                // Verificar que esté en la parte frontal (cerca de surfaceX)
                var dxFromSurface = Math.abs(hitLocalX - surfaceX);
                if (dxFromSurface < depth + 5) {
                    // Convertir a coordenadas globales
                    var globalPoint = this.localToWorld(hitLocalX, hitLocalY);

                    // Calcular normal en coords locales
                    var nx = hitLocalX - centerX;
                    var ny = hitLocalY - centerY;
                    var len = Math.sqrt(nx * nx + ny * ny);
                    if (len > 0) {
                        nx /= len;
                        ny /= len;
                    }

                    var localNormal = new Vector2(nx, ny);
                    var globalNormal = this.rotateVector(localNormal);

                    // Asegurar que la normal apunte CONTRA el rayo incidente
                    if (direction.x * globalNormal.x + direction.y * globalNormal.y > 0) {
                        globalNormal.x = -globalNormal.x;
                        globalNormal.y = -globalNormal.y;
                    }

                    return {
                        distance: tt,
                        point: globalPoint,
                        normal: globalNormal,
                        type: "reflect",
                        object: this,
                        reflectivity: this.reflectivity
                    };
                }
            }
        }

        return null;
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

        return Math.abs(localX) < this.thickness && Math.abs(localY) < d;
    }

    getShortName() {
        return this.mirrorType === "concave" ? "ESPC" : "ESPV";
    }

    toJSON() {
        return {
            type: this.type,
            name: this.name,
            position: this.position.toJSON(),
            rotation: this.rotation,
            mirrorType: this.mirrorType,
            diameter: this.diameter,
            thickness: this.thickness,
            radiusOfCurvature: this.radiusOfCurvature,
            reflectivity: this.reflectivity,
            color: this.color
        };
    }
}