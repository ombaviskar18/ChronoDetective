import * as hz from 'horizon/core';
import { PropTypes, Player, AudioGizmo } from 'horizon/core';
import { Npc } from 'horizon/npc';

// Network event to broadcast clue collection
const clueCollectedEvent = new hz.NetworkEvent<{ clueName: string; playerId: number }>('clueCollected');

// Global inventory to track collected clues per player
class PlayerInventory {
    private static inventories = new Map<number, Set<string>>();
    
    static addClue(playerId: number, clueName: string) {
        if (!this.inventories.has(playerId)) {
            this.inventories.set(playerId, new Set<string>());
        }
        this.inventories.get(playerId)!.add(clueName);
    }
    
    static hasClue(playerId: number, clueName: string): boolean {
        return this.inventories.get(playerId)?.has(clueName) || false;
    }
    
    static getClueCount(playerId: number): number {
        return this.inventories.get(playerId)?.size || 0;
    }
    
    static getAllClues(playerId: number): string[] {
        return Array.from(this.inventories.get(playerId) || []);
    }
}

class Clue_Collector extends hz.Component<typeof Clue_Collector> {
    
    static propsDefinition = {
        // The unique name/ID for this clue (e.g., "Knife", "BrokenGlass", "Letter")
        clueName: { type: PropTypes.String },
        // Optional: Message to show when collected
        collectionMessage: { type: PropTypes.String, default: "Evidence collected!" },
        // Optional: Collection sound
        collectionSound: { type: PropTypes.Entity },
        // Should the clue disappear after collection? (false = stays visible but marked as collected)
        disappearOnCollect: { type: PropTypes.Boolean, default: false },
        // Make clue non-grabbable after collection?
        disableGrabAfterCollect: { type: PropTypes.Boolean, default: false }
    };
    
    private collectedByPlayers = new Set<number>();
    
    start() {
        // Listen for when player clicks/interacts with this object (trigger zone)
        this.connectCodeBlockEvent(
            this.entity,
            hz.CodeBlockEvents.OnPlayerEnterTrigger,
            (player: Player) => this.onPlayerInteract(player)
        );
        
        // Listen for grab events - IMPORTANT: Don't auto-collect on grab
        // Let player physically grab and hold the clue
        this.connectCodeBlockEvent(
            this.entity,
            hz.CodeBlockEvents.OnGrabStart,
            (isRightHand: boolean, player: Player) => this.onClueGrabbed(isRightHand, player)
        );
        
        // When player releases the clue, it goes into inventory
        this.connectCodeBlockEvent(
            this.entity,
            hz.CodeBlockEvents.OnGrabEnd,
            (player: Player) => this.onClueReleased(player)
        );
        
        console.log(`[Clue_Collector] ${this.props.clueName} clue ready for collection`);
    }
    
    // Called when player enters trigger zone (auto-collect mode)
    private onPlayerInteract(player: Player) {
        // Check if player already collected this clue
        if (this.collectedByPlayers.has(player.id)) return;
        
        // Check if it's a real player (not NPC)
        if (Npc.playerIsNpc(player)) {
            return;
        }
        
        // Collect the clue
        this.collectClue(player);
    }
    
    // Called when player grabs the object
    private onClueGrabbed(isRightHand: boolean, player: Player) {
        // Check if player already collected this clue
        if (this.collectedByPlayers.has(player.id)) {
            console.log(`[Clue_Collector] ${player.id} already collected ${this.props.clueName}`);
            return;
        }
        
        console.log(`[Clue_Collector] Player ${player.id} grabbed: ${this.props.clueName}`);
        // Don't collect yet - let them hold it
        // Collection happens when they release it (OnGrabEnd)
    }
    
    // Called when player releases the grabbed clue
    private onClueReleased(player: Player) {
        // Check if player already collected this clue
        if (this.collectedByPlayers.has(player.id)) {
            return;
        }
        
        console.log(`[Clue_Collector] Player ${player.id} released: ${this.props.clueName}`);
        // Now add to inventory
        this.collectClue(player);
    }
    
    // Main collection logic
    private collectClue(player: Player) {
        const clueName = this.props.clueName || "Unknown Clue";
        
        // Mark as collected by this player
        this.collectedByPlayers.add(player.id);
        
        // Add to player's inventory
        PlayerInventory.addClue(player.id, clueName);
        
        const totalClues = PlayerInventory.getClueCount(player.id);
        
        // 1. Log collection
        console.log(`[Clue_Collector] Player ${player.id} collected: ${clueName}`);
        console.log(`[Clue_Collector] Player inventory: ${totalClues} clue(s) - [${PlayerInventory.getAllClues(player.id).join(", ")}]`);
        
        // 2. Visual feedback - optionally hide the clue
        if (this.props.disappearOnCollect) {
            this.entity.visible.set(false);
        } else {
            // Change appearance to show it's collected (make it slightly dimmer)
            const currentColor = this.entity.color.get();
            const dimmedColor = new hz.Color(
                currentColor.r * 0.5,
                currentColor.g * 0.5,
                currentColor.b * 0.5
            );
            this.entity.color.set(dimmedColor);
        }
        
        // 3. Play collection sound if provided
        if (this.props.collectionSound) {
            const audioGizmo = this.props.collectionSound.as(AudioGizmo);
            if (audioGizmo) {
                audioGizmo.play();
            }
        }
        
        // 4. Broadcast network event so all players/systems know this clue was collected
        this.sendNetworkBroadcastEvent(clueCollectedEvent, {
            playerId: player.id,
            clueName: clueName
        });
        
        console.log(`[Clue_Collector] ${this.props.collectionMessage} - ${clueName} (Total: ${totalClues}/7)`);
    }
    
    // Check if a specific player has collected this clue
    public hasPlayerCollected(player: Player): boolean {
        return this.collectedByPlayers.has(player.id);
    }
}

hz.Component.register(Clue_Collector);