import * as hz from 'horizon/core';	// Imports core functionalities from the Horizon engine.
import * as ui from 'horizon/ui';   // Imports Horizon UI functionalities, including base UI components and styles.

/**
 * Renders a customizable radio button UI component.
 * This component allows selection of one option from a group (managed by the selectedOptionBinding).
 * It includes visual feedback for the selected state and integrates with a Binding
 * for state management and an optional onClick handler.
 *
 * @param props An object containing the configuration properties for the radio button.
 * @param props.value A unique numerical value associated with this specific radio button.
 *                    This value is used to identify the selected option within a group.
 * @param props.size The size (width and height) of the circular radio button visual element in pixels.
 * @param props.selectedOptionBinding A Binding<number> that tracks the currently selected radio button's value within a group.
 *                                    Only the radio button whose value matches the binding's value will appear selected.
 * @param props.color The color of the inner circle (fill) when this radio button is selected.
 * @param props.borderColor The color of the outer circle's border.
 * @param props.bgColor The background color of the outer circle when not selected, and also the background color of the inner circle when not selected.
 * @param props.textLabel A UINode representing the label associated with this radio button.
 * @param props.onClick An optional callback function that is invoked when this radio button is clicked.
 *                      It receives the radio button's numerical 'value' as an argument.
 * @returns A UINode representing the complete radio button component.
 */
export function cuiRadioButton(props: {
  value: number,                        // Unique value for this radio button in a group.
  size: number,                         // Size of the circular radio button.
  selectedOptionBinding: ui.Binding<number>, // Binding holding the value of the currently selected option.
  color: ui.ColorValue,                    // Color for the inner circle when selected.
  borderColor: ui.ColorValue,              // Color for the outer circle's border.
  bgColor: ui.ColorValue,                  // Background color for the outer circle (and inner when unselected).
  textLabel: ui.UINode,                    // The UI element used as a label for the radio button.
  onClick?: (value: number) => void,    // Optional callback when the radio button is clicked.
}): ui.UINode {
  // Calculate the size of the inner circle (fill) for the radio button.
  // It's set to 3/4ths of the overall size to leave a border around it.
  const fillSize = props.size * 3 / 4;

  // Calculate the offset to center the inner circle within the outer circle.
  // This is half of the remaining space after subtracting the fill size from the total size.
  const fillOffset = (props.size - fillSize) / 2;

  // Return the main View container for the radio button component.
  return ui.View({
    children: [
      // This View acts as a wrapper, likely for layout or containing the pressable radio button area.
      ui.View({
        children: [
          // The Pressable component makes the radio button's visual area interactive.
          ui.Pressable({
            onClick: () => {
              // When clicked, update the external binding to this radio button's value,
              // marking it as the currently selected option in its group.
              props.selectedOptionBinding.set(props.value);
              // If an optional onClick callback is provided, invoke it with this radio button's value.
              if (props.onClick != undefined) {
                props.onClick(props.value);
              }
            },
            children: [
              ui.View({  // This View represents the outer circle of the radio button.
                style: {
                  width: props.size,          // Width of the outer circle.
                  height: props.size,         // Height of the outer circle.
                  borderRadius: props.size / 2, // Makes it perfectly circular.
                  borderColor: props.borderColor, // Color of the outer circle's border.
                  borderWidth: 2,             // Width of the outer circle's border.
                  marginRight: props.size / 2,  // Adds spacing to the right of the radio button.
                  backgroundColor: props.bgColor, // Background color of the outer circle.
                },
              }),
              ui.View({  // This View represents the inner circle (fill) of the radio button.
                style: {
                  position: 'absolute',       // Allows positioning it relative to its parent (the Pressable container).
                  width: fillSize,            // Calculated width of the inner circle.
                  height: fillSize,           // Calculated height of the inner circle.
                  borderRadius: fillSize,     // Makes it perfectly circular.
                  left: fillOffset,           // Horizontal offset to center the inner circle.
                  top: fillOffset,            // Vertical offset to center the inner circle.
                  // Conditionally sets the background color of the inner circle.
                  // It uses derive to react to changes in selectedOptionBinding.
                  // If the selectedOption from the binding matches this radio button's value,
                  // it uses props.color (selected color); otherwise, it uses props.bgColor (unselected color).
                  backgroundColor: props.selectedOptionBinding.derive(
                      (selectedOption) => selectedOption === props.value ? props.color : props.bgColor
                  ),
                },
              }),
            ],
            style: {
              justifyContent: 'center', // Centers the children (outer and inner circles) vertically within the Pressable.
//borderWidth:1,
//borderColor: 'blue',	  
            },
          }),
        ],
        style: {
          width: props.size,              // The width of the container for the radio button visual.
          height: props.size,             // The height of the container for the radio button visual.
          position: 'relative',           // Allows absolute positioning of children within this area.
//borderWidth:1,
//borderColor: 'red',	  
        },
      }),
      // The text label associated with the radio button, positioned next to it.
      props.textLabel,
    ],
    style: {
      marginBottom: props.size / 2,   // Adds some space below the radio button.
      alignItems: 'flex-start',
      flexDirection: 'row', // Arranges the radio button visual and its label horizontally.
//borderWidth:1,
//borderColor: 'white',	  
    },
  });
}

/**
 * Renders a customizable checkbox UI component.
 * This component displays a checkbox with a visual indicator (an 'X' or checkmark)
 * for its checked state and includes interactive functionality.
 *
 * @param props An object containing the configuration properties for the checkbox.
 * @param props.size The size (width and height) of the square checkbox visual element in pixels.
 * @param props.value A numerical value associated with this checkbox, useful for distinguishing
 *                    between multiple checkboxes, especially when an onClick handler is used.
 * @param props.isCheckedBinding A Binding<boolean> that manages the checked state of the checkbox.
 *                               Changes to this binding update the UI, and user clicks update the binding.
 * @param props.textLabel A UINode representing the label associated with the checkbox.
 * @param props.onClick An optional callback function that is invoked when the checkbox is clicked.
 *                      It receives the checkbox's numerical 'value' and its new 'checked' state (boolean) as arguments.
 * @returns A UINode representing the complete checkbox component.
 */
export function cuiCheckbox(props: {
  size: number,                 // Size of the square checkbox element.
  value: number,                // Numeric value associated with this checkbox.
  isCheckedBinding: ui.Binding<boolean>, // Binding to track the checked state (true/false).
  textLabel: ui.UINode,            // The UI element used as a label for the checkbox.
  initialValue?: boolean,		// Optional: initial checked value
  style?: ui.ViewStyle, 			// Optional: Custom styles to apply to the checkbox container.
  checkMarkImage?: ui.ImageSource, // optional checkmark image 
  canClick?: boolean,			// optional disabling click
  onClick?: (value: number, checked: boolean) => void, // Optional callback for click events.
}): ui.UINode {
  // Initialize the local 'isCheckedValue' variable.
  // Note: Similar to the toggle switch, this variable's initialization is for the first render.
  // The actual state management relies on the 'isCheckedBinding'.
  var isCheckedValue = props.initialValue != undefined ? props.initialValue: false;
  // Set the initial state of the binding based on the local variable.
  props.isCheckedBinding.set(isCheckedValue);

  // Calculate the font size for the 'X' checkmark.
  // Adding 4 to the base size to make the 'X' slightly larger than the box, for visual impact.
  const XSize = props.size + 4;

  // Return the main View container for the checkbox component.
  return ui.View({
    children: [
      // This View acts as a wrapper, likely for layout or containing the pressable checkbox area.
      ui.View({
        children: [
          // The Pressable component makes the checkbox area interactive.
          ui.Pressable({
            onClick: () => {
              if (props.canClick == undefined || props.canClick) {
                // Toggle the local 'isCheckedValue' when the checkbox is clicked.
                isCheckedValue = !isCheckedValue;
                // Update the external binding with the new checked state.
                props.isCheckedBinding.set(isCheckedValue);
                // If an optional onClick callback is provided, invoke it with the checkbox's value and new state.
                if (props.onClick != undefined) {
                  props.onClick(props.value, isCheckedValue);
                }
			  }
            },
            children: [
              ui.View({ // This View represents the visual square body of the checkbox.
                style: {
                  width: props.size,          // Sets the width of the checkbox square.
                  height: props.size,         // Sets the height of the checkbox square.
                  borderRadius: 2,            // Slightly rounded corners for a square look.
                  borderWidth: 2,             // Sets the width of the checkbox border.
                  borderColor: 'black',       // Color of the checkbox border.
                  backgroundColor: '#142843', // Background color of the checkbox when unchecked.
                },
                // Conditionally renders a child UINode (the checkmark) based on the binding's value.
                // UINode.if takes a binding and renders the provided UINode if the binding's value is true.
                children: ui.UINode.if(props.isCheckedBinding,
				   props.checkMarkImage ?
				   ui.Image({
					 source: props.checkMarkImage,
					 style: {
					   width: props.size-2,
					   height: props.size-2,
					 }
				   })
                   : ui.Text({
                     text: 'X', // The text used as the checkmark indicator. '✓' might not render reliably.
                     style: {
                       fontFamily: 'Bangers', // Custom font for the checkmark.
                       color: 'rgb(255, 205, 90)', // Color of the checkmark ('X').
                       fontSize: XSize,         // Size of the 'X' character, slightly larger than the box.
                       position: 'absolute',    // Position the 'X' relative to its parent (the checkbox square).
                       // Adjustments to position the 'X' visually centered within the checkbox square.
                       transform: [{ translateX: XSize/4 - 4 }, { translateY: -XSize/4 }],
                     },
                   })
                ),
              }),
 	        ],
            style: {
              position: 'relative', // Allows absolute positioning of children within the Pressable area.
//borderWidth:1,
//borderColor: 'blue',	  
            },
          }),
        ],
        style: {
          //marginBottom: props.size / 4, // Adds some space below the checkbox.
          //...props.style!,	// override style
		  // can't override these properties to maintain the look
          width: props.size, // Sets the width of the container for the checkbox visual.
          height: props.size, // Sets the height of the container for the checkbox visual.
          position: 'relative', // Allows absolute positioning of the 'X' within.
//borderWidth:1,
//borderColor: 'red',	  
        },
      }),
      // The text label associated with the checkbox, positioned next to it.
      props.textLabel,
    ],
    style: {
      marginBottom: props.size / 2,
      ...props.style!,	// override style
      flexDirection: 'row', // Arranges the checkbox visual and its label horizontally. 
      alignItems: 'flex-start',
//borderWidth:1,
//borderColor: 'white',	  
    },
  });
}

export interface cuiToggleControl {
  setState: (newState: boolean, animate?: boolean) => void;
  getCurrentState: () => boolean;
  getToggleNode: () => ui.UINode;
  getBinding: () => ui.Binding<boolean>;
}

interface ToggleProps {
  initialValue: boolean;
  textLabel: ui.UINode;
  onClick?: (value: number, checked: boolean) => void;
}

interface ToggleParams {
  id?: number;
  toggleBGSize?: number;
  toggleSize?: number;
  sliderOnColor?: string;
  sliderOffColor?: string;
  duration?: number;
  easing?: ui.Easing;
  style?: ui.ViewStyle;
}

const defaultToggleParams : ToggleParams = {
  id: 0,
  toggleBGSize: 40,
  toggleSize: 32,
  sliderOnColor: '#ffcd5a',
  sliderOffColor: '#84fb92',
  duration: 200,
  easing: ui.Easing.out(ui.Easing.ease),
}

export function cuiCreateToggleControl(
  toggleProps : ToggleProps,
  toggleParam : ToggleParams,
): cuiToggleControl {
  // Merge the provided input properties with the default properties.
  const props = { ...toggleProps, ...defaultToggleParams, ...toggleParam };

  let _currentState: boolean = props.initialValue; // Internal mirror of the binding's state

  // 1. Create the primary state binding
  const selectBinding = new ui.Binding(_currentState); // Use ui.Binding

  // Calculate the target position for the thumb
  const toggleEndPosition = props.toggleBGSize! * 2 - props.toggleSize!;

  // 2. Create the animated binding for translateX (numeric)
  const translateBinding = new ui.AnimatedBinding(_currentState ? toggleEndPosition : 0); // Use ui.AnimatedBinding

  // 3. Create a REGULAR Binding for sliderColor (instant change, expects string)
  const sliderColorBinding = new ui.Binding<string>(_currentState ? props.sliderOnColor! : props.sliderOffColor!); // Use ui.Binding<string>

  // Helper function to update all related bindings and internal state
  const updateVisualsAndState = (newState: boolean, animate: boolean) => {
    _currentState = newState;
    selectBinding.set(_currentState); // Update the primary binding

    if (animate) {
      translateBinding.set(ui.Animation.timing(newState ? toggleEndPosition : 0, { duration: props.duration, easing: props.easing }));
      sliderColorBinding.set(newState ? props.sliderOnColor! : props.sliderOffColor!); // Still instant for color
    } else {
      translateBinding.set(newState ? toggleEndPosition : 0);
      sliderColorBinding.set(newState ? props.sliderOnColor! : props.sliderOffColor!);
    }
  };

  // Define the generic onClick handler for the UI element
  const handleToggleClick = (id: number) => {
    updateVisualsAndState(!_currentState, true); // Flip state and animate
    //console.log(Toggle ID: ${id}. State changed to: ${_currentState});
	if (props.onClick != undefined) {
		props.onClick(id, _currentState)
	}
  };

  // Expose a method for programmatic control from the parent
  const setState = (newState: boolean, animate: boolean = true) => {
    if (newState !== _currentState) { // Only update if state actually changes
      updateVisualsAndState(newState, animate);
    }
  };

  let _toggleNode : ui.UINode = cuiToggleNode({
    select: selectBinding,
    translate: translateBinding,
    sliderColor: sliderColorBinding,
    toggleSize: props.toggleSize!,
    toggleBGSize: props.toggleBGSize!,
    textLabel: props.textLabel,
    style: props.style,
    id: props.id,
    onClick: handleToggleClick
  })
  
  return {
    setState,
    getCurrentState: () => _currentState,
	getToggleNode: () => _toggleNode,
	getBinding: () => selectBinding
  };
}

export function cuiToggleNode(props: {
  select: ui.Binding<boolean>;
  translate: ui.AnimatedBinding;
  sliderColor: ui.Binding<string>;
  toggleSize: number;
  toggleBGSize: number;
  textLabel: ui.UINode;
  style?: ui.ViewStyle;
  id?: number;
  onClick: (id: number) => void;
}): ui.UINode {
  const bgColor = 'rgb(15,31,50)';
  const bgBorderColor = 'rgb(15,31,50)';
  const sliderBorderColor = 'rgb(15,31,50)';

  return ui.View({
    children: [
      ui.View({
        children: [
          ui.Pressable({
            onClick: () => {
              if (props.onClick) {
                props.onClick(props.id != undefined ? props.id : 0);
              }
            },
            children: [
              ui.View({ // Background Track
                children: [],
                style: {
                  width: props.toggleBGSize * 2,
                  height: props.toggleBGSize,
                  backgroundColor: bgColor,
                  borderRadius: props.toggleBGSize / 2,
                  borderColor: bgBorderColor,
                  borderWidth: 5,
                  gradientColorA: 'rgb(40, 69, 103)',
                  gradientColorB: 'rgb(20, 41, 67)',
                },
              }),
              ui.View({ // Movable Toggle Thumb
                children: [],
                style: {
                  position: 'absolute',
                  height: props.toggleSize,
                  width: props.toggleSize,
                  borderRadius: props.toggleSize / 2,
                  backgroundColor: props.sliderColor,
                  borderColor: sliderBorderColor,
                  borderWidth: 5,
                  transform: [{ translateX: props.translate }],
                },
              }),
            ],
            style: {
             justifyContent: 'center',
//borderWidth:1,
//borderColor: 'blue',	  
            },
          }),
        ],
        style: {
          width: props.toggleBGSize * 2,
          height: props.toggleSize,
          position: 'relative',
//borderWidth:1,
//borderColor: 'red',	  
        },
      }),
      props.textLabel,
    ],
    style: {
      alignItems: 'flex-start',//'center',
      marginBottom: props.toggleSize / 2,
      ...props.style,
      flexDirection: 'row',
//borderWidth:1,
//borderColor: 'white',	  
    },
  });
}