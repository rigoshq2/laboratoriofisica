class Vector2 {
    constructor(x = 0, y = 0) { this.x = x; this.y = y; }
    set(x, y) { this.x = x; this.y = y; return this; }
    clone() { return new Vector2(this.x, this.y); }
    add(v) { this.x += v.x; this.y += v.y; return this; }
    subtract(v) { this.x -= v.x; this.y -= v.y; return this; }
    multiply(s) { this.x *= s; this.y *= s; return this; }
    length() { return Math.sqrt(this.x * this.x + this.y * this.y); }
    normalize() {
        const len = this.length();
        if (len > 0) { this.x /= len; this.y /= len; }
        return this;
    }
    dot(v) { return this.x * v.x + this.y * v.y; }
    distanceTo(v) {
        const dx = this.x - v.x, dy = this.y - v.y;
        return Math.sqrt(dx * dx + dy * dy);
    }
    static add(a, b) { return new Vector2(a.x + b.x, a.y + b.y); }
    static subtract(a, b) { return new Vector2(a.x - b.x, a.y - b.y); }
    static multiply(v, s) { return new Vector2(v.x * s, v.y * s); }
    static normalize(v) { return v.clone().normalize(); }
    static dot(a, b) { return a.x * b.x + a.y * b.y; }
    toJSON() { return { x: this.x, y: this.y }; }
    static fromJSON(d) { return new Vector2(d.x, d.y); }
}