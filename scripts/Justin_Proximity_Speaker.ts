import * as hz from 'horizon/core';
import { PropTypes, Player } from 'horizon/core';
import { NpcPlayer, Npc } from 'horizon/npc';

const NPC_NAME = "Justin"; 

// Justin's initial statement (His full, truthful observation)
const JUSTIN_INITIAL_MESSAGE = "Good day, Detective. I was tending the roses out back, near the border fence. I heard a loud crack, like glass breaking, coming from the living room area.";

// --- Global variables to track NPC and player interactions ---
let npcEntity: Npc | null = null;
let npcPlayer: NpcPlayer | null = null;
let hasSpoken = new Map<number, boolean>(); 

class Justin_Proximity_Speaker extends hz.Component<typeof Justin_Proximity_Speaker> {
    
    static propsDefinition = {
        justinEntity: { type: PropTypes.Entity } // Link to the Justin NPC entity
    };
    
    async start() {
        // Get the Justin NPC from the linked property
        if (!this.props.justinEntity) {
            console.error("[Justin_Proximity_Speaker] Justin NPC entity not linked! Please link it in the properties.");
            return;
        }
        
        npcEntity = this.props.justinEntity.as(Npc);
        if (!npcEntity) {
            console.error("[Justin_Proximity_Speaker] The linked entity is not an NPC! Please link the Justin NPC.");
            return;
        }
        
        // Check if conversation is enabled
        if (!npcEntity.isConversationEnabled()) {
            console.error("[Justin_Proximity_Speaker] Conversation is not enabled on the Justin NPC! Please enable it in Justin's properties (Conversation: AI)");
            return;
        }
        
        npcPlayer = await npcEntity.tryGetPlayer() ?? null;
        
        if (!npcPlayer) {
            console.error("[Justin_Proximity_Speaker] Failed to get NPC player. Make sure Justin has 'Spawn On Start' enabled.");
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
        
        console.log("[Justin_Proximity_Speaker] Setup complete! Justin is ready to speak.");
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
             npcEntity.conversation.speak(JUSTIN_INITIAL_MESSAGE)
                .then(() => {
                    console.log("[Justin_Proximity_Speaker] Justin spoke to player:", player.id);
                })
                .catch(err => {
                    console.error("[Justin_Proximity_Speaker] Error speaking:", err.message);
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

        // Stop listening when player exits
        npcEntity.conversation.stopListening()
            .catch(err => {
                console.error("[Justin_Proximity_Speaker] Error stopping conversation:", err.message);
            });
    }
}
hz.Component.register(Justin_Proximity_Speaker);