
import React from 'react';
import Trainer from './components/Trainer';
import { BookOpen, Shield } from 'lucide-react';

const App: React.FC = () => {
  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 flex flex-col selection:bg-stone-100 selection:text-stone-950">
      {/* Header - Compact for Mobile */}
      <header className="border-b border-stone-900 bg-stone-950/80 backdrop-blur-md sticky top-0 z-[80]">
        <div className="max-w-xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-1 border border-stone-800">
              <BookOpen className="w-4 h-4 text-stone-400" />
            </div>
            <h1 className="text-[10px] font-black tracking-[0.25em] text-white whitespace-nowrap">
              THE OPENING LAB
            </h1>
          </div>
          
          <div className="flex items-center">
            <div className="flex items-center gap-1.5 text-[7px] text-stone-600 font-black uppercase tracking-[0.2em] px-2 py-1 border border-stone-900 bg-stone-900/30">
               <Shield className="w-2.5 h-2.5" />
               v1.2
            </div>
          </div>
        </div>
      </header>

      {/* Main Content - Mobile Centered Column */}
      <main className="flex-1 flex flex-col items-center py-6 px-4">
        <Trainer />
      </main>

      {/* Footer - Minimalist */}
      <footer className="py-8 border-t border-stone-900 bg-stone-950">
        <div className="max-w-xl mx-auto px-4 text-center">
          <p className="text-stone-800 text-[7px] font-black uppercase tracking-[0.4em] leading-relaxed">
            &copy; 2024 OPENING LAB PERFORMANCE STUDIO &bull; ARCHITECTURAL THEORY INTERFACE
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;
