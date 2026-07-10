/**
 * ==========================================================
 * RIGO SCIENCE PLATFORM - Engine.js
 * Núcleo principal del motor de simulación.
 * RSP Engine v4.1 - Compatible con múltiples fuentes de luz
 * ==========================================================
 */
class Engine extends EventEmitter {
    constructor(canvas) {
        super();
        this.version = "4.1.0";
        this.name = "RSP Engine";
        this.events = new Map();

        // Canvas
        this.canvas = null;
        this.context = null;
        this.width = 0;
        this.height = 0;

        // Estado de ejecución
        this.running = false;
        this.paused = false;
        this.deltaTime = 0;
        this.elapsedTime = 0;
        this.lastFrameTime = 0;
        this.animationFrameId = null;

        // Módulos principales
        this.camera = null;
        this.scene = null;
        this.renderer = null;
        this.input = null;
        this.rayManager = null;
        this.ui = null;

        // Estadísticas
        this.statistics = { fps: 0, objects: 0, updates: 0, drawCalls: 0 };

        // Configuración
        this.settings = {
            background: "#F5F5F5",
            gridEnabled: true,
            snapEnabled: false,
            gridSize: 50
        };

        // Sistema de selección
        this.selection = {
            object: null,
            dragging: null,
            offset: new Vector2()
        };

        // Contadores internos
        this.frameCounter = 0;
        this.fpsTimer = 0;
        this.fps = 0;
        this.initialized = false;

        // Inicializar
        this.initializeCanvas(canvas);
        this.initializeEngine();
    }

    /* ==========================================================
       INICIALIZACIÓN
       ========================================================== */

    initializeCanvas(canvas) {
        this.canvas = (typeof canvas === "string")
            ? document.getElementById(canvas)
            : canvas;
        if (!this.canvas) throw new Error("Canvas no encontrado");
        this.context = this.canvas.getContext("2d");
        this.resizeCanvas();
    }

    initializeEngine() {
        this.camera = new Camera2D(this.width, this.height);
        this.scene = new Scene("Laboratorio");
        this.renderer = new Renderer(this.canvas, this.camera);
        this.input = new InputManager(this.canvas, this.camera);
        this.rayManager = new RayManager();

        window.addEventListener("resize", () => this.resizeCanvas());

        this.input.on("mousedown", e => this.handleMouseDown(e));
        this.input.on("mousemove", e => this.handleMouseMove(e));
        this.input.on("mouseup", e => this.handleMouseUp(e));
        this.input.on("wheel", e => this.handleMouseWheel(e));
        this.input.on("keydown", e => this.handleKeyDown(e));

        this.initialized = true;
    }

    resizeCanvas() {
        this.width = this.canvas.clientWidth;
        this.height = this.canvas.clientHeight;
        this.canvas.width = this.width;
        this.canvas.height = this.height;
        if (this.renderer) this.renderer.resize(this.width, this.height);
        if (this.camera) this.camera.resize(this.width, this.height);
    }

    /* ==========================================================
       GAME LOOP
       ========================================================== */

    start() {
        if (this.running) return;
        this.running = true;
        this.lastFrameTime = performance.now();
        this.requestNextFrame();
    }

    stop() {
        this.running = false;
        if (this.animationFrameId) {
            cancelAnimationFrame(this.animationFrameId);
            this.animationFrameId = null;
        }
    }

    loop(t) {
        if (!this.running) return;

        // Time step
        this.deltaTime = (t - this.lastFrameTime) / 1000;
        this.lastFrameTime = t;
        this.elapsedTime += this.deltaTime;

        // FPS counter
        this.frameCounter++;
        this.fpsTimer += this.deltaTime;
        if (this.fpsTimer >= 1) {
            this.fps = this.frameCounter;
            this.statistics.fps = this.fps;
            this.frameCounter = 0;
            this.fpsTimer = 0;
        }

        // Update
        this.scene.update(this.deltaTime);

        // CORREGIDO: El RayManager se encarga de todo
        // Busca automáticamente todas las LightSource y traza sus rayos
        this.rayManager.update(this.scene);

        // Estadísticas
        this.statistics.objects = this.scene.count();

        // Render
        this.renderer.beginFrame();
        this.renderer.renderScene(this.scene, this.rayManager);
        this.renderer.endFrame();

        if (this.running) this.requestNextFrame();
    }

    requestNextFrame() {
        this.animationFrameId = requestAnimationFrame(t => this.loop(t));
    }

    /* ==========================================================
       INPUT - MOUSE
       ========================================================== */

    handleMouseDown(e) {
        const mouse = this.input.getWorldPosition();
        const existingObj = this.scene.pick(mouse);

        if (existingObj) {
            // Click sobre objeto existente → SELECCIONAR
            this.clearSelection();
            this.selection.object = existingObj;
            this.selection.dragging = existingObj;
            existingObj.selected = true;
            this.selection.offset = Vector2.subtract(mouse, existingObj.position);
        } else {
            // Click en vacío → CREAR objeto si hay herramienta activa
            if (this.ui && this.ui.toolController) {
                this.ui.toolController.onMouseDown(e);
            }
        }
    }

    handleMouseMove(e) {
        this.dragSelectedObject();
    }

    handleMouseUp(e) {
        this.selection.dragging = null;
    }

    handleMouseWheel(e) {
        if (e.deltaY < 0) this.camera.zoomIn();
        else this.camera.zoomOut();
    }

    /* ==========================================================
       INPUT - TECLADO
       ========================================================== */

    handleKeyDown(e) {
        switch (e.code) {
            case "Delete":
                this.deleteSelection();
                break;
            case "Escape":
                this.clearSelection();
                break;
            case "KeyG":
                this.settings.gridEnabled = !this.settings.gridEnabled;
                break;
            case "KeyH":
                this.settings.snapEnabled = !this.settings.snapEnabled;
                break;
            case "KeyQ":
                this.rotateSelection(-Math.PI / 24);
                break;
            case "KeyE":
                this.rotateSelection(Math.PI / 24);
                break;
        }
    }

    /* ==========================================================
       SELECCIÓN Y ARRASTRE
       ========================================================== */

    dragSelectedObject() {
        if (!this.selection.dragging || !this.input.isLeftDown()) return;
        const mouse = this.input.getWorldPosition();
        let x = mouse.x - this.selection.offset.x;
        let y = mouse.y - this.selection.offset.y;
        if (this.settings.snapEnabled) {
            const s = this.settings.gridSize;
            x = Math.round(x / s) * s;
            y = Math.round(y / s) * s;
        }
        this.selection.dragging.setPosition(x, y);
    }

    rotateSelection(angle) {
        if (this.selection.object) {
            this.selection.object.rotation += angle;
        }
    }

    deleteSelection() {
        if (!this.selection.object) return;
        this.scene.remove(this.selection.object);
        this.clearSelection();
    }

    clearSelection() {
        if (this.selection.object) {
            this.selection.object.selected = false;
        }
        this.selection.object = null;
        this.selection.dragging = null;
    }

    /* ==========================================================
       GESTIÓN DE ESCENA
       ========================================================== */

    addObject(o) {
        if (o) this.scene.add(o);
        return o;
    }

    removeObject(o) {
        if (!o) return;
        this.scene.remove(o);
        if (this.selection.object === o) this.clearSelection();
    }

    clearScene() {
        this.scene.clear();
        this.clearSelection();
    }

    saveScene() {
        return JSON.stringify(this.scene.toJSON(), null, 4);
    }

    /* ==========================================================
       API PÚBLICA
       ========================================================== */

    setUI(ui) { this.ui = ui; }
    getName() { return this.name; }
    getVersion() { return this.version; }
    destroy() { this.stop(); }
}