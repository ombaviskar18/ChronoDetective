// Imports the core Horizon library.
import * as hz from 'horizon/core';

// -----------------------------------------------------------------------------
// --- Type Definitions for Horizon UI Utilities -------------------------------
// -----------------------------------------------------------------------------

// Set the trigger color 
export const cuiTriggerColorOn : hz.Color = new hz.Color(0.08,  0.26,  0.14);
export const cuiTriggerColorOff : hz.Color = new hz.Color(0.5,  0.08,  0.14);

// Set the trigger color for PlayerListDemo
export const cuiTriggerColorTeam1 : hz.Color = new hz.Color(0.27, 0.68, 0.81);
export const cuiTriggerColorTeam2 : hz.Color = new hz.Color(0.52, 0.78, 0.18);
export const cuiTriggerColorNeutral : hz.Color = new hz.Color(0.08, 0.16, 0.26);

/**
 * @type ConnectCodeBlockEventFunction
 * @template TArgs
 * A generic type definition for a function that connects a Horizon code block event to a callback.
 * This function links in-world entities (like triggers) to script functions.
 * It's generic to support a variety of events, with or without player-specific data.
 * @param entity The Horizon entity to connect the event to.
 * @param event The specific Horizon CodeBlockEvent to listen for (e.g., OnPlayerEnterTrigger).
 * @param callback The function to execute when the event occurs. It receives the event's arguments as a variadic parameter.
 */
export type ConnectCodeBlockEventFunction<TArgs extends any[]> = (
    entity: hz.Entity,
    event: hz.CodeBlockEvent<TArgs>,
    callback: (...args: TArgs) => void
) => void;

/**
 * @type cuiGetFunction<T>
 * A generic type for a function that retrieves a value of type T.
 * It takes no arguments and returns a value.
 */
export type cuiGetFunction<T> = () => T;

/**
 * @type cuiSetFunction<T>
 * A generic type for a function that sets a value of type T.
 * It takes a single argument, the new value, and returns nothing.
 */
export type cuiSetFunction<T> = (newValue: T, player?: hz.Player) => void;

/**
 * @type cuiUpdateFunction<T>
 * A generic type for a function that updates a value. It takes the current value
 * and returns the new, updated value (e.g., a toggle function).
 */
export type cuiUpdateFunction<T> = (currentValue: T, player?: hz.Player) => T;

/**
 * @type cuiRefreshFunction<T>
 * A generic type for a function that refreshes a UI or visual state.
 * It takes no arguments and returns nothing.
 */
export type cuiRefreshFunction<T> = (player?: hz.Player) => void;

/**
 * @type cuiProcessFunction<T, U>
 * A generic type for a function that processes a value to update an entity's state
 * (e.g., changing its color or visibility).
 * @param entity The Horizon entity to be processed.
 * @param newValue The new value of type T to apply.
 * @param param An optional parameter of type U for additional data.
 */
export type cuiProcessFunction<T, U = undefined> = (entity: hz.Entity, newValue: T, param?: U) => void;

// -----------------------------------------------------------------------------
// --- Core Utility Functions --------------------------------------------------
// -----------------------------------------------------------------------------

/**
 * @function cuiSetupTrigger
 * Sets up a complete interaction loop for a trigger and its target entity.
 * It connects an event to a trigger and defines a full state-management flow:
 * get -> update -> set -> refresh. The function now supports events that
 * provide a player context, passing it along the chain to the set and refresh
 * functions.
 *
 * @template T The type of the value being managed (e.g., number, boolean).
 * @template TArgs A variadic tuple type representing the arguments passed to the event callback (e.g., [hz.Player]).
 * @param connectEvent A function to connect the event listener, now generic to handle different event argument types.
 * @param event The specific Horizon CodeBlockEvent to listen for.
 * @param triggerEntity The entity that acts as the trigger.
 * @param targetEntity The entity whose visual state will be updated.
 * @param getFunction A function to get the current state value.
 * @param setFunction A function to set the new state value. It now accepts an optional player parameter.
 * @param updateFunction A function to calculate the new state value. It also accepts an optional player parameter.
 * @param refreshFunction A function to refresh the UI after a state change. It accepts an optional player parameter.
 * @param overrideValue An optional value to force a state change, overriding the update function.
 */
export function cuiSetupTrigger<T, TArgs extends any[]>(
    connectEvent: ConnectCodeBlockEventFunction<TArgs>,
    event: hz.CodeBlockEvent<TArgs>,
    triggerEntity: hz.Entity,
    targetEntity: hz.Entity,
    getFunction: cuiGetFunction<T>,
    setFunction: cuiSetFunction<T>,
    updateFunction: cuiUpdateFunction<T>,
    refreshFunction: cuiRefreshFunction<T>,
    overrideValue?: T,
) {
    connectEvent(triggerEntity, event, (...args: TArgs) => {
        let newValue: T;
        const player = args[0] instanceof hz.Player ? args[0] : undefined;
        // Check if an override value is provided.
        if (overrideValue !== undefined) {
            newValue = overrideValue;
        } else {
            // Otherwise, get the current value and update it.
            newValue = updateFunction(getFunction(), player);
        }
        // Set the new value and then refresh the UI to reflect the change.
        setFunction(newValue, player);
        refreshFunction(player);
    });
}

/**
 * @function cuiRefreshTarget
 * A utility function to immediately refresh a target entity's visual state.
 * It gets the current state and passes it to a processing function.
 *
 * @param targetEntity The entity to be refreshed.
 * @param getFunction A function to get the current state value.
 * @param processFunction A function that applies the state value to the entity.
 * @param param An optional parameter to pass to the processing function.
 */
export function cuiRefreshTarget<T, U = undefined>(
    targetEntity: hz.Entity,
    getFunction: cuiGetFunction<T>,
    processFunction: cuiProcessFunction<T, U>,
    param?: U,
) {
    // Get the current value and pass it to the process function.
    processFunction(targetEntity, getFunction(), param);
}

// -----------------------------------------------------------------------------
// --- Interaction Event Interfaces and Types ----------------------------------
// -----------------------------------------------------------------------------

/**
 * @interface cuiInteractionEvent
 * A base interface for all custom UI interaction events.
 * All interaction events must have a `type` property.
 */
export interface cuiInteractionEvent {
    type: string;
}

/**
 * @interface cuiValueInteractionEvent<TValue>
 * An interface for an interaction event that carries a single value.
 * @extends cuiInteractionEvent
 * @param newValue The value associated with the interaction.
 */
export interface cuiValueInteractionEvent<TValue> extends cuiInteractionEvent {
    type: 'ValueInteraction';
    newValue: TValue;
}

/**
 * @interface cuiValueIndexInteractionEvent<TValue, TIndex>
 * An interface for an interaction event that carries both a value and an index.
 * @extends cuiInteractionEvent
 * @param newValue The value associated with the interaction.
 * @param index The index of the item that was interacted with.
 */
export interface cuiValueIndexInteractionEvent<TValue, TIndex> extends cuiInteractionEvent {
    type: 'ValueIndexInteraction';
    newValue: TValue;
    index: TIndex;
}

/**
 * @type cuiOnInteraction<TEvent>
 * A generic type for a simple interaction callback. It takes a single event
 * object as an argument and is used to handle UI interactions.
 */
export type cuiOnInteraction<TEvent extends cuiInteractionEvent> = (event: TEvent) => void;

/**
 * @type cuiOnInteractionWithPlayer<TEvent>
 * A more specific interaction callback that includes the `player` who triggered the event.
 * This is useful for interactions that need player-specific logic (e.g., setting visibility).
 */
export type cuiOnInteractionWithPlayer<TEvent extends cuiInteractionEvent> = (event: TEvent, player: hz.Player) => void;