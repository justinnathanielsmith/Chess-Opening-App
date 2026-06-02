
import React from 'react';
import { GameStatus } from '../types';
import { Activity, ShieldAlert, Check, Lightbulb, Brain } from 'lucide-react';

interface FeedbackStateWithExtra extends GameStatus {
  theoryNote?: string;
  hint?: string;
  evaluation?: string;
}

interface FeedbackPanelProps {
  status: FeedbackStateWithExtra;
}

const FeedbackPanel: React.FC<FeedbackPanelProps> = React.memo(({ status }) => {
  const getIcon = () => {
    switch (status.type) {
      case 'success': return <Check className="w-3 h-3 text-emerald-500" />;
      case 'error': return <ShieldAlert className="w-3 h-3 text-rose-500" />;
      case 'deviation': return <ShieldAlert className="w-3 h-3 text-rose-500" />;
      default: return <Activity className="w-3 h-3 text-stone-600" />;
    }
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Narrative Theory */}
      <div className={`bg-stone-900 border border-stone-800 transition-all duration-500 ${status.theoryNote ? 'opacity-100' : 'opacity-20'}`}>
        <div className="px-4 py-2 border-b border-stone-800 flex items-center gap-2 bg-stone-950/20">
          <Activity className="w-2.5 h-2.5 text-stone-700" />
          <span className="text-[7px] font-black uppercase tracking-[0.4em] text-stone-700">Theoretical Narrative</span>
        </div>
        <div className="p-5 min-h-[80px] flex items-center justify-center">
           {status.theoryNote ? (
             <p className="text-stone-300 text-[11px] leading-relaxed serif-theory italic text-center animate-in fade-in slide-in-from-bottom-1">
               "{status.theoryNote}"
             </p>
           ) : (
             <span className="text-[8px] font-black text-stone-800 uppercase tracking-[0.5em]">Standby</span>
           )}
        </div>
      </div>

      {/* Live Feedback / Hint */}
      <div className={`p-4 border transition-all duration-300 flex flex-col gap-3 ${
        status.type === 'error' || status.type === 'deviation' ? 'bg-rose-950/10 border-rose-900/30' : 'bg-stone-900 border-stone-800'
      }`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {getIcon()}
            <span className={`text-[8px] font-black uppercase tracking-[0.2em] ${
              status.type === 'error' || status.type === 'deviation' ? 'text-rose-400' : 'text-stone-500'
            }`}>{status.message}</span>
          </div>

          {status.evaluation && (
            <div className="flex items-center gap-1.5 px-2 py-0.5 bg-stone-950 border border-stone-800 animate-in zoom-in-95">
              <Brain className="w-2.5 h-2.5 text-emerald-500" />
              <span className="text-[8px] font-black mono-ui text-emerald-500">{status.evaluation}</span>
            </div>
          )}
        </div>
        
        {status.hint && (
          <div className="flex items-start gap-2 p-2 bg-stone-950/40 border border-stone-800/50 animate-in slide-in-from-left-1">
            <Lightbulb className="w-2.5 h-2.5 text-amber-500 shrink-0 mt-0.5" />
            <p className="text-[9px] text-stone-500 font-medium leading-normal italic">
              <span className="text-stone-400 not-italic font-bold">Ref:</span> {status.hint}
            </p>
          </div>
        )}
      </div>
    </div>
  );
});

export default FeedbackPanel;
