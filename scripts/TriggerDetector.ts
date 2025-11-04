import { Component, PropTypes, Entity, Player, NetworkEvent, CodeBlockEvents } from 'horizon/core';

// Define the network events to be sent.
const PlayerEntered = new NetworkEvent('PlayerEntered');
const PlayerExited = new NetworkEvent('PlayerExited');

export class TriggerDetector extends Component<typeof TriggerDetector> {
  static propsDefinition = {
    // The entity that will receive the network events.
    targetEntity: { type: PropTypes.Entity }
  };

  // A set to keep track of the IDs of players currently inside the trigger.
  private playersInTrigger = new Set<number>();

  override preStart() {
    // Listen for a player entering the trigger.
    this.connectCodeBlockEvent(
      this.entity,
      CodeBlockEvents.OnPlayerEnterTrigger,
      (player: Player) => {
        this.handlePlayerEnter(player);
      }
    );

    // Listen for a player exiting the trigger.
    this.connectCodeBlockEvent(
      this.entity,
      CodeBlockEvents.OnPlayerExitTrigger,
      (player: Player) => {
        this.handlePlayerExit(player);
      }
    );
  }

  override start() {
    // Initialization logic can go here.
  }

  private handlePlayerEnter(player: Player) {
    // If this is the first player entering the trigger, send the event.
    if (this.playersInTrigger.size === 0 && this.props.targetEntity) {
      this.sendNetworkEvent(this.props.targetEntity, PlayerEntered, {});
      console.log(`First player (${player.name.get()}) entered trigger, sending PlayerEntered event.`);
    }

    // Add the player to our tracking set.
    this.playersInTrigger.add(player.id);
  }

  private handlePlayerExit(player: Player) {
    // Remove the player from our tracking set.
    this.playersInTrigger.delete(player.id);

    // If this was the last player to leave, send the exit event.
    if (this.playersInTrigger.size === 0 && this.props.targetEntity) {
      this.sendNetworkEvent(this.props.targetEntity, PlayerExited, {});
      console.log(`Last player (${player.name.get()}) exited trigger, sending PlayerExited event.`);
    }
  }
}

Component.register(TriggerDetector);