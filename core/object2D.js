/*
=========================================================
Laboratorio Virtual de Óptica
La Luz con el Profe Rigo

Archivo:
object2D.js

Clase base para TODOS los objetos del laboratorio.

Versión 2.0
Arquitectura Profesional

=========================================================
*/

class Object2D extends Inspectable{

    /*==================================================
        CONSTRUCTOR
    ==================================================*/

    constructor(name="Object2D"){

        super();

        //------------------------------------------
        // Identificación
        //------------------------------------------

        this.id = crypto.randomUUID();

        this.name = name;

        this.type = this.constructor.name;

        //------------------------------------------
        // Transformación
        //------------------------------------------

        this.position = new Vector2();

        this.rotation = 0;

        this.scale = new Vector2(1,1);

        this.size = new Vector2(100,100);

        this.origin = new Vector2(0.5,0.5);

        //------------------------------------------
        // Capas
        //------------------------------------------

        this.layer = 0;

        //------------------------------------------
        // Estado
        //------------------------------------------

        this.visible = true;

        this.enabled = true;

        this.selected = false;

        this.hover = false;

        this.locked = false;

        //------------------------------------------
        // Propiedades
        //------------------------------------------

        this.createDefaultProperties();

    }

    /*==================================================
        POSICIÓN
    ==================================================*/

    setPosition(x,y){

        this.position.set(x,y);

        return this;

    }

    translate(dx,dy){

        this.position.x += dx;

        this.position.y += dy;

        return this;

    }

    getPosition(){

        return this.position.clone();

    }

    /*==================================================
        ROTACIÓN
    ==================================================*/

    setRotation(angle){

        this.rotation =

            Math2D.normalizeAngle(angle);

        return this;

    }

    rotate(angle){

        this.rotation =

            Math2D.normalizeAngle(

                this.rotation + angle

            );

        return this;

    }

    getRotation(){

        return this.rotation;

    }

    /*==================================================
        ESCALA
    ==================================================*/

    setScale(x,y=x){

        this.scale.set(x,y);

        return this;

    }

    getScale(){

        return this.scale.clone();

    }

    /*==================================================
        TAMAÑO
    ==================================================*/

    setSize(width,height){

        this.size.set(width,height);

        return this;

    }

    getSize(){

        return this.size.clone();

    }

    get width(){

        return this.size.x;

    }

    get height(){

        return this.size.y;

    }

    set width(value){

        this.size.x=value;

    }

    set height(value){

        this.size.y=value;

    }

    /*==================================================
        ORIGEN
    ==================================================*/

    setOrigin(x,y){

        this.origin.set(x,y);

        return this;

    }

    getOrigin(){

        return this.origin.clone();

    }

    /*==================================================
        VISIBILIDAD
    ==================================================*/

    show(){

        this.visible=true;

    }

    hide(){

        this.visible=false;

    }

    toggleVisible(){

        this.visible=!this.visible;

    }

    /*==================================================
        HABILITAR
    ==================================================*/

    enable(){

        this.enabled=true;

    }

    disable(){

        this.enabled=false;

    }

    toggleEnabled(){

        this.enabled=!this.enabled;

    }

    /*==================================================
        SELECCIÓN
    ==================================================*/

    select(){

        this.selected=true;

    }

    deselect(){

        this.selected=false;

    }

    isSelected(){

        return this.selected;

    }

    /*==================================================
        BLOQUEO
    ==================================================*/

    lock(){

        this.locked=true;

    }

    unlock(){

        this.locked=false;

    }

    isLocked(){

        return this.locked;

    }

    /*==================================================
        HIT TEST

        Sobrescribir
    ==================================================*/

    containsPoint(point){

        if(typeof this.contains === "function"){

            return this.contains(point);

        }

        return false;

    }

    /*==================================================
        UPDATE

        Sobrescribir
    ==================================================*/

    update(deltaTime){

    }

    /*==================================================
        DRAW

        Sobrescribir
    ==================================================*/

    draw(renderer){

    }

    /*==================================================
        PROPIEDADES DEL INSPECTOR
    ==================================================*/

    createDefaultProperties(){

        const transform =

            new PropertyGroup(

                "Transformación"

            );

        transform.add(

            new PropertyField(

                "Posición X",

                "position.x",

                "number"

            )

        );

        transform.add(

            new PropertyField(

                "Posición Y",

                "position.y",

                "number"

            )

        );

        transform.add(

            new PropertyField(

                "Rotación",

                "rotation",

                "number"

            )

        );

        transform.add(

            new PropertyField(

                "Escala X",

                "scale.x",

                "number"

            )

        );

        transform.add(

            new PropertyField(

                "Escala Y",

                "scale.y",

                "number"

            )

        );

        this.addPropertyGroup(

            transform

        );

    }

    /*==================================================
        SERIALIZACIÓN
    ==================================================*/

    toJSON(){

        return{

            id:this.id,

            type:this.type,

            name:this.name,

            position:{

                x:this.position.x,

                y:this.position.y

            },

            rotation:this.rotation,

            scale:{

                x:this.scale.x,

                y:this.scale.y

            },

            size:{

                x:this.size.x,

                y:this.size.y

            },

            origin:{

                x:this.origin.x,

                y:this.origin.y

            },

            layer:this.layer,

            visible:this.visible,

            enabled:this.enabled,

            locked:this.locked

        };

    }

    /*==================================================
        DESERIALIZAR
    ==================================================*/

    fromJSON(data){

        this.name = data.name;

        this.position.set(

            data.position.x,

            data.position.y

        );

        this.rotation =

            data.rotation;

        this.scale.set(

            data.scale.x,

            data.scale.y

        );

        this.size.set(

            data.size.x,

            data.size.y

        );

        this.origin.set(

            data.origin.x,

            data.origin.y

        );

        this.layer =

            data.layer;

        this.visible =

            data.visible;

        this.enabled =

            data.enabled;

        this.locked =

            data.locked;

    }

}