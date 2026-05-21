import React, { useRef, useEffect, useState } from 'react';
import { EmbeddingNode } from '../types';
import { Sparkles, HelpCircle } from 'lucide-react';

interface ConstellationCanvasProps {
  nodes: EmbeddingNode[];
  selectedNodeIds: string[];
  hoveredNodeId: string | null;
  setHoveredNodeId: (id: string | null) => void;
  onSelectNode: (id: string) => void;
  appMode: 'sandbox' | 'game' | 'math';
  nearestNeighborId?: string | null; // For vector math search result
  mathFormulaIds?: { word1Id?: string; word2Id?: string; word3Id?: string }; // Vector Math trajectory
  theme?: 'light' | 'dark'; // Light or Dark theme
}

export default function ConstellationCanvas({
  nodes,
  selectedNodeIds,
  hoveredNodeId,
  setHoveredNodeId,
  onSelectNode,
  appMode,
  nearestNeighborId,
  mathFormulaIds,
  theme = 'light'
}: ConstellationCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 600, height: 450 });
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [pulsePhase, setPulsePhase] = useState(0);

  // Keep track of animation loop phase for star pulses and vortex rotation under Game Mode
  useEffect(() => {
    let animId: number;
    const updatePulse = () => {
      setPulsePhase((prev) => (prev + 0.04) % (Math.PI * 2));
      animId = requestAnimationFrame(updatePulse);
    };
    animId = requestAnimationFrame(updatePulse);
    return () => cancelAnimationFrame(animId);
  }, []);

  // Responsive canvas sizing
  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        const { clientWidth } = containerRef.current;
        // Keep standard beautiful aspect ratio
        const height = Math.max(380, Math.min(500, clientWidth * 0.7));
        setDimensions({ width: clientWidth, height });
      }
    };
    
    handleResize();
    const resizeObserver = new ResizeObserver(handleResize);
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }
    return () => resizeObserver.disconnect();
  }, []);

  // Matrix translation: Projected 2D [-1.1, 1.1] coordinate system to pixel coordinates
  const toPixels = (x: number, y: number) => {
    const padX = 75;
    const padY = 75;
    const halfW = dimensions.width / 2;
    const halfH = dimensions.height / 2;
    
    // Scale vectors so they utilize maximum real-estate safely
    const posX = halfW + x * (halfW - padX);
    const posY = halfH + y * (halfH - padY);
    return { x: posX, y: posY };
  };

  // Convert pixel coordinates back to mathematical 2D space [-1.1, 1.1]
  const toMath = (px: number, py: number) => {
    const padX = 75;
    const padY = 75;
    const halfW = dimensions.width / 2;
    const halfH = dimensions.height / 2;
    const mx = (px - halfW) / (halfW - padX);
    const my = (py - halfH) / (halfH - padY);
    return { x: mx, y: my };
  };

  // Redraw the entire Star Constellation Map
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Apply High DPI Canvas Scaling
    const dpr = window.devicePixelRatio || 1;
    canvas.width = dimensions.width * dpr;
    canvas.height = dimensions.height * dpr;
    ctx.scale(dpr, dpr);

    // 1. Clear background & Draw space base depending on active theme
    const isLight = theme === 'light';
    ctx.fillStyle = isLight ? '#f8fafc' : '#030712'; // Light Slate 50 vs Deep Slate 950
    ctx.fillRect(0, 0, dimensions.width, dimensions.height);

    // 2. Draw Space Grid with glowing focus lines
    const drawGrid = () => {
      ctx.strokeStyle = isLight ? 'rgba(99, 102, 241, 0.08)' : 'rgba(99, 102, 241, 0.05)';
      ctx.lineWidth = 1;
      
      // Vertical grid
      const columns = 16;
      for (let i = 1; i < columns; i++) {
        const gx = (dimensions.width / columns) * i;
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, dimensions.height);
        ctx.stroke();
      }
      
      // Horizontal grid
      const rows = 12;
      for (let i = 1; i < rows; i++) {
        const gy = (dimensions.height / rows) * i;
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(dimensions.width, gy);
        ctx.stroke();
      }

      // Draw horizontal & vertical center axes with slightly higher opacity
      ctx.strokeStyle = isLight ? 'rgba(99, 102, 241, 0.22)' : 'rgba(99, 102, 241, 0.12)';
      ctx.lineWidth = 1.5;
      
      ctx.beginPath();
      ctx.moveTo(dimensions.width / 2, 0);
      ctx.lineTo(dimensions.width / 2, dimensions.height);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, dimensions.height / 2);
      ctx.lineTo(dimensions.width, dimensions.height / 2);
      ctx.stroke();
    };
    drawGrid();

    // 3. Draw game Singularity circles in "Semantic Hot & Cold"
    if (appMode === 'game') {
      const center = toPixels(0, 0);
      
      // Draw radar dissimilarity distance concentric orbits
      ctx.lineWidth = 1;
      const orbits = [0.25, 0.5, 0.75, 1.0];
      orbits.forEach((orbit, index) => {
        const radius = orbit * (dimensions.width / 2 - 75);
        ctx.strokeStyle = `rgba(129, 140, 248, ${0.05 + (1 - index * 0.25) * 0.05})`;
        ctx.beginPath();
        ctx.arc(center.x, center.y, radius, 0, Math.PI * 2);
        ctx.stroke();

        // Print distance metrics
        ctx.fillStyle = 'rgba(148, 163, 184, 0.3)';
        ctx.font = '9px monospace';
        ctx.fillText(`SIM ${(1.0 - orbit).toFixed(2)}`, center.x + radius + 4, center.y - 4);
      });

      // Draw glowing central singularity vortex
      const vortexRadius = 14 + Math.sin(pulsePhase * 2) * 2.5;
      const gradient = ctx.createRadialGradient(center.x, center.y, 2, center.x, center.y, vortexRadius);
      gradient.addColorStop(0, '#ffffff');
      gradient.addColorStop(0.2, '#f472b6'); // pink glow
      gradient.addColorStop(0.6, '#818cf8'); // indigo portal
      gradient.addColorStop(1, 'transparent');
      
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(center.x, center.y, vortexRadius * 1.5, 0, Math.PI * 2);
      ctx.fill();

      // Label the target singularity vortex
      ctx.fillStyle = '#ffffff';
      ctx.font = '600 10px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SECRET TARGET SINGULARITY', center.x, center.y - vortexRadius - 6);
    }

    // 4. Draw trajectory path vector laser line in Vector Algebra Mode C
    if (appMode === 'math' && mathFormulaIds) {
      const { word1Id, word2Id, word3Id } = mathFormulaIds;
      const w1 = nodes.find(n => n.id === word1Id);
      const w2 = nodes.find(n => n.id === word2Id);
      const w3 = nodes.find(n => n.id === word3Id);
      const targetNode = nodes.find(n => n.id === nearestNeighborId);

      // Trajectory Math Drawing Step-by-Step
      if (w1 && w2) {
        const p1 = toPixels(w1.x, w1.y);
        const p2 = toPixels(w2.x, w2.y);
        
        // Algebra link: [Word 1] - [Word 2]
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.4)'; // Red subtractions
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
        ctx.setLineDash([]);
        
        // Trajectory laser arrow midpoint
        ctx.fillStyle = '#ef4444';
        ctx.font = 'bold 9px monospace';
        ctx.fillText('-', (p1.x + p2.x) / 2, (p1.y + p2.y) / 2 - 5);
      }

      if (w2 && w3) {
        const p2 = toPixels(w2.x, w2.y);
        const p3 = toPixels(w3.x, w3.y);
        
        ctx.strokeStyle = 'rgba(16, 185, 129, 0.4)'; // Green addition
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(p2.x, p2.y);
        ctx.lineTo(p3.x, p3.y);
        ctx.stroke();
        ctx.setLineDash([]);
        
        ctx.fillStyle = '#10b981';
        ctx.font = 'bold 9px monospace';
        ctx.fillText('+', (p2.x + p3.x) / 2, (p2.y + p3.y) / 2 - 5);
      }

      // Draw Result trajectory pointing from Word 3 to nearest neighbor target star!
      if (w3 && targetNode && w3.id !== targetNode.id) {
        const p3 = toPixels(w3.x, w3.y);
        const pt = toPixels(targetNode.x, targetNode.y);

        // Neon emerald laser projection
        const grad = ctx.createLinearGradient(p3.x, p3.y, pt.x, pt.y);
        grad.addColorStop(0, 'rgba(14, 165, 233, 0.2)'); // cyan starting
        grad.addColorStop(1, 'rgba(6, 182, 212, 0.85)'); // vibrant cyan target

        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.5;
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#06b6d4';
        
        ctx.beginPath();
        ctx.moveTo(p3.x, p3.y);
        ctx.lineTo(pt.x, pt.y);
        ctx.stroke();
        
        // Remove shadows
        ctx.shadowBlur = 0;

        // Draw math laser arrow pointer head
        const angle = Math.atan2(pt.y - p3.y, pt.x - p3.x);
        ctx.fillStyle = '#06b6d4';
        ctx.beginPath();
        ctx.moveTo(pt.x, pt.y);
        ctx.lineTo(pt.x - 8 * Math.cos(angle - Math.PI / 6), pt.y - 8 * Math.sin(angle - Math.PI / 6));
        ctx.lineTo(pt.x - 8 * Math.cos(angle + Math.PI / 6), pt.y - 8 * Math.sin(angle + Math.PI / 6));
        ctx.closePath();
        ctx.fill();
        
        // Trajectory middle label
        ctx.font = 'semibold 8px "JetBrains Mono", monospace';
        ctx.fillStyle = '#22d3ee';
        ctx.textAlign = 'center';
        ctx.fillText('PROJECTION', (p3.x + pt.x) / 2, (p3.y + pt.y) / 2 - 8);
      }
    }

    // 5. Draw interactive link connector laser between selected node 1 and selected node 2
    if (selectedNodeIds.length === 2) {
      const nodeA = nodes.find(n => n.id === selectedNodeIds[0]);
      const nodeB = nodes.find(n => n.id === selectedNodeIds[1]);
      
      if (nodeA && nodeB) {
        const posA = toPixels(nodeA.x, nodeA.y);
        const posB = toPixels(nodeB.x, nodeB.y);
        
        // Let's create an animated cybernetic neon laser light pulse line
        ctx.shadowBlur = 12;
        ctx.shadowColor = '#6366f1';
        ctx.strokeStyle = '#a5b4fc';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(posA.x, posA.y);
        ctx.lineTo(posB.x, posB.y);
        ctx.stroke();
        
        // Inner hot-core laser line
        ctx.shadowBlur = 0;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(posA.x, posA.y);
        ctx.lineTo(posB.x, posB.y);
        ctx.stroke();

        // Draw sparking particles moving along the laser link
        const dx = posB.x - posA.x;
        const dy = posB.y - posA.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const t = (pulsePhase * 5) % 1; // loop value 0 -> 1
        const spX = posA.x + dx * t;
        const spY = posA.y + dy * t;

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(spX, spY, 4, 0, Math.PI * 2);
        ctx.fill();
        
        // Pulsate outer link flare at sparks
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#22d3ee';
        ctx.fillStyle = '#22d3ee';
        ctx.beginPath();
        ctx.arc(spX, spY, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    }

    // 6. Draw individual glowing stars (EmbeddingNodes)
    nodes.forEach((node) => {
      const pos = toPixels(node.x, node.y);
      const isHovered = node.id === hoveredNodeId;
      const isSelected = selectedNodeIds.includes(node.id);
      const isNearestAlgebra = appMode === 'math' && node.id === nearestNeighborId;

      // Assign visual theme traits based on mode parameters
      let starColor = '#6366f1'; // Indigo default sandbox
      let starSize = 5.5;
      
      if (node.color) {
        starColor = node.color;
      } else if (appMode === 'game' && node.isGuess) {
        // Temperature colouring for Semantic Search
        const sim = node.similarityToTarget ?? 0;
        if (sim > 0.65) {
          starColor = '#f43f5e'; // Neon Red Hot
        } else if (sim > 0.33) {
          starColor = '#f97316'; // Orange Warm
        } else {
          starColor = '#38bdf8'; // Ice Blue Cold
        }
      }

      // Special highlight sizes for active components
      if (isSelected) {
        starColor = '#ffffff';
        starSize = 8;
      } else if (isHovered) {
        starSize = 8.5;
      } else if (isNearestAlgebra) {
        starColor = '#34d399'; // Emerald target nearest algebra
        starSize = 8.5;
      }

      // Draw orbital star halo backdrop
      ctx.beginPath();
      const haloRadius = starSize * (isSelected ? 2.5 : isHovered ? 2.2 : 1.7);
      const pulseScalar = 0.2 * Math.sin(pulsePhase * 3 + node.timestamp);
      
      const opacity = isSelected ? 0.35 : isHovered ? 0.3 : 0.12;
      ctx.fillStyle = starColor;
      ctx.globalAlpha = opacity + pulseScalar;
      ctx.arc(pos.x, pos.y, haloRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1.0; // reset

      // Draw crisp star core
      if (isNearestAlgebra) {
        // Draw an elegant pulsing mathematical target target reticle / star
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#34d399';
        ctx.strokeStyle = '#34d399';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, starSize + Math.sin(pulsePhase * 4) * 2, 0, Math.PI * 2);
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      ctx.fillStyle = starColor;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, starSize, 0, Math.PI * 2);
      ctx.fill();

      // White hot core dot inside selected/hovered nodes
      if (isSelected || isHovered) {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, starSize * 0.45, 0, Math.PI * 2);
        ctx.fill();
      }

      // Star word label tag text
      let fontSetting = '11px "Space Grotesk", sans-serif';
      if (isHovered || isSelected) fontSetting = 'semibold 12px "Space Grotesk", sans-serif';
      else if (isNearestAlgebra) fontSetting = 'bold 12px "Space Grotesk", sans-serif';

      ctx.font = fontSetting;
      // Shadow / contrast background pill for text legibility
      const textWidth = ctx.measureText(node.word).width;
      
      if (theme === 'light') {
        ctx.fillStyle = isSelected ? '#4f46e5' : 'rgba(255, 255, 255, 0.94)';
        ctx.fillRect(pos.x - textWidth / 2 - 6, pos.y + (fontSetting.includes('12px') ? 11 : 10), textWidth + 12, 17);
        ctx.strokeStyle = isSelected ? '#4f46e5' : 'rgba(99, 102, 241, 0.2)';
        ctx.lineWidth = 1;
        ctx.strokeRect(pos.x - textWidth / 2 - 6, pos.y + (fontSetting.includes('12px') ? 11 : 10), textWidth + 12, 17);
      } else {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
        ctx.fillRect(pos.x - textWidth / 2 - 5, pos.y + (fontSetting.includes('12px') ? 11 : 10), textWidth + 10, 16);
        
        // Draw border box for special stars
        if (isNearestAlgebra) {
          ctx.strokeStyle = '#34d399';
          ctx.lineWidth = 1;
          ctx.strokeRect(pos.x - textWidth / 2 - 5, pos.y + 11, textWidth + 10, 16);
        } else if (isSelected) {
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1;
          ctx.strokeRect(pos.x - textWidth / 2 - 5, pos.y + 11, textWidth + 10, 16);
        }
      }

      // Print actual label characters
      if (theme === 'light') {
        ctx.fillStyle = isSelected 
          ? '#ffffff' 
          : isNearestAlgebra 
          ? '#047857' // deep rich emerald green
          : isHovered 
          ? '#312e81' // rich dark indigo
          : '#1e293b'; // visible high contrast slate
      } else {
        ctx.fillStyle = isSelected 
          ? '#ffffff' 
          : isNearestAlgebra 
          ? '#10b981' 
          : isHovered 
          ? '#e2e8f0' 
          : 'rgba(226, 232, 240, 0.85)';
      }
      ctx.textAlign = 'center';
      
      const textY = pos.y + (fontSetting.includes('12px') ? 23 : 21);
      ctx.fillText(node.word, pos.x, textY);
    });

  }, [dimensions, nodes, selectedNodeIds, hoveredNodeId, appMode, nearestNeighborId, mathFormulaIds, pulsePhase, theme]);

  // Handle cursor hover intersection detection
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    
    setMousePos({ x: px, y: py });

    // Look for hovering star inside intersection threshold
    let foundId: string | null = null;
    const hoverRadius = 16; // Pixels distance check

    for (const node of nodes) {
      const pos = toPixels(node.x, node.y);
      const dx = px - pos.x;
      const dy = py - pos.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist <= hoverRadius) {
        foundId = node.id;
        break;
      }
    }
    
    if (foundId !== hoveredNodeId) {
      setHoveredNodeId(foundId);
    }
  };

  // Select node click triggers
  const handleCanvasClick = () => {
    if (hoveredNodeId) {
      onSelectNode(hoveredNodeId);
    }
  };

  const hoveredNode = nodes.find(n => n.id === hoveredNodeId);
  const isLight = theme === 'light';

  return (
    <div 
      ref={containerRef} 
      className={`relative w-full overflow-hidden rounded-2xl aspect-video select-none transition-colors border ${
        isLight 
          ? 'bg-white border-slate-200/80 shadow-md shadow-slate-100/50' 
          : 'bg-gray-950 border-slate-800/80 shadow-2xl'
      }`}
    >
      
      {/* Absolute canvas */}
      <canvas
        ref={canvasRef}
        style={{ width: dimensions.width, height: dimensions.height }}
        onMouseMove={handleMouseMove}
        onClick={handleCanvasClick}
        className="block cursor-crosshair"
      />

      {/* Cybernetic overlay labels */}
      <div className="absolute top-4 left-4 pointer-events-none space-y-1">
        <h4 className={`text-[10px] font-mono uppercase tracking-widest font-bold flex items-center gap-1.5 ${
          isLight ? 'text-indigo-600' : 'text-indigo-400'
        }`}>
          <Sparkles className={`w-3 h-3 animate-spin ${isLight ? 'text-indigo-500' : 'text-cyan-400'}`} />
          {appMode === 'sandbox' && 'Constellation Sandbox Grid'}
          {appMode === 'game' && 'Target Singularity Contours'}
          {appMode === 'math' && 'Word Matrix Projections'}
        </h4>
        <p className={`text-[9px] font-mono ${isLight ? 'text-slate-500' : 'text-slate-600'}`}>
          Interactive WebGL Canvas • 2D Dimension Projection Area
        </p>
      </div>

      {nodes.length === 0 && (
        <div className={`absolute inset-0 z-10 flex flex-col items-center justify-center p-6 text-center pointer-events-none ${
          isLight ? 'bg-slate-50/40' : 'bg-slate-950/40'
        }`}>
          <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-3 border ${
            isLight ? 'bg-white border-indigo-200/50' : 'bg-slate-900 border-indigo-500/30'
          }`}>
            <HelpCircle className={`w-6 h-6 animate-pulse ${isLight ? 'text-indigo-600' : 'text-indigo-400'}`} />
          </div>
          <p className={`text-sm font-semibold tracking-wide ${isLight ? 'text-slate-800' : 'text-slate-300'}`}>
            Vector Space is Empty
          </p>
          <p className={`text-xs mt-1 max-w-xs leading-relaxed ${isLight ? 'text-slate-500' : 'text-slate-500'}`}>
            {appMode === 'game' 
             ? "Type semantic guesses below to discover the target singularity word!" 
             : "Enter a word or insert short phrases below to project them into space."}
          </p>
        </div>
      )}

      {/* Responsive rich micro-tooltip displaying coordinate projection data & 1536 raw vector dimensions */}
      {hoveredNode && (
        <div 
          className={`absolute z-40 rounded-xl p-4 max-w-xs text-xs space-y-2 pointer-events-auto select-text font-mono overflow-hidden border shadow-xl ${
            isLight 
              ? 'bg-white border-indigo-200 text-slate-800 shadow-indigo-100/50' 
              : 'bg-slate-950/95 border-indigo-500/40 text-slate-200 shadow-black'
          }`}
          style={{
            // Keep tooltip responsive relative to cursor pos inside bounds
            left: mousePos.x + 18 + 260 > dimensions.width ? mousePos.x - 280 : mousePos.x + 18,
            top: mousePos.y + 18 + 200 > dimensions.height ? mousePos.y - 180 : mousePos.y + 18,
          }}
        >
          <div className={`pb-1.5 flex items-center justify-between border-b ${
            isLight ? 'border-slate-100' : 'border-slate-850'
          }`}>
            <span className={`font-semibold font-sans text-xs truncate ${isLight ? 'text-slate-950' : 'text-slate-200'}`}>
              {hoveredNode.word}
            </span>
            <span className={`text-[9px] px-1.5 py-0.5 rounded tracking-widest font-mono font-bold ${
              isLight ? 'bg-indigo-50 text-indigo-700' : 'bg-indigo-50/20 text-indigo-300'
            }`}>
              ASTRO_NODE
            </span>
          </div>

          <div className="grid grid-cols-2 gap-1.5 text-[10px]">
            <div>
              <span className={`block text-[9px] ${isLight ? 'text-slate-400' : 'text-slate-500'}`}>PROJECTED X</span>
              <span className="font-semibold text-indigo-600">
                {hoveredNode.x.toFixed(4)}
              </span>
            </div>
            <div>
              <span className={`block text-[9px] ${isLight ? 'text-slate-400' : 'text-slate-500'}`}>PROJECTED Y</span>
              <span className="font-semibold text-indigo-600">
                {hoveredNode.y.toFixed(4)}
              </span>
            </div>
          </div>

          <div className="space-y-1">
            <span className={`block text-[9px] uppercase tracking-wider ${isLight ? 'text-slate-400' : 'text-slate-400'}`}>
              Raw Embedding Snippet (1,536 dimensions)
            </span>
            {/* Scrollable coordinates sequence */}
            <div className={`p-1 px-2 rounded text-[9px] leading-wider max-h-20 overflow-y-auto overflow-x-hidden font-mono text-left select-all border ${
              isLight 
                ? 'bg-slate-50 border-slate-100 text-slate-700' 
                : 'bg-slate-900 border-slate-850 text-slate-400'
            }`}>
              {`[`}
              <div className="grid grid-cols-3 gap-x-1 font-mono py-0.5">
                {hoveredNode.vector.slice(0, 18).map((num, idx) => (
                  <span key={idx} className={idx % 2 === 0 ? 'text-indigo-600' : 'text-emerald-600'}>
                    {num.toFixed(5)}
                  </span>
                ))}
                <span className={`col-span-3 text-center py-0.5 ${isLight ? 'text-slate-400' : 'text-slate-500'}`}>... 1518 more dims ...</span>
              </div>
              {`]`}
            </div>
          </div>
          
          <div className="text-[9px] text-slate-400 italic text-right leading-none">
            Left-click star to select and check connection similarity
          </div>
        </div>
      )}
    </div>
  );
}
