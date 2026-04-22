
import React, { useState } from 'react';
import { Send, ArrowLeft, Lightbulb, MessageSquareText } from 'lucide-react';

interface CaptureContextOverlayProps {
  previewImage: string | null;
  inputType: 'image' | 'audio';
  onConfirm: (note: string) => void;
  onCancel: () => void;
}

const QUICK_TAGS = [
  "Noisy", "Leaking", "Won't turn on", "Smells burning", "Broken part", "Performance issue"
];

const CaptureContextOverlay: React.FC<CaptureContextOverlayProps> = ({ previewImage, inputType, onConfirm, onCancel }) => {
  const [note, setNote] = useState('');

  const handleQuickTag = (tag: string) => {
    setNote(prev => prev ? `${prev}, ${tag.toLowerCase()}` : tag);
  };

  return (
    <div className="fixed inset-0 z-50 bg-surface/40 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fade-in font-sans">
      <div className="bg-surface w-full max-w-md rounded-t-m3-xl sm:rounded-m3-xl p-8 shadow-2xl animate-slide-in-bottom relative flex flex-col max-h-[90vh] border border-outline/10">
        <div className="absolute top-0 left-0 w-full h-1.5 bg-primary"></div>
        
        <div className="flex items-center justify-between mb-8">
           <button onClick={onCancel} className="p-3 bg-surface-variant rounded-m3-full text-surface-onVariant hover:text-surface-on transition-all">
              <ArrowLeft size={22} />
           </button>
           <div className="bg-primary-container text-primary-onContainer px-4 py-1.5 rounded-m3-full text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
              <MessageSquareText size={14} /> Provide Context
           </div>
        </div>

        <div className="mb-8 flex gap-4">
           {previewImage && (
             <div className="w-20 h-20 rounded-m3-lg overflow-hidden border border-outline/10 flex-shrink-0 shadow-sm">
                <img src={previewImage} alt="Capture Preview" className="w-full h-full object-cover" />
             </div>
           )}
           <div className="flex flex-col justify-center">
              <h3 className="text-xl font-black text-surface-on tracking-tight">What's the issue?</h3>
              <p className="text-surface-onVariant text-xs font-medium">Adding details helps the AI diagnose faster.</p>
           </div>
        </div>

        <div className="space-y-6 flex-1 overflow-y-auto no-scrollbar pb-6">
          <div className="relative">
            <textarea 
              autoFocus
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full h-32 p-5 bg-surface-variant border border-outline/10 rounded-m3-lg focus:bg-surface focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all font-medium text-surface-on resize-none"
              placeholder="E.g. It started making a loud grinding noise during the spin cycle..."
            />
          </div>

          <div>
            <p className="text-[10px] font-black text-surface-onVariant uppercase tracking-widest mb-3 ml-1 flex items-center gap-1.5">
               <Lightbulb size={12} className="text-tertiary" /> Tap to add symptom
            </p>
            <div className="flex flex-wrap gap-2">
               {QUICK_TAGS.map(tag => (
                 <button 
                   key={tag}
                   onClick={() => handleQuickTag(tag)}
                   className="px-4 py-2 bg-surface-variant border border-outline/10 rounded-m3-md text-xs font-bold text-surface-onVariant hover:bg-primary-container hover:border-primary/20 hover:text-primary-onContainer transition-all active:scale-95"
                 >
                   {tag}
                 </button>
               ))}
            </div>
          </div>
        </div>

        <button 
          onClick={() => onConfirm(note)}
          className="w-full bg-primary text-primary-on py-5 rounded-m3-lg font-black text-sm uppercase tracking-widest shadow-lg shadow-primary/20 flex items-center justify-center gap-3 active:scale-95 transition-all mt-4"
        >
          Begin AI Analysis <Send size={18} />
        </button>
      </div>
    </div>
  );
};

export default CaptureContextOverlay;
