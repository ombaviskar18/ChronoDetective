import * as hz from 'horizon/core';
import { PropTypes, Player, TextGizmo } from 'horizon/core';

// Network event to broadcast clue collection (listen to this from Clue_Collector)
const clueCollectedEvent = new hz.NetworkEvent<{ clueName: string; playerId: number }>('clueCollected');

// --- GAME STATE ---
const CLUE_NAMES = ['Knife', 'BloodCloth', 'PhotoFrame', 'Letter', 'BrokenGlass', 'BrokenPot', 'DeadBody'];
const NPC_NAMES = ['Sofia', 'Jack', 'Justin']; 

// Correct answers (1=A, 2=B, 3=C, 4=D)
const ANSWERS: { [key: number]: number } = { 1: 2, 2: 3, 3: 1, 4: 3, 5: 2, 6: 2, 7: 2, 8: 3 }; 

// Questions (used to update the MCQ_Panel text)
interface Question {
    text: string;
    options: string;
}

const QUESTIONS: { [key: number]: Question } = {
    1: { text: "What was the source of the loud crack Justin heard?", options: "A) Broken Glass, B) Gunshot, C) Car Alarm, D) Falling Pot" },
    2: { text: "Where was Sofia during the murder?", options: "A) Garden, B) Bedroom, C) Living Room/Kitchen, D) Office" },
    3: { text: "What object was stolen?", options: "A) Diamond, B) Money, C) Jewelry Box, D) Documents" },
    4: { text: "What was the murder weapon?", options: "A) Gun, B) Poison, C) Knife, D) Rope" },
    5: { text: "Who found the body?", options: "A) Sofia, B) Police, C) Jack, D) Justin" },
    6: { text: "Where was Jack during the murder?", options: "A) Living Room, B) His Office (sleeping), C) Garden, D) Kitchen" },
    7: { text: "Who is lying about their alibi?", options: "A) Jack, B) Sofia, C) Justin, D) No one" },
    8: { text: "Who killed Lisa (Mrs. Sterling)?", options: "A) Jack, B) Justin, C) Sofia, D) Unknown" }
};

class Case_Solver extends hz.Component<typeof Case_Solver> {

    static propsDefinition = {
        mcqPanel: { type: PropTypes.Entity },      // Link the MCQ_Panel here
        lockedPanel: { type: PropTypes.Entity },   // Link the Locked_Panel here
        mcqText: { type: PropTypes.Entity },       // TextGizmo for MCQ question display
        lockedText: { type: PropTypes.Entity }     // TextGizmo for locked message display
    };
    
    // Track collected clues and spoken NPCs per player
    private collectedClues = new Set<string>();
    private spokenNPCs = new Set<string>();
    private currentQuestion = 1;
    private correctAnswers = 0;
    private isTestActive = false;

    start() {
        // Listen for clue collection events
        this.connectNetworkBroadcastEvent(
            clueCollectedEvent,
            (data) => this.onClueCollected(data.clueName)
        );
        
        // Initially hide MCQ panel, show locked panel
        if (this.props.mcqPanel) {
            this.props.mcqPanel.visible.set(false);
        }
        if (this.props.lockedPanel) {
            this.props.lockedPanel.visible.set(true);
        }
        
        this.updateLockedPanelText("Approach the Case Board to begin solving the mystery.");
        console.log("[Case_Solver] Case board initialized");
    }
    
    // Called when a clue is collected
    private onClueCollected(clueName: string) {
        this.collectedClues.add(clueName);
        console.log(`[Case_Solver] Clue registered: ${clueName} (${this.collectedClues.size}/7)`);
    }

    
    // Method to manually register NPC interactions (call from NPC scripts)
    public registerNPCSpoken(npcName: string) {
        this.spokenNPCs.add(npcName);
        console.log(`[Case_Solver] NPC registered: ${npcName} (${this.spokenNPCs.size}/3)`);
    }
    
    // Called when player interacts with case board trigger
    onPlayerEnterTrigger(player: Player) {
        if (this.isTestActive) return;
        
        const cluesFound = this.collectedClues.size >= 7;
        const npcsSpoken = this.spokenNPCs.size >= 3;

        if (cluesFound && npcsSpoken) {
            // PASS: Start MCQ
            this.startMCQ();
        } else {
            // FAIL: Show conditions
            this.showLockedConditions(cluesFound, npcsSpoken);
        }
    }

    // --- FLOW CONTROL ---
    private showLockedConditions(cluesFound: boolean, npcsSpoken: boolean) {
        if (this.props.mcqPanel) {
            this.props.mcqPanel.visible.set(false);
        }
        if (this.props.lockedPanel) {
            this.props.lockedPanel.visible.set(true);
        }

        let status = "🔒 Case Board is Locked!\n\n";
        status += `1. Clues Collected (${this.collectedClues.size}/7): ${cluesFound ? '✅' : '❌'}\n`;
        status += `2. Suspects Questioned (${this.spokenNPCs.size}/3): ${npcsSpoken ? '✅' : '❌'}\n\n`;
        
        if (!cluesFound) {
            status += `Missing clues: ${7 - this.collectedClues.size}\n`;
        }
        if (!npcsSpoken) {
            status += `Speak to: ${3 - this.spokenNPCs.size} more suspect(s)\n`;
        }

        this.updateLockedPanelText(status); 
    }

    private startMCQ() {
        this.isTestActive = true;
        
        if (this.props.mcqPanel) {
            this.props.mcqPanel.visible.set(true);
        }
        if (this.props.lockedPanel) {
            this.props.lockedPanel.visible.set(false);
        }
        
        this.currentQuestion = 1;
        this.correctAnswers = 0;
        this.displayQuestion();
        
        console.log("[Case_Solver] MCQ Test started!");
    }

    private displayQuestion() {
        if (this.currentQuestion > 8) {
            this.finishMCQ();
            return;
        }
        
        const q = QUESTIONS[this.currentQuestion];
        const questionText = `Question ${this.currentQuestion}/8:\n\n${q.text}\n\n${q.options}\n\nPress A, B, C, or D`;
        
        this.updateMCQPanelText(questionText);
        console.log(`[Case_Solver] Displaying Q${this.currentQuestion}: ${q.text}`);
    }

    // --- ANSWER LOGIC ---
    public submitAnswer(playerAnswer: number) {
        if (!this.isTestActive || this.currentQuestion > 8) return;

        const correctAnswer = ANSWERS[this.currentQuestion];
        const answerLetter = ['', 'A', 'B', 'C', 'D'][playerAnswer];
        
        if (correctAnswer === playerAnswer) {
            this.correctAnswers++;
            console.log(`[Case_Solver] Q${this.currentQuestion}: ${answerLetter} - CORRECT ✓`);
        } else {
            const correctLetter = ['', 'A', 'B', 'C', 'D'][correctAnswer];
            console.log(`[Case_Solver] Q${this.currentQuestion}: ${answerLetter} - INCORRECT (correct: ${correctLetter})`);
        }

        this.currentQuestion++;
        this.displayQuestion();
    }

    private finishMCQ() {
        this.isTestActive = false;
        
        if (this.props.mcqPanel) {
            this.props.mcqPanel.visible.set(false);
        }

        if (this.correctAnswers === 8) {
            // WIN!
            const winMessage = "🎉 CONGRATULATIONS! 🎉\n\nYou scored 8/8!\n\nYou solved the case!\n\nThe killer is Sofia, the housemaid!";
            this.updateLockedPanelText(winMessage);
            
            if (this.props.lockedPanel) {
                this.props.lockedPanel.visible.set(true);
            }
            
            console.log("[Case_Solver] ✅ CASE SOLVED! Player got 8/8!");
        } else {
            // FAIL - Try again
            const failMessage = `❌ CASE UNSOLVED\n\nScore: ${this.correctAnswers}/8\n\nYou must get 8/8 to solve the case.\n\nReturn to the case board to try again.`;
            this.updateLockedPanelText(failMessage);
            
            if (this.props.lockedPanel) {
                this.props.lockedPanel.visible.set(true);
            }
            
            console.log(`[Case_Solver] ❌ Failed with ${this.correctAnswers}/8. Try again.`);
        }
    }

    // --- UI TEXT UPDATE HELPERS ---
    private updateMCQPanelText(text: string) {
        if (this.props.mcqText) {
            const textGizmo = this.props.mcqText.as(TextGizmo);
            if (textGizmo) {
                textGizmo.text.set(text);
            }
        }
    }
    
    private updateLockedPanelText(text: string) {
        if (this.props.lockedText) {
            const textGizmo = this.props.lockedText.as(TextGizmo);
            if (textGizmo) {
                textGizmo.text.set(text);
            }
        }
    }
}

hz.Component.register(Case_Solver);