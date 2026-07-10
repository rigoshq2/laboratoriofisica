/**
 * Láser de un solo rayo - Apariencia mejorada
 */
class Laser extends LightSource {
    constructor() {
        super("Láser");
        this.type = "Laser";
        this.color = "#FF0000";
        this.bodyLength = 30;
    }

    render(r) {
        var ctx = r.context;
        var z = r.camera.zoom;
        var pos = this.position;
        var angle = Math.atan2(this.direction.y, this.direction.x);

        ctx.save();
        ctx.translate(pos.x, pos.y);
        ctx.rotate(angle);

        // Sombra
        ctx.fillStyle = "rgba(0,0,0,0.2)";
        ctx.fillRect(-this.bodyLength/2 + 2, -8 + 2, this.bodyLength, 16);

        // Cuerpo principal del láser
        var gradient = ctx.createLinearGradient(0, -8, 0, 8);
        gradient.addColorStop(0, "#555");
        gradient.addColorStop(0.5, "#888");
        gradient.addColorStop(1, "#333");
        ctx.fillStyle = gradient;
        ctx.fillRect(-this.bodyLength/2, -8, this.bodyLength, 16);

        // Borde del cuerpo
        ctx.strokeStyle = "#222";
        ctx.lineWidth = 1 / z;
        ctx.strokeRect(-this.bodyLength/2, -8, this.bodyLength, 16);

        // Banda decorativa
        ctx.fillStyle = "#FF0000";
        ctx.fillRect(-this.bodyLength/2 + 5, -8, 4, 16);

        // Lente frontal (emisor)
        ctx.fillStyle = "#222";
        ctx.fillRect(this.bodyLength/2 - 3, -10, 3, 20);

        // Brillo del emisor
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.bodyLength/2, 0, 5, 0, Math.PI * 2);
        ctx.fill();

        // Punto brillante central
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath();
        ctx.arc(this.bodyLength/2, 0, 2, 0, Math.PI * 2);
        ctx.fill();

        // LED indicador
        ctx.fillStyle = "#00FF00";
        ctx.beginPath();
        ctx.arc(-this.bodyLength/2 + 10, -12, 2, 0, Math.PI * 2);
        ctx.fill();

        // Etiqueta "LASER"
        ctx.fillStyle = "#FFF";
        ctx.font = "bold " + (8 / z) + "px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("LASER", 0, 0);

        ctx.restore();

        // Selección
        if (this.selected) {
            ctx.strokeStyle = "#2196F3";
            ctx.lineWidth = 1 / z;
            ctx.setLineDash([4 / z, 4 / z]);
            ctx.beginPath();
            ctx.arc(pos.x, pos.y, 25, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);
        }
    }

    containsPoint(p) {
        return this.position.distanceTo(p) < 25;
    }

    toJSON() {
        return {
            ...super.toJSON(),
            bodyLength: this.bodyLength
        };
    }
}