
import React, { useState, useEffect, useRef } from 'react';
import { X, Mic, Volume2 } from 'lucide-react';
import { AnalysisResult } from '../types';
import { askAssistant } from '../services/geminiService';

interface VoiceAssistantOverlayProps {
  context: AnalysisResult;
  onClose: () => void;
}

const VoiceAssistantOverlay: React.FC<VoiceAssistantOverlayProps> = ({ context, onClose }) => {
  const [state, setState] = useState<'listening' | 'processing' | 'speaking' | 'idle'>('listening');
  const [transcript, setTranscript] = useState('');
  const [response, setResponse] = useState('');
  
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // Check browser support
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onstart = () => setState('listening');
      
      recognition.onresult = async (event: any) => {
        const text = event.results[0][0].transcript;
        setTranscript(text);
        setState('processing');
        
        // Send to AI
        const aiResponse = await askAssistant(text, context);
        setResponse(aiResponse);
        speakResponse(aiResponse);
      };

      recognition.onerror = (event: any) => {
        console.error("Speech error", event.error);
        setResponse("I couldn't hear you. Please tap to try again.");
        setState('idle');
      };

      recognitionRef.current = recognition;
      recognition.start();
    } else {
      setResponse("Voice not supported on this browser.");
      setState('idle');
    }

    return () => {
      if (recognitionRef.current) recognitionRef.current.stop();
      window.speechSynthesis.cancel();
    };
  }, [context]);

  const speakResponse = (text: string) => {
    setState('speaking');
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.onend = () => setState('idle');
    window.speechSynthesis.speak(utterance);
  };

  const handleRestart = () => {
    setTranscript('');
    setResponse('');
    if (recognitionRef.current) {
      try {
        recognitionRef.current.start();
      } catch (e) {
        // already started or handling
      }
    }
  };

  return (
    <div className="fixed inset-0 z-[80] bg-surface/95 backdrop-blur-md flex flex-col items-center justify-center p-6 animate-fade-in">
      <button 
        onClick={onClose}
        className="absolute top-6 right-6 p-2 bg-surface-variant rounded-full text-surface-onVariant hover:text-surface-on transition-all active:scale-90"
      >
        <X size={24} />
      </button>

      <div className="w-full max-w-sm text-center">
        
        {/* Visualizer */}
        <div className="relative h-40 w-40 mx-auto mb-10 flex items-center justify-center">
          <div className={`absolute inset-0 rounded-full bg-gradient-to-br from-primary/20 to-tertiary/20 opacity-80 blur-xl transition-all duration-500 ${
            state === 'listening' ? 'scale-110 animate-pulse' : 
            state === 'processing' ? 'scale-90 animate-spin-slow' : 
            state === 'speaking' ? 'scale-125 opacity-80' : 'scale-100'
          }`}></div>
          
          <div className={`relative z-10 w-24 h-24 rounded-full bg-surface border border-outline/10 flex items-center justify-center shadow-xl transition-transform duration-300 ${state === 'listening' ? 'scale-110' : ''}`}>
             {state === 'speaking' ? <Volume2 className="text-primary animate-pulse" size={40} /> : <Mic className="text-primary" size={40} />}
          </div>

          {/* Orbiting Particles */}
          {state === 'processing' && (
             <div className="absolute inset-0 border-4 border-t-primary border-transparent rounded-full animate-spin"></div>
          )}
        </div>

        {/* Status Text */}
        <h3 className="text-2xl font-black text-surface-on mb-4 transition-all tracking-tight">
          {state === 'listening' && "Listening..."}
          {state === 'processing' && "Thinking..."}
          {state === 'speaking' && "Speaking..."}
          {state === 'idle' && "Tap to ask again"}
        </h3>

        {/* Transcript / Response */}
        <div className="bg-surface-variant border border-outline/10 rounded-m3-xl p-6 min-h-[120px] flex flex-col justify-center shadow-sm">
          {transcript && (
            <p className="text-surface-onVariant text-sm mb-2 italic font-medium">"{transcript}"</p>
          )}
          {response && (
            <p className="text-surface-on font-bold text-lg leading-relaxed">{response}</p>
          )}
          {!transcript && !response && state === 'listening' && (
            <p className="text-surface-onVariant/60 font-medium">Ask about tools, specific steps, or clarification...</p>
          )}
        </div>

        {/* Controls */}
        {state === 'idle' && (
          <button 
            onClick={handleRestart}
            className="mt-8 bg-primary text-primary-on px-8 py-4 rounded-m3-full font-black text-xs uppercase tracking-widest shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-2 mx-auto"
          >
            <Mic size={20} /> Ask Another Question
          </button>
        )}
      </div>
    </div>
  );
};

export default VoiceAssistantOverlay;
