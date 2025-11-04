// MIT License - NEWAVE team and Meta's AI assistant
// ItemManager: Serves for spawning the camera batteries

import { Component, PropTypes, Vec3, Asset, Quaternion, Entity } from 'horizon/core';

/**
 * This script is responsible for spawning multiple copies of a prefab asset
 * in random locations within a defined area at the start of the world.
 * It has been updated to find specific child entities within the spawned prefab
 * and pass them to the 'BatteryPickup' component on the root of the prefab.
 */
export class ItemManager extends Component<typeof ItemManager> {
  static propsDefinition = {
    // The prefab asset to be spawned (e.g., AABattery).
    battery: { type: PropTypes.Asset },
    // The total number of items to spawn.
    amountToSpawn: { type: PropTypes.Number, default: 10 },
    // The height above the ground (Y-axis) at which items will spawn.
    groundOffset: { type: PropTypes.Number, default: 0.5 },
    // The dimensions (X and Z) of the area where items can spawn.
    spawnAreaSize: { type: PropTypes.Vec3, default: new Vec3(20, 0, 20) },
  };

  override async start() {
    if (!this.props.battery) {
      console.error(
        'ItemManager: The itemPrefab property is not assigned. Cannot spawn items.',
      );
      return;
    }

    // Loop to spawn the specified number of items.
    for (let i = 0; i < this.props.amountToSpawn; i++) {
      try {
        // 1. Calculate a random position within the defined spawn area.
        const spawnArea = this.props.spawnAreaSize;
        const basePosition = this.entity.position.get();
        const randomX = basePosition.x + (Math.random() - 0.5) * spawnArea.x;
        const randomZ = basePosition.z + (Math.random() - 0.5) * spawnArea.z;
        const spawnPosition = new Vec3(
          randomX,
          basePosition.y + this.props.groundOffset,
          randomZ,
        );

        // 2. Spawn the item prefab at the calculated random position.
        const spawnedEntities = await this.world.spawnAsset(
          this.props.battery,
          spawnPosition,
          Quaternion.one,
        );

        // 3. Configure the spawned entity and its children.
        if (spawnedEntities && spawnedEntities.length > 0) {
          const rootEntity = spawnedEntities[0];
          this.configureSpawnedItem(rootEntity);
        }
      } catch (error) {
        console.error(`Failed to spawn item #${i + 1}:`, error);
      }
    }
  }

  /**
   * Configures the spawned item by finding its children and setting them
   * on the BatteryPickup component.
   * @param rootEntity The root entity of the spawned prefab.
   */
  private configureSpawnedItem(rootEntity: Entity) {
    // Find the 'StaticLight' and 'lootParticleFx' children by name.
    const light = rootEntity.children.get().find(child => child.name.get() === 'StaticLight');
    const particleFx = rootEntity.children.get().find(child => child.name.get() === 'lootParticleFx');

    // Get the BatteryPickup component from the root entity.
    // Note: We look for a component named 'BatteryPickup' which is assumed to exist.
    const batteryPickupComponent = rootEntity.getComponents().find(c => c.constructor.name === 'BatteryPickup');

    if (batteryPickupComponent) {
      // Pass the found child entities to the BatteryPickup component's properties.
      // Note: This assumes 'light' and 'particleFx' props will be added to BatteryPickup.
      if (light) {
        (batteryPickupComponent as any).props.light = light;
      }
      if (particleFx) {
        (batteryPickupComponent as any).props.particleFx = particleFx;
      }
    } else {
      console.warn(`ItemManager: Could not find BatteryPickup component on spawned item: ${rootEntity.name.get()}`);
    }
  }
}

Component.register(ItemManager);