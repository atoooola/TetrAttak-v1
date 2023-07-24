
export class EventBus {
    private _listeners: { [eventName: string]: Array<(...args: any[]) => void> };
  
    constructor() {
      this._listeners = {};
    }
  
    // Register a callback function for a specific event. 
    // It the event  already has any callbacks registered, and if not, initializes an empty array for that event. Then it adds the provided callback function to the array of callbacks for that event.
    public subscribe(eventName: string, callback: (...args: any[]) => void): void {
      if (!this._listeners[eventName]) {
        // if a callback is already registered remove it
        this._listeners[eventName] = [];
      }
      // Register the callback function
      this._listeners[eventName].push(callback);
    }
  
    public unsubscribe(eventName: string, callback: (...args: any[]) => void): void {
      if (this._listeners[eventName]) {
        this._listeners[eventName] = this._listeners[eventName].filter(
          (listener) => listener !== callback
        );
      }
    }
  
    public emit(eventName: string, ...args: any[]): void {
      if (this._listeners[eventName]) {
        // iterates over the array of callback functions for a specific event and invokes each callback function with the provided arguments
        // The arrow function (listener) => listener(...args) is used as the callback function call the registered function
        this._listeners[eventName].forEach((listener) => listener(...args));
      }
    }
  }
  