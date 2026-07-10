/**
 * Prisma con refracción correcta — soporta triangular, recto y lámina
 */
class Prism extends SceneObject {
    constructor(prismType) {
        var type = prismType || "triangular";
        var names = {
            "triangular": "Prisma Triangular",
            "right-triangle": "Prisma Recto",
            "plate": "Lámina Caras Paralelas"
        };
        super(names[type] || "Prisma");

        this.type = "Prism";
        this.prismType = type;
        this.size = 60;
        this.refractiveIndex = 1.5;
        this.color = "#81D4FA";
        this.length = this.size;
    }

    /**
     * Obtiene los vértices del prisma en coordenadas globales
     */
    getVertices() {
        var localVertices;

        if (this.prismType === "plate") {
            var w = this.size;
            var h = this.size * 0.7;
            localVertices = [
                new Vector2(-w/2, -h/2),
                new Vector2(w/2, -h/2),
                new Vector2(w/2, h/2),
                new Vector2(-w/2, h/2)
            ];
        } else if (this.prismType === "right-triangle") {
            var w = this.size;
            var h = this.size;
            localVertices = [
                new Vector2(-w/2, -h/2),  // vértice superior izquierdo (ángulo recto)
                new Vector2(-w/2, h/2),   // vértice inferior izquierdo
                new Vector2(w/2, h/2)     // vértice inferior derecho
            ];
        } else {
            // triangular equilátero
            var alt = this.size * Math.sqrt(3) / 2;
            localVertices = [
                new Vector2(0, -alt * 2/3),
                new Vector2(-this.size/2, alt * 1/3),
                new Vector2(this.size/2, alt * 1/3)
            ];
        }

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
     * Obtiene los segmentos (aristas) del prisma
     */
    getEdges() {
        var v = this.getVertices();
        var edges = [];
        for (var i = 0; i < v.length; i++) {
            var next = (i + 1) % v.length;
            edges.push({ start: v[i], end: v[next] });
        }
        return edges;
    }

    /**
     * Calcula la normal de un segmento apuntando hacia AFUERA del prisma
     */
    getEdgeNormal(edge) {
        var dx = edge.end.x - edge.start.x;
        var dy = edge.end.y - edge.start.y;
        
        var nx = -dy;
        var ny = dx;
        
        var len = Math.sqrt(nx * nx + ny * ny);
        if (len > 0) {
            nx /= len;
            ny /= len;
        }
        
        var midX = (edge.start.x + edge.end.x) / 2;
        var midY = (edge.start.y + edge.end.y) / 2;
        
        var toCenterX = this.position.x - midX;
        var toCenterY = this.position.y - midY;
        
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

        ctx.fillStyle = this.color + "44";
        ctx.beginPath();
        ctx.moveTo(vertices[0].x, vertices[0].y);
        for (var i = 1; i < vertices.length; i++) {
            ctx.lineTo(vertices[i].x, vertices[i].y);
        }
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = this.color;
        ctx.lineWidth = 2 / z;
        ctx.stroke();

        if (this.selected) {
            var cx = 0, cy = 0;
            var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
            for (var i = 0; i < vertices.length; i++) {
                cx += vertices[i].x;
                cy += vertices[i].y;
                if (vertices[i].x < minX) minX = vertices[i].x;
                if (vertices[i].y < minY) minY = vertices[i].y;
                if (vertices[i].x > maxX) maxX = vertices[i].x;
                if (vertices[i].y > maxY) maxY = vertices[i].y;
            }
            cx /= vertices.length;
            cy /= vertices.length;

            ctx.strokeStyle = "#2196F3";
            ctx.lineWidth = 1 / z;
            ctx.setLineDash([4 / z, 4 / z]);
            var pad = 10;
            ctx.strokeRect(minX - pad, minY - pad, maxX - minX + pad * 2, maxY - minY + pad * 2);
            ctx.setLineDash([]);

            ctx.fillStyle = "#FFFFFF";
            ctx.font = (11 / z) + "px sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(this.getShortName(), cx, minY - 15 / z);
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
        return this.pointInConvexPolygon(p, vertices);
    }

    pointInConvexPolygon(p, vertices) {
        var n = vertices.length;
        var sign = null;
        for (var i = 0; i < n; i++) {
            var v1 = vertices[i];
            var v2 = vertices[(i + 1) % n];
            var cross = this.sign(p, v1, v2);
            if (cross === 0) continue;
            if (sign === null) sign = cross > 0;
            else if ((cross > 0) !== sign) return false;
        }
        return true;
    }

    sign(p1, p2, p3) {
        return (p1.x - p3.x) * (p2.y - p3.y) - (p2.x - p3.x) * (p1.y - p3.y);
    }

    getShortName() {
        var names = {
            "triangular": "TRIANG",
            "right-triangle": "RECTO",
            "plate": "LAMINA"
        };
        return names[this.prismType] || "PRISM";
    }

    toJSON() {
        return {
            type: this.type,
            prismType: this.prismType,
            name: this.name,
            position: this.position.toJSON(),
            rotation: this.rotation,
            size: this.size,
            refractiveIndex: this.refractiveIndex,
            color: this.color
        };
    }
}