
import React, { useState } from 'react';
import { ArrowRight, ShieldCheck, Loader2, ArrowLeft } from 'lucide-react';
import BiometricVerification from './BiometricVerification';
import Logo, { GoogleLogo } from './Logo';

interface UserRegistrationProps {
  onComplete: (name: string, email: string, avatar?: string) => void;
  onCancel?: () => void;
}

const UserRegistration: React.FC<UserRegistrationProps> = ({ onComplete, onCancel }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [showBiometrics, setShowBiometrics] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const handleDetailsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowBiometrics(true);
  };

  const handleGoogleSignIn = () => {
    setIsGoogleLoading(true);
    // Simulate OAuth delay
    setTimeout(() => {
      setName('Alex Johnson');
      setEmail('alex.j@gmail.com');
      setIsGoogleLoading(false);
      setShowBiometrics(true);
    }, 1500);
  };

  const handleBiometricSuccess = () => {
    setShowBiometrics(false);
    onComplete(name, email, name === 'Alex Johnson' ? 'https://i.pravatar.cc/150?u=alex' : undefined);
  };

  if (showBiometrics) {
    return (
      <BiometricVerification 
        onVerified={handleBiometricSuccess} 
        onCancel={() => setShowBiometrics(false)}
      />
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-surface flex flex-col items-center justify-center p-6 font-sans overflow-y-auto">
      {onCancel && (
        <button 
          onClick={onCancel}
          className="absolute top-8 left-6 p-3 bg-surface-variant rounded-m3-full text-surface-onVariant active:scale-90 transition-all shadow-sm"
        >
          <ArrowLeft size={24} />
        </button>
      )}
      <div className="w-full max-w-md my-8">
        <div className="text-center mb-10 flex flex-col items-center animate-fade-in">
          <div className="mb-6 drop-shadow-xl">
             <Logo className="w-24 h-24" />
          </div>
          <h1 className="text-5xl font-black text-surface-on mb-2 tracking-tighter italic">Quick Fix</h1>
          <p className="text-surface-onVariant font-bold uppercase tracking-[0.25em] text-[10px] bg-surface-variant px-4 py-1.5 rounded-m3-full border border-outline/10 shadow-sm">AI Diagnostics • Expert Network</p>
        </div>

        <div className="bg-surface-variant p-8 rounded-m3-xl shadow-sm border border-outline/10 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1.5 bg-primary"></div>
          
          <div className="space-y-6 animate-fade-in relative z-10">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-surface-on tracking-tight">Welcome to Quick Fix</h2>
              <p className="text-sm text-surface-onVariant font-medium">Create your secure account in seconds</p>
            </div>

            <button 
              onClick={handleGoogleSignIn}
              disabled={isGoogleLoading}
              className="w-full flex items-center justify-center gap-3 bg-surface border border-outline/20 py-4 rounded-m3-full font-bold text-surface-on shadow-sm hover:bg-surface-variant transition-all active:scale-[0.98] disabled:opacity-50"
            >
              {isGoogleLoading ? (
                <Loader2 className="animate-spin text-primary" size={20} />
              ) : (
                <GoogleLogo />
              )}
              {isGoogleLoading ? 'Connecting...' : 'Continue with Google'}
            </button>

            <div className="relative py-4 flex items-center gap-4">
              <div className="flex-1 h-px bg-outline/10"></div>
              <span className="text-[11px] font-bold text-outline uppercase tracking-widest">or email</span>
              <div className="flex-1 h-px bg-outline/10"></div>
            </div>

            <form onSubmit={handleDetailsSubmit} className="space-y-5">
              <div>
                <label className="block text-[11px] font-bold text-surface-onVariant uppercase tracking-widest mb-2 ml-1">Full Name</label>
                <input 
                  required 
                  type="text"
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  className="w-full p-4 bg-surface border border-outline/20 rounded-m3-md focus:bg-surface focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all font-medium text-surface-on" 
                  placeholder="e.g. Alex Johnson" 
                />
              </div>
              
              <div>
                <label className="block text-[11px] font-bold text-surface-onVariant uppercase tracking-widest mb-2 ml-1">Email Address</label>
                <input 
                  required 
                  type="email"
                  value={email} 
                  onChange={(e) => setEmail(e.target.value)} 
                  className="w-full p-4 bg-surface border border-outline/20 rounded-m3-md focus:bg-surface focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all font-medium text-surface-on" 
                  placeholder="alex@example.com" 
                />
              </div>

              <div className="bg-primary-container p-5 rounded-m3-lg flex items-start gap-4 border border-primary/10">
                 <div className="p-2.5 bg-primary text-primary-on rounded-m3-md shadow-sm">
                    <ShieldCheck size={20} />
                 </div>
                 <div className="text-xs">
                    <p className="font-bold text-primary-onContainer uppercase tracking-tight">Secure Vault</p>
                    <p className="text-primary-onContainer/70 mt-1 font-medium leading-relaxed">Your data is encrypted. Identity verification follows this step.</p>
                 </div>
              </div>

              <button 
                type="submit" 
                className="w-full bg-secondary text-secondary-on py-5 rounded-m3-full font-bold text-lg shadow-lg hover:bg-secondary/90 active:scale-[0.98] transition-all flex items-center justify-center gap-3 mt-4 group"
              >
                 Create Account <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
              </button>
            </form>
          </div>
        </div>
        
        <p className="text-center mt-8 text-[11px] text-surface-onVariant font-bold uppercase tracking-widest opacity-60">
          Secure Registration protected by SSL
        </p>
      </div>
    </div>
  );
};

export default UserRegistration;
