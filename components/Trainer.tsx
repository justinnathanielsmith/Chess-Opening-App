
import React, { useEffect, useState, useCallback } from 'react';
import { Chess } from 'chess.js';
import { REPERTOIRES, VIENNA_GAMBIT } from '../constants';
import { useOpeningTrainer } from '../hooks/useOpeningTrainer';
import { useStockfish } from '../hooks/useStockfish';
import { audioService } from '../services/audioService';
import { OpeningRepertoire, OpeningNode } from '../types';
import MoveHistory from './MoveHistory';
import FeedbackPanel from './FeedbackPanel';
import BoardView from './BoardView';
import MasteryDashboard from './MasteryDashboard';
import { RefreshCcw, Undo2, Volume2, VolumeX, X, Target, Hash, BarChart3, Activity, User, Cpu, Lightbulb, Terminal, ChevronRight } from 'lucide-react';
import confetti from 'canvas-confetti';

const OpeningTrainer: React.FC = () => {
  const [activeRepertoire, setActiveRepertoire] = useState<OpeningRepertoire>(VIENNA_GAMBIT);
  const { state, dispatch } = useOpeningTrainer(activeRepertoire);
  const { evaluate } = useStockfish();
  const [view, setView] = useState<'TRAINER' | 'LIBRARY'>('TRAINER');
  const [fenInput, setFenInput] = useState('');
  const [isFenError, setIsFenError] = useState(false);

  const currentTurn = state.isPlayerTurn 
    ? activeRepertoire.playerColor 
    : (activeRepertoire.playerColor === 'w' ? 'b' : 'w');

  useEffect(() => {
    const unlockAudio = () => {
      audioService.initialize();
      window.removeEventListener('mousedown', unlockAudio);
    };
    window.addEventListener('mousedown', unlockAudio);
    return () => window.removeEventListener('mousedown', unlockAudio);
  }, []);

  useEffect(() => {
    if (state.isComplete) {
      confetti({
        particleCount: 100,
        spread: 50,
        origin: { y: 0.6 },
        colors: ['#10b981', '#f5f5f4'],
        gravity: 1.5
      });
    }
  }, [state.isComplete]);

  // Evaluate deviation with Stockfish
  useEffect(() => {
    if (state.feedback.type === 'deviation' && state.feedback.evaluation === 'Calculating...') {
      const runEval = async () => {
        const score = await evaluate(state.fen);
        dispatch({ type: 'EVALUATION_RECEIVED', score });
      };
      runEval();
    }
  }, [state.feedback.type, state.feedback.evaluation, state.fen, evaluate]);

  const handleBoardIntent = useCallback((intent: { type: 'USER_MOVE_ATTEMPTED'; source: string; target: string }) => {
    dispatch({ type: 'MOVE_ATTEMPTED', source: intent.source, target: intent.target });
  }, [dispatch]);

  const validateMove = useCallback((source: string, target: string): boolean => {
    const game = new Chess(state.fen);
    let move;
    try {
      move = game.move({ from: source, to: target, promotion: 'q' });
    } catch (e) {
      return false; 
    }

    const node = state.currentNode;
    const isTheoretical = (node.next?.san === move.san) || 
      (node.variations?.some(v => v.san === move.san) ?? false);

    return isTheoretical;
  }, [state.fen, state.currentNode]);

  const handleFenSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const chess = new Chess();
    try {
      chess.load(fenInput);
      dispatch({ type: 'SET_FEN', fen: fenInput });
      setIsFenError(false);
      setFenInput('');
    } catch (err) {
      setIsFenError(true);
      setTimeout(() => setIsFenError(false), 2000);
    }
  };

  return (
    <div className="w-full max-w-[440px] flex flex-col gap-6 animate-in fade-in duration-700">
      {view === 'LIBRARY' && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-stone-950/95 backdrop-blur-md animate-in fade-in duration-500">
          <div className="bg-stone-900 border border-stone-800 rounded-sm w-full max-w-lg max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-stone-800 flex items-center justify-between bg-stone-950/50">
              <div className="flex items-center gap-3">
                 <BarChart3 className="w-4 h-4 text-emerald-500" />
                 <span className="text-[9px] font-black uppercase tracking-[0.4em] text-stone-400">Theory Repository</span>
              </div>
              <button onClick={() => setView('TRAINER')} className="text-stone-500 hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6">
              <MasteryDashboard onSelect={(rep) => { setActiveRepertoire(rep); setView('TRAINER'); }} />
            </div>
          </div>
        </div>
      )}

      {/* Turn Indicator System */}
      <div className="flex items-center justify-between px-1 h-16">
        <div className="flex items-center gap-4">
          <div className="p-2.5 border border-stone-800 bg-stone-900 shadow-sm">
            {activeRepertoire.playerColor === 'w' ? <User className="w-4 h-4 text-stone-300" /> : <Cpu className="w-4 h-4 text-stone-300" />}
          </div>
          <div className="flex flex-col relative">
            <span className="text-[9px] font-black text-white uppercase tracking-[0.2em] mb-1">
              {activeRepertoire.playerColor === 'w' ? 'WHITE' : 'BLACK'}
            </span>
            <div className="h-[2px] w-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.8)] opacity-100 transition-opacity duration-300" />
          </div>
        </div>

        <div className="px-4 py-2 border border-stone-800 rounded-full bg-stone-900/40 flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse shadow-[0_0_6px_white]" />
          <span className="text-[9px] font-black italic uppercase tracking-[0.2em] text-stone-100 mono-ui">
             {state.isComplete ? 'LOCK' : (currentTurn === 'w' ? 'WHITE TO MOVE' : 'BLACK TO MOVE')}
          </span>
        </div>
      </div>

      {/* Board Layout */}
      <div className={`w-full aspect-square bg-stone-900 border border-stone-800 relative shadow-2xl transition-all duration-500 ${
        currentTurn === 'w' ? 'board-active-white' : 'board-active-black'
      }`}>
        <BoardView 
          fen={state.fen}
          onIntent={handleBoardIntent}
          onValidateMove={validateMove}
          orientation={activeRepertoire.playerColor === 'w' ? 'white' : 'black'}
          draggable={state.isPlayerTurn && !state.isComplete}
          lastMoveSquares={state.lastMoveSquares}
          arrows={state.arrows}
        />

        {state.isComplete && (
           <div className="absolute inset-0 bg-stone-950/80 backdrop-blur-md flex flex-col items-center justify-center p-8 text-center animate-in fade-in zoom-in-95 z-[10]">
              <Target className="w-10 h-10 text-emerald-500 mb-4" />
              <h2 className="text-sm font-black uppercase tracking-[0.4em] mb-1">Cycle Complete</h2>
              <p className="text-stone-500 text-[10px] serif-theory italic mb-6">Theoretical parity achieved.</p>
              <div className="flex gap-3">
                 <button onClick={() => dispatch({ type: 'RESET' })} className="px-5 py-2.5 bg-stone-100 text-stone-950 text-[9px] font-black uppercase tracking-widest hover:bg-white transition-colors">Repeat</button>
                 <button onClick={() => setView('LIBRARY')} className="px-5 py-2.5 border border-stone-800 text-stone-400 text-[9px] font-black uppercase tracking-widest hover:bg-stone-800 transition-colors">Vault</button>
              </div>
           </div>
        )}
      </div>

      {/* Control Actions */}
      <div className="grid grid-cols-4 gap-2">
        <button 
          onClick={() => setView('LIBRARY')} 
          className="flex flex-col items-center justify-center gap-1.5 py-4 bg-stone-900/40 border border-stone-800 hover:bg-stone-800 transition-all text-stone-500 active:scale-95"
        >
          <BarChart3 className="w-4 h-4 text-emerald-500" />
          <span className="text-[8px] font-black uppercase tracking-widest">Vault</span>
        </button>
        
        <button 
          onClick={() => dispatch({ type: 'SHOW_HINT' })}
          disabled={!state.isPlayerTurn || state.isComplete}
          className="flex flex-col items-center justify-center gap-1.5 py-4 bg-stone-900/40 border border-stone-800 hover:bg-stone-800 disabled:opacity-20 transition-all text-stone-500 active:scale-95"
        >
          <Lightbulb className="w-4 h-4 text-amber-500" />
          <span className="text-[8px] font-black uppercase tracking-widest">Hint</span>
        </button>

        <button 
          onClick={() => dispatch({ type: 'UNDO' })} 
          disabled={state.history.length === 0 || state.isComplete}
          className="flex flex-col items-center justify-center gap-1.5 py-4 bg-stone-900/40 border border-stone-800 hover:bg-stone-800 disabled:opacity-20 transition-all text-stone-500 active:scale-95"
        >
          <Undo2 className="w-4 h-4" />
          <span className="text-[8px] font-black uppercase tracking-widest">Undo</span>
        </button>

        <button 
          onClick={() => dispatch({ type: 'RESET' })} 
          className="flex flex-col items-center justify-center gap-1.5 py-4 bg-stone-900/40 border border-stone-800 hover:bg-stone-800 transition-all text-stone-500 active:scale-95"
        >
          <RefreshCcw className="w-4 h-4" />
          <span className="text-[8px] font-black uppercase tracking-widest">Reset</span>
        </button>
      </div>

      {/* FEN Ingestion Terminal */}
      <div className="bg-stone-900 border border-stone-800 overflow-hidden">
        <div className="px-4 py-2.5 border-b border-stone-800 flex items-center gap-2 bg-stone-950/20">
          <Terminal className="w-3 h-3 text-stone-600" />
          <span className="text-[8px] font-black uppercase tracking-[0.4em] text-stone-600">FEN Ingestion Terminal</span>
        </div>
        <form onSubmit={handleFenSubmit} className="flex p-1 gap-1">
          <input 
            type="text" 
            value={fenInput}
            onChange={(e) => setFenInput(e.target.value)}
            placeholder="Paste FEN position..."
            className={`flex-1 bg-stone-950 border border-stone-800 px-3 py-2 text-[10px] mono-ui focus:outline-none transition-colors ${
              isFenError ? 'border-rose-900 text-rose-500' : 'border-stone-800 text-stone-300 focus:border-stone-600'
            }`}
          />
          <button 
            type="submit"
            className="px-4 bg-stone-800 hover:bg-stone-700 text-stone-400 hover:text-white transition-all flex items-center justify-center"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* Data Section */}
      <div className="flex flex-col gap-4">
        {/* Active variation info */}
        <div className="bg-stone-900/40 border border-stone-800 p-4">
           <div className="flex items-center justify-between mb-1">
              <span className="text-[8px] font-black uppercase tracking-[0.2em] text-stone-600">Active Node</span>
              <span className="text-[9px] font-bold text-emerald-500 mono-ui">{state.history.length} Plies</span>
           </div>
           <h2 className="text-xs font-black text-white uppercase tracking-tight">{activeRepertoire.name}</h2>
        </div>

        <FeedbackPanel status={state.feedback} />
        
        <div className="h-[240px]">
          <MoveHistory moves={state.history} currentMoveIndex={state.history.length} />
        </div>
      </div>
    </div>
  );
};

export default OpeningTrainer;
