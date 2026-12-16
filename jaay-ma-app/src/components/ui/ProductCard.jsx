import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, ShoppingBag, Eye, Star, Check } from 'lucide-react';
import { getAssetUrl } from '../../utils/assetUtils';

const ProductCard = ({
    product,
    isFavorite = false,
    onToggleFavorite,
    onAddToCart,
    onQuickView,
    onOpenProduct,
    formatPrice,
    className = ''
}) => {
    const [justAdded, setJustAdded] = useState(false);

    if (!product) return null;

    const primaryImg = getAssetUrl(product.image || product.images?.[0]);
    const secondaryImg =
        Array.isArray(product.images) && product.images.length > 1 && product.images[1] !== product.image
            ? getAssetUrl(product.images[1])
            : null;

    const outOfStock = product.inStock === false || product.stock === 0;
    const oldPrice = product.originalPrice || product.oldPrice;
    const hasDiscount = oldPrice && oldPrice > product.price;
    const discountPct = hasDiscount ? Math.round(((oldPrice - product.price) / oldPrice) * 100) : 0;

    const displayPrice = (amount) => {
        if (formatPrice) return formatPrice(amount);
        return `${new Intl.NumberFormat('fr-SN', { maximumFractionDigits: 0 }).format(Math.round(amount || 0))} FCFA`;
    };

    const handleQuickAdd = (e) => {
        e.stopPropagation();
        if (outOfStock || !onAddToCart) return;
        onAddToCart(product, 1);
        setJustAdded(true);
        setTimeout(() => setJustAdded(false), 1200);
    };

    return (
        <motion.article
            layout
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.3 }}
            onClick={() => onOpenProduct && onOpenProduct(product)}
            className={`group cursor-pointer bg-white rounded-[1.5rem] border border-neutral-200/70 hover:border-neutral-300 hover:shadow-2xl hover:shadow-black/[0.06] transition-all duration-500 overflow-hidden flex flex-col ${className}`}
        >
            {/* Image Container */}
            <div className="relative aspect-[4/5] bg-[#F5F4F0] overflow-hidden">
                <img
                    src={primaryImg}
                    alt={product.name}
                    loading="lazy"
                    className={`w-full h-full object-cover transition-all duration-700 ease-out ${
                        secondaryImg ? 'group-hover:opacity-0 group-hover:scale-105' : 'group-hover:scale-105'
                    } ${outOfStock ? 'opacity-60 grayscale' : ''}`}
                />

                {/* Dual-image hover swap */}
                {secondaryImg && (
                    <img
                        src={secondaryImg}
                        alt={`${product.name} vue alternative`}
                        loading="lazy"
                        className={`absolute inset-0 w-full h-full object-cover opacity-0 scale-105 group-hover:opacity-100 group-hover:scale-100 transition-all duration-700 ease-out ${
                            outOfStock ? 'grayscale' : ''
                        }`}
                    />
                )}

                {/* Top Left Badges */}
                <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5">
                    {outOfStock ? (
                        <span className="bg-neutral-950/90 backdrop-blur-sm text-white text-[10px] font-bold px-2.5 py-1 uppercase tracking-wider rounded-full">
                            Épuisé
                        </span>
                    ) : (
                        <>
                            {hasDiscount && (
                                <span className="bg-rose-600 text-white text-[11px] font-extrabold px-2.5 py-1 rounded-full shadow-sm tracking-tight">
                                    -{discountPct}%
                                </span>
                            )}
                            {(product.isFeatured || product.is_featured) && (
                                <span className="bg-white/95 backdrop-blur-md text-neutral-950 text-[10px] font-bold px-2.5 py-1 uppercase tracking-wider rounded-full shadow-sm">
                                    Populaire
                                </span>
                            )}
                            {product.stock > 0 && product.stock <= 5 && !hasDiscount && (
                                <span className="bg-amber-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-full shadow-sm">
                                    Plus que {product.stock}
                                </span>
                            )}
                        </>
                    )}
                </div>

                {/* Top Right Floating Action Stack */}
                <div className="absolute top-3 right-3 z-10 flex flex-col gap-2">
                    {onToggleFavorite && (
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                onToggleFavorite(product);
                            }}
                            className={`w-9 h-9 rounded-full backdrop-blur-md shadow-sm flex items-center justify-center transition-all duration-200 hover:scale-110 active:scale-95 ${
                                isFavorite
                                    ? 'bg-rose-50 text-rose-500 ring-1 ring-rose-200'
                                    : 'bg-white/90 hover:bg-white text-neutral-700'
                            }`}
                            aria-label={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
                            title={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
                        >
                            <Heart className={`w-4 h-4 ${isFavorite ? 'fill-rose-500 text-rose-500' : ''}`} />
                        </button>
                    )}

                    {onQuickView && (
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                onQuickView(product);
                            }}
                            className="w-9 h-9 rounded-full bg-white/90 hover:bg-black hover:text-white text-neutral-700 backdrop-blur-md shadow-sm flex items-center justify-center transition-all duration-200 sm:opacity-0 sm:translate-x-2 sm:group-hover:opacity-100 sm:group-hover:translate-x-0 hover:scale-110 active:scale-95"
                            aria-label="Aperçu rapide"
                            title="Aperçu rapide"
                        >
                            <Eye className="w-4 h-4" />
                        </button>
                    )}
                </div>

                {/* Desktop Hover Quick Add Bar */}
                {!outOfStock && onAddToCart && (
                    <div className="hidden sm:block absolute inset-x-3 bottom-3 z-10 translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 ease-out">
                        <button
                            onClick={handleQuickAdd}
                            className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-xl backdrop-blur-md transition-all active:scale-[0.98] ${
                                justAdded
                                    ? 'bg-emerald-600 text-white'
                                    : 'bg-neutral-950/90 hover:bg-black text-white'
                            }`}
                        >
                            {justAdded ? (
                                <>
                                    <Check className="w-4 h-4" />
                                    <span>Ajouté au panier</span>
                                </>
                            ) : (
                                <>
                                    <ShoppingBag className="w-3.5 h-3.5" />
                                    <span>Ajouter au panier</span>
                                </>
                            )}
                        </button>
                    </div>
                )}
            </div>

            {/* Card Body */}
            <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                    <div className="flex items-center justify-between gap-2 mb-1">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 truncate">
                            {product.brand || (typeof product.category === 'string' ? product.category : (product.category?.name || 'Jaay-Ma'))}
                        </p>
                        {product.rating > 0 && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-neutral-700 bg-amber-50 px-1.5 py-0.5 rounded-md shrink-0">
                                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                                {product.rating.toFixed(1)}
                            </span>
                        )}
                    </div>

                    <h3 className="font-bold text-[15px] text-neutral-900 leading-snug line-clamp-2 group-hover:text-primary-600 transition-colors">
                        {product.name}
                    </h3>
                </div>

                <div className="mt-3 pt-3 border-t border-neutral-100 flex items-center justify-between gap-2">
                    <div className="flex flex-col">
                        <span className="font-display font-extrabold text-base text-neutral-950 tabular-nums whitespace-nowrap">
                            {displayPrice(product.price)}
                        </span>
                        {hasDiscount && (
                            <span className="text-[11px] text-neutral-400 line-through tabular-nums">
                                {displayPrice(oldPrice)}
                            </span>
                        )}
                    </div>

                    {/* Mobile Always-Accessible Quick Add */}
                    {!outOfStock && onAddToCart && (
                        <button
                            onClick={handleQuickAdd}
                            className={`sm:hidden w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-all active:scale-90 ${
                                justAdded ? 'bg-emerald-600 text-white' : 'bg-black text-white'
                            }`}
                            aria-label="Ajouter au panier"
                        >
                            {justAdded ? <Check className="w-4 h-4" /> : <ShoppingBag className="w-4 h-4" />}
                        </button>
                    )}
                </div>
            </div>
        </motion.article>
    );
};

export default ProductCard;
