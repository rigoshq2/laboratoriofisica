/**
 * App.js - Compatible con Engine v4.1
 */
class App {
    constructor() {
        this.engine = null;
        this.canvas = null;
        this.currentTool = null;
        this.propertiesPanel = null;
    }

    init() {
        try {
            console.log("Inicializando App...");
            
            this.canvas = document.getElementById("rspCanvas");
            if (!this.canvas) {
                throw new Error("Canvas no encontrado");
            }

            // Crear engine (ya crea su propia escena, cámara, input, etc.)
            if (typeof Engine === 'undefined') {
                throw new Error("Engine no está definido");
            }
            this.engine = new Engine(this.canvas);

            // Crear ToolController - PASANDO EL ENGINE COMPLETO
            if (typeof ToolController !== 'undefined') {
                if (!this.engine.ui) {
                    this.engine.ui = {};
                }
                this.engine.ui.toolController = new ToolController(this.engine);
            }

            // Crear panel de propiedades (pasando el engine)
            if (typeof PropertiesPanel !== 'undefined') {
                this.propertiesPanel = new PropertiesPanel(this.engine);
            }

            this.setupEvents();
            this.engine.start();
            this.updateStatus("RUNNING");
            
            console.log("✅ App inicializada correctamente");
        } catch (error) {
            console.error("❌ Error al inicializar App:", error);
            this.showError(error.message);
        }
    }

    showError(message) {
        var container = document.getElementById("rspCanvasContainer");
        if (container) {
            container.innerHTML = '<div style="color: red; padding: 20px; font-family: monospace;">' +
                '<h2>❌ Error</h2>' +
                '<p>' + message + '</p>' +
                '<p>Revisa la consola (F12) para más detalles</p>' +
                '</div>';
        }
    }

    setupEvents() {
        var self = this;

        // Botones de herramientas
        var buttons = document.querySelectorAll("[data-tool]");
        buttons.forEach(function(btn) {
            btn.addEventListener("click", function(e) {
                var tool = e.target.getAttribute("data-tool");
                self.selectTool(tool);
            });
        });

        // Botón guardar
        var btnSave = document.getElementById("btnSave");
        if (btnSave) {
            btnSave.addEventListener("click", function() {
                self.saveScene();
            });
        }

        // Botón cargar
        var btnLoad = document.getElementById("btnLoad");
        if (btnLoad) {
            btnLoad.addEventListener("click", function() {
                self.loadScene();
            });
        }

        // Botón limpiar
        var btnClear = document.getElementById("btnClear");
        if (btnClear) {
            btnClear.addEventListener("click", function() {
                self.clearScene();
            });
        }
    }

    selectTool(tool) {
        this.currentTool = tool;
        
        // El ToolController ya existe (creado en init), solo actualizar la herramienta
        if (this.engine.ui && this.engine.ui.toolController) {
            this.engine.ui.toolController.setTool(tool);
        }
        
        this.log("Herramienta: " + tool);
    }

    saveScene() {
        try {
            var json = this.engine.saveScene();
            var blob = new Blob([json], { type: "application/json" });
            var url = URL.createObjectURL(blob);

            var a = document.createElement("a");
            a.href = url;
            a.download = "escena_optica.json";
            a.click();

            URL.revokeObjectURL(url);
            this.log("Escena guardada");
        } catch (error) {
            console.error("Error al guardar:", error);
            this.log("Error al guardar escena");
        }
    }

    loadScene() {
        var input = document.createElement("input");
        input.type = "file";
        input.accept = ".json";

        var self = this;
        input.onchange = function(e) {
            var file = e.target.files[0];
            if (!file) return;

            var reader = new FileReader();
            reader.onload = function(event) {
                try {
                    var data = JSON.parse(event.target.result);
                    self.engine.clearScene();

                    if (data.objects && Array.isArray(data.objects)) {
                        for (var i = 0; i < data.objects.length; i++) {
                            var objData = data.objects[i];
                            var obj = self.createObjectFromJSON(objData);
                            if (obj) {
                                self.engine.addObject(obj);
                            }
                        }
                    }
                    self.log("Escena cargada: " + (data.objects ? data.objects.length : 0) + " objetos");
                } catch (err) {
                    console.error("Error al cargar:", err);
                    self.log("Error al cargar escena");
                }
            };
            reader.readAsText(file);
        };

        input.click();
    }

    createObjectFromJSON(data) {
        var obj = null;

        try {
            switch (data.type) {
                case "Laser":
                    if (typeof Laser !== 'undefined') obj = new Laser();
                    break;
                case "MultiRayLaser":
                    if (typeof MultiRayLaser !== 'undefined') obj = new MultiRayLaser(data.rayCount);
                    break;
                case "Flashlight":
                    if (typeof Flashlight !== 'undefined') obj = new Flashlight();
                    break;
                case "ParallelLight":
                    if (typeof ParallelLight !== 'undefined') obj = new ParallelLight();
                    break;
                case "Mirror":
                    if (typeof Mirror !== 'undefined') obj = new Mirror();
                    break;
                case "CurvedMirror":
                    if (typeof CurvedMirror !== 'undefined') obj = new CurvedMirror(data.mirrorType);
                    break;
                case "Prism":
                    if (typeof Prism !== 'undefined') obj = new Prism(data.prismType || "triangular");
                    break;
                case "Lens":
                    if (typeof Lens !== 'undefined') obj = new Lens(data.lensType);
                    break;
                case "Blocker":
                    if (typeof Blocker !== 'undefined') obj = new Blocker();
                    break;
                case "Detector":
                    if (typeof Detector !== 'undefined') obj = new Detector();
                    break;
                case "Protractor":
                    if (typeof Protractor !== 'undefined') obj = new Protractor();
                    break;
            }

            if (obj && data.position && typeof Vector2 !== 'undefined') {
                obj.position = Vector2.fromJSON(data.position);
                obj.rotation = data.rotation || 0;
                
                if (data.diameter) obj.diameter = data.diameter;
                if (data.thickness) obj.thickness = data.thickness;
                if (data.radiusOfCurvature) obj.radiusOfCurvature = data.radiusOfCurvature;
                if (data.refractiveIndex) obj.refractiveIndex = data.refractiveIndex;
                if (data.reflectivity) obj.reflectivity = data.reflectivity;
                if (data.color) obj.color = data.color;
                if (data.size) obj.size = data.size;
                if (data.rayCount) obj.rayCount = data.rayCount;
                if (data.raySpacing) obj.raySpacing = data.raySpacing;
                if (data.coneAngle) obj.coneAngle = data.coneAngle;
                if (data.beamWidth) obj.beamWidth = data.beamWidth;
            }
        } catch (error) {
            console.error("Error al crear desde JSON:", error);
        }

        return obj;
    }

    clearScene() {
        if (confirm("¿Limpiar la escena?")) {
            this.engine.clearScene();
            this.log("Escena limpiada");
        }
    }

    createDemoScene() {
        try {
            if (typeof Laser !== 'undefined') {
                var laser = new Laser();
                laser.position = new Vector2(200, 300);
                this.engine.addObject(laser);
            }

            if (typeof Lens !== 'undefined') {
                var lens = new Lens("biconvex");
                lens.position = new Vector2(400, 300);
                this.engine.addObject(lens);
            }

            if (typeof Detector !== 'undefined') {
                var detector = new Detector();
                detector.position = new Vector2(600, 300);
                this.engine.addObject(detector);
            }

            this.log("Escena demo creada");
        } catch (error) {
            console.error("Error en demo:", error);
        }
    }

    updateStatus(status) {
        var el = document.getElementById("statusApplication");
        if (el) {
            el.textContent = status;
        }
    }

    log(message) {
        var consoleEl = document.getElementById("rspConsole");
        if (consoleEl) {
            var div = document.createElement("div");
            div.textContent = "> " + message;
            consoleEl.appendChild(div);
            consoleEl.scrollTop = consoleEl.scrollHeight;
        }
        console.log("[App] " + message);
    }
}

// Inicializar cuando el DOM esté listo
window.addEventListener("DOMContentLoaded", function() {
    try {
        var app = new App();
        app.init();
        window.app = app;
    } catch (error) {
        console.error("Error fatal:", error);
        document.body.innerHTML = '<h1 style="color: red;">Error: ' + error.message + '</h1>';
    }
});