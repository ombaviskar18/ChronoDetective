import { Component, PropTypes, NetworkEvent, Quaternion, Vec3, World, EventSubscription } from 'horizon/core';

// Define the network event this component will listen for.
const PlayerEntered = new NetworkEvent('PlayerEntered');

export class PlatformRotator extends Component<typeof PlatformRotator> {
  static propsDefinition = {
    // The duration of the rotation in seconds.
    rotationDuration: { type: PropTypes.Number, default: 1.5 },
  };

  private isRotating: boolean = false;
  private rotationProgress: number = 0;
  private startRotation: Quaternion = Quaternion.one;
  private targetRotation: Quaternion = Quaternion.one;
  private updateSubscription: EventSubscription | null = null;

  override preStart() {
    // Listen for the 'PlayerEntered' network event to begin the rotation.
    this.connectNetworkEvent(this.entity, PlayerEntered, () => {
      this.beginRotation();
    });
  }

  override start() {
    // Initialization logic can be placed here if needed.
  }

  private beginRotation() {
    // Prevent starting a new rotation if one is already in progress.
    if (this.isRotating) {
      return;
    }

    this.isRotating = true;
    this.rotationProgress = 0;
    this.startRotation = this.entity.rotation.get();

    // Calculate the target rotation with the Y-axis at 0 degrees, preserving X and Z rotation.
    const currentEuler = this.startRotation.toEuler();
    const targetEuler = new Vec3(currentEuler.x, 0, currentEuler.z);
    this.targetRotation = Quaternion.fromEuler(targetEuler);

    // Connect to the world's update loop to animate the rotation.
    if (!this.updateSubscription) {
      this.updateSubscription = this.connectLocalBroadcastEvent(
        World.onUpdate,
        (data) => this.updateRotation(data.deltaTime)
      );
    }
  }

  private updateRotation(deltaTime: number) {
    if (!this.isRotating) {
      return;
    }

    // Update the progress of the rotation.
    this.rotationProgress += deltaTime / this.props.rotationDuration;
    const clampedProgress = Math.min(this.rotationProgress, 1.0);

    // Spherically interpolate between the start and target rotations for a smooth effect.
    const newRotation = Quaternion.slerp(this.startRotation, this.targetRotation, clampedProgress);
    this.entity.rotation.set(newRotation);

    // Once the rotation is complete, stop the update loop.
    if (clampedProgress >= 1.0) {
      this.isRotating = false;
      if (this.updateSubscription) {
        this.updateSubscription.disconnect();
        this.updateSubscription = null;
      }
    }
  }

  override dispose() {
    // Ensure the update subscription is disconnected when the component is destroyed.
    if (this.updateSubscription) {
      this.updateSubscription.disconnect();
      this.updateSubscription = null;
    }
  }
}

Component.register(PlatformRotator);