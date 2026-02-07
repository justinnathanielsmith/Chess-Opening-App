
export interface OpeningNode {
  san: string;
  comment?: string;
  next?: OpeningNode; // Primary response
  variations?: OpeningNode[]; // Alternative responses
  arrows?: string[][]; // Array of [from, to] square pairs for visual hints
  weight?: number; // For bot randomness
}

export interface OpeningRepertoire {
  id: string; // Unique identifier for tracking
  name: string;
  description: string;
  playerColor: 'w' | 'b';
  root: OpeningNode; // The starting node
}

export interface MasteryData {
  id: string;
  successCount: number;
  totalAttempts: number;
  lastAttempt: number;
  strengthScore: number;
  bestMissteps: number | null;
}

export interface GameStatus {
  message: string;
  type: 'info' | 'success' | 'error' | 'warning' | 'deviation';
}

export enum GamePhase {
  Start = 'START',
  Active = 'ACTIVE',
  Complete = 'COMPLETE',
}
