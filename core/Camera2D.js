class Camera2D {
    constructor(width, height) {
        this.width = width;
        this.height = height;
        this.position = new Vector2(0, 0);
        this.zoom = 1;
        this.minZoom = 0.1;
        this.maxZoom = 10;
        this.zoomStep = 0.1;
    }
    resize(w, h) { this.width = w; this.height = h; }
    update() {}
    zoomIn() { this.zoom = Math.min(this.maxZoom, this.zoom + this.zoomStep); }
    zoomOut() { this.zoom = Math.max(this.minZoom, this.zoom - this.zoomStep); }
    reset() { this.position.set(0, 0); this.zoom = 1; }
    centerOn(p) { this.position.set(p.x, p.y); }
    centerOnObject(o) { if (o && o.position) this.centerOn(o.position); }
    screenToWorld(sx, sy) {
        return new Vector2(
            (sx - this.width / 2) / this.zoom + this.position.x,
            (sy - this.height / 2) / this.zoom + this.position.y
        );
    }
    worldToScreen(wx, wy) {
        return new Vector2(
            (wx - this.position.x) * this.zoom + this.width / 2,
            (wy - this.position.y) * this.zoom + this.height / 2
        );
    }
    applyTransform(ctx) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.translate(this.width / 2, this.height / 2);
        ctx.scale(this.zoom, this.zoom);
        ctx.translate(-this.position.x, -this.position.y);
    }
    initialize() {}
    dispose() {}
}