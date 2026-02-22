import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Bell, MapPin, ChevronRight, Star, LayoutDashboard, Moon, Sun } from 'lucide-react';
import { ServiceIcon } from './components/ServiceIcon';
import { WalletCard } from './components/WalletCard';
import { BottomNav } from './components/BottomNav';
import { PromoBanner } from './components/PromoBanner';
import { RideBookingForm } from './components/RideBookingForm';
import { FoodServiceView } from './components/FoodServiceView';
import { EcommerceServiceView } from './components/EcommerceServiceView';
import { ServiceType } from './types';
import { adminService } from './lib/adminService';
import { db } from './lib/firebase';
import { AppProvider, useAppContext } from './context/AppContext';

function AppContent() {
  const [activeTab, setActiveTab] = useState('home');
  const [selectedService, setSelectedService] = useState<ServiceType | null>(null);

  const { services, banners, items, vendors, orders, darkMode, toggleDarkMode } = useAppContext();

  // Map context data to UI props
  const promos = banners.map(b => ({
    id: b.id,
    title: b.title,
    description: 'Special offer just for you!', // Default description as it's not in Banner type
    tag: 'Promo', // Default tag
    image: b.imageUrl,
    color: b.isActive ? '#EE2737' : '#94a3b8'
  }));

  const flashSales = items.map(i => ({
    ...i,
    image: i.img || `https://picsum.photos/seed/${i.id}/200/200`, // Fallback image
    oldPrice: i.oldPrice || Math.round(i.price * 1.2) // Fallback old price
  }));

  const restaurants = vendors.filter(v => v.category === 'Food');

  const renderHome = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="pb-24"
    >
      {/* Header */}
      <header className="px-6 pt-6 pb-4 flex items-center justify-between sticky top-0 bg-slate-50/80 dark:bg-slate-900/80 backdrop-blur-md z-40 transition-colors">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-full bg-brand-primary flex items-center justify-center text-white font-bold text-xl">
            G
          </div>
          <div>
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Location</div>
            <div className="flex items-center gap-1 text-sm font-bold text-slate-900 dark:text-white">
              <MapPin className="w-3 h-3 text-brand-primary" />
              <span>Dhaka, Bangladesh</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button className="p-2 rounded-full bg-white dark:bg-slate-800 shadow-sm border border-slate-100 dark:border-slate-700 relative">
            <Bell className="w-5 h-5 text-slate-600 dark:text-slate-300" />
            <span className="absolute top-2 right-2 w-2 h-2 bg-brand-secondary rounded-full border-2 border-white dark:border-slate-800" />
          </button>
        </div>
      </header>

      {/* Search Bar */}
      <div className="px-6 mb-6">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder="What are you looking for?"
            className="w-full bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl py-4 pl-12 pr-4 text-sm dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-primary/20 transition-all shadow-sm"
          />
        </div>
      </div>

      {/* Wallet Section */}
      <div className="px-6 mb-8">
        <WalletCard />
        <div className="mt-3 flex items-center justify-between bg-white dark:bg-slate-800 rounded-2xl p-3 border border-slate-100 dark:border-slate-700 shadow-sm">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
              <Star className="w-4 h-4 text-amber-600 dark:text-amber-500 fill-amber-600 dark:fill-amber-500" />
            </div>
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">GoClub Points</div>
              <div className="text-xs font-bold text-slate-900 dark:text-white">1,250 XP • Silver Member</div>
            </div>
          </div>
          <button className="text-[10px] font-bold text-brand-primary bg-brand-primary/10 dark:bg-brand-primary/20 px-3 py-1.5 rounded-lg">
            Redeem
          </button>
        </div>
      </div>

      {/* Services Grid */}
      <div className="px-6 mb-8">
        <div className="service-grid">
          {services.filter(service => service.status === 'Active').map((service) => (
            <ServiceIcon
              key={service.id}
              id={service.id}
              name={service.name}
              iconName={service.icon}
              color={service.color}
              onClick={(id) => setSelectedService(id)}
            />
          ))}
        </div>
      </div>

      {/* Flash Sale Section */}
      <div className="px-6 mb-8">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Flash Sale</h2>
            <div className="bg-brand-secondary text-white text-[10px] font-bold px-2 py-0.5 rounded animate-pulse">
              00:45:12
            </div>
          </div>
          <button className="text-xs font-bold text-brand-primary">See All</button>
        </div>
        <div className="flex gap-4 overflow-x-auto pb-2 no-scrollbar">
          {flashSales.map((item) => (
            <motion.div
              key={item.id}
              whileHover={{ y: -4 }}
              className="min-w-[140px] bg-white dark:bg-slate-800 rounded-2xl p-3 border border-slate-100 dark:border-slate-700 shadow-sm"
            >
              <div className="relative mb-2">
                <img src={item.image} alt={item.name} className="w-full h-24 object-cover rounded-xl" referrerPolicy="no-referrer" />
                <div className="absolute top-1 left-1 bg-brand-secondary text-white text-[8px] font-bold px-1.5 py-0.5 rounded">
                  50% OFF
                </div>
              </div>
              <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">{item.name}</h3>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-sm font-bold text-brand-secondary">৳{item.price}</span>
                <span className="text-[10px] text-slate-400 line-through">৳{item.oldPrice}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Sponsored Ad Banner */}
      <div className="px-6 mb-8">
        <div className="bg-indigo-600 rounded-3xl p-6 text-white relative overflow-hidden group cursor-pointer">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl group-hover:scale-150 transition-transform duration-700" />
          <div className="relative z-10">
            <span className="text-[8px] font-bold uppercase tracking-widest bg-white/20 px-2 py-0.5 rounded-full mb-2 inline-block">
              Sponsored
            </span>
            <h3 className="text-xl font-bold mb-1">Upgrade to GoPrime</h3>
            <p className="text-xs text-indigo-100 mb-4">Unlimited free delivery and exclusive perks for only ৳199/month.</p>
            <button className="bg-white text-indigo-600 px-4 py-2 rounded-xl text-xs font-bold hover:bg-indigo-50 transition-colors">
              Try 1 Month Free
            </button>
          </div>
          <div className="absolute bottom-[-20px] right-[-10px] opacity-20 group-hover:rotate-12 transition-transform">
            <Star className="w-32 h-32 fill-white" />
          </div>
        </div>
      </div>

      {/* Promos Section */}
      <div className="px-6 mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Special Offers</h2>
          <button className="text-xs font-bold text-brand-primary flex items-center gap-1">
            See All <ChevronRight className="w-3 h-3" />
          </button>
        </div>
        <div className="flex flex-col gap-4">
          {promos.map((promo) => (
            <PromoBanner key={promo.id} {...promo} />
          ))}
        </div>
      </div>

      {/* Nearby Restaurants (Mock) */}
      <div className="px-6 mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Nearby Restaurants</h2>
          <button className="text-xs font-bold text-brand-primary flex items-center gap-1">
            See All <ChevronRight className="w-3 h-3" />
          </button>
        </div>
        <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
          {restaurants.map((restaurant, i) => (
            <div key={restaurant.id || i} className="min-w-[240px] bg-white dark:bg-slate-800 rounded-2xl overflow-hidden shadow-sm border border-slate-100 dark:border-slate-700">
              <img
                src={restaurant.image}
                alt={restaurant.name}
                className="w-full h-32 object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="p-3">
                <h3 className="font-bold text-slate-900 dark:text-white">{restaurant.name}</h3>
                <div className="flex items-center gap-2 mt-1">
                  <div className="flex items-center gap-0.5 text-xs font-bold text-amber-500">
                    <Star className="w-3 h-3 fill-amber-500" />
                    <span>{restaurant.rating}</span>
                  </div>
                  <span className="text-slate-300">•</span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">{restaurant.distance}</span>
                  <span className="text-slate-300">•</span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">{restaurant.time}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );

  const renderServiceView = () => {
    const activeServiceObj = services.find(s => s.id === selectedService);

    return (
      <motion.div
        initial={{ opacity: 0, x: 100 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -100 }}
        className="fixed inset-0 bg-white dark:bg-slate-900 z-50 flex flex-col transition-colors duration-300"
      >
        <header className="px-6 py-4 flex items-center gap-4 border-b border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 z-10 transition-colors duration-300">
          <button
            onClick={() => setSelectedService(null)}
            className="p-2 rounded-full hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 transition-colors"
          >
            <ChevronRight className="w-6 h-6 rotate-180" />
          </button>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">
            {activeServiceObj?.name}
          </h1>
        </header>

        <div className="flex-1 overflow-y-auto bg-slate-50 dark:bg-slate-900 transition-colors duration-300">
          {activeServiceObj?.type === 'Taxi' || selectedService === 'ride' ? (
            <RideBookingForm />
          ) : activeServiceObj?.type === 'Food' || selectedService === 'food' ? (
            <FoodServiceView />
          ) : activeServiceObj?.type === 'eCommerce' || selectedService === 'ecommerce' ? (
            <EcommerceServiceView />
          ) : (
            <div className="p-6 flex flex-col items-center justify-center text-center h-full">
              <div
                className="w-24 h-24 rounded-3xl flex items-center justify-center mb-6 animate-float"
                style={{ backgroundColor: activeServiceObj?.color || '#EE2737' }}
              >
                {/* Dynamic icon based on service */}
                <Star className="w-12 h-12 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Coming Soon!</h2>
              <p className="text-slate-500 dark:text-slate-400 max-w-xs">
                We're working hard to bring the {activeServiceObj?.name} experience to your area. Stay tuned!
              </p>

              <button
                onClick={() => setSelectedService(null)}
                className="mt-8 px-8 py-3 bg-brand-primary text-white font-bold rounded-2xl shadow-lg shadow-brand-primary/20 hover:scale-105 transition-transform"
              >
                Back to Home
              </button>
            </div>
          )}
        </div>
      </motion.div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 max-w-md mx-auto relative shadow-2xl overflow-x-hidden transition-colors duration-300">
      <AnimatePresence mode="wait">
        {selectedService ? renderServiceView() : (
          <>
            {activeTab === 'home' && renderHome()}
            {activeTab === 'orders' && (
              <motion.div
                key="orders"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="p-6 pt-12"
              >
                <h1 className="text-2xl font-bold mb-6 text-slate-900 dark:text-white">Your Orders</h1>

                <div className="space-y-4">
                  {[
                    { id: 'ORD001', name: 'Burger King', items: '2x Whopper Meal', price: 450, date: 'Yesterday', status: 'Delivered', image: 'https://picsum.photos/seed/burger/100/100' },
                    { id: 'ORD002', name: 'Pizza Hut', items: '1x Large Pepperoni', price: 850, date: '2 days ago', status: 'Delivered', image: 'https://picsum.photos/seed/pizza/100/100' },
                    { id: 'ORD003', name: 'KFC', items: '8pc Bucket', price: 950, date: 'Last Week', status: 'Delivered', image: 'https://picsum.photos/seed/kfc/100/100' }
                  ].map((order) => (
                    <div key={order.id} className="bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
                      <div className="flex gap-4">
                        <img src={order.image} alt={order.name} className="w-16 h-16 rounded-xl object-cover" referrerPolicy="no-referrer" />
                        <div className="flex-1">
                          <div className="flex justify-between items-start">
                            <h3 className="font-bold text-slate-900 dark:text-white">{order.name}</h3>
                            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-900/30 px-2 py-0.5 rounded-full">{order.status}</span>
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{order.items}</p>
                          <div className="flex justify-between items-center mt-3">
                            <span className="text-sm font-bold text-slate-900 dark:text-white">৳{order.price}</span>
                            <button className="text-xs font-bold text-brand-primary bg-brand-primary/10 dark:bg-brand-primary/20 px-3 py-1.5 rounded-lg hover:bg-brand-primary/20 transition-colors">
                              Order Again
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
            {activeTab === 'chat' && (
              <motion.div
                key="chat"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="p-6 pt-12 text-center"
              >
                <h1 className="text-2xl font-bold mb-4 text-slate-900 dark:text-white">Messages</h1>
                <p className="text-slate-500 dark:text-slate-400">Your conversations will appear here.</p>
              </motion.div>
            )}
            {activeTab === 'account' && (
              <motion.div
                key="account"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="p-6 pt-12"
              >
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-16 h-16 rounded-full bg-slate-200 overflow-hidden">
                    <img src="https://picsum.photos/seed/user/200" alt="User" referrerPolicy="no-referrer" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">John Doe</h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400">+880 1234-567890</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <button
                    onClick={toggleDarkMode}
                    className="w-full flex items-center justify-between p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white ${darkMode ? 'bg-indigo-500' : 'bg-amber-400'}`}>
                        {darkMode ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                      </div>
                      <span className="font-medium text-slate-700 dark:text-slate-200">Dark Mode</span>
                    </div>
                    <div className={`w-12 h-6 rounded-full p-1 transition-colors ${darkMode ? 'bg-brand-primary' : 'bg-slate-200'}`}>
                      <div className={`w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${darkMode ? 'translate-x-6' : 'translate-x-0'}`} />
                    </div>
                  </button>

                  {['My Profile', 'Payment Methods', 'Addresses', 'Settings', 'Help Center'].map((item) => (
                    <button key={item} className="w-full flex items-center justify-between p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm">
                      <span className="font-medium text-slate-700 dark:text-slate-200">{item}</span>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </>
        )}
      </AnimatePresence>

      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
