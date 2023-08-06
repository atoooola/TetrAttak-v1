
/** EVENTBUS CLASS //////////////////////////////////////////////////////////////////////////////////
  * The EventBus class serves as a central hub for event-driven communication across different
  * parts of an application. This allows for a decoupled architecture where components can 
  * react to events without directly referencing the event emitter. Components or services can 
  * register (subscribe) to specific events and get notified when these events occur. Similarly,
  * any component can emit (or broadcast) an event to notify subscribed listeners
*/
  // ////////////////////////////////////////////////////////////////////////////////////////////
  // EVENTS MANAGEMENT
  // >> public subscribe(eventName: string, callback: (...args: any[]) => void): void
  // >> public unsubscribe(eventName: string, callback: (...args: any[]) => void): void
  // >> public emit(eventName: string, ...args: any[]): void
  // ////////////////////////////////////////////////////////////////////////////////////////////

export class EventBus {
    private _listeners: { [eventName: string]: Array<(...args: any[]) => void> };
  
    /**
     * Creates an instance of EventBus.
     * @memberof EventBus
     */
    constructor() {
      this._listeners = {};
    }
  
     /**
     * Enable to Register a callback function for a specific event.
     * Only one callback handler can be registered for a given even 
     * The callback function can accept any number of arguments ("rest parameter" syntax) with each argumentbeing of type "any" and return nothing
     * @param {string} eventName                  name of the event to which the observer wants to subscribe
     * @param {(...args: any[]) => void} callback callback function with any number of parameters with type "any"
     * @memberof EventBus
     */
    public subscribe(eventName: string, callback: (...args: any[]) => void): void {
      if (!this._listeners[eventName]) {
        // if a callback is already registered remove it
        this._listeners[eventName] = [];
      }
      // Register the callback function
      this._listeners[eventName].push(callback);
    }
  
    /**
     * Unsubscribe a callback for an event
     * @param {string} eventName                    name of the event to which the observer wants to subscribe
     * @param {(...args: any[]) => void} callback   Signature of the callback function already registered
     * @memberof EventBus
     */
    public unsubscribe(eventName: string, callback: (...args: any[]) => void): void {
      if (this._listeners[eventName]) {
        this._listeners[eventName] = this._listeners[eventName].filter(
          (listener) => listener !== callback
        );
      }
    }
  
    /**
     * Emit an event that will be transfered to each of the callback functions registered for this event
     *
     * @param {string} eventName                  name of the event to which the observer wants to subscribe
     * @param {...any[]} args                     list of arguments to be transfered to the callback functions
     * @memberof EventBus
     */
    public emit(eventName: string, ...args: any[]): void {
      if (this._listeners[eventName]) {
        // iterates over the array of callback functions for a specific event and invokes each callback function with the provided arguments
        // The arrow function (listener) => listener(...args) is used as the callback function call the registered function
        this._listeners[eventName].forEach((listener) => listener(...args));
      }
    }
  }
  