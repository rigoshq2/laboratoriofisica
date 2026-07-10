/**
 * Prisma triangular con refracción correcta
 */
class Prism extends SceneObject {
    constructor() {
        super("Prisma");
        this.type = "Prism";
        this.size = 60;
        this.refractiveIndex = 1.5;
        this.color = "#81D4FA";
        this.length = this.size;
    }

    /**
     * Obtiene los 3 vértices del prisma en coordenadas globales
     */
    getVertices() {
        var h = this.size * Math.sqrt(3) / 2;
        var localVertices = [
            new Vector2(0, -h * 2/3),           // Vértice superior
            new Vector2(-this.size/2, h * 1/3), // Vértice inferior izquierdo
            new Vector2(this.size/2, h * 1/3)   // Vértice inferior derecho
        ];

        // Aplicar rotación
        var cos = Math.cos(this.rotation);
        var sin = Math.sin(this.rotation);
        var vertices = [];
        for (var i = 0; i < localVertices.length; i++) {
            var lv = localVertices[i];
            vertices.push(new Vector2(
                this.position.x + lv.x * cos - lv.y * sin,
                this.position.y + lv.x * sin + lv.y * cos
            ));
        }
        return vertices;
    }

    /**
     * Obtiene los 3 segmentos (aristas) del prisma
     */
    getEdges() {
        var v = this.getVertices();
        return [
            { start: v[0], end: v[1] }, // Arista izquierda
            { start: v[1], end: v[2] }, // Arista inferior
            { start: v[2], end: v[0] }  // Arista derecha
        ];
    }

    /**
     * Calcula la normal de un segmento apuntando hacia AFUERA del prisma
     */
    getEdgeNormal(edge) {
        // Vector del segmento
        var dx = edge.end.x - edge.start.x;
        var dy = edge.end.y - edge.start.y;
        
        // Normal perpendicular (rotada 90°)
        var nx = -dy;
        var ny = dx;
        
        // Normalizar
        var len = Math.sqrt(nx * nx + ny * ny);
        if (len > 0) {
            nx /= len;
            ny /= len;
        }
        
        // Verificar que apunte hacia afuera del prisma
        // El centro del prisma es this.position
        var midX = (edge.start.x + edge.end.x) / 2;
        var midY = (edge.start.y + edge.end.y) / 2;
        
        // Vector del centro al punto medio del segmento
        var toCenterX = this.position.x - midX;
        var toCenterY = this.position.y - midY;
        
        // Si la normal apunta hacia el centro, invertirla
        if (nx * toCenterX + ny * toCenterY > 0) {
            nx = -nx;
            ny = -ny;
        }
        
        return new Vector2(nx, ny);
    }

    render(r) {
        var ctx = r.context;
        var z = r.camera.zoom;
        var vertices = this.getVertices();

        // Relleno
        ctx.fillStyle = this.color + "44";
        ctx.beginPath();
        ctx.moveTo(vertices[0].x, vertices[0].y);
        ctx.lineTo(vertices[1].x, vertices[1].y);
        ctx.lineTo(vertices[2].x, vertices[2].y);
        ctx.closePath();
        ctx.fill();

        // Borde
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 2 / z;
        ctx.stroke();

        // Selección
        if (this.selected) {
            ctx.strokeStyle = "#2196F3";
            ctx.lineWidth = 1 / z;
            ctx.setLineDash([4 / z, 4 / z]);
            var cx = (vertices[0].x + vertices[1].x + vertices[2].x) / 3;
            var cy = (vertices[0].y + vertices[1].y + vertices[2].y) / 3;
            ctx.strokeRect(cx - this.size/2 - 10, cy - this.size/2 - 10, this.size + 20, this.size + 20);
            ctx.setLineDash([]);

            ctx.fillStyle = "#FFFFFF";
            ctx.font = (11 / z) + "px sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText("PRISMA", cx, cy - this.size/2 - 15 / z);
        }
    }

    intersectRay(origin, direction, maxDistance) {
        var edges = this.getEdges();
        var hits = [];

        for (var i = 0; i < edges.length; i++) {
            var edge = edges[i];
            var hit = this.intersectSegment(origin, direction, maxDistance, edge);
            if (hit) {
                hit.edgeIndex = i;
                hit.normal = this.getEdgeNormal(edge);
                
                // Asegurar que la normal apunte CONTRA el rayo
                if (direction.x * hit.normal.x + direction.y * hit.normal.y > 0) {
                    hit.normal.x = -hit.normal.x;
                    hit.normal.y = -hit.normal.y;
                }
                
                hits.push(hit);
            }
        }

        if (hits.length === 0) return null;

        hits.sort(function(a, b) { return a.distance - b.distance; });
        var hit = hits[0];
        hit.type = "prism_surface";
        hit.object = this;
        hit.prism = this;
        return hit;
    }

    intersectSegment(origin, direction, maxDistance, segment) {
        var dx = segment.end.x - segment.start.x;
        var dy = segment.end.y - segment.start.y;
        var denom = direction.x * dy - direction.y * dx;

        if (Math.abs(denom) < 1e-8) return null;

        var t = ((segment.start.x - origin.x) * dy - (segment.start.y - origin.y) * dx) / denom;
        var u = ((segment.start.x - origin.x) * direction.y - (segment.start.y - origin.y) * direction.x) / denom;

        if (t > 0.1 && t < maxDistance && u >= 0 && u <= 1) {
            return {
                distance: t,
                point: new Vector2(origin.x + direction.x * t, origin.y + direction.y * t)
            };
        }

        return null;
    }

    containsPoint(p) {
        var vertices = this.getVertices();
        return this.pointInTriangle(p, vertices[0], vertices[1], vertices[2]);
    }

    pointInTriangle(p, v1, v2, v3) {
        var d1 = this.sign(p, v1, v2);
        var d2 = this.sign(p, v2, v3);
        var d3 = this.sign(p, v3, v1);
        var hasNeg = (d1 < 0) || (d2 < 0) || (d3 < 0);
        var hasPos = (d1 > 0) || (d2 > 0) || (d3 > 0);
        return !(hasNeg && hasPos);
    }

    sign(p1, p2, p3) {
        return (p1.x - p3.x) * (p2.y - p3.y) - (p2.x - p3.x) * (p1.y - p3.y);
    }

    getShortName() {
        return "PRISMA";
    }

    toJSON() {
        return {
            type: this.type,
            name: this.name,
            position: this.position.toJSON(),
            rotation: this.rotation,
            size: this.size,
            refractiveIndex: this.refractiveIndex,
            color: this.color
        };
    }
}