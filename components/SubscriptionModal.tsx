
import React from 'react';
import { SubscriptionTier, SubscriptionTierId } from '../types';
import { Check, X, Zap, Shield, Crown } from 'lucide-react';

const TIERS: SubscriptionTier[] = [
  {
    id: 'free',
    name: 'Quick Fix Free',
    price: '$0',
    features: ['5 Free Scans/mo', 'Basic Diagnosis', 'Community Support'],
  },
  {
    id: 'plus',
    name: 'Quick Fix+',
    price: '$4.99',
    features: ['Unlimited Scans', 'AR Guidance', 'No Ads', 'Priority Support'],
  },
  {
    id: 'pro',
    name: 'Quick Fix Pro',
    price: '$9.99',
    features: ['Everything in Plus', 'Offline Mode', 'Video Expert Discount', 'Unlimited Audio Diagnostics'],
  }
];

interface SubscriptionModalProps {
  onClose: () => void;
  onSelectTier: (tierId: SubscriptionTierId) => void;
  currentTierId: SubscriptionTierId;
}

const SubscriptionModal: React.FC<SubscriptionModalProps> = ({ onClose, onSelectTier, currentTierId }) => {
  return (
    <div className="fixed inset-0 z-[100] bg-surface overflow-y-auto animate-slide-in-bottom font-sans">
      <div className="p-6 max-w-md mx-auto min-h-screen pb-32">
        <div className="flex justify-between items-center mb-10 pt-4">
          <h2 className="text-3xl font-black text-surface-on tracking-tighter">Choose Plan</h2>
          <button onClick={onClose} className="p-2 bg-surface-variant rounded-m3-full text-surface-onVariant">
            <X size={24} />
          </button>
        </div>

        <div className="space-y-6">
          {TIERS.map(tier => {
            const isCurrent = currentTierId === tier.id;
            const isPro = tier.id === 'pro';
            const isPlus = tier.id === 'plus';

            return (
              <div key={tier.id} className={`p-8 rounded-m3-xl border-2 transition-all relative overflow-hidden ${
                isCurrent ? 'bg-primary-container border-primary shadow-lg' : 'bg-surface-variant border-outline/10'
              }`}>
                {isPlus && (
                  <div className="absolute top-0 right-0 bg-primary text-primary-on text-[10px] font-black px-4 py-1 rounded-bl-m3-lg uppercase tracking-widest">
                    Best Value
                  </div>
                )}
                
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      {isPro ? <Crown size={16} className="text-primary" /> : isPlus ? <Zap size={16} className="text-primary" /> : <Shield size={16} className="text-surface-onVariant" />}
                      <h3 className="font-black text-xl tracking-tight text-surface-on">{tier.name}</h3>
                    </div>
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-black tracking-tighter text-surface-on">{tier.price}</span>
                      <span className={`text-xs font-bold text-surface-onVariant uppercase tracking-widest`}>/ Month</span>
                    </div>
                  </div>
                  {isCurrent && (
                    <span className="bg-primary text-primary-on text-[10px] font-black px-3 py-1 rounded-m3-full uppercase">Active</span>
                  )}
                </div>

                <ul className="space-y-3 mb-8">
                  {tier.features.map((f, i) => (
                    <li key={i} className="flex items-center text-sm font-medium gap-3 text-surface-onVariant">
                      <div className={`w-5 h-5 rounded-m3-full flex items-center justify-center ${isCurrent ? 'bg-primary text-primary-on' : 'bg-surface text-primary'}`}>
                        <Check size={12} />
                      </div>
                      <span className="opacity-80">{f}</span>
                    </li>
                  ))}
                </ul>

                <button 
                  onClick={() => onSelectTier(tier.id)}
                  disabled={isCurrent}
                  className={`w-full py-5 rounded-m3-lg font-black text-sm uppercase tracking-widest transition-all active:scale-95 shadow-sm ${
                    isCurrent 
                      ? 'bg-transparent border-2 border-outline/20 text-surface-onVariant pointer-events-none' 
                      : 'bg-primary text-primary-on shadow-xl shadow-primary/20'
                  }`}
                >
                  {isCurrent ? 'Selected Plan' : `Upgrade to ${tier.id}`}
                </button>
              </div>
            );
          })}
        </div>

        <p className="mt-8 text-center text-[10px] text-surface-onVariant font-bold uppercase tracking-[0.2em]">
          Secure billing via Stripe & Apple Pay
        </p>
      </div>
    </div>
  );
};

export default SubscriptionModal;
