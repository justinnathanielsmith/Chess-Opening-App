
import React, { useEffect, useRef } from 'react';

declare global {
  interface Window {
    Chessboard: any;
    $: any;
  }
}

interface BoardViewProps {
  fen: string;
  orientation?: 'white' | 'black';
  onIntent: (intent: { type: 'USER_MOVE_ATTEMPTED'; source: string; target: string }) => void;
  onValidateMove?: (source: string, target: string) => boolean; // Returns true if legal and theoretical
  draggable?: boolean;
  lastMoveSquares?: { from: string; to: string } | null;
  arrows?: string[][]; // Custom arrows [from, to]
}

const BoardView: React.FC<BoardViewProps> = React.memo(({
  fen, 
  orientation = 'white', 
  onIntent,
  onValidateMove,
  draggable = true,
  lastMoveSquares,
  arrows = []
}) => {
  const boardId = useRef(`board-${Math.random().toString(36).substr(2, 9)}`);
  const boardInstance = useRef<any>(null);

  const intentRef = useRef(onIntent);
  const validateRef = useRef(onValidateMove);

  useEffect(() => {
    intentRef.current = onIntent;
    validateRef.current = onValidateMove;
  }, [onIntent, onValidateMove]);

  useEffect(() => {
    if (!window.Chessboard) return;

    const config = {
      position: fen,
      orientation: orientation,
      draggable: draggable,
      pieceTheme: 'https://chessboardjs.com/img/chesspieces/wikipedia/{piece}.png',
      onDrop: (source: string, target: string) => {
        // Immediate validation to provide 'snapback' feedback
        if (validateRef.current && !validateRef.current(source, target)) {
          // The intent is still sent so the reducer can play the error sound and update feedback
          if (intentRef.current) intentRef.current({ type: 'USER_MOVE_ATTEMPTED', source, target });
          return 'snapback';
        }
        
        if (intentRef.current) intentRef.current({ type: 'USER_MOVE_ATTEMPTED', source, target });
      },
      // Optimized speeds for professional "snappy" feel
      moveSpeed: 200,
      snapbackSpeed: 300,
      snapSpeed: 100,
      trashSpeed: 100
    };

    boardInstance.current = window.Chessboard(boardId.current, config);

    // Initial resize to ensure correct dimensions
    const timer = setTimeout(() => boardInstance.current?.resize(), 50);
    
    // Performance optimization: Resize observer for more efficient layout handling than window event
    const resizeObserver = new ResizeObserver(() => {
      boardInstance.current?.resize();
    });
    
    const el = document.getElementById(boardId.current);
    if (el) resizeObserver.observe(el);

    return () => {
      clearTimeout(timer);
      resizeObserver.disconnect();
      if (boardInstance.current) boardInstance.current.destroy();
    };
  }, []);

  useEffect(() => {
    if (boardInstance.current && boardInstance.current.position() !== fen) {
      // Use 'true' for animate flag for smoother sync
      boardInstance.current.position(fen, true);
    }
  }, [fen]);

  // Highlighting and Arrows - Optimized DOM selection
  useEffect(() => {
    const $ = window.$;
    if (!$) return;

    const board = $(`#${boardId.current}`);
    board.find('.square-55d63').removeClass('highlight-move hint-square');
    board.find('.custom-arrow').remove(); 

    if (lastMoveSquares) {
      board.find(`.square-${lastMoveSquares.from}`).addClass('highlight-move');
      board.find(`.square-${lastMoveSquares.to}`).addClass('highlight-move');
    }

    // Hint Visualization
    arrows.forEach(([from, to]) => {
        board.find(`.square-${from}`).addClass('hint-square');
        board.find(`.square-${to}`).append(
            `<div class="custom-arrow absolute inset-0 border-4 border-emerald-500/50 rounded-full animate-pulse pointer-events-none"></div>`
        );
    });
  }, [lastMoveSquares, arrows]);

  useEffect(() => {
    if (boardInstance.current) boardInstance.current.orientation(orientation);
  }, [orientation]);

  return (
    <div 
      id={boardId.current} 
      style={{ width: '100%', height: '100%' }} 
      className="touch-none chessboard-container relative select-none"
    />
  );
});

export default BoardView;
