/**
 * Transportador — Herramienta de medición angular
 * Dos agujas: fija (roja, marca el 0°) y móvil (azul, mide el ángulo).
 * this.rotation = orientación del cuerpo (Q/E). this.angle = ángulo medido desde 0°.
 * Ángulo positivo = antihorario. Negativo = horario.
 */
class Protractor extends SceneObject {
    constructor() {
        super("Transportador");
        this.type = "Protractor";
        this.radius = 60;
        this.angle = 0;
        this.color = "#FF9800";
        this.length = this.radius;
    }

    render(r) {
        var ctx = r.context;
        var z = r.camera.zoom;
        var pos = this.position;
        var rad = this.radius;
        var angleRad = this.angle * Math.PI / 180;

        ctx.save();
        ctx.translate(pos.x, pos.y);
        ctx.rotate(this.rotation);

        // --- CUERPO: círculo, escala y aguja fija (0°) ---

        ctx.fillStyle = this.color + "11";
        ctx.beginPath();
        ctx.arc(0, 0, rad, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = this.color;
        ctx.lineWidth = 1.5 / z;
        ctx.beginPath();
        ctx.arc(0, 0, rad, 0, Math.PI * 2);
        ctx.stroke();

        // Marcas angulares (0°=derecha, +90°=arriba)
        ctx.lineWidth = 0.8 / z;
        for (var deg = 0; deg < 360; deg += 5) {
            var r = deg * Math.PI / 180;
            var isMajor = (deg % 30 === 0);
            var innerR = isMajor ? rad - 10 : rad - 5;
            var x1 = Math.cos(r) * innerR;
            var y1 = -Math.sin(r) * innerR;
            var x2 = Math.cos(r) * rad;
            var y2 = -Math.sin(r) * rad;

            ctx.strokeStyle = isMajor ? this.color : (this.color + "66");
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();

            if (isMajor) {
                var labelR = rad - 16;
                ctx.fillStyle = this.color;
                ctx.font = (9 / z) + "px sans-serif";
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";
                ctx.fillText(deg + "°", Math.cos(r) * labelR, -Math.sin(r) * labelR);
            }
        }

        // Aguja fija (0°) — roja
        ctx.strokeStyle = "#FF4444";
        ctx.lineWidth = 2.5 / z;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(rad, 0);
        ctx.stroke();

        var arrowSize = 6 / z;
        ctx.fillStyle = "#FF4444";
        ctx.beginPath();
        ctx.moveTo(rad, 0);
        ctx.lineTo(rad - arrowSize, -arrowSize / 2);
        ctx.lineTo(rad - arrowSize, arrowSize / 2);
        ctx.closePath();
        ctx.fill();

        // Cruz central
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 1 / z;
        ctx.beginPath();
        ctx.moveTo(-4 / z, 0);
        ctx.lineTo(4 / z, 0);
        ctx.moveTo(0, -4 / z);
        ctx.lineTo(0, 4 / z);
        ctx.stroke();

        // --- AGUJA MÓVIL (mide el ángulo, positivo=antihorario) ---
        ctx.save();
        ctx.rotate(-angleRad);

        ctx.strokeStyle = "#4FC3F7";
        ctx.lineWidth = 2 / z;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(rad * 0.9, 0);
        ctx.stroke();

        // Flecha de la aguja móvil
        ctx.fillStyle = "#4FC3F7";
        ctx.beginPath();
        ctx.moveTo(rad * 0.9, 0);
        ctx.lineTo(rad * 0.9 - arrowSize, -arrowSize / 2);
        ctx.lineTo(rad * 0.9 - arrowSize, arrowSize / 2);
        ctx.closePath();
        ctx.fill();

        // Valor del ángulo
        ctx.fillStyle = "#4FC3F7";
        ctx.font = "bold " + (11 / z) + "px sans-serif";
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText(this.angle.toFixed(1) + "°", rad * 0.25, -10 / z);

        ctx.restore();

        ctx.restore();

        // Selección
        if (this.selected) {
            ctx.strokeStyle = "#2196F3";
            ctx.lineWidth = 1 / z;
            ctx.setLineDash([4 / z, 4 / z]);
            ctx.strokeRect(
                pos.x - rad - 10,
                pos.y - rad - 10,
                (rad + 10) * 2,
                (rad + 10) * 2
            );
            ctx.setLineDash([]);
        }
    }

    intersectRay(origin, direction, maxDistance) {
        return null;
    }

    containsPoint(p) {
        return p.distanceTo(this.position) < this.radius + 6;
    }

    getShortName() {
        return "TRANS";
    }

    toJSON() {
        return {
            type: this.type,
            name: this.name,
            position: this.position.toJSON(),
            rotation: this.rotation,
            radius: this.radius,
            angle: this.angle,
            color: this.color
        };
    }
}