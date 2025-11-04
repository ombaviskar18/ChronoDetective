import { Component, PropTypes, Entity, CodeBlockEvents, Player } from "horizon/core";

// This is a forward declaration for the ScoreManager component.
// It tells TypeScript that a class named ScoreManager exists in another script
// and has a public method called 'increaseScore'.
declare class ScoreManager extends Component {
  public increaseScore(amount: number): void;
  start(): void;
}

class ScoreTrigger extends Component<typeof ScoreTrigger> {
  static propsDefinition = {
    // The entity that has the ScoreManager component attached.
    scoreManager: { type: PropTypes.Entity },
    // The number of points to award when the trigger is entered.
    points: { type: PropTypes.Number, default: 10 },
  };

  override preStart() {
    // Listen for the event when a player enters the trigger this script is on.
    this.connectCodeBlockEvent(
      this.entity,
      CodeBlockEvents.OnPlayerEnterTrigger,
      (player: Player) => {
        this.onPlayerEnter(player);
      }
    );
  }

  override start() {
    // Initialization logic can be placed here if needed.
  }

  private onPlayerEnter(player: Player) {
    if (!this.props.scoreManager) {
      console.warn("ScoreTrigger: The 'scoreManager' property is not set.");
      return;
    }

    // Attempt to get the ScoreManager component from the specified entity.
    const scoreManagerComponent = this.props.scoreManager.getComponents(ScoreManager)[0];

    if (scoreManagerComponent) {
      // If the component is found, call its public 'increaseScore' method.
      scoreManagerComponent.increaseScore(this.props.points);
    } else {
      console.warn("ScoreTrigger: Could not find a 'ScoreManager' component on the assigned entity.");
    }
  }
}

Component.register(ScoreTrigger);