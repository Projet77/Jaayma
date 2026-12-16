import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    X,
    ShoppingBag,
    Heart,
    Plus,
    Minus,
    Star,
    Zap,
    ArrowUpRight,
    CheckCircle2,
    Truck,
    ShieldCheck
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getAssetUrl } from '../../utils/assetUtils';

const QuickViewModal = ({
    product,
    onClose,
    isFavorite = false,
    onToggleFavorite,
    onAddToCart,
    formatPrice
}) => {
    const navigate = useNavigate();
    const [quantity, setQuantity] = useState(1);
    const [activeImg, setActiveImg] = useState(0);

    useEffect(() => {
        setQuantity(1);
        setActiveImg(0);
    }, [product]);

    useEffect(() => {
        if (!product) return;
        const onKeyDown = (e) => {
            if (e.key === 'Escape') onClose();
        };
        document.body.style.overflow = 'hidden';
        window.addEventListener('keydown', onKeyDown);
        return () => {
            document.body.style.overflow = '';
            window.removeEventListener('keydown', onKeyDown);
        };
    }, [product, onClose]);

    const images = useMemo(() => {
        if (!product) return [];
        const raw = Array.isArray(product.images) && product.images.length > 0
            ? product.images
            : product.image
                ? [product.image]
                : [];
        return [...new Set(raw.filter(Boolean))];
    }, [product]);

    const displayPrice = (amount) => {
        if (formatPrice) return formatPrice(amount);
        return `${new Intl.NumberFormat('fr-SN', { maximumFractionDigits: 0 }).format(Math.round(amount || 0))} FCFA`;
    };

    if (!product) return null;

    const outOfStock = product.inStock === false || product.stock === 0;
    const maxStock = product.stock > 0 ? product.stock : 99;
    const oldPrice = product.originalPrice || product.oldPrice;
    const hasDiscount = oldPrice && oldPrice > product.price;

    return (
        <AnimatePresence>
            {product && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/55 backdrop-blur-sm"
                    />

                    {/* Modal Card */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.94, y: 16 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 12 }}
                        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                        className="relative z-10 w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12 max-h-[90vh]"
                    >
                        <button
                            onClick={onClose}
                            className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-white/90 hover:bg-black hover:text-white text-neutral-700 shadow-md flex items-center justify-center transition-colors"
                            aria-label="Fermer l'aperçu"
                        >
                            <X className="w-4 h-4" />
                        </button>

                        {/* Left Image Gallery */}
                        <div className="md:col-span-6 bg-[#F6F5F1] p-5 flex flex-col justify-between">
                            <div className="aspect-square rounded-2xl overflow-hidden bg-white border border-neutral-100 relative">
                                <img
                                    src={getAssetUrl(images[activeImg] || product.image)}
                                    alt={product.name}
                                    className="w-full h-full object-cover"
                                />
                                {hasDiscount && (
                                    <span className="absolute top-3 left-3 bg-rose-600 text-white text-xs font-extrabold px-3 py-1 rounded-full">
                                        -{Math.round(((oldPrice - product.price) / oldPrice) * 100)}%
                                    </span>
                                )}
                            </div>

                            {images.length > 1 && (
                                <div className="flex gap-2.5 mt-3 overflow-x-auto no-scrollbar">
                                    {images.map((img, idx) => (
                                        <button
                                            key={idx}
                                            onClick={() => setActiveImg(idx)}
                                            className={`w-16 h-16 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                                                activeImg === idx ? 'border-black' : 'border-transparent opacity-60 hover:opacity-100'
                                            }`}
                                        >
                                            <img src={getAssetUrl(img)} alt="" className="w-full h-full object-cover" />
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Right Product Info */}
                        <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between overflow-y-auto">
                            <div className="space-y-4">
                                <div className="flex flex-wrap items-center gap-2 pr-8">
                                    <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-neutral-100 text-neutral-700">
                                        {product.category || 'Catalogue'}
                                    </span>
                                    {!outOfStock ? (
                                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                                            <CheckCircle2 className="w-3 h-3" /> En stock
                                        </span>
                                    ) : (
                                        <span className="text-[11px] font-bold text-red-700 bg-red-50 px-2.5 py-1 rounded-full">
                                            Épuisé
                                        </span>
                                    )}
                                </div>

                                <div>
                                    {product.brand && (
                                        <p className="text-xs font-bold uppercase tracking-widest text-neutral-400 mb-1">
                                            {product.brand}
                                        </p>
                                    )}
                                    <h2 className="text-2xl sm:text-3xl font-display font-bold text-neutral-950 leading-tight">
                                        {product.name}
                                    </h2>
                                </div>

                                {product.rating > 0 && (
                                    <div className="flex items-center gap-1.5 text-xs">
                                        <div className="flex text-amber-400">
                                            {[1, 2, 3, 4, 5].map((s) => (
                                                <Star key={s} className={`w-3.5 h-3.5 ${s <= Math.round(product.rating) ? 'fill-current' : 'text-neutral-200'}`} />
                                            ))}
                                        </div>
                                        <span className="font-bold text-neutral-900">{product.rating.toFixed(1)}</span>
                                        <span className="text-neutral-400">({product.reviews || 0} avis)</span>
                                    </div>
                                )}

                                <div className="flex items-baseline gap-3 pt-1">
                                    <span className="text-2xl sm:text-3xl font-display font-extrabold text-neutral-950 tabular-nums">
                                        {displayPrice(product.price)}
                                    </span>
                                    {hasDiscount && (
                                        <span className="text-sm text-neutral-400 line-through tabular-nums">
                                            {displayPrice(oldPrice)}
                                        </span>
                                    )}
                                </div>

                                <p className="text-sm text-neutral-600 leading-relaxed line-clamp-4">
                                    {product.description || "Article sélectionné avec soin sur Jaay-Ma. Livraison rapide partout au Sénégal et paiement sécurisé."}
                                </p>

                                <div className="grid grid-cols-2 gap-2.5 pt-1 text-xs">
                                    <div className="flex items-center gap-2 p-2.5 rounded-xl bg-neutral-50 text-neutral-700 font-semibold">
                                        <Truck className="w-4 h-4 text-emerald-600 shrink-0" />
                                        <span>Livraison 24–48h</span>
                                    </div>
                                    <div className="flex items-center gap-2 p-2.5 rounded-xl bg-neutral-50 text-neutral-700 font-semibold">
                                        <ShieldCheck className="w-4 h-4 text-primary-600 shrink-0" />
                                        <span>Wave • OM • Cash</span>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-3 pt-6 mt-6 border-t border-neutral-100">
                                <div className="flex items-center gap-2.5">
                                    <div className="flex items-center border border-neutral-200 rounded-full p-1 bg-neutral-50 h-12">
                                        <button
                                            onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                            disabled={quantity <= 1 || outOfStock}
                                            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white disabled:opacity-30"
                                        >
                                            <Minus className="w-3.5 h-3.5" />
                                        </button>
                                        <span className="w-8 text-center font-bold text-sm">{quantity}</span>
                                        <button
                                            onClick={() => setQuantity(Math.min(maxStock, quantity + 1))}
                                            disabled={quantity >= maxStock || outOfStock}
                                            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white disabled:opacity-30"
                                        >
                                            <Plus className="w-3.5 h-3.5" />
                                        </button>
                                    </div>

                                    <button
                                        disabled={outOfStock}
                                        onClick={() => {
                                            if (onAddToCart) onAddToCart(product, quantity);
                                            onClose();
                                        }}
                                        className="flex-1 h-12 rounded-full bg-black hover:bg-neutral-800 text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-40"
                                    >
                                        <ShoppingBag className="w-4 h-4" />
                                        <span>{outOfStock ? 'Indisponible' : 'Ajouter'}</span>
                                    </button>

                                    {onToggleFavorite && (
                                        <button
                                            onClick={() => onToggleFavorite(product)}
                                            className={`w-12 h-12 rounded-full border flex items-center justify-center transition-colors shrink-0 ${
                                                isFavorite ? 'bg-rose-50 border-rose-200 text-rose-500' : 'border-neutral-200 hover:border-black'
                                            }`}
                                            aria-label="Favori"
                                        >
                                            <Heart className={`w-5 h-5 ${isFavorite ? 'fill-rose-500 text-rose-500' : ''}`} />
                                        </button>
                                    )}
                                </div>

                                {!outOfStock && (
                                    <button
                                        onClick={() => {
                                            if (onAddToCart) onAddToCart(product, quantity, { silent: true });
                                            onClose();
                                            navigate('/checkout');
                                        }}
                                        className="w-full py-3 rounded-full bg-primary-600 hover:bg-primary-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-md shadow-primary-600/20"
                                    >
                                        <Zap className="w-3.5 h-3.5" />
                                        <span>Acheter maintenant</span>
                                    </button>
                                )}

                                <button
                                    onClick={() => {
                                        onClose();
                                        navigate(`/product/${product.id}`);
                                    }}
                                    className="w-full py-2 text-xs font-bold text-neutral-500 hover:text-black flex items-center justify-center gap-1 transition-colors"
                                >
                                    <span>Voir la fiche complète & avis</span>
                                    <ArrowUpRight className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default QuickViewModal;
