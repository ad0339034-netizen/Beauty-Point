import React, { useState, useEffect, useRef } from 'react';
import { productService } from '../../services/productService';
import { Product, StockStatus } from '../../types';
import {
  Plus,
  Edit2,
  Trash2,
  Package,
  X,
  Camera,
  Loader2,
  CheckCircle,
  AlertCircle,
  Tag,
  SlidersHorizontal,
  Settings
} from 'lucide-react';

export const AdminProducts: React.FC = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [dbCategories, setDbCategories] = useState<{ id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // Modal Control
  const [modalOpen, setModalOpen] = useState(false);
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Category Form State
  const [newCategoryName, setNewCategoryName] = useState('');

  // Product Form States
  const [pName, setPName] = useState('');
  const [pBrand, setPBrand] = useState('');
  const [pCategory, setPCategory] = useState('');
  const [pDescription, setPDescription] = useState('');
  const [pPrice, setPPrice] = useState<number>(0);
  const [pStock, setPStock] = useState<StockStatus>('In Stock');
  const [pFeatured, setPFeatured] = useState(false);
  const [pNewArrival, setPNewArrival] = useState(false);
  const [pBestSeller, setPBestSeller] = useState(false);
  
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);

  const loadCatalog = async () => {
    setLoading(true);
    try {
      const [catalog, cats] = await Promise.all([
        productService.getProducts(),
        productService.getCategories()
      ]);
      setProducts(catalog);
      setDbCategories(cats);
      
      // Default selectable category
      if (cats.length > 0) {
        setPCategory(cats[0].name);
      }
    } catch (err) {
      console.error('Failed to load products catalog:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCatalog();
  }, []);

  const openAddModal = () => {
    setEditingProduct(null);
    setPName('');
    setPBrand('');
    if (dbCategories.length > 0) {
      setPCategory(dbCategories[0].name);
    } else {
      setPCategory('');
    }
    setPDescription('');
    setPPrice(0);
    setPStock('In Stock');
    setPFeatured(false);
    setPNewArrival(false);
    setPBestSeller(false);
    setImageUrl(null);
    setMessage(null);
    setModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setPName(product.product_name);
    setPBrand(product.brand);
    setPCategory(product.category);
    setPDescription(product.description);
    setPPrice(Number(product.price));
    setPStock(product.stock_status);
    setPFeatured(product.featured);
    setPNewArrival(product.new_arrival);
    setPBestSeller(product.best_seller);
    setImageUrl(product.image_url);
    setMessage(null);
    setModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setMessage({ text: 'Please select an image file.', type: 'error' });
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setMessage({ text: 'Image size should be less than 2MB.', type: 'error' });
      return;
    }

    setUploadingImage(true);
    setMessage(null);
    try {
      const publicUrl = await productService.uploadProductImage(file);
      setImageUrl(publicUrl);
      setMessage({ text: 'Image uploaded successfully!', type: 'success' });
    } catch (err: any) {
      console.error('Product image upload failed:', err);
      setMessage({ text: 'Upload failed. Verify Supabase Storage configuration.', type: 'error' });
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pPrice < 0) {
      setMessage({ text: 'Price cannot be negative.', type: 'error' });
      return;
    }
    if (!pCategory) {
      setMessage({ text: 'Please select or add a category first.', type: 'error' });
      return;
    }

    setSaveLoading(true);
    setMessage(null);

    const payload = {
      product_name: pName.trim(),
      brand: pBrand.trim(),
      category: pCategory,
      description: pDescription.trim(),
      price: pPrice,
      image_url: imageUrl,
      stock_status: pStock,
      featured: pFeatured,
      new_arrival: pNewArrival,
      best_seller: pBestSeller,
    };

    try {
      if (editingProduct) {
        await productService.updateProduct(editingProduct.id, payload);
        setMessage({ text: 'Product updated successfully!', type: 'success' });
      } else {
        await productService.createProduct(payload);
        setMessage({ text: 'Product added successfully!', type: 'success' });
      }
      await loadCatalog();
      setTimeout(() => setModalOpen(false), 800);
    } catch (err) {
      console.error('Failed to save product:', err);
      setMessage({ text: 'Failed to save product. Try again.', type: 'error' });
    } finally {
      setSaveLoading(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this product? This action is permanent.')) return;
    try {
      await productService.deleteProduct(id);
      setMessage({ text: 'Product deleted successfully!', type: 'success' });
      loadCatalog();
    } catch (err) {
      console.error('Failed to delete product:', err);
      setMessage({ text: 'Failed to delete product.', type: 'error' });
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = newCategoryName.trim();
    if (!name) return;

    try {
      const created = await productService.createCategory(name);
      setDbCategories((prev) => [...prev, created].sort((a, b) => a.name.localeCompare(b.name)));
      setNewCategoryName('');
      setMessage({ text: `Category "${name}" created successfully!`, type: 'success' });
      
      // If product category was empty, set it
      if (!pCategory) setPCategory(name);
    } catch (err) {
      console.error('Failed to create category:', err);
      setMessage({ text: 'Failed to create category. It may already exist.', type: 'error' });
    }
  };

  const handleDeleteCategory = async (catId: string, catName: string) => {
    if (!window.confirm(`Are you sure you want to delete the category "${catName}"? Product items using this category will remain, but they won't list under this category tag.`)) return;

    try {
      await productService.deleteCategory(catId);
      setDbCategories((prev) => prev.filter((c) => c.id !== catId));
      setMessage({ text: `Category "${catName}" deleted successfully!`, type: 'success' });
    } catch (err) {
      console.error('Failed to delete category:', err);
      setMessage({ text: 'Failed to delete category.', type: 'error' });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-6 text-left">
      
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-primary-200/40 dark:border-primary-900/35 pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-primary-950 dark:text-white">
            Catalog Management
          </h1>
          <p className="text-xs sm:text-sm text-primary-500 dark:text-primary-400 mt-1">
            Create, edit, or remove catalog products and manage dynamic store categories.
          </p>
        </div>
        
        {/* Admin controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setMessage(null);
              setCategoryModalOpen(true);
            }}
            className="px-4 py-2.5 border border-primary-300 dark:border-primary-800 text-primary-750 dark:text-primary-300 hover:bg-primary-100 dark:hover:bg-primary-900/40 text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-sm"
          >
            <SlidersHorizontal className="w-4.5 h-4.5" /> Manage Categories
          </button>
          <button
            onClick={openAddModal}
            className="px-4 py-2.5 bg-primary-800 hover:bg-primary-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="w-4 h-4" /> Add Product Item
          </button>
        </div>
      </div>

      {/* Main Alerts Banner */}
      {message && !modalOpen && !categoryModalOpen && (
        <div className={`p-4 rounded-xl border flex items-center gap-2 text-xs font-semibold ${
          message.type === 'success'
            ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500'
            : 'bg-rose-500/10 border-rose-500/20 text-rose-500'
        }`}>
          {message.type === 'success' ? (
            <CheckCircle className="w-4 h-4 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      {/* Grid listing */}
      {loading ? (
        <div className="py-20 text-center flex flex-col items-center gap-2">
          <div className="w-8 h-8 border-4 border-primary-800 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-xs text-primary-400 font-bold">Loading store catalog...</p>
        </div>
      ) : products.length === 0 ? (
        <div className="py-20 text-center bg-white dark:bg-[#1a1817] border border-primary-200/50 dark:border-primary-900/35 rounded-3xl flex flex-col items-center gap-3">
          <Package className="w-8 h-8 text-primary-300" />
          <p className="text-sm font-bold text-primary-950 dark:text-white">Product showcase is empty</p>
          <button
            onClick={openAddModal}
            className="text-xs font-bold text-primary-800 hover:underline"
          >
            Add the first product item now
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
            <div
              key={product.id}
              className="bg-white dark:bg-[#1a1817] border border-primary-200/50 dark:border-primary-900/35 rounded-3xl overflow-hidden shadow-sm flex flex-col hover:shadow-md transition-shadow group text-left"
            >
              {/* Product Thumbnail */}
              <div className="aspect-[4/3] bg-primary-50 dark:bg-primary-950/20 flex items-center justify-center relative overflow-hidden">
                {product.image_url ? (
                  <img
                    src={product.image_url}
                    alt={product.product_name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Package className="w-10 h-10 text-primary-300" />
                )}

                {/* Status Overlays */}
                <div className="absolute top-3 left-3 flex flex-wrap gap-1">
                  {product.featured && <span className="bg-primary-900 text-white text-[8px] font-extrabold uppercase px-1.5 py-0.5 rounded">Featured</span>}
                  {product.new_arrival && <span className="bg-gold-400 text-primary-950 text-[8px] font-extrabold uppercase px-1.5 py-0.5 rounded">New</span>}
                  {product.best_seller && <span className="bg-emerald-600 text-white text-[8px] font-extrabold uppercase px-1.5 py-0.5 rounded">Best</span>}
                </div>
              </div>

              {/* Info Body */}
              <div className="p-5 flex flex-col gap-3 flex-grow">
                <div className="flex flex-col gap-0.5">
                  <span className="text-[9px] text-primary-400 font-extrabold uppercase tracking-widest">{product.brand}</span>
                  <h4 className="font-extrabold text-sm text-primary-950 dark:text-white line-clamp-1">{product.product_name}</h4>
                  <span className="text-[10px] text-[#d4af37] font-bold">{product.category}</span>
                </div>

                <p className="text-[11px] text-primary-600 dark:text-primary-400 line-clamp-2 leading-relaxed font-semibold">
                  {product.description}
                </p>

                <div className="mt-auto pt-3 border-t border-primary-100 dark:border-primary-900/25 flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="text-[8px] text-primary-400 uppercase font-bold">Price</span>
                    <span className="text-sm font-black text-rose-600">₹{product.price}</span>
                  </div>
                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${
                    product.stock_status === 'In Stock'
                      ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600'
                      : 'bg-rose-500/10 border-rose-500/20 text-rose-500'
                  }`}>
                    {product.stock_status}
                  </span>
                </div>

                {/* Edit/Delete Triggers */}
                <div className="pt-3 mt-1 border-t border-primary-100 dark:border-primary-900/25 grid grid-cols-2 gap-2">
                  <button
                    onClick={() => openEditModal(product)}
                    className="py-2 bg-primary-100 hover:bg-primary-800 hover:text-white dark:bg-primary-900 dark:hover:bg-primary-800 rounded-xl text-[10px] font-bold flex items-center justify-center gap-1 transition-all"
                  >
                    <Edit2 className="w-3 h-3" /> Edit Item
                  </button>
                  <button
                    onClick={() => handleDeleteProduct(product.id)}
                    className="py-2 border border-rose-500/25 text-rose-500 hover:bg-rose-500 hover:text-white rounded-xl text-[10px] font-bold flex items-center justify-center gap-1 transition-all"
                  >
                    <Trash2 className="w-3 h-3" /> Delete
                  </button>
                </div>

              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Product Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1a1817] border border-primary-200/50 dark:border-primary-900/35 rounded-3xl w-full max-w-xl max-h-[90vh] overflow-y-auto shadow-2xl relative p-6 flex flex-col gap-6 text-left animate-in zoom-in-95 duration-150">
            
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-4 right-4 p-2 bg-primary-100 hover:bg-primary-800 hover:text-white dark:bg-primary-850 dark:hover:bg-primary-750 rounded-full transition-colors z-20"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-lg font-black text-primary-950 dark:text-white border-b border-primary-100 dark:border-primary-900/20 pb-3 flex items-center gap-1.5">
              <Package className="w-5 h-5 text-primary-800" />
              {editingProduct ? 'Edit Catalog Item' : 'Add New Catalog Item'}
            </h3>

            {message && (
              <div className={`p-3.5 rounded-xl border flex items-center gap-2 text-xs font-semibold ${
                message.type === 'success'
                  ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500'
                  : 'bg-rose-500/10 border-rose-500/20 text-rose-500'
              }`}>
                {message.type === 'success' ? (
                  <CheckCircle className="w-4 h-4 flex-shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                )}
                <span>{message.text}</span>
              </div>
            )}

            <form onSubmit={handleSaveProduct} className="flex flex-col gap-4">
              
              {/* Photo Upload */}
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-primary-450 dark:text-primary-500">Catalog Photo</label>
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 rounded-2xl bg-primary-50 dark:bg-primary-950 border border-primary-200 dark:border-primary-850 flex items-center justify-center overflow-hidden relative flex-shrink-0">
                    {uploadingImage && (
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center text-white">
                        <Loader2 className="w-6 h-6 animate-spin" />
                      </div>
                    )}
                    {imageUrl ? (
                      <img src={imageUrl} alt="preview" className="w-full h-full object-cover" />
                    ) : (
                      <Package className="w-8 h-8 text-primary-350" />
                    )}
                  </div>
                  
                  <div className="flex flex-col gap-1.5">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploadingImage}
                      className="px-3.5 py-2 bg-primary-50 hover:bg-primary-100 dark:bg-primary-900 dark:hover:bg-primary-800 border border-primary-250 dark:border-primary-800 rounded-xl text-xs font-bold flex items-center gap-1.5"
                    >
                      <Camera className="w-4 h-4 text-primary-450" /> Choose Photo
                    </button>
                    <span className="text-[10px] text-primary-400">Max size 2MB (jpg/png)</span>
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleImageUpload}
                      accept="image/*"
                      className="hidden"
                    />
                  </div>
                </div>
              </div>

              {/* Name & Brand */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-primary-450 dark:text-primary-500">Product Name</label>
                  <input
                    type="text"
                    required
                    value={pName}
                    onChange={(e) => setPName(e.target.value)}
                    placeholder="e.g. Velvet Lipstick"
                    className="w-full px-4 py-2.5 bg-primary-50 dark:bg-primary-950/50 border border-primary-250 dark:border-primary-800 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-primary-500 dark:text-white"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-primary-450 dark:text-primary-500">Brand</label>
                  <input
                    type="text"
                    required
                    value={pBrand}
                    onChange={(e) => setPBrand(e.target.value)}
                    placeholder="e.g. Maison de Beauté"
                    className="w-full px-4 py-2.5 bg-primary-50 dark:bg-primary-950/50 border border-primary-250 dark:border-primary-800 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-primary-500 dark:text-white"
                  />
                </div>
              </div>

              {/* Category selector (DB Loaded), Price, Stock */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-primary-450 dark:text-primary-500">Category</label>
                  {dbCategories.length === 0 ? (
                    <div className="text-[10.5px] text-rose-500 font-bold p-2.5 bg-rose-50/40 border border-rose-100 rounded-xl">
                      Add a Category First!
                    </div>
                  ) : (
                    <select
                      value={pCategory}
                      onChange={(e) => setPCategory(e.target.value)}
                      className="w-full px-3 py-2.5 bg-primary-50 dark:bg-primary-950/50 border border-primary-250 dark:border-primary-800 rounded-xl text-xs focus:outline-none dark:text-white font-semibold"
                    >
                      {dbCategories.map((cat) => (
                        <option key={cat.id} value={cat.name}>{cat.name}</option>
                      ))}
                    </select>
                  )}
                </div>
                
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-primary-450 dark:text-primary-500">Price (₹ INR)</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={pPrice || ''}
                    onChange={(e) => setPPrice(Math.max(0, Number(e.target.value)))}
                    placeholder="e.g. 999"
                    className="w-full px-4 py-2.5 bg-primary-50 dark:bg-primary-950/50 border border-primary-250 dark:border-primary-800 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-primary-500 dark:text-white font-bold"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-primary-450 dark:text-primary-500">Stock Status</label>
                  <select
                    value={pStock}
                    onChange={(e) => setPStock(e.target.value as StockStatus)}
                    className="w-full px-3 py-2.5 bg-primary-50 dark:bg-primary-950/50 border border-primary-250 dark:border-primary-800 rounded-xl text-xs focus:outline-none dark:text-white font-semibold"
                  >
                    <option value="In Stock">In Stock</option>
                    <option value="Out of Stock">Out of Stock</option>
                  </select>
                </div>
              </div>

              {/* Description */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-primary-450 dark:text-primary-500">Description</label>
                <textarea
                  required
                  rows={3}
                  value={pDescription}
                  onChange={(e) => setPDescription(e.target.value)}
                  placeholder="Summarize product features..."
                  className="w-full px-4 py-2.5 bg-primary-50 dark:bg-primary-950/50 border border-primary-250 dark:border-primary-800 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-primary-500 dark:text-white resize-none leading-relaxed"
                />
              </div>

              {/* Badges/Tags checkboxes */}
              <div className="p-4 bg-primary-50 dark:bg-primary-950/40 border border-primary-200/50 dark:border-primary-900/30 rounded-2xl flex flex-wrap gap-5 justify-between">
                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    id="feat"
                    checked={pFeatured}
                    onChange={(e) => setPFeatured(e.target.checked)}
                    className="w-4 h-4 rounded border-primary-300 text-primary-800 focus:ring-primary-500/20"
                  />
                  <label htmlFor="feat" className="text-xs font-bold text-primary-700 select-none cursor-pointer">Featured Showcase</label>
                </div>
                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    id="new"
                    checked={pNewArrival}
                    onChange={(e) => setPNewArrival(e.target.checked)}
                    className="w-4 h-4 rounded border-primary-300 text-primary-800 focus:ring-primary-500/20"
                  />
                  <label htmlFor="new" className="text-xs font-bold text-primary-700 select-none cursor-pointer">New Arrival</label>
                </div>
                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    id="best"
                    checked={pBestSeller}
                    onChange={(e) => setPBestSeller(e.target.checked)}
                    className="w-4 h-4 rounded border-primary-300 text-primary-800 focus:ring-primary-500/20"
                  />
                  <label htmlFor="best" className="text-xs font-bold text-primary-700 select-none cursor-pointer">Best Seller</label>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex justify-end gap-2 pt-2 border-t border-primary-100 dark:border-primary-900/20">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-primary-600 hover:text-primary-850"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saveLoading || uploadingImage}
                  className="px-5 py-2.5 bg-primary-800 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-sm"
                >
                  {saveLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Save Product
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Category Manager Modal */}
      {categoryModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1a1817] border border-primary-200/50 dark:border-primary-900/35 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl relative p-6 flex flex-col gap-6 text-left animate-in zoom-in-95 duration-150">
            
            <button
              onClick={() => setCategoryModalOpen(false)}
              className="absolute top-4 right-4 p-2 bg-primary-100 hover:bg-primary-800 hover:text-white dark:bg-primary-850 dark:hover:bg-primary-750 rounded-full transition-colors z-20"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-lg font-black text-primary-950 dark:text-white border-b border-primary-100 dark:border-primary-900/20 pb-3 flex items-center gap-1.5">
              <Tag className="w-5 h-5 text-[#d4af37]" />
              Manage Categories
            </h3>

            {/* Modal Alerts inside Categories */}
            {message && (
              <div className={`p-3.5 rounded-xl border flex items-center gap-2 text-xs font-semibold ${
                message.type === 'success'
                  ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500'
                  : 'bg-rose-500/10 border-rose-500/20 text-rose-500'
              }`}>
                {message.type === 'success' ? (
                  <CheckCircle className="w-4 h-4 flex-shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                )}
                <span>{message.text}</span>
              </div>
            )}

            {/* Add Category Form */}
            <form onSubmit={handleAddCategory} className="flex gap-2">
              <input
                type="text"
                required
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="New category name..."
                className="flex-grow px-4 py-2.5 bg-primary-50 dark:bg-primary-950/50 border border-primary-250 dark:border-primary-800 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-primary-500 dark:text-white"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-primary-800 hover:bg-primary-700 text-white text-xs font-bold rounded-xl shadow-sm"
              >
                Add
              </button>
            </form>

            {/* Categories List */}
            <div className="flex flex-col gap-2.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-primary-450 dark:text-primary-500">Categories List</span>
              <div className="max-h-60 overflow-y-auto border border-primary-100 dark:border-primary-900/25 rounded-2xl divide-y divide-primary-100 dark:divide-primary-900/20">
                {dbCategories.length === 0 ? (
                  <div className="p-6 text-center text-xs text-primary-400">No categories added yet.</div>
                ) : (
                  dbCategories.map((cat) => (
                    <div key={cat.id} className="p-3.5 flex items-center justify-between gap-3 bg-white dark:bg-[#1a1817]">
                      <span className="text-xs font-bold text-primary-900 dark:text-white">{cat.name}</span>
                      <button
                        type="button"
                        onClick={() => handleDeleteCategory(cat.id, cat.name)}
                        className="text-rose-500 hover:text-rose-700 p-1.5 hover:bg-rose-50 rounded-lg transition-colors"
                        title="Delete category"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
