// Imports core functionalities from the Horizon engine, including base types and property definitions.
import * as hz from 'horizon/core';
// Imports Horizon UI functionalities, including UI components and reactive data bindings.
import * as ui from 'horizon/ui';

// Imports the ScrollText UI component, which this script will control.
import { ScrollText } from 'ScrollText';
// Imports utility functions for managing UI state and interactions, particularly with triggers.
import {
    cuiGetFunction, // Type for a function that gets a value.
    cuiSetFunction, // Type for a function that sets a value.
    cuiUpdateFunction, // Type for a function that updates a value (e.g., toggles it).
    cuiRefreshFunction, // Type for a function that refreshes the UI.
    cuiProcessFunction, // Type for a function that processes a value to change a visual element.
    cuiSetupTrigger, // Function to set up a trigger for UI interaction.
    cuiRefreshTarget, // Function to update a visual element based on a value.
    cuiTriggerColorOn, // Color for Trigger on
    cuiTriggerColorOff, // Color for Trigger off
} from 'cuiUtil';

/**
 * @class ScrollTextDemo
 * @extends hz.Component
 * A component that demonstrates how to interact with and control a `ScrollText` UI gizmo
 * in the world. It uses triggers to switch between two states and updates the UI accordingly.
 */
class ScrollTextDemo extends hz.Component {
    /**
     * @static propsDefinition
     * Defines properties that can be set for this component in the editor, linking it to in-world entities.
     * @property trigger1 The first trigger entity.
     * @property trigger2 The second trigger entity.
     * @property triggerVisual1 A visual entity to provide feedback for trigger 1.
     * @property triggerVisual2 A visual entity to provide feedback for trigger 2.
     * @property cuiGizmo The entity containing the `ScrollText` UI component.
     * @property text The text to display when the second state is active.
     */
    static propsDefinition = {
        trigger1: { type: hz.PropTypes.Entity },
        trigger2: { type: hz.PropTypes.Entity },
        triggerVisual1: { type: hz.PropTypes.Entity },
        triggerVisual2: { type: hz.PropTypes.Entity },
        cuiGizmo: { type: hz.PropTypes.Entity },
        text: { type: hz.PropTypes.String, default: 'A block of text meant to serve as an example of a string sent to the UI via function rather than default properties.\n\nLike its default string length, this string is long enough so that the scrolling is nessassary.\n' },
    };

    // A private property to track the currently selected state.
    // 1 represents the initial state, 0 would be the toggled state.
    private selected: number = 1;

    /**
     * @method start
     * The entry point for the component's logic. This method runs when the world starts.
     */
    start() {
        // Ensures the `cuiGizmo` property is assigned before proceeding.
        if (this.props.cuiGizmo) {
            // Gets the `ScrollText` component from the `cuiGizmo` entity.
            const cuiScript = (this.props.cuiGizmo as hz.Entity).getComponents(ScrollText)[0] as ScrollText;
            // Checks if the script was successfully retrieved.
            if (cuiScript) {
                // Defines a `getValue` function to retrieve the current state.
                const getValue = (): cuiGetFunction<number> => () => this.selected;
                // Defines a `setValue` function to update the current state.
                const setValue = (): cuiSetFunction<number> => (value) => this.selected = value;
                // Defines an `updateValue` function for the `cuiUtil` trigger.
                // It toggles the state between 0 and 1 using a bitwise XOR.
                const updateValue: cuiUpdateFunction<number> = (value) => { return value ^ 1; }
                // Defines a `processValue` function to update the visual feedback and the UI.
                const processValue: cuiProcessFunction<number, number> = (targetEntity, value, param) => {
                    // If the state `value` matches the expected `param`, set the visual's color and reset the UI text.
                    if (value === param) {
                        (targetEntity as hz.Entity)!.color.set(cuiTriggerColorOn);
                        cuiScript.ScrollTextSetText() // Call without arguments to use the default text.
                    }
                    else {
                        // Otherwise, set the visual's color to the default and update the UI with a custom text.
                        (targetEntity as hz.Entity)!.color.set(cuiTriggerColorOff);
                        cuiScript.ScrollTextSetText(this.props.text) // Set the text from the component's props.
                    }
                };
                // Defines a `refreshTarget` function to update all visual feedback entities.
                const refreshTarget: cuiRefreshFunction<number> = () => {
                    // Refreshes the color of the first trigger's visual.
                    cuiRefreshTarget(this.props.triggerVisual1!, getValue(), processValue, 0);
                    // Refreshes the color of the second trigger's visual.
                    cuiRefreshTarget(this.props.triggerVisual2!, getValue(), processValue, 1);
                }

                // Calls `refreshTarget` once at the beginning to set the initial state.
                refreshTarget();

                // Sets up the first trigger. When a player enters it, the script will toggle the state.
                cuiSetupTrigger(this.connectCodeBlockEvent.bind(this), hz.CodeBlockEvents.OnPlayerEnterTrigger, this.props.trigger1!, this.props.triggerVisual1!, getValue(), setValue(), updateValue, refreshTarget, 0);
                // Sets up the second trigger, which also toggles the state.
                cuiSetupTrigger(this.connectCodeBlockEvent.bind(this), hz.CodeBlockEvents.OnPlayerEnterTrigger, this.props.trigger2!, this.props.triggerVisual2!, getValue(), setValue(), updateValue, refreshTarget, 1);
            }
        }
    }
}
// Registers the component with the Horizon engine
hz.Component.register(ScrollTextDemo);