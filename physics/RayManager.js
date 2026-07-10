/**
 * RayManager - Trazado de rayos continuo
 */
class RayManager {
    constructor() {
        this.sources = [];
        this.rays = [];
        this._currentScene = null;
    }

    addSource(source) {
        this.sources.push(source);
    }

    clearSources() {
        this.sources.length = 0;
        this.rays.length = 0;
    }

    update(scene) {
        this._currentScene = scene;
        this.rays.length = 0;

        for (var i = 0; i < scene.objects.length; i++) {
            var obj = scene.objects[i];
            if (obj.type === "Detector" && obj.intensity !== undefined) {
                obj.intensity = 0;
            }
        }

        this.sources.length = 0;
        for (var i = 0; i < scene.objects.length; i++) {
            var obj = scene.objects[i];
            if (obj instanceof LightSource) {
                this.sources.push(obj);
            }
        }

        for (var i = 0; i < this.sources.length; i++) {
            var source = this.sources[i];
            var emittedRays = source.getRays();
            for (var j = 0; j < emittedRays.length; j++) {
                this.traceRay(emittedRays[j].origin, emittedRays[j].direction, source);
            }
        }
    }

    traceRay(startOrigin, startDirection, source) {
        var origin = startOrigin.clone();
        var direction = this.normalize(startDirection);
        var remaining = source.range;
        var bounces = 0;
        var power = source.power;
        var hitCount = 0;
        var insideObject = null;
        var lastEndPoint = startOrigin.clone();

        while (bounces < source.maxBounces && remaining > 0.1 && power > 0.01 && hitCount < 50) {
            hitCount++;

            var hit = this.findFirstHit(origin, direction, remaining, source);

            if (!hit) {
                var endPoint = this.add(origin, this.multiply(direction, remaining));
                this.rays.push({
                    start: lastEndPoint.clone(),
                    end: endPoint.clone(),
                    color: source.color,
                    power: power
                });
                break;
            }

            this.rays.push({
                start: lastEndPoint.clone(),
                end: hit.point.clone(),
                color: source.color,
                power: power
            });

            // LENTE O PRISMA (ambos refractan igual)
            if (hit.type === "lens_surface" || hit.type === "prism_surface") {
                var obj = hit.object;
                var entering = (insideObject !== obj);

                var n1, n2;
                if (entering) {
                    n1 = 1.0;
                    n2 = obj.refractiveIndex;
                    insideObject = obj;
                } else {
                    n1 = obj.refractiveIndex;
                    n2 = 1.0;
                    insideObject = null;
                }

                var refracted = this.refract(direction, hit.normal, n1, n2);
                if (refracted) {
                    direction = this.normalize(refracted);
                } else {
                    direction = this.reflect(direction, hit.normal);
                }

                lastEndPoint = hit.point.clone();
                origin = this.add(hit.point, this.multiply(direction, 0.1));
                remaining -= hit.distance;
                power *= 0.98;

            } else if (hit.type === "reflect") {
                direction = this.reflect(direction, hit.normal);
                lastEndPoint = hit.point.clone();
                origin = this.add(hit.point, this.multiply(direction, 0.1));
                remaining -= hit.distance;
                power *= (hit.object.reflectivity || 1);

            } else if (hit.type === "absorb") {
                power = 0;

            } else if (hit.type === "detect") {
                if (hit.object.registerHit) hit.object.registerHit(power);
                power = 0;
            }

            bounces++;
        }
    }

    findFirstHit(origin, dir, max, source) {
        var closest = null;
        var minDist = max;

        if (!this._currentScene) return null;

        for (var i = 0; i < this._currentScene.objects.length; i++) {
            var o = this._currentScene.objects[i];
            if (o instanceof LightSource) continue;
            if (!o.visible || !o.intersectRay) continue;

            var hit = o.intersectRay(origin, dir, max);
            if (hit && hit.distance > 0.01 && hit.distance < minDist) {
                minDist = hit.distance;
                closest = hit;
            }
        }
        return closest;
    }

    reflect(i, n) {
        var d = this.dot(i, n);
        return new Vector2(i.x - 2 * d * n.x, i.y - 2 * d * n.y);
    }

    refract(i, n, n1, n2) {
        var ratio = n1 / n2;
        var cosI = -this.dot(n, i);
        var sin2T = ratio * ratio * (1 - cosI * cosI);

        if (sin2T > 1) return null;

        var cosT = Math.sqrt(1 - sin2T);
        return new Vector2(
            ratio * i.x + (ratio * cosI - cosT) * n.x,
            ratio * i.y + (ratio * cosI - cosT) * n.y
        );
    }

    normalize(v) {
        var len = Math.sqrt(v.x * v.x + v.y * v.y);
        if (len < 1e-10) return new Vector2(1, 0);
        return new Vector2(v.x / len, v.y / len);
    }

    add(a, b) {
        return new Vector2(a.x + b.x, a.y + b.y);
    }

    multiply(v, s) {
        return new Vector2(v.x * s, v.y * s);
    }

    dot(a, b) {
        return a.x * b.x + a.y * b.y;
    }

    render(r) {
        var ctx = r.context;
        for (var i = 0; i < this.rays.length; i++) {
            var ray = this.rays[i];
            ctx.strokeStyle = ray.color + "55";
            ctx.lineWidth = 6 / r.camera.zoom;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(ray.start.x, ray.start.y);
            ctx.lineTo(ray.end.x, ray.end.y);
            ctx.stroke();
            ctx.strokeStyle = ray.color;
            ctx.lineWidth = 2 / r.camera.zoom;
            ctx.beginPath();
            ctx.moveTo(ray.start.x, ray.start.y);
            ctx.lineTo(ray.end.x, ray.end.y);
            ctx.stroke();
        }
    }

    initialize() {}
    dispose() { this.clearSources(); }
}