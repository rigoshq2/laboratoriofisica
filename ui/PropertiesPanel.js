/**
 * ==========================================================
 * RIGO SCIENCE PLATFORM - PropertiesPanel.js
 * Panel de propiedades del objeto seleccionado.
 * ==========================================================
 */
class PropertiesPanel {
    constructor(engine) {
        this.engine = engine;
        this.container = document.getElementById("propertiesPanel");
        this.currentObject = null;
        this.installEvents();
        this.render();
    }

    installEvents() {
        // Escuchar cambios de selección directamente del engine
        // El Engine ya tiene un sistema de selección interno
        const self = this;
        
        // Verificar periódicamente si cambió la selección
        setInterval(() => {
            self.onSelectionChange();
        }, 100);
    }

    onSelectionChange() {
        const newObject = this.engine.selection.object;
        if (newObject !== this.currentObject) {
            this.currentObject = newObject;
            this.render();
        }
    }

    /** Renderiza el panel según el objeto seleccionado */
    render() {
        if (!this.container) return;

        if (!this.currentObject) {
            this.container.innerHTML = `
                <div class="props-empty">
                    <p>🖱️ Selecciona un objeto</p>
                    <p class="props-hint">para ver sus propiedades</p>
                </div>
            `;
            return;
        }

        const obj = this.currentObject;
        let html = `
            <div class="props-header">
                <span class="props-type">${this.getTypeIcon(obj.type)}</span>
                <span class="props-name">${obj.name}</span>
            </div>
            <div class="props-section">
                <div class="props-title"> Posición</div>
                ${this.numberField("X", "prop-x", obj.position.x.toFixed(1), 1)}
                ${this.numberField("Y", "prop-y", obj.position.y.toFixed(1), 1)}
            </div>
            <div class="props-section">
                <div class="props-title">🔄 Rotación</div>
                ${this.numberField("Ángulo (°)", "prop-rotation", 
                    (obj.rotation * 180 / Math.PI).toFixed(1), 1)}
            </div>
        `;

        // Propiedades específicas según el tipo
        html += this.getSpecificProperties(obj);

        this.container.innerHTML = html;
        this.attachInputEvents(obj);
    }

    /** Devuelve el ícono según el tipo de objeto */
    getTypeIcon(type) {
        const icons = {
            "Laser": "🔴",
            "MultiRayLaser": "🔴",
            "Flashlight": "💡",
            "ParallelLight": "️",
            "Mirror": "🪞",
            "CurvedMirror": "🪞",
            "Lens": "🔵",
            "Prism": "🔷",
            "Blocker": "⚫",
            "Detector": "🟢",
            "Protractor": "📐"
        };
        return icons[type] || "⚪";
    }

    /** Genera propiedades específicas según el tipo */
    getSpecificProperties(obj) {
        let html = '<div class="props-section"><div class="props-title">⚙️ Propiedades</div>';

        switch (obj.type) {
            case "Laser":
                html += this.colorField("Color", "prop-color", obj.color);
                html += this.numberField("Potencia", "prop-power", obj.power, 0.1, 0, 10);
                html += this.numberField("Alcance", "prop-range", obj.range, 10, 0, 5000);
                html += this.numberField("Max. rebotes", "prop-bounces", obj.maxBounces, 1, 0, 50);
                html += this.numberField("Dir. X", "prop-dirx", obj.direction.x.toFixed(3), 0.01);
                html += this.numberField("Dir. Y", "prop-diry", obj.direction.y.toFixed(3), 0.01);
                break;

            case "MultiRayLaser":
                html += this.colorField("Color", "prop-color", obj.color);
                html += this.numberField("Nº de rayos", "prop-rayCount", obj.rayCount, 1, 2, 20);
                html += this.numberField("Separación", "prop-raySpacing", obj.raySpacing, 1, 1, 100);
                html += this.numberField("Potencia", "prop-power", obj.power, 0.1, 0, 10);
                html += this.numberField("Alcance", "prop-range", obj.range, 10, 0, 5000);
                html += this.numberField("Max. rebotes", "prop-bounces", obj.maxBounces, 1, 0, 50);
                break;

            case "Flashlight":
                html += this.colorField("Color", "prop-color", obj.color);
                html += this.numberField("Nº de rayos", "prop-rayCount", obj.rayCount, 1, 3, 30);
                html += this.numberField("Ángulo cono (°)", "prop-coneAngle",
                    (obj.coneAngle * 180 / Math.PI).toFixed(1), 1, 5, 180);
                html += this.numberField("Potencia", "prop-power", obj.power, 0.1, 0, 10);
                html += this.numberField("Alcance", "prop-range", obj.range, 10, 0, 5000);
                html += this.numberField("Max. rebotes", "prop-bounces", obj.maxBounces, 1, 0, 50);
                break;

            case "ParallelLight":
                html += this.colorField("Color", "prop-color", obj.color);
                html += this.numberField("Nº de rayos", "prop-rayCount", obj.rayCount, 1, 3, 50);
                html += this.numberField("Ancho del haz", "prop-beamWidth", obj.beamWidth, 5, 10, 500);
                html += this.numberField("Potencia", "prop-power", obj.power, 0.1, 0, 10);
                html += this.numberField("Alcance", "prop-range", obj.range, 10, 0, 5000);
                html += this.numberField("Max. rebotes", "prop-bounces", obj.maxBounces, 1, 0, 50);
                break;

            case "Mirror":
                html += this.colorField("Color", "prop-color", obj.color);
                html += this.numberField("Longitud", "prop-length", obj.length, 1, 10, 500);
                html += this.numberField("Reflectividad", "prop-reflectivity", obj.reflectivity, 0.05, 0, 1);
                break;

            case "CurvedMirror":
                html += this.colorField("Color", "prop-color", obj.color);
                html += this.numberField("Diámetro", "prop-diameter", obj.diameter, 1, 10, 500);
                html += this.numberField("Grosor", "prop-thickness", obj.thickness, 1, 1, 100);
                html += this.numberField("Radio curvatura", "prop-radius", obj.radiusOfCurvature, 5, 20, 1000);
                html += this.numberField("Reflectividad", "prop-reflectivity", obj.reflectivity, 0.05, 0, 1);
                html += this.selectField("Tipo", "prop-mirrorType", obj.mirrorType, [
                    { value: "concave", label: "Cóncavo" },
                    { value: "convex", label: "Convexo" }
                ]);
                break;

            case "Lens":
                html += this.colorField("Color", "prop-color", obj.color);
                html += this.numberField("Diámetro", "prop-diameter", obj.diameter, 1, 10, 500);
                html += this.numberField("Grosor", "prop-thickness", obj.thickness, 1, 1, 100);
                html += this.numberField("Radio curvatura", "prop-radius", obj.radiusOfCurvature, 5, 20, 1000);
                html += this.numberField("Índice refracción", "prop-n", obj.refractiveIndex, 0.01, 1, 3);
                html += this.selectField("Tipo", "prop-lensType", obj.lensType, [
                    { value: "biconvex", label: "Biconvexa" },
                    { value: "plano-convex", label: "Plano-Convexa" },
                    { value: "convex-meniscus", label: "Menisco Convergente" },
                    { value: "biconcave", label: "Bicóncava" },
                    { value: "plano-concave", label: "Plano-Cóncava" },
                    { value: "concave-meniscus", label: "Menisco Divergente" }
                ]);
                break;

            case "Prism":
                html += this.colorField("Color", "prop-color", obj.color);
                html += this.numberField("Tamaño", "prop-size", obj.size, 1, 10, 500);
                html += this.numberField("Índice refracción", "prop-n", obj.refractiveIndex, 0.01, 1, 3);
                html += this.selectField("Tipo", "prop-prismType", obj.prismType, [
                    { value: "triangular", label: "Triangular" },
                    { value: "right-triangle", label: "Recto (90°)" },
                    { value: "plate", label: "Lámina caras paralelas" }
                ]);
                break;

            case "Blocker":
                html += this.colorField("Color", "prop-color", obj.color);
                html += this.numberField("Radio", "prop-radius", obj.radius, 1, 5, 200);
                break;

            case "Detector":
                html += this.colorField("Color", "prop-color", obj.color);
                html += this.numberField("Radio", "prop-radius", obj.radius, 1, 5, 200);
                html += `
                    <div class="props-info">
                        <span>Intensidad:</span>
                        <strong>${(obj.intensity * 100).toFixed(1)}%</strong>
                    </div>
                `;
                break;

            case "Protractor":
                html += this.colorField("Color", "prop-color", obj.color);
                html += this.numberField("Radio", "prop-radius", obj.radius, 5, 20, 200);
                html += this.numberField("Ángulo (°)", "prop-angle", obj.angle.toFixed(1), 0.5, -360, 360);
                break;
        }

        html += '</div>';
        html += `
            <div class="props-actions">
                <button class="props-btn btn-delete" id="btnDeleteObj">🗑️ Eliminar</button>
                <button class="props-btn btn-center" id="btnCenterObj"> Centrar</button>
            </div>
        `;
        return html;
    }

    /** Genera un campo numérico */
    numberField(label, id, value, step, min, max) {
        let attrs = `step="${step}"`;
        if (min !== undefined) attrs += ` min="${min}"`;
        if (max !== undefined) attrs += ` max="${max}"`;
        return `
            <div class="props-field">
                <label>${label}</label>
                <input type="number" id="${id}" value="${value}" ${attrs}>
            </div>
        `;
    }

    /** Genera un campo de color */
    colorField(label, id, value) {
        return `
            <div class="props-field">
                <label>${label}</label>
                <input type="color" id="${id}" value="${value}">
            </div>
        `;
    }

    /** Genera un campo select */
    selectField(label, id, currentValue, options) {
        const optionsHtml = options.map(opt =>
            `<option value="${opt.value}" ${opt.value === currentValue ? "selected" : ""}>${opt.label}</option>`
        ).join("");
        return `
            <div class="props-field">
                <label>${label}</label>
                <select id="${id}">${optionsHtml}</select>
            </div>
        `;
    }

    /** Conecta los eventos de los inputs */
    attachInputEvents(obj) {
        if (!obj) return;

        // Posición
        this.bind("prop-x", (v) => obj.position.x = parseFloat(v));
        this.bind("prop-y", (v) => obj.position.y = parseFloat(v));

        // Rotación
        this.bind("prop-rotation", (v) => obj.rotation = parseFloat(v) * Math.PI / 180);

        // Propiedades específicas
        switch (obj.type) {
            case "Laser":
                this.bind("prop-color", (v) => obj.color = v);
                this.bind("prop-power", (v) => obj.power = parseFloat(v));
                this.bind("prop-range", (v) => obj.range = parseFloat(v));
                this.bind("prop-bounces", (v) => obj.maxBounces = parseInt(v));
                this.bind("prop-dirx", (v) => {
                    obj.direction.x = parseFloat(v);
                    obj.direction.normalize();
                });
                this.bind("prop-diry", (v) => {
                    obj.direction.y = parseFloat(v);
                    obj.direction.normalize();
                });
                break;

            case "MultiRayLaser":
                this.bind("prop-color", (v) => obj.color = v);
                this.bind("prop-rayCount", (v) => obj.rayCount = parseInt(v));
                this.bind("prop-raySpacing", (v) => obj.raySpacing = parseFloat(v));
                this.bind("prop-power", (v) => obj.power = parseFloat(v));
                this.bind("prop-range", (v) => obj.range = parseFloat(v));
                this.bind("prop-bounces", (v) => obj.maxBounces = parseInt(v));
                break;

            case "Flashlight":
                this.bind("prop-color", (v) => obj.color = v);
                this.bind("prop-rayCount", (v) => obj.rayCount = parseInt(v));
                this.bind("prop-coneAngle", (v) => obj.coneAngle = parseFloat(v) * Math.PI / 180);
                this.bind("prop-power", (v) => obj.power = parseFloat(v));
                this.bind("prop-range", (v) => obj.range = parseFloat(v));
                this.bind("prop-bounces", (v) => obj.maxBounces = parseInt(v));
                break;

            case "ParallelLight":
                this.bind("prop-color", (v) => obj.color = v);
                this.bind("prop-rayCount", (v) => obj.rayCount = parseInt(v));
                this.bind("prop-beamWidth", (v) => obj.beamWidth = parseFloat(v));
                this.bind("prop-power", (v) => obj.power = parseFloat(v));
                this.bind("prop-range", (v) => obj.range = parseFloat(v));
                this.bind("prop-bounces", (v) => obj.maxBounces = parseInt(v));
                break;

            case "Mirror":
                this.bind("prop-color", (v) => obj.color = v);
                this.bind("prop-length", (v) => obj.length = parseFloat(v));
                this.bind("prop-reflectivity", (v) => obj.reflectivity = parseFloat(v));
                break;

            case "CurvedMirror":
                this.bind("prop-color", (v) => obj.color = v);
                this.bind("prop-diameter", (v) => obj.diameter = parseFloat(v));
                this.bind("prop-thickness", (v) => obj.thickness = parseFloat(v));
                this.bind("prop-radius", (v) => obj.radiusOfCurvature = parseFloat(v));
                this.bind("prop-reflectivity", (v) => obj.reflectivity = parseFloat(v));
                this.bind("prop-mirrorType", (v) => {
                    obj.mirrorType = v;
                    const names = {
                        "concave": "Espejo Cóncavo",
                        "convex": "Espejo Convexo"
                    };
                    obj.name = names[v] || "Espejo";
                    this.render();
                });
                break;

            case "Lens":
                this.bind("prop-color", (v) => obj.color = v);
                this.bind("prop-diameter", (v) => {
                    obj.diameter = parseFloat(v);
                    obj.length = obj.diameter;
                });
                this.bind("prop-thickness", (v) => obj.thickness = parseFloat(v));
                this.bind("prop-radius", (v) => obj.radiusOfCurvature = parseFloat(v));
                this.bind("prop-n", (v) => obj.refractiveIndex = parseFloat(v));
                this.bind("prop-lensType", (v) => {
                    obj.lensType = v;
                    const names = {
                        "biconvex": "Lente Biconvexa",
                        "plano-convex": "Lente Plano-Convexa",
                        "convex-meniscus": "Menisco Convexo",
                        "biconcave": "Lente Bicóncava",
                        "plano-concave": "Lente Plano-Cóncava",
                        "concave-meniscus": "Menisco Cóncavo"
                    };
                    obj.name = names[v] || "Lente";
                    this.render();
                });
                break;

            case "Prism":
                this.bind("prop-color", (v) => obj.color = v);
                this.bind("prop-size", (v) => obj.size = parseFloat(v));
                this.bind("prop-n", (v) => obj.refractiveIndex = parseFloat(v));
                this.bind("prop-prismType", (v) => {
                    obj.prismType = v;
                    var names = {
                        "triangular": "Prisma Triangular",
                        "right-triangle": "Prisma Recto",
                        "plate": "Lámina Caras Paralelas"
                    };
                    obj.name = names[v] || "Prisma";
                    this.render();
                });
                break;

            case "Blocker":
                this.bind("prop-color", (v) => obj.color = v);
                this.bind("prop-radius", (v) => obj.radius = parseFloat(v));
                break;

            case "Detector":
                this.bind("prop-color", (v) => obj.color = v);
                this.bind("prop-radius", (v) => obj.radius = parseFloat(v));
                break;

            case "Protractor":
                this.bind("prop-color", (v) => obj.color = v);
                this.bind("prop-radius", (v) => obj.radius = parseFloat(v));
                this.bind("prop-angle", (v) => obj.angle = parseFloat(v));
                break;
        }

        // Botones de acción
        const btnDelete = document.getElementById("btnDeleteObj");
        if (btnDelete) {
            btnDelete.addEventListener("click", () => {
                this.engine.scene.remove(obj);
                this.engine.clearSelection();
                this.currentObject = null;
                this.render();
            });
        }

        const btnCenter = document.getElementById("btnCenterObj");
        if (btnCenter) {
            btnCenter.addEventListener("click", () => {
                this.engine.camera.centerOn(obj.position);
            });
        }
    }

    /** Conecta un input a una función de actualización */
    bind(id, callback) {
        const el = document.getElementById(id);
        if (!el) return;
        el.addEventListener("input", () => callback(el.value));
        el.addEventListener("change", () => callback(el.value));
    }

    /** Actualiza el panel (llamar desde el loop si hay detector) */
    update() {
        if (this.currentObject && this.currentObject.type === "Detector") {
            const el = document.querySelector(".props-info strong");
            if (el) {
                el.textContent = (this.currentObject.intensity * 100).toFixed(1) + "%";
            }
        }
    }
}