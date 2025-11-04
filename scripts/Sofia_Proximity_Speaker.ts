import * as hz from 'horizon/core';
import { PropTypes, Player, TriggerGizmo } from 'horizon/core';
import { NpcPlayer, Npc } from 'horizon/npc';

const NPC_NAME = "Sofia"; 

// Sofia's initial statement (her full "alibi" and greeting)
const SOFIA_INITIAL_MESSAGE = "Oh, Detective! It is a terrible shock. How can I help you? I was busy tidying the Living Room and Kitchen until the police arrived. I never left the main floor, I promise.";

// --- Global variables to track NPC and player interactions ---
let npcEntity: Npc | null = null;
let npcPlayer: NpcPlayer | null = null;
let hasSpoken = new Map<number, boolean>(); // Tracks if a specific player has heard the message

class Sofia_Proximity_Speaker extends hz.Component<typeof Sofia_Proximity_Speaker> {
    
    static propsDefinition = {
        sofiaEntity: { type: PropTypes.Entity } // Link to the Sofia NPC entity
    };
    
    // Use start() to find the NPC player instance
    async start() {
        // Get the Sofia NPC from the linked property
        if (!this.props.sofiaEntity) {
            console.error("[Sofia_Proximity_Speaker] Sofia NPC entity not linked! Please link it in the properties.");
            return;
        }
        
        npcEntity = this.props.sofiaEntity.as(Npc);
        if (!npcEntity) {
            console.error("[Sofia_Proximity_Speaker] The linked entity is not an NPC! Please link the Sofia NPC, not the trigger.");
            return;
        }
        
        // Check if conversation is enabled
        if (!npcEntity.isConversationEnabled()) {
            console.error("[Sofia_Proximity_Speaker] Conversation is not enabled on the Sofia NPC! Please enable it in Sofia's properties (Conversation: AI)");
            return;
        }
        
        npcPlayer = await npcEntity.tryGetPlayer() ?? null;
        
        if (!npcPlayer) {
            console.error("[Sofia_Proximity_Speaker] Failed to get NPC player. Make sure Sofia has 'Spawn On Start' enabled.");
            return;
        }
        
        // This script should be attached to the Trigger Zone
        const trigger = this.entity.as(TriggerGizmo);
        if (!trigger) {
            console.error("[Sofia_Proximity_Speaker] This script must be attached to a Trigger Zone!");
            return;
        }

        this.connectCodeBlockEvent(
            this.entity, 
            hz.CodeBlockEvents.OnPlayerEnterTrigger, 
            (player: Player) => this.onPlayerEnter(player)
        );

        this.connectCodeBlockEvent(
            this.entity, 
            hz.CodeBlockEvents.OnPlayerExitTrigger, 
            (player: Player) => this.onPlayerExit(player)
        );
        
        console.log("[Sofia_Proximity_Speaker] Setup complete! Sofia is ready to speak.");
    }

    // --- PROXIMITY TRIGGER: Conversation Starts When Player Enters ---
    onPlayerEnter(player: Player) {
        if (!npcPlayer || !npcEntity || Npc.playerIsNpc(player)) {
            return;
        }

        // 1. Make NPC face the player (Attention Target API)
        npcPlayer.addAttentionTarget(player);
        
        // 2. NPC delivers the full message once per player session
        if (!hasSpoken.get(player.id)) {
             npcEntity.conversation.speak(SOFIA_INITIAL_MESSAGE)
                .then(() => {
                    console.log("[Sofia_Proximity_Speaker] Sofia spoke to player:", player.id);
                })
                .catch(err => {
                    console.error("[Sofia_Proximity_Speaker] Error speaking:", err.message);
                });
             hasSpoken.set(player.id, true);
        }
    }

    // --- PROXIMITY TRIGGER: NPC stops paying attention when Player Leaves ---
    onPlayerExit(player: Player) {
        if (!npcPlayer || !npcEntity || Npc.playerIsNpc(player)) {
            return;
        }
        
        // 1. Remove the player as an attention target
        npcPlayer.removeAttentionTarget(player);

        // NOTE: The previous flow of "stopping the message" when player leaves is 
        // difficult to achieve with simple 'speak' commands. 
        // We will stop the speech instantly for a cleaner cut:
        npcEntity.conversation.stopListening()
            .catch(err => {
                console.error("[Sofia_Proximity_Speaker] Error stopping conversation:", err.message);
            });
    }
}
hz.Component.register(Sofia_Proximity_Speaker);
