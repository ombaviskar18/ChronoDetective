// MIT License - NEWAVE team and Meta's AI assistant
// CameraFlashEffect: Old vintage camera that allows users to flash and repel enemies, also it lights the way ahead. 

import { Component, PropTypes, DynamicLightGizmo, AudioGizmo, CodeBlockEvents, Player, EventSubscription, Vec3, NetworkEvent, TextGizmo, Color } from 'horizon/core';

// Define the network event for adding a camera shot, now with a payload.
const addCameraShot = new NetworkEvent<{ shotsToAdd: number }>('addCameraShot');
// Define the network event for the camera flash and export it so other scripts can listen.
export const cameraFlash = new NetworkEvent<{ position: Vec3; forward: Vec3 }>('cameraFlash');

/**
 * This component creates a camera flash effect. When attached to a grabbable camera entity,
 * it listens for the index trigger press. On trigger, it activates a specified light entity,
 * creating a bright flash that flickers and then fades out. An optional sound effect
 * can also be played. After the number of shots is reached, subsequent trigger presses will play an
 * 'empty' sound until the camera is released and re-grabbed.
 */
class CameraFlashEffect extends Component<typeof CameraFlashEffect> {
  static propsDefinition = {
    // The light entity to use for the flash effect.
    light: { type: PropTypes.Entity },
    // An optional sound gizmo to play when the flash is triggered.
    soundEffect: { type: PropTypes.Entity },
    // An optional sound gizmo to play when the flash is on cooldown.
    emptySound: { type: PropTypes.Entity },
    // The number of times the flash can be triggered before needing a reset.
    numberOfShots: { type: PropTypes.Number, default: 1 },
    // A reference to a TextGizmo for displaying the shot count.
    ammoDisplay: { type: PropTypes.Entity },
  };

  private isFlashing = false;
  private shotsTaken = 0; // Tracks how many times the flash has been used.
  private availableShots = 0; // Tracks the current capacity of shots.
  private triggerSubscription: EventSubscription | null = null;

  override preStart() {
    // Listen for when the camera is grabbed or released.
    this.connectCodeBlockEvent(this.entity, CodeBlockEvents.OnGrabStart, this.onGrabStart.bind(this));
    this.connectCodeBlockEvent(this.entity, CodeBlockEvents.OnGrabEnd, this.onGrabEnd.bind(this));

    // Listen for the event to add camera shots and increment the available shots.
    this.connectNetworkBroadcastEvent(addCameraShot, (data) => {
      this.availableShots += data.shotsToAdd;
      this.updateAmmoDisplay();
    });
  }

  override start() {
    // Initialize the number of available shots from the component property.
    this.availableShots = this.props.numberOfShots;
    this.updateAmmoDisplay();
  }

  // When the camera is grabbed, start listening for the trigger press and reset flash state.
  private onGrabStart(isRightHand: boolean, player: Player) {
    this.shotsTaken = 0; // Reset shot count on grab
    this.updateAmmoDisplay();
    if (!this.triggerSubscription) {
      this.triggerSubscription = this.connectCodeBlockEvent(
        this.entity,
        CodeBlockEvents.OnIndexTriggerDown,
        this.triggerFlash.bind(this)
      );
    }
  }

  // When the camera is released, stop listening for the trigger press.
  private onGrabEnd(player: Player) {
    this.triggerSubscription?.disconnect();
    this.triggerSubscription = null;
  }

  // Activates the flash effect or plays the empty sound.
  private triggerFlash() {
    if (this.isFlashing || !this.props.light) {
      return;
    }

    // If the number of shots has been reached, play the empty sound.
    if (this.shotsTaken >= this.availableShots) {
      this.props.emptySound?.as(AudioGizmo)?.play();
      return;
    }

    this.isFlashing = true;
    this.shotsTaken++; // Increment the shot counter.
    this.updateAmmoDisplay();
    const light = this.props.light.as(DynamicLightGizmo);
    if (!light) {
      console.error("CameraFlashEffect: 'light' prop is not a DynamicLightGizmo.");
      this.isFlashing = false;
      return;
    }

    // Play the sound effect if provided.
    this.props.soundEffect?.as(AudioGizmo)?.play();
    this.sendNetworkBroadcastEvent(cameraFlash, { position: this.entity.position.get(), forward: this.entity.forward.get() });

    // --- Flash Sequence ---
    light.enabled.set(true);
    light.intensity.set(10); // Initial bright flash

    // Flicker effect: briefly dim the light then make it bright again.
    this.async.setTimeout(() => {
      light.intensity.set(5);
    }, 50);

    this.async.setTimeout(() => {
      light.intensity.set(10);
      this.startFade(light); // Begin the fade out after the flicker.
    }, 100);
  }

  // Fades the light intensity to zero over a set duration.
  private startFade(light: DynamicLightGizmo) {
    const fadeDuration = 750; // Total fade duration in milliseconds.
    const intervalTime = 50;  // How often to update the intensity.
    const totalSteps = fadeDuration / intervalTime;
    const intensityStep = 10 / totalSteps;
    let currentStep = 0;

    const fadeInterval = this.async.setInterval(() => {
      currentStep++;
      const newIntensity = Math.max(0, 10 - (currentStep * intensityStep));
      light.intensity.set(newIntensity);

      // When the fade is complete, clean up.
      if (currentStep >= totalSteps) {
        this.async.clearInterval(fadeInterval);
        light.enabled.set(false);
        this.isFlashing = false;
      }
    }, intervalTime);
  }

  private updateAmmoDisplay() {
    const ammoDisplay = this.props.ammoDisplay?.as(TextGizmo);
    if (ammoDisplay) {
      const remainingShots = this.availableShots - this.shotsTaken;
      ammoDisplay.text.set(remainingShots.toString());
      const color = remainingShots <= 0 ? Color.red : Color.white;
      ammoDisplay.color.set(color);
    }
  }
}

Component.register(CameraFlashEffect);