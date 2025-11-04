import * as hz from 'horizon/core';
import { PropTypes } from 'horizon/core';

// Network event to listen for clue collection (matches Clue_Collector)
const clueCollectedEvent = new hz.NetworkEvent<{ clueName: string; playerId: number }>('clueCollected');

class ClueManager extends hz.Component<typeof ClueManager> {
    
    static propsDefinition = {
        // Entity to enable when all clues are collected (e.g., Case Board)
        caseBoardEntity: { type: PropTypes.Entity },
        // Require body photograph before unlocking board?
        requireBodyPhoto: { type: PropTypes.Boolean, default: true }
    };
    
    // Track which clues have been collected
    private cluesCollected = new Set<string>();
    
    // Define all required clues for the case
    private requiredClues = [
        "Knife",
        "BrokenGlass",
        "Letter",
        "BloodCloth",
        "PhotoFrame",
        "BrokenPot",
        "DeadBody"
    ];
    
    private bodyPhotographed = false;
    
    start() {
        console.log("[ClueManager] Initialized. Waiting for clue collection...");
        console.log(`[ClueManager] Required clues: ${this.requiredClues.join(", ")}`);
        
        // Listen for clue collection events
        this.connectNetworkBroadcastEvent(
            clueCollectedEvent,
            (data) => this.onClueCollected(data.clueName, data.playerId)
        );
        
        // Listen for body photograph event (if you have a camera system)
        this.connectNetworkBroadcastEvent(
            new hz.NetworkEvent('bodyPhotographed'),
            () => this.onBodyPhotographed()
        );
        
        // Initially disable the case board
        if (this.props.caseBoardEntity) {
            this.props.caseBoardEntity.visible.set(false);
        }
    }
    
    private onClueCollected(clueName: string, playerId: number) {
        // Add to collected set
        this.cluesCollected.add(clueName);
        
        const collected = this.cluesCollected.size;
        const total = this.requiredClues.length;
        
        console.log(`[ClueManager] Clue collected: ${clueName} by player ${playerId}`);
        console.log(`[ClueManager] Progress: ${collected}/${total} clues found`);
        
        // Check if case can be solved
        this.checkCaseBoardUnlock();
    }
    
    private onBodyPhotographed() {
        this.bodyPhotographed = true;
        console.log("[ClueManager] Dead body has been photographed!");
        
        // Check if case can be solved
        this.checkCaseBoardUnlock();
    }
    
    private checkCaseBoardUnlock() {
        const allCluesFound = this.cluesCollected.size === this.requiredClues.length;
        const photoRequirementMet = !this.props.requireBodyPhoto || this.bodyPhotographed;
        
        if (allCluesFound && photoRequirementMet) {
            this.unlockCaseBoard();
        } else {
            // Show progress
            if (!allCluesFound) {
                const remaining = this.requiredClues.filter(clue => !this.cluesCollected.has(clue));
                console.log(`[ClueManager] Still need clues: ${remaining.join(", ")}`);
            }
            if (!photoRequirementMet) {
                console.log("[ClueManager] Still need to photograph the body!");
            }
        }
    }
    
    private unlockCaseBoard() {
        console.log("[ClueManager] 🎉 ALL EVIDENCE COLLECTED! Case board unlocked!");
        
        // Enable the case board
        if (this.props.caseBoardEntity) {
            this.props.caseBoardEntity.visible.set(true);
            console.log("[ClueManager] Case board is now visible and interactive!");
        } else {
            console.warn("[ClueManager] No case board entity linked!");
        }
        
        // Optional: Play unlock sound, show UI message, etc.
    }
    
    // Public method to check if player can access case board
    public canAccessCaseBoard(): boolean {
        const allCluesFound = this.cluesCollected.size === this.requiredClues.length;
        const photoRequirementMet = !this.props.requireBodyPhoto || this.bodyPhotographed;
        return allCluesFound && photoRequirementMet;
    }
    
    // Get current progress as a fraction
    public getProgress(): number {
        return this.cluesCollected.size / this.requiredClues.length;
    }
}

hz.Component.register(ClueManager);

