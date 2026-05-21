import React, { useState, useEffect } from 'react';
import { AppMode, GameState, MathFormula, EmbeddingNode } from '../types';
import { Sparkles, Trash2, ArrowRight, RotateCcw, Flame, ThermometerSnowflake, Plus, Calculator } from 'lucide-react';

interface ModeControlsProps {
  appMode: AppMode;
  setAppMode: (mode: AppMode) => void;
  isLoading: boolean;
  onAddWord: (word: string, source: 'sandbox' | 'game' | 'math', customParams?: any) => Promise<EmbeddingNode | null>;
  onClearSandbox: () => void;
  onClearGame: () => void;
  // Game state controls
  gameState: GameState;
  onRestartGame: () => void;
  // Vector Algebra controls
  mathFormula: MathFormula;
  setMathFormula: (formula: MathFormula) => void;
  onExecuteMath: () => void;
  mathResult: { nearestNode: EmbeddingNode | null; similarity: number } | null;
}

// Local list of educational secret target words for Mode B Semantic Hot & Cold
export const SECRET_WORDS_POOL = [
  "electricity", "oxygen", "dinosaur", "satellite", "gravity", 
  "banana", "computer", "algorithm", "ocean", "mountain",
  "telescope", "physics", "robot", "forest", "current"
];

// Vector algebra presets
const PRESETS = [
  { w1: "king", w2: "man", w3: "woman", label: "king - man + woman = (queen)" },
  { w1: "paris", w2: "france", w3: "japan", label: "paris - france + japan = (tokyo)" },
  { w1: "puppy", w2: "dog", w3: "cat", label: "puppy - dog + cat = (kitten)" },
  { w1: "computer", w2: "hardware", w3: "software", label: "computer - hardware + software = (ai/program)" }
];

export default function ModeControls({
  appMode,
  setAppMode,
  isLoading,
  onAddWord,
  onClearSandbox,
  onClearGame,
  gameState,
  onRestartGame,
  mathFormula,
  setMathFormula,
  onExecuteMath,
  mathResult
}: ModeControlsProps) {
  // Sandbox state
  const [sandboxWord, setSandboxWord] = useState('');

  // Game/Semantic state
  const [guessWord, setGuessWord] = useState('');

  const submitSandbox = async (e: React.FormEvent) => {
    e.preventDefault();
    const w = sandboxWord.trim();
    if (!w) return;
    setSandboxWord('');
    await onAddWord(w, 'sandbox');
  };

  const submitGuess = async (e: React.FormEvent) => {
    e.preventDefault();
    const w = guessWord.trim();
    if (!w || gameState.isWon) return;
    setGuessWord('');
    await onAddWord(w, 'game');
  };

  const applyPreset = (p: typeof PRESETS[0]) => {
    setMathFormula({
      word1: p.w1,
      word2: p.w2,
      word3: p.w3
    });
  };

  return (
    <div className="bg-slate-900/60 backdrop-blur-md rounded-2xl border border-indigo-500/20 overflow-hidden glow-indigo">
      
      {/* 1. Dynamic Mode Selection Bar */}
      <div className="border-b border-slate-800 bg-slate-950/40 p-1 flex">
        {(['sandbox', 'game', 'math'] as AppMode[]).map((mode) => (
          <button
            key={mode}
            onClick={() => setAppMode(mode)}
            className={`flex-1 py-3 text-xs font-semibold uppercase tracking-wider transition-all duration-300 rounded-xl flex items-center justify-center gap-1.5 ${
              appMode === mode
                ? 'bg-gradient-to-r from-indigo-600/85 to-indigo-500/85 text-white shadow-lg shadow-indigo-505/10 scale-[1.02] border border-indigo-400/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
            }`}
          >
            {mode === 'sandbox' && (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                Sandbox
              </>
            )}
            {mode === 'game' && (
              <>
                <Flame className="w-3.5 h-3.5" />
                Hot &amp; Cold
              </>
            )}
            {mode === 'math' && (
              <>
                <Calculator className="w-3.5 h-3.5" />
                Algebra Lab
              </>
            )}
          </button>
        ))}
      </div>

      <div className="p-6">
        {/* --- MODE A: SANDBOX EXPLORER --- */}
        {appMode === 'sandbox' && (
          <div className="space-y-4 animate-fadeIn">
            <div className="space-y-1">
              <h3 className="text-white font-display font-semibold text-sm">Sandbox Word Constellations</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Add random words or short phrases. Our high-dimensional PCA projection algorithm will automatically group semantic synonyms in real-time.
              </p>
            </div>

            <form onSubmit={submitSandbox} className="flex gap-2">
              <input
                type="text"
                required
                maxLength={40}
                value={sandboxWord}
                onChange={(e) => setSandboxWord(e.target.value)}
                placeholder="banana, solar system, computer..."
                disabled={isLoading}
                className="flex-1 px-4 py-2.5 bg-slate-950 border border-slate-850 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 disabled:opacity-50 transition-all font-medium"
              />
              <button
                type="submit"
                disabled={isLoading || !sandboxWord.trim()}
                className="p-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl transition-all disabled:opacity-50 disabled:bg-slate-800 shrink-0 font-medium text-xs flex items-center gap-1"
              >
                <Plus className="w-4 h-4" />
                Add Star
              </button>
            </form>

            <div className="flex flex-wrap gap-2 pt-2">
              <span className="text-[10px] text-slate-500 uppercase font-mono font-bold block pt-1.5 w-full">Quick Suggestions:</span>
              {["jupiter", "star", "fruit", "mango", "software", "nature"].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => onAddWord(s, 'sandbox')}
                  disabled={isLoading}
                  className="px-2.5 py-1 text-[10px] bg-slate-950 hover:bg-slate-850 border border-slate-850 hover:border-slate-800 text-slate-300 rounded-lg transition-colors font-mono"
                >
                  +{s}
                </button>
              ))}
            </div>

            <div className="pt-4 border-t border-slate-850 flex justify-between items-center text-xs">
              <span className="text-slate-500 font-mono">Persistence: Local cache ready</span>
              <button
                type="button"
                onClick={onClearSandbox}
                className="text-pink-400 hover:text-pink-300 transition-colors flex items-center gap-1 text-[11px] font-medium"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear Sandbox Space
              </button>
            </div>
          </div>
        )}

        {/* --- MODE B: SEMANTIC HOT & COLD (THE SEARCH) --- */}
        {appMode === 'game' && (
          <div className="space-y-4 animate-fadeIn">
            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <h3 className="text-white font-display font-semibold text-sm">Semantic Hot &amp; Cold Search</h3>
                <span className="px-2 py-0.5 text-[9px] bg-indigo-500/20 text-indigo-300 border border-indigo-500/10 rounded-full font-mono font-bold animate-pulse">
                  GAME STATUS
                </span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Guess guess-words to home in on a hidden target word. We plot guesses onto the galaxy contours. The closer your similarity, the closer the star spawns to the <strong>center singularity</strong>.
              </p>
            </div>

            {gameState.isWon ? (
              <div className="p-5 bg-gradient-to-br from-emerald-950/40 to-slate-950 border border-emerald-500/40 rounded-2xl space-y-3.5 text-center">
                <div className="text-emerald-400 text-3xl animate-bounce">🌌</div>
                <div>
                  <h4 className="text-sm font-bold text-white font-display">Target Found in {gameState.totalGuesses} Guesses!</h4>
                  <p className="text-xs text-emerald-400/90 font-mono mt-1 font-semibold uppercase tracking-wider">
                    TARGET: &ldquo;{gameState.secretWord}&rdquo;
                  </p>
                </div>
                <p className="text-[11px] text-slate-400 max-w-xs mx-auto">
                  Outstanding job! You managed to navigate the semantic geometry of vector space and hit the black hole singularity.
                </p>
                <button
                  onClick={onRestartGame}
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl transition-all text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Play Orbit Challenge Again
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                
                {/* Guess input form */}
                <form onSubmit={submitGuess} className="flex gap-2">
                  <input
                    type="text"
                    required
                    maxLength={40}
                    value={guessWord}
                    onChange={(e) => setGuessWord(e.target.value)}
                    placeholder="Enter guess word..."
                    disabled={isLoading}
                    className="flex-1 px-4 py-2.5 bg-slate-950 border border-slate-850 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                  <button
                    type="submit"
                    disabled={isLoading || !guessWord.trim()}
                    className="px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold tracking-wide transition-colors flex items-center gap-1"
                  >
                    Guess
                  </button>
                </form>

                {/* Score telemetry stats */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-slate-950/80 p-3 rounded-xl text-center border border-slate-850">
                    <span className="text-[9px] text-slate-500 uppercase font-mono block">Guesses Plotted</span>
                    <span className="text-base font-bold text-white font-mono">{gameState.totalGuesses}</span>
                  </div>
                  <div className="bg-slate-950/80 p-3 rounded-xl text-center border border-slate-850/85">
                    <span className="text-[9px] text-slate-500 uppercase font-mono block">Secret Target Word</span>
                    <span className="text-[11px] font-bold text-indigo-400 font-mono tracking-widest uppercase">••••••••</span>
                  </div>
                </div>

                {/* Hot/Cold semantic thermometer legends */}
                <div className="p-3 bg-slate-950 rounded-xl border border-slate-850 space-y-1.5 text-[10px]">
                  <span className="text-slate-400 uppercase font-bold tracking-wider block text-[8px] mb-1 font-mono">Orbit Heat Mapping Legends:</span>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#f43f5e]"></span>
                    <span className="text-slate-200 font-semibold text-[11px]">HOT (&gt; 0.65 Similarity)</span>
                    <span className="text-slate-500 italic font-mono ml-auto">Very Core Orbit</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#f97316]"></span>
                    <span className="text-slate-300 text-[11px]">WARM (0.33 to 0.65 Similarity)</span>
                    <span className="text-slate-500 italic font-mono ml-auto">Intermediate Orbit</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#38bdf8]"></span>
                    <span className="text-slate-400 text-[11px]">COLD (&lt; 0.33 Similarity)</span>
                    <span className="text-slate-500 ralic font-mono ml-auto">Distant Boundary</span>
                  </div>
                </div>

                <div className="flex justify-between items-center pt-2">
                  <button
                    onClick={onClearGame}
                    className="text-xs text-slate-500 hover:text-slate-300 font-mono"
                  >
                    Reset Active Stars
                  </button>
                  <button
                    onClick={onRestartGame}
                    className="text-pink-400 hover:text-pink-300 text-xs font-semibold flex items-center gap-1"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Give Up &amp; Change Secret Word
                  </button>
                </div>

              </div>
            )}
          </div>
        )}

        {/* --- MODE C: VECTOR ALGEBRA LAB (WORD MATH) --- */}
        {appMode === 'math' && (
          <div className="space-y-4 animate-fadeIn">
            <div className="space-y-1">
              <h3 className="text-white font-display font-semibold text-sm">High-Dimensional Vector Algebra</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Perform vector addition and subtraction on 1,536-dimensional raw float arrays in the browser, then plot the resulting matrix and locate its nearest active neighbor.
              </p>
            </div>

            {/* Formula Board */}
            <div className="space-y-3.5 p-4 bg-slate-950 border border-indigo-500/10 rounded-2xl text-xs">
              <span className="text-[9px] text-slate-500 uppercase tracking-widest font-mono font-bold block mb-1">Interactive Algebraic builder:</span>
              
              <div className="grid grid-cols-7 gap-1 items-center font-mono">
                <input
                  type="text"
                  required
                  value={mathFormula.word1}
                  onChange={(e) => setMathFormula({ ...mathFormula, word1: e.target.value.toLowerCase().trim() })}
                  placeholder="king"
                  className="col-span-2 p-2 bg-slate-900 border border-slate-800 text-center rounded text-slate-200"
                />
                <span className="text-center font-bold text-lg text-pink-400">-</span>
                <input
                  type="text"
                  required
                  value={mathFormula.word2}
                  onChange={(e) => setMathFormula({ ...mathFormula, word2: e.target.value.toLowerCase().trim() })}
                  placeholder="man"
                  className="col-span-2 p-2 bg-slate-900 border border-slate-800 text-center rounded text-slate-200"
                />
                <span className="text-center font-bold text-lg text-indigo-400">+</span>
                <input
                  type="text"
                  required
                  value={mathFormula.word3}
                  onChange={(e) => setMathFormula({ ...mathFormula, word3: e.target.value.toLowerCase().trim() })}
                  placeholder="woman"
                  className="col-span-2 p-2 bg-slate-900 border border-slate-800 text-center rounded text-slate-200"
                />
              </div>

              <div className="text-center py-1 font-bold text-indigo-400 text-sm">
                = [ Target Result Vector projection ]
              </div>

              <button
                type="button"
                onClick={onExecuteMath}
                disabled={isLoading || !mathFormula.word1 || !mathFormula.word2 || !mathFormula.word3}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl text-xs transition-colors flex items-center justify-center gap-2 uppercase tracking-wide disabled:opacity-50"
              >
                <Calculator className="w-4 h-4" />
                Compute Vector Trajectory
              </button>
            </div>

            {/* Presets */}
            <div className="space-y-1.5">
              <span className="text-[9px] text-slate-500 uppercase font-mono block">Algebraic presets:</span>
              <div className="grid grid-cols-2 gap-2">
                {PRESETS.map((p, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => applyPreset(p)}
                    className="p-2 bg-slate-950 hover:bg-slate-850/80 border border-slate-850 font-mono text-[9px] text-left rounded-lg text-slate-300 leading-snug tracking-wider hover:border-slate-800"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Word Math Search Results */}
            {mathResult && (
              <div className="p-4 bg-emerald-950/25 border border-emerald-500/30 rounded-xl space-y-2 animate-fadeIn text-xs">
                <span className="text-[9px] text-emerald-400 uppercase font-mono font-bold block">NEAREST SEMANTIC NEIGHBOR FOUND:</span>
                {mathResult.nearestNode ? (
                  <div className="flex justify-between items-center bg-slate-950/60 p-2.5 rounded-lg border border-emerald-505/10">
                    <div>
                      <span className="font-display font-bold text-white text-sm block">
                        &ldquo;{mathResult.nearestNode.word}&rdquo;
                      </span>
                      <span className="text-[9px] font-mono text-slate-500 mt-0.5 block">
                        Location: ({mathResult.nearestNode.x.toFixed(3)}, {mathResult.nearestNode.y.toFixed(3)})
                      </span>
                    </div>
                    <span className="p-1 px-2.5 bg-emerald-500/20 text-emerald-300 font-mono text-[10px] font-bold rounded-lg border border-emerald-500/15">
                      {mathResult.similarity.toFixed(4)} SIM
                    </span>
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-400">
                    No active stars could be compared. Please insert stars or select an algebraic preset to compute connections!
                  </p>
                )}
                <p className="text-[10px] text-slate-400 leading-relaxed italic">
                  Note: The engine calculated a raw coordinates array, checked similarity thresholds, and flagged the closest mapped star on the responsive Canvas with an emerald vector path line.
                </p>
              </div>
            )}

          </div>
        )}
      </div>

    </div>
  );
}
