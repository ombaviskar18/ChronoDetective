// Imports core functionalities for defining component properties and types.
import {
  PropTypes,
} from "horizon/core";

// Imports the main UI library for building user interfaces.
import {
  UIComponent,
  Text,
  View,
  ViewStyle,
  TextStyle,
  UINode,
  Pressable,
  Binding,
} from "horizon/ui";

// Imports custom text component
import {
  CUILibText,
} from 'CUILib'

// Imports custom components for interactive UI elements.
import {
  cuiRadioButton,
} from 'cuiOption'

// Imports custom button component
import {
  cuiButton,
} from 'cuiButton'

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
} from 'cuiFlexPanel'

/**
 * @interface MCQOption
 * Defines the structure for a single multiple choice option.
 */
interface MCQOption {
  label: string;
  value: number;
}

/**
 * @interface Question
 * Defines the structure for a single question
 */
interface Question {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
}

/**
 * @class MCQPanel
 * @extends UIComponent
 * A component that displays a Multiple Choice Question (MCQ) panel with options.
 */
export class MCQPanel extends UIComponent {
/**
   * @static propsDefinition
   * Defines properties that can be set for this component in the editor.
 */
  static propsDefinition = {
    theme: { type: PropTypes.Number, default: 0 },
  }

  // Panel dimensions
  panelHeight = 1000;
  panelWidth = 1400;

  // Instance variables for state tracking
  private selectedOptionValue: number = 0;
  private currentQuestionIndexValue: number = 0;
  private isTestCompleteValue: boolean = false;
  private scoreValue: number = 0;
  
  // Bindings for UI reactivity
  private selectedOption: Binding<number> = new Binding<number>(0);
  private currentQuestionIndex: Binding<number> = new Binding<number>(0);
  private isTestComplete: Binding<boolean> = new Binding<boolean>(false);
  private score: Binding<number> = new Binding<number>(0);
  
  // Array to store user answers
  private userAnswers: number[] = [];
  
  // Questions data
  private questions: Question[] = [
    {
      id: 1,
      question: "What was the source of the loud crack Justin heard?",
      options: ["Gunshot", "Broken Glass", "Car Alarm", "Falling Pot"],
      correctAnswer: 1 // B) Broken Glass
    },
    {
      id: 2,
      question: "Which item proves Jack's financial distress?",
      options: ["Knife", "Ledger", "Debt Letter", "Photo Frame"],
      correctAnswer: 3 // D)Photo Frame
    },
    {
      id: 3,
      question: "Where did the killer stash the victim's valuable diamond?",
      options: ["Safe", "Garden Pot", "Kitchen Drawer", "Under Bed"],
      correctAnswer: 0 // A) Safe
    },
    {
      id: 4,
      question: "Who denied seeing the knife during questioning?",
      options: ["Jack", "Justin", "Sofia", "Maria"],
      correctAnswer: 2 // C) Sofia
    },
    {
      id: 5,
      question: "Which NPC's alibi contradicts Justin's observation?",
      options: ["Jack", "Sofia", "Maria", "None"],
      correctAnswer: 1 // B) Sofia
    },
    {
      id: 6,
      question: "What physical evidence was found near the garden?",
      options: ["Broken Watch", "Blood Cloth", "Muddy Boot", "Old Key"],
      correctAnswer: 1 // B) Blood Cloth
    },
    {
      id: 7,
      question: "The knife was placed next to which sleeping NPC?",
      options: ["Justin", "Jack", "Leo", "None"],
      correctAnswer: 1 // B) Jack
    },
    {
      id: 8,
      question: "Who killed Lisa (Mrs. Sterling)?",
      options: ["Jack", "Justin", "Sofia", "Lisa"],
      correctAnswer: 2 // C) Sofia
    }
  ];

  /**
   * @method initializeUI
   * The primary method for building the component's UI tree.
   * @returns A UINode representing the complete UI.
   */
  initializeUI() {
    // Get the theme style based on the component's theme property.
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

    // Build the UI structure
    const childPanels: UINode[] = [];
    
    // Add header
    childPanels.push(cuiCustomFlexPanelHeader({ 
      title: 'DETECTIVE MYSTERY - SOLVE THE CASE', 
      themeStyle: theme,
      panelStyle: {
        width: this.panelWidth,
      }
    }));

    // Add question panel (dynamically updated based on current question)
    childPanels.push(this.createQuestionPanel(theme));

    // Add options panel (dynamically updated based on current question)
    childPanels.push(this.createOptionsPanel(theme));

    // Add status panel
    childPanels.push(this.createStatusPanel(theme));

    // Add buttons panel
    childPanels.push(this.createButtonsPanel(theme));

    // Define the layout configuration
    let panelConfig: cuiCustomFlexPanelConfig = {
      type: 'column',
      children: [
        {
          nodeIdx: 0, // Header
          type: 'row',
          children: [],
        },
        {
          nodeIdx: 1, // Question
          type: 'row',
          children: [],
        },
        {
          nodeIdx: 2, // Options
          type: 'row',
          children: [],
        },
        {
          nodeIdx: 3, // Status
          type: 'row',
          children: [],
        },
        {
          nodeIdx: 4, // Buttons
          type: 'row',
          children: [],
        },
      ],
    };

    const panel = cuiCustomFlexPanel(
      panelConfig, 
      childPanels, 
      theme, 
      {
        width: this.panelWidth,
        height: this.panelHeight,
        backgroundColor: '#8B8B8B',
      }
    );

    // Wrap in a container with explicit dimensions
    const panelContainer = View({
      children: [panel],
      style: {
        width: this.panelWidth,
        height: this.panelHeight,
        position: "relative",
      }
    });

    // Center the panel with equal margins on both sides
    return View({
      children: [panelContainer],
      style: {
        position: "absolute",
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        alignItems: "center",
        justifyContent: "center",
      }
    });
  }

  /**
   * @method createQuestionPanel
   * Creates the panel that displays the question.
 */
  private createQuestionPanel(themeStyle: cuiThemeStyle): UINode {
    return View({
      children: [
        Text({ 
          text: this.currentQuestionIndex.derive((index) => {
            return `Q${index + 1}: ${this.questions[index].question}`;
          }),
          style: {
            ...themeStyle.textHeaderStyle,
            fontSize: 36,
          }
        }),
      ],
    style: {
        ...cuiGetPanelStyle({ themeStyle: themeStyle, topLeft: true, topRight: true }),
        width: this.panelWidth,
        height: 140,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
      }
  });
}

/**
   * @method createOptionsPanel
   * Creates the panel that displays the radio button options.
   */
  private createOptionsPanel(themeStyle: cuiThemeStyle): UINode {
    // Create all 8 sets of options, one for each question
    const allQuestionViews: UINode[] = this.questions.map((question, qIndex) => {
      const options: MCQOption[] = question.options.map((opt, idx) => ({
        label: opt,
        value: idx
      }));

      // Create radio button nodes for this question
      const radioNodes: UINode[] = options.map((option) => {
        const optionLabel = String.fromCharCode(65 + option.value); // A, B, C, D
        return cuiRadioButton({
          value: option.value,
          size: 48,
          selectedOptionBinding: this.selectedOption,
          bgColor: '#C7C793',
          color: '#08BD2F',
          borderColor: '#000000',
          textLabel: CUILibText({
            text: `${optionLabel}) ${option.label}`,
            textStyle: {
              ...themeStyle.textItemStyle,
              fontSize: 32,
            }
          }),
          onClick: (value: number) => this.onOptionClick(value)
        });
      });

      return View({
        children: radioNodes,
        style: {
          display: this.currentQuestionIndex.derive((currentIdx) => 
            currentIdx === qIndex ? 'flex' : 'none'
          ),
          padding: 20,
        }
      });
    });

    return View({
      children: allQuestionViews,
        style: {
        ...cuiGetPanelStyle({ themeStyle: themeStyle }),
        width: this.panelWidth,
        height: 340,
	    }
    });
  }

  /**
   * @method createStatusPanel
   * Creates the panel that displays the selected answer status or final result.
 */
  private createStatusPanel(themeStyle: cuiThemeStyle): UINode {
    return View({
      children: [
        Text({
          text: this.isTestComplete.derive((isComplete) => {
            if (isComplete) {
              return 'TEST COMPLETE';
            }
            return 'Your Answer';
          }),
          style: themeStyle.textHeaderStyle
        }),
        View({
          children: [
            // Show current selection during test
            View({
              children: [
                Text({
                  text: this.selectedOption.derive((selected) => {
                    const options = ['A', 'B', 'C', 'D'];
                    return `Selected: Option ${options[selected]}`;
                  }),
                  style: {
                    ...themeStyle.textStyle,
                    color: '#FFFFFF',
                    fontSize: 32,
                    textAlign: 'center',
                  }
                }),
              ],
              style: {
                display: this.isTestComplete.derive((isComplete) => isComplete ? 'none' : 'flex'),
              }
            }),
            // Show result after test complete
            View({
              children: [
                Text({
                  text: this.score.derive((finalScore) => {
                    if (finalScore === 8) {
                      return '🎉 CONGRATULATIONS! 🎉\nYou Solved the Case!\nScore: 8/8';
                    } else {
                      return `Score: ${finalScore}/8\nTry again to solve the case!`;
                    }
                  }),
                  style: {
                    ...themeStyle.textStyle,
                    color: '#ffcd5a',
                    fontSize: 28,
                    textAlign: 'center',
                  }
                }),
              ],
              style: {
                display: this.isTestComplete.derive((isComplete) => isComplete ? 'flex' : 'none'),
              }
            }),
          ],
          style: {
            ...cuiGetPanelTextBoxStyle({ themeStyle: themeStyle }),
            borderRadius: 24,
            flexGrow: 1,
            justifyContent: 'center',
            alignItems: 'center',
            paddingLeft: 40,
            paddingRight: 40,
            marginLeft: 30,
            marginRight: 30,
          }
        })
      ],
      style: {
        ...cuiGetPanelStyle({ themeStyle: themeStyle }),
        width: this.panelWidth,
        height: 220,
      }
    });
  }

  /**
   * @method createButtonsPanel
   * Creates the panel that displays the action buttons (Submit or Try Again).
   */
  private createButtonsPanel(themeStyle: cuiThemeStyle): UINode {
    return View({
    children: [
        // Submit Button (Green) - shown during test
        View({
          children: [
            cuiButton({
              label: 'Submit Answer',
              color: 'green',
              style: {
                width: 700,
                height: 100,
                borderRadius: 50,
              },
              textStyle: {
                fontSize: 36,
              },
              onClick: () => this.onSubmitClick(),
            }),
          ],
          style: {
            display: this.isTestComplete.derive((isComplete) => isComplete ? 'none' : 'flex'),
          }
        }),
        // Try Again Button (Orange) - shown when test is complete and score < 8
        View({
          children: [
            cuiButton({
              label: 'Try Again',
              color: 'orange',
              style: {
                width: 650,
                height: 100,
                borderRadius: 50,
              },
              textStyle: {
                fontSize: 36,
              },
              onClick: () => this.onTryAgainClick(),
            }),
          ],
          style: {
            display: this.isTestComplete.derive((isComplete) => {
              return (isComplete && this.scoreValue < 8) ? 'flex' : 'none';
            }),
          }
        }),
	],
    style: {
        ...cuiGetPanelStyle({ themeStyle: themeStyle, bottomLeft: true, bottomRight: true }),
        width: this.panelWidth,
        height: 160,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
      }
    });
  }

  /**
   * @method onOptionClick
   * Callback when an option is clicked.
   */
  onOptionClick(value: number) {
    // Option selection is handled by the binding
    this.selectedOptionValue = value;
  }

  /**
   * @method onSubmitClick
   * Callback when Submit button is clicked.
   */
  onSubmitClick() {
    const currentQuestion = this.questions[this.currentQuestionIndexValue];
    const selectedAnswer = this.selectedOptionValue;
    
    // Store the user's answer
    this.userAnswers[this.currentQuestionIndexValue] = selectedAnswer;
    
    // Check if answer is correct
    if (selectedAnswer === currentQuestion.correctAnswer) {
      this.scoreValue++;
      this.score.set(this.scoreValue);
    }
    
    // Move to next question or complete test
    if (this.currentQuestionIndexValue < this.questions.length - 1) {
      // Move to next question
      this.currentQuestionIndexValue++;
      this.currentQuestionIndex.set(this.currentQuestionIndexValue);
      // Reset selection to first option for next question
      this.selectedOptionValue = 0;
      this.selectedOption.set(0);
    } else {
      // Test complete
      this.isTestCompleteValue = true;
      this.isTestComplete.set(true);
    }
  }

  /**
   * @method onTryAgainClick
   * Callback when Try Again button is clicked.
   */
  onTryAgainClick() {
    // Reset all state
    this.currentQuestionIndexValue = 0;
    this.selectedOptionValue = 0;
    this.scoreValue = 0;
    this.isTestCompleteValue = false;
    this.userAnswers = [];
    
    // Update bindings
    this.currentQuestionIndex.set(0);
    this.selectedOption.set(0);
    this.score.set(0);
    this.isTestComplete.set(false);
  }

  /**
   * @method start
   * The entry point for the component's runtime logic.
   */
  start(): void {
    // Initialize with first question and first option selected
    this.currentQuestionIndexValue = 0;
    this.selectedOptionValue = 0;
    this.scoreValue = 0;
    this.isTestCompleteValue = false;
    this.userAnswers = [];
    
    // Initialize bindings
    this.currentQuestionIndex.set(0);
    this.selectedOption.set(0);
    this.score.set(0);
    this.isTestComplete.set(false);
  }
}

// Register the component with the UI system
UIComponent.register(MCQPanel);
