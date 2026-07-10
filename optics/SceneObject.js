/**
 * SceneObject - Clase base para todos los objetos de la escena.
 */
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
    update(deltaTime) {}
    render(renderer) {}
    containsPoint(point) { return false; }
    intersectRay(origin, direction, maxDistance) { return null; }
    toJSON() {
        return {
            type: this.type,
            name: this.name,
            position: this.position.toJSON(),
            rotation: this.rotation,
            scale: this.scale.toJSON()
        };
    }
}
SceneObject.nextId = 1;