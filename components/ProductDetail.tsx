
import React, { useState, useEffect } from 'react';
import { Product } from '../types';
import { ArrowLeft, ShoppingCart, MessageCircle, Star, BadgeCheck, ShieldCheck, ChevronRight, Share2, Heart, CheckCircle } from 'lucide-react';

interface ProductDetailProps {
  product: Product;
  onBack: () => void;
  onMessageSeller: (product: Product) => void;
}

const ProductDetail: React.FC<ProductDetailProps> = ({ product, onBack, onMessageSeller }) => {
  const [isLiked, setIsLiked] = useState(false);
  const [addingToCart, setAddingToCart] = useState(false);
  const [showToast, setShowToast] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem('liked_products');
    if (stored) {
      try {
        const favorites = JSON.parse(stored) as string[];
        setIsLiked(favorites.includes(product.id));
      } catch (e) {
        console.error("Failed to parse favorites in detail view", e);
      }
    }
  }, [product.id]);

  const toggleLike = () => {
    const newLikedState = !isLiked;
    setIsLiked(newLikedState);
    
    const stored = localStorage.getItem('liked_products');
    let favorites: string[] = [];
    if (stored) {
      try {
        favorites = JSON.parse(stored);
      } catch (e) {}
    }
    
    if (newLikedState) {
      if (!favorites.includes(product.id)) favorites.push(product.id);
    } else {
      favorites = favorites.filter(id => id !== product.id);
    }
    
    localStorage.setItem('liked_products', JSON.stringify(favorites));
    // Trigger a storage event so other components (Marketplace) can update if they are listening
    window.dispatchEvent(new Event('storage'));
  };

  const handleAddToCart = () => {
    setAddingToCart(true);
    setTimeout(() => {
      setAddingToCart(false);
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    }, 800);
  };

  return (
    <div className="min-h-screen bg-surface pb-32 animate-fade-in font-sans">
      {/* Custom Toast */}
      {showToast && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[100] bg-surface-on text-surface px-6 py-3 rounded-m3-full shadow-2xl flex items-center gap-3 animate-slide-in-bottom">
          <CheckCircle size={18} className="text-primary" />
          <span className="text-sm font-bold">{product.name} added to cart!</span>
        </div>
      )}

      {/* Top Header/Action Bar */}
      <div className="fixed top-0 left-0 right-0 z-30 px-6 py-4 flex items-center justify-between pointer-events-none">
        <button 
          onClick={onBack}
          className="p-3 bg-surface/80 backdrop-blur-md rounded-m3-lg shadow-lg border border-outline/10 text-surface-on pointer-events-auto active:scale-90 transition-transform"
        >
          <ArrowLeft size={24} />
        </button>
        <div className="flex gap-3 pointer-events-auto">
          <button 
            onClick={toggleLike}
            className="p-3 bg-surface/80 backdrop-blur-md rounded-m3-lg shadow-lg border border-outline/10 text-surface-on pointer-events-auto active:scale-90 transition-transform"
          >
            <Heart size={24} className={isLiked ? "fill-error text-error" : ""} />
          </button>
          <button className="p-3 bg-surface/80 backdrop-blur-md rounded-m3-lg shadow-lg border border-outline/10 text-surface-on pointer-events-auto active:scale-90 transition-transform">
            <Share2 size={24} />
          </button>
        </div>
      </div>

      {/* Hero Image */}
      <div className="relative aspect-square w-full bg-surface-variant overflow-hidden">
        <img 
          src={product.imageUrl} 
          alt={product.name} 
          className="w-full h-full object-cover"
        />
        <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-surface to-transparent"></div>
      </div>

      {/* Product Content */}
      <div className="px-6 -mt-8 relative z-10">
        <div className="bg-surface rounded-m3-xl p-8 shadow-2xl shadow-surface-variant/50 border border-outline/5">
          <div className="flex justify-between items-start mb-4">
            <div className="space-y-1">
              <span className="bg-primary-container text-primary-onContainer text-[10px] font-black px-3 py-1 rounded-m3-full uppercase tracking-widest">
                {product.category}
              </span>
              <h1 className="text-3xl font-black text-surface-on tracking-tighter leading-tight">
                {product.name}
              </h1>
            </div>
            <div className="text-right">
              <p className="text-3xl font-black text-primary tracking-tighter">
                ${product.price.toFixed(2)}
              </p>
              <span className="text-[10px] font-black text-surface-onVariant uppercase tracking-widest">
                {product.condition} Condition
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4 py-6 border-y border-outline/10 my-6">
            <div className="flex -space-x-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="w-8 h-8 rounded-m3-full border-2 border-surface bg-surface-variant overflow-hidden">
                  <img src={`https://i.pravatar.cc/100?u=buyer${i}`} alt="Buyer" />
                </div>
              ))}
            </div>
            <div className="text-[10px] font-bold text-surface-onVariant">
              <span className="text-surface-on">48+ people</span> recently viewed this item
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-[10px] font-black text-surface-on uppercase tracking-widest">Description</h3>
            <p className="text-surface-onVariant font-medium leading-relaxed">
              {product.description}
            </p>
          </div>
        </div>

        {/* Seller Info */}
        <div className="mt-8 bg-surface-variant rounded-m3-xl p-6 border border-outline/10">
          <h3 className="text-[10px] font-black text-surface-onVariant uppercase tracking-widest mb-4 ml-1">Seller Information</h3>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="relative">
                <img 
                  src={`https://i.pravatar.cc/150?u=${product.sellerId}`} 
                  alt={product.sellerName} 
                  className="w-16 h-16 rounded-m3-lg object-cover ring-4 ring-surface shadow-sm"
                />
                <div className="absolute -bottom-1 -right-1 bg-primary text-primary-on p-1 rounded-m3-full border-2 border-surface">
                  <BadgeCheck size={12} fill="currentColor" />
                </div>
              </div>
              <div>
                <h4 className="font-black text-surface-on tracking-tight">{product.sellerName}</h4>
                <div className="flex items-center text-amber-500 text-[10px] font-black uppercase tracking-widest mt-0.5">
                  <Star size={12} fill="currentColor" className="mr-1" /> 4.9 (124 reviews)
                </div>
              </div>
            </div>
            <button 
              onClick={() => onMessageSeller(product)}
              className="p-4 bg-surface text-primary rounded-m3-lg shadow-sm border border-outline/10 active:scale-95 transition-all"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>

        {/* Secure Transaction Badge */}
        <div className="mt-8 flex items-center justify-center gap-3 bg-primary-container/30 py-4 rounded-m3-lg border border-primary/10">
          <ShieldCheck size={20} className="text-primary" />
          <span className="text-[10px] font-black text-primary-onContainer uppercase tracking-widest">
            Quick Fix Secure Transaction Guarantee
          </span>
        </div>
      </div>

      {/* Bottom Sticky Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 p-6 bg-surface/80 backdrop-blur-xl border-t border-outline/10 flex gap-4 z-30">
        <button 
          onClick={() => onMessageSeller(product)}
          className="flex-1 py-5 rounded-m3-lg border-2 border-outline/10 bg-surface text-surface-on font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 active:scale-95 transition-all"
        >
          <MessageCircle size={18} /> Message
        </button>
        <button 
          onClick={handleAddToCart}
          disabled={addingToCart}
          className="flex-[1.5] py-5 rounded-m3-lg bg-primary text-primary-on font-black text-xs uppercase tracking-widest shadow-lg shadow-primary/20 flex items-center justify-center gap-2 active:scale-95 transition-all disabled:opacity-50"
        >
          {addingToCart ? "Processing..." : <><ShoppingCart size={18} /> Add to Cart</>}
        </button>
      </div>
    </div>
  );
};

export default ProductDetail;
