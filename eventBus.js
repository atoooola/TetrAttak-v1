"use strict";
class EventBus {
    constructor() {
        this.listeners = {};
    }
    subscribe(eventName, callback) {
        if (!this.listeners[eventName]) {
            // if a callback is already registered remove it
            this.listeners[eventName] = [];
        }
        // Register the callback function
        this.listeners[eventName].push(callback);
    }
    unsubscribe(eventName, callback) {
        if (this.listeners[eventName]) {
            this.listeners[eventName] = this.listeners[eventName].filter((listener) => listener !== callback);
        }
    }
    emit(eventName, ...args) {
        if (this.listeners[eventName]) {
            // iterates over the array of callback functions for a specific event and invokes each callback function with the provided arguments
            // The arrow function (listener) => listener(...args) is used as the callback function call the registered function
            this.listeners[eventName].forEach((listener) => listener(...args));
        }
    }
}
