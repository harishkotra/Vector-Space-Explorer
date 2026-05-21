import React, { useState } from 'react';
import { HelpCircle, Info, BookOpen, ChevronRight, Minimize2, Lightbulb, Sparkles } from 'lucide-react';

interface TooltipProps {
  topic: 'embeddings' | 'pca' | 'similarity';
}

export const EXPLANATIONS = {
  embeddings: {
    title: "Word Embeddings",
    subtitle: "Turning words into machine-readable numeric coordinates",
    summary: "An embedding maps semantic concepts (words/sentences) into a dense vector space with hundreds or thousands of dimensions. Words that share related contexts or conceptual meanings end up positioned closely within this high-dimensional landscape.",
    technical: "For example, OpenAI's text-embedding-3-small generates a 1,536-dimension float array. Each coordinate represents an abstract semantic coordinate feature. By encoding words as vectors, we can perform standard algebraic math on human vocabulary!"
  },
  pca: {
    title: "Dimensionality Reduction",
    subtitle: "Squashing a 1,536-dimensional space onto a flat 2D projection",
    summary: "As humans, we cannot visualize 1,536 orthogonal axes. We use Principal Component Analysis (PCA) to find the primary linear combinations (eigenvectors) that capture the maximum variance of our active word matrix inside a flat 2D projection.",
    technical: "Imagine squashing a 1,536-room house down into a flat 2D blueprint floor plan. It projects similar words near each other so that we can visually inspect vector grouping without losing semantic clustering characteristics."
  },
  similarity: {
    title: "Vector Similarity Metrics",
    subtitle: "Euclidean Spatial Distance vs. Cosine Angular Similarity",
    summary: "Euclidean Distance measures the straight-line spatial distance between two points in space. Cosine Similarity, however, measures the cosine of the angle between two pointing vectors starting from the coordinate grid source origin.",
    technical: "Under Cosine Similarity (ranging from -1.0 to +1.0), the absolute length of long vectors (due to long text/word occurrences) does not distort comparison. We inspect solely the angle trajectory. A similarity of +1.0 means the vectors point in the identical direction, 0.0 means orthogonal, and -1.0 indicates opposing trajectories."
  }
};

interface EducationalGlossaryProps {
  theme?: 'light' | 'dark';
}

export default function EducationalGlossary({ theme = 'light' }: EducationalGlossaryProps) {
  const [activeTopic, setActiveTopic] = useState<'embeddings' | 'pca' | 'similarity' | null>(null);
  const isLight = theme === 'light';

  return (
    <div className={`rounded-2xl border p-5 space-y-4 transition-all ${
      isLight 
        ? 'bg-white border-slate-205 shadow-md shadow-slate-100/40 text-slate-800' 
        : 'bg-slate-900/60 backdrop-blur-md border-indigo-500/20 glow-indigo text-slate-200'
    }`}>
      <div className="flex items-center gap-2 mb-2">
        <BookOpen className={`w-5 h-5 ${isLight ? 'text-indigo-600' : 'text-indigo-400'}`} />
        <h3 className={`font-display font-semibold tracking-wide text-sm flex items-center gap-2 ${isLight ? 'text-slate-850' : 'text-white'}`}>
          Vector Academy
          <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full uppercase font-bold tracking-wider ${
            isLight ? 'bg-indigo-50 text-indigo-700' : 'bg-indigo-50/20 text-indigo-300'
          }`}>Interactive Guide</span>
        </h3>
      </div>
      
      <p className={`text-xs leading-relaxed ${isLight ? 'text-slate-600 font-medium' : 'text-slate-400'}`}>
        Understand the core linear algebra concepts that power LLMs, search engines, and modern vector databases.
      </p>

      {/* Button list */}
      <div className="space-y-2">
        {(Object.keys(EXPLANATIONS) as Array<keyof typeof EXPLANATIONS>).map((key) => {
          const exp = EXPLANATIONS[key];
          return (
            <button
              key={key}
              onClick={() => setActiveTopic(activeTopic === key ? null : key)}
              className={`w-full text-left p-3 rounded-xl border transition-all flex items-center justify-between text-xs cursor-pointer ${
                activeTopic === key 
                  ? isLight
                    ? 'bg-indigo-50 border-indigo-400/60 text-indigo-900 shadow-sm'
                    : 'bg-indigo-950/50 border-indigo-500/40 text-indigo-200' 
                  : isLight
                    ? 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100/80'
                    : 'bg-slate-950/40 border-slate-800/80 text-slate-300 hover:bg-slate-950/80 hover:border-slate-800'
              }`}
            >
              <div className="space-y-0.5">
                <span className={`font-semibold block ${
                  activeTopic === key
                    ? isLight ? 'text-indigo-950' : 'text-slate-200'
                    : isLight ? 'text-slate-800' : 'text-slate-300'
                }`}>{exp.title}</span>
                <span className={`text-[10px] line-clamp-1 ${isLight ? 'text-slate-500' : 'text-slate-500'}`}>{exp.subtitle}</span>
              </div>
              <ChevronRight className={`w-4 h-4 text-slate-500 transition-transform ${activeTopic === key ? 'rotate-90 text-indigo-500' : ''}`} />
            </button>
          );
        })}
      </div>

      {/* Expanded card */}
      {activeTopic && (
        <div className={`p-4 rounded-xl border space-y-3 animate-fadeIn ${
          isLight ? 'bg-slate-50/50 border-slate-200 text-slate-800' : 'bg-slate-950/60 border-slate-850 text-slate-200'
        }`}>
          <div className="flex items-center justify-between">
            <span className={`text-xs font-semibold flex items-center gap-1.5 ${isLight ? 'text-indigo-700' : 'text-cyan-400'}`}>
              <Lightbulb className="w-3.5 h-3.5" />
              Deep Dive Explanation
            </span>
            <button 
              onClick={() => setActiveTopic(null)}
              className={`text-[10px] flex items-center gap-1 px-2 py-0.5 rounded cursor-pointer ${
                isLight ? 'bg-slate-200 hover:bg-slate-300 text-slate-750' : 'bg-slate-900 text-slate-500 hover:text-white'
              }`}
            >
              <Minimize2 className="w-2.5 h-2.5" /> Close
            </button>
          </div>
          
          <div className="space-y-2.5">
            <h4 className={`text-sm font-bold tracking-tight ${isLight ? 'text-slate-950' : 'text-white'}`}>{EXPLANATIONS[activeTopic].title}</h4>
            <p className={`text-xs leading-relaxed font-sans ${isLight ? 'text-slate-650 font-medium' : 'text-slate-300'}`}>{EXPLANATIONS[activeTopic].summary}</p>
            <div className={`p-3 border-l-2 text-[11px] leading-relaxed font-mono rounded-r ${
              isLight 
                ? 'bg-indigo-50/65 border-indigo-500 text-indigo-950' 
                : 'bg-indigo-950/20 border-indigo-500/50 text-slate-400'
            }`}>
              <div className={`font-semibold mb-1 uppercase tracking-wider text-[9px] ${isLight ? 'text-indigo-805' : 'text-indigo-400'}`}>Mathematical Intuition</div>
              {EXPLANATIONS[activeTopic].technical}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface InlineTooltipProps {
  topic: 'embeddings' | 'pca' | 'similarity';
  theme?: 'light' | 'dark';
}

export function InlineTooltip({ topic, theme = 'light' }: InlineTooltipProps) {
  const [show, setShow] = useState(false);
  const data = EXPLANATIONS[topic];
  const isLight = theme === 'light';

  return (
    <span className="relative inline-block ml-1 align-middle">
      <button
        type="button"
        onMouseEnter={() => setShow(true)}
        onMouseLeave={() => setShow(false)}
        onClick={() => setShow(!show)}
        className={`p-0.5 inline-flex items-center justify-center rounded-full transition-all cursor-help focus:outline-none ${
          isLight 
            ? 'bg-slate-200 hover:bg-slate-300 text-slate-600 hover:text-indigo-800' 
            : 'bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-indigo-400'
        }`}
        title="View Concept Explanation"
      >
        <Info className="w-3 h-3" />
      </button>

      {show && (
        <span className={`absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 w-72 p-4 rounded-xl text-left shadow-2xl transition-all animate-fadeIn border ${
          isLight 
            ? 'bg-white border-indigo-150 text-slate-800 shadow-slate-200/60' 
            : 'bg-slate-950 border-indigo-500/40 text-slate-200 shadow-black'
        }`}>
          <span className={`block font-semibold text-xs mb-1 font-display flex items-center gap-1.5 border-b pb-1.5 ${
            isLight ? 'text-indigo-950 border-slate-100' : 'text-white border-slate-900'
          }`}>
            <Sparkles className={`w-3.5 h-3.5 animate-pulse ${isLight ? 'text-indigo-600' : 'text-indigo-400'}`} />
            {data.title}
          </span>
          <span className={`block text-[11px] leading-normal mb-2 ${isLight ? 'text-slate-650 font-medium' : 'text-slate-400'}`}>
            {data.summary}
          </span>
          <span className={`block text-[10px] font-mono italic leading-normal p-2 rounded border ${
            isLight 
              ? 'bg-indigo-50 text-indigo-950 border-indigo-100' 
              : 'bg-indigo-950/20 text-indigo-300 border-indigo-500/10'
          }`}>
            {data.technical}
          </span>
          <span className={`absolute left-1/2 -bottom-1 -translate-x-1/2 w-2 h-2 rotate-45 border-r border-b ${
            isLight ? 'bg-white border-slate-200/90' : 'bg-slate-950 border-indigo-500/40'
          }`}></span>
        </span>
      )}
    </span>
  );
}
