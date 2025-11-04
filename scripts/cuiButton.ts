// Imports core functionalities from the Horizon engine.
import * as hz from 'horizon/core';
// Imports Horizon UI functionalities, including base UI components and styles.
import * as ui from 'horizon/ui';

import {
    CUILibRect,
    CUILibImage,
} from 'CUILib';

/////////////////////////////
// Button with texture

/**
 * Defines the structure for holding different image sources corresponding to the
 * various states a button can be in (regular, disabled, hovered, pressed).
 */
export type cuiButtonImageSource = {
    // The image to display when the button is in its normal (uninteracted) state.
    buttonImage: ui.ImageSource;
    // The image to display when the button is disabled and cannot be interacted with.
    buttonDisabledImage: ui.ImageSource;
    // The image to display when the user's pointer is hovering over the button.
    buttonHoveredImage: ui.ImageSource;
    // The image to display when the button is actively being pressed (clicked).
    buttonPressedImage: ui.ImageSource;
};

/**
 * Creates and returns a cuiButtonImageSource object by loading images from provided Asset references.
 * This helper function facilitates the conversion of core Asset objects into renderable ImageSource objects.
 *
 * @param buttonAsset The Asset for the regular (default) button image.
 * @param buttonDisabledAsset The Asset for the disabled button image.
 * @param buttonHoveredAsset The Asset for the hovered button image.
 * @param buttonPressedAsset The Asset for the pressed button image.
 * @returns A cuiButtonImageSource object containing ImageSource references for each button state.
 */
export function cuiButtonSetImageSource(
    // The Asset object for the default button image.
    buttonAsset: hz.Asset,
    // The Asset object for the disabled button image.
    buttonDisabledAsset: hz.Asset,
    // The Asset object for the hovered button image.
    buttonHoveredAsset: hz.Asset,
    // The Asset object for the pressed button image.
    buttonPressedAsset: hz.Asset
) : cuiButtonImageSource {
    // Convert each Asset into an ImageSource using ImageSource.fromTextureAsset.
    const buttonImage: ui.ImageSource = ui.ImageSource.fromTextureAsset(buttonAsset);
    const buttonDisabledImage: ui.ImageSource = ui.ImageSource.fromTextureAsset(buttonDisabledAsset);
    const buttonHoveredImage: ui.ImageSource = ui.ImageSource.fromTextureAsset(buttonHoveredAsset);
    const buttonPressedImage: ui.ImageSource = ui.ImageSource.fromTextureAsset(buttonPressedAsset);

    // Create the CUILibButtonImageSource object using shorthand property names.
    const buttonImageSource: cuiButtonImageSource = { buttonImage, buttonDisabledImage, buttonHoveredImage, buttonPressedImage };
    return buttonImageSource;
}

// return textured button using absolute position style
// rect - button rect
// buttonImageSource - button image source structure
// onClick: [optional] callback after button is released
// onPress: [optional] callback when button is pressed
// onRelease: [optional] callback when button is release
// disabled - [optional] button flag
export function cuiButtonImage( props: {
    rect: CUILibRect,
    buttonImageSource: cuiButtonImageSource,
    onClick?: () => void,
    onPress?: (player: hz.Player) => void,
    onRelease?: (player: hz.Player) => void,
    disabled?: boolean,
}): ui.UINode {
    let hovered = false;
    const buttonSource = new ui.Binding<ui.ImageSource>('');

    if (props.disabled) {
        // If the button is disabled, render the disabled image immediately.
        return CUILibImage(props.rect, props.buttonImageSource.buttonDisabledImage)
    }
    else {
        // Initialize the button's visual state to "normal".
        buttonSource.set(props.buttonImageSource.buttonImage)
        return ui.Pressable({
            onClick: () => {
                // If an onClick handler is provided, invoke it.
                if (props.onClick != undefined) {
                    props.onClick();
                }
            },
            onEnter: (player: hz.Player) => {
                // When the pointer enters the button area, switch to the hovered image.
                buttonSource.set(props.buttonImageSource.buttonHoveredImage)
                hovered = true; // Track the hovered state.
            },
            onExit: (player: hz.Player) => {
                // When the pointer exits the button area, revert to the normal image.
                buttonSource.set(props.buttonImageSource.buttonImage)
                hovered = false; // Reset hovered state.
            },
            onPress: (player: hz.Player) => {
                // When the button is pressed, display the pressed image.
                buttonSource.set(props.buttonImageSource.buttonPressedImage)
                // If an onPress handler is provided, invoke it with the player.
                if (props.onPress != undefined) {
                    props.onPress(player);
                }
            },
            onRelease: (player: hz.Player) => {
                // When the button is released, display either the hovered or normal image
                // based on the current hovered state.
                buttonSource.set(hovered ? props.buttonImageSource.buttonHoveredImage : props.buttonImageSource.buttonImage);
                // If an onRelease handler is provided, invoke it with the player.
                if (props.onRelease != undefined) {
                    props.onRelease(player);
                }
            },
            children:
                // Render the image component within the Pressable area.
                ui.Image({
                    // The image source (normal, hovered, pressed) is dynamically controlled by the 'buttonSource' binding.
                    source: buttonSource,
                    style: {
                        // Set the image height from the provided rectangle dimensions.
                        height: props.rect.height,
                        // Set the image width from the provided rectangle dimensions.
                        width: props.rect.width,
                    }
                }),
            style: {
                // Position the button absolutely within its parent container.
                position: 'absolute',
                // Set the left offset of the button based on the provided rectangle.
                left: props.rect.left,
                // Set the top offset of the button based on the provided rectangle.
                top: props.rect.top,
            },
        });
    }
}


/////////////////////////////
// Currently supported default button colors
// Defines the allowed string literals for predefined button color schemes.
export type cuiButtonColors = 'pink' | 'red' | 'orange' | 'yellow' | 'green' | 'blue' | 'cyan' | 'purple' | 'gray' | 'custom';

// Defines the structure for a color type, including start, end, and border colors.
// This structure is typically used for gradients (startColor, endColor) and borders.
export type cuiColorType = {
    startColor: string; // The starting color for a gradient or a solid color.
    endColor: string; // The ending color for a gradient.
    borderColor: string; // The color of the button's border.
};

// Defines the complete color scheme for a button across its different states.
export type cuiButtonColorType = {
    regular: cuiColorType; // Color definition for the default (uninteracted) state.
    pressed: cuiColorType; // Color definition for when the button is actively being pressed.
    hovered: cuiColorType; // Color definition for when the pointer is hovering over the button.
};

// A constant object mapping each predefined color name to its detailed color scheme.
export const cuiColors: {[key in cuiButtonColors]: cuiButtonColorType} = {
    pink: {
        regular: {
            startColor: '#f734c4',//'rgb(247,52,196)',
            endColor: '#930884', //'rgb(147,8,132)',
            borderColor: '#000000',
        },
        pressed: {
            startColor: '#fe70d8', //'rgb(254, 112, 216)',
            endColor: '#f734c4', //'rgb(247, 52, 196)',
            borderColor: '#ffffff',
        },
        hovered: {
            startColor: '#f734c4',//'rgb(247,52,196)',
            endColor: '#930884', //'rgb(147,8,132)',
            borderColor: '#ffffff',
        },
    },
    red: {
        regular: {
            startColor: '#e85c4a', //'rgb(232, 92, 74)',
            endColor: '#b60606', //'rgb(182, 6, 6)',
            borderColor: '#000000',
        },
        pressed: {
            startColor: '#fe7c6c', //'rgb(254, 124, 108)',
            endColor: '#fb1f1f', //'rgb(251, 31, 31)',
            borderColor: '#ffffff',
        },
        hovered: {
            startColor: '#e85c4a', //'rgb(232, 92, 74)',
            endColor: '#b60606', //'rgb(182, 6, 6)',
            borderColor: '#ffffff',
        },
    },
    orange: {
        regular: {
            startColor: '#f1a116', //'rgb(241, 161, 22)',
            endColor: '#ea6d0c', //'rgb(234, 109, 12)',
            borderColor: '#000000',
        },
        pressed: {
            startColor: '#ffc661', //'rgb(255, 198, 97)',
            endColor: '#ed9500', //'rgb(237, 149, 0)',
            borderColor: '#ffffff',
        },
        hovered: {
            startColor: '#f1a116', //'rgb(241, 161, 22)',
            endColor: '#ea6d0c', //'rgb(234, 109, 12)',
            borderColor: '#ffffff',
        },
    },
    yellow: {
        regular: {
            startColor: '#feee36', //'rgb(254, 238, 54)',
            endColor: '#ebc012', //'rgb(235, 192, 18)',
            borderColor: '#000000',
        },
        pressed: {
            startColor: '#fef3b1', //'rgb(254, 243, 177)',
            endColor: '#fce023', //'rgb(252, 224, 35)',
            borderColor: '#ffffff',
        },
        hovered: {
            startColor: '#feee36', //'rgb(254, 238, 54)',
            endColor: '#ebc012', //'rgb(235, 192, 18)',
            borderColor: '#ffffff',
        },
    },
    green: {
        regular: {
            startColor: '#44d956', //'rgb(68, 217, 86)',
            endColor: '#068908', //'rgb(6, 137, 8)',
            borderColor: '#000000',
        },
        pressed: {
            startColor: '#99faa3', //'rgb(153, 250, 163)',
            endColor: '#31de1e', //'rgb(49, 222, 30)',
            borderColor: '#ffffff',
        },
        hovered: {
            startColor: '#44d956', //'rgb(68, 217, 86)',
            endColor: '#068908', //'rgb(6, 137, 8)',
            borderColor: '#ffffff',
        },
    },
    blue: {
        regular: {
            startColor: '#3778ea', //'rgb(55, 120, 234)',
            endColor: '#1537b7', //'rgb(21, 55, 183)',
            borderColor: '#000000',
        },
        pressed: {
            startColor: '#699eff', //'rgb(105, 158, 255)',
            endColor: '#2071ff', //'rgb(32, 113, 255)',
            borderColor: '#ffffff',
        },
        hovered: {
            startColor: '#3778ea', //'rgb(55, 120, 234)',
            endColor: '#1537b7', //'rgb(21, 55, 183)',
            borderColor: '#ffffff',
        },
    },
    cyan: {
        regular: {
            startColor: '#07bdef', //'rgb(7, 189, 239)',
            endColor: '#0181b0', //'rgb(1, 129, 176)',
            borderColor: '#000000',
        },
        pressed: {
            startColor: '#75e8ff', //'rgb(117, 232, 255)',
            endColor: '#0ec7f0', //'rgb(14, 199, 240)',
            borderColor: '#ffffff',
        },
        hovered: {
            startColor: '#07bdef', //'rgb(7, 189, 239)',
            endColor: '#0181b0', //'rgb(1, 129, 176)',
            borderColor: '#ffffff',
        },
    },
    purple: {
        regular: {
            startColor: '#8417e8', //'rgb(132, 23, 232)',
            endColor: '#490686', //'rgb(73, 6, 134)',
            borderColor: '#000000',
        },
        pressed: {
            startColor: '#b260fe', //'rgb(178, 96, 254)',
            endColor: '#8518e9', //'rgb(133, 24, 233)',
            borderColor: '#ffffff',
        },
        hovered: {
            startColor: '#8417e8', //'rgb(132, 23, 232)',
            endColor: '#490686', //'rgb(73, 6, 134)',
            borderColor: '#ffffff',
        },
    },
    gray: {
        regular: {
            startColor: '#777198', //'rgb(119, 113, 152)',
            endColor: '#423f55', //'rgb(66, 63, 85)',
            borderColor: '#000000',
        },
        pressed: {
            startColor: '#aea5d1', //'rgb(174, 165, 209)',
            endColor: '#777199', //'rgb(119, 113, 153)',
            borderColor: '#ffffff',
        },
        hovered: {
            startColor: '#777198', //'rgb(119, 113, 152)',
            endColor: '#423f55', //'rgb(66, 63, 85)',
            borderColor: '#ffffff',
        },
    },
    custom: {
        regular: {
            startColor: '#000000',
            endColor: '#000000',
            borderColor: '#000000',
        },
        pressed: {
            startColor: '#000000',
            endColor: '#000000',
            borderColor: '#ffffff',
        },
        hovered: {
            startColor: '#000000',
            endColor: '#000000',
            borderColor: '#ffffff',
        },
    },
};

/**
 * Returns a button view using a predefined style and color theme.
 * The default styles and colors can be overridden using the provided props.
 *
 * @param props The properties to configure the button.
 * @param props.label The text to display on the button.
 * @param props.color The predefined color theme to use (e.g., 'pink', 'red', 'custom').
 * @param props.onClick An optional callback function for a single click event.
 * @param props.onPress An optional callback for when the button is initially pressed.
 * @param props.onRelease An optional callback for when the button is released.
 * @param props.disabled If true, the button is non-interactive.
 * @param props.style Optional custom styles to apply to the button container.
 * @param props.textStyle Optional custom styles for the button's text label.
 *
 * @note If 'color' is set to 'custom', all customColor properties should be provided for a complete color scheme.
 * The component will fall back to the default black background and white border defined in the 'custom' theme 
 * for any missing hovered or pressed color properties.
 */
export function cuiButton( props: {
    label: string | ui.Binding<string>,
    color: cuiButtonColors,
    onClick?: () => void,
    onPress?: (player: hz.Player) => void,
    onRelease?: (player: hz.Player) => void,
    disabled?: boolean,
    style?: ui.ViewStyle,
    textStyle?: ui.TextStyle,
    // Custom color overrides for the 'regular' (default) state
    customColorBorder?: hz.Color,
    customColorStart?: hz.Color,
    customColorEnd?: hz.Color,
    // Custom color overrides for the 'pressed' state
    customColorBorderPressed?: hz.Color,
    customColorStartPressed?: hz.Color,
    customColorEndPressed?: hz.Color,
    // Custom color overrides for the 'hovered' state
    customColorBorderHovered?: hz.Color,
    customColorStartHovered?: hz.Color,
    customColorEndHovered?: hz.Color,
    // Custom colors for the 'disabled' state
    customColorDisabled?: hz.Color,
    customColorTextDisabled?: hz.Color,
}): ui.UINode {

    // Define the default visual styles for the button's container.
    const defaultButtonStyle: ui.ViewStyle = {
        height: 48,
        borderRadius: 24,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2,
        marginBottom: 16,
    };

    // Define the default visual styles for the button's text label.
    const defaultButtonTextStyle: ui.TextStyle = {
        fontSize: 24,
        textAlign: 'center',
        paddingTop: 4,
    };

    if (props.disabled) {
        // If the button is disabled, render a non-interactive view with custom disabled colors.
        // Determine the disabled background color.
        let disabledColor: hz.Color = hz.Color.fromHex('#606060') // Default disabled background color (dark gray).
        if (props.customColorDisabled != undefined) {
            disabledColor = props.customColorDisabled // Use custom disabled background color if provided.
        }
        // Determine the disabled text color.
        let disabledTextColor: hz.Color = hz.Color.fromHex('#303030') // Default disabled text color (darker gray).
        if (props.customColorTextDisabled != undefined) {
            disabledTextColor = props.customColorTextDisabled // Use custom disabled text color if provided.
        }
        return ui.View({
            children: ui.Text({
                text: props.label,
                style: {
                    ...defaultButtonTextStyle, // Apply default text styles.
                    ...props.textStyle, // Merge with any custom text styles provided via props.
                    color: disabledTextColor, // Override text color with the determined disabled text color.
                },
            }),
            style: {
                ...defaultButtonStyle, // Apply default button container styles.
                ...props.style, // Merge with any custom view styles provided via props.
                backgroundColor: disabledColor, // Override background color with the determined disabled color.
            },
        })
    }
    else {
        // Step 1: Initialize colors based on the chosen theme.
        let borderColor: hz.Color = hz.Color.fromHex(cuiColors[props.color].regular.borderColor)
        let startColor: hz.Color = hz.Color.fromHex(cuiColors[props.color].regular.startColor)
        let endColor: hz.Color = hz.Color.fromHex(cuiColors[props.color].regular.endColor)
        
        let borderColorPressed: hz.Color = hz.Color.fromHex(cuiColors[props.color].pressed.borderColor)
        let startColorPressed: hz.Color = hz.Color.fromHex(cuiColors[props.color].pressed.startColor)
        let endColorPressed: hz.Color = hz.Color.fromHex(cuiColors[props.color].pressed.endColor)
        
        let borderColorHovered: hz.Color = hz.Color.fromHex(cuiColors[props.color].hovered.borderColor)
        let startColorHovered: hz.Color = hz.Color.fromHex(cuiColors[props.color].regular.startColor)
        let endColorHovered: hz.Color = hz.Color.fromHex(cuiColors[props.color].regular.endColor)

        // Step 2: Apply custom color overrides (these will always be applied if provided).
        // This allows a user to mix a theme with specific custom colors.
        if (props.customColorBorder != undefined) {
            borderColor = props.customColorBorder;
        }
        if (props.customColorStart != undefined) {
            startColor = props.customColorStart;
        }
        if (props.customColorEnd != undefined) {
            endColor = props.customColorEnd;
        }
        if (props.customColorBorderPressed != undefined) {
            borderColorPressed = props.customColorBorderPressed;
        }
        if (props.customColorStartPressed != undefined) {
            startColorPressed = props.customColorStartPressed;
        }
        if (props.customColorEndPressed != undefined) {
            endColorPressed = props.customColorEndPressed;
        }
        if (props.customColorBorderHovered != undefined) {
            borderColorHovered = props.customColorBorderHovered;
        }
        if (props.customColorStartHovered != undefined) {
            startColorHovered = props.customColorStartHovered;
        }
        if (props.customColorEndHovered != undefined) {
            endColorHovered = props.customColorEndHovered;
        }
        
        // Initialize UI Binding objects for dynamic style updates.
        const border = new ui.Binding<hz.Color>(borderColor);
        const background = new ui.Binding<hz.Color>(startColor);
        const gradientA = new ui.Binding<hz.Color>(startColor);
        const gradientB = new ui.Binding<hz.Color>(endColor);

        // Define the default style for the button's background, border, and gradient.
        const defaultButtonColorStyle: ui.ViewStyle = {
            backgroundColor: background,
            borderColor: border,
            gradientColorA: gradientA,
            gradientColorB: gradientB,
            gradientAngle: '0deg',
        };
        
        // Define the default style for the button's text label, including color and shadow.
        const defaultButtonTextColorStyle: ui.TextStyle = {
            color: '#ffffff',
            textShadowColor: border,
            textShadowOffset: [1, -1],
            textShadowRadius: 8,
        };

        // State bindings for tracking button interaction.
        const isPressed = new ui.Binding<boolean>(false);
        let isHovered : boolean = false;
        return ui.Pressable({
            children: ui.Text({
                text: props.label,
                style: {
                    ...defaultButtonTextStyle,
                    ...defaultButtonTextColorStyle,
                    ...props.textStyle,
                },
            }),
            onClick: () => {
                if (props.onClick != undefined) {
                    props.onClick();
                }
            },
            onEnter: (player: hz.Player) => {
                isHovered = true;
                border.set(borderColorHovered);
                background.set(startColorHovered);
                gradientA.set(startColorHovered);
                gradientB.set(endColorHovered);
            },
            onExit: (player: hz.Player) => {
                isHovered = false;
                border.set(borderColor);
                background.set(startColor);
                gradientA.set(startColor);
                gradientB.set(endColor);
            },
            onPress: (player: hz.Player) => {
                border.set(borderColorPressed);
                background.set(startColorPressed);
                gradientA.set(startColorPressed);
                gradientB.set(endColorPressed);
                isPressed.set(true);
                if (props.onPress != undefined) {
                    props.onPress(player);
                }
            },
            onRelease: (player: hz.Player) => {
                if (isHovered) {
                    border.set(borderColorHovered);
                    background.set(startColorHovered);
                    gradientA.set(startColorHovered);
                    gradientB.set(endColorHovered);
                }
                else {
                    border.set(borderColor);
                    background.set(startColor);
                    gradientA.set(startColor);
                    gradientB.set(endColor);
                }
                isPressed.set(false);
                if (props.onRelease != undefined) {
                    props.onRelease(player);
                }
            },
            style: {
                ...defaultButtonStyle,
                ...defaultButtonColorStyle,
                ...props.style,
                transform: [{
                    scale: isPressed.derive((pressed) => pressed ? 0.95 : 1),
                },
                ],
            },
        });
    }
}