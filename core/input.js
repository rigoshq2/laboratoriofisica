/*
=========================================================
Laboratorio Virtual de Óptica
La Luz con el Profe Rigo

Archivo:
input.js

Administrador de entrada (Mouse + Teclado)

=========================================================
*/

class InputManager extends EventEmitter {

    constructor(canvas, camera) {

        super();

        this.canvas = canvas;
        this.camera = camera;

        //------------------------------------------
        // Mouse
        //------------------------------------------

        this.mouse = new Vector2();

        this.worldMouse = new Vector2();

        this.lastMouse = new Vector2();

        this.deltaMouse = new Vector2();

        this.leftButton = false;
        this.middleButton = false;
        this.rightButton = false;

        this.dragging = false;

        this.dragStart = new Vector2();

        this.wheel = 0;

        //------------------------------------------
        // Teclado
        //------------------------------------------

        this.keys = new Map();

        //------------------------------------------
        // Doble clic
        //------------------------------------------

        this.lastClick = 0;

        this.doubleClickTime = 250;

        //------------------------------------------

        this.installEvents();

    }

    /*==================================================
        INSTALAR EVENTOS
    ==================================================*/

    installEvents() {

        //------------------------------------------
        // Mouse Move
        //------------------------------------------

        this.canvas.addEventListener("mousemove", (e) => {

            const rect = this.canvas.getBoundingClientRect();

            this.lastMouse.copy(this.mouse);

            this.mouse.set(

                e.clientX - rect.left,

                e.clientY - rect.top

            );

            this.deltaMouse.set(

                this.mouse.x - this.lastMouse.x,

                this.mouse.y - this.lastMouse.y

            );

            this.worldMouse = this.camera.screenToWorld(

                this.mouse.x,

                this.mouse.y

            );

            if (this.leftButton) {

                this.dragging = true;

            }

            this.emit("mousemove", this.mouse);

        });

        //------------------------------------------
        // Mouse Down
        //------------------------------------------

        this.canvas.addEventListener("mousedown", (e) => {

            const rect = this.canvas.getBoundingClientRect();

            this.lastMouse.copy(this.mouse);

            this.mouse.set(

                e.clientX - rect.left,

                e.clientY - rect.top

            );

            this.deltaMouse.set(

                this.mouse.x - this.lastMouse.x,

                this.mouse.y - this.lastMouse.y

            );

            this.worldMouse = this.camera.screenToWorld(

                this.mouse.x,

                this.mouse.y

            );

            switch (e.button) {

                case 0:
                    this.leftButton = true;
                    break;

                case 1:
                    this.middleButton = true;
                    break;

                case 2:
                    this.rightButton = true;
                    break;

            }

            this.dragStart.copy(this.mouse);

            const now = performance.now();

            if (now - this.lastClick < this.doubleClickTime) {

                this.emit("doubleclick", this.mouse);

            }

            this.lastClick = now;

            this.emit("mousedown", e);

        });

        //------------------------------------------
        // Mouse Up
        //------------------------------------------

        window.addEventListener("mouseup", (e) => {

            this.leftButton = false;

            this.middleButton = false;

            this.rightButton = false;

            this.dragging = false;

            this.emit("mouseup", e);

        });

        //------------------------------------------
        // Scroll
        //------------------------------------------

        this.canvas.addEventListener("wheel", (e) => {

            e.preventDefault();

            this.wheel = e.deltaY;

            this.emit("wheel", e);

        });

        //------------------------------------------
        // Context Menu
        //------------------------------------------

        this.canvas.addEventListener("contextmenu", e => {

            e.preventDefault();

        });

        //------------------------------------------
        // Keyboard
        //------------------------------------------

        window.addEventListener("keydown", (e) => {

            this.keys.set(

                e.code,

                true

            );

            this.emit("keydown", e);

        });

        window.addEventListener("keyup", (e) => {

            this.keys.set(

                e.code,

                false

            );

            this.emit("keyup", e);

        });

    }

    /*==================================================
        TECLADO
    ==================================================*/

    isKeyDown(code) {

        return this.keys.get(code) === true;

    }

    /*==================================================
        BOTONES
    ==================================================*/

    isLeftDown() {

        return this.leftButton;

    }

    isMiddleDown() {

        return this.middleButton;

    }

    isRightDown() {

        return this.rightButton;

    }

    /*==================================================
        POSICIÓN
    ==================================================*/

    getMousePosition() {

        return this.mouse.clone();

    }

    getWorldPosition() {

        return this.worldMouse.clone();

    }

    getDelta() {

        return this.deltaMouse.clone();

    }

    /*==================================================
        DRAG
    ==================================================*/

    isDragging() {

        return this.dragging;

    }

    getDragStart() {

        return this.dragStart.clone();

    }

    /*==================================================
        LIMPIAR
    ==================================================*/

    resetWheel() {

        this.wheel = 0;

    }

}