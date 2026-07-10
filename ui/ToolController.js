/**
 * ==========================================================
 * RIGO SCIENCE PLATFORM - ToolController.js
 * Controlador de herramientas - Crea objetos al hacer click
 * ==========================================================
 */
class ToolController {
    constructor(engine) {
        this.engine = engine;
        this.currentTool = null;
    }

    setTool(toolName) {
        this.currentTool = toolName;
        document.querySelectorAll(".toolbar button").forEach(b => b.classList.remove("active"));
        const btn = document.querySelector('[data-tool="' + toolName + '"]');
        if (btn) btn.classList.add("active");
    }

    clearTool() {
        this.currentTool = null;
        document.querySelectorAll(".toolbar button").forEach(b => b.classList.remove("active"));
    }

    onMouseDown(event) {
        if (!this.currentTool) return;
        const world = event.world;
        let obj = null;

        switch (this.currentTool) {
            // Fuentes de luz
            case "laser":
                obj = new Laser();
                break;
            case "laser2":
                obj = new MultiRayLaser(2);
                break;
            case "laser3":
                obj = new MultiRayLaser(3);
                break;
            case "laser5":
                obj = new MultiRayLaser(5);
                break;
            case "flashlight":
                obj = new Flashlight();
                break;
            case "parallel":
                obj = new ParallelLight();
                break;

            // Espejos
            case "mirror":
                obj = new Mirror();
                break;
            case "concave-mirror":
                obj = new CurvedMirror("concave");
                break;
            case "convex-mirror":
                obj = new CurvedMirror("convex");
                break;

            // Lentes convergentes
            case "biconvex":
                obj = new Lens("biconvex");
                break;
            case "plano-convex":
                obj = new Lens("plano-convex");
                break;
            case "convex-meniscus":
                obj = new Lens("convex-meniscus");
                break;

            // Lentes divergentes
            case "biconcave":
                obj = new Lens("biconcave");
                break;
            case "plano-concave":
                obj = new Lens("plano-concave");
                break;
            case "concave-meniscus":
                obj = new Lens("concave-meniscus");
                break;

            // Prismas
            case "triangular-prism":
                obj = new Prism("triangular");
                break;
            case "right-triangle-prism":
                obj = new Prism("right-triangle");
                break;
            case "plate-prism":
                obj = new Prism("plate");
                break;
            case "blocker":
                obj = new Blocker();
                break;
            case "detector":
                obj = new Detector();
                break;
            case "protractor":
                obj = new Protractor();
                break;
        }

        if (obj) {
            obj.setPosition(world.x, world.y);
            this.engine.addObject(obj);
            this.clearTool();
        }
    }

    onMouseMove() {}
    onMouseUp() {}
}