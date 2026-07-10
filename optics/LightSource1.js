/**
 * Clase base para todas las fuentes de luz.
 */
class LightSource extends SceneObject {
    constructor(name = "Light") {
        super(name);
        this.type = "LightSource";
        this.direction = new Vector2(1, 0);
        this.color = "#FF0000";
        this.power = 1;
        this.maxBounces = 10;
        this.range = 2000;
    }

    /**
     * Devuelve un array de rayos emitidos.
     * Cada rayo: { origin: Vector2, direction: Vector2 }
     */
    getRays() {
        return [{ origin: this.position.clone(), direction: this.direction.clone() }];
    }

    containsPoint(p) {
        return this.position.distanceTo(p) < 12;
    }

    toJSON() {
        return {
            ...super.toJSON(),
            direction: this.direction.toJSON(),
            color: this.color,
            power: this.power,
            maxBounces: this.maxBounces,
            range: this.range
        };
    }
}