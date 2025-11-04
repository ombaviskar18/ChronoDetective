import * as hz from 'horizon/core';
import { PropTypes, Player } from 'horizon/core';
import { NpcPlayer, Npc } from 'horizon/npc';

const NPC_NAME = "Jack"; 

// Jack's initial statement (His believable lie, denying the debt and alibi)
const JACK_INITIAL_MESSAGE = "Detective, this is a nightmare. I fell asleep right here at my desk after working late. I didn't hear a thing. My wife and I were fine. Ask me anything.";

// --- Global variables to track NPC and player interactions ---
let npcEntity: Npc | null = null;
let npcPlayer: NpcPlayer | null = null;
let hasSpoken = new Map<number, boolean>(); 

class Jack_Proximity_Speaker extends hz.Component<typeof Jack_Proximity_Speaker> {
    
    static propsDefinition = {
        jackEntity: { type: PropTypes.Entity } // Link to the Jack NPC entity
    };
    
    async start() {
        // Get the Jack NPC from the linked property
        if (!this.props.jackEntity) {
            console.error("[Jack_Proximity_Speaker] Jack NPC entity not linked! Please link it in the properties.");
            return;
        }
        
        npcEntity = this.props.jackEntity.as(Npc);
        if (!npcEntity) {
            console.error("[Jack_Proximity_Speaker] The linked entity is not an NPC! Please link the Jack NPC.");
            return;
        }
        
        // Check if conversation is enabled
        if (!npcEntity.isConversationEnabled()) {
            console.error("[Jack_Proximity_Speaker] Conversation is not enabled on the Jack NPC! Please enable it in Jack's properties (Conversation: AI)");
            return;
        }
        
        npcPlayer = await npcEntity.tryGetPlayer() ?? null;
        
        if (!npcPlayer) {
            console.error("[Jack_Proximity_Speaker] Failed to get NPC player. Make sure Jack has 'Spawn On Start' enabled.");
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
        
        console.log("[Jack_Proximity_Speaker] Setup complete! Jack is ready to speak.");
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
             npcEntity.conversation.speak(JACK_INITIAL_MESSAGE)
                .then(() => {
                    console.log("[Jack_Proximity_Speaker] Jack spoke to player:", player.id);
                })
                .catch(err => {
                    console.error("[Jack_Proximity_Speaker] Error speaking:", err.message);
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
                console.error("[Jack_Proximity_Speaker] Error stopping conversation:", err.message);
            });
    }
}
hz.Component.register(Jack_Proximity_Speaker);