class Detector extends SceneObject {
    constructor() {
        super("Detector");
        this.type = "Detector";
        this.radius = 25;
        this.color = "#4CAF50";
        this.intensity = 0;
        this.lastHitTime = 0;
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
        return { distance: t, point, normal: new Vector2(0, 0), type: "detect", object: this };
    }
    containsPoint(p) { return p.distanceTo(this.position) < this.radius + 4; }
    registerHit(power) {
        this.intensity = Math.min(1, this.intensity + power);
        this.lastHitTime = performance.now();
    }
    update() {
        const elapsed = (performance.now() - this.lastHitTime) / 1000;
        if (elapsed > 0.1) {
            this.intensity *= 0.9;
            if (this.intensity < 0.01) this.intensity = 0;
        }
    }
  render(r) {
    const ctx = r.context, z = r.camera.zoom;
    
    // Círculo base semitransparente
    ctx.fillStyle = this.color + "44";
    ctx.beginPath();
    ctx.arc(this.position.x, this.position.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
    
    // Glow de intensidad (amarillo cuando detecta luz)
    if (this.intensity > 0) {
        ctx.fillStyle = "rgba(255, 235, 59, " + this.intensity + ")";
        ctx.beginPath();
        ctx.arc(this.position.x, this.position.y, this.radius * this.intensity, 0, Math.PI * 2);
        ctx.fill();
    }
    
    // Borde del detector
    ctx.strokeStyle = this.color;
    ctx.lineWidth = 2 / z;
    ctx.beginPath();
    ctx.arc(this.position.x, this.position.y, this.radius, 0, Math.PI * 2);
    ctx.stroke();
    
    // ===== TEXTO DEL PORCENTAJE (COLOR CAMBIADO) =====
    const text = (this.intensity * 100).toFixed(0) + "%";
    ctx.font = "bold " + (14 / z) + "px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    
    // Sombra negra para mejorar legibilidad
    ctx.fillStyle = "#000000";
    ctx.fillText(text, this.position.x + 1 / z, this.position.y + 1 / z);
    
    // Texto principal en VERDE BRILLANTE (estilo LED)
    ctx.fillStyle = "#00FF66";
    ctx.fillText(text, this.position.x, this.position.y);
    
    // Selección
    if (this.selected) {
        ctx.strokeStyle = "#2196F3";
        ctx.lineWidth = 1 / z;
        ctx.setLineDash([4 / z, 4 / z]);
        ctx.beginPath();
        ctx.arc(this.position.x, this.position.y, this.radius + 6, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
    }
}
    toJSON() { return { ...super.toJSON(), radius: this.radius, color: this.color }; }
}