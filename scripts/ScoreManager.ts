import { Component, PropTypes, Entity, TextGizmo } from "horizon/core";

class ScoreManager extends Component<typeof ScoreManager> {
  static propsDefinition = {
    scoreboard: { type: PropTypes.Entity },
  };

  private score: number = 0;

  override start() {
    this.updateScoreboard();
  }

  public increaseScore(amount: number) {
    this.score += amount;
    this.updateScoreboard();
  }

  private updateScoreboard() {
    const textGizmo = this.props.scoreboard?.as(TextGizmo);
    if (textGizmo) {
      textGizmo.text.set(`Score: ${this.score}`);
    } else {
      console.warn("ScoreManager: scoreboard property is not a valid TextGizmo.");
    }
  }
}

Component.register(ScoreManager);