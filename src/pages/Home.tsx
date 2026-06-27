import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { productService } from '../services/productService';
import { Product } from '../types';
import {
  Sparkles,
  MapPin,
  Info,
  X,
  Package,
  Heart,
  ChevronRight,
  Search,
  Clock,
  SlidersHorizontal,
  ShoppingBag
} from 'lucide-react';

export const Home: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [dbCategories, setDbCategories] = useState<{ id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [search, setSearch] = useState('');

  // Countdown timer state: 82 hours, 06 minutes, 01 seconds
  const [timeLeft, setTimeLeft] = useState({ hours: 82, minutes: 6, seconds: 1 });

  // Custom cosmetics Unsplash images mapping
  const getProductImage = (name: string, originalUrl?: string) => {
    const lowerName = name.toLowerCase();
    if (lowerName.includes('lipstick')) {
      return 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=600&auto=format&fit=crop&q=80';
    }
    if (lowerName.includes('foundation')) {
      return 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&auto=format&fit=crop&q=80';
    }
    if (lowerName.includes('mascara')) {
      return 'https://images.unsplash.com/photo-1631730359575-38e4755d772b?w=600&auto=format&fit=crop&q=80';
    }
    return originalUrl || 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=600&auto=format&fit=crop&q=80';
  };

  // Dynamic Category circle list images
  const getCategoryCircleImage = (name: string) => {
    const lowerName = name.toLowerCase();
    if (lowerName.includes('makeup')) return 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=120&auto=format&fit=crop&q=80';
    if (lowerName.includes('skin')) return 'https://images.unsplash.com/photo-1608248597481-496100c80836?w=120&auto=format&fit=crop&q=80';
    if (lowerName.includes('hair')) return 'https://images.unsplash.com/photo-1527799820374-dcf8d9d4a3ef?w=120&auto=format&fit=crop&q=80';
    if (lowerName.includes('fragrance') || lowerName.includes('perfume')) return 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=120&auto=format&fit=crop&q=80';
    if (lowerName.includes('bath') || lowerName.includes('body')) return 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=120&auto=format&fit=crop&q=80';
    return 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=120&auto=format&fit=crop&q=80';
  };

  useEffect(() => {
    const fetchCatalog = async () => {
      setLoading(true);
      try {
        const [catalog, cats] = await Promise.all([
          productService.getProducts(),
          productService.getCategories()
        ]);
        setProducts(catalog);
        setDbCategories(cats);
      } catch (err) {
        console.error('Error fetching catalog:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchCatalog();
  }, []);

  // Countdown timer effect
  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        } else if (prev.hours > 0) {
          return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        }
        return { hours: 0, minutes: 0, seconds: 0 };
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Filter products by selected category and clean out any test placeholder items
  const filteredProducts = products.filter((product) => {
    const isPlaceholder = 
      product.product_name.toLowerCase().includes('fuck') ||
      product.brand.toLowerCase().includes('fuck') ||
      product.description.toLowerCase().includes('fuck') ||
      product.product_name.toLowerCase().includes('test') ||
      product.brand.toLowerCase().includes('test');

    if (isPlaceholder) return false;

    const matchesCategory =
      selectedCategory === 'All' || product.category === selectedCategory;
    
    const matchesSearch =
      product.product_name.toLowerCase().includes(search.toLowerCase()) ||
      product.brand.toLowerCase().includes(search.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  return (
    <div className="flex flex-col min-h-screen relative z-10">
      
      {/* 1. Category Sub-Navigation */}
      <div className="bg-white/20 dark:bg-black/10 border-b border-primary-200/40 dark:border-primary-900/30 py-3.5 hidden md:block backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 flex justify-center gap-10 text-xs font-bold text-primary-500 tracking-wider overflow-x-auto scrollbar-none">
          <button
            onClick={() => setSelectedCategory('All')}
            className={`hover:text-primary-955 dark:hover:text-white pb-1.5 transition-colors relative whitespace-nowrap ${
              selectedCategory === 'All' ? 'text-primary-950 dark:text-white border-b-2 border-[#d4af37]' : ''
            }`}
          >
            All Products
          </button>
          {dbCategories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.name)}
              className={`hover:text-primary-955 dark:hover:text-white pb-1.5 transition-colors relative whitespace-nowrap ${
                selectedCategory === cat.name ? 'text-primary-950 dark:text-white border-b-2 border-[#d4af37]' : ''
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Mobile Top Search Bar & Filter Button (Matches second photo layout) */}
      <div className="md:hidden px-4 pt-4 pb-2 flex gap-3">
        <div className="relative flex-grow">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-primary-405">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Search luxury cosmetics..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 bg-white dark:bg-[#1a1817] border border-primary-200 dark:border-primary-850 rounded-xl text-xs focus:outline-none dark:text-white"
          />
        </div>
        <button 
          onClick={() => {
            const element = document.getElementById('catalog-section');
            if (element) element.scrollIntoView({ behavior: 'smooth' });
          }}
          className="w-10 h-10 bg-[#483528] text-white rounded-xl flex items-center justify-center shadow-sm flex-shrink-0"
        >
          <SlidersHorizontal className="w-4 h-4" />
        </button>
      </div>

      {/* 2. Mobile Filter pills bar */}
      <div className="md:hidden px-4 py-2 flex gap-2.5 overflow-x-auto scrollbar-none border-b border-primary-200/35">
        <button className="px-4 py-1.5 bg-[#483528] text-white rounded-full text-xs font-bold whitespace-nowrap shadow-sm">
          All Items
        </button>
        <button className="px-4 py-1.5 bg-white border border-primary-200/80 text-primary-700 dark:bg-primary-900/30 dark:border-primary-800 dark:text-primary-350 rounded-full text-xs font-bold whitespace-nowrap shadow-sm">
          Top Rated
        </button>
        <button className="px-4 py-1.5 bg-white border border-primary-200/80 text-primary-700 dark:bg-primary-900/30 dark:border-primary-800 dark:text-primary-350 rounded-full text-xs font-bold whitespace-nowrap shadow-sm">
          Price: Low-High
        </button>
        <button className="px-4 py-1.5 bg-white border border-primary-200/80 text-primary-700 dark:bg-primary-900/30 dark:border-primary-800 dark:text-primary-350 rounded-full text-xs font-bold whitespace-nowrap shadow-sm">
          Price: High-Low
        </button>
      </div>

      {/* 3. Hero Banner: ILLUMINATE YOUR BEAUTY (Beige & side-by-side layout) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8 w-full">
        <div className="bg-[#ede4d9] dark:bg-[#201d1b] rounded-[24px] sm:rounded-[32px] overflow-hidden relative flex flex-row items-center justify-between p-4.5 sm:p-10 text-left border border-[#dfd4c6] dark:border-primary-900/20">
          
          <div className="flex-1 flex flex-col gap-2 sm:gap-4 max-w-[60%] sm:max-w-xl z-10 text-[#483528] dark:text-white">
            <span className="text-[8px] sm:text-[10px] font-extrabold uppercase tracking-widest text-[#a3804b]">
              Welcome Offer
            </span>
            <h1 className="text-[16px] sm:text-3xl md:text-5xl font-black leading-tight uppercase font-serif tracking-tight text-[#483528] dark:text-white">
              Illuminate Your Beauty
            </h1>
            <p className="text-[9.5px] sm:text-xs md:text-sm text-[#705543] dark:text-primary-300 leading-relaxed font-semibold pr-1">
              Experience perfect radiance and restore your skin to its natural, glowing beauty with our handpicked collection.
            </p>
            
            <button
              onClick={() => {
                const element = document.getElementById('catalog-section');
                if (element) element.scrollIntoView({ behavior: 'smooth' });
              }}
              className="mt-1 px-3 py-2 sm:px-6 sm:py-3.5 bg-[#483528] hover:bg-primary-900 text-white text-[9px] sm:text-xs font-black uppercase tracking-widest rounded-full shadow-sm hover:shadow-md transition-all duration-200 w-fit flex items-center gap-1.5 border border-white/5"
            >
              Shop The Collection
            </button>
          </div>

          <div className="w-[38%] sm:w-80 lg:w-96 aspect-[4/5] sm:aspect-square z-10 flex-shrink-0">
            <img 
              src="https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=500&auto=format&fit=crop&q=80" 
              alt="Cosmetics Banner" 
              className="w-full h-full object-cover rounded-2xl shadow-sm border border-white/10"
            />
          </div>

        </div>
      </section>

      {/* 4. Mobile Category Carousel & Flash Sale (Premium Scroll layouts matching second photo) */}
      <section className="md:hidden px-4 py-2 flex flex-col gap-6 text-left">
        
        {/* Mobile Categories list */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-extrabold text-sm text-primary-955 dark:text-white uppercase tracking-wider">Category</h3>
            <Link to="/products" className="text-xs font-bold text-[#a3804b] hover:underline">See All</Link>
          </div>

          <div className="flex gap-4.5 overflow-x-auto scrollbar-none pb-1">
            <button
              onClick={() => setSelectedCategory('All')}
              className="flex flex-col items-center gap-1.5 flex-shrink-0"
            >
              <div className={`w-14 h-14 rounded-full border overflow-hidden bg-white dark:bg-zinc-900 flex items-center justify-center transition-all ${
                selectedCategory === 'All' ? 'border-[#a3804b] ring-2 ring-[#a3804b]/20' : 'border-primary-250/50'
              }`}>
                <div className="text-[#483528] dark:text-white font-extrabold text-[10px] uppercase">All</div>
              </div>
              <span className="text-[10px] font-bold text-primary-655">All Items</span>
            </button>
            {dbCategories.map((circle) => (
              <button
                key={circle.id}
                onClick={() => setSelectedCategory(circle.name)}
                className="flex flex-col items-center gap-1.5 flex-shrink-0"
              >
                <div className={`w-14 h-14 rounded-full border overflow-hidden bg-white dark:bg-zinc-900 flex items-center justify-center transition-all ${
                  selectedCategory === circle.name ? 'border-[#a3804b] ring-2 ring-[#a3804b]/20' : 'border-primary-250/50'
                }`}>
                  <img src={getCategoryCircleImage(circle.name)} alt={circle.name} className="w-full h-full object-cover" />
                </div>
                <span className="text-[10px] font-bold text-primary-655 max-w-[75px] truncate">{circle.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Mobile Flash Sale row header */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-sm text-primary-955 dark:text-white uppercase tracking-wider">Flash Sale</h3>
            
            <div className="flex items-center gap-1 text-[10px] font-bold text-primary-900 dark:text-white">
              <span className="text-primary-450 uppercase tracking-widest mr-1">Closing in:</span>
              <span className="bg-[#ede4d9] dark:bg-primary-900 px-1.5 py-0.5 rounded text-primary-900 dark:text-white font-mono font-black border border-primary-205/30">
                {String(timeLeft.hours).padStart(2, '0')}
              </span>
              <span>:</span>
              <span className="bg-[#ede4d9] dark:bg-primary-900 px-1.5 py-0.5 rounded text-primary-900 dark:text-white font-mono font-black border border-primary-205/30">
                {String(timeLeft.minutes).padStart(2, '0')}
              </span>
              <span>:</span>
              <span className="bg-[#ede4d9] dark:bg-primary-900 px-1.5 py-0.5 rounded text-primary-900 dark:text-white font-mono font-black border border-primary-205/30">
                {String(timeLeft.seconds).padStart(2, '0')}
              </span>
            </div>
          </div>

          {/* Flash Sale Product Cards Horizontal scroll (Matches second photo layout) */}
          <div className="flex gap-4 overflow-x-auto scrollbar-none pb-2 pt-1">
            {products
              .filter((product) => {
                const isPlaceholder = 
                  product.product_name.toLowerCase().includes('fuck') ||
                  product.brand.toLowerCase().includes('fuck') ||
                  product.description.toLowerCase().includes('fuck') ||
                  product.product_name.toLowerCase().includes('test') ||
                  product.brand.toLowerCase().includes('test');
                return !isPlaceholder;
              })
              .slice(0, 3)
              .map((product) => (
              <div
                key={product.id}
                className="w-[180px] bg-white dark:bg-[#1a1817] border border-primary-200/50 dark:border-primary-900/35 rounded-3xl overflow-hidden hover:shadow-md transition-all duration-200 flex flex-col flex-shrink-0 text-left"
              >
                {/* Photo */}
                <div className="aspect-[4/3] bg-primary-100/35 dark:bg-primary-950/20 flex items-center justify-center relative overflow-hidden p-2">
                  <img
                    src={getProductImage(product.product_name, product.image_url)}
                    alt={product.product_name}
                    className="w-full h-full object-cover rounded-xl"
                  />
                  <span className="absolute top-2 left-2 px-1.5 py-0.5 text-[8px] font-bold tracking-wider bg-[#5c4536] text-white rounded uppercase">
                    SALE
                  </span>
                </div>
                
                {/* Info */}
                <div className="p-3 flex flex-col gap-1 flex-grow">
                  <span className="text-[8px] text-primary-400 font-extrabold uppercase tracking-widest">{product.brand}</span>
                  <h4 className="font-extrabold text-[11px] text-primary-950 dark:text-white line-clamp-1 leading-tight">{product.product_name}</h4>
                  
                  <div className="mt-auto pt-2 flex items-center justify-between">
                    <span className="text-xs font-black text-rose-600">₹{product.price}</span>
                    <button
                      onClick={() => setActiveProduct(product)}
                      className="w-6.5 h-6.5 bg-[#483528] hover:bg-primary-900 text-white rounded-full flex items-center justify-center transition-colors shadow-sm"
                    >
                      <ShoppingBag className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </section>

      {/* 5. Product Catalog Section */}
      <section id="catalog-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full text-left">
        
        {/* Title */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-primary-200/35 pb-5 mb-8">
          <div className="flex flex-col gap-1.5">
            <h2 className="text-xl sm:text-2xl font-black text-primary-955 dark:text-white uppercase font-serif tracking-tight">
              Bestseller Radiance Collection
            </h2>
          </div>
          
          {/* Sorting */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-primary-455 uppercase font-black tracking-widest">Sort By:</span>
            <select className="px-3.5 py-1.5 bg-white/50 dark:bg-primary-900 border border-primary-250 dark:border-primary-800 text-xs font-bold rounded-lg focus:outline-none backdrop-blur-sm">
              <option>Default Catalog</option>
              <option>Price: Low to High</option>
              <option>Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Search inside catalog */}
        <div className="mb-6 relative max-w-md">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-primary-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Search matching cosmetics..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 bg-white/40 dark:bg-zinc-950/40 border border-primary-200 dark:border-primary-850 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-[#d4af37] focus:border-[#d4af37] backdrop-blur-sm"
          />
        </div>

        {/* Loading / Cards Grid */}
        {loading ? (
          <div className="py-20 text-center flex flex-col items-center gap-2.5">
            <div className="w-9 h-9 border-4 border-primary-800 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-xs text-primary-400 font-bold">Loading product details...</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="py-16 text-center text-xs text-primary-400 border border-dashed border-primary-200 rounded-3xl">
            No products cataloged in this category yet.
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {filteredProducts.map((product) => {
              const lowerName = product.product_name.toLowerCase();
              let discountPercent = '9% OFF';
              let isBestseller = product.best_seller;
              let crossedOutPrice = (Number(product.price) * 1.15).toFixed(0);

              if (lowerName.includes('lipstick')) {
                discountPercent = '17% OFF';
                isBestseller = true;
                crossedOutPrice = '1200';
              } else if (lowerName.includes('foundation')) {
                discountPercent = '14% OFF';
                isBestseller = false;
                crossedOutPrice = '2450';
              } else if (lowerName.includes('mascara')) {
                discountPercent = '2% OFF';
                isBestseller = false;
                crossedOutPrice = '850';
              }

              let coinAmt = 15;
              if (lowerName.includes('lipstick')) coinAmt = 15;
              else if (lowerName.includes('foundation')) coinAmt = 100;
              else if (lowerName.includes('mascara')) coinAmt = 35;

              return (
                <div
                  key={product.id}
                  className="glass-card rounded-3xl overflow-hidden hover:shadow-md transition-all duration-200 flex flex-col h-full group"
                >
                  
                  {/* Photo Container */}
                  <div className="aspect-square bg-primary-100/40 dark:bg-primary-950/20 flex items-center justify-center relative overflow-hidden">
                    <img
                      src={getProductImage(product.product_name, product.image_url)}
                      alt={product.product_name}
                      className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
                    />

                    <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 items-start z-10">
                      <span className="px-2 py-0.5 text-[8px] font-black uppercase tracking-wider bg-rose-600 text-white rounded-md">
                        {discountPercent}
                      </span>
                      {isBestseller && (
                        <span className="px-2 py-0.5 text-[7.5px] font-black uppercase tracking-widest bg-gold-450 text-primary-955 rounded-md">
                          BESTSELLER
                        </span>
                      )}
                    </div>

                    <button className="absolute top-2.5 right-2.5 p-1.5 bg-white/70 hover:bg-white dark:bg-primary-900/80 dark:hover:bg-primary-900 rounded-full text-primary-500 shadow-sm transition-colors z-10">
                      <Heart className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Body Content */}
                  <div className="p-4 flex flex-col gap-2.5 flex-grow text-left">
                    <div className="flex flex-col gap-0.5">
                      <span className="text-[8px] text-primary-400 font-extrabold uppercase tracking-widest">
                        {product.brand.toUpperCase()}
                      </span>
                      <h4 className="font-extrabold text-[12px] sm:text-[13px] text-primary-950 dark:text-white line-clamp-1 group-hover:text-[#d4af37] transition-colors">
                        {product.product_name}
                      </h4>
                    </div>

                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[9px] text-[#d4af37] font-bold">★★★★★</span>
                      <span className="px-2 py-0.5 bg-[#fbf5e6] dark:bg-gold-850 text-[8px] font-extrabold text-[#c49a30] dark:text-gold-450 rounded-full border border-gold-300/30 flex items-center gap-0.5">
                        🪙 +{coinAmt} Coins
                      </span>
                    </div>

                    <div className="mt-auto pt-2.5 border-t border-primary-100 dark:border-primary-900/20 flex items-center justify-between">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-sm font-black text-rose-600">
                          ₹{product.price}
                        </span>
                        <span className="text-[10px] text-primary-400 line-through">
                          ₹{crossedOutPrice}
                        </span>
                      </div>

                      <button
                        onClick={() => setActiveProduct(product)}
                        className="w-7 h-7 bg-primary-900 hover:bg-primary-950 text-white rounded-full flex items-center justify-center transition-colors shadow-sm border border-white/10"
                        title="View Details"
                      >
                        <Clock className="w-3.5 h-3.5" />
                      </button>
                    </div>

                  </div>

                </div>
              );
            })}
          </div>
        )}

      </section>

      {/* Details Modal */}
      {activeProduct && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-card rounded-[32px] w-full max-w-2xl overflow-hidden shadow-2xl relative animate-in zoom-in-95 duration-150 text-left">
            
            <button
              onClick={() => setActiveProduct(null)}
              className="absolute top-4 right-4 p-2 bg-primary-100/60 hover:bg-primary-800 hover:text-white dark:bg-primary-800 dark:hover:bg-primary-700 rounded-full transition-colors z-20"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-2">
              
              <div className="bg-primary-100/50 dark:bg-primary-950/20 flex items-center justify-center relative aspect-square md:aspect-auto">
                <img
                  src={getProductImage(activeProduct.product_name, activeProduct.image_url)}
                  alt={activeProduct.product_name}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="p-6 sm:p-8 flex flex-col gap-4">
                <div className="flex flex-col gap-0.5">
                  <span className="text-[9px] text-primary-400 font-bold uppercase tracking-widest">{activeProduct.brand.toUpperCase()}</span>
                  <h3 className="text-base font-black text-primary-950 dark:text-white leading-tight">
                    {activeProduct.product_name}
                  </h3>
                  <span className="text-[9px] font-bold text-primary-500">
                    Category: {activeProduct.category}
                  </span>
                </div>

                <div className="flex items-baseline gap-2">
                  <span className="text-lg font-black text-rose-600">₹{activeProduct.price}</span>
                  <span className="text-[9px] font-bold px-2 py-0.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 text-emerald-600">
                    {activeProduct.stock_status}
                  </span>
                </div>

                <div className="flex flex-col gap-1">
                  <span className="text-[9px] font-bold text-primary-450 dark:text-primary-500 uppercase tracking-wider">Product Highlights</span>
                  <p className="text-[11px] text-primary-655 dark:text-primary-400 leading-relaxed font-semibold">
                    {activeProduct.description}
                  </p>
                </div>

                <div className="p-4 bg-primary-100/30 dark:bg-primary-950/30 border border-primary-200/50 dark:border-primary-900/30 rounded-2xl flex flex-col gap-2">
                  <span className="text-[9px] text-[#d4af37] font-black uppercase flex items-center gap-1">
                    <Info className="w-3.5 h-3.5" /> In-Store Purchase Only
                  </span>
                  <p className="text-[9.5px] text-primary-600 dark:text-primary-450 leading-relaxed">
                    This product is available exclusively at our store in <strong>New Barrackpur</strong>. Online purchase, cart adding, and shipping options are not available. Visit our retail outlet to purchase and earn reward coins!
                  </p>
                  <span className="text-[8.5px] text-primary-405 mt-0.5 italic flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-primary-800" /> New Barrackpur, Kolkata 700131
                  </span>
                </div>

              </div>

            </div>

          </div>
        </div>
      )}

    </div>
  );
};
