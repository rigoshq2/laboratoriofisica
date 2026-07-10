class MultiRayLaser extends LightSource {
    constructor(rayCount) {
        super("Láser Múltiple");
        this.type = "MultiRayLaser";
        this.color = "#FF4444";
        this.rayCount = rayCount || 3;
        this.raySpacing = 15;
        this.bodyLength = 35;
    }

    getRays() {
        var rays = [];
        var cos = Math.cos(this.rotation);
        var sin = Math.sin(this.rotation);
        var perpX = -sin;
        var perpY = cos;
        var halfCount = (this.rayCount - 1) / 2;

        for (var i = 0; i < this.rayCount; i++) {
            var offset = (i - halfCount) * this.raySpacing;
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

        ctx.save();
        ctx.translate(pos.x, pos.y);
        ctx.rotate(this.rotation);

        var totalHeight = (this.rayCount - 1) * this.raySpacing;
        var bodyHeight = Math.max(20, totalHeight + 15);

        var gradient = ctx.createLinearGradient(0, -bodyHeight/2, 0, bodyHeight/2);
        gradient.addColorStop(0, "#444");
        gradient.addColorStop(0.5, "#777");
        gradient.addColorStop(1, "#222");
        ctx.fillStyle = gradient;
        ctx.fillRect(-this.bodyLength/2, -bodyHeight/2, this.bodyLength, bodyHeight);

        ctx.strokeStyle = "#111";
        ctx.lineWidth = 1 / z;
        ctx.strokeRect(-this.bodyLength/2, -bodyHeight/2, this.bodyLength, bodyHeight);

        ctx.fillStyle = "#FF0000";
        ctx.fillRect(-this.bodyLength/2 + 5, -bodyHeight/2, 4, bodyHeight);

        ctx.fillStyle = "#111";
        ctx.fillRect(this.bodyLength/2 - 4, -bodyHeight/2 - 2, 4, bodyHeight + 4);

        for (var i = 0; i < this.rayCount; i++) {
            var offset = (i - (this.rayCount - 1) / 2) * this.raySpacing;
            
            ctx.fillStyle = this.color + "88";
            ctx.beginPath();
            ctx.arc(this.bodyLength/2, offset, 6, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(this.bodyLength/2, offset, 4, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.fillStyle = "#FFF";
            ctx.beginPath();
            ctx.arc(this.bodyLength/2, offset, 1.5, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.fillStyle = "#FFF";
        ctx.font = "bold " + (10 / z) + "px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(this.rayCount + "x", 0, 0);

        ctx.fillStyle = "#00FF00";
        ctx.beginPath();
        ctx.arc(-this.bodyLength/2 + 10, -bodyHeight/2 - 4, 2, 0, Math.PI * 2);
        ctx.fill();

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
            raySpacing: this.raySpacing,
            bodyLength: this.bodyLength
        };
    }
}