
import React, { useRef, useEffect, useMemo } from 'react';

interface MoveHistoryProps {
  moves: string[];
  currentMoveIndex: number;
}

const MoveHistory: React.FC<MoveHistoryProps> = React.memo(({ moves, currentMoveIndex }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [moves]);

  const movePairs = useMemo(() => {
    const pairs: { white: string; black?: string }[] = [];
    for (let i = 0; i < moves.length; i += 2) {
      pairs.push({ white: moves[i], black: moves[i + 1] });
    }
    return pairs;
  }, [moves]);

  return (
    <div className="flex flex-col h-full bg-stone-900 border border-stone-800 overflow-hidden shadow-inner">
      <div className="bg-stone-800/20 px-4 py-2.5 border-b border-stone-800 flex justify-between items-center">
        <span className="text-[8px] font-black text-stone-600 uppercase tracking-[0.3em]">Transaction Record</span>
        <span className="mono-ui text-[7px] text-stone-700 uppercase tracking-widest">PLY: {moves.length}</span>
      </div>
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-1.5 space-y-px">
        {movePairs.map((pair, index) => (
          <div key={index} className="flex mono-ui text-[10px] items-center group">
            <div className="w-8 text-stone-700 text-right pr-3 py-1.5 opacity-40 select-none text-[8px]">{index + 1}.</div>
            <div className="flex-1 flex gap-px">
              <div className={`flex-1 px-3 py-1.5 border-l border-transparent transition-colors ${
                currentMoveIndex === index * 2 + 1 ? 'bg-stone-800 text-white border-stone-600' : 'text-stone-500'
              }`}>
                {pair.white}
              </div>
              {pair.black && (
                <div className={`flex-1 px-3 py-1.5 border-l border-transparent transition-colors ${
                  currentMoveIndex === index * 2 + 2 ? 'bg-stone-800 text-white border-stone-600' : 'text-stone-500'
                }`}>
                  {pair.black}
                </div>
              )}
              {!pair.black && <div className="flex-1" />}
            </div>
          </div>
        ))}
        {moves.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 opacity-5">
            <span className="text-[8px] font-black uppercase tracking-[0.6em]">Awaiting Input</span>
          </div>
        )}
      </div>
    </div>
  );
});

export default MoveHistory;
