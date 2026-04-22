
import React from 'react';
import { ShieldCheck, Zap, ShoppingBag, Hammer, Archive, Bell, Car, Search } from 'lucide-react';
import { AnalysisType, AppMode } from '../types';

interface SmartToolsGridProps {
  onSelectTool: (type: AnalysisType) => void;
  onOpenView: (view: AppMode) => void;
}

const SmartToolsGrid: React.FC<SmartToolsGridProps> = ({ onSelectTool, onOpenView }) => {
  const tools = [
    { 
      id: 'safety', 
      label: 'Safety Scan', 
      icon: ShieldCheck, 
      color: 'bg-error-container text-error-onContainer', 
      action: () => onSelectTool('safety'),
      desc: 'Detect hazards'
    },
    { 
      id: 'shopping', 
      label: 'Direct Shop', 
      icon: ShoppingBag, 
      color: 'bg-primary-container text-primary-onContainer', 
      action: () => onOpenView('product-marketplace'),
      desc: 'Browse items'
    },
    { 
      id: 'inventory', 
      label: 'Inventory', 
      icon: Archive, 
      color: 'bg-surface-variant text-surface-onVariant', 
      action: () => onSelectTool('inventory'),
      desc: 'Track items'
    },
    { 
      id: 'diy', 
      label: 'DIY Project', 
      icon: Hammer, 
      color: 'bg-tertiary-container text-tertiary-onContainer', 
      action: () => onSelectTool('diy'),
      desc: 'Build guides'
    },
    { 
      id: 'car', 
      label: 'Car Expert', 
      icon: Car, 
      color: 'bg-primary-container text-primary-onContainer', 
      action: () => onSelectTool('inventory'), 
      desc: 'Diagnostics'
    },
    { 
      id: 'identify', 
      label: 'What is this?', 
      icon: Search, 
      color: 'bg-surface-variant text-surface-onVariant', 
      action: () => onSelectTool('inventory'),
      desc: 'Identify tools'
    },
  ];

  return (
    <div className="mt-2">
      <div className="flex justify-between items-center mb-4 px-1">
        <h3 className="font-bold text-surface-on text-lg">Smart Tools</h3>
        <span className="text-[10px] bg-primary text-primary-on px-2 py-0.5 rounded-m3-full font-bold uppercase tracking-wider">PRO</span>
      </div>
      <div className="grid grid-cols-4 gap-3">
        {tools.map((tool) => (
          <button
            key={tool.id}
            onClick={tool.action}
            className="flex flex-col items-center text-center group"
          >
            <div className={`w-14 h-14 ${tool.color} rounded-m3-lg flex items-center justify-center mb-2 shadow-sm group-active:scale-95 transition-transform border border-outline/5`}>
              <tool.icon size={24} />
            </div>
            <span className="text-[11px] font-bold text-surface-onVariant leading-tight">{tool.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default SmartToolsGrid;
