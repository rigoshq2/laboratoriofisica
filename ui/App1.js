class App {
    constructor(kernel) {
        this.kernel = kernel;
        this.engine = null;
        this.toolController = null;
        this.propertiesPanel = null;
        this.initialize();
    }

    initialize() {
        this.kernel.log("Creando Engine...");
        const canvas = document.getElementById("rspCanvas");
        if (!canvas) {
            this.kernel.log("ERROR: Canvas no encontrado.");
            return;
        }
        this.engine = new Engine(canvas);
        this.kernel.log("Engine: " + this.engine.getName() + " v" + this.engine.getVersion());

        this.toolController = new ToolController(this.engine);
        this.engine.setUI({ toolController: this.toolController });

        // Crear panel de propiedades
        this.propertiesPanel = new PropertiesPanel(this.engine);

        this.installUIEvents();
        this.createDemoScene();
        this.engine.start();
        this.kernel.log("Motor en ejecución.");
    }

    installUIEvents() {
        document.querySelectorAll("[data-tool]").forEach(btn => {
            btn.addEventListener("click", () => {
                const tool = btn.getAttribute("data-tool");
                this.toolController.setTool(tool);
                this.kernel.log("Herramienta: " + tool);
            });
        });

        const btnSave = document.getElementById("btnSave");
        if (btnSave) {
            btnSave.addEventListener("click", () => {
                const json = this.engine.saveScene();
                console.log(json);
                this.kernel.log("💾 Escena guardada (ver consola F12)");
            });
        }

        const btnClear = document.getElementById("btnClear");
        if (btnClear) {
            btnClear.addEventListener("click", () => {
                this.engine.clearScene();
                if (this.propertiesPanel) {
                    this.propertiesPanel.currentObject = null;
                    this.propertiesPanel.render();
                }
                this.kernel.log("🗑️ Escena limpiada");
            });
        }
    }

    createDemoScene() {
        const laser = new Laser();
        laser.setPosition(-300, 0);
        laser.direction.set(1, 0);
        this.engine.addObject(laser);

        const lens = new Lens("converging");
        lens.setPosition(0, 0);
        this.engine.addObject(lens);

        const detector = new Detector();
        detector.setPosition(150, 0);
        this.engine.addObject(detector);

        this.kernel.log("🎬 Escena demo: Láser → Lente Conv. → Detector");
    }

    getEngine() { return this.engine; }

    dispose() {
        if (this.engine) this.engine.destroy();
    }
}