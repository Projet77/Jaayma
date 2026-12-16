import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
    ArrowRight,
    ArrowLeft,
    Star,
    TrendingUp,
    ShieldCheck,
    Zap,
    Truck,
    CheckCircle2,
    Search,
    Smartphone,
    Laptop,
    Headphones,
    Shirt,
    Gamepad2,
    Camera,
    Sparkles,
    Clock,
    ShoppingBag,
    Eye
} from 'lucide-react';
import { getAssetUrl } from '../utils/assetUtils';
import { Button } from '../components/ui/core';
import ProductCard from '../components/ui/ProductCard';
import QuickViewModal from '../components/ui/QuickViewModal';
import { useNavigate } from 'react-router-dom';

const CATEGORY_META = {
    Mobile: { icon: Smartphone, color: 'bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white' },
    Laptop: { icon: Laptop, color: 'bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white' },
    Audio: { icon: Headphones, color: 'bg-purple-50 text-purple-600 group-hover:bg-purple-600 group-hover:text-white' },
    Mode: { icon: Shirt, color: 'bg-rose-50 text-rose-600 group-hover:bg-rose-600 group-hover:text-white' },
    Gaming: { icon: Gamepad2, color: 'bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white' },
    Photo: { icon: Camera, color: 'bg-amber-50 text-amber-600 group-hover:bg-amber-600 group-hover:text-white' },
};

const LandingPage = ({
    setSelectedProduct,
    products = [],
    favorites = [],
    toggleFavorite,
    addToCart,
    formatPrice
}) => {
    const navigate = useNavigate();
    const carouselRef = useRef(null);
    const [heroSearch, setHeroSearch] = useState('');
    const [quickViewProduct, setQuickViewProduct] = useState(null);

    // Compte à rebours temps réel pour la section Offres Flash (minuit du jour)
    const [timeLeft, setTimeLeft] = useState({ hours: '06', mins: '42', secs: '18' });

    useEffect(() => {
        const updateTimer = () => {
            const now = new Date();
            const midnight = new Date();
            midnight.setHours(23, 59, 59, 999);
            const diff = Math.max(0, midnight.getTime() - now.getTime());
            const h = String(Math.floor(diff / 3600000)).padStart(2, '0');
            const m = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
            const s = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');
            setTimeLeft({ hours: h, mins: m, secs: s });
        };
        updateTimer();
        const interval = setInterval(updateTimer, 1000);
        return () => clearInterval(interval);
    }, []);

    const displayPrice = (amount) => {
        if (formatPrice) return formatPrice(amount);
        return `${new Intl.NumberFormat('fr-SN', { maximumFractionDigits: 0 }).format(Math.round(amount || 0))} FCFA`;
    };

    // Bannières Pub
    const [banners, setBanners] = useState([]);
    useEffect(() => {
        fetch((process.env.REACT_APP_API_URL || 'http://localhost:5000') + '/api/banners')
            .then(res => res.ok ? res.json() : [])
            .then(data => setBanners(Array.isArray(data) ? data : []))
            .catch(err => console.error("Erreur chargement des bannières:", err));
    }, []);

    const popularProducts = useMemo(() => {
        const featured = products.filter(p => p.isFeatured);
        return featured.length >= 4 ? featured.slice(0, 8) : products.slice(0, 8);
    }, [products]);

    const flashDeals = useMemo(() => {
        const discounted = products.filter(p => p.originalPrice && p.originalPrice > p.price);
        return discounted.length >= 2 ? discounted.slice(0, 4) : products.slice(0, 4);
    }, [products]);

    const categories = useMemo(() => {
        return [...new Set(products.map(p => p.category).filter(Boolean))];
    }, [products]);

    const quickCategoryTiles = useMemo(() => {
        const base = ['Mobile', 'Mode', 'Audio', 'Laptop', 'Gaming', 'Photo'];
        const merged = [...new Set([...categories, ...base])].slice(0, 6);
        return merged.map((name) => ({
            name,
            count: products.filter(p => p.category === name).length,
            ...(CATEGORY_META[name] || {
                icon: Sparkles,
                color: 'bg-neutral-100 text-neutral-700 group-hover:bg-black group-hover:text-white'
            })
        }));
    }, [categories, products]);

    const scrollCarousel = (direction) => {
        if (!carouselRef.current) return;
        const offset = direction === 'left' ? -360 : 360;
        carouselRef.current.scrollBy({ left: offset, behavior: 'smooth' });
    };

    const brands = ['APPLE', 'SAMSUNG', 'NIKE', 'SONY', 'ADIDAS', 'DYSON', 'LG', 'CANON', 'BOSE', 'XIAOMI'];

    const openProduct = (product) => {
        if (setSelectedProduct) setSelectedProduct(product);
        navigate(`/product/${product.id}`);
    };

    const handleHeroSearch = (e) => {
        e.preventDefault();
        if (heroSearch.trim()) {
            navigate(`/shop?search=${encodeURIComponent(heroSearch.trim())}`);
        } else {
            navigate('/shop');
        }
    };

    return (
        <div className="w-full overflow-hidden bg-white pb-16 md:pb-0">
            {/* 1. FLAGSHIP HERO SECTION */}
            <section className="relative min-h-[92vh] w-full flex items-center bg-[#FAF8F4] pt-32 pb-16 overflow-hidden">
                {/* Subtle architectural dot grid + ambient lighting */}
                <div
                    className="pointer-events-none absolute inset-0 opacity-[0.35]"
                    style={{
                        backgroundImage: 'radial-gradient(#d6d3cd 1px, transparent 1px)',
                        backgroundSize: '28px 28px',
                    }}
                />
                <div className="pointer-events-none absolute -top-24 -right-24 w-[560px] h-[560px] rounded-full bg-primary-500/10 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-32 -left-24 w-[500px] h-[500px] rounded-full bg-amber-400/15 blur-3xl" />

                <div className="container mx-auto relative z-10">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                        {/* Left Editorial Copy */}
                        <div className="lg:col-span-7 text-center lg:text-left">
                            <motion.div
                                initial={{ opacity: 0, y: 14 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.45 }}
                                className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white border border-neutral-200/80 shadow-sm mb-6"
                            >
                                <span className="relative flex h-2 w-2">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                                </span>
                                <span className="text-[11px] font-extrabold uppercase tracking-widest text-neutral-700">
                                    Marketplace N°1 au Sénégal
                                </span>
                            </motion.div>

                            <motion.h1
                                initial={{ opacity: 0, y: 22 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
                                className="text-5xl sm:text-6xl lg:text-7xl xl:text-[5.25rem] font-display font-extrabold text-neutral-950 tracking-tight leading-[1.02] mb-6"
                            >
                                Le shopping <br className="hidden sm:inline" />
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 via-blue-600 to-indigo-600 italic font-bold pr-2">
                                    réinventé
                                </span>
                                à Dakar.
                            </motion.h1>

                            <motion.p
                                initial={{ opacity: 0, y: 18 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6, delay: 0.14 }}
                                className="text-base sm:text-lg text-neutral-600 max-w-xl mx-auto lg:mx-0 leading-relaxed mb-8 font-medium"
                            >
                                Tech, mode et essentiels sélectionnés auprès de vendeurs locaux vérifiés. Commandez en 30 secondes et payez par <strong className="text-neutral-900">Wave</strong>, <strong className="text-neutral-900">Orange Money</strong> ou <strong className="text-neutral-900">à la livraison</strong>.
                            </motion.p>

                            {/* Hero Direct Search Bar */}
                            <motion.form
                                onSubmit={handleHeroSearch}
                                initial={{ opacity: 0, y: 18 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6, delay: 0.2 }}
                                className="max-w-xl mx-auto lg:mx-0 mb-8"
                            >
                                <div className="flex items-center p-1.5 bg-white rounded-full border border-neutral-200/90 shadow-xl shadow-black/[0.05] focus-within:border-black transition-colors">
                                    <Search className="w-5 h-5 text-neutral-400 ml-4 shrink-0" />
                                    <input
                                        type="text"
                                        value={heroSearch}
                                        onChange={(e) => setHeroSearch(e.target.value)}
                                        placeholder="Que cherchez-vous ? iPhone, Nike, AirPods..."
                                        className="flex-1 px-3.5 py-2.5 bg-transparent text-sm font-medium text-neutral-900 placeholder:text-neutral-400 focus:outline-none min-w-0"
                                    />
                                    <button
                                        type="submit"
                                        className="px-6 py-3 rounded-full bg-black hover:bg-neutral-800 text-white text-xs sm:text-sm font-bold transition-colors shrink-0 flex items-center gap-1.5"
                                    >
                                        <span>Explorer</span>
                                        <ArrowRight className="w-4 h-4" />
                                    </button>
                                </div>
                            </motion.form>

                            {/* Micro trust pills */}
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ duration: 0.6, delay: 0.3 }}
                                className="flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2.5 text-xs font-semibold text-neutral-500"
                            >
                                <span className="flex items-center gap-1.5">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Livraison 24h–48h
                                </span>
                                <span className="flex items-center gap-1.5">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Paiement à la livraison
                                </span>
                                <span className="flex items-center gap-1.5">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> {products.length > 0 ? `${products.length}+ articles disponibles` : 'Vendeurs vérifiés'}
                                </span>
                            </motion.div>
                        </div>

                        {/* Right Editorial Collage */}
                        <div className="lg:col-span-5 relative hidden sm:block">
                            <div className="grid grid-cols-2 gap-4 items-center">
                                {/* Main Featured Card */}
                                <motion.div
                                    initial={{ opacity: 0, y: 28 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.7, delay: 0.14 }}
                                    onClick={() => popularProducts[0] ? openProduct(popularProducts[0]) : navigate('/shop')}
                                    className="group cursor-pointer rounded-[1.75rem] overflow-hidden bg-white p-3 shadow-2xl shadow-black/[0.07] border border-neutral-200/70 hover:-translate-y-1.5 transition-all duration-500"
                                >
                                    <div className="aspect-[4/5] rounded-2xl overflow-hidden bg-neutral-100 mb-3 relative">
                                        <img
                                            src={popularProducts[0]?.image ? getAssetUrl(popularProducts[0].image) : 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&q=80'}
                                            alt={popularProducts[0]?.name || 'Tech'}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                                        />
                                        <span className="absolute top-2.5 left-2.5 bg-white/95 backdrop-blur-sm text-black text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full shadow-sm">
                                            Coup de cœur
                                        </span>
                                    </div>
                                    <div className="px-1.5 pb-1">
                                        <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                                            {popularProducts[0]?.brand || 'Sélection Tech'}
                                        </p>
                                        <p className="font-bold text-sm text-neutral-900 truncate">
                                            {popularProducts[0]?.name || 'Dernières Innovations'}
                                        </p>
                                        {popularProducts[0] && (
                                            <p className="text-xs font-extrabold text-primary-600 mt-1 tabular-nums">
                                                {displayPrice(popularProducts[0].price)}
                                            </p>
                                        )}
                                    </div>
                                </motion.div>

                                {/* Right Stack */}
                                <div className="space-y-4 mt-8">
                                    {/* Social proof mini card */}
                                    <motion.div
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.6, delay: 0.22 }}
                                        className="rounded-2xl bg-white p-4 shadow-lg shadow-black/[0.05] border border-neutral-200/70 flex items-center gap-3"
                                    >
                                        <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center shrink-0">
                                            <Star className="w-5 h-5 fill-amber-400" />
                                        </div>
                                        <div>
                                            <p className="font-display font-extrabold text-sm text-neutral-950 leading-tight">4.9 / 5</p>
                                            <p className="text-[11px] text-neutral-500 font-medium">Avis clients vérifiés</p>
                                        </div>
                                    </motion.div>

                                    {/* 2nd Product Card */}
                                    <motion.div
                                        initial={{ opacity: 0, y: 28 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.7, delay: 0.28 }}
                                        onClick={() => popularProducts[1] ? openProduct(popularProducts[1]) : navigate('/shop')}
                                        className="group cursor-pointer rounded-[1.75rem] overflow-hidden bg-white p-3 shadow-2xl shadow-black/[0.07] border border-neutral-200/70 hover:-translate-y-1.5 transition-all duration-500"
                                    >
                                        <div className="aspect-square rounded-2xl overflow-hidden bg-neutral-100 mb-3">
                                            <img
                                                src={popularProducts[1]?.image ? getAssetUrl(popularProducts[1].image) : 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80'}
                                                alt={popularProducts[1]?.name || 'Mode'}
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                                            />
                                        </div>
                                        <div className="px-1.5 pb-1">
                                            <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                                                {popularProducts[1]?.brand || 'Tendance'}
                                            </p>
                                            <p className="font-bold text-sm text-neutral-900 truncate">
                                                {popularProducts[1]?.name || 'Style & Lifestyle'}
                                            </p>
                                            {popularProducts[1] && (
                                                <p className="text-xs font-extrabold text-primary-600 mt-1 tabular-nums">
                                                    {displayPrice(popularProducts[1].price)}
                                                </p>
                                            )}
                                        </div>
                                    </motion.div>

                                    {/* Payment Express Card */}
                                    <motion.div
                                        initial={{ opacity: 0, scale: 0.94 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ duration: 0.6, delay: 0.36 }}
                                        className="rounded-2xl bg-neutral-950 text-white p-4 shadow-xl flex items-center justify-between gap-3"
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                                                <Truck className="w-4 h-4 text-emerald-400" />
                                            </div>
                                            <div>
                                                <p className="font-bold text-xs leading-tight">Livraison Express</p>
                                                <p className="text-[11px] text-neutral-400">Wave • OM • Cash</p>
                                            </div>
                                        </div>
                                        <span className="text-[10px] font-bold uppercase px-2 py-1 rounded-md bg-emerald-500/20 text-emerald-300">
                                            24h
                                        </span>
                                    </motion.div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* 2. QUICK CATEGORY TILES STRIP */}
            <section className="py-10 bg-white border-b border-neutral-100">
                <div className="container mx-auto">
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
                        {quickCategoryTiles.map((cat) => {
                            const Icon = cat.icon;
                            return (
                                <button
                                    key={cat.name}
                                    onClick={() => navigate(`/shop?category=${encodeURIComponent(cat.name)}`)}
                                    className="group p-4 rounded-2xl border border-neutral-100 hover:border-neutral-300 bg-neutral-50/50 hover:bg-white hover:shadow-lg hover:shadow-black/[0.04] transition-all duration-300 flex items-center gap-3.5 text-left"
                                >
                                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-colors duration-300 ${cat.color}`}>
                                        <Icon className="w-5 h-5" />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="font-display font-bold text-sm text-neutral-900 truncate">
                                            {cat.name}
                                        </p>
                                        <p className="text-[11px] text-neutral-400 font-semibold">
                                            {cat.count > 0 ? `${cat.count} article${cat.count > 1 ? 's' : ''}` : 'Explorer'}
                                        </p>
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* SECTION PUBLICITE (Bannières Admin) */}
            {banners.length > 0 && (
                <section className="bg-white pt-12 pb-4">
                    <div className="container mx-auto">
                        <div className="flex overflow-x-auto gap-5 pb-4 snap-x snap-mandatory no-scrollbar">
                            {banners.map(banner => (
                                <div
                                    key={banner.id}
                                    onClick={() => banner.linkUrl ? window.open(banner.linkUrl, '_blank') : navigate('/shop')}
                                    className="min-w-full md:min-w-[82%] lg:min-w-[65%] snap-center shrink-0 rounded-3xl overflow-hidden shadow-md border border-neutral-100 cursor-pointer group"
                                >
                                    <img
                                        src={getAssetUrl(banner.imageUrl)}
                                        alt="Offre spéciale"
                                        className="w-full h-[220px] sm:h-[320px] md:h-[380px] object-cover transition-transform duration-700 group-hover:scale-105"
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* 3. POPULAR / TRENDING CAROUSEL */}
            {popularProducts.length > 0 && (
                <section className="py-20 bg-white">
                    <div className="container mx-auto">
                        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                            <div>
                                <span className="text-xs font-extrabold uppercase tracking-widest text-primary-600 mb-2 block">
                                    Sélection de la semaine
                                </span>
                                <h2 className="text-3xl sm:text-4xl md:text-5xl font-display font-bold text-neutral-950 tracking-tight">
                                    Les Plus <span className="text-primary-600 italic font-semibold">Populaires</span>.
                                </h2>
                            </div>
                            <div className="flex items-center gap-2.5">
                                <button
                                    onClick={() => scrollCarousel('left')}
                                    className="w-11 h-11 rounded-full border border-neutral-200 hover:border-black hover:bg-black hover:text-white flex items-center justify-center transition-all"
                                    aria-label="Produit précédent"
                                >
                                    <ArrowLeft className="w-4 h-4" />
                                </button>
                                <button
                                    onClick={() => scrollCarousel('right')}
                                    className="w-11 h-11 rounded-full border border-neutral-200 hover:border-black hover:bg-black hover:text-white flex items-center justify-center transition-all"
                                    aria-label="Produit suivant"
                                >
                                    <ArrowRight className="w-4 h-4" />
                                </button>
                            </div>
                        </div>

                        <div
                            ref={carouselRef}
                            className="flex gap-6 overflow-x-auto pb-6 snap-x snap-mandatory no-scrollbar"
                        >
                            {popularProducts.map((product) => (
                                <div key={product.id} className="min-w-[270px] sm:min-w-[295px] snap-start">
                                    <ProductCard
                                        product={product}
                                        isFavorite={favorites.some(f => f.id === product.id)}
                                        onToggleFavorite={toggleFavorite}
                                        onAddToCart={addToCart}
                                        onQuickView={setQuickViewProduct}
                                        onOpenProduct={openProduct}
                                        formatPrice={formatPrice}
                                        className="h-full"
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* 4. DARK LUXURY SPOTLIGHT — OFFRES DU JOUR + COMPTE À REBOURS */}
            {flashDeals.length > 0 && (
                <section className="py-20 bg-[#0B0B0D] text-white relative overflow-hidden">
                    <div className="pointer-events-none absolute top-0 left-1/4 w-[500px] h-[500px] rounded-full bg-primary-600/15 blur-[120px]" />
                    <div className="pointer-events-none absolute bottom-0 right-1/4 w-[420px] h-[420px] rounded-full bg-rose-600/10 blur-[120px]" />

                    <div className="container mx-auto relative z-10">
                        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
                            <div>
                                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-amber-400 mb-3">
                                    <Zap className="w-3.5 h-3.5 fill-amber-400" /> Offres limitées du jour
                                </span>
                                <h2 className="text-3xl sm:text-4xl md:text-5xl font-display font-bold tracking-tight">
                                    Ventes Flash <span className="text-neutral-500">Jaay-Ma</span>
                                </h2>
                            </div>

                            {/* Live Countdown */}
                            <div className="flex items-center gap-3 self-start lg:self-auto bg-white/5 border border-white/10 backdrop-blur-md px-5 py-3 rounded-2xl">
                                <Clock className="w-4 h-4 text-amber-400 shrink-0" />
                                <span className="text-xs font-semibold text-neutral-400">Se termine dans</span>
                                <div className="flex items-center gap-1.5 font-mono font-extrabold text-base">
                                    <span className="px-2 py-1 rounded-lg bg-white/10 text-white">{timeLeft.hours}</span>
                                    <span className="text-neutral-500">:</span>
                                    <span className="px-2 py-1 rounded-lg bg-white/10 text-white">{timeLeft.mins}</span>
                                    <span className="text-neutral-500">:</span>
                                    <span className="px-2 py-1 rounded-lg bg-rose-500/20 text-rose-300">{timeLeft.secs}</span>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                            {flashDeals.map((product) => {
                                const oldPrice = product.originalPrice || product.oldPrice;
                                const hasDiscount = oldPrice && oldPrice > product.price;
                                return (
                                    <div
                                        key={product.id}
                                        onClick={() => openProduct(product)}
                                        className="group cursor-pointer rounded-3xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-white/20 p-3.5 transition-all duration-300 flex flex-col"
                                    >
                                        <div className="relative aspect-square rounded-2xl overflow-hidden bg-neutral-900 mb-4">
                                            <img
                                                src={getAssetUrl(product.image)}
                                                alt={product.name}
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                                            />
                                            {hasDiscount && (
                                                <span className="absolute top-2.5 left-2.5 bg-rose-600 text-white text-[11px] font-extrabold px-2.5 py-1 rounded-full">
                                                    -{Math.round(((oldPrice - product.price) / oldPrice) * 100)}%
                                                </span>
                                            )}
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setQuickViewProduct(product);
                                                }}
                                                className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-black/60 hover:bg-white hover:text-black text-white backdrop-blur-md flex items-center justify-center transition-colors"
                                                aria-label="Aperçu rapide"
                                            >
                                                <Eye className="w-4 h-4" />
                                            </button>
                                        </div>

                                        <div className="px-1 flex-1 flex flex-col justify-between">
                                            <div>
                                                <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 mb-1 truncate">
                                                    {product.brand || product.category}
                                                </p>
                                                <h3 className="font-bold text-sm text-white line-clamp-1 group-hover:text-primary-400 transition-colors">
                                                    {product.name}
                                                </h3>
                                            </div>
                                            <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                                                <div>
                                                    <p className="font-display font-extrabold text-base text-white tabular-nums">
                                                        {displayPrice(product.price)}
                                                    </p>
                                                    {hasDiscount && (
                                                        <p className="text-[11px] text-neutral-500 line-through tabular-nums">
                                                            {displayPrice(oldPrice)}
                                                        </p>
                                                    )}
                                                </div>
                                                {addToCart && product.inStock !== false && (
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            addToCart(product, 1);
                                                        }}
                                                        className="w-9 h-9 rounded-full bg-white text-black hover:bg-primary-500 hover:text-white flex items-center justify-center transition-colors shrink-0"
                                                        aria-label="Ajouter au panier"
                                                    >
                                                        <ShoppingBag className="w-4 h-4" />
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </section>
            )}

            {/* 5. BRAND MARQUEE */}
            <section className="py-7 border-b border-neutral-100 bg-white overflow-hidden">
                <div className="flex w-max animate-marquee hover-pause gap-16 items-center">
                    {[...brands, ...brands].map((brand, i) => (
                        <span
                            key={i}
                            className="text-2xl sm:text-3xl font-display font-extrabold tracking-tight text-neutral-200 hover:text-neutral-900 transition-colors cursor-default select-none"
                        >
                            {brand}
                        </span>
                    ))}
                </div>
            </section>

            {/* 6. CATALOG BY CATEGORY */}
            {categories.length > 0 && (
                <section className="py-20 bg-[#FAFAFA] border-b border-neutral-100">
                    <div className="container mx-auto">
                        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-14">
                            <div>
                                <span className="text-xs font-extrabold uppercase tracking-widest text-neutral-400 mb-2 block">
                                    Explorer par rayon
                                </span>
                                <h2 className="text-3xl sm:text-4xl md:text-5xl font-display font-bold text-neutral-950 tracking-tight">
                                    Notre <span className="text-neutral-400 font-medium">Catalogue</span>
                                </h2>
                            </div>
                            <Button
                                size="md"
                                className="rounded-full self-start sm:self-auto"
                                onClick={() => navigate('/shop')}
                            >
                                <span>Voir tout le catalogue</span>
                                <ArrowRight className="w-4 h-4" />
                            </Button>
                        </div>

                        <div className="space-y-16">
                            {categories.map((category) => (
                                <div key={category}>
                                    <div className="flex items-center justify-between gap-4 mb-6">
                                        <div className="flex items-center gap-3">
                                            <h3 className="text-xl sm:text-2xl font-display font-bold text-neutral-950">
                                                {category}
                                            </h3>
                                            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-neutral-200/80 text-neutral-600">
                                                {products.filter(p => p.category === category).length}
                                            </span>
                                        </div>
                                        <button
                                            onClick={() => navigate(`/shop?category=${encodeURIComponent(category)}`)}
                                            className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-600 hover:text-black transition-colors"
                                        >
                                            <span>Voir tout</span>
                                            <ArrowRight className="w-3.5 h-3.5" />
                                        </button>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                                        {products.filter(p => p.category === category).slice(0, 4).map((product) => (
                                            <ProductCard
                                                key={product.id}
                                                product={product}
                                                isFavorite={favorites.some(f => f.id === product.id)}
                                                onToggleFavorite={toggleFavorite}
                                                onAddToCart={addToCart}
                                                onQuickView={setQuickViewProduct}
                                                onOpenProduct={openProduct}
                                                formatPrice={formatPrice}
                                            />
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* 7. CURATED COLLECTIONS (Bento Grid) */}
            <section className="py-20 bg-white">
                <div className="container mx-auto">
                    <div className="flex justify-between items-end mb-10">
                        <div>
                            <span className="text-xs font-extrabold uppercase tracking-widest text-neutral-400 mb-2 block">
                                Univers
                            </span>
                            <h2 className="text-3xl sm:text-4xl md:text-5xl font-display font-bold text-neutral-950 tracking-tight">
                                Collections <span className="text-neutral-400 font-medium">Exclusives</span>
                            </h2>
                        </div>
                        <button
                            onClick={() => navigate('/shop')}
                            className="hidden sm:inline-flex items-center gap-1.5 text-sm font-bold text-neutral-700 hover:text-black transition-colors"
                        >
                            <span>Tout explorer</span>
                            <ArrowRight className="w-4 h-4" />
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 md:grid-rows-2 gap-4 md:h-[520px]">
                        <div
                            onClick={() => navigate('/shop?category=Mobile')}
                            className="md:col-span-2 md:row-span-2 relative overflow-hidden group rounded-3xl bg-black text-white cursor-pointer min-h-[290px]"
                        >
                            <img
                                src="https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900&q=80"
                                className="absolute inset-0 w-full h-full object-cover opacity-70 group-hover:scale-105 transition-transform duration-700"
                                alt="High Tech"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                            <div className="absolute inset-x-0 bottom-0 p-8">
                                <span className="inline-block text-[10px] font-bold uppercase tracking-widest bg-white/20 backdrop-blur-md px-3 py-1 rounded-full mb-3">
                                    Tech & Mobiles
                                </span>
                                <h3 className="text-3xl font-display font-bold mb-2">High Tech</h3>
                                <p className="text-neutral-300 text-sm mb-5 max-w-sm">
                                    Smartphones, audio et accessoires nouvelle génération livrés chez vous.
                                </p>
                                <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-black text-xs font-bold group-hover:bg-primary-600 group-hover:text-white transition-colors">
                                    Découvrir <ArrowRight className="w-3.5 h-3.5" />
                                </span>
                            </div>
                        </div>

                        <div
                            onClick={() => navigate('/shop?category=Mode')}
                            className="md:col-span-1 md:row-span-2 relative overflow-hidden group rounded-3xl bg-[#F2F2F0] cursor-pointer min-h-[250px]"
                        >
                            <img
                                src="https://images.unsplash.com/photo-1507680436348-1dc881270875?w=600&q=80"
                                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                                alt="Mode"
                            />
                            <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/65" />
                            <div className="absolute inset-0 p-6 flex flex-col justify-between text-white">
                                <div>
                                    <span className="text-[10px] font-bold uppercase tracking-widest opacity-80">Nouvelle Saison</span>
                                    <h3 className="text-2xl font-display font-bold mt-1">Mode & Style</h3>
                                </div>
                                <span className="inline-flex items-center gap-1.5 text-xs font-bold">
                                    Explorer <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                                </span>
                            </div>
                        </div>

                        <div
                            onClick={() => navigate('/shop?category=Audio')}
                            className="md:col-span-1 bg-primary-50 hover:bg-primary-100/80 rounded-3xl flex flex-col justify-center items-center text-center p-7 group cursor-pointer transition-colors"
                        >
                            <div className="w-12 h-12 rounded-2xl bg-primary-600 text-white flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-lg shadow-primary-500/25">
                                <Headphones className="w-6 h-6" />
                            </div>
                            <h3 className="font-display font-bold text-lg text-primary-900">Audio & Son</h3>
                            <p className="text-primary-700/80 text-xs font-medium mt-1">Casques & écouteurs</p>
                        </div>

                        <div
                            onClick={() => navigate('/shop')}
                            className="md:col-span-1 bg-amber-50 hover:bg-amber-100/80 rounded-3xl flex flex-col justify-center items-center text-center p-7 group cursor-pointer transition-colors"
                        >
                            <div className="w-12 h-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-lg shadow-amber-500/25">
                                <Star className="w-6 h-6" />
                            </div>
                            <h3 className="font-display font-bold text-lg text-amber-950">Best Sellers</h3>
                            <p className="text-amber-800/80 text-xs font-medium mt-1">Les préférés de nos clients</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* 8. VALUE PROPOSITION + VENDOR CTA */}
            <section id="avantages" className="py-20 bg-[#FAFAFA] border-t border-neutral-100">
                <div className="container mx-auto">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-14">
                        {[
                            {
                                icon: <ShieldCheck className="w-6 h-6" />,
                                title: "Achats 100% Sécurisés",
                                desc: "Paiement vérifié via Wave, Orange Money ou en espèces à la livraison. Votre commande est protégée."
                            },
                            {
                                icon: <TrendingUp className="w-6 h-6" />,
                                title: "Meilleurs Prix Locaux",
                                desc: "Accès direct aux meilleurs commerçants et boutiques du Sénégal sans frais cachés."
                            },
                            {
                                icon: <Truck className="w-6 h-6" />,
                                title: "Livraison Express",
                                desc: "Suivi en temps réel de votre commande depuis votre espace personnel, livré en 24h à 48h."
                            }
                        ].map((item, i) => (
                            <div
                                key={i}
                                className="bg-white rounded-3xl p-8 border border-neutral-200/70 shadow-sm hover:shadow-md transition-shadow"
                            >
                                <div className="w-12 h-12 bg-neutral-950 text-white rounded-2xl flex items-center justify-center mb-5">
                                    {item.icon}
                                </div>
                                <h3 className="font-display text-xl font-bold text-neutral-950 mb-2">{item.title}</h3>
                                <p className="text-neutral-500 text-sm leading-relaxed">{item.desc}</p>
                            </div>
                        ))}
                    </div>

                    {/* Vendor Banner CTA */}
                    <div className="rounded-3xl bg-neutral-950 text-white p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden">
                        <div className="pointer-events-none absolute -right-20 -top-20 w-72 h-72 rounded-full bg-primary-600/25 blur-3xl" />
                        <div className="relative z-10 text-center md:text-left max-w-xl">
                            <span className="inline-block text-[11px] font-extrabold uppercase tracking-widest text-primary-400 mb-2">
                                Espace Vendeur Jaay-Ma
                            </span>
                            <h3 className="text-2xl sm:text-3xl font-display font-bold mb-2">
                                Vous avez une boutique au Sénégal ?
                            </h3>
                            <p className="text-neutral-400 text-sm sm:text-base">
                                Créez votre boutique en quelques minutes, gérez vos commandes en temps réel et touchez des milliers de clients.
                            </p>
                        </div>
                        <button
                            onClick={() => navigate('/signup')}
                            className="relative z-10 shrink-0 px-8 py-4 rounded-full bg-white text-black font-bold text-sm hover:bg-neutral-100 transition-colors shadow-xl flex items-center gap-2"
                        >
                            <span>Devenir vendeur</span>
                            <ArrowRight className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </section>

            {/* Quick View Modal */}
            <QuickViewModal
                product={quickViewProduct}
                onClose={() => setQuickViewProduct(null)}
                isFavorite={quickViewProduct ? favorites.some(f => f.id === quickViewProduct.id) : false}
                onToggleFavorite={toggleFavorite}
                onAddToCart={addToCart}
                formatPrice={formatPrice}
            />
        </div>
    );
};

export default LandingPage;
