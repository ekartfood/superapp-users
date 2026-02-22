import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
    Menu, X, LayoutDashboard, Layout, Image as ImageIcon, Zap,
    Store, List, Tag, ShoppingBag, Package, Briefcase, Car, Home,
    Settings2, Users, User, ShoppingCart, CreditCard, DollarSign,
    Activity, Repeat, Settings, Grid, Puzzle, FileText, ChevronLeft, ChevronDown,
    Trash2, Plus, Search, ShieldAlert, Lock, Wallet, Cake, UserCircle2, Edit2
} from 'lucide-react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Cell,
    LineChart, Line
} from 'recharts';
import { useAppContext } from '../context/AppContext';

interface AdminDashboardProps {
    onClose: () => void;
}

type TabType = 'overview' | 'modules' | 'vendors' | 'products' | 'services' | 'orders' | 'drivers' | 'users' | 'banners' | 'settings';

export function AdminDashboard({ onClose }: AdminDashboardProps) {
    const {
        services, banners, items, vendors, orders, users, drivers,
        addVendor, addItem, addService, updateService, addBanner, addUser, addDriver,
        deleteVendor, deleteItem, deleteService, deleteBanner, deleteOrder, deleteUser, deleteDriver,
        updateServiceStatus
    } = useAppContext();

    const [activeTab, setActiveTab] = useState<TabType>('overview');
    const [expandedMenus, setExpandedMenus] = useState<Record<string, boolean>>({});
    const [searchTerm, setSearchTerm] = useState('');

    // State for forms
    const [showAddForm, setShowAddForm] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [formData, setFormData] = useState<any>({});

    // Settings state
    const [settings, setSettings] = useState(() => {
        let fbConfig = {
            apiKey: '', authDomain: '', projectId: '', storageBucket: '', messagingSenderId: '', appId: '', measurementId: ''
        };
        try {
            const savedFb = localStorage.getItem('ez_firebase_config');
            if (savedFb) fbConfig = { ...fbConfig, ...JSON.parse(savedFb) };
        } catch (e) { }

        return {
            appName: 'eKartZone',
            currencyInfo: '৳ (BDT)',
            adminCommission: '15',
            deliveryRadius: '10',
            minOrderAmount: '100',
            autoAssignDrivers: false,
            maintenanceMode: false,
            vendorKYC: true,
            fbApiKey: fbConfig.apiKey,
            fbAuthDomain: fbConfig.authDomain,
            fbProjectId: fbConfig.projectId,
            fbStorageBucket: fbConfig.storageBucket,
            fbMessagingSenderId: fbConfig.messagingSenderId,
            fbAppId: fbConfig.appId,
            fbMeasurementId: fbConfig.measurementId
        };
    });

    const handleSettingChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const value = e.target.type === 'checkbox' ? (e.target as HTMLInputElement).checked : e.target.value;
        setSettings({ ...settings, [e.target.name]: value });
    };

    const handleSettingsSave = (e: React.FormEvent) => {
        e.preventDefault();
        const fbConfig = {
            apiKey: settings.fbApiKey,
            authDomain: settings.fbAuthDomain,
            projectId: settings.fbProjectId,
            storageBucket: settings.fbStorageBucket,
            messagingSenderId: settings.fbMessagingSenderId,
            appId: settings.fbAppId,
            measurementId: settings.fbMeasurementId
        };
        localStorage.setItem('ez_firebase_config', JSON.stringify(fbConfig));

        alert('Settings and Firebase Configuration saved successfully! Page will now refresh to apply changes.');
        window.location.reload();
    };

    const toggleMenu = (menu: string) => {
        setExpandedMenus(prev => ({ ...prev, [menu]: !prev[menu] }));
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleAddSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        const isEditing = !!editingId;

        if (activeTab === 'vendors') {
            // handle vendor edits logic later if needed
            if (!isEditing) addVendor({ name: formData.name, category: formData.category || 'Food', status: formData.status || 'Active' });
        } else if (activeTab === 'products') {
            if (!isEditing) addItem({ name: formData.name, price: Number(formData.price), vendor: formData.vendor || 'Unknown', stock: Number(formData.stock || 10) });
        } else if (activeTab === 'services') {
            if (!isEditing) addService({ name: formData.name, type: formData.type || 'Platform', status: formData.status || 'Active', color: formData.color || '#EE2737', icon: formData.icon || 'Star' });
        } else if (activeTab === 'modules') {
            const iconMap: Record<string, string> = {
                'Food': 'Utensils',
                'eCommerce': 'ShoppingBag',
                'Pharmacy': 'PlusCircle',
                'Parcel': 'Package',
                'Rental': 'Home',
                'Taxi': 'Car'
            };

            const moduleData = {
                name: formData.name,
                type: formData.template || 'eCommerce',
                status: formData.status || 'Active',
                color: formData.color || '#4834df',
                icon: formData.template ? (iconMap[formData.template] || 'Layout') : 'Layout'
            };

            if (isEditing) {
                updateService(editingId, moduleData);
            } else {
                addService(moduleData);
            }
        } else if (activeTab === 'banners') {
            if (!isEditing) addBanner({ title: formData.title, imageUrl: formData.imageUrl || `https://picsum.photos/seed/${Math.random()}/800/400`, isActive: formData.isActive === 'true' });
        } else if (activeTab === 'drivers') {
            if (!isEditing) addDriver({ name: formData.name, vehicle: formData.vehicle || 'Bike', status: formData.status || 'Offline' });
        } else if (activeTab === 'users') {
            if (!isEditing) addUser({ name: formData.name, email: formData.email || '', role: formData.role || 'Customer', status: formData.status || 'Active' });
        }

        setShowAddForm(false);
        setEditingId(null);
        setFormData({});
    };

    // Mock Data for Charts
    const emptyData = [
        { name: 'Jan', val: 0 }, { name: 'Feb', val: 0 }, { name: 'Mar', val: 0 },
        { name: 'Apr', val: 0 }, { name: 'May', val: 0 }, { name: 'Jun', val: 0 },
    ];
    const userStatsData = [
        { name: 'admin', value: 1, fill: '#b460eb' },
        { name: 'manager', value: 4, fill: '#e85fce' },
        { name: 'staff', value: 2, fill: '#73b841' },
        { name: 'driver', value: 2, fill: '#e66847' },
        { name: 'cityadmin', value: 0, fill: '#a0a0a0' },
        { name: 'test manager', value: 0, fill: '#a0a0a0' },
    ];

    const totalEarnings = orders.reduce((sum, order) => sum + (order.total || order.price || order.amount || 0), 0);

    // Forms rendering
    const renderAddForm = () => {
        if (!showAddForm) return null;

        const isModule = activeTab === 'modules';
        const isEditing = !!editingId;

        return (
            <div className="mb-6 p-6 bg-white rounded-lg border border-slate-200 shadow-sm animate-in fade-in slide-in-from-top-4">
                <h3 className="text-lg font-bold mb-4 text-slate-800 flex justify-between items-center pb-3 border-b border-slate-100">
                    {isEditing ? 'Edit' : 'Add New'} {isModule ? 'System Module (Advanced Configuration)' : 'Record'}
                    <button onClick={() => { setShowAddForm(false); setEditingId(null); setFormData({}); }} className="p-2 bg-slate-100 rounded-full text-slate-500 hover:text-slate-700 transition-colors"><X size={16} /></button>
                </h3>
                <form onSubmit={handleAddSubmit} className="space-y-6">
                    {/* Basic Info Section */}
                    <div className="space-y-4">
                        {isModule && <h4 className="text-sm font-bold text-[#4834df] uppercase tracking-widest mb-2 border-b border-slate-50 pb-2">1. Basic Setup</h4>}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            <input required name="name" value={formData.name || ''} placeholder={activeTab === 'banners' ? "Title" : (isModule ? "Module Display Name (e.g. GoFood)" : "Name")} onChange={handleInputChange} className="p-3 border border-slate-200 rounded-md bg-white focus:ring-1 focus:ring-[#4834df] outline-none transition-all" />

                            {activeTab === 'products' && (
                                <>
                                    <input required type="number" name="price" placeholder="Price (৳)" onChange={handleInputChange} className="p-3 border border-slate-200 rounded-md bg-white focus:ring-1 focus:ring-[#4834df] outline-none" />
                                    <input name="vendor" placeholder="Vendor Name" onChange={handleInputChange} className="p-3 border border-slate-200 rounded-md bg-white focus:ring-1 focus:ring-[#4834df] outline-none" />
                                </>
                            )}

                            {(activeTab === 'vendors' || activeTab === 'services' || activeTab === 'modules' || activeTab === 'drivers' || activeTab === 'users') && (
                                <select name="status" value={formData.status || 'Active'} onChange={handleInputChange} className="p-3 border border-slate-200 rounded-md bg-white focus:ring-1 focus:ring-[#4834df] outline-none">
                                    <option value="Active">Active / Online</option>
                                    <option value="Inactive">Inactive / Offline</option>
                                </select>
                            )}

                            {isModule && (
                                <>
                                    <select required name="template" value={formData.template || formData.type || ''} onChange={handleInputChange} className="p-3 border border-slate-200 rounded-md bg-white focus:ring-1 focus:ring-[#4834df] outline-none">
                                        <option value="">-- Select Design Template / System --</option>
                                        <option value="Food">Food Delivery System (Restaurant Layout)</option>
                                        <option value="eCommerce">eCommerce System (Grid Product Layout)</option>
                                        <option value="Pharmacy">Pharmacy System (Medical & Prescription Layout)</option>
                                        <option value="Parcel">Parcel/Courier System (Pickup & Drop Layout)</option>
                                        <option value="Rental">Rental Booking System (Time/Date Map Layout)</option>
                                        <option value="Taxi">Taxi/Ride Booking System (Map Layout)</option>
                                    </select>
                                    <div className="flex items-center gap-3 p-3 border border-slate-200 rounded-md bg-white">
                                        <label className="text-sm text-slate-500 font-medium">Theme Color:</label>
                                        <input type="color" name="color" value={formData.color || '#4834df'} onChange={handleInputChange} className="h-8 w-16 cursor-pointer border-none p-0 outline-none" />
                                    </div>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Advanced Configuration Section - Only for Modules */}
                    {isModule && (
                        <div className="space-y-4 animate-in fade-in pt-2">
                            <h4 className="text-sm font-bold text-[#4834df] uppercase tracking-widest mb-2 border-b border-slate-50 pb-2">2. Advanced Module Rules</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 p-4 bg-slate-50 rounded-lg border border-slate-200">
                                <div>
                                    <label className="text-xs font-bold text-slate-500 mb-1 block">Admin Commission (%)</label>
                                    <input type="number" placeholder="e.g. 15" className="w-full p-2.5 border border-slate-200 rounded bg-white focus:ring-1 focus:ring-[#4834df] outline-none text-sm" />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-slate-500 mb-1 block">Tax/VAT (%)</label>
                                    <input type="number" placeholder="e.g. 5" className="w-full p-2.5 border border-slate-200 rounded bg-white focus:ring-1 focus:ring-[#4834df] outline-none text-sm" />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-slate-500 mb-1 block">Delivery Radius (km)</label>
                                    <input type="number" placeholder="e.g. 10" className="w-full p-2.5 border border-slate-200 rounded bg-white focus:ring-1 focus:ring-[#4834df] outline-none text-sm" />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-slate-500 mb-1 block">Minimum Order Amount</label>
                                    <input type="number" placeholder="e.g. 100" className="w-full p-2.5 border border-slate-200 rounded bg-white focus:ring-1 focus:ring-[#4834df] outline-none text-sm" />
                                </div>
                                <div className="lg:col-span-4 mt-2 flex items-center gap-2">
                                    <input type="checkbox" id="requireSchedule" className="w-4 h-4 rounded text-[#4834df] border-slate-300 outline-none cursor-pointer" />
                                    <label htmlFor="requireSchedule" className="text-sm font-medium text-slate-600 cursor-pointer">Enable Schedule Booking (Future Orders/Pre-order)</label>
                                </div>
                                <div className="lg:col-span-4 flex items-center gap-2">
                                    <input type="checkbox" id="requireReview" className="w-4 h-4 rounded text-[#4834df] border-slate-300 outline-none cursor-pointer" />
                                    <label htmlFor="requireReview" className="text-sm font-medium text-slate-600 cursor-pointer">Require Admin Approval for new Vendors in this Module</label>
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="flex justify-end pt-4 border-t border-slate-100">
                        <button type="submit" className="px-6 py-2.5 bg-[#4834df] text-white rounded-md font-bold hover:bg-[#3526a6] transition-all flex items-center gap-2 shadow-sm">
                            {isEditing ? <Edit2 size={18} /> : <Plus size={18} />} {isEditing ? 'Update Module' : (isModule ? 'Create & Deploy Module' : 'Save')}
                        </button>
                    </div>
                </form >
            </div >
        );
    };

    const renderTabContent = () => {
        switch (activeTab) {
            case 'overview':
                return (
                    <div className="space-y-6 animate-in fade-in zoom-in-95 duration-200 p-2 md:p-6 bg-slate-50 min-h-screen">
                        <h1 className="text-2xl font-bold text-slate-800 mb-6 font-sans">Dashboard</h1>

                        {/* Top Stats */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                            <StatCard title="TOTAL ORDERS" value={orders?.length.toString() || '0'} icon={ShoppingBag} bgClass="bg-white" iconBg="text-[#4834df]" />
                            <StatCard title="TOTAL EARNINGS" value={`৳ ${(totalEarnings / 1000).toFixed(1)}k`} icon={Wallet} bgClass="bg-[#e3f2fd]" iconBg="text-[#2196f3]" />
                            <StatCard title="TOTAL VENDORS" value={vendors?.length.toString() || '0'} icon={Cake} bgClass="bg-[#fce4ec]" iconBg="text-[#e91e63]" />
                            <StatCard title="TOTAL Clients" value={users?.length.toString() || '0'} icon={Users} bgClass="bg-[#fff9c4]" iconBg="text-[#fbc02d]" />
                        </div>

                        {/* Charts Section */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
                            <ChartBox title="Total Orders (2024)">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={emptyData}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
                                        <XAxis dataKey="name" fontSize={10} axisLine={false} tickLine={false} />
                                        <YAxis fontSize={10} axisLine={false} tickLine={false} />
                                        <Line type="monotone" dataKey="val" stroke="#8884d8" />
                                    </LineChart>
                                </ResponsiveContainer>
                            </ChartBox>

                            <ChartBox title="Users This Week">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={emptyData}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
                                        <XAxis dataKey="name" fontSize={10} axisLine={false} tickLine={false} />
                                        <YAxis fontSize={10} axisLine={false} tickLine={false} />
                                        <Line type="monotone" dataKey="val" stroke="#82ca9d" />
                                    </LineChart>
                                </ResponsiveContainer>
                            </ChartBox>

                            <ChartBox title="Total Ordering Days (2024)">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={emptyData}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
                                        <XAxis dataKey="name" fontSize={10} axisLine={false} tickLine={false} />
                                        <YAxis fontSize={10} axisLine={false} tickLine={false} />
                                        <Line type="monotone" dataKey="val" stroke="#ffc658" />
                                    </LineChart>
                                </ResponsiveContainer>
                            </ChartBox>

                            <ChartBox title="User Statistics (2024)">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart layout="vertical" data={userStatsData} margin={{ left: 20 }}>
                                        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#eee" />
                                        <XAxis type="number" fontSize={10} axisLine={false} tickLine={false} />
                                        <YAxis type="category" dataKey="name" fontSize={10} axisLine={false} tickLine={false} width={80} />
                                        <Bar dataKey="value" barSize={15}>
                                            {userStatsData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.fill} />
                                            ))}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </ChartBox>
                        </div>

                        {/* Bottom Tables Mock */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
                            <SimpleTable title="Top selling vendors" items={vendors.slice(0, 3).map(v => ({ name: v.name, desc: v.category }))} />
                            <SimpleTable title="Top rated Vendors" items={vendors.slice(0, 3).map(v => ({ name: v.name, desc: `Rating: ${v.rating}` }))} />
                            <SimpleTable title="Top Buying Customers" items={users.slice(0, 3).map(u => ({ name: u.name, desc: u.email }))} />
                            <SimpleTable title="Top selling Products" items={items.slice(0, 3).map(i => ({ name: i.name, desc: `৳${i.price}` }))} />
                        </div>
                    </div>
                );

            // Rendering entities mapped to standard list component
            case 'modules':
                return (
                    <EntityList
                        title="App Modules (Services) Management"
                        entities={services} // We use context's services to represent these root modules
                        onAdd={() => { setShowAddForm(true); setEditingId(null); setFormData({}); }}
                        onEdit={(ent: any) => {
                            setEditingId(ent.id);
                            setFormData({ name: ent.name, status: ent.status, template: ent.type, color: ent.color });
                            setShowAddForm(true);
                            // Quick scroll to top
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        onDelete={deleteService}
                        render={(s) => (
                            <div className="flex flex-col sm:flex-row sm:items-center gap-4 w-full">
                                <div className="flex items-center gap-4 flex-1">
                                    <div className="w-12 h-12 rounded-lg flex items-center justify-center shadow-inner shrink-0" style={{ backgroundColor: s.color || '#4834df', color: '#fff' }}>
                                        <Layout size={20} />
                                    </div>
                                    <div>
                                        <p className="font-bold text-slate-800 text-lg">{s.name}</p>
                                        <p className="text-xs font-semibold text-slate-500 flex items-center gap-1 mt-0.5">
                                            <Puzzle size={12} className="text-[#4834df]" /> Template System: <span className="text-[#4834df] bg-[#4834df]/10 px-2 rounded-full">{s.type}</span>
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center justify-between sm:justify-end gap-6 sm:w-auto w-full border-t sm:border-t-0 border-slate-100 pt-3 sm:pt-0 mt-2 sm:mt-0">
                                    <div className="flex items-center gap-2">
                                        <span className={`text-xs font-bold ${s.status === 'Active' ? 'text-emerald-600' : 'text-slate-400'} uppercase`}>
                                            {s.status === 'Active' ? 'Enabled' : 'Disabled'}
                                        </span>
                                        {/* iPhone Style Toggle Switch */}
                                        <button
                                            onClick={() => updateServiceStatus(s.id, s.status === 'Active' ? 'Inactive' : 'Active')}
                                            title="Toggle Module Status"
                                            className={`relative w-11 h-6 rounded-full transition-colors duration-300 ease-in-out cursor-pointer outline-none focus:ring-2 focus:ring-[#4834df]/30 focus:ring-offset-1 ${s.status === 'Active' ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-slate-300 hover:bg-slate-400'}`}
                                        >
                                            <span className={`absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform duration-300 ease-in-out shadow-sm ${s.status === 'Active' ? 'translate-x-5' : 'translate-x-0'}`} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    />
                );
            case 'vendors':
                return <EntityList title="Vendor Management" entities={vendors} onAdd={() => setShowAddForm(true)} onDelete={deleteVendor} render={(v) => <div className="font-bold text-slate-800">{v.name} <span className="text-xs font-normal text-slate-500">({v.status})</span></div>} />;
            case 'products':
                return <EntityList title="Products (Items) Management" entities={items} onAdd={() => setShowAddForm(true)} onDelete={deleteItem} render={(i) => <div className="font-bold text-slate-800">{i.name} - ৳{i.price}</div>} />;
            case 'services':
                return <EntityList title="Services Management" entities={services} onAdd={() => setShowAddForm(true)} onDelete={deleteService} render={(s) => <div className="font-bold text-slate-800">{s.name} <span className="text-xs font-normal text-slate-500">({s.type})</span></div>} />;
            case 'orders':
                return <EntityList title="Orders Management" entities={orders} onDelete={deleteOrder} render={(o) => <div className="font-bold text-slate-800">#{o.id} - {o.name || 'Order'} <span className="text-xs font-normal text-slate-500">৳{o.price || o.total} - {o.status}</span></div>} />;
            case 'drivers':
                return <EntityList title="Driver Management" entities={drivers} onAdd={() => setShowAddForm(true)} onDelete={deleteDriver} render={(d) => <div className="font-bold text-slate-800">{d.name} <span className="text-xs font-normal text-slate-500">({d.vehicle}) - {d.status}</span></div>} />;
            case 'users':
                return <EntityList title="User Management" entities={users} onAdd={() => setShowAddForm(true)} onDelete={deleteUser} render={(u) => <div className="font-bold text-slate-800">{u.name} <span className="text-xs font-normal text-slate-500">{u.email}</span></div>} />;
            case 'settings':
                return (
                    <div className="space-y-6 animate-in fade-in zoom-in-95 duration-200 lg:p-6 bg-slate-50 min-h-screen">
                        <h1 className="text-2xl font-bold text-slate-800 mb-6 border-b border-slate-200 pb-4">Advanced Settings</h1>
                        <form onSubmit={handleSettingsSave} className="bg-white p-6 rounded-lg shadow-sm border border-slate-200 max-w-4xl space-y-8">

                            {/* General Settings */}
                            <div>
                                <h3 className="text-lg font-bold text-indigo-700 border-b border-indigo-50 pb-2 mb-4">General Platform Settings</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="text-sm font-semibold text-slate-600 mb-1 block">Platform Name</label>
                                        <input type="text" name="appName" value={settings.appName} onChange={handleSettingChange} className="w-full p-2.5 border border-slate-200 rounded bg-white focus:ring-2 focus:ring-[#4834df]/50 outline-none text-sm" />
                                    </div>
                                    <div>
                                        <label className="text-sm font-semibold text-slate-600 mb-1 block">Currency Format</label>
                                        <input type="text" name="currencyInfo" value={settings.currencyInfo} onChange={handleSettingChange} className="w-full p-2.5 border border-slate-200 rounded bg-white focus:ring-2 focus:ring-[#4834df]/50 outline-none text-sm" />
                                    </div>
                                </div>
                            </div>

                            {/* Business logic */}
                            <div>
                                <h3 className="text-lg font-bold text-indigo-700 border-b border-indigo-50 pb-2 mb-4">Default Business Logic</h3>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <div>
                                        <label className="text-sm font-semibold text-slate-600 mb-1 block">Admin Commission (%)</label>
                                        <input type="number" name="adminCommission" value={settings.adminCommission} onChange={handleSettingChange} className="w-full p-2.5 border border-slate-200 rounded bg-white focus:ring-2 focus:ring-[#4834df]/50 outline-none text-sm" />
                                    </div>
                                    <div>
                                        <label className="text-sm font-semibold text-slate-600 mb-1 block">Max Delivery Radius (km)</label>
                                        <input type="number" name="deliveryRadius" value={settings.deliveryRadius} onChange={handleSettingChange} className="w-full p-2.5 border border-slate-200 rounded bg-white focus:ring-2 focus:ring-[#4834df]/50 outline-none text-sm" />
                                    </div>
                                    <div>
                                        <label className="text-sm font-semibold text-slate-600 mb-1 block">Minimum Order Amount</label>
                                        <input type="number" name="minOrderAmount" value={settings.minOrderAmount} onChange={handleSettingChange} className="w-full p-2.5 border border-slate-200 rounded bg-white focus:ring-2 focus:ring-[#4834df]/50 outline-none text-sm" />
                                    </div>
                                </div>
                            </div>

                            {/* Toggles */}
                            <div>
                                <h3 className="text-lg font-bold text-indigo-700 border-b border-indigo-50 pb-2 mb-4">Operations & Security</h3>
                                <div className="space-y-4">
                                    <label className="flex items-center gap-3 cursor-pointer">
                                        <div className="relative">
                                            <input type="checkbox" name="autoAssignDrivers" checked={settings.autoAssignDrivers} onChange={handleSettingChange} className="sr-only" />
                                            <div className={`block w-10 h-6 rounded-full transition-colors ${settings.autoAssignDrivers ? 'bg-indigo-600' : 'bg-slate-300'}`}></div>
                                            <div className={`dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${settings.autoAssignDrivers ? 'transform translate-x-4' : ''}`}></div>
                                        </div>
                                        <span className="text-sm font-semibold text-slate-700">Auto-assign nearest drivers to new orders</span>
                                    </label>

                                    <label className="flex items-center gap-3 cursor-pointer">
                                        <div className="relative">
                                            <input type="checkbox" name="vendorKYC" checked={settings.vendorKYC} onChange={handleSettingChange} className="sr-only" />
                                            <div className={`block w-10 h-6 rounded-full transition-colors ${settings.vendorKYC ? 'bg-indigo-600' : 'bg-slate-300'}`}></div>
                                            <div className={`dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${settings.vendorKYC ? 'transform translate-x-4' : ''}`}></div>
                                        </div>
                                        <span className="text-sm font-semibold text-slate-700">Require Vendor KYC approval before active status</span>
                                    </label>

                                    <label className="flex items-center gap-3 cursor-pointer">
                                        <div className="relative">
                                            <input type="checkbox" name="maintenanceMode" checked={settings.maintenanceMode} onChange={handleSettingChange} className="sr-only" />
                                            <div className={`block w-10 h-6 rounded-full transition-colors ${settings.maintenanceMode ? 'bg-red-500' : 'bg-slate-300'}`}></div>
                                            <div className={`dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${settings.maintenanceMode ? 'transform translate-x-4' : ''}`}></div>
                                        </div>
                                        <span className="text-sm font-semibold text-slate-700 text-red-600">Maintenance Mode (disable customer app usage)</span>
                                    </label>
                                </div>
                            </div>

                            {/* Firebase Configuration */}
                            <div>
                                <h3 className="text-lg font-bold text-orange-600 border-b border-orange-100 pb-2 mb-4">Firebase Database Configuration</h3>
                                <p className="text-xs text-slate-500 mb-4">Leave empty to use mock/local data. Fill these to connect to your real Firebase project instantly.</p>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-xs font-semibold text-slate-600 mb-1 block">API Key</label>
                                        <input type="text" name="fbApiKey" value={settings.fbApiKey} onChange={handleSettingChange} className="w-full p-2.5 border border-slate-200 rounded bg-white focus:ring-2 focus:ring-orange-500/50 outline-none text-sm font-mono" />
                                    </div>
                                    <div>
                                        <label className="text-xs font-semibold text-slate-600 mb-1 block">Auth Domain</label>
                                        <input type="text" name="fbAuthDomain" value={settings.fbAuthDomain} onChange={handleSettingChange} className="w-full p-2.5 border border-slate-200 rounded bg-white focus:ring-2 focus:ring-orange-500/50 outline-none text-sm font-mono" />
                                    </div>
                                    <div>
                                        <label className="text-xs font-semibold text-slate-600 mb-1 block">Project ID</label>
                                        <input type="text" name="fbProjectId" value={settings.fbProjectId} onChange={handleSettingChange} className="w-full p-2.5 border border-slate-200 rounded bg-white focus:ring-2 focus:ring-orange-500/50 outline-none text-sm font-mono" />
                                    </div>
                                    <div>
                                        <label className="text-xs font-semibold text-slate-600 mb-1 block">Storage Bucket</label>
                                        <input type="text" name="fbStorageBucket" value={settings.fbStorageBucket} onChange={handleSettingChange} className="w-full p-2.5 border border-slate-200 rounded bg-white focus:ring-2 focus:ring-orange-500/50 outline-none text-sm font-mono" />
                                    </div>
                                    <div>
                                        <label className="text-xs font-semibold text-slate-600 mb-1 block">Messaging Sender ID</label>
                                        <input type="text" name="fbMessagingSenderId" value={settings.fbMessagingSenderId} onChange={handleSettingChange} className="w-full p-2.5 border border-slate-200 rounded bg-white focus:ring-2 focus:ring-orange-500/50 outline-none text-sm font-mono" />
                                    </div>
                                    <div>
                                        <label className="text-xs font-semibold text-slate-600 mb-1 block">App ID</label>
                                        <input type="text" name="fbAppId" value={settings.fbAppId} onChange={handleSettingChange} className="w-full p-2.5 border border-slate-200 rounded bg-white focus:ring-2 focus:ring-orange-500/50 outline-none text-sm font-mono" />
                                    </div>
                                    <div>
                                        <label className="text-xs font-semibold text-slate-600 mb-1 block">Measurement ID (Optional)</label>
                                        <input type="text" name="fbMeasurementId" value={settings.fbMeasurementId} onChange={handleSettingChange} className="w-full p-2.5 border border-slate-200 rounded bg-white focus:ring-2 focus:ring-orange-500/50 outline-none text-sm font-mono" />
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-end pt-4 border-t border-slate-100">
                                <button type="submit" className="px-8 py-3 bg-[#4834df] text-white rounded-lg font-bold hover:bg-[#3526a6] transition-all flex items-center gap-2 shadow-md hover:shadow-lg">
                                    Save Platform Settings
                                </button>
                            </div>
                        </form>
                    </div>
                );
            case 'banners':
                return <EntityList title="Banners Management" entities={banners} onAdd={() => setShowAddForm(true)} onDelete={deleteBanner} render={(b) => <div className="font-bold text-slate-800">{b.title} <span className="text-xs font-normal text-slate-500">({b.isActive ? 'Active' : 'Inactive'})</span></div>} />;
            default:
                return (
                    <div className="p-12 text-center text-slate-500">
                        <h2 className="text-2xl font-bold mb-2">Coming Soon</h2>
                        <p>This module ({activeTab}) is being developed.</p>
                    </div>
                );
        }
    };

    return (
        <div className="fixed inset-0 bg-slate-50 z-[100] flex flex-col h-screen font-sans overflow-hidden text-slate-800">

            {/* Top Header */}
            <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between z-20 shadow-sm shrink-0 w-full pl-0 lg:pl-64 transition-all">
                <div className="flex items-center px-4 h-full">
                    {/* Logo area for mobile */}
                    <div className="lg:hidden flex items-center bg-[#4834df] text-white px-4 h-full absolute left-0 top-0 mr-4">
                        <span className="font-bold text-lg">eKartZone</span>
                    </div>
                    <button className="p-2 ml-auto lg:ml-0 text-slate-600 hover:bg-slate-100 rounded-md">
                        <Menu size={24} />
                    </button>
                </div>
                <div className="flex items-center h-full px-6 gap-6">
                    <button className="text-sm font-semibold flex items-center gap-1 border border-slate-200 px-2 py-1 rounded">
                        EN <ChevronDown size={14} />
                    </button>
                    <div className="flex items-center gap-3">
                        <span className="text-sm font-medium text-[#4834df]">Admin Account</span>
                        <div className="w-8 h-8 rounded bg-slate-200 flex items-center justify-center text-slate-600">
                            <UserCircle2 size={24} />
                        </div>
                    </div>
                    {/* Desktop Close Button to exit overlay */}
                    <button onClick={onClose} title="Close Admin Dashboard" className="p-2 ml-4 bg-slate-100 hover:bg-red-100 hover:text-red-600 rounded-full text-slate-600 transition-colors">
                        <X size={20} />
                    </button>
                </div>
            </header>

            {/* Sidebar */}
            <div className="fixed top-0 left-0 w-64 h-full bg-[#3c2aab] shadow-xl z-30 flex flex-col text-white transform transition-transform duration-300 lg:translate-x-0 -translate-x-full">
                <div className="h-16 flex flex-col justify-center items-center shrink-0 border-b border-white/10 relative">
                    <h1 className="text-xl font-bold tracking-wide">eKartZone</h1>
                    <p className="text-[10px] text-indigo-300">version 1.0.10</p>
                </div>

                <div className="flex-1 overflow-y-auto w-full custom-scrollbar py-4">
                    <SidebarItem icon={LayoutDashboard} label="Dashboard" active={activeTab === 'overview'} onClick={() => setActiveTab('overview')} />

                    <SidebarItem expandable icon={Layout} label="Modules" expanded={expandedMenus['modules']} onToggle={() => toggleMenu('modules')}>
                        <SidebarSubItem label="All Modules" active={activeTab === 'modules'} onClick={() => setActiveTab('modules')} />
                        <SidebarSubItem label="Add New Module" onClick={() => { setActiveTab('modules'); setShowAddForm(true); }} />
                    </SidebarItem>

                    <SidebarItem icon={ImageIcon} label="Banners" active={activeTab === 'banners'} onClick={() => setActiveTab('banners')} />
                    <SidebarItem icon={Zap} label="Flash Sales" />

                    <SidebarItem expandable icon={Store} label="Vendor Mangt." expanded={expandedMenus['vendors']} onToggle={() => toggleMenu('vendors')}>
                        <SidebarSubItem label="Vendors List" active={activeTab === 'vendors'} onClick={() => setActiveTab('vendors')} />
                        <SidebarSubItem label="Add Vendor" onClick={() => { setActiveTab('vendors'); setShowAddForm(true); }} />
                    </SidebarItem>

                    <SidebarItem expandable icon={List} label="Categories" expanded={expandedMenus['categories']} onToggle={() => toggleMenu('categories')}>
                        <SidebarSubItem label="Category List" />
                    </SidebarItem>

                    <SidebarItem icon={Tag} label="Tags" />

                    <SidebarItem expandable icon={ShoppingBag} label="Items" expanded={expandedMenus['items']} onToggle={() => toggleMenu('items')}>
                        <SidebarSubItem label="Items List" active={activeTab === 'products'} onClick={() => setActiveTab('products')} />
                    </SidebarItem>

                    <SidebarItem expandable icon={Package} label="Package Delivery" expanded={expandedMenus['package']} onToggle={() => toggleMenu('package')}>
                        <SidebarSubItem label="Deliveries" />
                    </SidebarItem>

                    <SidebarItem expandable icon={Briefcase} label="Services" expanded={expandedMenus['services']} onToggle={() => toggleMenu('services')}>
                        <SidebarSubItem label="Services List" active={activeTab === 'services'} onClick={() => setActiveTab('services')} />
                    </SidebarItem>

                    <SidebarItem expandable icon={Car} label="Taxi Booking" expanded={expandedMenus['taxi']} onToggle={() => toggleMenu('taxi')}>
                        <SidebarSubItem label="Bookings" />
                    </SidebarItem>

                    <SidebarItem expandable icon={Home} label="Property Booking" expanded={expandedMenus['property']} onToggle={() => toggleMenu('property')}>
                        <SidebarSubItem label="Properties" />
                    </SidebarItem>

                    <SidebarItem expandable icon={Settings2} label="Fleet Managmant" expanded={expandedMenus['fleet']} onToggle={() => toggleMenu('fleet')}>
                        <SidebarSubItem label="Fleets" />
                    </SidebarItem>

                    <SidebarItem expandable icon={User} label="User Mangt." expanded={expandedMenus['users']} onToggle={() => toggleMenu('users')}>
                        <SidebarSubItem label="Users List" active={activeTab === 'users'} onClick={() => setActiveTab('users')} />
                    </SidebarItem>

                    <SidebarItem expandable icon={Car} label="Driver Mangt." expanded={expandedMenus['drivers']} onToggle={() => toggleMenu('drivers')}>
                        <SidebarSubItem label="Drivers List" active={activeTab === 'drivers'} onClick={() => setActiveTab('drivers')} />
                    </SidebarItem>

                    <SidebarItem expandable icon={ShoppingCart} label="Orders" expanded={expandedMenus['orders']} onToggle={() => toggleMenu('orders')}>
                        <SidebarSubItem label="Orders List" active={activeTab === 'orders'} onClick={() => setActiveTab('orders')} />
                    </SidebarItem>

                    <SidebarItem expandable icon={CreditCard} label="Payments" expanded={expandedMenus['payments']} onToggle={() => toggleMenu('payments')}>
                        <SidebarSubItem label="History" />
                    </SidebarItem>

                    <SidebarItem expandable icon={DollarSign} label="Earnings" expanded={expandedMenus['earnings']} onToggle={() => toggleMenu('earnings')}>
                        <SidebarSubItem label="Summary" />
                    </SidebarItem>

                    <SidebarItem expandable icon={Activity} label="Payouts" expanded={expandedMenus['payouts']} onToggle={() => toggleMenu('payouts')}>
                        <SidebarSubItem label="Payout Requests" />
                    </SidebarItem>

                    <SidebarItem expandable icon={Repeat} label="Subscription" expanded={expandedMenus['sub']} onToggle={() => toggleMenu('sub')}>
                        <SidebarSubItem label="Plans" />
                    </SidebarItem>

                    <SidebarItem expandable icon={Settings} label="Operations" expanded={expandedMenus['ops']} onToggle={() => toggleMenu('ops')}>
                        <SidebarSubItem label="Zones" />
                    </SidebarItem>

                    <SidebarItem expandable icon={Settings} label="Settings" expanded={expandedMenus['settings']} onToggle={() => toggleMenu('settings')}>
                        <SidebarSubItem label="General Settings" active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} />
                    </SidebarItem>

                    <SidebarItem expandable icon={Grid} label="Misc." expanded={expandedMenus['misc']} onToggle={() => toggleMenu('misc')}>
                        <SidebarSubItem label="Miscellaneous" />
                    </SidebarItem>

                    <SidebarItem icon={Puzzle} label="Extensions" />

                    <SidebarItem expandable icon={FileText} label="Reports" expanded={expandedMenus['reports']} onToggle={() => toggleMenu('reports')}>
                        <SidebarSubItem label="Sales Report" />
                    </SidebarItem>
                </div>
            </div>

            {/* Main Container */}
            <div className="flex-1 w-full lg:pl-64 flex flex-col bg-slate-50 relative overflow-hidden">
                <div className="flex-1 overflow-y-auto">
                    {renderAddForm()}
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={activeTab}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.2 }}
                            className="p-4 md:p-6 pb-20 max-w-[1600px] mx-auto w-full"
                        >
                            {renderTabContent()}
                        </motion.div>
                    </AnimatePresence>
                </div>
            </div>

            {/* Custom Styles for Scrollbar to match design closely */}
            <style dangerouslySetInnerHTML={{
                __html: `
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.2); border-radius: 10px; }
        .custom-scrollbar:hover::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.4); }
      `}} />
        </div>
    );
}

// Components
function SidebarItem({ icon: Icon, label, active, expandable, expanded, onToggle, onClick, children }: any) {
    return (
        <div>
            <div
                onClick={() => {
                    if (expandable && onToggle) onToggle();
                    if (onClick && !expandable) onClick();
                }}
                className={`flex justify-between items-center px-6 py-3 cursor-pointer transition-colors border-l-4 ${active ? 'bg-indigo-900/40 border-white text-white font-medium' : 'border-transparent text-indigo-100 hover:bg-white/5'}`}
            >
                <div className="flex items-center gap-3">
                    <Icon size={18} className={active ? "opacity-100" : "opacity-80"} />
                    <span className="text-sm tracking-wide">{label}</span>
                </div>
                {expandable && (
                    <ChevronLeft size={16} className={`transition-transform opacity-70 ${expanded ? '-rotate-90' : ''}`} />
                )}
            </div>
            {expanded && children && (
                <div className="bg-white/5 py-1">
                    {children}
                </div>
            )}
        </div>
    );
}

function SidebarSubItem({ label, active, onClick }: any) {
    return (
        <div
            onClick={onClick}
            className={`pl-14 pr-6 py-2 cursor-pointer text-sm transition-colors ${active ? 'text-white font-medium' : 'text-indigo-200 hover:text-white hover:bg-white/5'}`}
        >
            <div className="flex items-center gap-2 relative">
                <div className="w-1.5 h-1.5 rounded-full border border-indigo-200" />
                {label}
            </div>
        </div>
    );
}

function StatCard({ title, value, icon: Icon, bgClass, iconBg }: any) {
    return (
        <div className={`p-5 rounded-md shadow-sm border border-slate-200/60 ${bgClass} flex justify-between items-start`}>
            <div>
                <h3 className="text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">{title}</h3>
                <h2 className="text-2xl font-bold text-slate-800 font-sans">{value}</h2>
            </div>
            <div className={`${iconBg} mt-1`}>
                <Icon className="w-8 h-8 opacity-90" />
            </div>
        </div>
    );
}

function ChartBox({ title, children }: any) {
    return (
        <div className="bg-white p-5 rounded-md shadow-sm border border-slate-200/60 h-80 flex flex-col">
            <span className="text-[11px] font-bold text-slate-500 uppercase -rotate-90 absolute -ml-6 mt-16 tracking-widest opacity-80 z-10">{title}</span>
            <div className="w-full flex-1 ml-4 relative">
                {children}
            </div>
        </div>
    );
}

function SimpleTable({ title, items }: any) {
    return (
        <div className="bg-white rounded-md shadow-sm border border-slate-200/60 flex flex-col">
            <div className="px-4 py-3 border-b border-slate-100">
                <h3 className="text-[13px] font-bold text-slate-700">{title}</h3>
            </div>
            <div className="p-2">
                {items.map((item: any, i: number) => (
                    <div key={i} className="flex items-center gap-3 p-2 hover:bg-slate-50 rounded">
                        <div className="w-8 h-8 rounded shrink-0 bg-slate-100 flex items-center justify-center font-bold text-slate-400 text-xs">
                            {item.name.substring(0, 2).toUpperCase()}
                        </div>
                        <div className="flex-1 truncate">
                            <p className="text-[13px] font-bold text-slate-800 line-clamp-1">{item.name}</p>
                            <p className="text-[11px] text-slate-500 truncate">{item.desc}</p>
                        </div>
                    </div>
                ))}
                {items.length === 0 && <p className="text-xs text-slate-400 text-center py-4">No data</p>}
            </div>
        </div>
    )
}

function EntityList({ title, entities, onAdd, onEdit, onDelete, render }: any) {
    return (
        <div className="p-6 bg-slate-50 min-h-screen">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-slate-800">{title}</h1>
                {onAdd && (
                    <button onClick={onAdd} className="bg-[#4834df] text-white px-4 py-2 rounded-md font-medium text-sm shadow-sm hover:bg-[#3b2ba6] flex items-center gap-2">
                        <Plus size={16} /> Add New
                    </button>
                )}
            </div>
            <div className="space-y-3">
                {entities.map((ent: any) => (
                    <div key={ent.id} className="bg-white p-4 rounded-md shadow-sm border border-slate-200 flex justify-between items-center group">
                        {render(ent)}
                        <div className="flex items-center gap-2">
                            {onEdit && (
                                <button onClick={() => onEdit(ent)} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded opacity-50 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Edit2 size={16} />
                                </button>
                            )}
                            {onDelete && (
                                <button onClick={() => onDelete(ent.id)} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded opacity-50 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Trash2 size={16} />
                                </button>
                            )}
                        </div>
                    </div>
                ))}
                {entities.length === 0 && (
                    <div className="bg-white p-8 text-center text-slate-500 rounded-md border border-slate-200">
                        No entries found.
                    </div>
                )}
            </div>
        </div>
    )
}