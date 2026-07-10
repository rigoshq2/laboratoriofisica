function raySegmentIntersection(origin, direction, maxDistance, A, B) {
    const dx = B.x - A.x, dy = B.y - A.y;
    const denom = direction.x * dy - direction.y * dx;
    if (Math.abs(denom) < 1e-8) return null;
    const t = ((A.x - origin.x) * dy - (A.y - origin.y) * dx) / denom;
    const u = ((A.x - origin.x) * direction.y - (A.y - origin.y) * direction.x) / denom;
    if (t < 0.0001 || t > maxDistance) return null;
    if (u < 0 || u > 1) return null;
    const point = new Vector2(origin.x + direction.x * t, origin.y + direction.y * t);
    const normal = new Vector2(-dy, dx);
    normal.normalize();
    if (Vector2.dot(normal, direction) > 0) {
        normal.x = -normal.x;
        normal.y = -normal.y;
    }
    return { distance: t, point, normal };
}
/**
 * Calcula la intersección de un rayo con un arco circular.
 * @param {Vector2} origin - Origen del rayo
 * @param {Vector2} direction - Dirección normalizada del rayo
 * @param {number} maxDistance - Distancia máxima
 * @param {Vector2} center - Centro del círculo
 * @param {number} radius - Radio del círculo
 * @param {number} startAngle - Ángulo inicial del arco (radianes)
 * @param {number} endAngle - Ángulo final del arco (radianes)
 * @returns {Object|null} {distance, point, normal} o null
 */
function rayArcIntersection(origin, direction, maxDistance, center, radius, startAngle, endAngle) {
    // Intersección rayo-círculo completo
    const oc = new Vector2(origin.x - center.x, origin.y - center.y);
    const a = direction.x * direction.x + direction.y * direction.y;
    const b = 2 * (oc.x * direction.x + oc.y * direction.y);
    const c = oc.x * oc.x + oc.y * oc.y - radius * radius;
    const discriminant = b * b - 4 * a * c;
    
    if (discriminant < 0) return null;
    
    const sqrtDisc = Math.sqrt(discriminant);
    const t1 = (-b - sqrtDisc) / (2 * a);
    const t2 = (-b + sqrtDisc) / (2 * a);
    
    // Probar ambas intersecciones
    for (const t of [t1, t2]) {
        if (t < 0.0001 || t > maxDistance) continue;
        
        const point = new Vector2(
            origin.x + direction.x * t,
            origin.y + direction.y * t
        );
        
        // Verificar si el punto está dentro del arco
        const angle = Math.atan2(point.y - center.y, point.x - center.x);
        
        // Normalizar ángulos para comparación
        let start = startAngle % (2 * Math.PI);
        let end = endAngle % (2 * Math.PI);
        let ang = angle % (2 * Math.PI);
        
        if (start < 0) start += 2 * Math.PI;
        if (end < 0) end += 2 * Math.PI;
        if (ang < 0) ang += 2 * Math.PI;
        
        let inArc = false;
        if (start <= end) {
            inArc = ang >= start && ang <= end;
        } else {
            inArc = ang >= start || ang <= end;
        }
        
        if (inArc) {
            // Normal apuntando hacia afuera del círculo
            const normal = new Vector2(
                point.x - center.x,
                point.y - center.y
            );
            normal.normalize();
            
            return { distance: t, point, normal };
        }
    }
    
    return null;
}
/**
 * Intersección rayo-segmento (usada por Mirror, Prism, superficies planas)
 */
function raySegmentIntersection(origin, direction, maxDistance, A, B) {
    const dx = B.x - A.x, dy = B.y - A.y;
    const denom = direction.x * dy - direction.y * dx;
    if (Math.abs(denom) < 1e-8) return null;
    const t = ((A.x - origin.x) * dy - (A.y - origin.y) * dx) / denom;
    const u = ((A.x - origin.x) * direction.y - (A.y - origin.y) * direction.x) / denom;
    if (t < 0.0001 || t > maxDistance) return null;
    if (u < 0 || u > 1) return null;
    const point = new Vector2(origin.x + direction.x * t, origin.y + direction.y * t);
    const normal = new Vector2(-dy, dx);
    normal.normalize();
    if (Vector2.dot(normal, direction) > 0) {
        normal.x = -normal.x;
        normal.y = -normal.y;
    }
    return { distance: t, point, normal };
}

/**
 * Intersección rayo-círculo completo.
 * Devuelve los dos puntos de intersección (si existen).
 */
function rayCircleIntersection(origin, direction, center, radius, maxDistance) {
    const oc = new Vector2(origin.x - center.x, origin.y - center.y);
    const a = direction.x * direction.x + direction.y * direction.y;
    const b = 2 * (oc.x * direction.x + oc.y * direction.y);
    const c = oc.x * oc.x + oc.y * oc.y - radius * radius;
    const disc = b * b - 4 * a * c;
    if (disc < 0) return null;
    const sqrtDisc = Math.sqrt(disc);
    const t1 = (-b - sqrtDisc) / (2 * a);
    const t2 = (-b + sqrtDisc) / (2 * a);
    const results = [];
    for (const t of [t1, t2]) {
        if (t > 0.0001 && t <= maxDistance) {
            const point = new Vector2(origin.x + direction.x * t, origin.y + direction.y * t);
            // Normal: del centro al punto de impacto (apuntando hacia afuera)
            const normal = new Vector2(point.x - center.x, point.y - center.y);
            normal.normalize();
            results.push({ distance: t, point, normal });
        }
    }
    return results.length > 0 ? results : null;
}

/**
 * Intersección rayo con un ARCO específico (no círculo completo).
 * Devuelve el punto más cercano si está dentro del rango angular.
 */
function rayArcIntersection(origin, direction, maxDistance, center, radius, startAngle, endAngle) {
    const hits = rayCircleIntersection(origin, direction, center, radius, maxDistance);
    if (!hits) return null;

    // Normalizar ángulos para comparación
    const normalize = (a) => {
        while (a < 0) a += 2 * Math.PI;
        while (a >= 2 * Math.PI) a -= 2 * Math.PI;
        return a;
    };

    const start = normalize(startAngle);
    const end = normalize(endAngle);

    for (const hit of hits) {
        const angle = normalize(Math.atan2(
            hit.point.y - center.y,
            hit.point.x - center.x
        ));

        // Verificar si está dentro del arco
        let inArc = false;
        if (start <= end) {
            inArc = angle >= start - 0.01 && angle <= end + 0.01;
        } else {
            inArc = angle >= start - 0.01 || angle <= end + 0.01;
        }

        if (inArc) return hit;
    }
    return null;
}