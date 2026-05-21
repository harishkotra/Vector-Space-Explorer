import React, { useState } from 'react';
import { Settings } from '../types';
import { Key, Globe, Cpu, Sparkles, X, Info } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: Settings;
  onSave: (newSettings: Settings) => void;
}

export default function SettingsModal({ isOpen, onClose, settings, onSave }: SettingsModalProps) {
  const [baseUrl, setBaseUrl] = useState(settings.baseUrl);
  const [apiKey, setApiKey] = useState(settings.apiKey);
  const [model, setModel] = useState(settings.model);
  const [inferenceModel, setInferenceModel] = useState(settings.inferenceModel || 'gpt-4o-mini');
  const [theme, setTheme] = useState<'light' | 'dark'>(settings.theme || 'light');
  const [demoMode, setDemoMode] = useState(settings.demoMode);
  const [successMsg, setSuccessMsg] = useState('');

  // Expandable info toggle state for each config parameter
  const [showBaseUrlInfo, setShowBaseUrlInfo] = useState(false);
  const [showApiKeyInfo, setShowApiKeyInfo] = useState(false);
  const [showEmbeddingInfo, setShowEmbeddingInfo] = useState(false);
  const [showInferenceInfo, setShowInferenceInfo] = useState(false);

  if (!isOpen) return null;

  const isLight = theme === 'light';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      baseUrl: baseUrl.trim(),
      apiKey: apiKey.trim(),
      model: model.trim(),
      inferenceModel: inferenceModel.trim(),
      theme,
      demoMode
    });
    setSuccessMsg('Configurations updated and saved locally!');
    setTimeout(() => {
      setSuccessMsg('');
      onClose();
    }, 1200);
  };

  return (
    <div id="settings-modal" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div 
        id="settings-container" 
        className={`w-full max-w-md border rounded-2xl overflow-hidden shadow-2xl transition-all duration-200 ${
          isLight 
            ? 'bg-white border-slate-200 shadow-slate-200/50' 
            : 'bg-slate-900 border-indigo-500/30 shadow-indigo-500/10'
        }`}
      >
        {/* Header */}
        <div className={`flex items-center justify-between p-5 border-b transition-colors ${
          isLight 
            ? 'bg-slate-50 border-slate-200 text-slate-900' 
            : 'bg-slate-950/50 border-slate-800 text-white'
        }`}>
          <div className="flex items-center gap-2">
            <Sparkles className={`w-5 h-5 ${isLight ? 'text-indigo-600 font-extrabold' : 'text-indigo-400'}`} />
            <h2 className={`font-display font-bold text-lg ${isLight ? 'text-slate-900' : 'text-white'}`}>System Configuration</h2>
          </div>
          <button 
            id="close-settings-btn"
            type="button"
            onClick={onClose}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              isLight 
                ? 'hover:bg-slate-200/80 text-slate-500 hover:text-slate-950' 
                : 'hover:bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          
          {/* Mode Switcher Banner */}
          <div className={`p-4 rounded-xl border space-y-2 transition-colors ${
            isLight 
              ? 'bg-indigo-55/70 border-indigo-100 text-slate-800' 
              : 'bg-indigo-950/40 border-indigo-500/20'
          }`}>
            <div className="flex items-center justify-between">
              <label htmlFor="demo-mode-toggle" className={`text-sm font-bold flex items-center gap-1.5 cursor-pointer select-none ${isLight ? 'text-indigo-950' : 'text-indigo-200'}`}>
                <Sparkles className={`w-4 h-4 ${isLight ? 'text-indigo-600' : 'text-cyan-400'}`} />
                Active Mode
              </label>
              <label htmlFor="demo-mode-toggle" className="relative inline-flex items-center cursor-pointer select-none">
                <input 
                  type="checkbox" 
                  checked={demoMode} 
                  onChange={(e) => setDemoMode(e.target.checked)}
                  className="sr-only peer"
                  id="demo-mode-toggle"
                />
                <div className="w-11 h-6 bg-slate-400 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
              </label>
            </div>
            
            <p className={`text-xs leading-relaxed ${isLight ? 'text-slate-650 font-medium' : 'text-slate-350'}`}>
              {demoMode ? (
                <span className={`${isLight ? 'text-indigo-950' : 'text-cyan-300'} font-semibold font-sans`}>
                  💡 Demo Mode active. Premium-grade high-fidelity mock embeddings are auto-generated. No external API key required!
                </span>
              ) : (
                <span className={`${isLight ? 'text-indigo-950 font-semibold' : 'text-amber-350'} font-medium font-sans`}>
                  ⚡ Direct API Mode active. Custom queries will be sent directly from your browser to your specified embedding service.
                </span>
              )}
            </p>
          </div>

          {!demoMode && (
            <div className="space-y-4 animate-fadeIn">
              {/* Provider Quick Presets */}
              <div className="space-y-2">
                <label className={`block text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 ${isLight ? 'text-slate-800' : 'text-slate-400'}`}>
                  <span>⚡</span> Choose AI Provider Preset
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    {
                      id: 'openai',
                      name: 'OpenAI Cloud',
                      url: 'https://api.openai.com/v1',
                      embed: 'text-embedding-3-small',
                      inference: 'gpt-4o-mini',
                      desc: 'Industry standard embeddings and inference.',
                      recs: {
                        embed: 'text-embedding-3-small (1536-dim, ~$0.02 / 1M tokens - best entry value)',
                        chat: 'gpt-4o-mini (highly intelligent, speedy, and extremely cheap)'
                      }
                    },
                    {
                      id: 'lmstudio',
                      name: 'LM Studio (Local)',
                      url: 'http://localhost:1234/v1',
                      embed: 'nomic-ai/nomic-embed-text-v1.5',
                      inference: 'lmstudio-community/Meta-Llama-3-8B-Instruct',
                      desc: 'Completely free & private offline local host.',
                      recs: {
                        embed: 'nomic-embed-text-v1.5 or bge-large-en-v1.5 (depends on local loaded state)',
                        chat: 'llama-3-8b-instruct or mistral-7b (depends on local model loaded)'
                      }
                    },
                    {
                      id: 'featherless',
                      name: 'Featherless.ai',
                      url: 'https://api.featherless.ai/v1',
                      embed: 'nomic-ai/nomic-embed-text-v1.5',
                      inference: 'meta-llama/Meta-Llama-3-8B-Instruct',
                      desc: 'Serverless execution of open models.',
                      recs: {
                        embed: 'nomic-ai/nomic-embed-text-v1.5 (efficient text representations)',
                        chat: 'meta-llama/Meta-Llama-3-8B-Instruct (affordable benchmark standard)'
                      }
                    },
                    {
                      id: 'openrouter',
                      name: 'OpenRouter',
                      url: 'https://openrouter.ai/api/v1',
                      embed: 'openai/text-embedding-3-small',
                      inference: 'meta-llama/llama-3-8b-instruct:free',
                      desc: 'Consolidated multi-model platform proxy.',
                      recs: {
                        embed: 'openai/text-embedding-3-small (highly structured alignments)',
                        chat: 'meta-llama/llama-3-8b-instruct:free (100% free, high-speed output!) or google/gemini-flash-1.5'
                      }
                    }
                  ].map((prov) => (
                    <button
                      type="button"
                      key={prov.id}
                      onClick={() => {
                        setBaseUrl(prov.url);
                        setModel(prov.embed);
                        setInferenceModel(prov.inference);
                        setSuccessMsg(`Applied default endpoints for ${prov.name}!`);
                        setTimeout(() => setSuccessMsg(''), 1500);
                      }}
                      className={`text-left p-2.5 rounded-xl border text-xs font-medium cursor-pointer transition-all ${
                        baseUrl.includes(prov.url.replace('https://', '').replace('http://', ''))
                          ? 'bg-indigo-600/10 border-indigo-500 text-indigo-700 dark:text-indigo-200'
                          : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-850 text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-300'
                      }`}
                    >
                      <div className="font-bold">{prov.name}</div>
                      <div className="text-[10px] leading-tight text-slate-500 mt-0.5">{prov.desc}</div>
                    </button>
                  ))}
                </div>

                {/* Display Current Provider Model Recommendations */}
                <div className={`p-3.5 rounded-xl text-xs space-y-1.5 border mt-2 transition-colors ${
                  isLight 
                    ? 'bg-amber-50/40 border-amber-200/50 text-slate-850 shadow-sm' 
                    : 'bg-indigo-950/20 border-indigo-500/10 text-indigo-250 font-sans'
                }`}>
                  <p className="font-bold tracking-tight text-indigo-800 dark:text-indigo-300 flex items-center gap-1">
                    <span>💡</span> Recommended Models for selected category:
                  </p>
                  <div className="space-y-1 text-[11px] leading-relaxed">
                    <div>
                      <strong className="text-slate-900 dark:text-white">Embeddings: </strong> 
                      <span className="text-slate-600 dark:text-slate-300">
                        {baseUrl.includes('api.openai.com') && 'text-embedding-3-small (1536-dim, ~$0.02 / 1M tokens - best performance value)'}
                        {baseUrl.includes('localhost') && 'Any loaded local embedder (e.g. nomic-embed-text-v1.5 or bge-large-en-v1.5)'}
                        {baseUrl.includes('featherless.ai') && 'nomic-ai/nomic-embed-text-v1.5 (efficient multi-purpose)'}
                        {baseUrl.includes('openrouter.ai') && 'openai/text-embedding-3-small (robust, high precision context mapping)'}
                        {!baseUrl.includes('api.openai.com') && !baseUrl.includes('localhost') && !baseUrl.includes('featherless.ai') && !baseUrl.includes('openrouter.ai') && 'Select a model matching your custom target gateway specifications.'}
                      </span>
                    </div>
                    <div>
                      <strong className="text-slate-900 dark:text-white">Inference LLM: </strong>
                      <span className="text-slate-600 dark:text-slate-300">
                        {baseUrl.includes('api.openai.com') && 'gpt-4o-mini (fastest, cheapest, and highly intelligent choice)'}
                        {baseUrl.includes('localhost') && 'Any loaded local model (e.g. llama-3-8b-instruct or mistral-7b)'}
                        {baseUrl.includes('featherless.ai') && 'meta-llama/Meta-Llama-3-8B-Instruct (affordable benchmark standard)'}
                        {baseUrl.includes('openrouter.ai') && 'meta-llama/llama-3-8b-instruct:free (100% free high-quality outputs!) or google/gemini-flash-1.5'}
                        {!baseUrl.includes('api.openai.com') && !baseUrl.includes('localhost') && !baseUrl.includes('featherless.ai') && !baseUrl.includes('openrouter.ai') && 'Ensure your custom configuration supports standard inference schemas.'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* AI Base URL */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1.5 flex items-center justify-between">
                  <span className={`flex items-center gap-1.5 ${isLight ? 'text-slate-700' : 'text-slate-400'}`}>
                    <Globe className={`w-3.5 h-3.5 ${isLight ? 'text-indigo-600' : 'text-indigo-400'}`} />
                    API Base URL
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowBaseUrlInfo(!showBaseUrlInfo)}
                    className={`inline-flex items-center gap-1 py-0.5 px-2 rounded-md hover:bg-indigo-50 hover:text-indigo-700 text-[10px] font-semibold cursor-pointer transition-colors ${
                      isLight ? 'text-slate-400 hover:text-indigo-655' : 'text-slate-400 hover:text-indigo-300'
                    }`}
                    title="Toggle details"
                  >
                    <Info className="w-3.5 h-3.5" />
                    <span>Explain Purpose</span>
                  </button>
                </label>
                
                {showBaseUrlInfo && (
                  <div className={`p-4 text-xs leading-relaxed rounded-xl mb-2.5 border transition-all ${
                    isLight 
                      ? 'bg-amber-50/70 border-amber-250 text-amber-955' 
                      : 'bg-indigo-950/30 border-indigo-500/20 text-indigo-200'
                  }`}>
                    <p className="font-bold mb-1 flex items-center gap-1 text-slate-800 dark:text-rose-350">
                      <span>💡</span> Primary Base URL Purpose:
                    </p>
                    <p className="mb-2"><strong>Purpose:</strong> Points our visualization universe to the target gateway API route. Swapping this allows loading local servers (Ollama, LM Studio) or switching cloud options.</p>
                    <p className="mt-2 font-bold mb-1 text-slate-800 dark:text-rose-350">📉 Application Impact:</p>
                    <p>Must not have a trailing slash (e.g. use <code className="p-1 px-1.5 bg-slate-100 dark:bg-slate-950 border dark:border-slate-800 rounded text-indigo-600 dark:text-indigo-300 font-mono text-[10.5px]">https://api.openai.com/v1</code>).</p>
                  </div>
                )}

                <input 
                  type="url" 
                  required
                  value={baseUrl}
                  onChange={(e) => setBaseUrl(e.target.value)}
                  placeholder="https://api.openai.com/v1"
                  className={`w-full px-4 py-2.5 border rounded-xl font-mono text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all ${
                    isLight 
                      ? 'bg-slate-50 border-slate-300 text-slate-900' 
                      : 'bg-slate-950 border-slate-800 text-slate-200 focus:border-indigo-500'
                  }`}
                />
              </div>

              {/* API Key */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1.5 flex items-center justify-between">
                  <span className={`flex items-center gap-1.5 ${isLight ? 'text-slate-700' : 'text-slate-400'}`}>
                    <Key className={`w-3.5 h-3.5 ${isLight ? 'text-indigo-600' : 'text-indigo-400'}`} />
                    API Key
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowApiKeyInfo(!showApiKeyInfo)}
                    className={`inline-flex items-center gap-1 py-0.5 px-2 rounded-md hover:bg-indigo-50 hover:text-indigo-700 text-[10px] font-semibold cursor-pointer transition-colors ${
                      isLight ? 'text-slate-400 hover:text-indigo-655' : 'text-slate-400 hover:text-indigo-300'
                    }`}
                    title="Toggle details"
                  >
                    <Info className="w-3.5 h-3.5" />
                    <span>Explain Purpose</span>
                  </button>
                </label>

                {showApiKeyInfo && (
                  <div className={`p-4 text-xs leading-relaxed rounded-xl mb-2.5 border transition-all ${
                    isLight 
                      ? 'bg-amber-50/70 border-amber-250 text-amber-955' 
                      : 'bg-indigo-950/30 border-indigo-500/20 text-indigo-200'
                  }`}>
                    <p className="font-bold mb-1 flex items-center gap-1 text-slate-850 dark:text-rose-350">
                      <span>🔑</span> API Key Authorization Purpose:
                    </p>
                    <p className="mb-2"><strong>Purpose:</strong> A secret cipher code to authenticate your specific visual sandbox requests with the backend provider.</p>
                    <p className="mt-2 font-bold mb-1 text-slate-800 dark:text-rose-350">📉 Application Impact:</p>
                    <p>If missing, the client fails to fetch new word stars. <strong>Note:</strong> LM Studio (Local hosts) usually require no key! You can input arbitrary text like <code className="p-0.5 bg-slate-100 dark:bg-slate-950 rounded text-pink-600 font-mono text-[10.5px]">ignored</code> to skip LM Studio warnings.</p>
                  </div>
                )}

                <input 
                  type="password" 
                  required={!baseUrl.includes('localhost') && !baseUrl.includes('127.0.0.1')}
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder={baseUrl.includes('localhost') ? "Optional for local LM Studio (e.g. 'none')" : "sk-proj-..."}
                  className={`w-full px-4 py-2.5 border rounded-xl font-mono text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all ${
                    isLight 
                      ? 'bg-slate-50 border-slate-300 text-slate-900' 
                      : 'bg-slate-950 border-slate-800 text-slate-200 focus:border-indigo-500'
                  }`}
                />
                <p className={`text-[10px] mt-1 leading-relaxed ${isLight ? 'text-slate-500' : 'text-slate-550'}`}>
                  {baseUrl.includes('localhost') 
                    ? "✨ Local addresses do not require a secret token." 
                    : "🔒 Keys are held in standard local browser sandbox parameters, never transmitted out of the client."}
                </p>
              </div>

              {/* Embedding Model */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1.5 flex items-center justify-between">
                  <span className={`flex items-center gap-1.5 ${isLight ? 'text-slate-700' : 'text-slate-400'}`}>
                    <Cpu className={`w-3.5 h-3.5 ${isLight ? 'text-indigo-600' : 'text-indigo-400'}`} />
                    Embedding Model Selection
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowEmbeddingInfo(!showEmbeddingInfo)}
                    className={`inline-flex items-center gap-1 py-0.5 px-2 rounded-md hover:bg-indigo-50 hover:text-indigo-700 text-[10px] font-semibold cursor-pointer transition-colors ${
                      isLight ? 'text-slate-400 hover:text-indigo-655' : 'text-slate-400 hover:text-indigo-300'
                    }`}
                    title="Toggle details"
                  >
                    <Info className="w-3.5 h-3.5" />
                    <span>Explain Purpose</span>
                  </button>
                </label>

                {showEmbeddingInfo && (
                  <div className={`p-4 text-xs leading-relaxed rounded-xl mb-2.5 border transition-all ${
                    isLight 
                      ? 'bg-amber-50/70 border-amber-250 text-amber-955' 
                      : 'bg-indigo-950/30 border-indigo-500/20 text-indigo-200'
                  }`}>
                    <p className="font-bold mb-1 flex items-center gap-1 text-slate-850 dark:text-rose-350">
                      <span>🧠</span> Model Selection Purpose:
                    </p>
                    <p className="mb-2"><strong>Purpose:</strong> Dictates the specific machine learning transformer architecture which digests your vocabulary terms and represents them as complex 1,536-dimensional raw coordinates arrays.</p>
                    <p className="mt-2 font-bold mb-1 text-slate-800 dark:text-rose-350">📉 Application Impact:</p>
                    <p>Changing models mid-sandbox will shift distances. Ensure newly requested stars match your previous embedder structure so they align nicely together on the projection canvas!</p>
                  </div>
                )}

                <input 
                  type="text" 
                  required
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  placeholder="text-embedding-3-small"
                  className={`w-full px-4 py-2.5 border rounded-xl font-mono text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all ${
                    isLight 
                      ? 'bg-slate-50 border-slate-300 text-slate-900' 
                      : 'bg-slate-950 border-slate-800 text-slate-200 focus:border-indigo-500'
                  }`}
                />
                <p className={`text-[10px] mt-1 ${isLight ? 'text-indigo-650 font-medium' : 'text-cyan-405'}`}>
                  Active Model Name: <code className="font-mono bg-indigo-50 dark:bg-slate-950 p-0.5 rounded text-indigo-700 dark:text-cyan-300">{model}</code>
                </p>
              </div>

              {/* Inference LLM Model */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1.5 flex items-center justify-between">
                  <span className={`flex items-center gap-1.5 ${isLight ? 'text-slate-700' : 'text-slate-400'}`}>
                    <Sparkles className={`w-3.5 h-3.5 ${isLight ? 'text-indigo-600' : 'text-indigo-400'}`} />
                    Inference / LLM Model Selection
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowInferenceInfo(!showInferenceInfo)}
                    className={`inline-flex items-center gap-1 py-0.5 px-2 rounded-md hover:bg-indigo-50 hover:text-indigo-700 text-[10px] font-semibold cursor-pointer transition-colors ${
                      isLight ? 'text-slate-400 hover:text-indigo-655' : 'text-slate-400 hover:text-indigo-300'
                    }`}
                    title="Toggle details"
                  >
                    <Info className="w-3.5 h-3.5" />
                    <span>Explain Purpose</span>
                  </button>
                </label>

                {showInferenceInfo && (
                  <div className={`p-4 text-xs leading-relaxed rounded-xl mb-2.5 border transition-all ${
                    isLight 
                      ? 'bg-amber-50/70 border-amber-250 text-amber-955' 
                      : 'bg-indigo-950/30 border-indigo-500/20 text-indigo-200'
                  }`}>
                    <p className="font-bold mb-1 flex items-center gap-1 text-slate-850 dark:text-rose-350">
                      <span>💬</span> Inference LLM Purpose:
                    </p>
                    <p className="mb-2"><strong>Purpose:</strong> Dictates the text-generating LLM model (such as <code className="font-mono">gpt-4o-mini</code>) in charge of analyzing semantic proximities, generating science summaries, and crafting clever orbital challenge clues.</p>
                  </div>
                )}

                <input 
                  type="text" 
                  required
                  value={inferenceModel}
                  onChange={(e) => setInferenceModel(e.target.value)}
                  placeholder="gpt-4o-mini"
                  className={`w-full px-4 py-2.5 border rounded-xl font-mono text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all ${
                    isLight 
                      ? 'bg-slate-50 border-slate-300 text-slate-900' 
                      : 'bg-slate-950 border-slate-800 text-slate-200 focus:border-indigo-500'
                  }`}
                />
                <p className={`text-[10px] mt-1 ${isLight ? 'text-indigo-650 font-medium' : 'text-indigo-405'}`}>
                  Active Inference Name: <code className="font-mono bg-indigo-50 dark:bg-slate-950 p-0.5 rounded text-indigo-700 dark:text-indigo-300">{inferenceModel}</code>
                </p>
              </div>
            </div>
          )}

          {/* Visual Theme Selection */}
          <div className="space-y-2">
            <label className={`block text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 ${isLight ? 'text-slate-800' : 'text-slate-400'}`}>
              <span>🌗</span>
              Learning Theme Interface
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setTheme('light')}
                className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                  theme === 'light'
                    ? 'bg-indigo-600/15 border-indigo-600 text-indigo-700 shadow-sm'
                    : 'bg-slate-950 border-slate-850 text-slate-400 hover:text-slate-300'
                }`}
              >
                🌞 Academic Light (Friendly)
              </button>
              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                  theme === 'dark'
                    ? 'bg-indigo-600/15 border-indigo-500 text-indigo-200 shadow-sm'
                    : 'bg-slate-950 border-slate-850 text-slate-450 hover:text-slate-300'
                }`}
              >
                🌌 Cosmic Night (Dark)
              </button>
            </div>
            <p className={`text-[10px] leading-relaxed ${isLight ? 'text-slate-500' : 'text-slate-500'}`}>
              Select Light Mode for high-contrast classroom presentation, reading, and accessibility.
            </p>
          </div>

          {/* Form Action */}
          <div className="pt-2">
            <button 
              id="save-settings-btn"
              type="submit"
              className="w-full py-3 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-bold rounded-xl transition-all shadow-lg hover:shadow-indigo-500/20 active:translate-y-px cursor-pointer"
            >
              Apply Configurations
            </button>
          </div>

          {successMsg && (
            <div className="p-3 bg-emerald-550/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-center rounded-xl text-xs font-bold animate-pulse">
              {successMsg}
            </div>
          )}

        </form>
      </div>
    </div>
  );
}
