
import { useReducer, useEffect } from 'react';
import { Chess, Move } from 'chess.js';
import { OpeningRepertoire, OpeningNode, MasteryData } from '../types';
import { INITIAL_FEN } from '../constants';
import { audioService } from '../services/audioService';
import { storageService } from '../services/storageService';

export interface FeedbackState {
  message: string;
  type: 'info' | 'error' | 'success' | 'warning' | 'deviation';
  theoryNote?: string;
  hint?: string;
  evaluation?: string;
}

export interface TrainerState {
  fen: string;
  repertoire: OpeningRepertoire;
  currentNode: OpeningNode;
  isPlayerTurn: boolean;
  feedback: FeedbackState;
  history: string[];
  lastMoveSquares: { from: string; to: string } | null;
  isMuted: boolean;
  isComplete: boolean;
  arrows: string[][];
  missteps: number;
}

export type TrainerIntent =
  | { type: 'MOVE_ATTEMPTED'; source: string; target: string }
  | { type: 'BOT_MOVE_EXECUTED' }
  | { type: 'SESSION_COMPLETED' }
  | { type: 'RESET'; repertoire?: OpeningRepertoire }
  | { type: 'SET_FEN'; fen: string }
  | { type: 'FORGET_PROGRESS'; id: string }
  | { type: 'UNDO' }
  | { type: 'TOGGLE_MUTE' }
  | { type: 'SHOW_HINT' }
  | { type: 'EVALUATION_RECEIVED'; score: string };

const findMoveInNode = (node: OpeningNode, moveSan: string): OpeningNode | null => {
  if (node.next?.san === moveSan) return node.next;
  if (node.variations) {
    for (const variation of node.variations) {
      if (variation.san === moveSan) return variation;
    }
  }
  return null;
};

const selectBotResponse = (node: OpeningNode): OpeningNode | null => {
  const options: OpeningNode[] = [];
  if (node.next) options.push(node.next);
  if (node.variations) options.push(...node.variations);
  if (options.length === 0) return null;
  return options[Math.floor(Math.random() * options.length)];
};

const createInitialState = (repertoire: OpeningRepertoire, isMuted: boolean = false): TrainerState => {
  const isPlayerWhite = repertoire.playerColor === 'w';
  return {
    fen: INITIAL_FEN,
    repertoire,
    currentNode: repertoire.root,
    isPlayerTurn: isPlayerWhite,
    feedback: { 
      message: isPlayerWhite ? "White to Move" : "Awaiting White's Entry...", 
      type: 'info',
      theoryNote: repertoire.root.comment
    },
    history: [],
    lastMoveSquares: null,
    isMuted,
    isComplete: false,
    arrows: repertoire.root.arrows || [],
    missteps: 0
  };
};

function trainerReducer(state: TrainerState, action: TrainerIntent): TrainerState {
  switch (action.type) {
    case 'MOVE_ATTEMPTED': {
      // ⚡ Bolt: Lazily initialize Chess(fen) only in actions that require chess logic.
      // Impact: Reduces main-thread blocking by avoiding expensive parsing on every reducer call (e.g. TOGGLE_MUTE).
      const game = new Chess(state.fen);
      const { source, target } = action;
      let move: Move;
      try {
        move = game.move({ from: source, to: target, promotion: 'q' });
      } catch (e) {
        audioService.play('ERROR');
        return state;
      }
      
      const matchedNode = findMoveInNode(state.currentNode, move.san);
      
      if (!matchedNode) {
        audioService.play('ERROR');
        const expected = state.currentNode.next?.san || (state.currentNode.variations?.[0]?.san);
        return {
          ...state,
          missteps: state.missteps + 1,
          feedback: { 
            message: `Structural Deviation: ${move.san}`, 
            type: 'deviation',
            hint: expected ? `Theoretical line suggests: ${expected}` : "End of theoretical database.",
            evaluation: 'Calculating...'
          }
        };
      }

      const isComplete = !matchedNode.next && (!matchedNode.variations || matchedNode.variations.length === 0);
      if (isComplete) audioService.play('COMPLETE');
      else audioService.play(move.captured ? 'CAPTURE' : 'SUCCESS');

      return {
        ...state,
        fen: game.fen(),
        history: [...state.history, move.san],
        currentNode: matchedNode,
        lastMoveSquares: { from: move.from, to: move.to },
        isPlayerTurn: false,
        isComplete,
        arrows: matchedNode.arrows || [],
        feedback: { 
          message: isComplete ? "Theoretical Mastery Achieved" : "Optimal Candidate Confirmed", 
          type: 'success',
          theoryNote: matchedNode.comment
        }
      };
    }

    case 'BOT_MOVE_EXECUTED': {
      // ⚡ Bolt: Lazily initialize Chess(fen) only in actions that require chess logic.
      // Impact: Reduces main-thread blocking by avoiding expensive parsing on every reducer call (e.g. TOGGLE_MUTE).
      const game = new Chess(state.fen);
      const nextNode = selectBotResponse(state.currentNode);
      if (!nextNode) return { ...state, isComplete: true };

      game.move(nextNode.san);
      const isCompleteAfterBot = !nextNode.next && (!nextNode.variations || nextNode.variations.length === 0);

      audioService.play(game.history().length % 2 === 0 ? 'MOVE' : 'CAPTURE');

      return {
        ...state,
        fen: game.fen(),
        history: [...state.history, nextNode.san],
        currentNode: nextNode,
        lastMoveSquares: null,
        isPlayerTurn: true,
        isComplete: isCompleteAfterBot,
        arrows: nextNode.arrows || [],
        feedback: { 
          message: isCompleteAfterBot ? "Repertoire Cycle Complete" : `Response: ${nextNode.san}`, 
          type: 'info',
          theoryNote: nextNode.comment
        }
      };
    }

    case 'SET_FEN': {
      const tempGame = new Chess();
      try {
        tempGame.load(action.fen);
      } catch (e) {
        return state;
      }

      const isPlayerTurn = tempGame.turn() === state.repertoire.playerColor;
      
      return {
        ...state,
        fen: action.fen,
        history: [], // History is cleared as we've jumped to a new state
        currentNode: state.repertoire.root, // Reset to root; subsequent moves may trigger deviation
        isPlayerTurn,
        isComplete: false,
        lastMoveSquares: null,
        arrows: [],
        feedback: {
          message: "Positional Injection Successful",
          type: 'warning',
          theoryNote: "Board synchronized to external FEN. Theoretical tracking reset to root."
        }
      };
    }

    case 'EVALUATION_RECEIVED': {
      return {
        ...state,
        feedback: {
          ...state.feedback,
          evaluation: action.score
        }
      };
    }

    case 'SHOW_HINT': {
      if (state.isComplete || !state.isPlayerTurn) return state;

      // ⚡ Bolt: Lazily initialize Chess(fen) only in actions that require chess logic.
      // Impact: Reduces main-thread blocking by avoiding expensive parsing on every reducer call (e.g. TOGGLE_MUTE).
      const game = new Chess(state.fen);
      const potentialMoves: string[] = [];
      if (state.currentNode.next) potentialMoves.push(state.currentNode.next.san);
      if (state.currentNode.variations) {
        potentialMoves.push(...state.currentNode.variations.map(v => v.san));
      }

      const hintArrows = potentialMoves.map(san => {
        try {
          const move = game.move(san);
          game.undo();
          return move ? [move.from as string, move.to as string] : null;
        } catch (e) {
          return null;
        }
      }).filter((a): a is string[] => a !== null);

      return {
        ...state,
        arrows: hintArrows,
        feedback: {
          ...state.feedback,
          message: "Theoretical Path Visualized",
          type: 'warning'
        }
      };
    }

    case 'UNDO': {
      if (state.history.length === 0) return state;
      
      const newHistory = [...state.history];
      newHistory.pop();
      
      const newGame = new Chess();
      let nodeCursor = state.repertoire.root;
      
      for (const san of newHistory) {
        newGame.move(san);
        const next = findMoveInNode(nodeCursor, san);
        if (next) nodeCursor = next;
      }

      const playerColor = state.repertoire.playerColor;
      const isPlayerTurn = newGame.turn() === playerColor;

      return {
        ...state,
        fen: newGame.fen(),
        history: newHistory,
        currentNode: nodeCursor,
        lastMoveSquares: null,
        isPlayerTurn,
        isComplete: false,
        arrows: nodeCursor.arrows || [],
        feedback: {
          message: "Tactical Regression Initiated",
          type: 'info',
          theoryNote: nodeCursor.comment
        }
      };
    }

    case 'SESSION_COMPLETED':
      storageService.saveSession(state.repertoire.id, state.missteps);
      return state;

    case 'FORGET_PROGRESS':
      storageService.forgetProgress(action.id);
      return state;

    case 'TOGGLE_MUTE':
      audioService.setMute(!state.isMuted);
      return { ...state, isMuted: !state.isMuted };

    case 'RESET':
      return createInitialState(action.repertoire || state.repertoire, state.isMuted);

    default:
      return state;
  }
}

export function useOpeningTrainer(repertoire: OpeningRepertoire) {
  const [state, dispatch] = useReducer(trainerReducer, createInitialState(repertoire));

  useEffect(() => {
    dispatch({ type: 'RESET', repertoire });
  }, [repertoire]);

  useEffect(() => {
    if (state.isComplete) {
      dispatch({ type: 'SESSION_COMPLETED' });
    }
  }, [state.isComplete]);

  useEffect(() => {
    if (!state.isPlayerTurn && !state.isComplete) {
      // Faster response timing for snappier feedback loop (400ms - 800ms)
      const delay = 400 + Math.random() * 400;
      const timer = setTimeout(() => {
        dispatch({ type: 'BOT_MOVE_EXECUTED' });
      }, delay);
      return () => clearTimeout(timer);
    }
  }, [state.isPlayerTurn, state.isComplete, state.currentNode]);

  return { state, dispatch };
}
