import * as hz from 'horizon/core'; // Imports core functionalities from the Horizon engine.
import * as ui from 'horizon/ui';   // Imports Horizon UI functionalities, including base UI components and styles.

import {
  cuiThemeStyle,
} from 'cuiFlexPanel'

/**
 * @description Defines the data structure for a list item that acts as a title.
 * It is a discriminated union with type: "title".
 * The hide property determines if the title should be rendered or not.
 */
export type cuiTitleData = {
  type: "title";
  hide?: false;
  text: string;
  itemHeight: number;
} | {
  type: "title";
  hide: true;
  text?: string;
  itemHeight?: number;
};

/**
 * @description Defines the data structure for a display-type list item,
 * which includes a title, description, and an image.
 */
export interface cuiDisplayData {
    type: "display";
    title: string;
    description: string;
    image: string;
    itemHeight?: number;
}

/**
 * @description Defines the data structure for an icon-type list item,
 * typically used for displaying a total count on top of an image.
 */
export interface cuiIconData {
    image: string;
    total: number;
	itemHeight?: number;
}

/**
 * @description Defines the data structure for a simple list item with only text.
 */
export interface cuiListData {
	text: string;
	itemHeight?: number;
}

/**
 * @description The main union type for all possible list item data.
 * This pattern allows for a single function to handle different item types
 * based on the value of the type property (a "discriminated union").
 * It includes specific interfaces and a generic type for dynamic data.
 */
export type cuiItemData = cuiTitleData | cuiDisplayData | {
    type: "string" | "number" | "bar" | "image";
    [key: string]: string | number | boolean | undefined | ("string" | "number" | "bar" | "image" );
    itemHeight?: number;
    hideLabel?: boolean;
};

/**
 * @description Defines a set of default properties that can be applied to a list.
 */
export interface cuiDefaultProps {
    itemHeight?: number;
    hideLabel?: boolean;
}

/**
 * @description Defines the root data structure for the entire list,
 * including a unique ID and an array of list items.
 */
export interface cuiRootData extends cuiDefaultProps {
    id: number | string;
    items: cuiItemData[];
}

/**
 * @description Renders a simple text-based list item.
 */
export function cuiRenderListItem(
	themeStyle: cuiThemeStyle, 
	item: cuiListData, 
	listWidth?: number
	): ui.UINode {
    const validatedListWidth = listWidth ?? 400;
    const itemHeight = item.itemHeight ?? 60;

	return ui.View({
		children: [
			ui.Text({
				text: item.text,
				style: { 
					...themeStyle.textStyle,
					fontSize: itemHeight,
					margin: itemHeight/8,
				}
			})
		],
		style: {
			width: validatedListWidth,
			height: itemHeight+itemHeight/2,
		}
	});
}

/**
 * @description Renders an icon with a total count overlay.
 */
export function cuiRenderIconItem(themeStyle: cuiThemeStyle, item: cuiIconData, itemHeight?: number): ui.UINode {
    const validatedItemHeight = item.itemHeight ?? itemHeight ?? 60;
    const imageSize = validatedItemHeight - 8;
	
	return ui.View({
		children: [
			ui.Image({
				source: ui.ImageSource.fromTextureAsset(new hz.Asset(BigInt(item.image))),
				style: {
					width: imageSize,
					height: imageSize,
				}
			}),
		// The number rendered on top of the image
		ui.View({
			children: [
				ui.Text({
					text: `${item.total}`,
					style: {
						color: 'white',
						fontWeight: 'bold',
						fontSize: 20,
					}
				})
			],
			style: {
				position: 'absolute',
				bottom: 0,
				right: 0,
				padding: 2,
			}
		})
		],
		style: {
			position: 'relative',
			backgroundColor: '#44aece',
			padding: 8,
			borderWidth: 1,
			borderColor: 'white',
		}
	})
}

/**
 * @description Renders a single UI item based on its data type.
 * Uses type guards (item.type === '...') to render the correct UI component.
 */
export function cuiRenderItem(
	themeStyle: cuiThemeStyle, 
	item: cuiItemData, 
	listWidth?: number,	// optional
	barWidth?: number,	// optional
	barHeight?: number	// optional
	): ui.UINode {
    
	// Provide default values for optional parameters if they are not passed
	const validatedListWidth = listWidth ?? 400; // fallback
	const validatedBarWidth = barWidth ?? 200; // fallback
	const validatedBarHeight = barHeight ?? 20; // fallback
	// Use the itemHeight property from the item data, with a fallback of 60.
    const itemHeight = item.itemHeight ?? 60;
	const itemTextStyle: ui.TextStyle = {
        fontSize: 36,
        color: 'white',
        fontWeight: 'bold',
    };

	// --- Type-specific rendering ---
	// Title item
    if (item.type === 'title') {
		if (item.hide) {
			// Return an empty view to not render the title if hidden
			return ui.View({ style: { height: 0, width: 0 } });
		}
		return ui.View({
			children: [
				ui.Text({
					text: item.text,
					style: { ...itemTextStyle, }
				})
			],
			style: {
				flexDirection: 'row',
				justifyContent: 'center',
				alignItems: 'center',
				width: validatedListWidth,
				height: itemHeight,
			}
		});
    }

	// Display item
	if (item.type === 'display') {
		const imageSize = itemHeight - 8;
		return ui.View({
			children: [
				// Title text
				ui.Text({
					text: item.title,
					style: { ...itemTextStyle, marginBottom: 8, }
				}),
				// Image from a Horizon Asset
				ui.Image({
					source: ui.ImageSource.fromTextureAsset(new hz.Asset(BigInt(item.image))),
					style: {
						width: imageSize,
						height: imageSize,
					}
				}),
				// Description text
				ui.Text({
					text: item.description,
					style: {
						...itemTextStyle,
						fontSize: 24,
					}
				}),
			],
			style: {
				...themeStyle.panelStyle,
				flexDirection: 'column',
				justifyContent: 'center',
				alignItems: 'center',
				width: validatedListWidth,
				padding: 16,
				borderWidth: 2,
				borderColor: 'black',
				borderRadius: 8,
			}
		});
	}

	// --- Dynamic item rendering (string, number, bar, image) ---
	// The as assertion is safe here because all previous if blocks
	// have narrowed the type away from the static interfaces.
	const dynamicItem = item as Exclude<cuiItemData, cuiTitleData | cuiDisplayData>;
	// Check if the label should be hidden.
	const hideLabel = ('hideLabel' in item) && (item.hideLabel === true);
	const justify = hideLabel ? 'center' : 'space-between';
	const itemChildren = [];
	// Filter for the dynamic key-value pair, excluding type properties.
	const dynamicKeys = Object.keys(dynamicItem).filter(key => key !== 'type' && key !== 'itemHeight' && key !== 'hideLabel');
	
	if (dynamicKeys.length > 0) {
		const labelKey = dynamicKeys[0];
		const value = item[labelKey];
		if (!hideLabel) {
			itemChildren.push(
				ui.Text({
					text: labelKey,
					style: {
						...itemTextStyle,
					}
				})
			);
		}
			
		switch (item.type) {
			case "string":
			case "number":
				if (typeof value === 'string' || typeof value === 'number') {
					itemChildren.push(ui.Text({
						text: `${value}`,
						style: { ...itemTextStyle, }
					}));
				}
				break;
			case "bar":
				if (typeof value === 'number') {
					itemChildren.push(ui.View({
						style: {
							position: 'relative',
							width: validatedBarWidth + 4,
							height: validatedBarHeight + 4,
							backgroundColor: 'lightgray',
							borderWidth: 2,
							borderColor: 'black',
							borderRadius: 8,
							// These styles apply to both the bar and the text
							justifyContent: 'center',
							alignItems: 'center',
						},
						children: [
							// The bar itself
							ui.View({
								style: {
									position: 'absolute',
									top: 0,
									left: 0,
									backgroundColor: 'yellow',
									height: '100%',
									width: value > 100 ? '100%' : `${value}%`,
									borderRadius: 8,
								}
							}),
							// The text, placed directly as a child
							ui.Text({
								text: `${value}`,
								style: {
									color: 'black',
									fontSize: validatedBarHeight,
									fontWeight: 'bold',
									position: 'absolute',
									textAlign: 'center',
								}
							})
						],
					}));
				}
				break;
			case "image":
				if (typeof value === 'string' && !isNaN(parseInt(value))) {
					const imageSize = itemHeight - 8;
					itemChildren.push(ui.Image({
						source: ui.ImageSource.fromTextureAsset(new hz.Asset(BigInt(value))),
						style: {
							width: imageSize,
							height: imageSize,
						}
					}));
				}
				break;
		}
	}
	return ui.View({
		children: itemChildren,
		style: {
			...themeStyle.panelStyle,
			flexDirection: 'row',
			justifyContent: justify,
			alignItems: 'center',
			paddingTop: 2,
			paddingBottom: 2,
			paddingLeft:16,
			paddingRight:16,
			borderWidth: 2,
			borderRadius: 8,
			width: validatedListWidth,
			height: itemHeight,
		}
	});
}

/**
 * @description Merges default properties into an item's data.
 * It's used to ensure items have a consistent structure, falling back to
 * default values if a property is not defined on the item itself.
 */
export function cuiMergeItemDefaults(
	item: cuiItemData, 
	rootData: cuiDefaultProps, 
	defaultItemHeight: number = 60
): cuiItemData {
	const newItem = { ...item };
	newItem.itemHeight = item.itemHeight ?? rootData.itemHeight ?? defaultItemHeight;
	switch (item.type) {
		case 'title':
			(newItem as cuiTitleData).hide = item.hide;
			break;
		case 'string':
		case 'number':
		case 'bar':
		case 'image':
			// The assertion is safe here as the switch statement has narrowed the type.
			const dynamicItem = newItem as Exclude<cuiItemData, cuiTitleData | cuiDisplayData>;
			dynamicItem.hideLabel = dynamicItem.hideLabel ?? rootData.hideLabel;
			break;
	}
	return newItem;
}

/**
 * @description Updates the value of a dynamic list item (string, number, bar, or image).
 * The function finds the single dynamic key on the item and updates its value.
 */
export function cuiUpdateDynamicItem(item: cuiItemData, newValue: string | number): void {
	// Check if the item is one of the dynamic types.
    if (item.type === 'string' || item.type === 'number' || item.type === 'bar' || item.type === 'image') {
		const dynamicItem = item as Exclude<cuiItemData, cuiTitleData | cuiDisplayData>;
		// Extract the dynamic key-value pair.
        const dynamicKeys = Object.keys(dynamicItem).filter(key => key !== 'type' && key !== 'itemHeight' && key !== 'hideLabel');
        
        if (dynamicKeys.length > 0) {
            const labelKey = dynamicKeys[0];
            const value = dynamicItem[labelKey];
            
            switch (dynamicItem.type) {
                case "string":
                    if (typeof value === 'string' && typeof newValue === 'string') {
                        (dynamicItem as any)[labelKey] = newValue;
                    }
                    break;
                case "number":
                case "bar":
                    if (typeof value === 'number' && typeof newValue === 'number') {
                        (dynamicItem as any)[labelKey] = newValue;
                    }
                    break;
                case "image":
                    if (typeof value === 'string' && typeof newValue === 'string') {
                        (dynamicItem as any)[labelKey] = newValue;
                    }
                    break;
            }
        }
    }
}