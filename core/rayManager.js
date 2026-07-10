/**
 * RayManager - Trazado de rayos con refracción correcta
 */
class RayManager {
    constructor() {
        this.lasers = [];
        this.rays = [];
    }

    addLaser(laser) {
        this.lasers.push(laser);
    }

    clearLasers() {
        this.lasers.length = 0;
        this.rays.length = 0;
    }

    update(scene) {
        this.rays.length = 0;
        for (const obj of scene.objects) {
            if (obj.type === "Detector" && obj.intensity !== undefined) {
                obj.intensity = 0;
            }
        }
        for (const laser of this.lasers) {
            this.traceRay(laser, scene);
        }
    }

    traceRay(laser, scene) {
        let origin = laser.position.clone();
        let direction = Vector2.normalize(laser.direction);
        let remaining = laser.range;
        let bounces = 0;
        let power = laser.power;
        let currentMediumIndex = 1.0;
        let insideObject = null;

        while (bounces < laser.maxBounces && remaining > 0.01 && power > 0.01) {
            const hit = this.findFirstHit(origin, direction, remaining, scene, laser);
            const endPoint = hit ? hit.point : Vector2.add(origin, Vector2.multiply(direction, remaining));
            
            this.rays.push({
                start: origin.clone(),
                end: endPoint.clone(),
                color: laser.color,
                power
            });

            if (!hit) break;

            remaining -= hit.distance;
            origin = hit.point.clone();

            switch (hit.type) {
                case "reflect":
                    // Espejo: reflexión especular
                    direction = this.reflect(direction, hit.normal);
                    power *= (hit.object.reflectivity || 1);
                    break;

                case "prism_surface":
                    // Prisma: refracción con Ley de Snell
                    const prism = hit.object;
                    let n1, n2;
                    if (hit.isEntering) {
                        n1 = 1.0;
                        n2 = prism.refractiveIndex;
                        insideObject = prism;
                        currentMediumIndex = prism.refractiveIndex;
                    } else {
                        n1 = currentMediumIndex;
                        n2 = 1.0;
                        insideObject = null;
                        currentMediumIndex = 1.0;
                    }
                    const refracted = this.refract(direction, hit.normal, n1, n2);
                    if (refracted) {
                        direction = refracted;
                        power *= 0.98;
                    } else {
                        direction = this.reflect(direction, hit.normal);
                        power *= 0.95;
                    }
                    break;

                case "lens_surface":
                    // Lente: refracción con Ley de Snell
                    const lens = hit.object;
                    let ln1, ln2;
                    
                    // Determinar si entra o sale de la lente
                    const enteringLens = !insideObject || insideObject !== lens;
                    
                    if (enteringLens) {
                        // Aire → Vidrio
                        ln1 = 1.0;
                        ln2 = lens.refractiveIndex;
                        insideObject = lens;
                        currentMediumIndex = lens.refractiveIndex;
                    } else {
                        // Vidrio → Aire
                        ln1 = currentMediumIndex;
                        ln2 = 1.0;
                        insideObject = null;
                        currentMediumIndex = 1.0;
                    }
                    
                    const lensRefracted = this.refract(direction, hit.normal, ln1, ln2);
                    if (lensRefracted) {
                        direction = lensRefracted;
                        power *= 0.98;
                    } else {
                        // Reflexión total interna
                        direction = this.reflect(direction, hit.normal);
                        power *= 0.95;
                    }
                    break;

                case "absorb":
                    power = 0;
                    break;

                case "detect":
                    if (hit.object.registerHit) hit.object.registerHit(power);
                    power = 0;
                    break;

                default:
                    power = 0;
            }
            bounces++;
        }
    }

    findFirstHit(origin, dir, max, scene, source) {
        let closest = null, minDist = max;
        for (const o of scene.objects) {
            if (o === source || !o.visible || !o.intersectRay) continue;
            const hit = o.intersectRay(origin, dir, max);
            if (hit && hit.distance < minDist) {
                minDist = hit.distance;
                closest = hit;
            }
        }
        return closest;
    }

    reflect(i, n) {
        const d = Vector2.dot(i, n);
        return new Vector2(i.x - 2 * d * n.x, i.y - 2 * d * n.y);
    }

    refract(i, n, n1, n2) {
        const ratio = n1 / n2;
        const cosI = -Vector2.dot(n, i);
        const sin2T = ratio * ratio * (1 - cosI * cosI);
        if (sin2T > 1) return null;
        const cosT = Math.sqrt(1 - sin2T);
        return new Vector2(
            ratio * i.x + (ratio * cosI - cosT) * n.x,
            ratio * i.y + (ratio * cosI - cosT) * n.y
        );
    }

    render(r) {
        const ctx = r.context;
        for (const ray of this.rays) {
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
    dispose() { this.clearLasers(); }
}