import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import {
    ArrowRight,
    ArrowLeft,
    Star,
    TrendingUp,
    ShieldCheck,
    Zap,
    Heart,
    ShoppingBag,
    Truck,
    Sparkles,
    CheckCircle2
} from 'lucide-react';
import { getAssetUrl } from '../utils/assetUtils';
import { Button } from '../components/ui/core';
import { useNavigate } from 'react-router-dom';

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

    // Produits mis en avant ou populaires
    const featuredProducts = products.filter(p => p.isFeatured);
    const popularProducts = featuredProducts.length >= 4 ? featuredProducts.slice(0, 8) : products.slice(0, 8);

    // Catégories uniques présentes
    const categories = [...new Set(products.map(p => p.category).filter(Boolean))];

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

    return (
        <div className="w-full overflow-hidden bg-white">
            {/* 1. HERO SECTION: Clean, Editorial & High-Contrast */}
            <section className="relative min-h-[92vh] w-full flex items-center bg-[#F7F5F0] pt-28 pb-16 overflow-hidden">
                {/* Ambient subtle gradient blobs */}
                <div className="pointer-events-none absolute -top-24 -right-24 w-[520px] h-[520px] rounded-full bg-primary-500/10 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-32 -left-24 w-[480px] h-[480px] rounded-full bg-amber-400/10 blur-3xl" />

                <div className="container mx-auto relative z-10">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                        {/* Left Editorial Copy */}
                        <div className="lg:col-span-7 text-center lg:text-left">
                            <motion.div
                                initial={{ opacity: 0, y: 16 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5 }}
                                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-neutral-200/80 shadow-sm mb-6"
                            >
                                <Sparkles className="w-3.5 h-3.5 text-primary-600" />
                                <span className="text-xs font-bold uppercase tracking-wider text-neutral-700">
                                    Marketplace N°1 au Sénégal
                                </span>
                            </motion.div>

                            <motion.h1
                                initial={{ opacity: 0, y: 24 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                                className="text-5xl sm:text-6xl lg:text-7xl xl:text-[5.25rem] font-display font-bold text-neutral-950 tracking-tight leading-[1.03] mb-6"
                            >
                                Le futur du <br className="hidden sm:inline" />
                                <span className="text-primary-600 italic font-semibold">shopping</span> au Sénégal.
                            </motion.h1>

                            <motion.p
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.65, delay: 0.16 }}
                                className="text-base sm:text-lg text-neutral-600 max-w-xl mx-auto lg:mx-0 leading-relaxed mb-9 font-medium"
                            >
                                Découvrez des produits sélectionnés auprès de vendeurs vérifiés. Payez instantanément avec <strong>Wave</strong>, <strong>Orange Money</strong> ou <strong>à la livraison</strong>.
                            </motion.p>

                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.65, delay: 0.24 }}
                                className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 mb-10"
                            >
                                <Button
                                    size="lg"
                                    className="w-full sm:w-auto rounded-full text-base px-9 py-4 bg-black text-white hover:bg-neutral-800 shadow-xl shadow-black/15"
                                    onClick={() => navigate('/shop')}
                                >
                                    <span>Explorer la boutique</span>
                                    <ArrowRight className="w-4 h-4 ml-1" />
                                </Button>
                                <Button
                                    variant="secondary"
                                    size="lg"
                                    className="w-full sm:w-auto rounded-full text-base px-8 py-4 bg-white border-neutral-200 hover:border-black"
                                    onClick={() => {
                                        const el = document.getElementById('avantages');
                                        if (el) el.scrollIntoView({ behavior: 'smooth' });
                                    }}
                                >
                                    Nos garanties
                                </Button>
                            </motion.div>

                            {/* Micro trust pills */}
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ duration: 0.7, delay: 0.35 }}
                                className="flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2.5 text-xs font-semibold text-neutral-500"
                            >
                                <span className="flex items-center gap-1.5">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Livraison 24h - 48h
                                </span>
                                <span className="flex items-center gap-1.5">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Paiement à la livraison
                                </span>
                                <span className="flex items-center gap-1.5">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Vendeurs vérifiés
                                </span>
                            </motion.div>
                        </div>

                        {/* Right Visual Showcase (Curated Cards) */}
                        <div className="lg:col-span-5 relative hidden sm:block">
                            <div className="grid grid-cols-2 gap-4 items-center">
                                <motion.div
                                    initial={{ opacity: 0, y: 30 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.7, delay: 0.15 }}
                                    onClick={() => popularProducts[0] ? openProduct(popularProducts[0]) : navigate('/shop')}
                                    className="group cursor-pointer rounded-3xl overflow-hidden bg-white p-3 shadow-xl shadow-black/5 border border-neutral-100 hover:-translate-y-1.5 transition-all duration-500"
                                >
                                    <div className="aspect-[4/5] rounded-2xl overflow-hidden bg-neutral-100 mb-3">
                                        <img
                                            src={popularProducts[0]?.image ? getAssetUrl(popularProducts[0].image) : 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&q=80'}
                                            alt={popularProducts[0]?.name || 'Tech'}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                                        />
                                    </div>
                                    <div className="px-1.5 pb-1">
                                        <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                                            {popularProducts[0]?.brand || 'Sélection Tech'}
                                        </p>
                                        <p className="font-bold text-sm text-neutral-900 truncate">
                                            {popularProducts[0]?.name || 'Dernières Innovations'}
                                        </p>
                                        {popularProducts[0] && (
                                            <p className="text-xs font-extrabold text-primary-600 mt-0.5">
                                                {displayPrice(popularProducts[0].price)}
                                            </p>
                                        )}
                                    </div>
                                </motion.div>

                                <div className="space-y-4 mt-10">
                                    <motion.div
                                        initial={{ opacity: 0, y: 30 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.7, delay: 0.28 }}
                                        onClick={() => popularProducts[1] ? openProduct(popularProducts[1]) : navigate('/shop')}
                                        className="group cursor-pointer rounded-3xl overflow-hidden bg-white p-3 shadow-xl shadow-black/5 border border-neutral-100 hover:-translate-y-1.5 transition-all duration-500"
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
                                                <p className="text-xs font-extrabold text-primary-600 mt-0.5">
                                                    {displayPrice(popularProducts[1].price)}
                                                </p>
                                            )}
                                        </div>
                                    </motion.div>

                                    <motion.div
                                        initial={{ opacity: 0, scale: 0.92 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ duration: 0.6, delay: 0.38 }}
                                        className="rounded-2xl bg-black text-white p-4 shadow-xl flex items-center gap-3.5"
                                    >
                                        <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                                            <Truck className="w-5 h-5 text-white" />
                                        </div>
                                        <div>
                                            <p className="font-bold text-sm leading-tight">Livraison Express</p>
                                            <p className="text-xs text-neutral-400">Dakar & Régions</p>
                                        </div>
                                    </motion.div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* SECTION PUBLICITE (Bannières Uploadées depuis l'Admin) */}
            {banners.length > 0 && (
                <section className="bg-white pt-14 pb-4">
                    <div className="container mx-auto">
                        <div className="flex overflow-x-auto gap-6 pb-4 snap-x snap-mandatory no-scrollbar">
                            {banners.map(banner => (
                                <div
                                    key={banner.id}
                                    onClick={() => banner.linkUrl ? window.open(banner.linkUrl, '_blank') : navigate('/shop')}
                                    className="min-w-full md:min-w-[82%] lg:min-w-[65%] snap-center shrink-0 rounded-3xl overflow-hidden shadow-md border border-neutral-100 cursor-pointer group"
                                >
                                    <img
                                        src={getAssetUrl(banner.imageUrl)}
                                        alt="Offre spéciale"
                                        className="w-full h-[240px] sm:h-[320px] md:h-[380px] object-cover transition-transform duration-700 group-hover:scale-105"
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* 2. TICKER: Seamless Infinite Brand Scroll */}
            <section className="py-8 border-y border-neutral-100 bg-white overflow-hidden">
                <div className="flex w-max animate-marquee hover-pause gap-14 items-center">
                    {[...brands, ...brands].map((brand, i) => (
                        <span
                            key={i}
                            className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-neutral-300 hover:text-neutral-900 transition-colors cursor-default select-none"
                        >
                            {brand}
                        </span>
                    ))}
                </div>
            </section>

            {/* 3. POPULAR / TRENDING CAROUSEL */}
            {popularProducts.length > 0 && (
                <section className="py-20 bg-white">
                    <div className="container mx-auto">
                        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                            <div>
                                <span className="text-xs font-bold uppercase tracking-widest text-primary-600 mb-2 block">
                                    Tendances du moment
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
                            {popularProducts.map((product) => {
                                const isFav = favorites.some(f => f.id === product.id);
                                const hasDiscount = product.originalPrice && product.originalPrice > product.price;
                                const discountPct = hasDiscount
                                    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
                                    : 0;

                                return (
                                    <div
                                        key={product.id}
                                        onClick={() => openProduct(product)}
                                        className="min-w-[270px] sm:min-w-[300px] snap-start group cursor-pointer bg-white rounded-3xl border border-neutral-100 hover:border-neutral-200 hover:shadow-xl hover:shadow-black/5 transition-all duration-300 overflow-hidden flex flex-col"
                                    >
                                        <div className="relative aspect-[4/5] bg-neutral-50 overflow-hidden">
                                            <img
                                                src={getAssetUrl(product.image)}
                                                alt={product.name}
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                                            />
                                            {/* Badges */}
                                            <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                                                {hasDiscount && (
                                                    <span className="bg-red-500 text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow-sm">
                                                        -{discountPct}%
                                                    </span>
                                                )}
                                                {product.isFeatured && (
                                                    <span className="bg-white/90 backdrop-blur-sm text-black text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full shadow-sm">
                                                        Populaire
                                                    </span>
                                                )}
                                            </div>

                                            {/* Favorite Button */}
                                            {toggleFavorite && (
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        toggleFavorite(product);
                                                    }}
                                                    className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 backdrop-blur-sm hover:bg-white shadow-sm flex items-center justify-center transition-transform hover:scale-110"
                                                    aria-label="Ajouter aux favoris"
                                                >
                                                    <Heart className={`w-4 h-4 ${isFav ? 'fill-red-500 text-red-500' : 'text-neutral-600'}`} />
                                                </button>
                                            )}

                                            {/* Quick Add */}
                                            {addToCart && product.inStock !== false && (
                                                <div className="absolute inset-x-3 bottom-3 sm:translate-y-3 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100 transition-all duration-300">
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            addToCart(product, 1);
                                                        }}
                                                        className="w-full bg-black/90 hover:bg-black backdrop-blur-md text-white py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-lg"
                                                    >
                                                        <ShoppingBag className="w-3.5 h-3.5" />
                                                        <span>Ajouter au panier</span>
                                                    </button>
                                                </div>
                                            )}
                                        </div>

                                        <div className="p-4 flex-1 flex flex-col justify-between">
                                            <div>
                                                <div className="flex items-center justify-between gap-2 mb-1">
                                                    <p className="text-[11px] text-neutral-400 font-bold uppercase tracking-wider truncate">
                                                        {product.brand || product.category}
                                                    </p>
                                                    {product.rating > 0 && (
                                                        <span className="flex items-center gap-1 text-xs font-bold text-neutral-700">
                                                            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                                                            {product.rating.toFixed(1)}
                                                        </span>
                                                    )}
                                                </div>
                                                <h3 className="font-bold text-base text-neutral-900 leading-snug line-clamp-1 group-hover:text-primary-600 transition-colors">
                                                    {product.name}
                                                </h3>
                                            </div>
                                            <div className="mt-3 flex items-baseline gap-2">
                                                <span className="font-display font-extrabold text-base text-neutral-950">
                                                    {displayPrice(product.price)}
                                                </span>
                                                {hasDiscount && (
                                                    <span className="text-xs text-neutral-400 line-through">
                                                        {displayPrice(product.originalPrice)}
                                                    </span>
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

            {/* 4. CATALOG BY CATEGORY */}
            {categories.length > 0 && (
                <section className="py-20 bg-neutral-50/70 border-y border-neutral-100">
                    <div className="container mx-auto">
                        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-14">
                            <div>
                                <span className="text-xs font-bold uppercase tracking-widest text-neutral-400 mb-2 block">
                                    Sélection par rayon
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
                                            <h3 className="text-xl sm:text-2xl font-display font-bold text-neutral-900">
                                                {category}
                                            </h3>
                                            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-neutral-200/70 text-neutral-600">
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
                                        {products.filter(p => p.category === category).slice(0, 4).map((product) => {
                                            const isFav = favorites.some(f => f.id === product.id);
                                            return (
                                                <div
                                                    key={product.id}
                                                    onClick={() => openProduct(product)}
                                                    className="group cursor-pointer bg-white rounded-3xl border border-neutral-100 hover:border-neutral-200 hover:shadow-xl hover:shadow-black/5 transition-all duration-300 overflow-hidden flex flex-col"
                                                >
                                                    <div className="relative aspect-square bg-[#F8F8F8] overflow-hidden">
                                                        <img
                                                            src={getAssetUrl(product.image)}
                                                            alt={product.name}
                                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                                        />
                                                        {toggleFavorite && (
                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    toggleFavorite(product);
                                                                }}
                                                                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 backdrop-blur-sm hover:bg-white shadow-sm flex items-center justify-center transition-transform hover:scale-110"
                                                                aria-label="Favori"
                                                            >
                                                                <Heart className={`w-4 h-4 ${isFav ? 'fill-red-500 text-red-500' : 'text-neutral-500'}`} />
                                                            </button>
                                                        )}
                                                    </div>
                                                    <div className="p-4 flex-1 flex flex-col justify-between">
                                                        <div>
                                                            <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 mb-0.5 truncate">
                                                                {product.brand || category}
                                                            </p>
                                                            <h4 className="font-bold text-sm text-neutral-900 line-clamp-1 group-hover:text-primary-600 transition-colors">
                                                                {product.name}
                                                            </h4>
                                                        </div>
                                                        <div className="mt-3 pt-3 border-t border-neutral-100 flex items-center justify-between gap-2">
                                                            <span className="font-display font-extrabold text-base text-neutral-950">
                                                                {displayPrice(product.price)}
                                                            </span>
                                                            {addToCart && (
                                                                <button
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        addToCart(product, 1);
                                                                    }}
                                                                    className="w-9 h-9 rounded-full bg-neutral-100 hover:bg-black text-neutral-800 hover:text-white flex items-center justify-center transition-colors shrink-0"
                                                                    title="Ajouter au panier"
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
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* 5. CURATED COLLECTIONS (Interactive Bento Grid) */}
            <section className="py-20 bg-white">
                <div className="container mx-auto">
                    <div className="flex justify-between items-end mb-10">
                        <div>
                            <span className="text-xs font-bold uppercase tracking-widest text-neutral-400 mb-2 block">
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

                    <div className="grid grid-cols-1 md:grid-cols-4 md:grid-rows-2 gap-4 md:h-[540px]">
                        {/* Large Item */}
                        <div
                            onClick={() => navigate('/shop?category=Mobile')}
                            className="md:col-span-2 md:row-span-2 relative overflow-hidden group rounded-3xl bg-black text-white cursor-pointer min-h-[300px]"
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

                        {/* Tall Item */}
                        <div
                            onClick={() => navigate('/shop?category=Mode')}
                            className="md:col-span-1 md:row-span-2 relative overflow-hidden group rounded-3xl bg-[#F2F2F0] cursor-pointer min-h-[260px]"
                        >
                            <img
                                src="https://images.unsplash.com/photo-1507680436348-1dc881270875?w=600&q=80"
                                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                                alt="Mode"
                            />
                            <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/60" />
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

                        {/* Small Items */}
                        <div
                            onClick={() => navigate('/shop?category=Audio')}
                            className="md:col-span-1 bg-primary-50 hover:bg-primary-100/80 rounded-3xl flex flex-col justify-center items-center text-center p-7 group cursor-pointer transition-colors"
                        >
                            <div className="w-12 h-12 rounded-2xl bg-primary-600 text-white flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-lg shadow-primary-500/25">
                                <Zap className="w-6 h-6" />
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

            {/* 6. VALUE PROPOSITION + VENDOR CTA */}
            <section id="avantages" className="py-20 bg-neutral-50 border-t border-neutral-100">
                <div className="container mx-auto">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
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
                                icon: <Zap className="w-6 h-6" />,
                                title: "Livraison Rapide",
                                desc: "Suivi en temps réel de votre commande depuis votre espace personnel, livré en 24h à 48h."
                            }
                        ].map((item, i) => (
                            <div
                                key={i}
                                className="bg-white rounded-3xl p-8 border border-neutral-100 shadow-sm hover:shadow-md transition-shadow"
                            >
                                <div className="w-13 h-13 w-12 h-12 bg-neutral-950 text-white rounded-2xl flex items-center justify-center mb-5">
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
                            <span className="inline-block text-[11px] font-bold uppercase tracking-widest text-primary-400 mb-2">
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
        </div>
    );
};

export default LandingPage;
