
import React from 'react';
import { AppMode, SubscriptionTierId } from '../types';
import { Home, Wrench, User, LayoutDashboard, Crown, Zap, ShoppingBag } from 'lucide-react';

interface NavbarProps {
  currentMode: AppMode;
  setMode: (mode: AppMode) => void;
  userTier: SubscriptionTierId;
  isRegistered: boolean;
}

const Navbar: React.FC<NavbarProps> = ({ currentMode, setMode, userTier, isRegistered }) => {
  
  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'product-marketplace', label: 'Shop', icon: ShoppingBag },
    { id: 'technicians', label: 'Experts', icon: Wrench },
    { id: isRegistered ? 'profile' : 'registration', label: isRegistered ? 'Profile' : 'Sign Up', icon: User },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-surface-variant/80 backdrop-blur-lg border-t border-outline/10 pb-safe">
      <nav className="max-w-md mx-auto px-4 py-3">
        <div className="flex justify-around items-center">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isProfile = item.id === 'profile';
            const isActive = currentMode === item.id || (item.id === 'home' && currentMode === 'home');
            
            return (
              <button
                key={item.id}
                onClick={() => setMode(item.id as AppMode)}
                className="flex flex-col items-center justify-center flex-1 group"
              >
                <div className={`relative px-5 py-1 rounded-m3-full transition-all duration-200 ${
                  isActive ? 'bg-secondary-container text-secondary-onContainer' : 'text-surface-onVariant hover:bg-surface-onVariant/5'
                }`}>
                  {isProfile && userTier === 'pro' && !isActive && (
                    <div className="absolute -top-1 -right-1 text-tertiary">
                      <Crown size={10} fill="currentColor" />
                    </div>
                  )}
                  {isProfile && userTier === 'plus' && !isActive && (
                    <div className="absolute -top-1 -right-1 text-primary">
                      <Zap size={10} fill="currentColor" />
                    </div>
                  )}
                  <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
                </div>
                <span className={`text-[11px] font-bold mt-1 transition-colors duration-200 ${
                  isActive ? 'text-surface-on' : 'text-surface-onVariant'
                }`}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};

export default Navbar;
