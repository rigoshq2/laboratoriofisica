class EventEmitter {
    constructor() { this.events = new Map(); }
    on(event, callback) {
        if (!this.events.has(event)) this.events.set(event, []);
        this.events.get(event).push(callback);
        return this;
    }
    off(event, callback) {
        const listeners = this.events.get(event);
        if (!listeners) return this;
        const index = listeners.indexOf(callback);
        if (index >= 0) listeners.splice(index, 1);
        return this;
    }
    emit(event, ...args) {
        const listeners = this.events.get(event);
        if (!listeners) return this;
        for (const listener of listeners) listener(...args);
        return this;
    }
    once(event, callback) {
        const wrapper = (...args) => {
            this.off(event, wrapper);
            callback(...args);
        };
        return this.on(event, wrapper);
    }
    clearAll() { this.events.clear(); }
}