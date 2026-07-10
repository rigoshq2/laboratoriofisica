class ParallelLight extends LightSource {
    constructor() {
        super("Haz Paralelo");
        this.type = "ParallelLight";
        this.color = "#FFF9C4";
        this.rayCount = 11;
        this.beamWidth = 120;
        this.bodyLength = 15;
    }

    getRays() {
        var rays = [];
        var cos = Math.cos(this.rotation);
        var sin = Math.sin(this.rotation);
        var perpX = -sin;
        var perpY = cos;
        var halfWidth = this.beamWidth / 2;

        for (var i = 0; i < this.rayCount; i++) {
            var t = this.rayCount === 1 ? 0 : (i / (this.rayCount - 1)) - 0.5;
            var offset = t * this.beamWidth;
            var originX = this.position.x + perpX * offset;
            var originY = this.position.y + perpY * offset;
            rays.push({
                origin: new Vector2(originX, originY),
                direction: new Vector2(cos, sin)
            });
        }
        return rays;
    }

    render(r) {
        var ctx = r.context;
        var z = r.camera.zoom;
        var pos = this.position;
        var halfWidth = this.beamWidth / 2;

        ctx.save();
        ctx.translate(pos.x, pos.y);
        ctx.rotate(this.rotation);

        var panelHeight = Math.min(halfWidth * 2, 80);
        
        ctx.fillStyle = "rgba(0,0,0,0.2)";
        ctx.fillRect(-this.bodyLength/2 + 2, -panelHeight/2 + 2, this.bodyLength, panelHeight);

        var gradient = ctx.createLinearGradient(-this.bodyLength/2, 0, this.bodyLength/2, 0);
        gradient.addColorStop(0, "#555");
        gradient.addColorStop(1, "#222");
        ctx.fillStyle = gradient;
        ctx.fillRect(-this.bodyLength/2, -panelHeight/2, this.bodyLength, panelHeight);

        ctx.strokeStyle = "#111";
        ctx.lineWidth = 1 / z;
        ctx.strokeRect(-this.bodyLength/2, -panelHeight/2, this.bodyLength, panelHeight);

        var ledCount = Math.min(this.rayCount, 7);
        for (var i = 0; i < ledCount; i++) {
            var y = -panelHeight/2 + (i + 0.5) * (panelHeight / ledCount);
            
            ctx.fillStyle = this.color + "AA";
            ctx.beginPath();
            ctx.arc(0, y, 4, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.fillStyle = "#FFF";
            ctx.beginPath();
            ctx.arc(0, y, 2, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.strokeStyle = this.color;
        ctx.lineWidth = 2 / z;
        for (var i = 0; i < 3; i++) {
            var y = -panelHeight/3 + i * (panelHeight/3);
            ctx.beginPath();
            ctx.moveTo(this.bodyLength/2 + 5, y);
            ctx.lineTo(this.bodyLength/2 + 15, y);
            ctx.stroke();
            
            ctx.beginPath();
            ctx.moveTo(this.bodyLength/2 + 15, y);
            ctx.lineTo(this.bodyLength/2 + 12, y - 3);
            ctx.moveTo(this.bodyLength/2 + 15, y);
            ctx.lineTo(this.bodyLength/2 + 12, y + 3);
            ctx.stroke();
        }

        ctx.fillStyle = "#FFF";
        ctx.font = "bold " + (8 / z) + "px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("☀", 0, 0);

        ctx.restore();

        if (this.selected) {
            ctx.strokeStyle = "#2196F3";
            ctx.lineWidth = 1 / z;
            ctx.setLineDash([4 / z, 4 / z]);
            ctx.beginPath();
            ctx.arc(pos.x, pos.y, 35, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);
        }
    }

    containsPoint(p) {
        return this.position.distanceTo(p) < 35;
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
            beamWidth: this.beamWidth,
            bodyLength: this.bodyLength
        };
    }
}