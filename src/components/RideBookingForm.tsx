import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { MapPin, Navigation, Bike, Car, Star, Clock, CreditCard } from 'lucide-react';
import MapComponent from './MapComponent';

interface RideOption {
  id: string;
  name: string;
  icon: React.ElementType;
  price: number;
  eta: string;
  description: string;
}

export const RideBookingForm: React.FC = () => {
  const [pickup, setPickup] = useState('Fetching location...');
  const [destination, setDestination] = useState('');
  const [selectedOption, setSelectedOption] = useState('bike');
  const [isBooking, setIsBooking] = useState(false);
  const [userLocation, setUserLocation] = useState<[number, number]>([23.7937, 90.4066]); // Default fallback

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setUserLocation([latitude, longitude]);
          setPickup('My Current Location');
        },
        (error) => {
          console.error("Error fetching location:", error);
          setPickup('Location access denied');
        }
      );
    } else {
      setPickup('Geolocation not supported');
    }
  }, []);

  const handleRecenter = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        const { latitude, longitude } = position.coords;
        setUserLocation([latitude, longitude]);
      });
    }
  };

  const rideOptions: RideOption[] = [
    { id: 'bike', name: 'GoRide', icon: Bike, price: 120, eta: '3 mins', description: 'Fastest way to beat traffic' },
    { id: 'car', name: 'GoCar', icon: Car, price: 350, eta: '8 mins', description: 'Comfortable 4-seater' },
    { id: 'luxe', name: 'GoCar Luxe', icon: Star, price: 600, eta: '12 mins', description: 'Premium luxury ride' },
  ];

  const handleBook = () => {
    if (!destination) return;
    setIsBooking(true);
    setTimeout(() => {
      setIsBooking(false);
      alert('Ride Booked Successfully! Your driver is on the way.');
    }, 2000);
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 transition-colors duration-300">
      {/* Map Component */}
      <div className="relative h-64 bg-slate-200 dark:bg-slate-800 overflow-hidden z-0">
        <MapComponent 
          center={userLocation} 
          zoom={15}
          markers={[
            { position: userLocation, popup: 'You are here' }
          ]}
        />
        
        {/* Overlay controls */}
        <div className="absolute top-4 right-4 z-[1000]">
          <button 
            onClick={handleRecenter}
            className="bg-white dark:bg-slate-800 p-2 rounded-full shadow-md hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
          >
            <Navigation className="w-5 h-5 text-brand-primary" />
          </button>
        </div>
      </div>

      <div className="p-6 -mt-6 bg-white dark:bg-slate-800 rounded-t-3xl shadow-xl relative z-10 flex-1 flex flex-col transition-colors duration-300">
        <div className="w-12 h-1 bg-slate-200 dark:bg-slate-700 rounded-full mx-auto mb-6" />
        
        {/* Location Inputs */}
        <div className="space-y-4 mb-8">
          <div className="relative">
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-8 flex justify-center">
              <div className="w-2 h-2 rounded-full border-2 border-brand-primary" />
            </div>
            <input 
              type="text" 
              value={pickup}
              onChange={(e) => setPickup(e.target.value)}
              placeholder="Pickup Location"
              className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-100 dark:border-slate-600 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-primary/20 placeholder-slate-400"
            />
            <div className="absolute left-4 top-10 w-0.5 h-6 bg-slate-100 dark:bg-slate-700" />
          </div>

          <div className="relative">
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-8 flex justify-center">
              <MapPin className="w-4 h-4 text-brand-secondary" />
            </div>
            <input 
              type="text" 
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder="Where to?"
              className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-100 dark:border-slate-600 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-primary/20 placeholder-slate-400"
              autoFocus
            />
          </div>
        </div>

        {/* Ride Options */}
        <div className="mb-8">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">Select Ride</h3>
          <div className="space-y-3">
            {rideOptions.map((option) => {
              const Icon = option.icon;
              const isSelected = selectedOption === option.id;
              
              return (
                <button
                  key={option.id}
                  onClick={() => setSelectedOption(option.id)}
                  className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all ${
                    isSelected 
                      ? 'border-brand-primary bg-brand-primary/5 dark:bg-brand-primary/10 shadow-sm' 
                      : 'border-slate-100 dark:border-slate-700 hover:border-slate-200 dark:hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                      isSelected ? 'bg-brand-primary text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                    }`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <div className="text-left">
                      <div className="font-bold text-slate-900 dark:text-white">{option.name}</div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {option.eta} • {option.description}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-slate-900 dark:text-white">৳{option.price}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Payment & Booking */}
        <div className="mt-auto">
          <div className="flex items-center justify-between mb-4 px-2">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-400">
              <CreditCard className="w-4 h-4 text-brand-accent" />
              <span>GoPay • ৳2,450.00</span>
            </div>
            <button className="text-xs font-bold text-brand-primary">Change</button>
          </div>

          <button 
            disabled={!destination || isBooking}
            onClick={handleBook}
            className={`w-full py-4 rounded-2xl font-bold text-white shadow-lg transition-all ${
              !destination 
                ? 'bg-slate-300 dark:bg-slate-700 cursor-not-allowed' 
                : isBooking 
                  ? 'bg-brand-primary/70 cursor-wait' 
                  : 'bg-brand-primary hover:scale-[1.02] active:scale-[0.98]'
            }`}
          >
            {isBooking ? 'Finding your driver...' : `Book ${rideOptions.find(o => o.id === selectedOption)?.name}`}
          </button>
        </div>
      </div>
    </div>
  );
};
