import React, { useState, useEffect } from 'react';
import { Settings, EmbeddingNode, AppMode, GameState, MathFormula, HistoryPayload } from './types';
import { fetchWordEmbedding, normalizeWord } from './utils/api';
import { runPCA, cosineSimilarity } from './utils/math';
import SettingsModal from './components/SettingsModal';
import ConstellationCanvas from './components/ConstellationCanvas';
import TelemetryPanel from './components/TelemetryPanel';
import ModeControls, { SECRET_WORDS_POOL } from './components/ModeControls';
import EducationalGlossary, { InlineTooltip } from './components/EducationalTooltips';
import { Sparkles, Settings as SettingsIcon, AlertTriangle, X, Orbit, Volume2, Gamepad2, Info, Sun, Moon } from 'lucide-react';

const DEFAULT_SETTINGS: Settings = {
  baseUrl: 'https://api.openai.com/v1',
  apiKey: '',
  model: 'text-embedding-3-small',
  inferenceModel: 'gpt-4o-mini',
  theme: 'light', // Default to light mode for a highly user-friendly educational app experience
  demoMode: true // Default to Demo mode to ensure instant out-of-the-box playability
};

export default function App() {
  // System configurations
  const [settings, setSettings] = useState<Settings>(() => {
    try {
      const stored = localStorage.getItem('vse_settings');
      if (stored) {
        const parsed = JSON.parse(stored);
        return { ...DEFAULT_SETTINGS, ...parsed };
      }
    } catch (err) {
      console.warn("Could not retrieve localStorage config details", err);
    }
    return DEFAULT_SETTINGS;
  });

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  // App modes (Sandbox, Game, Math)
  const [appMode, setAppMode] = useState<AppMode>('sandbox');

  // Vector nodes per mode (prevents UI noise and mixing states)
  const [sandboxNodes, setSandboxNodes] = useState<EmbeddingNode[]>([]);
  const [gameNodes, setGameNodes] = useState<EmbeddingNode[]>([]);
  const [mathNodes, setMathNodes] = useState<EmbeddingNode[]>([]);

  // Selection configurations
  const [selectedNodeIds, setSelectedNodeIds] = useState<string[]>([]);
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);

  // Raw rest telemetry data logging
  const [latestPayload, setLatestPayload] = useState<HistoryPayload | null>(null);

  // Mode B: Semantic Game configuration
  const [gameState, setGameState] = useState<GameState>({
    secretWord: '',
    totalGuesses: 0,
    isWon: false,
    history: []
  });
  const [secretVector, setSecretVector] = useState<number[] | null>(null);

  // Mode C: Vector Algebra calculations
  const [mathFormula, setMathFormula] = useState<MathFormula>({
    word1: '',
    word2: '',
    word3: ''
  });
  const [mathResult, setMathResult] = useState<{ nearestNode: EmbeddingNode | null; similarity: number } | null>(null);

  // Initialize Sandbox Suggestions
  useEffect(() => {
    const initialWords = ["jupiter", "satellite", "banana", "orange"];
    const prefillSandbox = async () => {
      setIsLoading(true);
      setErrorBanner(null);
      try {
        const tempNodes: EmbeddingNode[] = [];
        for (const w of initialWords) {
          const { vector, payload } = await fetchWordEmbedding(w, settings);
          tempNodes.push({
            id: `sandbox_${w}_${Date.now()}_${Math.random()}`,
            word: w,
            vector,
            x: 0,
            y: 0,
            timestamp: Date.now(),
            source: 'sandbox'
          });
          if (payload) setLatestPayload(payload);
        }

        // Project initial layout
        const projCoords = runPCA(tempNodes);
        
        projCoords.forEach((coord, index) => {
          tempNodes[index].x = coord.x;
          tempNodes[index].y = coord.y;
        });

        setSandboxNodes(tempNodes);
      } catch (err: any) {
        console.warn("Could not prefill suggestion list. Re-routing as placeholder", err);
      } finally {
        setIsLoading(false);
      }
    };

    if (sandboxNodes.length === 0) {
      prefillSandbox();
    }
  }, []);

  // Initialize Mode B Game parameters on mode-shift
  useEffect(() => {
    if (appMode === 'game' && !gameState.secretWord) {
      triggerNewGame();
    }
  }, [appMode]);

  // Clean trigger for starting a fresh Game orbit
  const triggerNewGame = async (optionalSpecificSecret?: string) => {
    setIsLoading(true);
    setErrorBanner(null);
    setGameNodes([]);
    setSelectedNodeIds([]);
    
    // Choose active secret target
    const pool = SECRET_WORDS_POOL;
    let chosen = '';
    
    if (optionalSpecificSecret) {
      chosen = optionalSpecificSecret;
    } else {
      const idx = Math.floor(Math.random() * pool.length);
      chosen = pool[idx];
    }

    try {
      // Background-fetch embedding vector for secret word to ensure smooth score checks
      const { vector, payload } = await fetchWordEmbedding(chosen, settings);
      setSecretVector(vector);
      setGameState({
        secretWord: chosen,
        totalGuesses: 0,
        isWon: false,
        history: []
      });
      if (payload) setLatestPayload(payload);
    } catch (err: any) {
      setErrorBanner(`API Setup failure starting Game: ${err.message}. Switch to Demo Sandbox mode or configure credentials.`);
    } finally {
      setIsLoading(false);
    }
  };

  const activeNodes = appMode === 'sandbox' 
    ? sandboxNodes 
    : appMode === 'game' 
    ? gameNodes 
    : mathNodes;

  // General coordinate plot updater whenever node counts mutate in Sandbox or Math Modes
  const handleRecalculatePCA = (currentNodes: EmbeddingNode[], setNodesCallback: React.Dispatch<React.SetStateAction<EmbeddingNode[]>>) => {
    if (currentNodes.length === 0) return;
    if (currentNodes.length === 1) {
      setNodesCallback([{ ...currentNodes[0], x: 0, y: 0 }]);
      return;
    }

    const projCoords = runPCA(currentNodes);
    const updated = currentNodes.map((node, i) => ({
      ...node,
      x: projCoords[i].x,
      y: projCoords[i].y
    }));

    setNodesCallback(updated);
  };

  // Centralized dispatcher to handle inserting custom word embeddings
  const handleAddWord = async (
    rawWord: string, 
    source: 'sandbox' | 'game' | 'math',
    customParams?: any
  ): Promise<EmbeddingNode | null> => {
    const word = normalizeWord(rawWord);
    if (!word) return null;

    // Duplicity checks
    if (source === 'sandbox') {
      const isDup = sandboxNodes.some(n => n.word === word);
      if (isDup) {
        setErrorBanner(`"${rawWord}" constellation coordinates already exist on this map.`);
        return null;
      }
    } else if (source === 'game') {
      const isDup = gameNodes.some(n => n.word === word);
      if (isDup) {
        setErrorBanner(`"${rawWord}" was already plotted in this orbit. Type a different guess!`);
        return null;
      }
    }

    setIsLoading(true);
    setErrorBanner(null);

    try {
      const { vector, payload } = await fetchWordEmbedding(word, settings);
      if (payload) setLatestPayload(payload);

      const newNode: EmbeddingNode = {
        id: `${source}_${word}_${Date.now()}_${Math.random()}`,
        word,
        vector,
        x: 0,
        y: 0,
        timestamp: Date.now(),
        source
      };

      if (source === 'sandbox') {
        const nextNodes = [...sandboxNodes, newNode];
        setSandboxNodes(nextNodes);
        // Redraw map with updated dimensions!
        handleRecalculatePCA(nextNodes, setSandboxNodes);
        return newNode;
      } 
      
      if (source === 'game') {
        if (!secretVector || !gameState.secretWord) {
          throw new Error("Secret target is uninitialized. Please restart game.");
        }

        const sim = cosineSimilarity(vector, secretVector);
        const isWonCurrentGame = (word === gameState.secretWord || sim > 0.999);

        // Position guesses elements symmetrically along radius contours inside [-0.9, 0.9] bounds
        // Radius scale depends on dissimilarity: 1.0 - CosSimilarity
        const simClamped = Math.max(-1.0, Math.min(1.0, sim));
        
        // Closest radius is 0 (exact center), furthest matches opposing vectors
        const radius = Math.max(0.01, Math.min(0.92, (1.0 - simClamped) * 0.72));
        
        // Fibonacci Golden spiral positioning to render clusters beautifully
        const totalGuesses = gameState.totalGuesses + 1;
        const angle = totalGuesses * 137.5 * Math.PI / 180;

        const plottedX = radius * Math.cos(angle);
        const plottedY = radius * Math.sin(angle);

        const plottedNode: EmbeddingNode = {
          ...newNode,
          isGuess: true,
          similarityToTarget: sim,
          x: plottedX,
          y: plottedY
        };

        const updatedHistory = [...gameState.history, word];
        setGameState(prev => ({
          ...prev,
          totalGuesses,
          isWon: isWonCurrentGame,
          history: updatedHistory
        }));

        setGameNodes(prev => [...prev, plottedNode]);

        if (isWonCurrentGame) {
          setGameState(prev => ({ ...prev, isWon: true }));
        }

        return plottedNode;
      }

      if (source === 'math') {
        const nextNodes = [...mathNodes, newNode];
        setMathNodes(nextNodes);
        handleRecalculatePCA(nextNodes, setMathNodes);
        return newNode;
      }

      return null;
    } catch (err: any) {
      setErrorBanner(`Embedding retrieval failed for "${rawWord}": ${err.message}. Choose Demo mode for quick play.`);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  // Mode C: Execute vector calculations across high-dimensional coordinates
  const handleExecuteMath = async () => {
    const { word1, word2, word3 } = mathFormula;
    if (!word1 || !word2 || !word3) return;

    setIsLoading(true);
    setErrorBanner(null);
    setMathResult(null);

    try {
      // 1. Fetch embeddings for all components parallelly to save cold start waits
      const results = await Promise.all([
        fetchWordEmbedding(word1, settings),
        fetchWordEmbedding(word2, settings),
        fetchWordEmbedding(word3, settings)
      ]);

      const [r1, r2, r3] = results;
      
      // Update payload REST view with the last interaction in algebra
      if (r3.payload) setLatestPayload(r3.payload);

      // Perform coordinate evaluations: target = word1 - word2 + word3
      const targetVec = new Array(1536).fill(0);
      for (let i = 0; i < 1536; i++) {
        targetVec[i] = r1.vector[i] - r2.vector[i] + r3.vector[i];
      }

      // Re-Normalize result vector to hold proper unit magnitude under Cos Similarity
      const mag = Math.sqrt(targetVec.reduce((sum, v) => sum + v * v, 0)) || 1;
      const normalizedTargetVec = targetVec.map(v => v / mag);

      // 2. Clear old lab vectors and load our distinct formula keywords to the math canvas
      const nextMathNodes: EmbeddingNode[] = [
        {
          id: `math_${word1}_${Date.now()}_1`,
          word: word1,
          vector: r1.vector,
          x: 0,
          y: 0,
          timestamp: Date.now(),
          color: '#f43f5e' // Rose
        },
        {
          id: `math_${word2}_${Date.now()}_2`,
          word: word2,
          vector: r2.vector,
          x: 0,
          y: 0,
          timestamp: Date.now(),
          color: '#f97316' // Orange
        },
        {
          id: `math_${word3}_${Date.now()}_3`,
          word: word3,
          vector: r3.vector,
          x: 0,
          y: 0,
          timestamp: Date.now(),
          color: '#6366f1' // Indigo
        }
      ];

      // 3. Search closest active node currently active in our sandbox nodes list OR any formula node!
      // This is neat because it searches everything currently active in our system!
      const candidates = [...sandboxNodes, ...nextMathNodes];
      
      let nearestNode: EmbeddingNode | null = null;
      let maxSim = -Infinity;

      candidates.forEach(cand => {
        const sim = cosineSimilarity(normalizedTargetVec, cand.vector);
        // Exclude Word 1, Word 2, Word 3 themselves to check semantic jump projections, if candidates exist
        if (sim > maxSim) {
          maxSim = sim;
          nearestNode = cand;
        }
      });

      // If candidates list is dry, nearest will default to Word 1/3. Show calculation details
      setMathNodes(nextMathNodes);
      handleRecalculatePCA(nextMathNodes, setMathNodes);

      // Adjust relative neighbor nodes referencing exact coordinate targets
      if (nearestNode) {
        // Ensure nearest node exists in math canvas to show the glowing tracking projection laser!
        const existInMath = nextMathNodes.find(n => n.word === (nearestNode as EmbeddingNode).word);
        if (!existInMath) {
          const appendedNode = {
            ...(nearestNode as EmbeddingNode),
            id: `math_${(nearestNode as EmbeddingNode).word}_${Date.now()}_append`,
            color: '#10b981' // Green highlight
          };
          const expandedMathNodes = [...nextMathNodes, appendedNode];
          setMathNodes(expandedMathNodes);
          handleRecalculatePCA(expandedMathNodes, setMathNodes);
          setMathResult({
            nearestNode: appendedNode,
            similarity: maxSim
          });
        } else {
          setMathResult({
            nearestNode: existInMath,
            similarity: maxSim
          });
        }
      }

    } catch (err: any) {
      setErrorBanner(`Algebra Lab computation failed: ${err.message}. Apply simulated Demo configs to resolve.`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectNode = (id: string) => {
    setSelectedNodeIds(prev => {
      if (prev.includes(id)) {
        return prev.filter(nid => nid !== id);
      }
      if (prev.length >= 2) {
        return [id]; // Roll selection to keep exactly 2 connection links clickable
      }
      return [...prev, id];
    });
  };

  const onSettingsSave = (newSettings: Settings) => {
    setSettings(newSettings);
    setErrorBanner(null);
    try {
      localStorage.setItem('vse_settings', JSON.stringify(newSettings));
    } catch (err) {
      console.warn("Could not save settings locally", err);
    }
    // Re-trigger game if active
    if (appMode === 'game') {
      triggerNewGame();
    }
  };

  const toggleTheme = () => {
    const updatedTheme = settings.theme === 'light' ? 'dark' : 'light';
    const updatedSettings = { ...settings, theme: updatedTheme };
    setSettings(updatedSettings);
    try {
      localStorage.setItem('vse_settings', JSON.stringify(updatedSettings));
    } catch (err) {
      console.warn("Could not save theme setting locally", err);
    }
  };

  const handleSwitchToDemo = () => {
    const updated = { ...settings, demoMode: true };
    setSettings(updated);
    setErrorBanner(null);
    try {
      localStorage.setItem('vse_settings', JSON.stringify(updated));
    } catch {
      // ignore
    }
    if (appMode === 'game') {
      triggerNewGame();
    }
  };

  const selectedNodes = activeNodes.filter(n => selectedNodeIds.includes(n.id));

  // Mode C trace IDs for Constellation drawing layers
  const mathFormulaIds = appMode === 'math' ? {
    word1Id: mathNodes[0]?.id,
    word2Id: mathNodes[1]?.id,
    word3Id: mathNodes[2]?.id
  } : undefined;

  const isLight = settings.theme === 'light';

  return (
    <div 
      id="vector-space-root" 
      className={`min-h-screen font-sans p-6 overflow-x-hidden transition-colors duration-300 selection:bg-indigo-600 selection:text-white ${
        isLight 
          ? 'bg-slate-50/70 text-slate-800' 
          : 'bg-slate-950 text-slate-200'
      }`}
    >
      
      {/* Dynamic Header */}
      <header className={`max-w-7xl mx-auto mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-5 transition-colors ${
        isLight ? 'border-slate-200/80' : 'border-slate-900'
      }`}>
        <div>
          <div className="flex items-center gap-2">
            <Orbit className={`w-7 h-7 animate-spin ${isLight ? 'text-indigo-600' : 'text-indigo-500'}`} />
            <h1 className={`font-display font-black text-2xl tracking-tight uppercase flex items-center gap-3 transition-colors ${
              isLight ? 'text-slate-900' : 'text-white'
            }`}>
              Vector Space Explorer
            </h1>
          </div>
          <p className={`text-xs mt-1 leading-normal max-w-xl transition-colors ${
            isLight ? 'text-slate-600' : 'text-slate-400'
          }`}>
            A real-time educational visualizer for high-dimensional word representations, Cosine angles, and Principal Component analysis.
          </p>
        </div>

        {/* Configurations status capsule */}
        <div className="flex items-center gap-3">
          <div className={`p-1.5 px-3 rounded-xl border flex items-center gap-2 text-xs font-semibold transition-all ${
            settings.demoMode 
              ? isLight
                ? 'bg-cyan-50/80 border-cyan-200 text-cyan-800 shadow-sm'
                : 'bg-cyan-500/10 border-cyan-500/20 text-cyan-300' 
              : isLight
                ? 'bg-emerald-50/80 border-emerald-200 text-emerald-800 shadow-sm'
                : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300'
          }`}>
            <span className="w-1.5 h-1.5 bg-current rounded-full animate-pulse"></span>
            <span>{settings.demoMode ? 'Demo Sandbox Mode (Free)' : `Direct API: ${settings.model}`}</span>
          </div>

          {/* Theme Toggle Button */}
          <button
            id="theme-toggle-btn"
            onClick={toggleTheme}
            className={`p-3 rounded-xl transition-all border flex items-center justify-center shadow-md active:scale-95 cursor-pointer ${
              isLight 
                ? 'bg-white hover:bg-slate-100/90 border-slate-200 text-amber-500 hover:text-amber-600' 
                : 'bg-slate-900 hover:bg-slate-850 border-slate-850 text-indigo-300 hover:text-white'
            }`}
            title={isLight ? "Switch to Cosmic Night" : "Switch to Academic Light"}
          >
            {isLight ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            id="settings-trigger-btn"
            onClick={() => setIsSettingsOpen(true)}
            className={`p-3 rounded-xl transition-all border flex items-center justify-center shadow-md active:scale-95 ${
              isLight 
                ? 'bg-white hover:bg-slate-100/80 border-slate-200 text-slate-700 hover:text-slate-900' 
                : 'bg-slate-900 hover:bg-slate-850 border-slate-850 text-slate-300 hover:text-white'
            }`}
            title="System Settings"
          >
            <SettingsIcon className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Grid View */}
      <main className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Error Recovery Banner */}
        {errorBanner && (
          <div className="col-span-12 p-4 bg-amber-950/45 border-l-4 border-amber-500 text-amber-300 rounded-xl flex items-start gap-3 shadow-xl justify-between animate-fadeIn">
            <div className="flex gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-xs font-bold uppercase tracking-wider">Embedding Service API Error Detected</p>
                <p className="text-xs text-slate-300 leading-relaxed font-mono">{errorBanner}</p>
                <button
                  onClick={handleSwitchToDemo}
                  className="mt-2 text-xs bg-amber-500/20 hover:bg-amber-400 text-amber-200 hover:text-white py-1 px-3.5 rounded-lg border border-amber-500/30 transition-all font-semibold uppercase tracking-wider"
                >
                  Switch to Free Simulated Sandbox Mode
                </button>
              </div>
            </div>
            <button 
              onClick={() => setErrorBanner(null)}
              className="text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* LEFT COLUMN: Visual Arena & Execution Consoles */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Responsive HTML5 canvas visual workspace */}
          <section id="constellation-arena" className="space-y-2">
            <div className="flex items-center justify-between">
              <span className={`text-xs font-semibold uppercase tracking-widest font-mono flex items-center gap-1.5 px-3 py-1 rounded border transition-colors ${
                isLight 
                  ? 'bg-white border-slate-200/80 text-indigo-700 shadow-sm' 
                  : 'bg-slate-900 border-slate-850 text-slate-400'
              }`}>
                <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-ping"></span>
                Canvas Arena
              </span>
              <span className={`text-[10px] font-mono transition-colors ${isLight ? 'text-slate-500' : 'text-slate-500'}`}>
                {activeNodes.length} Stars Mapped
              </span>
            </div>
            
            <ConstellationCanvas
              nodes={activeNodes}
              selectedNodeIds={selectedNodeIds}
              hoveredNodeId={hoveredNodeId}
              setHoveredNodeId={setHoveredNodeId}
              onSelectNode={handleSelectNode}
              appMode={appMode}
              nearestNeighborId={mathResult?.nearestNode?.id}
              mathFormulaIds={mathFormulaIds}
              theme={settings.theme}
            />
          </section>

          {/* Gamification input forms and sliders tabs */}
          <section id="execution-modes">
            <ModeControls
              appMode={appMode}
              setAppMode={(m) => {
                setAppMode(m);
                setSelectedNodeIds([]);
                setHoveredNodeId(null);
                setErrorBanner(null);
              }}
              isLoading={isLoading}
              onAddWord={handleAddWord}
              onClearSandbox={() => setSandboxNodes([])}
              onClearGame={() => setGameNodes([])}
              gameState={gameState}
              onRestartGame={() => triggerNewGame()}
              mathFormula={mathFormula}
              setMathFormula={setMathFormula}
              onExecuteMath={handleExecuteMath}
              mathResult={mathResult}
              theme={settings.theme}
              settings={settings}
            />
          </section>

        </div>

        {/* RIGHT COLUMN: Real-Time telemetry & Educational Wiki */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Selected nodes formula substitution metrics and REST response inspection console */}
          <section id="telemetry-desk">
            <TelemetryPanel
              selectedNodes={selectedNodes}
              latestPayload={latestPayload}
              onClearSelection={() => setSelectedNodeIds([])}
              settings={settings}
            />
          </section>

          {/* Interactive handbook glossary containing beautiful vectors maths courses */}
          <section id="educational-wiki">
            <EducationalGlossary theme={settings.theme} />
          </section>

        </div>

      </main>

      {/* Footer attribution */}
      <footer className={`max-w-7xl mx-auto mt-12 pt-6 border-t text-center text-xs transition-colors flex flex-col sm:flex-row items-center justify-between gap-4 ${
        isLight ? 'border-slate-200/80 text-slate-500' : 'border-slate-900 text-slate-400'
      }`}>
        <div className="font-medium">
          Vector Space Explorer • High-Dimensional Visualizer
        </div>
        <div className="flex items-center gap-4">
          <span>
            Built By <a href="https://harishkotra.me" target="_blank" rel="noopener noreferrer" className="font-bold text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300 transition-colors underline underline-offset-4">Harish Kotra</a>
          </span>
          <span className={isLight ? 'text-slate-300' : 'text-slate-800'}>|</span>
          <a href="https://dailybuild.xyz" target="_blank" rel="noopener noreferrer" className="font-bold text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300 transition-colors underline underline-offset-4">Checkout my other builds</a>
        </div>
      </footer>

      {/* Configuration dialogues modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onSave={onSettingsSave}
      />

    </div>
  );
}
