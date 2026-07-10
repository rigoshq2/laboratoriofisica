class Blocker extends SceneObject {
    constructor() {
        super("Bloqueador");
        this.type = "Blocker";
        this.radius = 20;
        this.color = "#424242";
    }
    intersectRay(origin, dir, max) {
        const oc = new Vector2(origin.x - this.position.x, origin.y - this.position.y);
        const a = dir.x * dir.x + dir.y * dir.y;
        const b = 2 * (oc.x * dir.x + oc.y * dir.y);
        const c = oc.x * oc.x + oc.y * oc.y - this.radius * this.radius;
        const disc = b * b - 4 * a * c;
        if (disc < 0) return null;
        const t = (-b - Math.sqrt(disc)) / (2 * a);
        if (t < 0.0001 || t > max) return null;
        const point = new Vector2(origin.x + dir.x * t, origin.y + dir.y * t);
        const normal = new Vector2(point.x - this.position.x, point.y - this.position.y);
        normal.normalize();
        return { distance: t, point, normal, type: "absorb", object: this };
    }
    containsPoint(p) { return p.distanceTo(this.position) < this.radius + 4; }
    render(r) {
        const ctx = r.context;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.position.x, this.position.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#000";
        ctx.lineWidth = 2 / r.camera.zoom;
        ctx.stroke();
        if (this.selected) {
            ctx.strokeStyle = "#2196F3";
            ctx.lineWidth = 1 / r.camera.zoom;
            ctx.setLineDash([4 / r.camera.zoom, 4 / r.camera.zoom]);
            ctx.beginPath();
            ctx.arc(this.position.x, this.position.y, this.radius + 6, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);
        }
    }
    toJSON() { return { ...super.toJSON(), radius: this.radius, color: this.color }; }
}