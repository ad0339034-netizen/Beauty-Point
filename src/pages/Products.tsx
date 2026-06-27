import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { productService } from '../services/productService';
import { Product } from '../types';
import {
  Search,
  MapPin,
  Info,
  X,
  Package,
  Heart,
  Clock,
  Sparkles
} from 'lucide-react';

export const Products: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [dbCategories, setDbCategories] = useState<{ id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  // Get active category from URL (?category=Makeup), default to 'All'
  const activeCategory = searchParams.get('category') || 'All';
  
  // Details Modal
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);

  // Category details mapping
  const categoryDetails: Record<string, { title: string; desc: string }> = {
    All: {
      title: 'Bestseller Radiance Collection',
      desc: 'Curated formulations featuring cold-pressed essences, non-comedogenic elements, and premium cosmetics.'
    },
    Makeup: {
      title: 'Makeup Collection',
      desc: 'A comprehensive collection of cosmetics for face, eyes, lips, and nails. This department includes foundations, concealers, eyeshadow palettes, mascaras, lipsticks, and setting sprays designed for everyday wear and professional artistry.'
    },
    Skincare: {
      title: 'Skincare Remedies',
      desc: 'Dermatologist-approved solutions for radiant, healthy skin. Explore our premium range of cleansers, toners, face serums, moisturizers, sunscreens, and specialized age-defying treatments.'
    },
    Haircare: {
      title: 'Haircare Treatments',
      desc: 'Professional hair care items to nourish, treat, and style. Discover premium shampoos, conditioners, oils, serums, hair masks, and styling clays formulated for all hair types.'
    },
    Fragrance: {
      title: 'Luxury Fragrances',
      desc: 'Exquisite perfumes, colognes, and body mists. Indulge in our collection of floral, woody, fresh, and oriental scents curated from world-class perfumers.'
    }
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

  const handleCategoryChange = (cat: string) => {
    setSearchParams({ category: cat });
  };

  const filteredProducts = products.filter((product) => {
    const isPlaceholder = 
      product.product_name.toLowerCase().includes('fuck') ||
      product.brand.toLowerCase().includes('fuck') ||
      product.description.toLowerCase().includes('fuck') ||
      product.product_name.toLowerCase().includes('test') ||
      product.brand.toLowerCase().includes('test');

    if (isPlaceholder) return false;

    const matchesCategory =
      activeCategory === 'All' || product.category === activeCategory;
    
    const matchesSearch =
      product.product_name.toLowerCase().includes(search.toLowerCase()) ||
      product.brand.toLowerCase().includes(search.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  const activeHeader = categoryDetails[activeCategory] || {
    title: activeCategory,
    desc: `Explore our dynamic ${activeCategory} catalog. High-quality products handpicked for Beauty Point.`
  };

  return (
    <div className="flex flex-col min-h-screen relative z-10">
      
      {/* 1. Category Sub-Navigation */}
      <div className="bg-white/20 dark:bg-black/10 border-b border-primary-200/40 dark:border-primary-900/30 py-3.5 hidden md:block backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 flex justify-center gap-10 text-xs font-bold text-primary-500 tracking-wider overflow-x-auto scrollbar-none">
          <button
            onClick={() => handleCategoryChange('All')}
            className={`hover:text-primary-955 dark:hover:text-white pb-1.5 transition-colors relative whitespace-nowrap ${
              activeCategory === 'All' ? 'text-primary-950 dark:text-white border-b-2 border-[#d4af37]' : ''
            }`}
          >
            All Products
          </button>
          {dbCategories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => handleCategoryChange(cat.name)}
              className={`hover:text-primary-955 dark:hover:text-white pb-1.5 transition-colors relative whitespace-nowrap ${
                activeCategory === cat.name ? 'text-primary-950 dark:text-white border-b-2 border-[#d4af37]' : ''
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* 2. Main Catalog Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full text-left">
        
        {/* Dynamic Header Block */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-primary-200/35 pb-5 mb-8">
          <div className="flex flex-col gap-1.5 max-w-3xl">
            <h1 className="text-2xl sm:text-3xl font-black text-primary-950 dark:text-white flex items-center gap-2 uppercase font-serif tracking-tight">
              {activeCategory === 'All' && <Sparkles className="w-6 h-6 text-[#d4af37]" />}
              {activeHeader.title}
            </h1>
          </div>
          
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-primary-455 uppercase font-black tracking-widest">Sort By:</span>
            <select className="px-3.5 py-1.5 bg-white/50 dark:bg-primary-900 border border-primary-250 dark:border-primary-800 text-xs font-bold rounded-lg focus:outline-none backdrop-blur-sm">
              <option>Default Catalog</option>
              <option>Price: Low to High</option>
              <option>Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Global Search Bar */}
        <div className="mb-6 relative max-w-sm">
          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-primary-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Search matching items..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 bg-white/40 dark:bg-zinc-950/40 border border-primary-200 dark:border-primary-850 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-[#d4af37] backdrop-blur-sm"
          />
        </div>

        {/* Cards Catalog */}
        {loading ? (
          <div className="py-20 text-center flex flex-col items-center gap-2.5">
            <div className="w-8 h-8 border-4 border-primary-800 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-xs text-primary-405 font-bold">Loading items...</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="py-16 text-center text-xs text-primary-405 border border-dashed border-primary-200 rounded-3xl">
            No products found in this category.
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
                  {/* Photo Section */}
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
                        <span className="px-2 py-0.5 text-[7.5px] font-black uppercase tracking-widest bg-gold-450 text-primary-950 rounded-md">
                          BESTSELLER
                        </span>
                      )}
                    </div>

                    <button className="absolute top-2.5 right-2.5 p-1.5 bg-white/80 hover:bg-white dark:bg-primary-900/80 dark:hover:bg-primary-900 rounded-full text-primary-500 shadow-sm transition-colors z-10">
                      <Heart className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Product Text Details */}
                  <div className="p-4 flex flex-col gap-2 flex-grow text-left">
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
                      <span className="px-2 py-0.5 bg-[#fbf5e6] dark:bg-gold-850 text-[8px] font-extrabold text-[#c49a30] dark:text-gold-400 rounded-full border border-gold-300/30 flex items-center gap-0.5">
                        🪙 +{coinAmt} Coins
                      </span>
                    </div>

                    {/* Prices row */}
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

      </div>

      {/* Details modal dialog */}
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
