import { Component } from 'horizon/core';
import { Npc } from 'horizon/npc';

class Sofia extends Component<typeof Sofia>{
  static propsDefinition = {
  };

  start() {
    // Configures the NPC to introduce itself when initialized.
    // For more details and examples go to:
    // https://developers.meta.com/horizon-worlds/learn/documentation/desktop-editor/npcs/ai-speech-npcs/ai-speech-npcs-overview
    const npc = this.entity.as(Npc);
    npc.conversation!.elicitResponse('Introduce yourself to player')
      .catch(err => console.error(err.message));
  }
}
Component.register(Sofia);