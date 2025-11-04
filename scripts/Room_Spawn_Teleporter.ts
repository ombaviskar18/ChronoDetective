import * as hz from 'horizon/core';
import { PropTypes } from 'horizon/core';

class Room_Spawn_Teleporter extends hz.Component<typeof Room_Spawn_Teleporter> {
    
    static propsDefinition = {
        // This property must be set in the editor for EACH button!
        // e.g., "Spawn_LivingRoom", "Spawn_Bedroom"
        targetSpawnName: { type: PropTypes.String }
    };
    
    start() {
        // No initialization needed - button press handler is defined below
    }
    
    // This function will be called when a button with this script is pressed
    onButtonPress() {
        const spawnName = this.props.targetSpawnName;
        
        if (!spawnName) {
            console.error("[Room_Spawn_Teleporter] No target spawn name set! Please set 'targetSpawnName' in the properties.");
            return;
        }
        
        // Find the Entity by the name set in the editor (e.g., "Spawn_Bedroom")
        const spawnEntity = this.world.findEntity(spawnName);
        
        if (spawnEntity) {
            // Get the position of the found entity
            const targetPosition = spawnEntity.position.get();
            
            // Move the local player (the person who clicked the button)
            const localPlayer = this.world.getLocalPlayer();
            localPlayer.position.set(targetPosition);
            
            console.log(`[Room_Spawn_Teleporter] Teleported player to: ${spawnName}`);
        } else {
            const localPlayer = this.world.getLocalPlayer();
            console.error(`[Room_Spawn_Teleporter] Could not find entity with name: ${spawnName}`);
        }
    }
}
hz.Component.register(Room_Spawn_Teleporter);