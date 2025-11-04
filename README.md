# ChronoDetective

<div align="center">
  <img src="cd.png" alt="ChronoDetective Logo" width="600"/>
</div>

## 🕵️ About the Game

**ChronoDetective** is an immersive mystery-solving experience built for Meta Horizon Worlds. Step into the shoes of a detective and solve a complex murder case by collecting clues, interrogating suspects, and piecing together the evidence.

### Game Features

- **🔍 Clue Collection System**: Search for and collect 7 different clues scattered throughout the crime scene
  - Knife
  - Blood Cloth
  - Photo Frame
  - Letter
  - Broken Glass
  - Broken Pot
  - Dead Body

- **💬 NPC Interactions**: Interrogate three key suspects
  - **Sofia**: A key witness with crucial information
  - **Jack**: Another person of interest
  - **Justin**: The one who discovered the crime

- **❓ Multiple Choice Questions**: Answer 8 challenging questions to solve the case
  1. What was the source of the loud crack Justin heard?
  2. Where was Sofia during the murder?
  3. What object was stolen?
  4. What was the murder weapon?
  5. Who found the body?
  6. Where was Jack during the murder?
  7. Who is lying about their alibi?
  8. Who killed Lisa (Mrs. Sterling)?

- **🎮 Interactive Elements**:
  - Doors that open/close based on triggers
  - Score management system
  - Item pickup mechanics
  - Proximity-based audio triggers
  - Monster AI for added suspense
  - Ghost visibility controls

<div align="center">
  <img src="qr.png" alt="QR Code" width="300"/>
</div>

## 🛠️ Technical Details

### Project Structure

```
├── scripts/              # Main game scripts
│   ├── Case_Solver.ts   # Core case solving logic
│   ├── ClueManager.ts   # Clue collection management
│   ├── Clue_Collector.ts # Individual clue collection
│   ├── Door.ts          # Interactive door system
│   └── ...              # Additional game components
├── editor_scripts/      # Editor-specific scripts
└── scripts/types/       # TypeScript type definitions
```

### Technology Stack

- **TypeScript 4.7.4**
- **Meta Horizon Worlds SDK**
- **Horizon Core API**
- **Horizon UI Components**

### Key Components

- `Case_Solver.ts` - Main game logic for solving the mystery
- `ClueManager.ts` - Manages clue collection and unlocks
- `Door.ts` - Animated door system with trigger-based opening
- `ScoreManager.ts` - Tracks player score
- `MonsterAI.ts` - AI behavior for in-game entities
- Various UI components for interactive panels and buttons

## 🚀 Getting Started

### Prerequisites

- Meta Horizon Worlds Desktop Editor
- Node.js and Yarn (for development)

### Installation

1. Clone this repository:
   ```bash
   git clone https://github.com/ombaviskar18/ChronoDetective.git
   cd ChronoDetective
   ```

2. Install dependencies:
   ```bash
   cd scripts
   yarn install
   
   cd ../editor_scripts
   yarn install
   ```

3. Open the project in Meta Horizon Worlds Desktop Editor

## 📝 Script Usage

### Adding Components to Your World

1. **Case Solver**: Add a Case_Solver component to your main game entity
2. **Clue Collectors**: Add Clue_Collector components to clue entities
3. **Doors**: Add Door component to door entities with appropriate triggers
4. **NPCs**: Configure NPC entities with Sofia, Jack, and Justin scripts

### Configuration

Each component has configurable properties in the Horizon Editor:
- Door rotation speed
- Clue collection requirements
- Score values
- Trigger zones

## 🎯 Gameplay Flow

1. **Explore** the crime scene
2. **Collect** all 7 clues
3. **Interrogate** the NPCs (Sofia, Jack, Justin)
4. **Answer** the 8 multiple-choice questions
5. **Solve** the mystery and identify the killer!

## 📄 License

This project is open source and available for educational purposes.

## 👤 Author

**Om Baviskar**

---

<div align="center">
  <p>Built with ❤️ for Meta Horizon Worlds</p>
</div>

