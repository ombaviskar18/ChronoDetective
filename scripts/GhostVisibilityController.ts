// MIT License - NEWAVE team and Meta's AI assistant
// GhostVisibilityController: Safe area zone where ghosts are repeld and not able to attack the player. 

import { Component, PropTypes, Entity, Player, CodeBlockEvents, Vec3 } from 'horizon/core';

/**
 * This script controls the visibility and position of three Reaper entities based on players entering or exiting a trigger.
 * When any player enters the trigger, all Reapers become invisible and are reset to their initial positions.
 * When the last player leaves the trigger, all Reapers become visible again and are reset to their initial positions.
 */
class GhostVisibilityController extends Component<typeof GhostVisibilityController> {
  static propsDefinition = {
    // References to the three Reaper entities to control.
    ghost1: { type: PropTypes.Entity },
    ghost2: { type: PropTypes.Entity },
    ghost3: { type: PropTypes.Entity },
  };

  // A counter to keep track of how many players are currently inside the trigger.
  private playersInTrigger: number = 0;
  // A map to store the initial positions of the Reaper entities.
  private initialPositions = new Map<Entity, Vec3>();

  override preStart() {
    // Connect to the OnPlayerEnterTrigger event. This will be called each time a player enters the trigger.
    this.connectCodeBlockEvent(
      this.entity,
      CodeBlockEvents.OnPlayerEnterTrigger,
      (player: Player) => this.handlePlayerEnter(player)
    );

    // Connect to the OnPlayerExitTrigger event. This will be called each time a player leaves the trigger.
    this.connectCodeBlockEvent(
      this.entity,
      CodeBlockEvents.OnPlayerExitTrigger,
      (player: Player) => this.handlePlayerExit(player)
    );
  }

  override start() {
    // Store the initial positions of the reapers if they are set.
    if (this.props.ghost1) {
      this.initialPositions.set(this.props.ghost1, this.props.ghost1.position.get());
    }
    if (this.props.ghost2) {
      this.initialPositions.set(this.props.ghost2, this.props.ghost2.position.get());
    }
    if (this.props.ghost3) {
      this.initialPositions.set(this.props.ghost3, this.props.ghost3.position.get());
    }
  }

  /**
   * Handles the logic when a player enters the trigger.
   * @param player The player who entered the trigger.
   */
  private handlePlayerEnter(player: Player) {
    // If this is the first player entering, make the Reapers invisible and reset their positions.
    if (this.playersInTrigger === 0) {
      this.setReapersVisibility(false);
      this.resetReaperPositions();
    }
    // Increment the count of players inside the trigger.
    this.playersInTrigger++;
  }

  /**
   * Handles the logic when a player exits the trigger.
   * @param player The player who exited the trigger.
   */
  private handlePlayerExit(player: Player) {
    // Decrement the count of players, ensuring it doesn't go below zero.
    this.playersInTrigger = Math.max(0, this.playersInTrigger - 1);

    // If this was the last player to leave, make the Reapers visible again and reset their positions.
    if (this.playersInTrigger === 0) {
      this.setReapersVisibility(true);
      this.resetReaperPositions();
    }
  }

  /**
   * Sets the visibility for all three Reaper entities.
   * @param isVisible The desired visibility state (true for visible, false for invisible).
   */
  private setReapersVisibility(isVisible: boolean) {
    this.initialPositions.forEach((pos, reaper) => {
      reaper.visible.set(isVisible);
    });
  }

  /**
   * Resets the position of each Reaper entity to its stored initial position.
   */
  private resetReaperPositions() {
    this.initialPositions.forEach((pos, reaper) => {
      reaper.position.set(pos);
    });
  }
}

// Register the component so it can be used in the world.
Component.register(GhostVisibilityController);