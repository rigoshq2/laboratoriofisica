/**
 * Láser de múltiples rayos paralelos.
 * Emite N rayos paralelos separados por una distancia fija.
 */
class MultiRayLaser extends LightSource {
    constructor(rayCount = 3) {
        super("Láser Múltiple");
        this.type = "MultiRayLaser";
        this.color = "#FF4444";
        this.rayCount = rayCount;      // Número de rayos
        this.raySpacing = 15;          // Distancia entre rayos (en píxeles)
    }

    getRays() {
        const rays = [];
        // Vector perpendicular a la dirección
        const perp = new Vector2(-this.direction.y, this.direction.x);

        // Si hay número impar, el rayo central pasa por el centro
        // Si es par, los rayos están simétricos alrededor del centro
        const halfCount = (this.rayCount - 1) / 2;

        for (let i = 0; i < this.rayCount; i++) {
            const offset = (i - halfCount) * this.raySpacing;
            const origin = Vector2.add(
                this.position,
                Vector2.multiply(perp, offset)
            );
            rays.push({
                origin: origin,
                direction: this.direction.clone()
            });
        }
        return rays;
    }

    render(r) {
        // Dibujar el cuerpo
        r.drawCircle(this.position.x, this.position.y, 10, this.color);

        // Dibujar los puntos de emisión de cada rayo
        const perp = new Vector2(-this.direction.y, this.direction.x);
        const halfCount = (this.rayCount - 1) / 2;

        for (let i = 0; i < this.rayCount; i++) {
            const offset = (i - halfCount) * this.raySpacing;
            const p = Vector2.add(this.position, Vector2.multiply(perp, offset));
            const end = Vector2.add(p, Vector2.multiply(this.direction, 15));
            r.drawLine(p.x, p.y, end.x, end.y, this.color, 2);
        }

        // Etiqueta con número de rayos
        const ctx = r.context;
        const z = r.camera.zoom;
        ctx.fillStyle = "#FFFFFF";
        ctx.font = "bold " + (10 / z) + "px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(this.rayCount + "x", this.position.x, this.position.y);
    }

    toJSON() {
        return {
            ...super.toJSON(),
            rayCount: this.rayCount,
            raySpacing: this.raySpacing
        };
    }
}