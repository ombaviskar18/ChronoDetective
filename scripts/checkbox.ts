// Imports core functionalities for defining component properties and types.
import {
    PropTypes,
} from "horizon/core";

// Imports the main UI library for building user interfaces, including
// fundamental components like View, Text, and Bindings for reactivity.
import {
    UIComponent,
    Text,
    View,
    ViewStyle,
    TextStyle,
    UINode,
    Pressable,
    Binding,
    ColorValue,
    AnimatedBinding,
    Animation,
    Easing,
    ImageSource,
} from "horizon/ui";

// Imports a custom text component from a separate library.
import {
    CUILibText,
} from './CUILib'

// Imports custom components for interactive UI elements.
// `cuiRadioButton` and `cuiCheckbox` are pre-styled components,
// while `cuiCreateToggleControl` helps manage the state and UI of a toggle.
import {
    cuiRadioButton,
    cuiCheckbox,
    cuiToggleControl,
    cuiCreateToggleControl,
} from './cuiOption'

// Imports components and utilities for creating flexible panel layouts and themes.
import {
    cuiCustomFlexPanelHeader,
    cuiCustomFlexPanelConfig,
    cuiSetupCustomFlexPanel,
    cuiCustomFlexPanel,
    cuiThemeStyle,
    defaultcuiThemeStyle,
    cuiGreenThemeStyle,
    cuiYellowThemeStyle,
    cuiGetPanelStyle,
    cuiGetPanelTextBoxStyle,
} from './cuiFlexPanel'

/**
 * @interface RadioButtonStructure
 * Defines the structure for a group of radio buttons, holding their shared state and UI nodes.
 * @property selected A Binding<number> that holds the index of the currently selected radio button.
 * @property radioNodes An array of UINode objects representing each radio button in the group.
 */
interface RadioButtonStructure {
    selected: Binding<number>,
    radioNodes: UINode[];
}

/**
 * @function RadioButtonList
 * Creates a UI view that contains a list of radio button nodes.
 * @param props An object containing the theme style and a RadioButtonStructure object.
 * @returns A UINode representing the list of radio buttons.
 */
function RadioButtonList(props: {
    themeStyle: cuiThemeStyle,
    param: RadioButtonStructure,
}): UINode {
    return View({
        // The children are the UINode objects from the `radioNodes` array.
        children: [
            ...props.param.radioNodes,
        ],
        style: {
            // Applies a specific panel style with rounded top corners.
            ...cuiGetPanelStyle({ themeStyle: props.themeStyle, topLeft: true, topRight: true }),
            width: 400,
            height: 304,
        }
    })
}

/**
 * @function RadioButtonStatus
 * Creates a UI view that displays the status of the radio button group.
 * @param props An object containing the theme style and a RadioButtonStructure object.
 * @returns A UINode representing the radio button status panel.
 */
function RadioButtonStatus(props: {
    themeStyle: cuiThemeStyle,
    param: RadioButtonStructure,
}): UINode {
    return View({
        children: [
            // Displays a header for the status section.
            CUILibText({ text: 'Radio Button', textStyle: props.themeStyle.textHeaderStyle }),
            View({
                children: [
                    // A reactive text component that displays the selected option.
                    // The `derive` function updates the text whenever the `selected` binding changes.
                    Text({
                        text: props.param.selected.derive((selectedOption) =>
                            `Selected: Option ${String.fromCharCode(65 + selectedOption)} (${selectedOption})`
                        ),
                        style: {
                            ...props.themeStyle.textStyle,
                            color: '#ffcd5a', // Yellow color for the text.
                        }
                    }),
                ],
                style: {
                    // Applies a specific panel style with rounded bottom corners.
                    ...cuiGetPanelTextBoxStyle({ themeStyle: props.themeStyle, bottomLeft: true, bottomRight: true }),
                    flexGrow: 1, // Makes this View take up available space.
                    justifyContent: 'center', // Centers the content vertically.
                }
            })
        ],
        style: {
            // Applies a panel style with rounded bottom corners.
            ...cuiGetPanelStyle({ themeStyle: props.themeStyle, bottomLeft: true, bottomRight: true }),
            width: 400,
            height: 256,
        }
    })
}

/**
 * @function RadioButtonGroup
 * Creates a complete group of radio buttons, including their status panel.
 * @param props An object containing the theme, number of buttons, and an optional onClick handler.
 * @returns A UINode representing the entire radio button group UI.
 */
function RadioButtonGroup(props: {
    themeStyle: cuiThemeStyle,
    totalRadioButton: number,
    onClick?: (value: number) => void,
}): UINode {

    // Initializes a structure to hold the binding and UINodes for the group.
    var param: RadioButtonStructure = {
        selected: new Binding<number>(0),
        radioNodes: [],
    }
    // Loops to create each radio button and adds it to the `radioNodes` array.
    for (let i = 0; i < props.totalRadioButton; i++) {
        const radioLabel: string = "Option " + String.fromCharCode(65 + i)
        param.radioNodes.push(
            cuiRadioButton({
                value: i, size: 64,
                selectedOptionBinding: param.selected,
                bgColor: '#142843', color: '#ffcd5a', borderColor: '#000000',
                textLabel: CUILibText({
                    text: radioLabel,
                    textStyle: {
                        ...props.themeStyle.textItemStyle,
                        fontSize: 32,
                    }
                }),
                onClick: props.onClick
            }))
    }

    // Creates an array of child panels to be arranged by the flex panel.
    const childPanels: UINode[] = [];
    childPanels.push(RadioButtonList({ themeStyle: props.themeStyle, param: param }))
    childPanels.push(RadioButtonStatus({ param: param, themeStyle: props.themeStyle }))

    // Defines the layout configuration for the panels.
    let panelConfig: cuiCustomFlexPanelConfig = {
        type: 'column', // Arranges children vertically.
        children: [
            {   // This corresponds to the first item pushed to `childPanels` (RadioButtonList).
                nodeIdx: 0,
                type: 'row',
                children: [],
            },
            {   // This corresponds to the second item pushed to `childPanels` (RadioButtonStatus).
                nodeIdx: 1,
                type: 'row',
                children: [],
            },
        ],
    };
    // Wraps the configured panels in a root View.
    return View({
        children: [
            cuiSetupCustomFlexPanel(panelConfig, childPanels)
        ],
    });
}

/**
 * @interface CheckboxStructure
 * Defines the structure for a group of checkboxes.
 * @property bindings An array of Bindings<boolean>, each holding the checked state of a checkbox.
 * @property textNodes An array of UINode objects representing the status text for each checkbox.
 * @property checkboxNodes An array of UINode objects representing the checkboxes themselves.
 */
interface CheckboxStructure {
    bindings: Binding<boolean>[];
    textNodes: UINode[];
    checkboxNodes: UINode[];
}

/**
 * @function CheckboxList
 * Creates a UI view containing the list of checkboxes.
 * @param props An object with theme style and a CheckboxStructure object.
 * @returns A UINode representing the checkbox list.
 */
function CheckboxList(props: {
    themeStyle: cuiThemeStyle,
    param: CheckboxStructure,
}): UINode {
    return View({
        children: [
            // Spreads the checkbox nodes into the View's children.
            ...props.param.checkboxNodes,
        ],
        style: {
            // Applies a panel style with rounded top corners.
            ...cuiGetPanelStyle({ themeStyle: props.themeStyle, topLeft: true, topRight: true }),
            width: 400,
            height: 304,
        }
    })
}

/**
 * @function CheckboxStatusText
 * Creates a reactive text node that displays the status of a single checkbox.
 * @param props An object with the text label, theme style, and the checkbox's binding.
 * @returns A UINode representing the checkbox's status text.
 */
function CheckboxStatusText(props: {
    label: string,
    themeStyle: cuiThemeStyle,
    binding: Binding<boolean>
}): UINode {
    return Text({
        // Uses `derive` to create a reactive text string based on the binding's state.
        text: props.binding.derive((isChecked) => `${props.label} is ${isChecked}`),
        style: {
            ...props.themeStyle.textStyle,
            // Dynamically changes text color based on the binding's state.
            color: props.binding.derive((isChecked) => (isChecked) ? '#ffcd5a' : '#ffffff'),
        }
    })
}

/**
 * @function CheckboxStatus
 * Creates a UI view that displays the status of the entire checkbox group.
 * @param props An object with the theme style and a CheckboxStructure object.
 * @returns A UINode representing the checkbox status panel.
 */
function CheckboxStatus(props: {
    themeStyle: cuiThemeStyle,
    param: CheckboxStructure,
}): UINode {
    return View({
        children: [
            // Displays a header for the status section.
            CUILibText({ text: 'Check Box', textStyle: props.themeStyle.textHeaderStyle }),
            View({
                children: [
                    // Spreads the status text nodes into the View's children.
                    ...props.param.textNodes,
                ],
                style: {
                    // Applies a panel style with rounded bottom corners.
                    ...cuiGetPanelTextBoxStyle({ themeStyle: props.themeStyle, bottomLeft: true, bottomRight: true }),
                    flexGrow: 1, // Makes this View take up available space.
                }
            })
        ],
        style: {
            // Applies a panel style with rounded bottom corners.
            ...cuiGetPanelStyle({ themeStyle: props.themeStyle, bottomLeft: true, bottomRight: true }),
            width: 400,
            height: 256,
        }
    })
}

/**
 * @function CheckboxGroup
 * Creates a complete group of checkboxes, including their status panel.
 * @param props An object containing the number of checkboxes, an optional image, theme, and onClick handler.
 * @returns A UINode representing the entire checkbox group UI.
 */
function CheckboxGroup(props: {
    totalCheckbox: number,
    checkMarkImage?: ImageSource,
    themeStyle: cuiThemeStyle,
    onClick?: (value: number, checked: boolean) => void,
}): UINode {

    // Initializes a structure to hold the bindings and UINodes for the group.
    var param: CheckboxStructure = {
        bindings: [],
        textNodes: [],
        checkboxNodes: [],
    }
    // Loops to create each checkbox and its corresponding status text node.
    for (let i = 0; i < props.totalCheckbox; i++) {
        const checkboxLabel: string = "Checkbox " + i
        // Creates a binding for each checkbox, initially set to `false`.
        param.bindings.push(new Binding<boolean>(false))
        // Creates a reactive text node for the status display.
        param.textNodes.push(CheckboxStatusText({ label: checkboxLabel, themeStyle: props.themeStyle, binding: param.bindings[i] }))
        // Creates the checkbox UI node.
        param.checkboxNodes.push(
            cuiCheckbox({
                size: 64, value: i, isCheckedBinding: param.bindings[i],
                textLabel: CUILibText({
                    text: checkboxLabel,
                    textStyle: {
                        ...props.themeStyle.textItemStyle,
                        fontSize: 32,
                    }
                }),
                checkMarkImage: props.checkMarkImage,
                onClick: props.onClick
            }))
    }

    // Creates an array of child panels to be arranged by the flex panel.
    const childPanels: UINode[] = [];
    childPanels.push(CheckboxList({ themeStyle: props.themeStyle, param: param }))
    childPanels.push(CheckboxStatus({ themeStyle: props.themeStyle, param: param }))

    // Defines the layout configuration for the panels.
    let panelConfig: cuiCustomFlexPanelConfig = {
        type: 'column', // Arranges children vertically.
        children: [
            {
                nodeIdx: 0, // References the first UINode in `childPanels` (CheckboxList).
                type: 'row',
                children: [],
            },
            {
                nodeIdx: 1, // References the second UINode in `childPanels` (CheckboxStatus).
                type: 'row',
                children: [],
            },
        ],
    };
    // Returns the final UI node for the checkbox group.
    return View({
        children: [
            cuiSetupCustomFlexPanel(panelConfig, childPanels)
        ],
    });
}

/**
 * @interface ToggleStructure
 * Defines the structure for a group of toggle controls.
 * @property textNodes An array of UINode objects for the status text of each toggle.
 * @property toggleNodes An array of UINode objects for the visual toggle controls.
 * @property controls An array of `cuiToggleControl` objects, which manage the state and UI of each toggle.
 */
interface ToggleStructure {
    textNodes: UINode[];
    toggleNodes: UINode[];
    controls: cuiToggleControl[];
}

/**
 * @function ToggleGroupList
 * Creates a UI view that contains a list of toggle control nodes.
 * @param props An object with the theme style and a ToggleStructure object.
 * @returns A UINode representing the list of toggles.
 */
function ToggleGroupList(props: {
    themeStyle: cuiThemeStyle,
    param: ToggleStructure,
}): UINode {
    return View({
        children: [
            ...props.param.toggleNodes,
        ],
        style: {
            // Applies a panel style with rounded top corners.
            ...cuiGetPanelStyle({ themeStyle: props.themeStyle, topLeft: true, topRight: true }),
            width: 400,
            height: 304,
        }
    })
}

/**
 * @function ToggleGroupStatusText
 * Creates a reactive text node that displays the status of a single toggle.
 * @param props An object with the label, theme style, and the toggle's binding.
 * @returns A UINode representing the toggle's status text.
 */
function ToggleGroupStatusText(props: {
    label: string,
    themeStyle: cuiThemeStyle,
    binding: Binding<boolean>
}): UINode {
    return Text({
        // Uses `derive` to create a reactive string that updates with the toggle's state.
        text: props.binding.derive((selected) => `${props.label}: ${selected}`),
        style: {
            ...props.themeStyle.textStyle,
            // Dynamically changes text color based on the binding's state.
            color: props.binding.derive((selected) => (selected) ? '#ffcd5a' : '#ffffff'),
        }
    })
}

/**
 * @function ToggleGroupStatus
 * Creates a UI view that displays the status of the entire toggle group.
 * @param props An object with the theme style and a ToggleStructure object.
 * @returns A UINode representing the toggle status panel.
 */
function ToggleGroupStatus(props: {
    themeStyle: cuiThemeStyle,
    param: ToggleStructure,
}): UINode {
    return View({
        children: [
            CUILibText({ text: 'Toggle Status', textStyle: props.themeStyle.textHeaderStyle }),
            View({
                children: [
                    ...props.param.textNodes,
                ],
                style: {
                    ...cuiGetPanelTextBoxStyle({ themeStyle: props.themeStyle, bottomLeft: true, bottomRight: true }),
                    flexGrow: 1, // Makes this View take up available space.
                },
            }),
        ],
        style: {
            ...cuiGetPanelStyle({ themeStyle: props.themeStyle, bottomLeft: true, bottomRight: true }),
            width: 400,
            height: 256,
        }
    })
}

/**
 * @function ToggleGroup
 * Creates a complete group of toggle controls, including their status panel.
 * @param props An object containing the number of toggles, theme, and an optional onClick handler.
 * @returns A UINode representing the entire toggle group UI.
 */
function ToggleGroup(props: {
    totalToggle: number,
    themeStyle: cuiThemeStyle,
    onClick?: (id: number, checked: boolean) => void,
}): UINode {

    // Initializes a structure to hold the nodes and control objects.
    var param: ToggleStructure = {
        textNodes: [],
        toggleNodes: [],
        controls: [],
    }
    // Loops to create each toggle control.
    for (let i = 0; i < props.totalToggle; i++) {
        const toggleLabel: string = "Toggle " + i
        // Creates a toggle control object which manages its own state and UI.
        param.controls.push(cuiCreateToggleControl(
            {
                initialValue: false,
                textLabel: CUILibText({
                    text: toggleLabel,
                    textStyle: {
                        ...props.themeStyle.textItemStyle,
                        fontSize: 32,
                    }
                }),
                onClick: props.onClick,
            },
            {
                id: i, toggleSize: 64, toggleBGSize: 48
            }
        ))
        // Gets the UINode for the toggle's visual representation.
        param.toggleNodes.push(param.controls[i].getToggleNode())
        // Gets the binding and creates a reactive status text node.
        param.textNodes.push(ToggleGroupStatusText({ label: toggleLabel, themeStyle: props.themeStyle, binding: param.controls[i].getBinding() }))
    }
    // Creates an array of child panels to be arranged by the flex panel.
    const childPanels: UINode[] = [];
    childPanels.push(ToggleGroupList({ themeStyle: props.themeStyle, param: param }))
    childPanels.push(ToggleGroupStatus({ themeStyle: props.themeStyle, param: param }))

    // Defines the layout configuration for the panels.
    let panelConfig: cuiCustomFlexPanelConfig = {
        type: 'column', // Arranges children vertically.
        children: [
            {
                nodeIdx: 0, // References the first UINode in `childPanels` (ToggleGroupList).
                type: 'row',
                children: [],
            },
            {
                nodeIdx: 1, // References the second UINode in `childPanels` (ToggleGroupStatus).
                type: 'row',
                children: [],
            },
        ],
    };
    // Returns the final UI node for the toggle group.
    return View({
        children: [
            cuiSetupCustomFlexPanel(panelConfig, childPanels)
        ],
    });
}

/**
 * @class OptionWideTest
 * @extends UIComponent
 * A main component that assembles and displays various UI controls, including
 * radio buttons, checkboxes, and toggles, within a themed panel. This is a wide
 * variant of a standard options panel.
 */
export class OptionWideTest extends UIComponent {
    /**
     * @static propsDefinition
     * Defines properties that can be set for this component in the editor,
     * such as a custom checkmark texture and a theme number.
     */
    static propsDefinition = {
        checkMarkTexture: { type: PropTypes.Asset, default: undefined },
        theme: { type: PropTypes.Number, default: 0 },
    }

    // Defines the dimensions of the main panel.
    panelHeight = 720;
    panelWidth = 1232;

    // Defines the overall layout configuration for the panels.
    private flexConfig: cuiCustomFlexPanelConfig = {
        type: 'column', // Arranges the main sections vertically.
        children: [
            {   // This is the first row, reserved for the header.
                nodeIdx: 0,
                type: 'row',
                children: [],
            },
            {   // This is the second row, which will contain the three control groups.
                nodeIdx: 1,
                type: 'row',
                children: [
                    {   // The first column in the second row, for the toggle group.
                        nodeIdx: 1,
                        type: 'column',
                        children: [],
                    },
                    {   // The second column, for the radio button group.
                        nodeIdx: 2,
                        type: 'column',
                        children: [],
                    },
                    {   // The third column, for the checkbox group.
                        nodeIdx: 3,
                        type: 'column',
                        children: [],
                    },
                ],
            },
        ]
    };

    /**
     * @method initializeUI
     * The primary method for building the component's UI tree. It creates the
     * header, toggle, radio button, and checkbox groups, then arranges them
     * using a flexible panel layout.
     * @returns A UINode representing the complete UI.
     */
    initializeUI() {
        // Initialize the image source for the checkmark texture.
        let checkMarkImage: ImageSource | undefined = undefined;
        if (this.props.checkMarkTexture != undefined) {
            checkMarkImage = ImageSource.fromTextureAsset(this.props.checkMarkTexture);
        }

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

        // An array to hold the UI nodes for the main layout.
        const childPanels: UINode[] = [];
        // Creates and adds the header, and the three control groups. The order here
        // is critical and must match the `nodeIdx` values in `flexConfig`.
        childPanels.push(cuiCustomFlexPanelHeader({ title: 'OPTIONS', themeStyle: theme }))
        childPanels.push(ToggleGroup({ themeStyle: theme, totalToggle: 3, onClick: this.toggleClick }))
        childPanels.push(RadioButtonGroup({ themeStyle: theme, totalRadioButton: 3, onClick: this.radioClick }))
        childPanels.push(CheckboxGroup({ themeStyle: theme, totalCheckbox: 3, checkMarkImage: checkMarkImage, onClick: this.checkBoxClick }))

        // Uses the custom flex panel to assemble all the child panels.
        return cuiCustomFlexPanel(this.flexConfig, childPanels, theme)
    }

    /**
     * @method radioClick
     * A callback function for the radio button group's `onClick` event.
     * @param value The value (index) of the radio button that was clicked.
     */
    radioClick(value: number) {
//        console.log(`radioClick: value: ${value}`)
    }

    /**
     * @method checkBoxClick
     * A callback function for the checkbox group's `onClick` event.
     * @param value The value (index) of the checkbox that was clicked.
     * @param checked The new checked state of the checkbox (true/false).
     */
    checkBoxClick(value: number, checked: boolean) {
//        console.log(`checBoxClick: value: ${value} checked: ${checked}`)
    }

    /**
     * @method toggleClick
     * A callback function for the toggle group's `onClick` event.
     * @param id The ID of the toggle that was clicked.
     * @param checked The new checked state of the toggle (true/false).
     */
    toggleClick(id: number, checked: boolean) {
//        console.log(`toggleClick: checked: ${checked}`)
    }

    /**
     * @method start
     * The entry point for the component's runtime logic.
     */
    start(): void {
    }
}

// Registers the component with the UI system
UIComponent.register(OptionWideTest)