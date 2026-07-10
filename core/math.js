/*
=========================================================
Laboratorio Virtual de Óptica
La Luz con el Profe Rigo

Archivo:
math.js

Clase:
Math2D

Funciones matemáticas del motor.

Versión 3.0

=========================================================
*/

class Math2D {

    /*==================================================
        CONSTANTES
    ==================================================*/

    static EPSILON = 1e-6;

    static PI = Math.PI;

    static TWO_PI = Math.PI * 2;

    static HALF_PI = Math.PI / 2;

    /*==================================================
        CONVERSIONES
    ==================================================*/

    static degToRad(degrees){

        return degrees * Math.PI / 180;

    }

    static radToDeg(radians){

        return radians * 180 / Math.PI;

    }

    /*==================================================
        ÁNGULOS
    ==================================================*/

    static normalizeAngle(angle){

        angle %= 360;

        if(angle < 0){

            angle += 360;

        }

        return angle;

    }

    static wrap(value,min,max){

        const range = max-min;

        return ((value-min)%range+range)%range+min;

    }

    /*==================================================
        COMPARACIONES
    ==================================================*/

    static equals(a,b){

        return Math.abs(a-b) < this.EPSILON;

    }

    static isZero(value){

        return Math.abs(value) < this.EPSILON;

    }

    /*==================================================
        LIMITAR
    ==================================================*/

    static clamp(value,min,max){

        return Math.max(

            min,

            Math.min(max,value)

        );

    }

    /*==================================================
        INTERPOLACIÓN
    ==================================================*/

    static lerp(a,b,t){

        return a+(b-a)*t;

    }

    static map(value,inMin,inMax,outMin,outMax){

        return outMin +

            (value-inMin) *

            (outMax-outMin) /

            (inMax-inMin);

    }

    /*==================================================
        ALEATORIOS
    ==================================================*/

    static random(min,max){

        return min +

            Math.random() *

            (max-min);

    }

    static randomInt(min,max){

        return Math.floor(

            this.random(

                min,

                max+1

            )

        );

    }

    /*==================================================
        DISTANCIAS
    ==================================================*/

    static distance(a,b){

        return a.distanceTo(b);

    }

    static distanceSquared(a,b){

        const dx = b.x-a.x;

        const dy = b.y-a.y;

        return dx*dx+dy*dy;

    }

    static midPoint(a,b){

        return new Vector2(

            (a.x+b.x)/2,

            (a.y+b.y)/2

        );

    }

    static distanceToSegment(point,a,b){

        const ab =

            Vector2.subtract(b,a);

        const ap =

            Vector2.subtract(point,a);

        const length =

            ab.lengthSquared();

        if(length <= this.EPSILON){

            return point.distanceTo(a);

        }

        const t = this.clamp(

            ap.dot(ab)/length,

            0,

            1

        );

        const projection =

            a.clone().add(

                ab.clone().multiply(t)

            );

        return point.distanceTo(

            projection

        );

    }

    /*==================================================
        ÁNGULOS ENTRE VECTORES
    ==================================================*/

    static angleBetween(a,b){

        const denom =

            a.length()*b.length();

        if(denom <= this.EPSILON){

            return 0;

        }

        const value =

            this.clamp(

                a.dot(b)/denom,

                -1,

                1

            );

        return Math.acos(value);

    }

    /*==================================================
        REFLEXIÓN
    ==================================================*/

    static reflect(direction,normal){

        const d =

            direction.clone()

            .normalize();

        const n =

            normal.clone()

            .normalize();

        const dot =

            d.dot(n);

        return d.subtract(

            n.clone()

            .multiply(

                2*dot

            )

        );

    }

    /*==================================================
        REFRACCIÓN
    ==================================================*/

    static refract(direction,normal,n1,n2){

        const d =

            direction.clone()

            .normalize();

        const n =

            normal.clone()

            .normalize();

        const eta =

            n1/n2;

        const cosI =

            -n.dot(d);

        const sinT2 =

            eta*eta*

            (1-cosI*cosI);

        if(sinT2>1){

            return null;

        }

        const cosT =

            Math.sqrt(

                1-sinT2

            );

        return d

            .clone()

            .multiply(eta)

            .add(

                n.clone()

                .multiply(

                    eta*cosI-cosT

                )

            );

    }

    /*==================================================
        INTERSECCIÓN ENTRE RECTAS
    ==================================================*/

    static lineIntersection(p1,p2,p3,p4){

        const den =

            (p1.x-p2.x)*(p3.y-p4.y)-

            (p1.y-p2.y)*(p3.x-p4.x);

        if(Math.abs(den)<this.EPSILON){

            return null;

        }

        const x =

            (

                (p1.x*p2.y-p1.y*p2.x)*(p3.x-p4.x)

                -

                (p1.x-p2.x)*(p3.x*p4.y-p3.y*p4.x)

            )/den;

        const y =

            (

                (p1.x*p2.y-p1.y*p2.x)*(p3.y-p4.y)

                -

                (p1.y-p2.y)*(p3.x*p4.y-p3.y*p4.x)

            )/den;

        return new Vector2(

            x,

            y

        );

    }

    /*==================================================
        GEOMETRÍA
    ==================================================*/

    static triangleArea(a,b,c){

        return Math.abs(

            (

                a.x*(b.y-c.y)+

                b.x*(c.y-a.y)+

                c.x*(a.y-b.y)

            )*0.5

        );

    }

    static circleArea(radius){

        return this.PI*

            radius*

            radius;

    }

    static circleCircumference(radius){

        return this.TWO_PI*

            radius;

    }

    /*==================================================
        REDONDEO
    ==================================================*/

    static round(value,decimals=0){

        const factor =

            Math.pow(

                10,

                decimals

            );

        return Math.round(

            value*factor

        )/factor;

    }

    /*==================================================
        SIGNO
    ==================================================*/

    static sign(value){

        if(value>0) return 1;

        if(value<0) return -1;

        return 0;

    }

}