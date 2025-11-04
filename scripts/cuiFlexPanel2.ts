// Imports the core UI library for Horizon Worlds, providing access to UI components like View, Text, and their styles.
import * as ui from 'horizon/ui'; 

/**
 * Defines the structure for a complete custom UI theme.
 * This interface encapsulates all the styles needed for various UI elements,
 * making it easy to swap themes globally by simply passing a different theme object.
 */
export interface cuiThemeStyle {
  textStyle: ui.TextStyle; // General text style.
  textItemStyle: ui.TextStyle; // Style for text items, often used in lists or menus.
  textHeaderStyle: ui.TextStyle; // Style for header text.
  panelBGStyle: ui.ViewStyle; // Style for the outermost panel background.
  panelStyle: ui.ViewStyle; // Style for the main content panel.
  panelTextBoxStyle: ui.ViewStyle; // Style for text input or display boxes.
  panelHeaderStyle: ui.ViewStyle; // Style for the header's background.
  panelHeaderTextStyle: ui.TextStyle; // Style for the text within the header.
  panelBorderRadius: number; // A consistent border radius value for the theme.
}

// -----------------------------------------------------------------------------
// --- Default Base Styles -----------------------------------------------------
// These are the foundational style objects that are used to build the themes.
// They are kept separate so they can be easily reused and overridden.
// -----------------------------------------------------------------------------
export const defaultcuiBaseTextStyle: ui.TextStyle = {
  textShadowColor: 'black',      // Adds a shadow to the text for better readability.
  textShadowOffset: [1, -1],     // Offsets the shadow to the top-right.
  textShadowRadius: 8,           // Blurs the shadow.
  color: '#ffffff',              // Default text color is white.
  fontSize: 24,                  // Base font size.
  fontFamily: 'Roboto',          // Default font family.
};

export const defaultBasePanelBGStyle: ui.ViewStyle = {
  backgroundColor: '#2c4a6c',    // rgb( 44,  74, 108) - Mid-dark blue background for the outer container.
  padding: 16,                   // Internal spacing.
  borderRadius: 32,              // Rounded corners.
};

export const defaultBasePanelStyle: ui.ViewStyle = {
  backgroundColor: '#44aece',    // rgb( 68, 174, 206) - Aqua-blue background.
  borderColor: '#1b2c3b',        // rgb( 27,  44,  59) - Darker border color.
  borderWidth: 5,                // Border width.
  padding: 16,                   // Internal padding.
};

export const defaultBasePanelTextBoxStyle: ui.ViewStyle = {
  backgroundColor: '#284567',    // rgb( 40,  69, 103) - Dark blue background for text boxes.
  borderColor: '#142843',        // rgb( 20,  40,  67) - Darker border color.
  borderWidth: 5,                // Border width.
  padding: 16,                   // Internal padding.
};

export const defaultBasePanelHeaderStyle: ui.ViewStyle = {
  backgroundColor: '#142843',    // rgb( 20,  40,  67) - Dark blue background for the header.
  borderColor: '#03070c',        // rgb(  3,   7,  12) - Almost black border.
  borderWidth: 5,
  borderRadius: 24,
};

export const defaultBasePanelHeaderTextStyle: ui.TextStyle = {
  color: '#ffffff',              // White text.
  fontFamily: 'Bangers',         // Distinct header font.
  textAlign: 'center',           // Centers the text horizontally.
};

// -----------------------------------------------------------------------------
// --- Themed Style Objects ----------------------------------------------------
// These objects combine and override the base styles to create distinct themes.
// The spread operator (...) is used to inherit properties.
// -----------------------------------------------------------------------------
export const defaultcuiThemeStyle: cuiThemeStyle = {
  // Spreads all base styles and adds specific overrides.
  textStyle: defaultcuiBaseTextStyle,
  textItemStyle: {
    ...defaultcuiBaseTextStyle,
    paddingHorizontal: 16,
  },
  textHeaderStyle: {
    ...defaultcuiBaseTextStyle,
    fontSize: 28,
    marginBottom: 16,
  },
  panelBGStyle: defaultBasePanelBGStyle,
  panelStyle: defaultBasePanelStyle,
  panelTextBoxStyle: defaultBasePanelTextBoxStyle,
  panelHeaderStyle: defaultBasePanelHeaderStyle,
  panelHeaderTextStyle: defaultBasePanelHeaderTextStyle,
  panelBorderRadius: 32,
};

// Green theme that extends the default theme.
export const  greenPanelBGStyle: ui.ViewStyle = {
  ...defaultBasePanelBGStyle,
  backgroundColor: '#2c6c38', // rgb( 44, 108, 56) - Green
  //backgroundColor: '#9f5c46', // rgb( 159,  92, 70) - Mid Brown
};
export const  greenPanelStyle: ui.ViewStyle = {
  ...defaultBasePanelStyle,
  backgroundColor: '#85c82d',	// rgb( 133, 200, 45) - Lime Green
  borderColor: '#1c3c1c',       // rgb(  28,  60, 28)
};
export const  greenPanelTextBoxStyle: ui.ViewStyle = {
  ...defaultBasePanelTextBoxStyle,
  backgroundColor: '#184636',	// rgb( 24,  70,  54) Mid-Dk Green
  borderColor: '#000000',	    // rgb(  0,   0,   0)
};
export const  greenPanelHeaderStyle: ui.ViewStyle = {
  ...defaultBasePanelHeaderStyle,	
  backgroundColor: '#144323',	// rgb( 20,  67,  35) - Dark Green
  borderColor: '#000000',	    // rgb(  0,   0,   0)
};
export const cuiGreenThemeStyle: cuiThemeStyle = {
  ...defaultcuiThemeStyle,
  panelBGStyle: greenPanelBGStyle,
  panelStyle: greenPanelStyle,
  panelTextBoxStyle: greenPanelTextBoxStyle,
  panelHeaderStyle: greenPanelHeaderStyle,
};

// Yellow theme that extends the default theme.
export const  yellowPanelBGStyle: ui.ViewStyle = {
  ...defaultBasePanelBGStyle,
  backgroundColor: '#5586a6', 	// rgb( 85, 134, 166) - Mid Grey-Blue
};
export const  yellowPanelStyle: ui.ViewStyle = {
  ...defaultBasePanelStyle,
  backgroundColor: '#feb703',	// rgb( 254, 183,  3) - Yellow-Orange
  borderColor: '#1b2c3b',       // rgb(  27,  44, 59)
};
export const  yellowPanelTextBoxStyle: ui.ViewStyle = {
  ...defaultBasePanelTextBoxStyle,
  backgroundColor: '#2b3c51',	// rgb( 43, 60, 81) Mid-Dk Grey
  borderColor: '#000000',	    // rgb(  0,  0,  0)
};
export const  yellowPanelHeaderStyle: ui.ViewStyle = {
  ...defaultBasePanelHeaderStyle,	
  backgroundColor: '#2e3e3e',	// rgb( 46, 62, 62) - Dark Grey
  borderColor: '#000000',	    // rgb(  0,  0,  0)
};
export const cuiYellowThemeStyle: cuiThemeStyle = {
  ...defaultcuiThemeStyle,
  panelBGStyle: yellowPanelBGStyle,
  panelStyle: yellowPanelStyle,
  panelTextBoxStyle: yellowPanelTextBoxStyle,
  panelHeaderStyle: yellowPanelHeaderStyle,
};

// -----------------------------------------------------------------------------
// --- Panel Header Components -------------------------------------------------
// -----------------------------------------------------------------------------

// Defines the props for the custom panel header, using optional properties to
// allow for flexible usage.
export interface cuiCustomFlexPanelHeaderProps {
  title?: string | ui.Binding<string>;
  panelStyle?: ui.ViewStyle;
  headerStyle?: ui.ViewStyle;
  textStyle?: ui.TextStyle;
  themeStyle?: cuiThemeStyle;
  debug?: boolean;
}

/**
 * @deprecated Use cuiCustomFlexPanelHeader.
 * This is a wrapper function for backward compatibility. It takes a flat list of
 * old-style parameters and maps them to the new, more organized `cuiCustomFlexPanelHeaderProps`
 * object before calling the modern function. This is a good practice for
 * maintaining a clean API while supporting older code.
 */
export function cuiFlexPanelHeader({
  title = '',
  panelWidth = 400,
  panelHeight = 128,
  headerHeight = 80,
  headerLeft = 0,
  headerTop = 8,
  textSize = 60,
  spacing = 8,
  textLeft = 0,
  textTop = 0,
  themeStyle = defaultcuiThemeStyle,
  debug = false
}: {
  title?: string | ui.Binding<string>;
  panelWidth?: number;
  panelHeight?: number;
  headerHeight?: number;
  headerLeft?: number;
  headerTop?: number;
  textSize?: number;
  spacing?: number;
  textLeft?: number;
  textTop?: number;
  themeStyle?: cuiThemeStyle;
  debug?: boolean;
}): ui.UINode {
  const newProps: cuiCustomFlexPanelHeaderProps = {
    title: title,
    themeStyle: themeStyle,
    debug: debug,
    panelStyle: {
      width: panelWidth,
      height: panelHeight,
    },
    headerStyle: {
      height: headerHeight,
      left: headerLeft,
      top: headerTop,
    },
    textStyle: {
      fontSize: textSize,
      letterSpacing: spacing,
      left: textLeft,
      top: textTop,
    },
  };
  return cuiCustomFlexPanelHeader(newProps);
}

/**
 * Creates a reusable panel header component with flexible styling and layout.
 * It's designed to be a self-contained UI element.
 * @param props - An object containing all the styling and content properties.
 * @returns A UINode representing the complete panel header.
 */
export function cuiCustomFlexPanelHeader({
  title = '',
  panelStyle = {},
  headerStyle = {},
  textStyle = {},
  themeStyle = defaultcuiThemeStyle,
  debug = false
}: cuiCustomFlexPanelHeaderProps): ui.UINode {
  // Manually extract individual values with fallbacks to defaults. This ensures
  // that a component always has a valid size even if no styles are provided.
  const panelWidth = panelStyle.width ?? 400;
  const panelHeight = panelStyle.height ?? 128;
  const headerHeight = headerStyle.height ?? 80;
  const headerTop = headerStyle.top ?? 8;
  const fontSize = textStyle.fontSize ?? 60;
  const letterSpacing = textStyle.letterSpacing ?? 8;

  // Use object destructuring to safely separate layout properties from other styles.
  // This prevents layout properties (like `top`, `height`) from being
  // accidentally applied to a style that doesn't need them.
  const { top, ...restOfHeaderStyle } = headerStyle;

  // The main container View for the panel.
  return ui.View({
    style: {
      width: panelWidth,
      height: panelHeight,
      // Apply the explicit dimensions and position.
      ...panelStyle,
      position: 'relative', // Relative positioning is key for its children to use 'absolute' positioning.
      // Conditional debugging styles.
      ...(debug ? { borderColor: 'white', borderWidth: 1 } : {}),
    },
    children: [
      // This View is the container for the header's background and text.
      ui.View({
        style: {
          position: 'absolute', // Positions this view relative to its parent (`ui.View` above).
          // Apply safe header styles that don't conflict with layout.
          ...restOfHeaderStyle,
          width: panelWidth,
          height: headerHeight,
          top: headerTop,
          ...(debug ? { borderColor: 'red', borderWidth: 1 } : {}),
        },
        children: [
          // The View for the header's background. It matches the parent's layout.
          ui.View({
            children: [],
            style: {
              // Apply theme styles first, then any additional user styles.
              ...themeStyle?.panelHeaderStyle,
              ...restOfHeaderStyle,
              position: 'absolute',
              width: panelWidth,
              height: headerHeight,
              ...(debug ? { borderColor: 'blue', borderWidth: 1 } : {}),
            },
          }),
          // The Text element for the title.
          ui.Text({
            text: title,
            style: {
              // Apply theme text styles, then user overrides.
              ...themeStyle?.panelHeaderTextStyle,
              ...textStyle,
              fontSize: fontSize,
              letterSpacing: letterSpacing,
            },
          }),
        ],
      }),
    ],
  });
}

// -----------------------------------------------------------------------------
// --- Flexible Panel Layout System --------------------------------------------
// -----------------------------------------------------------------------------

/**
 * Defines the structure for configuring a custom flexible panel.
 * This interface allows for building a hierarchical layout of panels.
 */
export interface cuiCustomFlexPanelConfig {
  /**
   * Specifies the layout direction for the panel's children.
   * 'row' arranges children horizontally.
   * 'column' arranges children vertically.
   */
  type: 'row' | 'column';

  /**
   * Optional index to reference a specific UINode from the 'childPanels' array.
   * This is used when the current panel configuration represents a single UI component
   * rather than a container for other configurations.
   */
  nodeIdx?: number;

  /**
   * Optional array of nested panel configurations.
   * This allows for building complex layouts by nesting 'row' and 'column' panels.
   */
  children?: cuiCustomFlexPanelConfig[];
}

/**
 * Recursively sets up and renders custom panels based on the provided configuration.
 * This function processes the hierarchical 'config' and maps 'nodeIdx' to actual UINodes
 * from the 'childPanels' array.
 *
 * @param config The configuration object defining the structure and layout of the current panel.
 * @param childPanels An array of UINode components that can be referenced by 'nodeIdx'.
 * @returns A UINode representing the structured panel, either a row, column, or a specific child panel.
 * @throws Error if the configuration is invalid (e.g., unknown content or grid type).
 */
export function cuiSetupCustomFlexPanel(config: cuiCustomFlexPanelConfig, childPanels: ui.UINode[], debug = false): ui.UINode {
  // Recursively process any child configurations.
  // If 'config.children' is undefined or null, it defaults to an empty array to prevent errors.
  const childrenNodes = (config.children || []).map((child, index) =>
    // For each child configuration, call cuiSetupCustomFlexPanel again to build its structure.
    cuiSetupCustomFlexPanel(child, childPanels)
  );

  let contentToRender: ui.UINode | ui.UINode[];

  // Determine what content should be rendered for the current panel.
  if (childrenNodes.length > 0) {
    // If there are child panel configurations, render them as children.
    contentToRender = childrenNodes;
  } else if (config.nodeIdx != undefined && config.nodeIdx >= 0 && config.nodeIdx < childPanels.length) {
    // If no child configurations but a valid 'nodeIdx' is provided,
    // fetch the corresponding UINode from the 'childPanels' array.
    contentToRender = childPanels[config.nodeIdx];
  } else {
    // If neither child configurations nor a valid 'nodeIdx' is found, it's an error.
    throw new Error(`Unknown content! idx: ${config.nodeIdx} type: ${config.type}`);
  }

  // Create a View (container) based on the specified layout type ('row' or 'column').
  if (config.type === 'row') {
    return ui.View({
      style: {
        flexDirection: 'row', // Arranges children horizontally
        ...(debug ? { // <-- The conditional spread operator
          // for debugging
          borderColor: 'white',
          borderWidth: 1,
        } : {}),
      },
      children: contentToRender, // Assigns the determined content (either single node or array of nodes)
    });
  } else if (config.type === 'column') {
    return ui.View({
      style: {
        flexDirection: 'column', // Arranges children vertically
        ...(debug ? { // <-- The conditional spread operator
          // for debugging
          borderColor: 'white',
          borderWidth: 1,
        } : {}),
      },
      children: contentToRender,
    });
  } else {
    // If the 'type' is neither 'row' nor 'column', it's an invalid configuration.
    throw new Error(`Unknown grid type: ${config.type}`);
  }
}

/**
 * Creates the outer container for a custom panel, providing a consistent style.
 * This function wraps the content generated by CUILibSetupCustomPanel within a styled View.
 *
 * @param config The configuration object defining the structure and layout of the panel content.
 * @param childPanels An array of UINode components that can be referenced by 'nodeIdx'.
 * @returns A UINode representing the styled outer panel containing the custom layout.
 */
export function cuiCustomFlexPanel(config: cuiCustomFlexPanelConfig, childPanels: ui.UINode[], themeStyle: cuiThemeStyle, overrideStyle: ui.ViewStyle = {}, debug = false): ui.UINode {
  return ui.View({
    style: {
      ...themeStyle.panelBGStyle,
      flexGrow: 1,
      ...overrideStyle,
      ...(debug ? { // <-- The conditional spread operator
        // for debugging
        borderColor: 'white',
        borderWidth: 1,
      } : {}),
    },
    children: [
      // The single child of this outer container is the entire custom layout
      // generated by the recursive cuiSetupCustomFlexPanel function.
      cuiSetupCustomFlexPanel(config, childPanels, debug)
    ],
  });
}

// -----------------------------------------------------------------------------
// --- Utility Functions for Border Radius -------------------------------------
// -----------------------------------------------------------------------------
/**
 * Creates a ViewStyle object with selectively applied border radius.
 * This is useful for creating panels with rounded corners on specific sides.
 * @param props - An object containing the base style, radius, and flags for each corner.
 * @returns A new ViewStyle object with the specified border radii applied.
 */
export function cuiGetCustomPanelStyle(props: {
  style: ui.ViewStyle,
  radius: number,
  topLeft?: boolean,
  topRight?: boolean,
  bottomLeft?: boolean,
  bottomRight?: boolean
}): ui.ViewStyle {
  let panelStyle: ui.ViewStyle = {
    ...props.style,
    // Reset all corners to 0 by default to ensure only specified corners are rounded
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
  };

  // Apply the radius to each corner based on the boolean flags.
  if (props.topLeft) {
    panelStyle.borderTopLeftRadius = props.radius;
  }
  if (props.topRight) {
    panelStyle.borderTopRightRadius = props.radius;
  }
  if (props.bottomLeft) {
    panelStyle.borderBottomLeftRadius = props.radius;
  }
  if (props.bottomRight) {
    panelStyle.borderBottomRightRadius = props.radius;
  }

  return panelStyle;
}

/**
 * @deprecated Use cuiGetCustomPanelStyle.
 * Wrapper for the older API, redirects to the new function.
 */
export function cuiGetPanelStyle(props: {
  themeStyle: cuiThemeStyle,
  topLeft?: boolean,
  topRight?: boolean,
  bottomLeft?: boolean,
  bottomRight?: boolean
}): ui.ViewStyle {
  return cuiGetCustomPanelStyle({
    style: props.themeStyle.panelStyle, radius: props.themeStyle.panelBorderRadius,
    topLeft: props.topLeft, topRight: props.topRight, bottomLeft: props.bottomLeft, bottomRight: props.bottomRight
  })
}

/**
 * @deprecated Use cuiGetCustomPanelStyle.
 * Wrapper for the older API, redirects to the new function.
 */
export function cuiGetPanelTextBoxStyle(props: {
  themeStyle: cuiThemeStyle,
  topLeft?: boolean,
  topRight?: boolean,
  bottomLeft?: boolean,
  bottomRight?: boolean
}): ui.ViewStyle {
  return cuiGetCustomPanelStyle({
    style: props.themeStyle.panelTextBoxStyle, radius: props.themeStyle.panelBorderRadius,
    topLeft: props.topLeft, topRight: props.topRight, bottomLeft: props.bottomLeft, bottomRight: props.bottomRight
  })
}
