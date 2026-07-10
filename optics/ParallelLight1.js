/**
 * Haz de luz paralela (colimador)
 */
class ParallelLight extends LightSource {
    constructor() {
        super("Haz Paralelo");
        this.type = "ParallelLight";
        this.color = "#FFF9C4";
        this.rayCount = 11;
        this.beamWidth = 120;
        this.bodyLength = 15;
    }

    render(r) {
        var ctx = r.context;
        var z = r.camera.zoom;
        var pos = this.position;
        var angle = Math.atan2(this.direction.y, this.direction.x);
        var halfWidth = this.beamWidth / 2;

        ctx.save();
        ctx.translate(pos.x, pos.y);
        ctx.rotate(angle);

        // Panel emisor (rectángulo vertical)
        var panelHeight = Math.min(halfWidth * 2, 80);
        
        // Sombra
        ctx.fillStyle = "rgba(0,0,0,0.2)";
        ctx.fillRect(-this.bodyLength/2 + 2, -panelHeight/2 + 2, this.bodyLength, panelHeight);

        // Cuerpo del panel
        var gradient = ctx.createLinearGradient(-this.bodyLength/2, 0, this.bodyLength/2, 0);
        gradient.addColorStop(0, "#555");
        gradient.addColorStop(1, "#222");
        ctx.fillStyle = gradient;
        ctx.fillRect(-this.bodyLength/2, -panelHeight/2, this.bodyLength, panelHeight);

        ctx.strokeStyle = "#111";
        ctx.lineWidth = 1 / z;
        ctx.strokeRect(-this.bodyLength/2, -panelHeight/2, this.bodyLength, panelHeight);

        // LEDs emisores (puntos brillantes a lo largo del panel)
        var ledCount = Math.min(this.rayCount, 7);
        for (var i = 0; i < ledCount; i++) {
            var y = -panelHeight/2 + (i + 0.5) * (panelHeight / ledCount);
            
            // Brillo
            ctx.fillStyle = this.color + "AA";
            ctx.beginPath();
            ctx.arc(0, y, 4, 0, Math.PI * 2);
            ctx.fill();
            
            // Centro brillante
            ctx.fillStyle = "#FFF";
            ctx.beginPath();
            ctx.arc(0, y, 2, 0, Math.PI * 2);
            ctx.fill();
        }

        // Indicador de dirección (flechas)
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 2 / z;
        for (var i = 0; i < 3; i++) {
            var y = -panelHeight/3 + i * (panelHeight/3);
            ctx.beginPath();
            ctx.moveTo(this.bodyLength/2 + 5, y);
            ctx.lineTo(this.bodyLength/2 + 15, y);
            ctx.stroke();
            
            // Punta de flecha
            ctx.beginPath();
            ctx.moveTo(this.bodyLength/2 + 15, y);
            ctx.lineTo(this.bodyLength/2 + 12, y - 3);
            ctx.moveTo(this.bodyLength/2 + 15, y);
            ctx.lineTo(this.bodyLength/2 + 12, y + 3);
            ctx.stroke();
        }

        // Etiqueta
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
            ...super.toJSON(),
            rayCount: this.rayCount,
            beamWidth: this.beamWidth,
            bodyLength: this.bodyLength
        };
    }
        getRays() {

        const rays = [];

        const angle = Math.atan2(
            this.direction.y,
            this.direction.x
        );

        const perpX = -Math.sin(angle);
        const perpY =  Math.cos(angle);

        const spacing = this.beamWidth / (this.rayCount - 1);

        for (let i = 0; i < this.rayCount; i++) {

            const offset = -this.beamWidth / 2 + i * spacing;

            rays.push({

                origin: new Vector2(

                    this.position.x + perpX * offset,

                    this.position.y + perpY * offset

                ),

                direction: this.direction.clone()

            });

        }

        return rays;

    }
}
