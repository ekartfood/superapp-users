import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { adminService } from '../lib/adminService';
import { db } from '../lib/firebase';

// Define types (simplified for now, can be expanded)
interface Vendor { id: string; name: string; category: string; status: string; joined: string; image?: string; rating?: number; distance?: string; time?: string; }
interface Item { id: string; name: string; price: number; vendor: string; stock: number; img?: string; oldPrice?: number; }
interface Driver { id: string; name: string; vehicle: string; status: string; rating: number; }
interface Banner { id: string; title: string; imageUrl: string; isActive: boolean; }
interface User { id: string; name: string; email: string; role: string; status: string; }
interface Service { id: string; name: string; type: string; status: string; icon?: any; color?: string; }
interface Order { id: string; customer: string; items: string; total: number; status: string; date: string; image?: string; price?: number; name?: string; }
interface Category { id: string; name: string; count: number; status: string; }
interface Package { id: string; sender: string; receiver: string; type: string; status: string; date: string; }

interface MapConfig {
  provider: 'osm' | 'google';
  apiKey: string;
  defaultCenter: [number, number];
}

interface AppContextType {
  vendors: Vendor[];
  items: Item[];
  drivers: Driver[];
  banners: Banner[];
  users: User[];
  services: Service[];
  orders: Order[];
  categories: Category[];
  packages: Package[];
  mapConfig: MapConfig;
  darkMode: boolean;

  addVendor: (vendor: Omit<Vendor, 'id' | 'joined'>) => Promise<void>;
  addItem: (item: Omit<Item, 'id'>) => Promise<void>;
  addDriver: (driver: Omit<Driver, 'id' | 'rating'>) => Promise<void>;
  addBanner: (banner: Omit<Banner, 'id'>) => Promise<void>;
  addUser: (user: Omit<User, 'id'>) => Promise<void>;
  addService: (service: Omit<Service, 'id'>) => Promise<void>;
  updateService: (id: string, data: Partial<Service>) => Promise<void>;
  addCategory: (category: Omit<Category, 'id' | 'count'>) => Promise<void>;
  addPackage: (pkg: Omit<Package, 'id' | 'date'>) => Promise<void>;
  updateMapConfig: (config: Partial<MapConfig>) => void;
  toggleDarkMode: () => void;
  updateServiceStatus: (id: string, status: string) => Promise<void>;

  deleteVendor: (id: string) => Promise<void>;
  deleteItem: (id: string) => Promise<void>;
  deleteDriver: (id: string) => Promise<void>;
  deleteBanner: (id: string) => Promise<void>;
  deleteUser: (id: string) => Promise<void>;
  deleteService: (id: string) => Promise<void>;
  deleteOrder: (id: string) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  deletePackage: (id: string) => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [packages, setPackages] = useState<Package[]>([]);
  const [mapConfig, setMapConfig] = useState<MapConfig>({
    provider: 'osm',
    apiKey: '',
    defaultCenter: [23.8103, 90.4125]
  });
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const toggleDarkMode = () => setDarkMode(!darkMode);

  const isFirebaseConfigured = !!db;

  // Initial Data Load
  useEffect(() => {
    const loadData = async () => {
      // Helper to load data from localStorage or use defaults
      const loadLocal = (key: string, defaultData: any) => {
        const saved = localStorage.getItem(`ez_${key}`);
        if (saved) return JSON.parse(saved);
        localStorage.setItem(`ez_${key}`, JSON.stringify(defaultData));
        return defaultData;
      };

      // Load mock data first to ensure UI is populated
      setVendors(loadLocal('vendors', [
        { id: '1', name: 'Burger King - Gulshan', category: 'Food', status: 'Active', joined: '2024-01-01', rating: 4.8, distance: '1.2 km', time: '20-25 min', image: 'https://picsum.photos/seed/burger/600/400' },
        { id: '2', name: 'Pizza Hut - Banani', category: 'Food', status: 'Active', joined: '2024-01-05', rating: 4.5, distance: '2.4 km', time: '30-40 min', image: 'https://picsum.photos/seed/pizza/600/400' },
        { id: '3', name: 'KFC - Dhanmondi', category: 'Food', status: 'Active', joined: '2024-01-10', rating: 4.7, distance: '3.1 km', time: '15-20 min', image: 'https://picsum.photos/seed/kfc/600/400' },
      ]));
      setItems(loadLocal('items', [
        { id: '1', name: 'Premium Burger', price: 150, vendor: 'Burger King', stock: 50, img: 'https://picsum.photos/seed/b1/200/200', oldPrice: 300 },
        { id: '2', name: 'Fresh Pizza', price: 450, vendor: 'Pizza Hut', stock: 30, img: 'https://picsum.photos/seed/p1/200/200', oldPrice: 900 },
        { id: '3', name: 'Iced Coffee', price: 80, vendor: 'KFC', stock: 100, img: 'https://picsum.photos/seed/c1/200/200', oldPrice: 160 },
      ]));
      setBanners(loadLocal('banners', [
        { id: '1', title: '50% Off Your First Order', imageUrl: 'https://picsum.photos/seed/food1/800/400', isActive: true },
        { id: '2', title: 'Ride in Comfort', imageUrl: 'https://picsum.photos/seed/car1/800/400', isActive: true },
      ]));
      setServices(loadLocal('services', [
        { id: 'ride', name: 'GoRide', type: 'Transport', status: 'Active', icon: 'Bike', color: '#00AA13' },
        { id: 'food', name: 'GoFood', type: 'Delivery', status: 'Active', icon: 'Utensils', color: '#EE2737' },
        { id: 'send', name: 'GoSend', type: 'Delivery', status: 'Active', icon: 'Package', color: '#FF6B6B' }, // Updated color as requested
        { id: 'mart', name: 'GoMart', type: 'Delivery', status: 'Active', icon: 'ShoppingBag', color: '#F97316' },
        { id: 'shop', name: 'GoShop', type: 'Shopping', status: 'Active', icon: 'Store', color: '#8B5CF6' },
        { id: 'med', name: 'GoMed', type: 'Health', status: 'Active', icon: 'PlusCircle', color: '#EF4444' },
      ]));
      setOrders(loadLocal('orders', [
        { id: 'ORD001', customer: 'John Doe', items: '2x Whopper Meal', total: 450, status: 'Delivered', date: 'Yesterday', name: 'Burger King', price: 450, image: 'https://picsum.photos/seed/burger/100/100' },
        { id: 'ORD002', customer: 'Jane Smith', items: '1x Large Pepperoni', total: 850, status: 'Delivered', date: '2 days ago', name: 'Pizza Hut', price: 850, image: 'https://picsum.photos/seed/pizza/100/100' },
      ]));
      setCategories(loadLocal('categories', [
        { id: 'CAT-001', name: 'Fast Food', count: 12, status: 'Active' },
        { id: 'CAT-002', name: 'Grocery', count: 45, status: 'Active' },
        { id: 'CAT-003', name: 'Pharmacy', count: 8, status: 'Active' },
      ]));
      setPackages(loadLocal('packages', [
        { id: 'PKG-001', sender: 'Alice', receiver: 'Bob', type: 'Document', status: 'In Transit', date: '2024-03-10' },
      ]));
      setDrivers(loadLocal('drivers', [
        { id: '1', name: 'Rahim Uddin', vehicle: 'Bike', status: 'Online', rating: 4.8 },
        { id: '2', name: 'Karim Mia', vehicle: 'Car', status: 'Offline', rating: 4.5 },
      ]));
      setUsers(loadLocal('users', [
        { id: '1', name: 'John Doe', email: 'john@example.com', role: 'Customer', status: 'Active' },
      ]));

      if (isFirebaseConfigured) {
        try {
          // Try to fetch real data
          const [v, i, d, b, u, s] = await Promise.all([
            adminService.getVendors(),
            adminService.getItems(),
            adminService.getDrivers(),
            adminService.getBanners(),
            adminService.getUsers(),
            adminService.getServices()
          ]);
          // If successful, override mock data
          if (v.length) setVendors(v as any);
          if (i.length) setItems(i as any);
          if (d.length) setDrivers(d as any);
          if (b.length) setBanners(b as any);
          if (u.length) setUsers(u as any);
          if (s.length) setServices(s as any);
        } catch (e) {
          console.warn("Firebase fetch failed, keeping mock data", e);
        }
      }
    };
    loadData();
  }, [isFirebaseConfigured]);

  // Helper to add data (Firebase + Local)
  const addData = async <T extends { id?: string }>(
    collection: string,
    data: T,
    setter: React.Dispatch<React.SetStateAction<T[]>>,
    firebaseFunc?: (data: any) => Promise<any>
  ) => {
    if (isFirebaseConfigured && firebaseFunc) {
      try {
        await firebaseFunc(data);
      } catch (e) {
        console.error(`Firebase add ${collection} error:`, e);
      }
    }
    const newItem = { ...data, id: data.id || Math.random().toString(36).substr(2, 9) };
    setter(prev => {
      const updated = [...prev, newItem];
      if (!isFirebaseConfigured) localStorage.setItem(`ez_${collection}`, JSON.stringify(updated));
      return updated;
    });
  };

  const deleteData = async (
    collection: string,
    id: string,
    setter: React.Dispatch<React.SetStateAction<any[]>>,
    firebaseFunc?: (id: string) => Promise<void>
  ) => {
    if (isFirebaseConfigured && firebaseFunc) {
      try {
        await firebaseFunc(id);
      } catch (e) {
        console.error(`Firebase delete ${collection} error:`, e);
      }
    }
    setter(prev => {
      const updated = prev.filter(item => item.id !== id);
      if (!isFirebaseConfigured) localStorage.setItem(`ez_${collection}`, JSON.stringify(updated));
      return updated;
    });
  }

  const addVendor = async (data: any) => addData('vendors', {
    ...data,
    joined: data.joined || new Date().toLocaleDateString(),
    image: data.image || `https://picsum.photos/seed/${Math.random()}/600/400`,
    rating: data.rating || 5.0
  }, setVendors, isFirebaseConfigured ? adminService.addVendor : undefined);

  const addItem = async (data: any) => addData('items', {
    ...data,
    img: data.img || `https://picsum.photos/seed/${Math.random()}/200/200`
  }, setItems, isFirebaseConfigured ? adminService.addItem : undefined);
  const addDriver = async (data: any) => addData('drivers', { ...data, rating: 5.0 }, setDrivers, isFirebaseConfigured ? adminService.addDriver : undefined);
  const addBanner = async (data: any) => addData('banners', data, setBanners, isFirebaseConfigured ? adminService.addBanner : undefined);
  const addUser = async (data: any) => addData('users', data, setUsers, isFirebaseConfigured ? adminService.addUser : undefined);
  const addService = async (data: any) => addData('services', data, setServices, isFirebaseConfigured ? adminService.addService : undefined);

  const updateService = async (id: string, data: Partial<Service>) => {
    if (isFirebaseConfigured) {
      try {
        await adminService.updateService(id, data);
      } catch (e) {
        console.error("Firebase update service error:", e);
      }
    }
    setServices(prev => {
      const updated = prev.map(s => s.id === id ? { ...s, ...data } : s);
      if (!isFirebaseConfigured) localStorage.setItem('ez_services', JSON.stringify(updated));
      return updated;
    });
  };

  const addCategory = async (data: any) => addData('categories', { ...data, count: 0 }, setCategories);
  const addPackage = async (data: any) => addData('packages', { ...data, date: new Date().toLocaleDateString() }, setPackages);

  const deleteVendor = async (id: string) => deleteData('vendors', id, setVendors, isFirebaseConfigured ? adminService.deleteVendor : undefined);
  const deleteItem = async (id: string) => deleteData('items', id, setItems, isFirebaseConfigured ? adminService.deleteItem : undefined);
  const deleteDriver = async (id: string) => deleteData('drivers', id, setDrivers, isFirebaseConfigured ? adminService.deleteDriver : undefined);
  const deleteBanner = async (id: string) => deleteData('banners', id, setBanners, isFirebaseConfigured ? adminService.deleteBanner : undefined);
  const deleteUser = async (id: string) => deleteData('users', id, setUsers, isFirebaseConfigured ? adminService.deleteUser : undefined);
  const deleteService = async (id: string) => deleteData('services', id, setServices, isFirebaseConfigured ? adminService.deleteService : undefined);
  const deleteOrder = async (id: string) => deleteData('orders', id, setOrders);
  const deleteCategory = async (id: string) => deleteData('categories', id, setCategories);
  const deletePackage = async (id: string) => deleteData('packages', id, setPackages);

  const updateServiceStatus = async (id: string, status: string) => {
    // In a real app, you would also update Firebase here if isFirebaseConfigured is true
    setServices(prev => {
      const updated = prev.map(s => s.id === id ? { ...s, status } : s);
      if (!isFirebaseConfigured) localStorage.setItem('ez_services', JSON.stringify(updated));
      return updated;
    });
  };

  const updateMapConfig = (config: Partial<MapConfig>) => {
    setMapConfig(prev => ({ ...prev, ...config }));
  };

  return (
    <AppContext.Provider value={{
      vendors, items, drivers, banners, users, services, orders, categories, packages, mapConfig, darkMode,
      addVendor, addItem, addDriver, addBanner, addUser, addService, updateService, addCategory, addPackage, updateMapConfig, toggleDarkMode,
      deleteVendor, deleteItem, deleteDriver, deleteBanner, deleteUser, deleteService, deleteOrder, deleteCategory, deletePackage,
      updateServiceStatus
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
