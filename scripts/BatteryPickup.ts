// MIT License - NEWAVE team and Meta's AI assistant
// BatteryPickup: Collectible items for recharging the camera and allowing users to flash


import { Component, PropTypes, NetworkEvent, CodeBlockEvents, AudioGizmo, Player, World, Quaternion, Vec3, Entity, ParticleGizmo } from 'horizon/core';

// Define the network event that will be broadcasted when the battery is picked up.
export const addCameraShot = new NetworkEvent<{ shotsToAdd: number }>('addCameraShot');

/**
 * This component represents a pickup battery. When a player enters its trigger,
 * it broadcasts a network event with the number of shots to add, plays a sound,
 * and then disappears. It also rotates and bobs up and down continuously.
 */
class BatteryPickup extends Component<typeof BatteryPickup> {
  static propsDefinition = {
    // The sound effect to play when the battery is picked up.
    pickupSound: { type: PropTypes.Entity },
    // The trigger to detect player collection.
    trigger: { type: PropTypes.Entity },
    // The number of shots this battery provides.
    shotsToAdd: { type: PropTypes.Number, default: 1 },
    // The speed at which the battery rotates.
    rotationSpeed: { type: PropTypes.Number, default: 30 },
    // The vertical distance the battery will bob up and down.
    bobHeight: { type: PropTypes.Number, default: 0.25 },
    // The speed of the bobbing motion.
    bobSpeed: { type: PropTypes.Number, default: 2 },
    // The light entity associated with the battery.
    light: { type: PropTypes.Entity },
    // The particle effect entity associated with the battery.
    particleFx: { type: PropTypes.Entity },
  };

  private isCollected = false;
  private initialPosition!: Vec3;
  private bobTime = 0;

  override preStart() {
    // Listen for the trigger event on the specified trigger entity.
    if (this.props.trigger) {
      this.connectCodeBlockEvent(
        this.props.trigger,
        CodeBlockEvents.OnPlayerEnterTrigger,
        (player: Player) => {
          this.onBatteryCollected(player);
        }
      );
    } else {
      console.error("BatteryPickup: 'trigger' property is not set. The battery cannot be collected.");
    }

    // Connect to the world update event for continuous animation.
    this.connectLocalBroadcastEvent(World.onUpdate, (data) => {
      this.updateAnimation(data.deltaTime);
    });
  }

  override start() {
    // Store the initial position to calculate the bobbing offset from.
    this.initialPosition = this.entity.position.get();
    // Ensure the battery is visible and collidable at the start.
    this.entity.visible.set(true);
    this.entity.collidable.set(true);
  }

  private updateAnimation(deltaTime: number) {
    if (this.isCollected) return;

    // --- Rotation Logic ---
    const rotationAmount = this.props.rotationSpeed * deltaTime;
    const rotationDelta = Quaternion.fromAxisAngle(Vec3.up, rotationAmount);
    const currentRotation = this.entity.rotation.get();
    this.entity.rotation.set(rotationDelta.mul(currentRotation));

    // --- Bobbing Logic ---
    this.bobTime += deltaTime * this.props.bobSpeed;
    const bobOffset = Math.sin(this.bobTime) * this.props.bobHeight;
    const newPosition = this.initialPosition.add(new Vec3(0, bobOffset, 0));
    this.entity.position.set(newPosition);
  }

  private onBatteryCollected(player: Player) {
    // Prevent the battery from being collected multiple times.
    if (this.isCollected) {
      return;
    }
    this.isCollected = true;

    // Broadcast the network event to all clients with the number of shots to add.
    this.sendNetworkBroadcastEvent(addCameraShot, { shotsToAdd: this.props.shotsToAdd });

    // Play the pickup sound effect if it's assigned.
    this.props.pickupSound?.as(AudioGizmo)?.play();

    // Make the battery and its effects disappear and become non-collidable.
    this.entity.visible.set(false);
    this.entity.collidable.set(false);
    this.props.light?.visible.set(false);
    this.props.particleFx?.as(ParticleGizmo)?.stop();

    // Start a timer to respawn the battery after 30 seconds.
    this.async.setTimeout(() => {
      this.isCollected = false;
      this.entity.visible.set(true);
      this.entity.collidable.set(true);
      this.props.light?.visible.set(true);
      this.props.particleFx?.as(ParticleGizmo)?.play();
    }, 30000); // 30 seconds cooldown
  }
}

Component.register(BatteryPickup);