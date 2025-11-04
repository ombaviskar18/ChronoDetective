// MIT License - NEWAVE team and Meta's AI assistant
// MonsterAI: Modular AI system for tracking and following players with smooth movement
// Features configurable naming, network synchronization, and trigger-based interactions
import {
  Component,
  PropTypes,
  Entity,
  Vec3,
  NetworkEvent,
  Player,
  AudioGizmo,
  Quaternion,
  CodeBlockEvents,
  SpawnPointGizmo,
} from 'horizon/core';

// --- Network events ---
export const DestroyBalloon = new NetworkEvent<{ id?: string }>('DestroyBalloon');          // optional payload
export const CameraFlash    = new NetworkEvent<{ position: Vec3 }>('cameraFlash');          // must match camera script
export const ReaperStateUpdate = new NetworkEvent<{ position: Vec3; rotation: Quaternion }>(
  'ReaperStateUpdate',
);

export class MonsterAI extends Component<typeof MonsterAI> {
  static propsDefinition = {
    movementSpeed:     { type: PropTypes.Number, default: 1.2 },
    rotationSpeed:     { type: PropTypes.Number, default: 5.0 },
    bobHeight:         { type: PropTypes.Number, default: 0.2 },
    bobSpeed:          { type: PropTypes.Number, default: 1.5 },
    flashResetRadius:  { type: PropTypes.Number, default: 1.5 },

    triggerGizmo:      { type: PropTypes.Entity },
    spawnPoint:        { type: PropTypes.Entity },
    laughSound:        { type: PropTypes.Entity },
    startSound:        { type: PropTypes.Entity },

    // Smoothing (you can tune these in-world)
    posLerpSpeed:      { type: PropTypes.Number, default: 10.0 }, // higher = snappier
    rotLerpSpeed:      { type: PropTypes.Number, default: 10.0 },
    snapDistance:      { type: PropTypes.Number, default: 1.0 },  // meters (snap when farther)
  };

  private isLaughOnCooldown = false;
  private bobTime = 0;

  private initialPosition: Vec3 | null = null;

  // Client-side smooth target (received from server)
  private targetPosition: Vec3 = new Vec3(0, 0, 0);
  private targetRotation: Quaternion = new Quaternion(0, 0, 0, 1); // identity

  override start() {
    // Destroy/reset from server
    this.connectNetworkEvent(this.entity, DestroyBalloon, () => this.handleDestroy());

    // Flash → reset to spawn if close
    this.connectNetworkBroadcastEvent(CameraFlash, (data) => {
      const myPos = this.entity.position.get();
      if (myPos.distance(data.position) <= this.props.flashResetRadius) {
        this.resetToStartPosition();
      }
    });

    // Player contact → teleport to spawn
    if (this.props.triggerGizmo) {
      this.connectCodeBlockEvent(
        this.props.triggerGizmo,
        CodeBlockEvents.OnPlayerEnterTrigger,
        (player: Player) => this.onPlayerContact(player),
      );
    } else {
      console.error("BalloonAI: 'triggerGizmo' prop is not set. Player contact will not be detected.");
    }

    // Receive server state on clients
    this.connectNetworkEvent(this.entity, ReaperStateUpdate, (data) => {
      this.targetPosition = data.position;
      this.targetRotation = data.rotation;
    });

    // Save initial transform
    this.initialPosition = this.entity.position.get();
    this.targetPosition  = this.initialPosition;
    this.targetRotation  = this.entity.rotation.get();

    if (!this.props.spawnPoint) {
      console.error("BalloonAI: 'spawnPoint' prop is not set. Player teleportation will not work.");
    }

    // SERVER: update movement and broadcast at ~30 Hz to reduce stepping
    if (this.entity.owner.get() === this.world.getServerPlayer()) {
      this.async.setInterval(() => {
        this.updateMovement(0.033); // simulate delta ~33ms
        this.sendNetworkEvent(this.entity, ReaperStateUpdate, {
          position: this.entity.position.get(),
          rotation: this.entity.rotation.get(),
        });
      }, 33);
    }
  }

  // CLIENT: smooth interpolation towards server target
  update(deltaTime: number) {
    // Only interpolate on clients (not on the server owner)
    if (this.entity.owner.get() === this.world.getServerPlayer()) return;

    const currentPosition = this.entity.position.get();
    const currentRotation = this.entity.rotation.get();

    // SNAP if far (after teleport/lag)
    const toTarget = Vec3.sub(this.targetPosition, currentPosition);
    if (toTarget.magnitudeSquared() > (this.props.snapDistance * this.props.snapDistance)) {
      this.entity.position.set(this.targetPosition);
      this.entity.rotation.set(this.targetRotation);
      return;
    }

    // Exponential smoothing (frame-rate independent): t = 1 - e^(-k * dt)
    const tPos = 1 - Math.exp(-this.props.posLerpSpeed * deltaTime);
    const tRot = 1 - Math.exp(-this.props.rotLerpSpeed * deltaTime);

    const newPosition = Vec3.lerp(currentPosition, this.targetPosition, tPos);
    const newRotation = Quaternion.slerp(currentRotation, this.targetRotation, tRot);

    this.entity.position.set(newPosition);
    this.entity.rotation.set(newRotation);
  }

  // ---- Server-side movement logic ----
  private findClosestPlayer(): Player | null {
    const players = this.world.getPlayers();
    if (players.length === 0) return null;

    let closest: Player | null = null;
    let bestDistSq = Infinity;
    const myPos = this.entity.position.get();

    for (const p of players) {
      const d2 = myPos.distanceSquared(p.position.get());
      if (d2 < bestDistSq) {
        bestDistSq = d2;
        closest = p;
      }
    }
    return closest;
  }

  private updateMovement(deltaTime: number) {
    if (!this.entity.visible.get()) return;

    const targetPlayer = this.findClosestPlayer();
    if (!targetPlayer) return;

    const myPos = this.entity.position.get();
    const playerPos = targetPlayer.position.get();

    // Laugh when close, with cooldown
    const dist = myPos.distance(playerPos);
    if (dist <= 5 && this.props.laughSound && !this.isLaughOnCooldown) {
      this.props.laughSound.position.set(myPos);
      this.props.laughSound.as(AudioGizmo)?.play();
      this.isLaughOnCooldown = true;
      this.async.setTimeout(() => (this.isLaughOnCooldown = false), 10_000);
    }

    // Bobbing
    this.bobTime += deltaTime * this.props.bobSpeed;
    const bobOffset = Math.sin(this.bobTime) * this.props.bobHeight;
    const finalTarget = new Vec3(playerPos.x, playerPos.y + bobOffset, playerPos.z);

    // Move toward player
    const dir = Vec3.sub(finalTarget, myPos).normalize();
    const step = Vec3.mul(dir, this.props.movementSpeed * deltaTime);
    this.entity.position.set(Vec3.add(myPos, step));

    // Rotate toward player
    const flatDir = new Vec3(finalTarget.x - myPos.x, 0, finalTarget.z - myPos.z);
    if (flatDir.magnitudeSquared() > 0.001) {
      const targetRot = Quaternion.lookRotation(flatDir, Vec3.up);
      const newRot = Quaternion.slerp(this.entity.rotation.get(), targetRot, deltaTime * this.props.rotationSpeed);
      this.entity.rotation.set(newRot);
    }
  }

  // ---- Helpers ----
  private resetToStartPosition() {
    if (this.initialPosition) {
      this.entity.position.set(this.initialPosition);
      this.targetPosition = this.initialPosition; // keep clients in sync
    }
  }

  private onPlayerContact(player: Player) {
    if (!this.props.spawnPoint) return;
    const gizmo = this.props.spawnPoint.as(SpawnPointGizmo);
    if (gizmo) gizmo.teleportPlayer(player);
    else console.error("BalloonAI: 'spawnPoint' entity is not a SpawnPointGizmo.");
  }

  private handleDestroy() {
    this.entity.visible.set(false);
    this.async.setTimeout(() => this.entity.visible.set(true), 5000);
  }
}

Component.register(MonsterAI);
