// Typescript configuration //////////////
// npm install -g typescript                    // Install TypeScript
// npm install p5
// npm install typescript ts-node --save-dev    // Install dependencies: 
// npx tsc --init                               // Setup Typescript compiler options 
// npx tsc                                      // Compile .ts files and generate .js
// npx tsc --outDir compiledJs                  // Compile .ts files and generate .js in "compiledJS" folder


export class EventBus {
    private listeners: { [eventName: string]: Array<(...args: any[]) => void> };
  
    constructor() {
      this.listeners = {};
    }
  
    // Register a callback function for a specific event. 
    // It the event  already has any callbacks registered, and if not, initializes an empty array for that event. Then it adds the provided callback function to the array of callbacks for that event.
    public subscribe(eventName: string, callback: (...args: any[]) => void): void {
      if (!this.listeners[eventName]) {
        // if a callback is already registered remove it
        this.listeners[eventName] = [];
      }
      // Register the callback function
      this.listeners[eventName].push(callback);
    }
  
    public unsubscribe(eventName: string, callback: (...args: any[]) => void): void {
      if (this.listeners[eventName]) {
        this.listeners[eventName] = this.listeners[eventName].filter(
          (listener) => listener !== callback
        );
      }
    }
  
    public emit(eventName: string, ...args: any[]): void {
      if (this.listeners[eventName]) {
        // iterates over the array of callback functions for a specific event and invokes each callback function with the provided arguments
        // The arrow function (listener) => listener(...args) is used as the callback function call the registered function
        this.listeners[eventName].forEach((listener) => listener(...args));
      }
    }
  }
  