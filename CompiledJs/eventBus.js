"use strict";
// Typescript configuration //////////////
// npm install -g typescript                    // Install TypeScript
// npm install typescript ts-node --save-dev    // Install dependencies: 
// npx tsc --init                               // Setup Typescript compiler options 
// npx tsc                                      // Compile .ts files and generate .js
// npx tsc --outDir compiledJs                  // Compile .ts files and generate .js in "compiledJS" folder
Object.defineProperty(exports, "__esModule", { value: true });
exports.EventBus = void 0;
var EventBus = /** @class */ (function () {
    function EventBus() {
        this.listeners = {};
    }
    // Register a callback function for a specific event. 
    // It the event  already has any callbacks registered, and if not, initializes an empty array for that event. Then it adds the provided callback function to the array of callbacks for that event.
    EventBus.prototype.subscribe = function (eventName, callback) {
        if (!this.listeners[eventName]) {
            // if a callback is already registered remove it
            this.listeners[eventName] = [];
        }
        // Register the callback function
        this.listeners[eventName].push(callback);
    };
    EventBus.prototype.unsubscribe = function (eventName, callback) {
        if (this.listeners[eventName]) {
            this.listeners[eventName] = this.listeners[eventName].filter(function (listener) { return listener !== callback; });
        }
    };
    EventBus.prototype.emit = function (eventName) {
        var args = [];
        for (var _i = 1; _i < arguments.length; _i++) {
            args[_i - 1] = arguments[_i];
        }
        if (this.listeners[eventName]) {
            // iterates over the array of callback functions for a specific event and invokes each callback function with the provided arguments
            // The arrow function (listener) => listener(...args) is used as the callback function call the registered function
            this.listeners[eventName].forEach(function (listener) { return listener.apply(void 0, args); });
        }
    };
    return EventBus;
}());
exports.EventBus = EventBus;
