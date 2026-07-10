class InputManager extends EventEmitter {
    constructor(canvas, camera) {
        super();
        this.canvas = canvas;
        this.camera = camera;
        this.mouse = new Vector2();
        this.worldMouse = new Vector2();
        this.leftDown = false;
        this.keys = new Set();
        this.installEvents();
    }
    installEvents() {
        this.canvas.addEventListener("mousedown", e => this.onMouseDown(e));
        this.canvas.addEventListener("mousemove", e => this.onMouseMove(e));
        this.canvas.addEventListener("mouseup", e => this.onMouseUp(e));
        this.canvas.addEventListener("wheel", e => this.onWheel(e));
        this.canvas.addEventListener("contextmenu", e => e.preventDefault());
        window.addEventListener("keydown", e => this.onKeyDown(e));
        window.addEventListener("keyup", e => this.onKeyUp(e));
    }
    getMousePosition(e) {
        const r = this.canvas.getBoundingClientRect();
        return new Vector2(e.clientX - r.left, e.clientY - r.top);
    }
    onMouseDown(e) {
        this.mouse = this.getMousePosition(e);
        this.worldMouse = this.camera.screenToWorld(this.mouse.x, this.mouse.y);
        if (e.button === 0) this.leftDown = true;
        this.emit("mousedown", { button: e.button, screen: this.mouse.clone(), world: this.worldMouse.clone() });
    }
    onMouseMove(e) {
        this.mouse = this.getMousePosition(e);
        this.worldMouse = this.camera.screenToWorld(this.mouse.x, this.mouse.y);
        this.emit("mousemove", { screen: this.mouse.clone(), world: this.worldMouse.clone() });
    }
    onMouseUp(e) {
        if (e.button === 0) this.leftDown = false;
        this.emit("mouseup", { button: e.button });
    }
    onWheel(e) {
        e.preventDefault();
        this.emit("wheel", { deltaY: e.deltaY });
    }
    onKeyDown(e) { this.keys.add(e.code); this.emit("keydown", e); }
    onKeyUp(e) { this.keys.delete(e.code); this.emit("keyup", e); }
    getWorldPosition() { return this.worldMouse.clone(); }
    isLeftDown() { return this.leftDown; }
    update() {}
    initialize() {}
    dispose() { this.clearAll(); }
}