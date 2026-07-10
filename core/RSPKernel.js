/**
 * RIGO SCIENCE PLATFORM - RSPKernel.js
 */
"use strict";

class RSPKernel {
    constructor() {
        this.version = "0.0.1";
        this.state = "CREATED";
        this.application = null;
    }
    start() {
        this.changeState("BOOTING");
        this.log("Inicializando Kernel...");
        this.updateStatus("statusKernel", "OK");
        this.application = new App(this);
        this.updateStatus("statusApplication", "OK");
        this.changeState("READY");
        this.log("Kernel listo.");
        this.changeState("RUNNING");
        this.log("Sistema en ejecución.");
    }
    changeState(state) {
        this.state = state;
        this.log("Estado: " + state);
    }
    log(message) {
        console.log(message);
        const panel = document.getElementById("rspConsole");
        if (!panel) return;
        const line = document.createElement("div");
        line.textContent = message;
        panel.appendChild(line);
    }
    updateStatus(id, value) {
        const el = document.getElementById(id);
        if (el) el.textContent = value;
    }
}