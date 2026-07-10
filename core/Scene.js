class SceneObject {
    constructor(name = "Object") {
        this.id = SceneObject.nextId++;
        this.name = name;
        this.position = new Vector2();
        this.rotation = 0;
        this.scale = new Vector2(1, 1);
        this.selected = false;
        this.visible = true;
        this.type = "SceneObject";
    }
    setPosition(x, y) { this.position.set(x, y); }
    update() {}
    render() {}
    containsPoint() { return false; }
    intersectRay() { return null; }
    toJSON() {
        return {
            type: this.type, name: this.name,
            position: this.position.toJSON(),
            rotation: this.rotation,
            scale: this.scale.toJSON()
        };
    }
}
SceneObject.nextId = 1;

class Scene {
    constructor(name = "Scene") { this.name = name; this.objects = []; }
    add(o) { if (o) this.objects.push(o); }
    remove(o) {
        const i = this.objects.indexOf(o);
        if (i >= 0) this.objects.splice(i, 1);
    }
    clear() { this.objects.length = 0; }
    count() { return this.objects.length; }
    pick(point) {
        for (let i = this.objects.length - 1; i >= 0; i--) {
            const o = this.objects[i];
            if (o.visible && o.containsPoint && o.containsPoint(point)) return o;
        }
        return null;
    }
    getLasers() { return this.objects.filter(o => o.type === "Laser"); }
    clearSelection() { for (const o of this.objects) o.selected = false; }
    update(dt) { for (const o of this.objects) if (o.update) o.update(dt); }
    render(r) { for (const o of this.objects) if (o.visible && o.render) o.render(r); }
    toJSON() { return { name: this.name, objects: this.objects.map(o => o.toJSON()) }; }
    fromJSON(data) {
        this.clear();
        if (!data || !data.objects) return;
        const typeMap = {
            "Laser":    () => new Laser(),
            "Mirror":   () => new Mirror(),
            "Lens":     (d) => new Lens(d.lensType || "converging"),
            "Prism":    (d) => new Prism(d.prismType || "triangular"),
            "Protractor": () => new Protractor(),
            "Blocker":  () => new Blocker(),
            "Detector": () => new Detector()
        };
        for (const objData of data.objects) {
            const factory = typeMap[objData.type];
            if (!factory) continue;
            const obj = factory(objData);
            if (objData.name) obj.name = objData.name;
            if (objData.position) obj.position = Vector2.fromJSON(objData.position);
            if (objData.rotation !== undefined) obj.rotation = objData.rotation;
            if (objData.color !== undefined) obj.color = objData.color;
            if (objData.length !== undefined) obj.length = objData.length;
            if (objData.radius !== undefined) obj.radius = objData.radius;
            if (objData.size !== undefined) obj.size = objData.size;
            if (objData.direction) obj.direction = Vector2.fromJSON(objData.direction);
            if (objData.power !== undefined) obj.power = objData.power;
            if (objData.maxBounces !== undefined) obj.maxBounces = objData.maxBounces;
            if (objData.range !== undefined) obj.range = objData.range;
            if (objData.focalLength !== undefined) obj.focalLength = objData.focalLength;
            if (objData.refractiveIndex !== undefined) obj.refractiveIndex = objData.refractiveIndex;
            if (objData.reflectivity !== undefined) obj.reflectivity = objData.reflectivity;
            if (objData.lensType !== undefined) obj.lensType = objData.lensType;
            this.add(obj);
        }
    }
    initialize() {}
    dispose() {}
}