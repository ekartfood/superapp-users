import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Search, Filter, Star, Clock, MapPin, ChevronRight, Heart, ShoppingBag } from 'lucide-react';
import { RestaurantModal } from './RestaurantModal';
import { useAppContext } from '../context/AppContext';
import { adminService } from '../lib/adminService';
import { db } from '../lib/firebase';

interface Restaurant {
  id: string;
  name: string;
  image: string;
  rating: number;
  reviews: string;
  distance: string;
  time: string;
  category: string;
  deliveryFee: number;
  isPromo?: boolean;
}

export const FoodServiceView: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);

  const { categories: contextCategories } = useAppContext();
  const isFirebaseConfigured = !!db;

  useEffect(() => {
    const fetchRestaurants = async () => {
      let fetchedVendors = [];
      let useLocalApi = !isFirebaseConfigured;

      try {
        if (!useLocalApi) {
          try {
            // Add a timeout to Firebase requests to fail fast if backend is unreachable
            const timeoutPromise = new Promise((_, reject) =>
              setTimeout(() => reject(new Error("Firebase request timed out")), 2000)
            );

            fetchedVendors = await Promise.race([adminService.getVendors(), timeoutPromise]) as any;
          } catch (e) {
            console.warn("Firebase unreachable, using local API fallback");
            useLocalApi = true;
          }
        }

        if (useLocalApi) {
          const res = await fetch('/api/admin/vendors');
          fetchedVendors = await res.json();
        }

        // Filter for Food category and map to UI structure
        const mappedRestaurants = fetchedVendors
          .filter((v: any) => v.category === 'Food' || !v.category) // Default to Food if no category
          .map((v: any, index: number) => ({
            id: v.id,
            name: v.name,
            image: `https://picsum.photos/seed/rest${index}/600/400`,
            rating: 4.0 + (index % 10) / 10, // Mock rating 4.0 - 4.9
            reviews: `${100 * (index + 1)}+`,
            distance: `${(index + 1) * 0.5} km`,
            time: `${20 + index * 5}-${30 + index * 5} min`,
            category: v.category || 'Fast Food',
            deliveryFee: 30 + (index * 5),
            isPromo: index % 3 === 0
          }));

        if (mappedRestaurants.length === 0) {
          // Fallback mock data if no vendors found
          setRestaurants([
            {
              id: '1',
              name: 'Burger King - Gulshan',
              image: 'https://picsum.photos/seed/burger/600/400',
              rating: 4.8,
              reviews: '1.2k+',
              distance: '1.2 km',
              time: '20-25 min',
              category: 'Burgers, Fast Food',
              deliveryFee: 40,
              isPromo: true
            },
            {
              id: '2',
              name: 'Pizza Hut - Banani',
              image: 'https://picsum.photos/seed/pizza/600/400',
              rating: 4.5,
              reviews: '800+',
              distance: '2.4 km',
              time: '30-40 min',
              category: 'Pizza, Italian',
              deliveryFee: 55
            },
            {
              id: '3',
              name: 'KFC - Dhanmondi',
              image: 'https://picsum.photos/seed/kfc/600/400',
              rating: 4.7,
              reviews: '2k+',
              distance: '3.1 km',
              time: '15-20 min',
              category: 'Fried Chicken, Fast Food',
              deliveryFee: 30,
              isPromo: true
            }
          ]);
        } else {
          setRestaurants(mappedRestaurants);
        }
      } catch (error) {
        console.error("Error fetching restaurants:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchRestaurants();
  }, [isFirebaseConfigured]);

  // Map context categories to UI format with default icons
  const categories = [
    { id: 'all', name: 'All', icon: '🍱' },
    ...contextCategories.map(cat => ({
      id: cat.id,
      name: cat.name,
      icon: getCategoryIcon(cat.name)
    }))
  ];

  function getCategoryIcon(name: string): string {
    const lowerName = name.toLowerCase();
    if (lowerName.includes('fast')) return '🍔';
    if (lowerName.includes('pizza')) return '🍕';
    if (lowerName.includes('health')) return '🥗';
    if (lowerName.includes('drink')) return '🥤';
    if (lowerName.includes('dessert') || lowerName.includes('cake')) return '🍰';
    if (lowerName.includes('asian') || lowerName.includes('sushi')) return '🍣';
    if (lowerName.includes('grocery')) return '🥦';
    if (lowerName.includes('pharmacy')) return '💊';
    return '🍽️';
  }

  const filteredRestaurants = restaurants.filter(res => {
    const matchesSearch = res.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      res.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' ||
      res.category.toLowerCase().includes(selectedCategory.toLowerCase());
    return matchesSearch && matchesCategory;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full bg-slate-50 dark:bg-slate-900 transition-colors duration-300">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-primary"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-900 transition-colors duration-500 relative">
      {/* Decorative background elements */}
      <div className="absolute top-0 left-0 w-full h-64 bg-gradient-to-b from-brand-secondary/5 to-transparent pointer-events-none" />
      <div className="absolute top-[-50px] right-[-50px] w-48 h-48 bg-brand-secondary/10 rounded-full blur-[60px] pointer-events-none" />

      {/* Search & Filter Header (Glassmorphism) */}
      <div className="px-6 py-4 sticky top-0 z-30 bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl border-b border-white/20 dark:border-slate-800/50 shadow-[0_4px_30px_rgba(0,0,0,0.03)] transition-all duration-300">
        <div className="flex items-center gap-3">
          <div className="relative flex-1 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-brand-secondary transition-colors" />
            <input
              type="text"
              placeholder="What are you craving?"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-700 rounded-2xl py-3 pl-11 pr-4 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-brand-secondary/50 focus:bg-brand-secondary/5 transition-all outline-none shadow-sm placeholder-slate-400"
            />
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="p-3.5 rounded-2xl bg-white dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-brand-secondary/50 hover:text-brand-secondary transition-all shadow-sm"
          >
            <Filter className="w-5 h-5" />
          </motion.button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pb-24">
        {/* Quick Categories */}
        <div className="pt-6 pb-2">
          <div className="flex gap-4 overflow-x-auto no-scrollbar px-6 pb-4">
            {categories.map((cat, index) => {
              const isSelected = selectedCategory === cat.name;
              return (
                <motion.button
                  key={cat.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05, type: 'spring', stiffness: 200 }}
                  whileHover={{ y: -5 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setSelectedCategory(cat.name)}
                  className="flex flex-col items-center gap-3 min-w-[76px] group"
                >
                  <div className={`w-16 h-16 rounded-[1.25rem] flex items-center justify-center text-2xl transition-all duration-300 relative ${isSelected
                      ? 'bg-gradient-to-br from-[#FF416C] to-[#FF4B2B] text-white shadow-[0_8px_16px_rgba(255,75,43,0.3)] shadow-brand-secondary/30 scale-105 border-0'
                      : 'bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 shadow-sm text-slate-600 dark:text-slate-300 group-hover:border-brand-secondary/30 group-hover:shadow-md'
                    }`}>
                    {isSelected && (
                      <motion.div layoutId="category-glow" className="absolute inset-0 rounded-[1.25rem] bg-white opacity-20 blur-md" />
                    )}
                    <span className="relative z-10">{cat.icon}</span>
                  </div>
                  <span className={`text-[11px] font-extrabold uppercase tracking-wider transition-colors duration-300 ${isSelected ? 'text-brand-secondary' : 'text-slate-500 dark:text-slate-400 group-hover:text-slate-800 dark:group-hover:text-slate-200'
                    }`}>
                    {cat.name}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Featured Dishes (Modern Glassmorphism Cards) */}
        <div className="mb-8 pl-6">
          <div className="flex items-center justify-between mb-4 pr-6">
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">Today's <span className="text-brand-secondary">Specials</span></h2>
          </div>
          <div className="flex gap-5 overflow-x-auto no-scrollbar pb-4 pr-6">
            {[
              { name: 'Spicy Ramen', price: 320, img: 'https://picsum.photos/seed/ramen/300/300', tag: 'Hot' },
              { name: 'Cheese Pasta', price: 280, img: 'https://picsum.photos/seed/pasta/300/300', tag: 'Popular' },
              { name: 'Grill Chicken', price: 450, img: 'https://picsum.photos/seed/grill/300/300', tag: 'New' },
            ].map((dish, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, type: 'spring' }}
                whileHover={{ y: -8, scale: 1.02 }}
                className="min-w-[180px] bg-white dark:bg-slate-800 rounded-3xl p-3 shadow-[0_8px_24px_rgba(0,0,0,0.04)] dark:shadow-[0_8px_24px_rgba(0,0,0,0.2)] border border-slate-100/80 dark:border-slate-700 relative group overflow-hidden"
              >
                <div className="absolute top-5 left-5 bg-white/80 backdrop-blur-md px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider text-brand-secondary z-10 shadow-sm border border-white/50">
                  {dish.tag}
                </div>
                <div className="relative overflow-hidden rounded-[1.25rem] mb-3">
                  <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors z-0" />
                  <motion.img
                    whileHover={{ scale: 1.1 }}
                    transition={{ duration: 0.4 }}
                    src={dish.img} alt={dish.name}
                    className="w-full h-36 object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-1 px-1">{dish.name}</h4>
                <div className="flex items-center justify-between px-1 mb-1">
                  <span className="text-sm font-black text-slate-900 dark:text-white">৳{dish.price}</span>
                  <button className="w-8 h-8 rounded-full bg-brand-secondary/10 dark:bg-brand-secondary/20 flex items-center justify-center text-brand-secondary hover:bg-brand-secondary hover:text-white transition-all shadow-sm">
                    <span className="text-lg leading-none font-medium mb-0.5">+</span>
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Advanced Promo Banner */}
        <div className="px-6 mb-10">
          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="relative h-44 rounded-[2rem] overflow-hidden shadow-[0_12px_30px_rgba(238,39,55,0.2)] group cursor-pointer"
          >
            <img
              src="https://picsum.photos/seed/foodpromo1/800/400"
              alt="Promo"
              className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
              referrerPolicy="no-referrer"
            />
            {/* Dark gradient overlay for text readability */}
            <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-transparent flex flex-col justify-center p-8 text-white">
              <motion.span
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                className="bg-brand-secondary backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.2em] w-fit mb-3 shadow-[0_4px_10px_rgba(238,39,55,0.4)]"
              >
                Mega Deal
              </motion.span>
              <h3 className="text-3xl font-extrabold leading-tight mb-2 tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white to-white/70">
                Half Price <br />Weekends!
              </h3>
              <p className="text-xs font-medium text-white/80 max-w-[180px]">Don't miss out on these exclusive deals today.</p>
            </div>
          </motion.div>
        </div>

        {/* Popular Restaurants (Redesigned Cards) */}
        <div className="px-6 mb-8">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">Popular Near You</h2>
            <button className="text-xs font-extrabold text-[#FF416C] flex items-center gap-1 bg-[#FF416C]/10 px-3 py-1.5 rounded-full hover:bg-[#FF416C]/20 transition-colors">
              See All <ChevronRight className="w-3 h-3" />
            </button>
          </div>

          <div className="space-y-6">
            {filteredRestaurants.length > 0 ? (
              filteredRestaurants.map((res, index) => (
                <motion.div
                  key={res.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  whileHover={{ y: -6 }}
                  onClick={() => {
                    setSelectedRestaurant(res);
                    setIsModalOpen(true);
                  }}
                  className="bg-white dark:bg-slate-800 rounded-[2rem] overflow-hidden shadow-[0_8px_30px_rgba(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.2)] border border-slate-100 dark:border-slate-700/50 group cursor-pointer transition-all duration-300"
                >
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={res.image}
                      alt={res.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60" />

                    {/* Glassmorphic Top Bar */}
                    <div className="absolute top-4 inset-x-4 flex justify-between items-start">
                      {res.isPromo ? (
                        <div className="bg-[#FF416C]/90 backdrop-blur-md text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg border border-white/20">
                          Promo
                        </div>
                      ) : <div />}
                      <button className="p-2.5 rounded-full bg-white/20 backdrop-blur-md text-white hover:bg-white hover:text-[#FF416C] transition-colors border border-white/30 shadow-sm">
                        <Heart className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Overlay Info */}
                    <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
                      <div className="flex items-center gap-1.5 bg-white/20 backdrop-blur-md px-2.5 py-1.5 rounded-xl border border-white/30 text-white">
                        <Clock className="w-3.5 h-3.5" />
                        <span className="text-xs font-bold">{res.time}</span>
                      </div>
                      <div className="flex items-center gap-1.5 bg-white dark:bg-slate-800 shadow-xl px-2.5 py-1.5 rounded-xl">
                        <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                        <span className="text-xs font-black text-slate-800 dark:text-white">{res.rating}</span>
                        <span className="text-[10px] font-medium text-slate-400">({res.reviews})</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-5">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="font-extrabold text-slate-900 dark:text-white text-xl group-hover:text-[#FF416C] transition-colors">{res.name}</h3>
                        <p className="text-[13px] font-medium text-slate-500 dark:text-slate-400 mt-1">{res.category}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-5 pt-4 mt-2 border-t border-slate-100 dark:border-slate-700/50">
                      <div className="flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300">
                        <div className="w-6 h-6 rounded-full bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center">
                          <MapPin className="w-3 h-3 text-indigo-500" />
                        </div>
                        {res.distance}
                      </div>
                      <div className="flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 ml-auto">
                        <div className="w-6 h-6 rounded-full bg-emerald-50 dark:bg-emerald-900/30 flex items-center justify-center">
                          <span className="text-[10px] font-bold text-emerald-600">৳</span>
                        </div>
                        {res.deliveryFee} Delivery
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="text-center py-16 bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700">
                <div className="w-24 h-24 bg-slate-50 dark:bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-5">
                  <Search className="w-10 h-10 text-slate-300 dark:text-slate-500" />
                </div>
                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white mb-2">No results found</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 max-w-[200px] mx-auto">Try adjusting your search or category filter to find what you're looking for.</p>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('All');
                  }}
                  className="mt-6 px-6 py-2 bg-brand-secondary/10 text-brand-secondary font-bold text-sm rounded-full hover:bg-brand-secondary hover:text-white transition-colors"
                >
                  Clear all filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Floating Cart Button (Glowing UI) */}
      <motion.button
        key="floating-cart"
        initial={{ scale: 0, y: 50 }}
        animate={{ scale: 1, y: 0 }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="fixed bottom-24 right-6 w-[3.5rem] h-[3.5rem] rounded-full bg-gradient-to-r from-brand-secondary to-[#FF416C] text-white shadow-[0_10px_25px_rgba(238,39,55,0.4)] flex items-center justify-center z-40"
      >
        <div className="relative">
          <ShoppingBag className="w-6 h-6 drop-shadow-md" />
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', delay: 0.5 }}
            className="absolute -top-2.5 -right-2.5 bg-white text-brand-secondary text-[11px] font-black w-[1.4rem] h-[1.4rem] rounded-full flex items-center justify-center shadow-md"
          >
            2
          </motion.span>
        </div>
      </motion.button>

      {/* Restaurant Detail Modal */}
      <RestaurantModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        restaurant={selectedRestaurant}
      />
    </div>
  );
};
