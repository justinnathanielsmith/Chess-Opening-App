
import React, { useState, useEffect } from 'react';
import { REPERTOIRES } from '../constants';
import { storageService } from '../services/storageService';
import { MasteryData, OpeningRepertoire } from '../types';
import { Award, Calendar, Zap, Trash2, BrainCircuit, Plus, X, Upload, Info } from 'lucide-react';
import { parsePgnToRepertoire } from '../utils/pgnParser';

interface MasteryDashboardProps {
  onSelect: (rep: OpeningRepertoire) => void;
}

const MasteryDashboard: React.FC<MasteryDashboardProps> = ({ onSelect }) => {
  const [masteryMap, setMasteryMap] = useState<Record<string, MasteryData>>({});
  const [customReps, setCustomReps] = useState<OpeningRepertoire[]>([]);
  
  // Import Modal State
  const [showImport, setShowImport] = useState(false);
  const [pgnInput, setPgnInput] = useState('');
  const [importName, setImportName] = useState('');
  const [importColor, setImportColor] = useState<'w' | 'b'>('w');
  const [importError, setImportError] = useState('');

  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = () => {
    setMasteryMap(storageService.getAllMastery());
    setCustomReps(storageService.getCustomRepertoires());
  };

  const handleForget = (e: React.MouseEvent, id: string, isCustom: boolean) => {
    e.stopPropagation();
    const msg = isCustom 
      ? "Permanently delete this custom repertoire?" 
      : "Permanently erase theoretical progress for this system?";
    
    if (confirm(msg)) {
      if (isCustom) {
        storageService.deleteCustomRepertoire(id);
      } else {
        storageService.forgetProgress(id);
      }
      refreshData();
    }
  };

  const handleImport = () => {
    setImportError('');
    if (!importName.trim()) {
      setImportError('Label required for the new system.');
      return;
    }
    if (!pgnInput.trim()) {
      setImportError('A PGN string is required for training.');
      return;
    }

    const rep = parsePgnToRepertoire(pgnInput, importName, importColor);
    if (!rep) {
      setImportError('Invalid PGN sequence. Ensure moves are legal.');
      return;
    }

    storageService.saveCustomRepertoire(rep);
    refreshData();
    setShowImport(false);
    resetForm();
  };

  const resetForm = () => {
    setPgnInput('');
    setImportName('');
    setImportColor('w');
    setImportError('');
  };

  const getMasteryColor = (score: number) => {
    if (score >= 80) return 'text-emerald-500 border-emerald-500/30 bg-emerald-500/5';
    if (score >= 50) return 'text-amber-500 border-amber-500/30 bg-amber-500/5';
    return 'text-rose-500 border-rose-900/30 bg-rose-900/5';
  };

  const allRepertoires = [...REPERTOIRES, ...customReps];

  return (
    <div className="flex flex-col gap-10 w-full">
      {/* Import Modal Overlay */}
      {showImport && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-stone-950/95 backdrop-blur-2xl animate-in fade-in duration-300">
          <div className="bg-stone-900 border border-stone-800 w-full max-w-lg shadow-2xl flex flex-col animate-in zoom-in-95 duration-200">
            <div className="px-6 py-5 border-b border-stone-800 flex items-center justify-between bg-stone-950/40">
              <div className="flex items-center gap-3">
                <Upload className="w-4 h-4 text-emerald-500" />
                <span className="text-[10px] font-black uppercase tracking-[0.4em] text-white">Theory Ingestion Terminal</span>
              </div>
              <button onClick={() => setShowImport(false)} className="text-stone-600 hover:text-white transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-8 space-y-6">
              <div className="space-y-2">
                <label className="text-[8px] font-black uppercase tracking-[0.4em] text-stone-600">Repertoire Label</label>
                <input 
                  type="text" 
                  autoFocus
                  value={importName}
                  onChange={e => setImportName(e.target.value)}
                  placeholder="System Name (e.g. King's Indian Defense)"
                  className="w-full bg-stone-950 border border-stone-800 p-4 text-xs focus:border-emerald-500/50 outline-none transition-all placeholder:text-stone-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[8px] font-black uppercase tracking-[0.4em] text-stone-600">Training Side</label>
                  <div className="flex border border-stone-800 bg-stone-950 h-12">
                    <button 
                      onClick={() => setImportColor('w')}
                      className={`flex-1 text-[10px] font-black tracking-widest transition-all ${importColor === 'w' ? 'bg-white text-stone-950' : 'text-stone-600 hover:text-white'}`}
                    >WHITE</button>
                    <button 
                      onClick={() => setImportColor('b')}
                      className={`flex-1 text-[10px] font-black tracking-widest transition-all ${importColor === 'b' ? 'bg-white text-stone-950' : 'text-stone-600 hover:text-white'}`}
                    >BLACK</button>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-stone-950/50 border border-stone-800/30">
                   <Info className="w-4 h-4 text-stone-700 shrink-0" />
                   <p className="text-[9px] text-stone-600 leading-tight italic">Determines your perspective on the board.</p>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[8px] font-black uppercase tracking-[0.4em] text-stone-600">PGN Sequence (Moves)</label>
                <textarea 
                  value={pgnInput}
                  onChange={e => setPgnInput(e.target.value)}
                  placeholder="1. d4 Nf6 2. c4 g6..."
                  className="w-full h-40 bg-stone-950 border border-stone-800 p-4 text-[11px] mono-ui focus:border-emerald-500/50 outline-none transition-all resize-none placeholder:text-stone-800"
                />
              </div>

              {importError && (
                <div className="p-3 bg-rose-950/20 border border-rose-900/50 flex items-center gap-2">
                   <span className="text-[9px] font-black text-rose-400 uppercase tracking-widest">{importError}</span>
                </div>
              )}

              <button 
                onClick={handleImport}
                className="w-full py-4 bg-stone-100 text-stone-950 text-[10px] font-black uppercase tracking-[0.4em] hover:bg-white active:scale-[0.98] transition-all flex items-center justify-center gap-3"
              >
                Commence Training Cycle
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Grid Interface */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full">
        {allRepertoires.map((rep) => {
          const mastery = masteryMap[rep.id];
          const score = mastery?.strengthScore || 0;
          const colorClass = getMasteryColor(score);
          const isCustom = rep.id.startsWith('custom_');

          return (
            <div 
              key={rep.id}
              onClick={() => onSelect(rep)}
              className="group relative flex flex-col p-10 border border-stone-800 bg-stone-900/30 hover:bg-stone-900 hover:border-stone-600 transition-all cursor-pointer overflow-hidden shadow-sm"
            >
              {isCustom && (
                <div className="absolute top-0 right-0 bg-stone-800 text-stone-400 px-4 py-1.5 text-[7px] font-black uppercase tracking-[0.3em] translate-x-[25%] translate-y-[25%] rotate-45 border-l border-b border-stone-700">
                  Custom
                </div>
              )}

              <div className="flex justify-between items-start mb-8">
                <div className="space-y-1.5">
                  <span className="text-[9px] font-black uppercase tracking-[0.4em] text-stone-600">
                    Analytical Sector • {rep.playerColor === 'w' ? 'White' : 'Black'}
                  </span>
                  <h3 className="text-white font-bold text-xl tracking-tight leading-none pr-6">{rep.name}</h3>
                </div>
                <div className={`p-2.5 border ${colorClass} transition-colors bg-stone-950`}>
                  <BrainCircuit className="w-5 h-5" />
                </div>
              </div>

              <div className="space-y-3 mb-10">
                <div className="flex justify-between items-center mono-ui text-[10px] uppercase tracking-widest font-medium">
                  <span className="text-stone-500">Mastery Rating</span>
                  <span className={score > 0 ? colorClass.split(' ')[0] : 'text-stone-700'}>
                    {score}%
                  </span>
                </div>
                <div className="w-full h-1.5 bg-stone-950 overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-1000 ease-out shadow-[0_0_8px_currentColor] ${
                      score >= 80 ? 'bg-emerald-500' : score >= 50 ? 'bg-amber-500' : 'bg-rose-600'
                    }`}
                    style={{ width: `${score}%`, color: score >= 80 ? '#10b981' : score >= 50 ? '#f59e0b' : '#e11d48' }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-8 mb-10">
                 <div className="space-y-2">
                    <div className="flex items-center gap-2 text-[9px] font-black text-stone-600 uppercase tracking-widest">
                       <Award className="w-4 h-4 text-stone-700" /> Successes
                    </div>
                    <div className="mono-ui text-lg text-stone-300 font-bold">{mastery?.successCount || 0}</div>
                 </div>
                 <div className="space-y-2">
                    <div className="flex items-center gap-2 text-[9px] font-black text-stone-600 uppercase tracking-widest">
                       <Zap className="w-4 h-4 text-stone-700" /> Sessions
                    </div>
                    <div className="mono-ui text-lg text-stone-300 font-bold">{mastery?.totalAttempts || 0}</div>
                 </div>
              </div>

              <div className="pt-8 border-t border-stone-800 flex justify-between items-center">
                 <div className="flex items-center gap-3 text-stone-600">
                    <Calendar className="w-4 h-4" />
                    <span className="text-[10px] mono-ui uppercase tracking-widest">
                      {mastery ? new Date(mastery.lastAttempt).toLocaleDateString() : 'Inactive'}
                    </span>
                 </div>
                 <button 
                    onClick={(e) => handleForget(e, rep.id, isCustom)}
                    className="p-3 text-stone-700 hover:text-rose-500 transition-colors opacity-0 group-hover:opacity-100 flex items-center gap-2"
                 >
                    <Trash2 className="w-4 h-4" />
                    <span className="text-[8px] font-black uppercase tracking-widest">Erase</span>
                 </button>
              </div>
            </div>
          );
        })}

        <button 
          onClick={() => setShowImport(true)}
          className="flex flex-col items-center justify-center p-12 border-2 border-dashed border-stone-800 bg-stone-900/10 hover:bg-stone-900/40 hover:border-stone-600 transition-all min-h-[300px] group relative"
        >
          <div className="p-5 border border-stone-800 bg-stone-950 group-hover:border-emerald-500/50 transition-all mb-6">
            <Plus className="w-10 h-10 text-stone-700 group-hover:text-emerald-500 transition-colors" />
          </div>
          <span className="text-[12px] font-black uppercase tracking-[0.5em] text-stone-600 group-hover:text-stone-400">Add Tactical Domain</span>
          <p className="mt-4 text-[9px] text-stone-700 uppercase tracking-widest group-hover:text-stone-500">Import PGN Sequence</p>
        </button>
      </div>
    </div>
  );
};

export default MasteryDashboard;
