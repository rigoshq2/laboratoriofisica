class Flashlight extends LightSource {
    constructor() {
        super("Linterna");
        this.type = "Flashlight";
        this.color = "#FFEB3B";
        this.rayCount = 7;
        this.coneAngle = Math.PI / 6;
        this.bodyLength = 35;
    }

    getRays() {
        var rays = [];
        var baseAngle = this.rotation;

        for (var i = 0; i < this.rayCount; i++) {
            var t = this.rayCount === 1 ? 0 : (i / (this.rayCount - 1)) - 0.5;
            var angle = baseAngle + t * this.coneAngle;
            rays.push({
                origin: this.position.clone(),
                direction: new Vector2(Math.cos(angle), Math.sin(angle))
            });
        }
        return rays;
    }

    render(r) {
        var ctx = r.context;
        var z = r.camera.zoom;
        var pos = this.position;

        ctx.save();
        ctx.translate(pos.x, pos.y);
        ctx.rotate(this.rotation);

        // Cuerpo trapezoidal
        ctx.fillStyle = "#333";
        ctx.beginPath();
        ctx.moveTo(-this.bodyLength/2, -10);
        ctx.lineTo(this.bodyLength/2 - 5, -14);
        ctx.lineTo(this.bodyLength/2 - 5, 14);
        ctx.lineTo(-this.bodyLength/2, 10);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = "#111";
        ctx.lineWidth = 1 / z;
        ctx.stroke();

        // Cabeza
        ctx.fillStyle = "#444";
        ctx.fillRect(this.bodyLength/2 - 5, -16, 8, 32);
        ctx.strokeRect(this.bodyLength/2 - 5, -16, 8, 32);

        // Lente frontal
        ctx.fillStyle = "#FFEB3B";
        ctx.beginPath();
        ctx.ellipse(this.bodyLength/2 + 3, 0, 4, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#222";
        ctx.stroke();

        ctx.fillStyle = "#FFF";
        ctx.beginPath();
        ctx.arc(this.bodyLength/2 + 3, 0, 6, 0, Math.PI * 2);
        ctx.fill();

        // Anillo decorativo
        ctx.strokeStyle = "#666";
        ctx.lineWidth = 2 / z;
        ctx.beginPath();
        ctx.moveTo(-5, -12);
        ctx.lineTo(-5, 12);
        ctx.stroke();

        // Botón
        ctx.fillStyle = "#FF0000";
        ctx.beginPath();
        ctx.arc(-10, 0, 3, 0, Math.PI * 2);
        ctx.fill();

        // Etiqueta
        ctx.fillStyle = "#FFF";
        ctx.font = "bold " + (9 / z) + "px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("", -15, 0);

        ctx.restore();

        if (this.selected) {
            ctx.strokeStyle = "#2196F3";
            ctx.lineWidth = 1 / z;
            ctx.setLineDash([4 / z, 4 / z]);
            ctx.beginPath();
            ctx.arc(pos.x, pos.y, 30, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);
        }
    }

    containsPoint(p) {
        return this.position.distanceTo(p) < 30;
    }

    toJSON() {
        return {
            type: this.type,
            name: this.name,
            position: this.position.toJSON(),
            rotation: this.rotation,
            color: this.color,
            power: this.power,
            range: this.range,
            maxBounces: this.maxBounces,
            rayCount: this.rayCount,
            coneAngle: this.coneAngle,
            bodyLength: this.bodyLength
        };
    }
}