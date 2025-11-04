// Imports core functionalities from the Horizon engine for component creation and property types.
import * as hz from 'horizon/core';
// Imports Horizon UI functionalities, including base UI components and reactive data structures.
import * as ui from 'horizon/ui';

// Imports a custom text component from a shared library.
import {
    CUILibText
} from 'CUILib'

// Imports components and utilities for creating flexible panel layouts and themes.
import {
    cuiCustomFlexPanelHeader,
    cuiCustomFlexPanelConfig,
    cuiCustomFlexPanel,
    cuiThemeStyle,
    defaultcuiThemeStyle,
    cuiGreenThemeStyle,
    cuiYellowThemeStyle,
    cuiGetPanelStyle,
} from 'cuiFlexPanel'

/**
 * @class ScrollText
 * @extends ui.UIComponent
 * A UI component that displays a block of text within a scrollable panel.
 * It dynamically calculates the required scroll height based on the text content.
 */
export class ScrollText extends ui.UIComponent {
    /**
     * @static propsDefinition
     * Defines the properties that can be configured for this component in the editor.
     * @property text A string containing the text to be displayed. Defaults to a detailed instructional message.
     * @property theme A number to select the visual theme (0 for default, 1 for green, 2 for yellow).
     */
    static propsDefinition = {
        text: { type: hz.PropTypes.String, default: "Default Text found in the property panels.\n\n\nThis one can go on and on for a while to show off the scrolling aspect of this gizmo.\n\nFeel free to change out this gizmo's text property to change this out to what fits your world best.\n\n\n" },
        theme: { type: hz.PropTypes.Number, default: 0 },
    };

    // Private properties defining the dimensions and state of the component.
    private fontSize: number = 48;
    private listWidth: number = 800;
    // The height of the scrolling area, calculated to accommodate the font size.
    private listHeight: number = 400 - this.fontSize;
    // The inner width for the text, accounting for padding.
    private containerWidth: number = this.listWidth - 8;
    private headerHeight: number = 100;

    // Defines the overall dimensions of the entire panel for the gizmo.
    panelHeight = this.listHeight + this.headerHeight + 32 + 32;
    panelWidth = this.listWidth + 32 + 32;

    // Reactive bindings to manage the text content and the scrollable content's height.
    // The UI will automatically update whenever these bindings are set.
    private currentText = new ui.Binding<string>('');
    private scrollHeight = new ui.Binding<number>(0);

    // Configuration for the custom flexible panel layout.
    // Arranges children in a column, with a header and a main content area.
    private flexConfig: cuiCustomFlexPanelConfig = {
        type: 'column',
        children: [
            {
                nodeIdx: 0, // This is the header panel.
                type: 'row',
                children: [],
            },
            {
                nodeIdx: 1, // This is the main scrolling text panel.
                type: 'row',
                children: [],
            },
        ]
    };

    /**
     * @method calculateTextHeight
     * A utility method to estimate the total height required to display the given text.
     * It uses a heuristic calculation based on font size and container width to approximate
     * the number of lines, including newlines.
     * @param text The string of text to measure.
     * @returns The estimated height in pixels.
     */
    private calculateTextHeight(text: string): number {
        // These are heuristic values and may need to be fine-tuned
        const lineHeight = this.fontSize * 1.3;
        const averageCharWidth = this.fontSize * 0.5;
        const estimatedCharsPerLine = this.containerWidth / averageCharWidth;

        let numLines = 0;
        const explicitLines = text.split('\n');
        explicitLines.forEach(line => {
            if (line.length === 0) {
                numLines += 1; // Count blank lines as one line.
            } else {
                // Calculate lines needed for a long string.
                numLines += Math.ceil(line.length / estimatedCharsPerLine);
            }
        });
        const estimatedHeight = (numLines * lineHeight);
        return estimatedHeight;
    }

    /**
     * @method ScrollingText
     * A factory function that creates the UI node for the scrollable text panel.
     * It contains a `ScrollView` that wraps a `Text` component.
     * @param props An object containing the theme style.
     * @returns A UINode representing the scrollable text panel.
     */
    private ScrollingText(props: {
        themeStyle: cuiThemeStyle;
    }): ui.UINode {
        return ui.View({
            children: [
                ui.ScrollView({
                    children: [
                        ui.View({
                            children: [
                                // The main text component. Its content is bound to `this.currentText`.
                                ui.Text({
                                    text: this.currentText,
                                    style: {
                                        ...props.themeStyle.textStyle,
                                        fontSize: this.fontSize,
                                        padding: this.fontSize/2, 
                                    }
                                }),
                            ],
                            // The height of this inner View is dynamically set by the `scrollHeight` binding.
                            style: {
                                width: this.containerWidth,
                                height: this.scrollHeight,
                            }
                        })
                    ],
                    // Sets the height of the scrollable content area.
                    contentContainerStyle: {
                        height: this.scrollHeight,
                        alignItems: 'flex-start',
                    },
                    horizontal: false, // Ensures vertical scrolling only.
                    style: {
                        width: this.listWidth,
                        height: this.listHeight,
                    }
                })
            ],
            style: {
                // Applies the general panel styling with rounded corners on all sides.
                ...cuiGetPanelStyle({ themeStyle: props.themeStyle, topLeft: true, bottomLeft: true, topRight: true, bottomRight: true }),
                padding: 8,
            }
        })
    }

    /**
     * @method initializeUI
     * The primary method for building the component's UI tree.
     * It sets up the theme, calculates and sets the initial text and height, and assembles the panels.
     * @returns A UINode representing the complete UI.
     */
    initializeUI() {
        // Get the theme style based on the component's `theme` property.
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

        // Set the initial text and calculate the required scroll height.
        this.ScrollTextSetText(this.props.text);
        const childPanels: ui.UINode[] = [];
        // Adds a header panel with the title 'Scroll Text'.
        childPanels.push(cuiCustomFlexPanelHeader({
            title: 'Scroll Text',
            themeStyle: theme,
            panelStyle: {
                height: this.headerHeight,
            },
        }))

        // Adds the scrollable text panel created by the `ScrollingText` function.
        childPanels.push(this.ScrollingText({ themeStyle: theme }));
        // Assembles the header and the content panel into a final UI tree using the flex configuration.
        return cuiCustomFlexPanel(this.flexConfig, childPanels, theme);
    }

    /**
     * @method start
     * The entry point for the component's runtime logic. In this case, it is empty.
     */
    start() {
    }

    /**
     * @method ScrollTextSetText
     * A public method to update the text content of the panel from an external script.
     * It updates the `currentText` binding and recalculates the `scrollHeight`.
     * @param text The new text string to display (optional, defaults to props.text if undefined).
     */
    public ScrollTextSetText(text?: string) {
        let newText = text !== undefined ? text : this.props.text;
        this.currentText.set(newText);

        const newHeight = this.calculateTextHeight(newText);
        this.scrollHeight.set(newHeight);
    }
}

// Registers the component with the UI system
ui.UIComponent.register(ScrollText);