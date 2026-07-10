class Mirror extends SceneObject {
    constructor() {
        super("Espejo");
        this.type = "Mirror";
        this.length = 80;
        this.thickness = 4;
        this.color = "#90CAF9";
        this.reflectivity = 1.0;
    }
    getEndpoints() {
        const c = Math.cos(this.rotation), s = Math.sin(this.rotation);
        const h = this.length / 2;
        return {
            A: new Vector2(this.position.x - c * h, this.position.y - s * h),
            B: new Vector2(this.position.x + c * h, this.position.y + s * h)
        };
    }
    intersectRay(origin, dir, max) {
        const { A, B } = this.getEndpoints();
        const hit = raySegmentIntersection(origin, dir, max, A, B);
        if (hit) { hit.type = "reflect"; hit.object = this; }
        return hit;
    }
    containsPoint(p) {
        const { A, B } = this.getEndpoints();
        const dx = B.x - A.x, dy = B.y - A.y;
        const len2 = dx * dx + dy * dy;
        if (len2 === 0) return p.distanceTo(A) < 10;
        let t = ((p.x - A.x) * dx + (p.y - A.y) * dy) / len2;
        t = Math.max(0, Math.min(1, t));
        const proj = new Vector2(A.x + t * dx, A.y + t * dy);
        return p.distanceTo(proj) < 10;
    }
    render(r) {
        const { A, B } = this.getEndpoints();
        const ctx = r.context;
        ctx.strokeStyle = this.color;
        ctx.lineWidth = this.thickness / r.camera.zoom;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(A.x, A.y);
        ctx.lineTo(B.x, B.y);
        ctx.stroke();
    }
    toJSON() {
        return { ...super.toJSON(), length: this.length,
            color: this.color, reflectivity: this.reflectivity };
    }
}