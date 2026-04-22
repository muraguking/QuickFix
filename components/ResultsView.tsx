
import React, { useState } from 'react';
import { AnalysisResult, Severity, SubscriptionTierId, Technician } from '../types';
import { AlertTriangle, CheckCircle, Wrench, ShoppingCart, ArrowRight, Eye, ShieldAlert, Zap, ThumbsUp, ThumbsDown, Star, DollarSign, Mic, Lock, X, Archive, Plus, History, Scan, BadgeCheck, MapPin } from 'lucide-react';
import VoiceAssistantOverlay from './VoiceAssistantOverlay';
import ARGuidanceOverlay from './ARGuidanceOverlay';
import { MOCK_TECHS } from '../constants';

interface ResultsViewProps {
  result: AnalysisResult;
  onReset: () => void;
  onContactExpert: (category?: string) => void;
  onAddToInventory?: (analysis: AnalysisResult) => void;
  previewImage?: string | null;
  userTier: SubscriptionTierId;
}

const ResultsView: React.FC<ResultsViewProps> = ({ result, onReset, onContactExpert, onAddToInventory, previewImage, userTier }) => {
  const [arMode, setArMode] = useState(false);
  const [showAssistant, setShowAssistant] = useState(false);
  const [isAdded, setIsAdded] = useState(false);

  const isFree = userTier === 'free';

  const getSeverityColor = (s?: Severity) => {
    switch (s) {
      case Severity.CRITICAL: return 'bg-error-container text-error-onContainer border-error/20';
      case Severity.HIGH: return 'bg-error-container text-error-onContainer border-error/20';
      case Severity.MEDIUM: return 'bg-tertiary-container text-tertiary-onContainer border-tertiary/20';
      case Severity.SAFE: return 'bg-primary-container text-primary-onContainer border-primary/20';
      case Severity.EFFICIENT: return 'bg-primary-container text-primary-onContainer border-primary/20';
      case Severity.INEFFICIENT: return 'bg-error-container text-error-onContainer border-error/20';
      default: return 'bg-surface-variant text-surface-onVariant border-outline/20';
    }
  };

  const getHeaderIcon = () => {
    if (result.type === 'safety') return <ShieldAlert size={24} className="text-error" />;
    if (result.type === 'energy') return <Zap size={24} className="text-tertiary" />;
    if (result.type === 'shopping') return <ShoppingCart size={24} className="text-primary" />;
    if (result.type === 'inventory') return <Archive size={24} className="text-secondary" />;
    return <Wrench size={24} className="text-primary" />;
  };

  return (
    <div className="min-h-screen bg-surface pb-32 font-sans">
      {showAssistant && <VoiceAssistantOverlay context={result} onClose={() => setShowAssistant(false)} />}
      {arMode && <ARGuidanceOverlay result={result} onClose={() => setArMode(false)} />}

      <div className="relative h-80 bg-surface-variant">
        {previewImage ? <img src={previewImage} alt="Scanned" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-surface-onVariant">No Preview</div>}
        <div className="absolute inset-0 bg-gradient-to-t from-surface via-transparent to-[#0a1917]/30"></div>
        <button onClick={onReset} className="absolute top-8 left-6 p-2 bg-surface/80 backdrop-blur-md rounded-m3-full shadow-lg border border-outline/20 text-surface-on"><X size={24} /></button>

        <div className="absolute bottom-10 left-8 flex gap-2">
          {result.severity && (
            <div className={`px-5 py-2 rounded-m3-full text-[10px] font-black uppercase tracking-[0.2em] shadow-md border flex items-center gap-2 ${getSeverityColor(result.severity)}`}>
              {result.severity}
            </div>
          )}
          {(result as any).contextUsed && (
            <div className="px-5 py-2 rounded-m3-full text-[10px] font-black uppercase tracking-[0.2em] shadow-md border border-primary/20 bg-primary-container text-primary-onContainer flex items-center gap-2">
              <History size={12} /> Context Used
            </div>
          )}
        </div>
      </div>

      <div className="px-6 -mt-10 relative z-10">
        <div className="bg-surface-variant rounded-m3-xl shadow-sm p-8 mb-6 border border-outline/10">
          <div className="flex justify-between items-start mb-6">
             <div className="flex-1 pr-4">
                <p className="text-[11px] text-primary font-bold uppercase tracking-[0.2em] mb-2">{result.subtitle}</p>
                <h1 className="text-3xl font-black text-surface-on tracking-tighter leading-tight">{result.title}</h1>
             </div>
             <div className="bg-surface p-4 rounded-m3-lg shadow-inner border border-outline/10">{getHeaderIcon()}</div>
          </div>
          <p className="text-surface-onVariant font-medium leading-relaxed mb-8">{result.description}</p>
          
          {result.stats && (
            <div className="grid grid-cols-3 gap-4 py-6 border-t border-outline/10">
                {result.stats.map((stat, idx) => (
                    <div key={idx} className="text-center">
                        <div className="text-[10px] text-surface-onVariant uppercase font-bold tracking-widest mb-1.5">{stat.label}</div>
                        <div className="font-black text-surface-on text-sm flex justify-center items-center gap-1">{stat.value}</div>
                    </div>
                ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4 mb-8">
          <button onClick={() => setArMode(true)} className="bg-secondary text-secondary-on py-5 rounded-m3-full font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-md active:scale-95 transition-all"><Scan size={16} /> AR Guidance</button>
          <button onClick={() => setShowAssistant(true)} className="bg-primary text-primary-on py-5 rounded-m3-full font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-md active:scale-95 transition-all"><Mic size={16} /> AI Assistant</button>
        </div>

        <div className="mb-10">
          <h3 className="text-[11px] font-bold text-surface-onVariant uppercase tracking-[0.2em] mb-4 ml-1">Analysis & Steps</h3>
          <div className="space-y-3">
            {result.primaryListItems.map((step, idx) => (
              <div key={idx} className="flex items-start gap-5 bg-surface-variant p-6 rounded-m3-lg shadow-sm border border-outline/10">
                <span className="bg-primary-container text-primary-onContainer font-bold w-8 h-8 flex items-center justify-center rounded-m3-md text-sm shrink-0 mt-0.5">{idx + 1}</span>
                <p className="text-surface-on font-bold leading-relaxed">{step}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mb-10">
          <div className="flex justify-between items-center mb-4 ml-1">
            <h3 className="text-[11px] font-bold text-surface-onVariant uppercase tracking-[0.2em]">Recommended Experts</h3>
            <button onClick={() => onContactExpert()} className="text-[10px] font-black text-primary uppercase tracking-widest flex items-center gap-1">
              View All <ArrowRight size={12} />
            </button>
          </div>
          <div className="space-y-3">
            {MOCK_TECHS.slice(0, 2).map((tech) => (
              <div key={tech.id} className="bg-surface-variant rounded-m3-xl shadow-sm p-4 flex items-center space-x-4 border border-outline/5">
                <div className="relative">
                  <img src={tech.avatarUrl} alt={tech.name} className="w-14 h-14 rounded-m3-lg object-cover ring-2 ring-surface" />
                  {tech.isOnline && (
                    <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-primary border-2 border-surface rounded-m3-full shadow-sm"></div>
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <h4 className="font-bold text-surface-on text-sm flex items-center gap-1">
                      {tech.name}
                      {tech.isVerified && <BadgeCheck size={14} className="text-primary" fill="currentColor" />}
                    </h4>
                    <div className="flex items-center text-secondary text-[10px] font-bold">
                      <Star size={10} fill="currentColor" />
                      <span className="ml-1">{tech.rating}</span>
                    </div>
                  </div>
                  <p className="text-[10px] text-primary font-bold uppercase tracking-wide">{tech.specialty} Specialist</p>
                  <div className="flex items-center text-surface-onVariant text-[9px] font-bold mt-1 uppercase">
                    <MapPin size={10} className="mr-1" />
                    {tech.distance || '2.5'} miles away
                  </div>
                </div>
                <button 
                  onClick={() => onContactExpert(tech.specialty)}
                  className="bg-primary text-primary-on px-4 py-2 rounded-m3-full text-[10px] font-black uppercase tracking-widest shadow-md active:scale-95 transition-all"
                >
                  Book
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResultsView;
