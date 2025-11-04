// Imports core functionalities from the Horizon engine, including the base Component class and property types.
import * as hz from 'horizon/core';
// Imports Horizon UI functionalities, including base UI components, views, and bindings.
import * as ui from 'horizon/ui';

// Imports custom UI components for text and view containers from a shared library.
import {
    CUILibText,
    CUILibViewContainer,
} from 'CUILib';

// Imports a custom button UI component.
import {
    cuiButton
} from 'cuiButton';

// Imports components and utilities for creating flexible panel layouts and themes.
import {
    cuiCustomFlexPanelConfig,
    cuiSetupCustomFlexPanel,
    cuiCustomFlexPanel,
    cuiThemeStyle,
    defaultcuiThemeStyle,
    cuiGreenThemeStyle,
    cuiYellowThemeStyle,
    cuiGetPanelStyle,
} from 'cuiFlexPanel';

/**
 * @const sendMessageEvent
 * Creates a custom CodeBlockEvent that can be sent to other entities.
 * This event carries a player entity and a string ID as its payload.
 */
export const sendMessageEvent = new hz.CodeBlockEvent<[player: hz.Player, ID: string]>('sendMessage', [hz.PropTypes.Player, hz.PropTypes.String]);

/**
 * @class BasicButton
 * @extends ui.UIComponent
 * A simple UI component that displays a single customizable button.
 * It sends a sendMessageEvent to a target entity when the button is released.
 */
export class BasicButton extends ui.UIComponent {
    /**
     * @static propsDefinition
     * Defines the properties that can be configured for this component in the editor.
     * @property targetEntity The entity to send the sendMessageEvent to.
     * @property ID A unique string identifier for this button.
     * @property title The text displayed above the button.
     * @property buttonText The text displayed on the button itself.
     * @property pressSound An entity representing the audio gizmo to play on press.
     * @property releaseSound An entity for the audio gizmo to play on release.
     * @property theme The theme to apply (0 for default, 1 for green, 2 for yellow).
     */
    static propsDefinition = {
        targetEntity: { type: hz.PropTypes.Entity },
        ID: { type: hz.PropTypes.String, default: 'Button1' },
        title: { type: hz.PropTypes.String, default: 'What does this button do?' },
        buttonText: { type: hz.PropTypes.String, default: 'Press Here' },
        pressSound: { type: hz.PropTypes.Entity, default: undefined },
        releaseSound: { type: hz.PropTypes.Entity, default: undefined },
        theme: { type: hz.PropTypes.Number, default: 0 },
    };

    // Defines the fixed dimensions of the UI panel.
    panelHeight = 260;
    panelWidth = 800;

    // Defines reactive data bindings for the title and button text.
    // These allow the text to be changed dynamically at runtime.
    titleBinding: ui.Binding<string> = new ui.Binding('');
    buttonTextBinding: ui.Binding<string> = new ui.Binding('');

    // Private members to hold references to entities from props.
    private targetEntity: hz.Entity | undefined = undefined;
    pressSound: hz.Entity | undefined = undefined;
    releaseSound: hz.Entity | undefined = undefined;

    // Defines the flexible panel layout configuration.
    private flexConfig: cuiCustomFlexPanelConfig = {
        type: 'column', // Arranges children vertically.
        children: [
            {
                nodeIdx: 0, // References the single main view.
                type: 'row',
                children: [],
            },
        ],
    };

    /**
     * @method myButton
     * Creates the main UI layout for the button component.
     * @param props An object containing the theme style and reactive bindings for text.
     * @returns A UINode representing the complete button view.
     */
    myButton(props: {
        themeStyle: cuiThemeStyle,
        titleBinding: ui.Binding<string>,
        buttonTextBinding: ui.Binding<string>,
    }): ui.UINode {
        const viewChildren: ui.UINode[] = [];
        // Adds the title text container.
        viewChildren.push(
            CUILibViewContainer({
                children: [
                    CUILibText({
                        text: props.titleBinding, // The text is bound to the titleBinding.
                        textStyle: {
                            ...props.themeStyle.textStyle,
                            fontSize: 48,
                        },
                    }),
                ],
                style: {
                    alignItems: 'center',
                    marginBottom: 32,
                },
            }),
        );
        // Adds the button itself.
        viewChildren.push(
            cuiButton({
                label: props.buttonTextBinding, // The button text is bound to buttonTextBinding.
                color: 'green',
                style: {
                    width: 600,
                    height: 100,
                    borderRadius: 50,
                },
                textStyle: {
                    fontSize: 64,
                },
                onPress: this.onPress.bind(this), // Binds the press handler.
                onRelease: this.onRelease.bind(this), // Binds the release handler.
            }),
        );
        // Returns the final container with the title and button.
        return CUILibViewContainer({
            children: viewChildren,
            style: {
                ...cuiGetPanelStyle({ themeStyle: props.themeStyle, topLeft: true, bottomLeft: true, topRight: true, bottomRight: true }),
                width: 800,
                height: 260,
                alignItems: 'center',
            },
        });
    }

    /**
     * @method initializeUI
     * The primary method for building the component's UI tree.
     * It sets up the theme, initializes the text bindings with prop values, and creates the UI view.
     * @returns A UINode representing the complete UI.
     */
    initializeUI(): ui.UINode {
        // Determines the theme style based on the component's theme property.
        let theme: cuiThemeStyle;
        switch (this.props.theme) {
            case 1:
                theme = cuiGreenThemeStyle;
                break;
            case 2:
                theme = cuiYellowThemeStyle;
                break;
            default:
                theme = defaultcuiThemeStyle;
                break;
        }
        // Initializes the bindings with the text from the component's properties.
        this.titleBinding.set(this.props.title);
        this.buttonTextBinding.set(this.props.buttonText);
        const childPanels: ui.UINode[] = [];
        // Pushes the button UI created by myButton to the children list.
        childPanels.push(this.myButton({ themeStyle: theme, titleBinding: this.titleBinding, buttonTextBinding: this.buttonTextBinding }));
        // Returns the final flexible panel layout.
        return cuiSetupCustomFlexPanel(this.flexConfig, childPanels);
    }

    /**
     * @method start
     * The entry point for the component's runtime logic.
     * It stores the entity references from the component's properties.
     */
    start(): void {
        this.pressSound = this.props.pressSound;
        this.releaseSound = this.props.releaseSound;
        this.targetEntity = this.props.targetEntity;
    }

    /**
     * @method onPress
     * A callback function for when a button is pressed. It plays the assigned press sound.
     * @param player The Player entity that interacted with the button.
     */
    onPress(player: hz.Player): void {
        if (this.pressSound) {
            this.pressSound.as(hz.AudioGizmo).play({ fade: 0, players: [player] });
        }
    }

    /**
     * @method onRelease
     * A callback function for when a button is released.
     * It plays the assigned release sound and sends the sendMessageEvent to the target entity.
     * @param player The Player entity that interacted with the button.
     */
    onRelease(player: hz.Player): void {
        if (this.releaseSound) {
            this.releaseSound.as(hz.AudioGizmo).play({ fade: 0, players: [player] });
        }
        // Sends the custom event if a target entity is defined.
        if (this.targetEntity !== undefined) {
            this.sendCodeBlockEvent(this.targetEntity, sendMessageEvent, player, this.props.ID);
        }
    }

    /**
     * @method BasicButtonSetTitle
     * A public method to dynamically change the title text of the button.
     * @param text The new text string for the title.
     */
    public BasicButtonSetTitle(text: string): void {
        this.titleBinding.set(text);
    }

    /**
     * @method BasicButtonSetButtonText
     * A public method to dynamically change the text on the button.
     * @param text The new text string for the button label.
     */
    public BasicButtonSetButtonText(text: string): void {
        this.buttonTextBinding.set(text);
    }

    /**
     * @method BasicButtonSetTarget
     * A public method to dynamically change the target entity for the sendMessageEvent.
     * @param target The new target Entity.
     */
    public BasicButtonSetTarget(target: hz.Entity): void {
        this.targetEntity = target;
    }
}
// Registers the component with the Horizon UI system
ui.UIComponent.register(BasicButton);