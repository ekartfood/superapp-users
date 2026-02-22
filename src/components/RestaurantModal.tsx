import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Star, Clock, MapPin, ShoppingBag, Plus, Minus, MessageSquare } from 'lucide-react';

interface MenuItem {
  id: string;
  name: string;
  price: number;
  description: string;
  image: string;
}

interface CartItem extends MenuItem {
  quantity: number;
}

interface Review {
  id: string;
  user: string;
  rating: number;
  comment: string;
  date: string;
}

interface RestaurantModalProps {
  isOpen: boolean;
  onClose: () => void;
  restaurant: {
    id: string;
    name: string;
    image: string;
    rating: number;
    reviews: string;
    distance: string;
    time: string;
    category: string;
    deliveryFee: number;
  } | null;
}

export const RestaurantModal: React.FC<RestaurantModalProps> = ({ isOpen, onClose, restaurant }) => {
  const [cart, setCart] = useState<Record<string, CartItem>>({});

  if (!restaurant) return null;

  const menu: MenuItem[] = [
    { id: 'm1', name: 'Signature Burger', price: 450, description: 'Double patty with secret sauce and melted cheese.', image: 'https://picsum.photos/seed/m1/200/200' },
    { id: 'm2', name: 'Crispy Fries', price: 120, description: 'Golden brown and perfectly salted.', image: 'https://picsum.photos/seed/m2/200/200' },
    { id: 'm3', name: 'Chocolate Shake', price: 180, description: 'Rich and creamy chocolate goodness.', image: 'https://picsum.photos/seed/m3/200/200' },
    { id: 'm4', name: 'Garden Salad', price: 250, description: 'Fresh greens with balsamic vinaigrette.', image: 'https://picsum.photos/seed/m4/200/200' },
  ];

  const reviews: Review[] = [
    { id: 'r1', user: 'Sarah K.', rating: 5, comment: 'Best burger in town! Fast delivery too.', date: '2 days ago' },
    { id: 'r2', user: 'Ahmed R.', rating: 4, comment: 'Good food, but the fries were a bit cold.', date: '1 week ago' },
  ];

  const addToCart = (item: MenuItem) => {
    setCart(prev => ({
      ...prev,
      [item.id]: {
        ...item,
        quantity: (prev[item.id]?.quantity || 0) + 1
      }
    }));
  };

  const removeFromCart = (itemId: string) => {
    setCart(prev => {
      const newCart = { ...prev };
      const item = newCart[itemId];
      if (item) {
        if (item.quantity > 1) {
          newCart[itemId] = { ...item, quantity: item.quantity - 1 };
        } else {
          delete newCart[itemId];
        }
      }
      return newCart;
    });
  };

  const cartTotal = (Object.values(cart) as CartItem[]).reduce((sum: number, item: CartItem) => sum + (item.price * item.quantity), 0);
  const cartCount = (Object.values(cart) as CartItem[]).reduce((sum: number, item: CartItem) => sum + item.quantity, 0);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />

          {/* Modal Content */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="relative w-full max-w-lg bg-white rounded-t-[32px] sm:rounded-[32px] overflow-hidden flex flex-col max-h-[90vh]"
          >
            {/* Header Image */}
            <div className="relative h-48 flex-shrink-0">
              <img src={restaurant.image} alt={restaurant.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              <button
                onClick={onClose}
                className="absolute top-4 right-4 p-2 rounded-full bg-white/20 backdrop-blur-md text-white hover:bg-white/40 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
              <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/80 to-transparent text-white">
                <h2 className="text-2xl font-bold">{restaurant.name}</h2>
                <p className="text-sm text-white/80">{restaurant.category}</p>
              </div>
            </div>

            {/* Info Bar */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
              <div className="flex flex-col items-center">
                <div className="flex items-center gap-1 text-amber-500 font-bold">
                  <Star className="w-4 h-4 fill-amber-500" />
                  <span>{restaurant.rating}</span>
                </div>
                <span className="text-[10px] text-slate-400 uppercase font-bold">{restaurant.reviews} reviews</span>
              </div>
              <div className="w-px h-8 bg-slate-200" />
              <div className="flex flex-col items-center">
                <div className="flex items-center gap-1 text-slate-900 font-bold">
                  <Clock className="w-4 h-4 text-slate-400" />
                  <span>{restaurant.time}</span>
                </div>
                <span className="text-[10px] text-slate-400 uppercase font-bold">Delivery Time</span>
              </div>
              <div className="w-px h-8 bg-slate-200" />
              <div className="flex flex-col items-center">
                <div className="flex items-center gap-1 text-slate-900 font-bold">
                  <ShoppingBag className="w-4 h-4 text-slate-400" />
                  <span>৳{restaurant.deliveryFee}</span>
                </div>
                <span className="text-[10px] text-slate-400 uppercase font-bold">Fee</span>
              </div>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-8 no-scrollbar">
              {/* Operating Hours */}
              <section>
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-brand-primary" />
                  Operating Hours
                </h3>
                <div className="bg-slate-50 rounded-2xl p-4 text-sm text-slate-600">
                  <div className="flex justify-between mb-1">
                    <span>Monday - Friday</span>
                    <span className="font-bold text-slate-900">09:00 AM - 10:00 PM</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Saturday - Sunday</span>
                    <span className="font-bold text-slate-900">10:00 AM - 11:00 PM</span>
                  </div>
                </div>
              </section>

              {/* Menu */}
              <section>
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4 text-brand-secondary" />
                  Full Menu
                </h3>
                <div className="space-y-4">
                  {menu.map((item) => {
                    const quantity = cart[item.id]?.quantity || 0;
                    return (
                      <div key={item.id} className="flex gap-4 p-3 rounded-2xl border border-slate-100 hover:border-brand-secondary/20 transition-colors group">
                        <img src={item.image} alt={item.name} className="w-20 h-20 rounded-xl object-cover" referrerPolicy="no-referrer" />
                        <div className="flex-1">
                          <div className="flex justify-between items-start">
                            <h4 className="font-bold text-slate-900 group-hover:text-brand-secondary transition-colors">{item.name}</h4>
                            <span className="font-bold text-brand-secondary">৳{item.price}</span>
                          </div>
                          <p className="text-xs text-slate-500 line-clamp-2 mt-1">{item.description}</p>
                          
                          <div className="mt-2">
                            {quantity > 0 ? (
                              <div className="flex items-center gap-3">
                                <button 
                                  onClick={() => removeFromCart(item.id)}
                                  className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-slate-200 transition-colors"
                                >
                                  <Minus className="w-4 h-4" />
                                </button>
                                <span className="text-sm font-bold text-slate-900">{quantity}</span>
                                <button 
                                  onClick={() => addToCart(item)}
                                  className="w-8 h-8 rounded-lg bg-brand-primary text-white flex items-center justify-center hover:bg-brand-primary/90 transition-colors"
                                >
                                  <Plus className="w-4 h-4" />
                                </button>
                              </div>
                            ) : (
                              <button 
                                onClick={() => addToCart(item)}
                                className="flex items-center gap-1 text-[10px] font-bold text-brand-primary bg-brand-primary/10 px-3 py-1.5 rounded-lg hover:bg-brand-primary/20 transition-colors"
                              >
                                <Plus className="w-3 h-3" /> Add to Cart
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Reviews */}
              <section>
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-brand-accent" />
                  Customer Reviews
                </h3>
                <div className="space-y-4">
                  {reviews.map((review) => (
                    <div key={review.id} className="bg-slate-50 rounded-2xl p-4">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-bold text-slate-900">{review.user}</span>
                        <span className="text-[10px] text-slate-400">{review.date}</span>
                      </div>
                      <div className="flex items-center gap-0.5 mb-2">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className={`w-3 h-3 ${i < review.rating ? 'fill-amber-500 text-amber-500' : 'text-slate-300'}`} />
                        ))}
                      </div>
                      <p className="text-xs text-slate-600 italic">"{review.comment}"</p>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* Footer Action */}
            <AnimatePresence>
              {cartCount > 0 && (
                <motion.div 
                  initial={{ y: 100 }}
                  animate={{ y: 0 }}
                  exit={{ y: 100 }}
                  className="p-6 border-t border-slate-100 bg-white shadow-[0_-10px_20px_rgba(0,0,0,0.05)]"
                >
                  <button className="w-full py-4 bg-brand-secondary text-white font-bold rounded-2xl shadow-lg shadow-brand-secondary/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-between px-6">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">
                        <ShoppingBag className="w-4 h-4" />
                      </div>
                      <div className="text-left">
                        <div className="text-[10px] uppercase font-bold text-white/70">{cartCount} Items</div>
                        <div className="text-sm">View Cart</div>
                      </div>
                    </div>
                    <div className="text-lg font-bold">৳{cartTotal}</div>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
