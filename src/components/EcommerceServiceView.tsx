import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Filter, ShoppingCart, Heart, Star, ChevronRight, Menu, LayoutGrid, LayoutList, TrendingUp, ShieldCheck } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

// Types
interface Product {
    id: string;
    name: string;
    price: number;
    oldPrice?: number;
    image: string;
    rating: number;
    reviews: number;
    vendor: string;
    category: string;
    isNew?: boolean;
    discount?: number;
}

interface Vendor {
    id: string;
    name: string;
    logo: string;
    rating: number;
    isVerified?: boolean;
}

export const EcommerceServiceView: React.FC = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [activeCategory, setActiveCategory] = useState('All');
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [vendors, setVendors] = useState<Vendor[]>([]);
    const [isFilterOpen, setIsFilterOpen] = useState(false);

    const containerRef = useRef<HTMLDivElement>(null);
    const { categories: contextCategories } = useAppContext();

    // Mock Categories
    const categories = [
        { id: 'all', name: 'All' },
        { id: 'electronics', name: 'Electronics' },
        { id: 'fashion', name: 'Fashion' },
        { id: 'home', name: 'Home' },
        ...contextCategories.map(c => ({ id: c.id, name: c.name }))
    ];

    // Ad Banners mock data
    const ads = [
        { id: 1, title: 'Summer Collection 2024', subtitle: 'Up to 50% Off', image: 'https://picsum.photos/seed/fashionad/800/400', color: 'from-orange-500 to-rose-500' },
        { id: 2, title: 'Tech Gadgets Deal', subtitle: 'New Arrivals', image: 'https://picsum.photos/seed/techad/800/400', color: 'from-blue-600 to-indigo-600' }
    ];

    const fetchProducts = useCallback(async (pageNum: number, shouldAppend: boolean = false) => {
        try {
            // Simulate API call for fetching products
            const newProducts: Product[] = Array.from({ length: 8 }).map((_, i) => {
                const globalIndex = (pageNum - 1) * 8 + i;
                const discountVal = Math.floor(Math.random() * 30);
                const price = Math.floor(Math.random() * 5000) + 500;
                return {
                    id: `PROD_${globalIndex}`,
                    name: `Modern Product ${globalIndex + 1}`,
                    price: price,
                    oldPrice: discountVal > 10 ? price + Math.floor((price * discountVal) / 100) : undefined,
                    discount: discountVal > 10 ? discountVal : undefined,
                    image: `https://picsum.photos/seed/prod${globalIndex}/400/400`,
                    rating: 4 + Math.random(),
                    reviews: Math.floor(Math.random() * 500) + 10,
                    vendor: `Vendor ${Math.floor(Math.random() * 5) + 1}`,
                    category: ['Electronics', 'Fashion', 'Home'][Math.floor(Math.random() * 3)],
                    isNew: Math.random() > 0.8
                };
            });

            if (shouldAppend) {
                setProducts(prev => [...prev, ...newProducts]);
            } else {
                setProducts(newProducts);
            }

            // Stop fetching after 5 pages for demo
            if (pageNum >= 4) {
                setHasMore(false);
            }
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    }, []);

    const fetchVendors = async () => {
        const v: Vendor[] = Array.from({ length: 5 }).map((_, i) => ({
            id: `V${i}`,
            name: `Top Vendor ${i + 1}`,
            logo: `https://picsum.photos/seed/ven${i}/150/150`,
            rating: 4.5 + (i * 0.1),
            isVerified: Math.random() > 0.5
        }));
        setVendors(v);
    }

    useEffect(() => {
        fetchProducts(1, false);
        fetchVendors();
    }, [fetchProducts]);

    // Infinite Scroll Handler
    const handleScroll = () => {
        if (containerRef.current) {
            const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
            if (scrollTop + clientHeight >= scrollHeight - 100 && hasMore && !loading) {
                setPage(prev => {
                    const nextPage = prev + 1;
                    fetchProducts(nextPage, true);
                    return nextPage;
                });
            }
        }
    };

    const filteredProducts = products.filter(p => {
        const matchCat = activeCategory === 'All' || p.category === activeCategory;
        const matchSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
        return matchCat && matchSearch;
    });

    return (
        <div className="flex flex-col h-[100dvh] bg-slate-50 dark:bg-slate-900 transition-colors duration-500 overflow-hidden relative font-sans">

            {/* Dynamic Background Blurs */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-[80px] pointer-events-none" />
            <div className="absolute top-1/4 left-0 w-64 h-64 bg-rose-500/10 rounded-full blur-[80px] pointer-events-none" />

            {/* Header (Glassmorphic) */}
            <header className="px-5 py-3 pt-6 sticky top-0 z-30 bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl border-b border-indigo-50 dark:border-slate-800 shadow-sm transition-all duration-300">
                <div className="flex items-center gap-3">
                    <div className="relative flex-1 group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-slate-400 group-focus-within:text-indigo-600 transition-colors" />
                        <input
                            type="text"
                            placeholder="Search products, brands..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-slate-100 dark:bg-slate-800 border-none rounded-2xl py-3 pl-11 pr-4 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-600/30 transition-all shadow-inner placeholder-slate-400 font-medium"
                        />
                    </div>
                    <motion.button
                        whileTap={{ scale: 0.9 }}
                        onClick={() => setIsFilterOpen(!isFilterOpen)}
                        className={`p-3 rounded-2xl transition-all shadow-sm ${isFilterOpen ? 'bg-indigo-600 text-white shadow-indigo-600/30' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'}`}
                    >
                        <Filter className="w-5 h-5" />
                    </motion.button>
                </div>

                {/* Categories Strip */}
                <div className="flex gap-2 overflow-x-auto no-scrollbar mt-4 pb-2">
                    {categories.map((cat) => (
                        <button
                            key={cat.id}
                            onClick={() => setActiveCategory(cat.name)}
                            className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all duration-300 ${activeCategory === cat.name
                                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-md shadow-slate-900/20'
                                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 hover:bg-slate-50'
                                }`}
                        >
                            {cat.name}
                        </button>
                    ))}
                </div>
            </header>

            {/* Main Scrollable Content */}
            <div
                ref={containerRef}
                onScroll={handleScroll}
                className="flex-1 overflow-y-auto pb-24 no-scrollbar scroll-smooth relative z-10"
            >

                {/* Ad Banners Carousel */}
                <div className="px-5 mt-5 mb-8">
                    <div className="flex gap-4 overflow-x-auto no-scrollbar snap-x snap-mandatory">
                        {ads.map((ad) => (
                            <motion.div
                                key={ad.id}
                                initial={{ opacity: 0, x: 50 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="min-w-full snap-center relative rounded-3xl overflow-hidden h-40 shadow-lg group cursor-pointer"
                            >
                                <img src={ad.image} alt={ad.title} className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                                <div className={`absolute inset-0 bg-gradient-to-r ${ad.color} opacity-80 mix-blend-multiply`} />
                                <div className="absolute inset-0 flex flex-col justify-center p-6 text-white">
                                    <span className="text-[10px] font-black uppercase tracking-widest mb-1 opacity-90">{ad.subtitle}</span>
                                    <h3 className="text-2xl font-extrabold leading-tight mb-3 w-2/3">{ad.title}</h3>
                                    <button className="bg-white/20 backdrop-blur-md w-fit px-4 py-1.5 rounded-xl text-xs font-bold hover:bg-white/30 transition-colors border border-white/30">
                                        Shop Now
                                    </button>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>

                {/* Featured Vendors */}
                <div className="mb-8">
                    <div className="flex items-center justify-between px-5 mb-4">
                        <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            <TrendingUp className="w-5 h-5 text-indigo-500" />
                            Top Vendors
                        </h2>
                        <ChevronRight className="w-4 h-4 text-slate-400" />
                    </div>
                    <div className="flex gap-4 overflow-x-auto no-scrollbar px-5 pb-2">
                        {vendors.map(vendor => (
                            <motion.div
                                key={vendor.id}
                                whileHover={{ y: -4 }}
                                className="flex flex-col items-center gap-2 min-w-[80px]"
                            >
                                <div className="relative w-16 h-16 rounded-2xl overflow-hidden bg-white dark:bg-slate-800 shadow-md border border-slate-100 dark:border-slate-700 p-1">
                                    <img src={vendor.logo} alt={vendor.name} className="w-full h-full object-cover rounded-xl" />
                                    {vendor.isVerified && (
                                        <div className="absolute -top-1 -right-1 bg-white rounded-full">
                                            <ShieldCheck className="w-4 h-4 text-blue-500" />
                                        </div>
                                    )}
                                </div>
                                <span className="text-[10px] font-bold text-slate-700 dark:text-slate-300 truncate w-full text-center">{vendor.name}</span>
                            </motion.div>
                        ))}
                    </div>
                </div>

                {/* Products Section Header */}
                <div className="px-5 mb-4 flex items-center justify-between sticky top-0 bg-slate-50/90 dark:bg-slate-900/90 backdrop-blur-md py-2 z-20">
                    <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Just For You</h2>

                    {/* View Mode Toggles */}
                    <div className="flex items-center gap-1 bg-white dark:bg-slate-800 p-1 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
                        <button
                            onClick={() => setViewMode('grid')}
                            className={`p-1.5 rounded-lg transition-colors ${viewMode === 'grid' ? 'bg-slate-100 dark:bg-slate-700 text-indigo-600' : 'text-slate-400'}`}
                        >
                            <LayoutGrid className="w-4 h-4" />
                        </button>
                        <button
                            onClick={() => setViewMode('list')}
                            className={`p-1.5 rounded-lg transition-colors ${viewMode === 'list' ? 'bg-slate-100 dark:bg-slate-700 text-indigo-600' : 'text-slate-400'}`}
                        >
                            <LayoutList className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                {/* Products Display (Grid/List) */}
                {!loading && filteredProducts.length === 0 && (
                    <div className="flex flex-col items-center justify-center p-10 text-center opacity-70">
                        <ShoppingCart className="w-16 h-16 text-slate-300 mb-4" />
                        <p className="text-slate-500 font-medium">No products found.</p>
                    </div>
                )}

                <div className={`px-5 pb-8 ${viewMode === 'grid' ? 'grid grid-cols-2 gap-4' : 'flex flex-col gap-4'}`}>
                    <AnimatePresence>
                        {filteredProducts.map((product, i) => (
                            <motion.div
                                key={product.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                transition={{ duration: 0.4, delay: i % 8 * 0.05 }}
                                className={`bg-white dark:bg-slate-800 rounded-[1.2rem] overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.03)] dark:shadow-none border border-slate-100 dark:border-slate-700/60 group relative cursor-pointer ${viewMode === 'grid' ? 'flex flex-col' : 'flex flex-row items-center p-3 h-32'
                                    }`}
                            >
                                {/* Product Image */}
                                <div className={`relative ${viewMode === 'grid' ? 'w-full pt-[100%]' : 'w-24 h-24 shrink-0 rounded-xl overflow-hidden'}`}>
                                    {viewMode === 'grid' && (
                                        <img
                                            src={product.image}
                                            alt={product.name}
                                            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                        />
                                    )}
                                    {viewMode === 'list' && (
                                        <img
                                            src={product.image}
                                            alt={product.name}
                                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                        />
                                    )}

                                    {/* Overlays: Tags */}
                                    <div className="absolute top-2 left-2 flex flex-col gap-1">
                                        {product.discount && (
                                            <span className="bg-rose-500/90 backdrop-blur-sm text-white text-[9px] font-black px-1.5 py-0.5 rounded uppercase w-fit">
                                                -{product.discount}%
                                            </span>
                                        )}
                                        {product.isNew && (
                                            <span className="bg-indigo-500/90 backdrop-blur-sm text-white text-[9px] font-black px-1.5 py-0.5 rounded uppercase w-fit">
                                                NEW
                                            </span>
                                        )}
                                    </div>

                                    {/* Overlays: Actions */}
                                    <button className="absolute top-2 right-2 p-1.5 rounded-full bg-white/50 backdrop-blur-md text-slate-400 hover:text-rose-500 hover:bg-white transition-colors opacity-0 group-hover:opacity-100">
                                        <Heart className="w-3.5 h-3.5" />
                                    </button>
                                </div>

                                {/* Product Info */}
                                <div className={`flex flex-col ${viewMode === 'grid' ? 'p-3 flex-1' : 'pl-4 py-1 flex-1 h-full justify-between'}`}>
                                    <div>
                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">{product.vendor}</span>
                                        <h3 className={`font-bold text-slate-800 dark:text-slate-100 leading-tight ${viewMode === 'grid' ? 'text-sm mb-1 line-clamp-2' : 'text-base mb-1'}`}>
                                            {product.name}
                                        </h3>

                                        <div className="flex items-center gap-1 mb-2">
                                            <Star className="w-[10px] h-[10px] fill-amber-400 text-amber-400" />
                                            <span className="text-[10px] font-bold text-slate-700 dark:text-slate-300">{product.rating.toFixed(1)}</span>
                                            <span className="text-[9px] text-slate-400">({product.reviews})</span>
                                        </div>
                                    </div>

                                    <div className="flex items-end justify-between mt-auto">
                                        <div>
                                            {product.oldPrice && (
                                                <span className="text-[10px] text-slate-400 line-through block mb-0.5">৳{product.oldPrice}</span>
                                            )}
                                            <span className="text-base font-black text-slate-900 dark:text-white leading-none block">৳{product.price}</span>
                                        </div>
                                        <button className="w-8 h-8 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 flex items-center justify-center hover:scale-110 active:scale-95 transition-transform">
                                            <ShoppingCart className="w-[14px] h-[14px]" />
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>

                {/* Loading Indicator for Infinite Scroll */}
                {hasMore && (
                    <div className="flex justify-center py-6">
                        <div className="flex gap-1">
                            <div className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce" style={{ animationDelay: '0s' }} />
                            <div className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce" style={{ animationDelay: '0.2s' }} />
                            <div className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce" style={{ animationDelay: '0.4s' }} />
                        </div>
                    </div>
                )}

                {!hasMore && products.length > 0 && (
                    <div className="text-center py-6 text-sm font-medium text-slate-400">
                        You've reached the end! 🛍️
                    </div>
                )}
            </div>

            {/* Floating Cart Summary Action */}
            <motion.div
                initial={{ y: 100 }}
                animate={{ y: 0 }}
                className="absolute bottom-t z-40 inset-x-0 mx-auto w-[90%] max-w-[360px] pb-6"
            >
                <div className="bg-slate-900/90 dark:bg-white/90 backdrop-blur-xl rounded-[2rem] p-2 pr-4 flex items-center justify-between shadow-2xl border border-white/10">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-indigo-500 rounded-full flex items-center justify-center shadow-lg relative">
                            <ShoppingCart className="w-5 h-5 text-white" />
                            <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center border-2 border-slate-900">
                                3
                            </span>
                        </div>
                        <div>
                            <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">Total Price</p>
                            <p className="text-white dark:text-slate-900 font-black">৳3,250</p>
                        </div>
                    </div>
                    <button className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white px-5 py-2.5 rounded-2xl text-sm font-bold shadow-sm hover:scale-105 active:scale-95 transition-transform flex items-center gap-1">
                        Checkout <ChevronRight className="w-4 h-4" />
                    </button>
                </div>
            </motion.div>
        </div>
    );
};
