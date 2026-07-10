/*
=========================================================
Laboratorio Virtual de Óptica
La Luz con el Profe Rigo

Archivo:
camera.js

Clase:
Camera2D

=========================================================
*/

class Camera2D {

    /*==================================================
        CONSTRUCTOR
    ==================================================*/

    constructor(viewWidth = 800, viewHeight = 600) {

        //--------------------------------------------------
        // Posición de la cámara (centro del mundo)
        //--------------------------------------------------

        this.position = new Vector2(0, 0);

        //--------------------------------------------------
        // Zoom
        //--------------------------------------------------

        this.zoom = 1;

        this.minZoom = 0.25;

        this.maxZoom = 8;

        this.zoomSpeed = 0.1;

        //--------------------------------------------------
        // Rotación (para futuras versiones)
        //--------------------------------------------------

        this.rotation = 0;

        //--------------------------------------------------
        // Viewport
        //--------------------------------------------------

        this.viewportWidth = viewWidth;

        this.viewportHeight = viewHeight;

        //--------------------------------------------------
        // Límites del mundo
        //--------------------------------------------------

        this.useBounds = false;

        this.minX = -Infinity;

        this.maxX = Infinity;

        this.minY = -Infinity;

        this.maxY = Infinity;

        //--------------------------------------------------
        // Seguimiento
        //--------------------------------------------------

        this.target = null;

        this.followSpeed = 5;

    }

    /*==================================================
        VIEWPORT
    ==================================================*/

    setViewport(width, height) {

        this.viewportWidth = width;

        this.viewportHeight = height;

    }

    /*==================================================
        POSICIÓN
    ==================================================*/

    setPosition(x, y) {

        this.position.set(x, y);

        this.applyBounds();

    }

    move(dx, dy) {

        this.position.x += dx;

        this.position.y += dy;

        this.applyBounds();

    }

    /*==================================================
        CENTRAR
    ==================================================*/

    centerOn(x, y) {

        this.position.set(x, y);

        this.applyBounds();

    }

    centerOnObject(object) {

        if (!object) return;

        this.centerOn(

            object.position.x,

            object.position.y

        );

    }

    /*==================================================
        ZOOM
    ==================================================*/

    setZoom(value) {

        this.zoom = Math2D.clamp(

            value,

            this.minZoom,

            this.maxZoom

        );

    }

    zoomIn() {

        this.setZoom(

            this.zoom * (1 + this.zoomSpeed)

        );

    }

    zoomOut() {

        this.setZoom(

            this.zoom * (1 - this.zoomSpeed)

        );

    }

    /*==================================================
        LÍMITES
    ==================================================*/

    setBounds(minX, minY, maxX, maxY) {

        this.useBounds = true;

        this.minX = minX;

        this.minY = minY;

        this.maxX = maxX;

        this.maxY = maxY;

        this.applyBounds();

    }

    clearBounds() {

        this.useBounds = false;

    }

    applyBounds() {

        if (!this.useBounds) return;

        this.position.x = Math2D.clamp(

            this.position.x,

            this.minX,

            this.maxX

        );

        this.position.y = Math2D.clamp(

            this.position.y,

            this.minY,

            this.maxY

        );

    }

    /*==================================================
        CONVERSIÓN DE COORDENADAS
    ==================================================*/

    worldToScreen(worldX, worldY) {

        return new Vector2(

            (worldX - this.position.x) * this.zoom + this.viewportWidth / 2,

            (worldY - this.position.y) * this.zoom + this.viewportHeight / 2

        );

    }

    screenToWorld(screenX, screenY) {

        return new Vector2(

            (screenX - this.viewportWidth / 2) / this.zoom + this.position.x,

            (screenY - this.viewportHeight / 2) / this.zoom + this.position.y

        );

    }

    /*==================================================
        APLICAR TRANSFORMACIÓN
    ==================================================*/

    applyTransform(ctx) {

        ctx.translate(

            this.viewportWidth / 2,

            this.viewportHeight / 2

        );

        ctx.scale(

            this.zoom,

            this.zoom

        );

        ctx.rotate(

            Math2D.degToRad(this.rotation)

        );

        ctx.translate(

            -this.position.x,

            -this.position.y

        );

    }

    /*==================================================
        SEGUIMIENTO
    ==================================================*/

    follow(object) {

        this.target = object;

    }

    stopFollow() {

        this.target = null;

    }

    /*==================================================
        ACTUALIZACIÓN
    ==================================================*/

    update(deltaTime) {

        if (!this.target) return;

        this.position.x = Math2D.lerp(

            this.position.x,

            this.target.position.x,

            this.followSpeed * deltaTime

        );

        this.position.y = Math2D.lerp(

            this.position.y,

            this.target.position.y,

            this.followSpeed * deltaTime

        );

        this.applyBounds();

    }

    /*==================================================
        INFORMACIÓN
    ==================================================*/

    getVisibleWorld() {

        const halfWidth = this.viewportWidth / (2 * this.zoom);

        const halfHeight = this.viewportHeight / (2 * this.zoom);

        return {

            left: this.position.x - halfWidth,

            right: this.position.x + halfWidth,

            top: this.position.y - halfHeight,

            bottom: this.position.y + halfHeight

        };

    }

    /*==================================================
        REINICIAR
    ==================================================*/

    reset() {

        this.position.set(0, 0);

        this.zoom = 1;

        this.rotation = 0;

        this.target = null;

    }

}