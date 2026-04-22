
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Product } from '../types';
import { ArrowLeft, Search, Filter, MessageCircle, ShoppingBag, Check, X, Sparkles, TrendingUp, Heart } from 'lucide-react';

interface ProductMarketplaceProps {
  onBack: () => void;
  onChatWithExpert: (product: Product) => void;
  onViewProduct: (product: Product) => void;
}

const CATEGORIES = ['All', 'Tools', 'Electronics', 'Electrical', 'Plumbing', 'Safety', 'Automotive'];
const CONDITIONS = ['All', 'New', 'Used'];
const POPULAR_SEARCHES = ['Drill', 'Wrench', 'Cables', 'Safety'];

const MOCK_MARKET_PRODUCTS: Product[] = [
  { id: 'mp1', sellerId: 'ex1', sellerName: 'Mike R.', name: 'Pro Drill Set (Used)', price: 45.00, description: 'Barely used drill set, includes 2 batteries. High torque brushless motor, 20V system. Comes with hard case.', category: 'Tools', condition: 'Used', imageUrl: 'https://images.unsplash.com/photo-1504148455328-497c596d229f?auto=format&fit=crop&q=80&w=800' },
  { id: 'mp2', sellerId: 'ex2', sellerName: 'Sarah J.', name: 'HDMI Cables Gold Plated', price: 8.50, description: 'Brand new 6ft cables. Supports 4K 60Hz, HDR, and Ethernet. Braided nylon jacket for durability.', category: 'Electronics', condition: 'New', imageUrl: 'https://images.unsplash.com/photo-1591488320449-011701bb6704?auto=format&fit=crop&q=80&w=800' },
  { id: 'mp3', sellerId: 'ex3', sellerName: 'John K.', name: 'Fuse Box Replacement', price: 120.00, description: 'Standard home fuse box panel. 100 Amp main breaker included. 20 space capacity. UL certified.', category: 'Electrical', condition: 'New', imageUrl: 'https://images.unsplash.com/photo-1558489580-f8342838f381?auto=format&fit=crop&q=80&w=800' },
  { id: 'mp4', sellerId: 'ex1', sellerName: 'Mike R.', name: 'Wrench Kit', price: 25.00, description: 'Complete set of wrenches. Chrome vanadium steel. Metric and SAE sizes. Lifetime warranty.', category: 'Tools', condition: 'Used', imageUrl: 'https://images.unsplash.com/photo-1586864387789-628af9feed72?auto=format&fit=crop&q=80&w=800' },
  { id: 'mp5', sellerId: 'ex4', sellerName: 'Amanda T.', name: 'Brake Pad Set', price: 55.00, description: 'High performance ceramic pads. Low dust formula. Quiet stopping power for passenger cars.', category: 'Automotive', condition: 'New', imageUrl: 'https://images.unsplash.com/photo-1486006396193-a218419280cb?auto=format&fit=crop&q=80&w=800' },
  { id: 'mp6', sellerId: 'ex3', sellerName: 'John K.', name: 'Safety Goggles', price: 12.00, description: 'Anti-fog industrial grade. Scratch resistant lenses. Adjustable strap fits over most glasses.', category: 'Safety', condition: 'New', imageUrl: 'https://images.unsplash.com/photo-1584622781564-1d987f7333c1?auto=format&fit=crop&q=80&w=800' },
];

/**
 * Component to highlight matching text within a string
 */
const Highlight: React.FC<{ text: string; highlight: string }> = ({ text, highlight }) => {
  if (!highlight.trim()) return <>{text}</>;
  
  const words = highlight.trim().split(/\s+/).map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).filter(Boolean);
  if (words.length === 0) return <>{text}</>;
  
  const pattern = new RegExp(`(${words.join('|')})`, 'gi');
  const parts = text.split(pattern);
  
  return (
    <>
      {parts.map((part, i) => 
        words.some(word => part.toLowerCase() === word.toLowerCase()) ? (
          <mark key={i} className="bg-primary-container text-primary-onContainer rounded-m3-xs px-0.5 font-bold">{part}</mark>
        ) : (
          part
        )
      )}
    </>
  );
};

const ProductMarketplace: React.FC<ProductMarketplaceProps> = ({ onBack, onChatWithExpert, onViewProduct }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedCondition, setSelectedCondition] = useState('All');
  const [showFilters, setShowFilters] = useState(false);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    searchInputRef.current?.focus();
    const syncFavorites = () => {
      const stored = localStorage.getItem('liked_products');
      if (stored) {
        try {
          setFavorites(new Set(JSON.parse(stored)));
        } catch (e) {
          console.error("Failed to parse favorites", e);
        }
      }
    };

    syncFavorites();
    window.addEventListener('storage', syncFavorites);
    return () => window.removeEventListener('storage', syncFavorites);
  }, []);

  const toggleFavorite = (productId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFavorites(prev => {
      const next = new Set(prev);
      if (next.has(productId)) {
        next.delete(productId);
      } else {
        next.add(productId);
      }
      localStorage.setItem('liked_products', JSON.stringify(Array.from(next)));
      window.dispatchEvent(new Event('storage'));
      return next;
    });
  };

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const searchWords = query.split(/\s+/).filter(Boolean);

    return MOCK_MARKET_PRODUCTS.filter(p => {
      const matchesSearch = searchWords.length === 0 || searchWords.every(word => 
        p.name.toLowerCase().includes(word) || 
        p.description.toLowerCase().includes(word)
      );
      
      const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
      const matchesCondition = selectedCondition === 'All' || p.condition === selectedCondition;
      
      return matchesSearch && matchesCategory && matchesCondition;
    });
  }, [searchQuery, selectedCategory, selectedCondition]);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedCondition('All');
    searchInputRef.current?.focus();
  };

  return (
    <div className="min-h-screen bg-surface pb-32 font-sans selection:bg-primary/20">
      {/* Header */}
      <div className="sticky top-0 z-30 bg-surface/80 backdrop-blur-md border-b border-outline/10 px-6 py-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-4">
           <button 
             onClick={onBack} 
             className="p-2 -ml-2 text-surface-onVariant bg-surface-variant rounded-m3-full hover:text-surface-on transition-all active:scale-90"
             aria-label="Go back"
           >
              <ArrowLeft size={24} />
           </button>
           <h2 className="text-2xl font-black text-surface-on tracking-tighter">Marketplace</h2>
        </div>
        <div className="relative">
           <button className="p-3 bg-primary-container text-primary-onContainer rounded-m3-lg shadow-sm active:scale-95 transition-all">
              <ShoppingBag size={20} />
           </button>
           <span className="absolute -top-1 -right-1 bg-error text-error-on text-[8px] font-black w-4 h-4 flex items-center justify-center rounded-m3-full border-2 border-surface">0</span>
        </div>
      </div>

      <div className="p-6">
        {/* Search & Filter Bar */}
        <div className="flex gap-3 mb-6">
           <div className="relative flex-1 group">
              <input 
                ref={searchInputRef}
                type="text" 
                placeholder="Search tools or descriptions..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full p-4 pl-12 rounded-m3-lg border border-outline/10 bg-surface-variant focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary transition-all font-medium text-sm shadow-sm text-surface-on" 
              />
              <Search 
                className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors ${
                  searchQuery ? 'text-primary' : 'text-surface-onVariant'
                }`} 
                size={20} 
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')} 
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-surface-onVariant hover:text-surface-on transition-colors p-1"
                >
                  <X size={16} />
                </button>
              )}
           </div>
           <button 
             onClick={() => setShowFilters(!showFilters)}
             className={`p-4 rounded-m3-lg border transition-all flex items-center gap-2 active:scale-95 relative ${
               showFilters || selectedCategory !== 'All' || selectedCondition !== 'All'
                 ? 'bg-primary border-primary text-primary-on shadow-lg shadow-primary/20' 
                 : 'bg-surface-variant border-outline/10 text-surface-onVariant shadow-sm'
             }`}
           >
              <Filter size={20} />
              {(selectedCategory !== 'All' || selectedCondition !== 'All') && (
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-error rounded-m3-full border-2 border-surface"></span>
              )}
           </button>
        </div>

        {/* Category Chips - Always Visible & Scrollable */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-3 px-1">
            <h3 className="text-[11px] font-bold text-surface-onVariant uppercase tracking-widest">Categories</h3>
            {(selectedCategory !== 'All' || selectedCondition !== 'All') && (
              <button 
                onClick={() => {
                  setSelectedCategory('All');
                  setSelectedCondition('All');
                }}
                className="text-[11px] font-bold text-primary uppercase tracking-widest hover:underline active:scale-95 transition-all"
              >
                Clear All
              </button>
            )}
          </div>
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2 -mx-1 px-1">
            {CATEGORIES.map(cat => (
              <button 
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`whitespace-nowrap px-5 py-2.5 rounded-m3-lg text-xs font-bold transition-all border ${
                  selectedCategory === cat 
                    ? 'bg-secondary-container border-secondary/20 text-secondary-onContainer shadow-md' 
                    : 'bg-surface-variant border-outline/10 text-surface-onVariant hover:border-outline/20 hover:bg-surface'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Filter Panel - Condition Toggle */}
        {showFilters && (
          <div className="bg-surface-variant rounded-m3-xl p-6 mb-8 shadow-xl border border-outline/10 animate-scale-up">
             <div className="flex justify-between items-center mb-6">
                <h3 className="font-bold text-[11px] text-surface-onVariant uppercase tracking-widest">Advanced Filters</h3>
                {(selectedCategory !== 'All' || selectedCondition !== 'All') && (
                  <button 
                    onClick={resetFilters} 
                    className="text-[11px] font-bold text-primary uppercase tracking-widest hover:underline"
                  >
                    Clear All
                  </button>
                )}
             </div>
             
             <div>
                <label className="block text-[11px] font-bold text-surface-on uppercase tracking-widest mb-4">Condition</label>
                <div className="bg-surface p-1.5 rounded-m3-lg flex gap-1 border border-outline/10">
                   {CONDITIONS.map(cond => (
                     <button 
                       key={cond}
                       onClick={() => setSelectedCondition(cond)}
                       className={`flex-1 py-3 rounded-m3-md text-xs font-bold uppercase tracking-widest transition-all ${
                         selectedCondition === cond 
                           ? 'bg-secondary-container text-secondary-onContainer shadow-sm border border-secondary/20' 
                           : 'text-surface-onVariant hover:text-surface-on'
                       }`}
                     >
                       {cond}
                     </button>
                   ))}
                </div>
             </div>

             <div className="mt-8 pt-6 border-t border-outline/10 flex gap-3">
                <button 
                  onClick={resetFilters}
                  className="flex-1 py-4 rounded-m3-lg font-bold text-[11px] uppercase tracking-widest text-surface-onVariant hover:text-surface-on transition-colors"
                >
                  Clear All
                </button>
                <button 
                  onClick={() => setShowFilters(false)} 
                  className="flex-[2] bg-primary text-primary-on py-4 rounded-m3-lg font-bold text-[11px] uppercase tracking-widest shadow-lg shadow-primary/20 active:scale-95 transition-all"
                >
                  Apply Filters
                </button>
             </div>
          </div>
        )}

        {/* Popular Searches - Only when no query and no filters */}
        {!searchQuery && !showFilters && selectedCategory === 'All' && selectedCondition === 'All' && (
          <div className="flex items-center gap-3 mb-8 overflow-x-auto no-scrollbar py-1">
            <span className="text-[11px] font-bold text-surface-onVariant uppercase tracking-widest flex items-center gap-1 shrink-0">
              <TrendingUp size={12} /> Trending:
            </span>
            {POPULAR_SEARCHES.map(term => (
              <button 
                key={term}
                onClick={() => setSearchQuery(term)}
                className="whitespace-nowrap bg-tertiary-container text-tertiary-onContainer px-4 py-1.5 rounded-m3-full text-[10px] font-bold transition-all hover:bg-tertiary/20"
              >
                {term}
              </button>
            ))}
          </div>
        )}

        {/* Results Info */}
        <div className="flex justify-between items-center mb-6 px-1">
           <p className="text-surface-onVariant text-[11px] font-bold uppercase tracking-widest">
             {filteredProducts.length} Results {searchQuery && <span>for "{searchQuery}"</span>}
           </p>
           {(selectedCategory !== 'All' || selectedCondition !== 'All' || searchQuery) && (
             <button 
               onClick={resetFilters}
               className="text-[11px] font-bold text-primary uppercase tracking-widest hover:underline flex items-center gap-1"
             >
               <X size={12} /> Clear All
             </button>
           )}
        </div>

        {/* Product List */}
        <div className="grid grid-cols-2 gap-4 animate-fade-in">
           {filteredProducts.map(product => (
              <div 
                key={product.id} 
                onClick={() => onViewProduct(product)}
                className="bg-surface-variant rounded-m3-xl shadow-sm overflow-hidden border border-outline/10 flex flex-col group active:scale-[0.98] transition-all hover:shadow-md hover:-translate-y-1 cursor-pointer"
              >
                 <div className="h-36 bg-surface relative overflow-hidden">
                    <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                    <div className="absolute top-3 left-3">
                       <span className="bg-surface/90 backdrop-blur-sm px-2 py-0.5 rounded-m3-sm text-[8px] font-black uppercase text-surface-on shadow-sm">
                          {product.condition}
                       </span>
                    </div>
                    <button 
                      onClick={(e) => toggleFavorite(product.id, e)}
                      className={`absolute top-3 right-3 p-2 rounded-m3-full backdrop-blur-md transition-all active:scale-90 z-10 ${
                        favorites.has(product.id) 
                          ? 'bg-primary text-primary-on shadow-lg' 
                          : 'bg-surface/80 text-surface-onVariant hover:text-error'
                      }`}
                    >
                       <Heart size={16} fill={favorites.has(product.id) ? "currentColor" : "none"} />
                    </button>
                 </div>
                 <div className="p-4 flex-1 flex flex-col">
                    <p className="text-[10px] text-primary font-bold uppercase tracking-widest mb-1">{product.category}</p>
                    <h3 className="font-bold text-surface-on text-sm mb-1 leading-tight line-clamp-2 min-h-[2.5rem]">
                      <Highlight text={product.name} highlight={searchQuery} />
                    </h3>
                    <p className="text-[11px] text-surface-onVariant font-medium mb-4 line-clamp-2">
                      <Highlight text={product.description} highlight={searchQuery} />
                    </p>
                    
                    <div className="mt-auto flex flex-col gap-3">
                       <span className="font-black text-surface-on text-lg tracking-tighter">${product.price.toFixed(2)}</span>
                       <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            onChatWithExpert(product);
                          }}
                          className="w-full bg-secondary text-secondary-on py-3 rounded-m3-lg shadow-sm hover:bg-secondary/90 flex items-center justify-center gap-2 transition-colors text-[10px] font-bold uppercase tracking-widest"
                       >
                          <MessageCircle size={14} /> Message
                       </button>
                    </div>
                 </div>
              </div>
           ))}
        </div>

        {/* Empty State */}
        {filteredProducts.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 text-center">
             <div className="w-20 h-20 bg-surface-variant rounded-m3-xl flex items-center justify-center mb-6 text-surface-onVariant">
                <Search size={32} />
             </div>
             <h4 className="text-xl font-black text-surface-on mb-1 tracking-tight">No results found</h4>
             <p className="text-sm text-surface-onVariant font-medium px-10 leading-relaxed">
               Try adjusting your search terms or clearing your filters to see more products.
             </p>
             <button 
               onClick={resetFilters}
               className="mt-8 bg-primary text-primary-on px-8 py-3 rounded-m3-full text-[11px] font-bold uppercase tracking-widest hover:bg-primary/90 transition-all shadow-lg shadow-primary/20"
             >
                Reset Everything
             </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductMarketplace;
