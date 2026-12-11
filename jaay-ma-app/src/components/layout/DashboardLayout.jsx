import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
    LayoutDashboard,
    Package,
    Users,
    Settings,
    LogOut,
    Menu,
    X,
    Store,
    ShieldCheck,
    Megaphone,
    Layout,
    ShoppingBag,
    CreditCard,
    Home,
    User,
    PanelLeftClose,
    PanelLeftOpen
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const SidebarItem = ({ icon: Icon, label, isActive, onClick, isCollapsed }) => (
    <button
        onClick={onClick}
        title={isCollapsed ? label : undefined}
        className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all duration-200 group ${
            isActive
                ? 'bg-black text-white shadow-md shadow-black/15'
                : 'text-neutral-500 hover:bg-neutral-100 hover:text-black'
        }`}
    >
        <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-white' : 'text-neutral-400 group-hover:text-black'}`} />
        {!isCollapsed && (
            <span className="font-semibold text-sm whitespace-nowrap overflow-hidden text-ellipsis">
                {label}
            </span>
        )}
    </button>
);

const DashboardLayout = ({ role = 'admin', children, activeTab: externalActiveTab, onTabChange }) => {
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
    const [internalActiveTab, setInternalActiveTab] = useState('overview');

    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const navRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (navRef.current && !navRef.current.contains(event.target)) {
                setIsProfileOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const activeTab = externalActiveTab || internalActiveTab;
    const setActiveTab = onTabChange || setInternalActiveTab;

    const menus = {
        'super-admin': [
            { id: 'overview', label: "Vue d'ensemble", icon: LayoutDashboard },
            { id: 'orders', label: 'Commandes', icon: ShoppingBag },
            { id: 'users', label: 'Utilisateurs', icon: Users },
            { id: 'products', label: 'Produits', icon: Package },
            { id: 'vendors', label: 'Vendeurs', icon: Store },
            { id: 'marketing', label: 'Marketing & Pubs', icon: Megaphone },
            { id: 'cms', label: 'Gestion du Site', icon: Layout },
            { id: 'admins', label: 'Administrateurs', icon: ShieldCheck },
            { id: 'settings', label: 'Paramètres', icon: Settings },
        ],
        'admin': [
            { id: 'overview', label: 'Tableau de bord', icon: LayoutDashboard },
            { id: 'orders', label: 'Commandes', icon: ShoppingBag },
            { id: 'products', label: 'Produits', icon: Package },
            { id: 'users', label: 'Utilisateurs', icon: Users },
            { id: 'marketing', label: 'Promotions', icon: Megaphone },
        ],
        'vendor': [
            { id: 'overview', label: "Vue d'ensemble", icon: LayoutDashboard },
            { id: 'orders', label: 'Commandes', icon: ShoppingBag },
            { id: 'products', label: 'Mes Produits', icon: Package },
            { id: 'wallet', label: 'Portefeuille', icon: CreditCard },
            { id: 'settings', label: 'Ma Boutique', icon: Settings },
        ]
    };

    const currentMenu = menus[role] || menus['admin'];
    const currentLabel = currentMenu.find(m => m.id === activeTab)?.label || 'Tableau de bord';

    return (
        <div className="min-h-screen bg-[#FAFAFA] flex">
            {/* Desktop Sidebar */}
            <motion.aside
                animate={{ width: isSidebarOpen ? 264 : 76 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className="bg-white border-r border-neutral-200/80 h-screen sticky top-0 flex-col z-40 hidden md:flex shrink-0"
            >
                <div className="p-5 flex items-center justify-between border-b border-neutral-100">
                    <div className="flex items-center gap-2.5 overflow-hidden cursor-pointer" onClick={() => navigate('/')}>
                        <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center shrink-0">
                            <span className="text-white font-bold font-display">J</span>
                        </div>
                        {isSidebarOpen && (
                            <span className="font-display font-bold text-xl tracking-tight text-neutral-950">
                                Jaay<span className="text-primary-600">Ma</span>.
                            </span>
                        )}
                    </div>
                    <button
                        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                        className="p-1.5 hover:bg-neutral-100 rounded-lg text-neutral-400 hover:text-black transition-colors"
                        aria-label="Réduire le menu"
                    >
                        {isSidebarOpen ? <PanelLeftClose className="w-4 h-4" /> : <PanelLeftOpen className="w-4 h-4" />}
                    </button>
                </div>

                <div className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
                    {currentMenu.map(item => (
                        <SidebarItem
                            key={item.id}
                            icon={item.icon}
                            label={item.label}
                            isActive={activeTab === item.id}
                            isCollapsed={!isSidebarOpen}
                            onClick={() => setActiveTab(item.id)}
                        />
                    ))}
                </div>

                <div className="p-3 border-t border-neutral-100 space-y-1">
                    <SidebarItem
                        icon={Home}
                        label="Retour au site"
                        isCollapsed={!isSidebarOpen}
                        onClick={() => navigate('/')}
                    />
                    <SidebarItem
                        icon={LogOut}
                        label="Déconnexion"
                        isCollapsed={!isSidebarOpen}
                        onClick={() => {
                            logout && logout();
                            navigate('/');
                        }}
                    />
                </div>
            </motion.aside>

            {/* Mobile Sidebar Drawer */}
            <AnimatePresence>
                {isMobileSidebarOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsMobileSidebarOpen(false)}
                            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 md:hidden"
                        />
                        <motion.aside
                            initial={{ x: '-100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '-100%' }}
                            transition={{ type: 'spring', damping: 28, stiffness: 260 }}
                            className="fixed top-0 left-0 bottom-0 w-72 bg-white z-50 flex flex-col shadow-2xl md:hidden"
                        >
                            <div className="p-5 border-b border-neutral-100 flex items-center justify-between">
                                <div className="flex items-center gap-2.5">
                                    <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
                                        <span className="text-white font-bold font-display">J</span>
                                    </div>
                                    <span className="font-display font-bold text-xl">
                                        Jaay<span className="text-primary-600">Ma</span>.
                                    </span>
                                </div>
                                <button
                                    onClick={() => setIsMobileSidebarOpen(false)}
                                    className="p-2 rounded-full hover:bg-neutral-100"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            <div className="flex-1 p-3 space-y-1 overflow-y-auto">
                                {currentMenu.map(item => (
                                    <SidebarItem
                                        key={item.id}
                                        icon={item.icon}
                                        label={item.label}
                                        isActive={activeTab === item.id}
                                        isCollapsed={false}
                                        onClick={() => {
                                            setActiveTab(item.id);
                                            setIsMobileSidebarOpen(false);
                                        }}
                                    />
                                ))}
                            </div>

                            <div className="p-3 border-t border-neutral-100 space-y-1">
                                <SidebarItem
                                    icon={Home}
                                    label="Retour au site"
                                    isCollapsed={false}
                                    onClick={() => {
                                        setIsMobileSidebarOpen(false);
                                        navigate('/');
                                    }}
                                />
                                <SidebarItem
                                    icon={LogOut}
                                    label="Déconnexion"
                                    isCollapsed={false}
                                    onClick={() => {
                                        setIsMobileSidebarOpen(false);
                                        logout && logout();
                                        navigate('/');
                                    }}
                                />
                            </div>
                        </motion.aside>
                    </>
                )}
            </AnimatePresence>

            {/* Main Content */}
            <main className="flex-1 min-w-0 flex flex-col">
                <header className="bg-white/90 backdrop-blur-md border-b border-neutral-200/70 px-4 sm:px-8 py-4 flex items-center justify-between sticky top-0 z-30">
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => setIsMobileSidebarOpen(true)}
                            className="md:hidden p-2 rounded-xl hover:bg-neutral-100 text-neutral-700"
                            aria-label="Ouvrir le menu"
                        >
                            <Menu className="w-5 h-5" />
                        </button>
                        <h1 className="text-lg sm:text-2xl font-display font-bold text-neutral-950 truncate">
                            {currentLabel}
                        </h1>
                    </div>

                    <div className="flex items-center gap-3" ref={navRef}>
                        <button
                            onClick={() => navigate('/')}
                            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-neutral-100 hover:bg-neutral-200 text-xs font-bold text-neutral-700 transition-colors"
                        >
                            <Home className="w-3.5 h-3.5" />
                            <span>Voir la boutique</span>
                        </button>

                        {/* Profile Dropdown */}
                        <div className="relative">
                            <button
                                onClick={() => setIsProfileOpen(!isProfileOpen)}
                                className="flex items-center gap-2.5 pl-1.5 pr-3 py-1.5 rounded-full hover:bg-neutral-100 transition-colors"
                            >
                                <div className="w-9 h-9 bg-black rounded-full flex items-center justify-center shadow-sm">
                                    <span className="text-white font-bold text-xs uppercase">
                                        {user?.name ? user.name.substring(0, 2) : 'A'}
                                    </span>
                                </div>
                                <div className="hidden sm:block text-left">
                                    <p className="text-xs font-bold text-neutral-900 leading-tight max-w-[120px] truncate">
                                        {user?.name || 'Admin'}
                                    </p>
                                    <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
                                        {role}
                                    </p>
                                </div>
                            </button>

                            <AnimatePresence>
                                {isProfileOpen && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 8, scale: 0.96 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, y: 8, scale: 0.96 }}
                                        transition={{ duration: 0.15 }}
                                        className="absolute right-0 top-full mt-2 w-56 bg-white rounded-2xl shadow-2xl border border-neutral-100 py-2 overflow-hidden z-50"
                                    >
                                        <div className="px-4 py-3 border-b border-neutral-100 bg-neutral-50/70">
                                            <p className="text-sm font-bold text-neutral-900 truncate">{user?.name || 'Admin'}</p>
                                            <p className="text-xs text-neutral-500 truncate">{user?.email || ''}</p>
                                        </div>
                                        <div className="p-1.5 space-y-0.5">
                                            <button onClick={() => { setIsProfileOpen(false); navigate('/'); }} className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-neutral-700 hover:bg-neutral-100">
                                                <Home className="w-4 h-4 text-neutral-400" /> Accueil du site
                                            </button>
                                            <button onClick={() => { setIsProfileOpen(false); navigate('/profile'); }} className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-neutral-700 hover:bg-neutral-100">
                                                <User className="w-4 h-4 text-neutral-400" /> Mon Profil
                                            </button>
                                        </div>
                                        <div className="border-t border-neutral-100 pt-1.5 px-1.5">
                                            <button
                                                onClick={() => {
                                                    setIsProfileOpen(false);
                                                    logout && logout();
                                                    navigate('/');
                                                }}
                                                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-red-600 font-bold hover:bg-red-50"
                                            >
                                                <LogOut className="w-4 h-4" /> Déconnexion
                                            </button>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>
                </header>

                <div className="p-4 sm:p-8 max-w-7xl w-full mx-auto">
                    {children ? children : (
                        <div className="text-center py-20">
                            <h2 className="text-xl text-neutral-400">Contenu de {activeTab}...</h2>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};

export default DashboardLayout;
