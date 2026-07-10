/**
 * Clase base para todas las fuentes de luz
 */
class LightSource extends SceneObject {
    constructor(name) {
        super(name || "Fuente de Luz");
        this.type = "LightSource";
        this.direction = new Vector2(1, 0);
        this.color = "#FF0000";
        this.power = 1;
        this.maxBounces = 10;
        this.range = 2000;
    }

    getRays() {
        return [{
            origin: this.position.clone(),
            direction: this.direction.clone()
        }];
    }

    containsPoint(p) {
        return this.position.distanceTo(p) < 20;
    }

    toJSON() {
        return {
            type: this.type,
            name: this.name,
            position: this.position.toJSON(),
            rotation: this.rotation,
            color: this.color,
            power: this.power,
            maxBounces: this.maxBounces,
            range: this.range
        };
    }
}