import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ShoppingBag,
    Search,
    Menu,
    X,
    User,
    Bell,
    Heart,
    Package,
    LayoutDashboard,
    LogOut,
    Store,
    ShieldCheck,
    ArrowRight,
    Sparkles,
    Truck
} from 'lucide-react';
import { getAssetUrl } from '../../utils/assetUtils';
import { useAuth } from '../../context/AuthContext';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import logoUrl from '../../assets/logo.png';
import { trackSearch } from '../../hooks/usePixel';

const Navbar = ({ cartCount = 0, favoritesCount = 0, onCartClick, onSearch, transparent = false }) => {
    const [isScrolled, setIsScrolled] = useState(false);
    const [showAnnouncement, setShowAnnouncement] = useState(true);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [suggestions, setSuggestions] = useState([]);
    const [isSearching, setIsSearching] = useState(false);
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        logout();
        setIsProfileOpen(false);
        setIsMobileMenuOpen(false);
        navigate('/');
    };

    useEffect(() => {
        const handleScroll = () => setIsScrolled(window.scrollY > 24);
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Raccourcis clavier : Ctrl+K / Cmd+K ouvre la recherche, Échap ferme tout
    useEffect(() => {
        const handleKeyDown = (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                setIsSearchOpen((prev) => !prev);
            }
            if (e.key === 'Escape') {
                setIsSearchOpen(false);
                setIsMobileMenuOpen(false);
                setIsProfileOpen(false);
                setIsNotificationsOpen(false);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    // Effet Debounce pour la recherche
    useEffect(() => {
        if (!searchQuery.trim()) {
            setSuggestions([]);
            return;
        }

        setIsSearching(true);
        const delayDebounceFn = setTimeout(async () => {
            try {
                const res = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/products?search=${encodeURIComponent(searchQuery)}`);
                if (res.ok) {
                    const data = await res.json();
                    setSuggestions(Array.isArray(data) ? data.slice(0, 5) : []);
                }
            } catch (error) {
                console.error("Erreur de recherche auto", error);
            } finally {
                setIsSearching(false);
            }
        }, 280);

        return () => clearTimeout(delayDebounceFn);
    }, [searchQuery]);

    const fetchNotifications = async () => {
        if (!user) return;
        try {
            const token = localStorage.getItem('token');
            if (!token) return;
            const res = await fetch((process.env.REACT_APP_API_URL || 'http://localhost:5000') + '/api/notifications', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setNotifications(Array.isArray(data) ? data : []);
            }
        } catch (error) {
            console.error(error);
        }
    };

    useEffect(() => {
        fetchNotifications();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user, isNotificationsOpen]);

    const markAsRead = async (id) => {
        try {
            const token = localStorage.getItem('token');
            await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/notifications/${id}/read`, {
                method: 'PUT',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            fetchNotifications();
        } catch (e) { console.error(e); }
    };

    const markAllAsRead = async () => {
        try {
            const token = localStorage.getItem('token');
            await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/notifications/read-all`, {
                method: 'PUT',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            fetchNotifications();
            setIsNotificationsOpen(false);
        } catch (e) { console.error(e); }
    };

    const unreadCount = notifications.filter(n => !n.isRead).length;

    const navRef = useRef(null);
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (navRef.current && !navRef.current.contains(event.target)) {
                setIsProfileOpen(false);
                setIsNotificationsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const navLinks = [
        { label: 'Boutique', to: '/shop', exact: true },
        { label: 'Mobile', to: '/shop?category=Mobile' },
        { label: 'Mode', to: '/shop?category=Mode' },
        { label: 'Audio', to: '/shop?category=Audio' },
        { label: 'Ordinateurs', to: '/shop?category=Laptop' },
    ];

    const isLinkActive = (link) => {
        const fullCurrent = location.pathname + location.search;
        if (link.exact) return location.pathname === '/shop' && !location.search;
        return fullCurrent === link.to;
    };

    return (
        <>
            <header ref={navRef} className="fixed top-0 left-0 right-0 z-50">
                {/* Top Announcement Bar */}
                <AnimatePresence>
                    {showAnnouncement && !isScrolled && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="bg-neutral-950 text-white overflow-hidden"
                        >
                            <div className="container mx-auto py-2 flex items-center justify-between gap-4 text-[11px] sm:text-xs">
                                <div className="flex-1 flex items-center justify-center gap-2 text-center font-medium tracking-wide">
                                    <Truck className="w-3.5 h-3.5 text-emerald-400 shrink-0 hidden sm:inline" />
                                    <span className="truncate">
                                        Livraison express 24h–48h au Sénégal <span className="mx-1.5 text-neutral-500">•</span>
                                        <span className="text-neutral-300">Paiement sécurisé</span>{' '}
                                        <strong className="text-sky-400">Wave</strong>,{' '}
                                        <strong className="text-orange-400">Orange Money</strong> &{' '}
                                        <strong className="text-emerald-400">à la livraison</strong>
                                    </span>
                                </div>
                                <button
                                    onClick={() => setShowAnnouncement(false)}
                                    className="text-neutral-400 hover:text-white p-0.5 shrink-0"
                                    aria-label="Fermer le bandeau"
                                >
                                    <X className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Main Navigation */}
                <nav
                    className={`transition-all duration-300 ${
                        isScrolled || !transparent
                            ? 'bg-white/90 backdrop-blur-2xl border-b border-neutral-200/70 shadow-sm py-2.5'
                            : 'bg-white/60 backdrop-blur-md border-b border-black/[0.04] py-3.5'
                    }`}
                >
                    <div className="container mx-auto flex items-center justify-between gap-4">
                        <div className="flex items-center gap-8 xl:gap-10">
                            {/* Logo */}
                            <Link to="/" className="flex items-center gap-2.5 group shrink-0">
                                <img
                                    src={logoUrl}
                                    alt="Jaay-Ma Logo"
                                    className="h-9 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
                                />
                                <span className="text-2xl font-display font-extrabold tracking-tight text-neutral-950">
                                    Jaay<span className="text-primary-600">Ma</span>.
                                </span>
                            </Link>

                            {/* Desktop Links */}
                            <div className="hidden lg:flex items-center gap-1">
                                {navLinks.map((link) => {
                                    const active = isLinkActive(link);
                                    return (
                                        <Link
                                            key={link.label}
                                            to={link.to}
                                            className={`relative px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                                                active
                                                    ? 'bg-black text-white shadow-sm'
                                                    : 'text-neutral-600 hover:text-black hover:bg-black/5'
                                            }`}
                                        >
                                            {link.label}
                                        </Link>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="flex items-center gap-1.5 sm:gap-2">
                            {/* Search Command Pill */}
                            <button
                                onClick={() => setIsSearchOpen(true)}
                                className="flex items-center gap-2.5 px-3 py-2 sm:px-3.5 rounded-full bg-neutral-100/90 hover:bg-neutral-200/80 border border-neutral-200/60 text-neutral-600 hover:text-black transition-all text-sm"
                                aria-label="Rechercher un produit"
                            >
                                <Search className="w-4 h-4" />
                                <span className="hidden md:inline text-xs font-medium text-neutral-500 pr-2">
                                    Rechercher...
                                </span>
                                <kbd className="hidden xl:inline-flex items-center px-1.5 py-0.5 text-[10px] font-bold text-neutral-400 bg-white border border-neutral-200 rounded-md">
                                    Ctrl K
                                </kbd>
                            </button>

                            {/* Notifications Dropdown (connecté uniquement) */}
                            {user && (
                                <div className="relative">
                                    <button
                                        onClick={() => {
                                            setIsNotificationsOpen(!isNotificationsOpen);
                                            setIsProfileOpen(false);
                                        }}
                                        className="p-2.5 hover:bg-black/5 rounded-full transition-colors relative text-neutral-700 hover:text-black"
                                        aria-label="Notifications"
                                    >
                                        <Bell className="w-5 h-5" />
                                        {unreadCount > 0 && (
                                            <span className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 text-[10px] font-bold bg-rose-500 text-white rounded-full flex items-center justify-center ring-2 ring-white">
                                                {unreadCount > 9 ? '9+' : unreadCount}
                                            </span>
                                        )}
                                    </button>

                                    <AnimatePresence>
                                        {isNotificationsOpen && (
                                            <motion.div
                                                initial={{ opacity: 0, y: 10, scale: 0.96 }}
                                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                                exit={{ opacity: 0, y: 8, scale: 0.96 }}
                                                transition={{ duration: 0.18 }}
                                                className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-neutral-100 overflow-hidden"
                                            >
                                                <div className="px-4 py-3.5 border-b border-neutral-100 bg-neutral-50/70 flex justify-between items-center">
                                                    <p className="text-sm font-bold text-neutral-900">Notifications</p>
                                                    {unreadCount > 0 && (
                                                        <button onClick={markAllAsRead} className="text-[11px] font-bold text-primary-600 hover:text-primary-700 hover:underline">
                                                            Tout marquer lu
                                                        </button>
                                                    )}
                                                </div>
                                                <div className="max-h-[320px] overflow-y-auto">
                                                    {notifications.length === 0 ? (
                                                        <div className="p-8 text-center text-neutral-400 text-sm">
                                                            <Bell className="w-8 h-8 mx-auto mb-2 opacity-30" />
                                                            Aucune notification pour le moment
                                                        </div>
                                                    ) : (
                                                        notifications.map((notif) => (
                                                            <div
                                                                key={notif.id}
                                                                onClick={() => {
                                                                    if (!notif.isRead) markAsRead(notif.id);
                                                                    setIsNotificationsOpen(false);
                                                                    navigate('/orders');
                                                                }}
                                                                className={`px-4 py-3.5 hover:bg-neutral-50 border-b border-neutral-100 last:border-0 cursor-pointer transition-colors ${!notif.isRead ? 'bg-primary-50/40' : ''}`}
                                                            >
                                                                <div className="flex justify-between items-start gap-2 mb-1">
                                                                    <p className={`text-sm ${!notif.isRead ? 'font-bold text-black' : 'font-medium text-neutral-700'}`}>
                                                                        {typeof notif.title === 'string' ? notif.title : 'Notification'}
                                                                    </p>
                                                                    <span className="text-[10px] text-neutral-400 whitespace-nowrap">
                                                                        {notif.createdAt ? new Date(notif.createdAt).toLocaleDateString('fr-SN') : ''}
                                                                    </span>
                                                                </div>
                                                                <p className="text-xs text-neutral-500 line-clamp-2 leading-relaxed">
                                                                    {typeof notif.message === 'string' ? notif.message : ''}
                                                                </p>
                                                            </div>
                                                        ))
                                                    )}
                                                </div>
                                                <div className="border-t border-neutral-100 p-2 bg-neutral-50/50">
                                                    <button
                                                        onClick={() => {
                                                            setIsNotificationsOpen(false);
                                                            navigate('/orders');
                                                        }}
                                                        className="w-full py-2 text-xs font-bold text-neutral-600 hover:text-black rounded-lg hover:bg-neutral-100 transition-colors"
                                                    >
                                                        Voir mes commandes
                                                    </button>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            )}

                            {/* Favorites Button */}
                            <button
                                onClick={() => navigate('/favorites')}
                                className="hidden sm:flex relative p-2.5 hover:bg-black/5 rounded-full transition-colors group text-neutral-700 hover:text-black"
                                aria-label="Mes favoris"
                            >
                                <Heart className={`w-5 h-5 group-hover:scale-110 transition-transform ${favoritesCount > 0 ? 'text-rose-500 fill-rose-500' : ''}`} />
                                {favoritesCount > 0 && (
                                    <span className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full ring-2 ring-white">
                                        {favoritesCount}
                                    </span>
                                )}
                            </button>

                            {/* Cart Button */}
                            <button
                                onClick={() => (onCartClick ? onCartClick() : navigate('/cart'))}
                                className="relative p-2.5 hover:bg-black/5 rounded-full transition-colors group text-neutral-700 hover:text-black"
                                aria-label="Mon panier"
                            >
                                <ShoppingBag className="w-5 h-5 group-hover:scale-110 transition-transform" />
                                <AnimatePresence>
                                    {cartCount > 0 && (
                                        <motion.span
                                            key={cartCount}
                                            initial={{ scale: 0.5 }}
                                            animate={{ scale: 1 }}
                                            className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 bg-black text-white text-[10px] font-bold flex items-center justify-center rounded-full ring-2 ring-white"
                                        >
                                            {cartCount}
                                        </motion.span>
                                    )}
                                </AnimatePresence>
                            </button>

                            {/* Profile Dropdown (Desktop) */}
                            <div className="relative hidden md:block ml-1">
                                {user ? (
                                    <button
                                        onClick={() => {
                                            setIsProfileOpen(!isProfileOpen);
                                            setIsNotificationsOpen(false);
                                        }}
                                        className="flex items-center gap-2 pl-1.5 pr-3.5 py-1.5 bg-neutral-100/90 hover:bg-neutral-200/80 rounded-full transition-colors border border-neutral-200/60"
                                        aria-expanded={isProfileOpen}
                                    >
                                        <div className="w-7 h-7 rounded-full bg-black text-white text-xs font-bold flex items-center justify-center uppercase">
                                            {user.name ? user.name.substring(0, 2) : 'U'}
                                        </div>
                                        <span className="text-xs font-bold text-neutral-800 max-w-[90px] truncate">
                                            {user.name?.split(' ')[0]}
                                        </span>
                                    </button>
                                ) : (
                                    <button
                                        onClick={() => navigate('/login')}
                                        className="flex items-center gap-2 px-4 py-2.5 bg-black text-white hover:bg-neutral-800 rounded-full text-xs font-bold transition-all shadow-sm"
                                    >
                                        <User className="w-3.5 h-3.5" />
                                        <span>Connexion</span>
                                    </button>
                                )}

                                <AnimatePresence>
                                    {isProfileOpen && user && (
                                        <motion.div
                                            initial={{ opacity: 0, y: 10, scale: 0.96 }}
                                            animate={{ opacity: 1, y: 0, scale: 1 }}
                                            exit={{ opacity: 0, y: 8, scale: 0.96 }}
                                            transition={{ duration: 0.18 }}
                                            className="absolute right-0 top-full mt-2 w-64 bg-white rounded-2xl shadow-2xl border border-neutral-100 py-2 overflow-hidden"
                                        >
                                            <div className="px-4 py-3 border-b border-neutral-100 bg-neutral-50/70">
                                                <p className="text-sm font-bold text-neutral-900 truncate">{user.name}</p>
                                                <p className="text-xs text-neutral-500 truncate">{user.email}</p>
                                            </div>
                                            <div className="py-1.5 px-1.5 space-y-0.5">
                                                {user.role === 'admin' && (
                                                    <button onClick={() => { setIsProfileOpen(false); navigate('/dashboard-admin'); }} className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-neutral-700 hover:bg-neutral-100 hover:text-black transition-colors">
                                                        <LayoutDashboard className="w-4 h-4 text-primary-600" /> Tableau de Bord Admin
                                                    </button>
                                                )}
                                                {user.role === 'vendor' && (
                                                    <button onClick={() => { setIsProfileOpen(false); navigate('/dashboard-vendor'); }} className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-neutral-700 hover:bg-neutral-100 hover:text-black transition-colors">
                                                        <Store className="w-4 h-4 text-primary-600" /> Espace Vendeur
                                                    </button>
                                                )}
                                                {user.role === 'super-admin' && (
                                                    <button onClick={() => { setIsProfileOpen(false); navigate('/dashboard-super-admin'); }} className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-neutral-700 hover:bg-neutral-100 hover:text-black transition-colors">
                                                        <ShieldCheck className="w-4 h-4 text-primary-600" /> Panel Super Admin
                                                    </button>
                                                )}
                                                <button onClick={() => { setIsProfileOpen(false); navigate('/orders'); }} className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-neutral-700 hover:bg-neutral-100 hover:text-black transition-colors">
                                                    <Package className="w-4 h-4 text-neutral-400" /> Mes commandes
                                                </button>
                                                <button onClick={() => { setIsProfileOpen(false); navigate('/favorites'); }} className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium text-neutral-700 hover:bg-neutral-100 hover:text-black transition-colors">
                                                    <span className="flex items-center gap-2.5">
                                                        <Heart className="w-4 h-4 text-neutral-400" /> Mes favoris
                                                    </span>
                                                    {favoritesCount > 0 && (
                                                        <span className="bg-rose-500 text-white font-bold px-2 py-0.5 rounded-full text-[10px]">{favoritesCount}</span>
                                                    )}
                                                </button>
                                                <button onClick={() => { setIsProfileOpen(false); navigate('/profile'); }} className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-neutral-700 hover:bg-neutral-100 hover:text-black transition-colors">
                                                    <User className="w-4 h-4 text-neutral-400" /> Mon Profil
                                                </button>
                                            </div>
                                            <div className="border-t border-neutral-100 pt-1.5 px-1.5">
                                                <button
                                                    onClick={handleLogout}
                                                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-red-600 font-bold hover:bg-red-50 transition-colors"
                                                >
                                                    <LogOut className="w-4 h-4" /> Déconnexion
                                                </button>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>

                            {/* Mobile Menu Trigger */}
                            <button
                                className="lg:hidden p-2.5 rounded-full hover:bg-black/5 transition-colors text-neutral-800"
                                onClick={() => setIsMobileMenuOpen(true)}
                                aria-label="Ouvrir le menu"
                            >
                                <Menu className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                </nav>
            </header>

            {/* Search Overlay */}
            <AnimatePresence>
                {isSearchOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[70] bg-white/95 backdrop-blur-2xl flex flex-col items-center pt-24 sm:pt-32 px-6"
                    >
                        <button
                            onClick={() => setIsSearchOpen(false)}
                            className="absolute top-6 right-6 p-3 rounded-full bg-neutral-100 hover:bg-neutral-200 transition-colors"
                            aria-label="Fermer la recherche"
                        >
                            <X className="w-6 h-6 text-neutral-700" />
                        </button>

                        <motion.div
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ duration: 0.25 }}
                            className="w-full max-w-3xl"
                        >
                            <div className="relative">
                                <Search className="absolute left-4 sm:left-5 top-1/2 -translate-y-1/2 w-6 h-6 sm:w-7 sm:h-7 text-neutral-400" />
                                <input
                                    type="text"
                                    placeholder="Rechercher un produit, une marque..."
                                    className="w-full bg-neutral-50 border-2 border-neutral-200 rounded-2xl text-xl sm:text-3xl font-display font-medium py-4 sm:py-5 pl-14 sm:pl-16 pr-12 outline-none placeholder:text-neutral-300 text-neutral-900 focus:border-black focus:bg-white transition-all"
                                    autoFocus
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            if (onSearch) {
                                                trackSearch(searchQuery);
                                                onSearch(searchQuery);
                                            }
                                            setIsSearchOpen(false);
                                        }
                                    }}
                                />
                                {searchQuery && (
                                    <button
                                        onClick={() => setSearchQuery('')}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 p-1.5 rounded-full text-neutral-400 hover:text-black hover:bg-neutral-200/70"
                                    >
                                        <X className="w-4 h-4" />
                                    </button>
                                )}
                            </div>

                            <div className="mt-8">
                                <p className="text-xs font-bold text-neutral-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                                    <Sparkles className="w-3.5 h-3.5" />
                                    {searchQuery ? (isSearching ? "Recherche en cours..." : "Résultats suggérés") : "Recherches populaires"}
                                </p>

                                {!searchQuery ? (
                                    <div className="flex flex-wrap gap-2.5">
                                        {['iPhone', 'Samsung', 'AirPods', 'MacBook', 'Nike', 'Montre'].map(tag => (
                                            <button
                                                key={tag}
                                                onClick={() => {
                                                    setSearchQuery(tag);
                                                    if (onSearch) onSearch(tag);
                                                    setIsSearchOpen(false);
                                                }}
                                                className="px-5 py-2.5 rounded-full bg-neutral-100 hover:bg-black hover:text-white text-neutral-700 text-sm font-semibold transition-all"
                                            >
                                                {tag}
                                            </button>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="flex flex-col gap-2 max-h-[45vh] overflow-y-auto pr-2">
                                        {suggestions.length > 0 ? suggestions.map(product => (
                                            <button
                                                key={product.id}
                                                onClick={() => {
                                                    setIsSearchOpen(false);
                                                    navigate(`/product/${product.id}`);
                                                }}
                                                className="flex items-center gap-4 p-3 rounded-2xl hover:bg-neutral-100/80 transition-colors w-full text-left group"
                                            >
                                                <div className="h-14 w-14 rounded-xl bg-neutral-100 overflow-hidden flex-shrink-0 border border-neutral-200/60">
                                                    <img src={getAssetUrl(product.image)} alt={product.name} className="w-full h-full object-cover" />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <h4 className="font-bold text-neutral-900 text-base truncate group-hover:text-primary-600 transition-colors">{product.name}</h4>
                                                    <p className="text-xs text-neutral-500 uppercase font-semibold">{typeof product.category === 'string' ? product.category : (product.category?.name || 'Catégorie')}</p>
                                                </div>
                                                <div className="font-bold text-sm text-neutral-900 whitespace-nowrap tabular-nums">
                                                    {new Intl.NumberFormat('fr-SN', { maximumFractionDigits: 0 }).format(product.price)} FCFA
                                                </div>
                                            </button>
                                        )) : !isSearching && (
                                            <p className="text-neutral-500 text-sm py-4">Aucune correspondance trouvée pour "{searchQuery}".</p>
                                        )}
                                        {suggestions.length > 0 && (
                                            <button
                                                onClick={() => {
                                                    if (onSearch) onSearch(searchQuery);
                                                    setIsSearchOpen(false);
                                                }}
                                                className="mt-3 py-3 rounded-xl bg-black text-white text-sm font-bold hover:bg-neutral-800 transition-colors flex items-center justify-center gap-2"
                                            >
                                                <span>Voir tous les résultats pour "{searchQuery}"</span>
                                                <ArrowRight className="w-4 h-4" />
                                            </button>
                                        )}
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Mobile Menu Drawer */}
            <AnimatePresence>
                {isMobileMenuOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsMobileMenuOpen(false)}
                            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[65]"
                        />
                        <motion.div
                            initial={{ x: '100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '100%' }}
                            transition={{ type: "spring", damping: 28, stiffness: 260 }}
                            className="fixed top-0 right-0 bottom-0 w-full max-w-xs bg-white z-[70] p-6 flex flex-col shadow-2xl overflow-y-auto"
                        >
                            <div className="flex justify-between items-center pb-5 border-b border-neutral-100">
                                <span className="text-xl font-display font-bold">
                                    Jaay<span className="text-primary-600">Ma</span>.
                                </span>
                                <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 rounded-full hover:bg-neutral-100">
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            {user && (
                                <div className="mt-5 p-4 rounded-2xl bg-neutral-50 border border-neutral-100 flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-black text-white font-bold flex items-center justify-center uppercase shrink-0">
                                        {user.name ? user.name.substring(0, 2) : 'U'}
                                    </div>
                                    <div className="min-w-0">
                                        <p className="font-bold text-sm text-neutral-900 truncate">{user.name}</p>
                                        <p className="text-xs text-neutral-500 truncate">{user.email}</p>
                                    </div>
                                </div>
                            )}

                            <div className="mt-6 flex flex-col gap-1">
                                <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 px-3 mb-1">Explorer</p>
                                {navLinks.map((link) => (
                                    <Link
                                        key={link.label}
                                        to={link.to}
                                        onClick={() => setIsMobileMenuOpen(false)}
                                        className="px-3 py-3 rounded-xl text-base font-semibold text-neutral-800 hover:bg-neutral-100 transition-colors"
                                    >
                                        {link.label}
                                    </Link>
                                ))}
                            </div>

                            <div className="mt-6 pt-5 border-t border-neutral-100 flex flex-col gap-1">
                                {user ? (
                                    <>
                                        <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 px-3 mb-1">Mon Espace</p>
                                        {user.role === 'admin' && (
                                            <button onClick={() => { setIsMobileMenuOpen(false); navigate('/dashboard-admin'); }} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold text-primary-600 hover:bg-primary-50">
                                                <LayoutDashboard className="w-4 h-4" /> Dashboard Admin
                                            </button>
                                        )}
                                        {user.role === 'vendor' && (
                                            <button onClick={() => { setIsMobileMenuOpen(false); navigate('/dashboard-vendor'); }} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold text-primary-600 hover:bg-primary-50">
                                                <Store className="w-4 h-4" /> Espace Vendeur
                                            </button>
                                        )}
                                        {user.role === 'super-admin' && (
                                            <button onClick={() => { setIsMobileMenuOpen(false); navigate('/dashboard-super-admin'); }} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold text-primary-600 hover:bg-primary-50">
                                                <ShieldCheck className="w-4 h-4" /> Super Admin
                                            </button>
                                        )}
                                        <button onClick={() => { setIsMobileMenuOpen(false); navigate('/orders'); }} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-neutral-700 hover:bg-neutral-100">
                                            <Package className="w-4 h-4 text-neutral-400" /> Mes commandes
                                        </button>
                                        <button onClick={() => { setIsMobileMenuOpen(false); navigate('/favorites'); }} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-neutral-700 hover:bg-neutral-100">
                                            <Heart className="w-4 h-4 text-neutral-400" /> Mes favoris ({favoritesCount})
                                        </button>
                                        <button onClick={() => { setIsMobileMenuOpen(false); navigate('/profile'); }} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-neutral-700 hover:bg-neutral-100">
                                            <User className="w-4 h-4 text-neutral-400" /> Mon Profil
                                        </button>
                                        <button onClick={handleLogout} className="mt-3 flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold text-red-600 hover:bg-red-50">
                                            <LogOut className="w-4 h-4" /> Déconnexion
                                        </button>
                                    </>
                                ) : (
                                    <div className="space-y-2.5 pt-2">
                                        <button
                                            onClick={() => { setIsMobileMenuOpen(false); navigate('/login'); }}
                                            className="w-full py-3 rounded-full bg-black text-white text-sm font-bold"
                                        >
                                            Se connecter
                                        </button>
                                        <button
                                            onClick={() => { setIsMobileMenuOpen(false); navigate('/signup'); }}
                                            className="w-full py-3 rounded-full border border-neutral-200 text-neutral-900 text-sm font-bold"
                                        >
                                            Créer un compte
                                        </button>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </>
    );
};

export default Navbar;
