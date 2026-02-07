AI Agents Architecture: Chess Opening Trainer
This document outlines the specialized agents responsible for game logic, move evaluation, and pedagogical feedback.

1. The Arbiter (Logic Agent)
Engine: chess.js

Responsibility: The single source of truth for the game state.

Key Tasks:

Validating move legality.

Tracking FEN and PGN history.

Detecting game-ending conditions (Checkmate, Draw).

Interface: Receives UCI/SAN strings; returns boolean validity and updated game state.

2. The Coach (Repertoire Agent)
Engine: Custom Logic / JSON Repertoire

Responsibility: Comparing user input against the "Golden Path" of the chosen opening.

Behaviors:

Validation: Compares the move to the openingRepertoire object.

Feedback: Provides "Hint" text when the user is stuck (e.g., "In the Ruy Lopez, we want to pressure the knight on c6").

Branching: Decides which response Black plays if the repertoire has multiple variations.

3. The Grandmaster (Evaluation Agent)
Engine: Stockfish.js (WASM)

Responsibility: Calculating move quality when the user deviates from the repertoire.

Configuration:

Depth: 15-20 (to balance speed and accuracy).

Threads: 1-2 (to avoid freezing the browser UI).

Task: If a user makes a "wrong" move that is still technically strong, the Grandmaster calculates the evaluation score (+1.2, −0.5, etc.) to tell the user why it wasn't the preferred repertoire move.

Agent Interaction Flow
User Input: User drags Piece A→B on Chessground.

Arbiter Check: Arbiter confirms if the move is legal.

Coach Check: Coach checks if the move matches the openingRepertoire.

Match: Coach triggers the opponent's next move.

Mismatch: Grandmaster evaluates the error severity.

UI Update: The board reflects the final state and displays feedback text.

Configuration Specs
Agent	Latency Target	Memory Usage
Arbiter	< 1ms	Negligible
Coach	< 5ms	Low (JSON lookup)
Grandmaster	500ms - 2s	High (WASM/RAM)
