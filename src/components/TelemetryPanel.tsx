import React, { useState, useEffect } from 'react';
import { EmbeddingNode, HistoryPayload, Settings } from '../types';
import { cosineSimilarity } from '../utils/math';
import { InlineTooltip } from './EducationalTooltips';
import { Terminal, Shield, Sparkles, Orbit, Compass, Cpu } from 'lucide-react';
import { requestAIInference } from '../utils/api';

interface TelemetryPanelProps {
  selectedNodes: EmbeddingNode[];
  latestPayload: HistoryPayload | null;
  onClearSelection: () => void;
  settings: Settings;
}

export default function TelemetryPanel({ selectedNodes, latestPayload, onClearSelection, settings }: TelemetryPanelProps) {
  const [explanation, setExplanation] = useState<string | null>(null);
  const [isExplaining, setIsExplaining] = useState(false);
  const [explainError, setExplainError] = useState<string | null>(null);

  const isLight = settings.theme === 'light';

  const isTwoSelected = selectedNodes.length === 2;
  const wordA = isTwoSelected ? selectedNodes[0] : null;
  const wordB = isTwoSelected ? selectedNodes[1] : null;

  // Real-time similarity calculations
  let similarity = 0;
  let euclidean2D = 0;
  let dx = 0;
  let dy = 0;

  if (wordA && wordB) {
    similarity = cosineSimilarity(wordA.vector, wordB.vector);
    dx = wordB.x - wordA.x;
    dy = wordB.y - wordA.y;
    euclidean2D = Math.sqrt(dx * dx + dy * dy);
  }

  // Clear explanation when selections change
  useEffect(() => {
    setExplanation(null);
    setExplainError(null);
  }, [selectedNodes]);

  const handleExplainRelationship = async () => {
    if (!wordA || !wordB) return;
    setIsExplaining(true);
    setExplainError(null);
    try {
      const systemMessage = "You are a professional, helpful science communicator and linguistic expert AI. Explain the semantic connection, similarity, and differences between two terms in vector embedding spaces in 2-3 concise sentences. Keep the tone friendly, accessible, but elegant and scientifically accurate.";
      const userMessage = `Word Alpha: "${wordA.word}"\nWord Beta: "${wordB.word}"\nCosine similarity index: ${similarity.toFixed(4)}\n\nPlease analyze their relationship concept.`;
      const result = await requestAIInference(systemMessage, userMessage, settings);
      setExplanation(result);
    } catch (err: any) {
      setExplainError(err.message || "Failed to trigger AI explanation inference.");
    } finally {
      setIsExplaining(false);
    }
  };

  // Similarity description and colors
  let simLabel = "Orthogonal (No correlation)";
  let simColor = "text-slate-400";
  let simBg = "bg-slate-900";
  
  if (similarity > 0.8) {
    simLabel = "Highly Synonymous!";
    simColor = "text-emerald-400";
    simBg = "bg-emerald-950/20";
  } else if (similarity > 0.5) {
    simLabel = "Strong Semantic Alignment";
    simColor = "text-cyan-400";
    simBg = "bg-cyan-950/20";
  } else if (similarity > 0.25) {
    simLabel = "Mild Contextual Connection";
    simColor = "text-indigo-400";
    simBg = "bg-indigo-950/20";
  } else if (similarity < -0.3) {
    simLabel = "Inverse / Opposite Semantic Context";
    simColor = "text-pink-400";
    simBg = "bg-pink-950/20";
  }

  return (
    <div className="space-y-5">
      
      {/* 1. Connection Telemetry Panel */}
      <div className={`rounded-2xl transition-all border overflow-hidden ${
        isLight 
          ? 'bg-white border-slate-200/80 shadow-md shadow-slate-100/40' 
          : 'bg-slate-900/60 backdrop-blur-md border-indigo-500/20 glow-indigo'
      }`}>
        
        {/* Module Header */}
        <div className={`p-4 border-b flex justify-between items-center transition-colors ${
          isLight 
            ? 'bg-slate-50/80 border-slate-200 text-slate-800' 
            : 'bg-slate-950/50 border-slate-850 text-white'
        }`}>
          <div className="flex items-center gap-2">
            <Compass className={`w-4.5 h-4.5 ${isLight ? 'text-indigo-600' : 'text-indigo-400'}`} />
            <h3 className={`font-display font-semibold tracking-wide text-sm flex items-center ${isLight ? 'text-slate-850' : 'text-white'}`}>
              Real-Time Telemetry
              <InlineTooltip topic="similarity" theme={settings.theme} />
            </h3>
          </div>
          {selectedNodes.length > 0 && (
            <button 
              onClick={onClearSelection}
              className={`text-[10px] px-2.5 py-0.5 rounded transition-all cursor-pointer ${
                isLight 
                  ? 'bg-slate-200/80 text-slate-700 hover:bg-slate-300' 
                  : 'bg-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              Reset Selection
            </button>
          )}
        </div>

        {/* Selected nodes details */}
        {isTwoSelected && wordA && wordB ? (
          <div className="p-5 space-y-5 animate-fadeIn">
            
            {/* Visual alignment cards */}
            <div className="grid grid-cols-2 gap-3 items-center text-center">
              <div className={`p-3 rounded-xl border transition-colors ${
                isLight 
                  ? 'bg-slate-50 border-slate-200/50' 
                  : 'bg-slate-950 border-indigo-500/10'
              }`}>
                <span className="text-[9px] text-slate-500 uppercase font-mono block mb-1">NODE ALPHA</span>
                <span className={`font-display font-semibold block truncate ${isLight ? 'text-indigo-700' : 'text-indigo-300'}`}>{wordA.word}</span>
                <span className={`text-[8px] font-mono mt-0.5 block truncate ${isLight ? 'text-slate-400' : 'text-slate-600'}`}>({wordA.x.toFixed(3)}, {wordA.y.toFixed(3)})</span>
              </div>
              <div className={`p-3 rounded-xl border transition-colors ${
                isLight 
                  ? 'bg-slate-50 border-slate-200/50' 
                  : 'bg-slate-950 border-indigo-500/10'
              }`}>
                <span className="text-[9px] text-slate-500 uppercase font-mono block mb-1">NODE BETA</span>
                <span className={`font-display font-semibold block truncate ${isLight ? 'text-indigo-700' : 'text-cyan-300'}`}>{wordB.word}</span>
                <span className={`text-[8px] font-mono mt-0.5 block truncate ${isLight ? 'text-slate-400' : 'text-slate-600'}`}>({wordB.x.toFixed(3)}, {wordB.y.toFixed(3)})</span>
              </div>
            </div>

            {/* 1. Cosine similarity score meter (Slider-Style -1.0 to 1.0) */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs text-slate-400">
                <span className={`font-medium ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>Cosine Similarity Score</span>
                <span className={`font-mono text-sm font-bold ${isLight ? 'text-indigo-600' : simColor}`}>{similarity.toFixed(4)}</span>
              </div>

              {/* Slider meter block */}
              <div className={`relative h-6 rounded-lg flex items-center px-2 overflow-hidden border ${
                isLight ? 'bg-slate-100/50 border-slate-200' : 'bg-slate-950 border-slate-850'
              }`}>
                {/* Visual grid marker ticks */}
                <div className={`absolute left-1/2 top-0 bottom-0 w-px ${isLight ? 'bg-slate-300' : 'bg-slate-800'}`}></div> {/* Zero center */}
                <div className={`absolute left-[15%] top-1 bottom-1 w-px ${isLight ? 'bg-slate-200' : 'bg-slate-900'}`}></div>
                <div className={`absolute left-[85%] top-1 bottom-1 w-px ${isLight ? 'bg-slate-200' : 'bg-slate-900'}`}></div>
                
                {/* Sliding indicator pin */}
                <div 
                  className={`absolute top-0.5 bottom-0.5 w-[5px] rounded transition-all duration-300 bg-indigo-500 shadow-glow shadow-indigo-500`}
                  style={{ left: `calc(${((similarity + 1.0) / 2.0) * 100}% - 2.5px)` }}
                />
              </div>

              {/* Slider captions */}
              <div className="flex justify-between text-[8px] font-mono text-slate-500 px-1">
                <span>Opposing (-1.00)</span>
                <span>Orthogonal (0.00)</span>
                <span>Parallel (+1.00)</span>
              </div>

              {/* Category indicator description */}
              <div className={`p-2.5 rounded-xl text-xs font-sans text-center transition-all border ${
                isLight 
                  ? 'bg-indigo-50 border-indigo-100 text-indigo-850' 
                  : `${simBg} ${simColor} border-indigo-500/10`
              }`}>
                <span className="font-semibold">{simLabel}</span>
              </div>
            </div>

            {/* Direct Model Inference Explainer Box */}
            <div className={`p-3.5 rounded-xl border transition-all ${
              isLight 
                ? 'bg-slate-50 border-slate-200/80 text-slate-800' 
                : 'bg-slate-950/60 border-indigo-500/10 text-slate-200'
            }`}>
              <div className="flex items-center justify-between mb-2">
                <span className={`text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 ${
                  isLight ? 'text-indigo-700' : 'text-indigo-400'
                }`}>
                  <Sparkles className="w-3.5 h-3.5" />
                  AI Relationship Explainer ({settings.inferenceModel})
                </span>
                {settings.demoMode && (
                  <span className={`text-[9px] font-mono font-bold px-1.5 py-0.2 rounded ${
                    isLight ? 'bg-indigo-50 text-indigo-700' : 'bg-cyan-950/40 text-cyan-450'
                  }`}>
                    DEMO Mode
                  </span>
                )}
              </div>

              {explanation ? (
                <div className="space-y-2 text-xs leading-relaxed font-sans">
                  <p className={isLight ? 'text-slate-700 font-medium' : 'text-slate-300'}>{explanation}</p>
                  <button
                    onClick={() => setExplanation(null)}
                    className="text-[10px] text-indigo-600 hover:underline font-semibold block cursor-pointer"
                  >
                    ← Unfold/Show description trigger
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <p className={`text-[10px] leading-relaxed ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                    Explain the semantic and mental logic connecting <strong>&quot;{wordA.word}&quot;</strong> and <strong>&quot;{wordB.word}&quot;</strong> using high dimensional indices.
                  </p>
                  <button
                    onClick={handleExplainRelationship}
                    disabled={isExplaining}
                    className="w-full text-center py-2 px-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-600/50 text-white font-medium rounded-lg text-xs transition-all shadow active:translate-y-px cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    {isExplaining ? (
                      <>
                        <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                        Analyzing with {settings.inferenceModel}...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5 text-indigo-200 animate-pulse" />
                        Explain Semantic Link
                      </>
                    )}
                  </button>
                  {explainError && (
                    <p className="text-[10px] text-red-500 font-mono mt-1 leading-tight">{explainError}</p>
                  )}
                </div>
              )}
            </div>

            {/* 2. Visual formula representation */}
            <div className="space-y-2">
              <span className={`text-xs font-semibold block flex items-center gap-1 ${isLight ? 'text-slate-700' : 'text-slate-400'}`}>
                2D Projection Grid Euclidean Distance
                <InlineTooltip topic="pca" theme={settings.theme} />
              </span>
              
              <div className={`p-3 rounded-xl border text-[11px] font-mono leading-relaxed space-y-2 ${
                isLight 
                  ? 'bg-slate-50 border-slate-200/80 text-slate-700' 
                  : 'bg-slate-950/80 border-slate-850 text-slate-400'
              }`}>
                <div className="text-slate-500 font-sans font-medium text-[9px] uppercase tracking-wider mb-1">Mathematical Formula Substitution:</div>
                <div>
                  <span className={isLight ? 'text-indigo-700 font-bold' : 'text-indigo-400'}>Step 1: </span> 
                  <code className={isLight ? 'text-indigo-900' : 'text-cyan-300'}>d = √((x₂ - x₁)² + (y₂ - y₁)²)</code>
                </div>
                <div>
                  <span className={isLight ? 'text-indigo-700' : 'text-indigo-400'}>Step 2: </span>
                  <code className={isLight ? 'text-slate-800' : 'text-slate-300'}>
                    d = √(({wordB.x.toFixed(3)} - ({wordA.x.toFixed(3)}))² + ({wordB.y.toFixed(3)} - ({wordA.y.toFixed(3)}))²)
                  </code>
                </div>
                <div>
                  <span className={isLight ? 'text-indigo-700' : 'text-indigo-400'}>Step 3: </span> 
                  <code className={isLight ? 'text-slate-800' : 'text-slate-300'}>
                    d = √(({dx.toFixed(3)})² + ({dy.toFixed(3)})²)
                  </code>
                </div>
                <div className={`pt-2 border-t flex justify-between items-center font-sans ${
                  isLight ? 'border-slate-200' : 'border-slate-900'
                }`}>
                  <span className="text-[10px] text-slate-500 font-medium">Calculated Blueprint Distance:</span>
                  <span className="text-xs font-mono font-bold text-cyan-600">{euclidean2D.toFixed(5)}</span>
                </div>
              </div>
            </div>

          </div>
        ) : (
          <div className="p-8 text-center text-slate-500 space-y-3">
            <Orbit className={`w-8 h-8 mx-auto animate-spin ${isLight ? 'text-indigo-400/55' : 'text-indigo-500/20'}`} />
            <p className={`text-xs font-sans leading-relaxed ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
              Select any <strong className={isLight ? 'text-indigo-900 font-bold' : 'text-slate-300'}>two star nodes</strong> on the galaxy constellation map to visualize real-time vector math trajectories, similarity alignments, and dimensional ratios!
            </p>
            {selectedNodes.length === 1 && (
              <div className={`inline-flex gap-1.5 items-center p-1.5 px-3 border rounded-full text-[10px] font-semibold uppercase tracking-wider animate-pulse ${
                isLight 
                  ? 'bg-indigo-50 border-indigo-200 text-indigo-700' 
                  : 'bg-indigo-50/10 border-indigo-500/20 text-indigo-300'
              }`}>
                <span>Selected: &quot;{selectedNodes[0].word}&quot;</span>
                <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-ping"></span>
                <span>Select 2nd Word</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 2. Raw Embedding REST JSON Logger */}
      <div className={`rounded-2xl border overflow-hidden transition-colors ${
        isLight 
          ? 'bg-white border-slate-200/80 shadow-md shadow-slate-100/40' 
          : 'bg-slate-900/60 backdrop-blur-md border-indigo-500/20 glow-indigo'
      }`}>
        
        {/* Module Header */}
        <div className={`p-4 border-b flex justify-between items-center transition-colors ${
          isLight 
            ? 'bg-slate-50/80 border-slate-200 text-slate-800' 
            : 'bg-slate-950/50 border-slate-850 text-white'
        }`}>
          <div className="flex items-center gap-2">
            <Terminal className={`w-4.5 h-4.5 ${isLight ? 'text-indigo-600' : 'text-indigo-400'}`} />
            <h3 className={`font-display font-semibold tracking-wide text-sm flex items-center ${isLight ? 'text-slate-850' : 'text-white'}`}>
              Raw Data Inspector
              <InlineTooltip topic="embeddings" theme={settings.theme} />
            </h3>
          </div>
          <span className={`text-[9px] font-mono px-2 py-0.5 rounded uppercase font-bold ${
            isLight ? 'bg-slate-205 text-slate-700 border border-slate-200/85' : 'bg-slate-800 text-cyan-400'
          }`}>
            REST Console
          </span>
        </div>

        {/* Inspector block */}
        <div className={`p-4 transition-colors ${isLight ? 'bg-white' : 'bg-slate-950'}`}>
          {latestPayload ? (
            <div className="space-y-3 animate-fadeIn">
              
              {/* Endpoint banner */}
              <div className={`flex justify-between items-center text-[10px] font-mono pb-2 border-b ${
                isLight ? 'border-slate-100 text-slate-500' : 'border-slate-905 text-slate-400'
              }`}>
                <span className={isLight ? 'text-indigo-700 font-semibold' : 'text-indigo-400'}>POST {latestPayload.endpoint}</span>
                <span>{new Date(latestPayload.timestamp).toLocaleTimeString()}</span>
              </div>

              {/* JSON render box with double tabs */}
              <div className="space-y-1.5">
                <span className="text-[9px] text-slate-500 block uppercase tracking-wider font-mono">Response Payload Content (JSON):</span>
                <pre className={`p-3 text-[10px] font-mono leading-relaxed rounded-xl max-h-56 overflow-y-auto select-all border ${
                  isLight 
                    ? 'bg-slate-50 border-slate-200/70 text-indigo-905' 
                    : 'bg-slate-900 border-slate-850 text-emerald-400'
                }`}>
                  {latestPayload.responseBody}
                </pre>
              </div>

              <div className="flex items-center justify-between pt-1 text-[9px] text-slate-500 font-mono">
                <span className={isLight ? 'text-emerald-700 font-bold' : 'text-slate-400'}>Status ID: 200 SUCCESS</span>
                <span>Cache: {latestPayload.endpoint === "LOCALCACHE" ? "HIT" : "MISS"}</span>
              </div>
            </div>
          ) : (
            <div className={`p-6 text-center font-mono space-y-2 transition-colors ${isLight ? 'bg-slate-50/55 text-slate-500' : 'text-slate-500 bg-slate-950'}`}>
              <Cpu className="w-6 h-6 text-slate-400/55 mx-auto" />
              <p className={`text-[10px] uppercase font-bold tracking-wider ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>Awaiting REST Query Logs</p>
              <p className={`text-[11.5px] font-sans leading-normal ${isLight ? 'text-slate-500' : 'text-slate-500'}`}>
                Type words inside the workspace and execution modes to capture raw HTTP JSON headers, model targets, and list payload arrays here!
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
