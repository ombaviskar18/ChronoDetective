import * as hz from 'horizon/core';
import { PropTypes } from 'horizon/core';
import { Npc } from 'horizon/npc';

const NPC_NAME = "Sofia"; 

// --- Static Dialogue (The Killer's Lies) ---
const A1_LIE = "I was busy tidying the Living Room and Kitchen until the police arrived. I never left the main floor, I promise.";
const A2_LIE = "I saw absolutely nothing unusual. Just the Master working late in his office, as always.";
const A3_LIE = "The Madam was kind, but kept to herself. I was just an employee, focused on my duties.";
const A4_LIE = "I have not seen any strange objects. Perhaps the Gardener, Justin, would know? He handles the outside waste."; // Pushing blame

let npcEntity: Npc | null = null;

class Sofia_Interrogation_Script extends hz.Component<typeof Sofia_Interrogation_Script> {
    
    static propsDefinition = {
        qaPanel: { type: PropTypes.Entity }
    };
    
    start() {
        // Get the NPC entity this script is attached to
        npcEntity = this.entity.as(Npc);
    }

    // --- PROXIMITY TRIGGER: Conversation Starts When Player Enters ---
    onStartOverlaps(entity: hz.Entity) {
        if (npcEntity) {
            // Speak initial greeting
            npcEntity.conversation.speak("Oh, Detective! It is a terrible shock. How can I help you?");
        }
        // Show the Q&A Panel UI
        if (this.props.qaPanel) {
            this.props.qaPanel.visible.set(true);
        }
    }

    // --- PROXIMITY TRIGGER: Conversation Ends When Player Leaves ---
    onEndOverlaps(entity: hz.Entity) {
        // Hide the Q&A Panel UI
        if (this.props.qaPanel) {
            this.props.qaPanel.visible.set(false);
        }
    }
}
hz.Component.register(Sofia_Interrogation_Script);

// --- CALLABLE FUNCTION FOR UI BUTTONS ---
export function speakAnswer(answerId: number) {
    if (!npcEntity) return;
    
    let response = "";
    switch (answerId) {
        case 1: response = A1_LIE; break;
        case 2: response = A2_LIE; break;
        case 3: response = A3_LIE; break;
        case 4: response = A4_LIE; break;
        default: response = "I have told you all I know."; break;
    }
    npcEntity.conversation.speak(response);
}
