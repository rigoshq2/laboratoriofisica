class Renderer {
    constructor(canvas, camera) {
        this.canvas = canvas;
        this.context = canvas.getContext("2d");
        this.camera = camera;
        this.width = canvas.width;
        this.height = canvas.height;
        this.background = "#F5F5F5";
        this.showGrid = true;
        this.gridSize = 50;
        this.gridColor = "#E0E0E0";
    }
    resize(w, h) { this.width = w; this.height = h; }
    setFPS() {}
    beginFrame() {
        const ctx = this.context;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.fillStyle = this.background;
        ctx.fillRect(0, 0, this.width, this.height);
        this.camera.applyTransform(ctx);
        if (this.showGrid) this.drawGrid();
    }
    endFrame() { this.context.setTransform(1, 0, 0, 1, 0, 0); }
    drawGrid() {
        const ctx = this.context, size = this.gridSize, cam = this.camera;
        const startX = Math.floor((cam.position.x - this.width / 2 / cam.zoom) / size) * size;
        const endX = Math.ceil((cam.position.x + this.width / 2 / cam.zoom) / size) * size;
        const startY = Math.floor((cam.position.y - this.height / 2 / cam.zoom) / size) * size;
        const endY = Math.ceil((cam.position.y + this.height / 2 / cam.zoom) / size) * size;
        ctx.strokeStyle = this.gridColor;
        ctx.lineWidth = 1 / cam.zoom;
        ctx.beginPath();
        for (let x = startX; x <= endX; x += size) { ctx.moveTo(x, startY); ctx.lineTo(x, endY); }
        for (let y = startY; y <= endY; y += size) { ctx.moveTo(startX, y); ctx.lineTo(endX, y); }
        ctx.stroke();
        ctx.strokeStyle = "#BDBDBD";
        ctx.lineWidth = 2 / cam.zoom;
        ctx.beginPath();
        ctx.moveTo(startX, 0); ctx.lineTo(endX, 0);
        ctx.moveTo(0, startY); ctx.lineTo(0, endY);
        ctx.stroke();
    }
    renderScene(scene, rayManager) {
        if (scene) scene.render(this);
        if (rayManager) rayManager.render(this);
    }
    renderSelection(object) {
        if (!object || !object.position) return;
        const ctx = this.context;
        const p = object.position;
        const size = 40;
        ctx.strokeStyle = "#2196F3";
        ctx.lineWidth = 1 / this.camera.zoom;
        ctx.setLineDash([4 / this.camera.zoom, 4 / this.camera.zoom]);
        ctx.strokeRect(p.x - size, p.y - size, size * 2, size * 2);
        ctx.setLineDash([]);
    }
    renderDebug() {}
    drawCircle(x, y, radius, color) {
        this.context.fillStyle = color;
        this.context.beginPath();
        this.context.arc(x, y, radius, 0, Math.PI * 2);
        this.context.fill();
    }
    drawLine(x1, y1, x2, y2, color, width = 1) {
        this.context.strokeStyle = color;
        this.context.lineWidth = width / this.camera.zoom;
        this.context.beginPath();
        this.context.moveTo(x1, y1);
        this.context.lineTo(x2, y2);
        this.context.stroke();
    }
    initialize() {}
    dispose() {}
}