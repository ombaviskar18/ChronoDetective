// Imports core functionalities from the Horizon engine, including the base Component class and property types.
import * as hz from 'horizon/core';
// Imports Horizon UI functionalities, including base UI components and styles.
import * as ui from 'horizon/ui';

// Imports the `BasicButton` component and the custom `sendMessageEvent` event from the 'BasicButton' script.
import { BasicButton, sendMessageEvent } from 'BasicButton';

/**
 * @class BasicButtonDemo
 * @extends hz.Component
 * A component designed to demonstrate the functionality of the `BasicButton` component.
 * It listens for the `sendMessageEvent` and updates a text gizmo with information about the event.
 */
class BasicButtonDemo extends hz.Component {
    /**
     * @static propsDefinition
     * Defines the properties that can be configured for this component in the editor.
     * @property textGizmo A reference to an entity with a `TextGizmo` component.
     * This gizmo will be used to display messages received from the `BasicButton`.
     */
    static propsDefinition = {
        textGizmo: { type: hz.PropTypes.Entity, default: undefined },
    };

    // A private counter to keep track of the number of received events.
    private eventCounter: number = 0;

    /**
     * @method start
     * The entry point for the component's runtime logic. This method is executed once when the world starts.
     */
    start(): void {
        // Connects a listener to the custom `sendMessageEvent`.
        // The listener is set up on the same entity that this component is attached to (`this.entity`).
        this.connectCodeBlockEvent(
            this.entity, // The entity to listen on.
            sendMessageEvent, // The custom event to listen for.
            (player: hz.Player) => { // The callback function to execute when the event is fired.
                // Checks if a text gizmo has been assigned in the properties.
                if (this.props.textGizmo) {
                    // Increments the event counter.
                    this.eventCounter++;
                    // Updates the text of the `TextGizmo` to show the event count and the name of the player who triggered it.
                    (this.props.textGizmo as hz.Entity).as(hz.TextGizmo).text.set(`${player.name.get()}: #${this.eventCounter.toString()}`);
                }
            }
        );
    }
}
// Registers the component with the Horizon engine
hz.Component.register(BasicButtonDemo);