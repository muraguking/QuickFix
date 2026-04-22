
import React, { useState } from 'react';
import { AppMode, AnalysisResult, AnalysisType, Product, ChatSession, SubscriptionTierId, InventoryItem } from './types';
import { analyzeInput } from './services/geminiService';
import Navbar from './components/Navbar';
import CameraScanner from './components/CameraScanner';
import AudioRecorder from './components/AudioRecorder';
import ResultsView from './components/ResultsView';
import TechnicianMarketplace from './components/TechnicianMarketplace';
import ProductMarketplace from './components/ProductMarketplace';
import ProductDetail from './components/ProductDetail';
import ChatInterface from './components/ChatInterface';
import ProfileView from './components/ProfileView';
import SmartToolsGrid from './components/SmartToolsGrid';
import MaintenanceView from './components/MaintenanceView';
import InventoryView from './components/InventoryView';
import UserRegistration from './components/UserRegistration';
import SubscriptionModal from './components/SubscriptionModal';
import CaptureContextOverlay from './components/CaptureContextOverlay';
import PrivacySettings from './components/PrivacySettings';
import AppPreferences from './components/AppPreferences';
import BookingFlow from './components/BookingFlow';
import Logo from './components/Logo';
import { Camera, Mic, Zap, ChevronRight, ShoppingBag } from 'lucide-react';
import { Technician } from './types';

const INITIAL_INVENTORY: InventoryItem[] = [
  { id: '1', name: 'AA Batteries', quantity: 12, status: 'ok', category: 'Electronics' },
  { id: '2', name: 'WD-40 Spray', quantity: 1, status: 'low', category: 'Tools' },
];

const App: React.FC = () => {
  const [isRegistered, setIsRegistered] = useState(false);
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [userAvatar, setUserAvatar] = useState<string | null>(null);
  
  const [mode, setMode] = useState<AppMode>('home');
  const [scanHistory, setScanHistory] = useState<AnalysisResult[]>([]);
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>(INITIAL_INVENTORY);
  const [userTier, setUserTier] = useState<SubscriptionTierId>('free');
  const [scanCount, setScanCount] = useState(0);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [textInput, setTextInput] = useState('');
  const [pendingCapture, setPendingCapture] = useState<{data: string, type: 'image'|'audio'}|null>(null);
  const [activeAnalysisType, setActiveAnalysisType] = useState<AnalysisType>('repair');
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<string | undefined>(undefined);
  const [currentChatSession, setCurrentChatSession] = useState<ChatSession | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [bookingTech, setBookingTech] = useState<Technician | null>(null);

  const handleRegistrationComplete = (name: string, email: string, avatar?: string) => {
    setUserName(name);
    setUserEmail(email);
    if (avatar) setUserAvatar(avatar);
    setIsRegistered(true);
    setMode('home');
  };

  const handleAnalysis = async (dataForAnalysis?: {data: string, type: 'image'|'audio'|'text'}, enrichment?: { note: string, audio?: string | null }) => {
    const activeCapture = dataForAnalysis || pendingCapture;
    if (!activeCapture && !textInput.trim() && !enrichment?.note && !enrichment?.audio) return;
    
    setIsAnalyzing(true);
    try {
      const historyString = scanHistory.slice(0, 3).map(h => `${h.title}`).join('; ');
      
      const mediaParts: { data: string, type: 'image' | 'audio' }[] = [];
      let finalTextInput = textInput;

      // Handle the main captured item
      if (activeCapture && activeCapture.type !== 'text') {
        mediaParts.push({ data: activeCapture.data, type: activeCapture.type as 'image' | 'audio' });
      } else if (activeCapture?.type === 'text') {
        finalTextInput = activeCapture.data;
      }

      // Handle enrichment items (audio + note)
      if (enrichment) {
        if (enrichment.audio) {
          mediaParts.push({ data: enrichment.audio, type: 'audio' });
        }
        if (enrichment.note) {
          finalTextInput = enrichment.note;
        }
      }

      const data = await analyzeInput(mediaParts, finalTextInput, activeAnalysisType, {
        history: historyString,
      });

      setScanCount(prev => prev + 1);
      setResult(data);
      setScanHistory(prev => [data, ...prev].slice(0, 5));
      setMode('results');
      setTextInput('');
    } catch (error) {
      console.error(error);
    } finally {
      setIsAnalyzing(false);
      setPendingCapture(null);
    }
  };

  const onCaptureMedia = (input: string, type: 'image' | 'audio') => {
    const newCapture = { data: input, type };
    if (type === 'image') {
      setPreviewImage(`data:image/jpeg;base64,${input}`);
      setPendingCapture(newCapture);
      setMode('home'); // Show the context overlay on home
    } else {
      setPreviewImage(null);
      setPendingCapture(newCapture);
      setMode('home');
    }
  };

  const startScan = (type: AnalysisType) => {
    setActiveAnalysisType(type);
    setMode('camera');
  };

  const HomeView = () => (
    <div className="p-6 pb-32 min-h-screen bg-surface dark:bg-dark-surface font-sans transition-colors duration-300">
      <header className="flex justify-between items-center mb-8 pt-2">
        <div className="flex items-center gap-3">
           <Logo className="w-10 h-10" />
           <div>
              <p className="text-surface-onVariant text-[11px] font-bold uppercase tracking-wider">Good Morning,</p>
              <h1 className="text-xl font-extrabold text-surface-on tracking-tight">{userName || 'Guest'}</h1>
           </div>
        </div>
        <div className="flex items-center gap-2">
          {!isRegistered ? (
            <button 
              onClick={() => setMode('registration')} 
              className="bg-primary text-primary-on px-4 py-2 rounded-m3-full text-[11px] font-black uppercase tracking-widest shadow-lg shadow-primary/20 active:scale-95 transition-all"
            >
              Sign Up
            </button>
          ) : (
            <button 
              onClick={() => setMode('profile')} 
              className="bg-secondary text-secondary-on px-4 py-2 rounded-m3-full text-[11px] font-black uppercase tracking-widest shadow-lg shadow-secondary/20 active:scale-95 transition-all"
            >
              Profile
            </button>
          )}
          <button onClick={() => setMode('subscription')} className="bg-secondary-container px-3 py-2 rounded-m3-full text-[10px] font-bold flex items-center gap-1 text-secondary-onContainer uppercase tracking-widest shadow-sm">
            <Zap size={12} fill="currentColor" /> {userTier.toUpperCase()}
          </button>
        </div>
      </header>

      <div className="mb-8 relative group">
        <button onClick={() => startScan('repair')} className="w-full aspect-[4/3] bg-primary-container rounded-m3-xl shadow-sm flex flex-col items-center justify-center text-primary-onContainer relative overflow-hidden active:scale-[0.98] transition-all duration-300 border border-primary/10">
          <div className="relative z-10 bg-primary text-primary-on p-7 rounded-m3-lg mb-6 shadow-md">
             <Camera size={48} />
          </div>
          <h2 className="relative z-10 text-3xl font-black tracking-tighter">Scan Problem</h2>
        </button>
      </div>

      <div className="bg-surface-variant rounded-m3-xl p-6 mb-8 border border-outline/10 shadow-sm">
        <h3 className="text-[11px] font-bold text-surface-onVariant uppercase tracking-[0.2em] mb-4">Or describe your problem</h3>
        <div className="relative">
          <textarea 
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder="E.g., My kitchen sink is leaking from the pipe..."
            className="w-full bg-surface border-0 rounded-m3-lg p-5 pr-14 text-sm font-medium focus:ring-4 focus:ring-primary/10 outline-none transition-all placeholder:text-surface-onVariant/40 text-surface-on min-h-[120px] resize-none"
          />
          <button 
            onClick={() => handleAnalysis(undefined)}
            disabled={!textInput.trim() || isAnalyzing}
            className={`absolute bottom-3 right-3 p-3 rounded-m3-lg transition-all ${
              textInput.trim() ? 'bg-primary text-primary-on shadow-lg shadow-primary/20 scale-100' : 'bg-surface-variant text-surface-onVariant/30 scale-90 opacity-0'
            }`}
          >
            <ChevronRight size={24} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-8">
        <button onClick={() => setMode('audio')} className="bg-surface-variant p-6 rounded-m3-xl shadow-sm flex flex-col items-start justify-between h-40 active:scale-[0.98] border border-outline/10">
           <Mic size={24} className="text-tertiary" />
           <span className="font-bold text-surface-on text-lg">Audio Check</span>
        </button>
        <button onClick={() => setMode('product-marketplace')} className="bg-surface-variant p-6 rounded-m3-xl shadow-sm flex flex-col items-start justify-between h-40 active:scale-[0.98] border border-outline/10">
           <ShoppingBag size={24} className="text-primary" />
           <span className="font-bold text-surface-on text-lg">Buy Parts</span>
        </button>
      </div>

      <div className="bg-surface rounded-m3-xl p-8 shadow-sm border border-outline/10 mb-8">
        <SmartToolsGrid onSelectTool={startScan} onOpenView={(v) => setMode(v)} />
      </div>

      {pendingCapture && (
        <CaptureContextOverlay 
          previewImage={previewImage} 
          onConfirm={(enrichment) => handleAnalysis(undefined, enrichment)}
          onCancel={() => setPendingCapture(null)}
        />
      )}
    </div>
  );

  if (isAnalyzing) return (
    <div className="fixed inset-0 bg-surface dark:bg-dark-surface z-50 flex flex-col items-center justify-center">
      <div className="w-16 h-16 border-4 border-surface-variant border-t-primary rounded-full animate-spin"></div>
      <h3 className="text-2xl font-black mt-6 text-surface-on">Analyzing...</h3>
    </div>
  );

  return (
    <div className="max-w-md mx-auto bg-surface dark:bg-dark-surface min-h-screen shadow-2xl relative transition-colors duration-300">
      {mode === 'home' && <HomeView />}
      {mode === 'registration' && (
        <UserRegistration 
          onComplete={handleRegistrationComplete} 
          onCancel={() => setMode('home')}
        />
      )}
      {mode === 'camera' && <CameraScanner onCapture={(b) => onCaptureMedia(b, 'image')} onClose={() => setMode('home')} />}
      {mode === 'audio' && <AudioRecorder onCapture={(b) => onCaptureMedia(b, 'audio')} onClose={() => setMode('home')} />}
      {mode === 'results' && result && (
        <ResultsView result={result} previewImage={previewImage} onReset={() => setMode('home')} onContactExpert={(c) => {setActiveCategoryFilter(c); setMode('technicians');}} onAddToInventory={() => {}} userTier={userTier} />
      )}
      {mode === 'technicians' && (
        <TechnicianMarketplace 
          onBack={() => setMode('home')} 
          categoryFilter={activeCategoryFilter} 
          onOpenChat={(s) => {setCurrentChatSession(s); setMode('chat');}} 
          onRequestBooking={(tech) => {setBookingTech(tech); setMode('booking');}}
        />
      )}
      {mode === 'booking' && bookingTech && (
        <BookingFlow 
          technician={bookingTech} 
          onCancel={() => setMode('technicians')} 
          onComplete={() => setMode('home')} 
        />
      )}
      {mode === 'product-marketplace' && <ProductMarketplace onBack={() => setMode('home')} onChatWithExpert={(p) => {}} onViewProduct={(p) => {setSelectedProduct(p); setMode('product-detail');}} />}
      {mode === 'product-detail' && selectedProduct && <ProductDetail product={selectedProduct} onBack={() => setMode('product-marketplace')} onMessageSeller={() => {}} />}
      {mode === 'chat' && currentChatSession && <ChatInterface session={currentChatSession} onBack={() => setMode('home')} />}
      {mode === 'maintenance' && <MaintenanceView onBack={() => setMode('home')} />}
      {mode === 'inventory' && <InventoryView onBack={() => setMode('home')} items={inventoryItems} onScan={() => startScan('inventory')} onUpdateItems={setInventoryItems} />}
      {mode === 'profile' && (
        <ProfileView userName={userName} userAvatar={userAvatar} userTier={userTier} onUpgrade={() => setMode('subscription')} onTriggerCamera={() => {}} onOpenSettings={(v) => setMode(v)} />
      )}
      {mode === 'privacy-settings' && <PrivacySettings onBack={() => setMode('profile')} />}
      {mode === 'app-preferences' && <AppPreferences onBack={() => setMode('profile')} />}
      {mode === 'subscription' && <SubscriptionModal onClose={() => setMode('home')} onSelectTier={(t) => {setUserTier(t); setMode('home');}} currentTierId={userTier} />}
      
      {['home', 'technicians', 'profile', 'maintenance', 'inventory', 'product-marketplace'].includes(mode) && (
        <Navbar currentMode={mode} setMode={setMode} userTier={userTier} isRegistered={isRegistered} />
      )}
    </div>
  );
};

export default App;
