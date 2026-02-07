
import { Chess } from 'chess.js';
import { OpeningNode, OpeningRepertoire } from '../types';

/**
 * Parses a PGN string and converts it into a linked tree of OpeningNodes.
 * Handles primary line extraction and comment preservation.
 */
export function parsePgnToRepertoire(
  pgn: string, 
  name: string, 
  playerColor: 'w' | 'b',
  description: string = "Custom theoretical sequence imported via PGN."
): OpeningRepertoire | null {
  const game = new Chess();
  try {
    // chess.js is highly robust for standard PGN formats
    // FIX: loadPgn returns void in recent versions, so we rely on the catch block for errors.
    game.loadPgn(pgn);
  } catch (e) {
    console.error("PGN Parsing error", e);
    return null;
  }

  const history = game.history({ verbose: true });
  if (history.length === 0) return null;

  const root: OpeningNode = { san: 'root' };
  let current = root;

  // Reconstruct the linear path from the PGN history
  // FIX: The Move object returned by history() does not contain comments.
  // We use a temporary Chess instance to traverse the moves and extract comments using getComment().
  const tempGame = new Chess();
  for (const move of history) {
    tempGame.move(move.san);
    const comment = tempGame.getComment();
    const newNode: OpeningNode = {
      san: move.san,
      comment: comment || undefined 
    };
    current.next = newNode;
    current = newNode;
  }

  return {
    id: `custom_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
    name,
    description,
    playerColor,
    root
  };
}
