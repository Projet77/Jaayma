import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShoppingBag, Plus, Minus, Trash2, ArrowRight, ShieldCheck, Truck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getAssetUrl } from '../../utils/assetUtils';

const CartDrawer = ({
    isOpen,
    onClose,
    cart = [],
    cartTotal = 0,
    cartItemsCount = 0,
    updateCartQuantity,
    removeFromCart,
    formatPrice,
}) => {
    const navigate = useNavigate();

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape' && isOpen) onClose();
        };
        if (isOpen) {
            document.body.style.overflow = 'hidden';
            window.addEventListener('keydown', handleKeyDown);
        } else {
            document.body.style.overflow = '';
        }
        return () => {
            document.body.style.overflow = '';
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen, onClose]);

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/45 backdrop-blur-sm z-[80]"
                    />

                    {/* Drawer Panel */}
                    <motion.aside
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ type: 'spring', damping: 28, stiffness: 260 }}
                        className="fixed top-0 right-0 bottom-0 w-full max-w-md bg-white z-[90] shadow-2xl flex flex-col"
                    >
                        {/* Header */}
                        <div className="px-6 py-5 border-b border-neutral-100 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-neutral-100 flex items-center justify-center">
                                    <ShoppingBag className="w-5 h-5 text-black" />
                                </div>
                                <div>
                                    <h2 className="font-display font-bold text-lg text-neutral-900 leading-tight">
                                        Votre Panier
                                    </h2>
                                    <p className="text-xs text-neutral-500 font-medium">
                                        {cartItemsCount} {cartItemsCount > 1 ? 'articles' : 'article'}
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={onClose}
                                className="p-2 rounded-full text-neutral-400 hover:text-black hover:bg-neutral-100 transition-colors"
                                aria-label="Fermer le panier"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Free shipping banner */}
                        {cart.length > 0 && (
                            <div className="px-6 py-2.5 bg-emerald-50/70 border-b border-emerald-100 flex items-center gap-2 text-xs font-semibold text-emerald-800">
                                <Truck className="w-4 h-4 text-emerald-600 shrink-0" />
                                <span>Livraison rapide offerte partout au Sénégal</span>
                            </div>
                        )}

                        {/* Items List */}
                        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
                            {cart.length === 0 ? (
                                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                                    <div className="w-20 h-20 rounded-full bg-neutral-100 flex items-center justify-center mb-5">
                                        <ShoppingBag className="w-9 h-9 text-neutral-300" />
                                    </div>
                                    <h3 className="font-display font-bold text-xl text-neutral-900 mb-2">
                                        Votre panier est vide
                                    </h3>
                                    <p className="text-sm text-neutral-500 max-w-xs mb-6">
                                        Explorez nos nouveautés et ajoutez vos produits préférés en un clic.
                                    </p>
                                    <button
                                        onClick={() => {
                                            onClose();
                                            navigate('/shop');
                                        }}
                                        className="px-6 py-3 rounded-full bg-black text-white text-sm font-bold hover:bg-neutral-800 transition-colors"
                                    >
                                        Découvrir la boutique
                                    </button>
                                </div>
                            ) : (
                                <AnimatePresence initial={false}>
                                    {cart.map((item) => (
                                        <motion.div
                                            key={item.product.id}
                                            layout
                                            initial={{ opacity: 0, y: 12 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, x: 40 }}
                                            className="flex gap-4 p-3.5 rounded-2xl border border-neutral-100 bg-neutral-50/50 hover:border-neutral-200 transition-colors"
                                        >
                                            <img
                                                src={getAssetUrl(item.product.image)}
                                                alt={item.product.name}
                                                onClick={() => {
                                                    onClose();
                                                    navigate(`/product/${item.product.id}`);
                                                }}
                                                className="w-20 h-20 rounded-xl object-cover bg-white border border-neutral-100 shrink-0 cursor-pointer"
                                            />
                                            <div className="flex-1 min-w-0 flex flex-col justify-between">
                                                <div className="flex items-start justify-between gap-2">
                                                    <div className="min-w-0">
                                                        <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 truncate">
                                                            {item.product.brand || 'Jaay-Ma'}
                                                        </p>
                                                        <h4
                                                            onClick={() => {
                                                                onClose();
                                                                navigate(`/product/${item.product.id}`);
                                                            }}
                                                            className="font-bold text-sm text-neutral-900 truncate cursor-pointer hover:text-primary-600 transition-colors"
                                                        >
                                                            {item.product.name}
                                                        </h4>
                                                    </div>
                                                    <button
                                                        onClick={() => removeFromCart(item.product.id)}
                                                        className="p-1 text-neutral-400 hover:text-red-500 transition-colors"
                                                        aria-label="Retirer l'article"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>

                                                <div className="flex items-center justify-between mt-2">
                                                    <div className="flex items-center bg-white border border-neutral-200 rounded-full p-0.5">
                                                        <button
                                                            onClick={() => updateCartQuantity(item.product.id, item.quantity - 1)}
                                                            disabled={item.quantity <= 1}
                                                            className="w-7 h-7 rounded-full flex items-center justify-center text-neutral-600 hover:bg-neutral-100 disabled:opacity-30 transition-colors"
                                                        >
                                                            <Minus className="w-3.5 h-3.5" />
                                                        </button>
                                                        <span className="w-7 text-center text-xs font-bold text-neutral-900">
                                                            {item.quantity}
                                                        </span>
                                                        <button
                                                            onClick={() => updateCartQuantity(item.product.id, item.quantity + 1)}
                                                            className="w-7 h-7 rounded-full flex items-center justify-center text-neutral-600 hover:bg-neutral-100 transition-colors"
                                                        >
                                                            <Plus className="w-3.5 h-3.5" />
                                                        </button>
                                                    </div>
                                                    <span className="font-bold text-sm text-neutral-900">
                                                        {formatPrice(item.product.price * item.quantity)}
                                                    </span>
                                                </div>
                                            </div>
                                        </motion.div>
                                    ))}
                                </AnimatePresence>
                            )}
                        </div>

                        {/* Footer */}
                        {cart.length > 0 && (
                            <div className="p-6 border-t border-neutral-100 bg-neutral-50/70 space-y-4">
                                <div className="space-y-1.5">
                                    <div className="flex justify-between text-sm text-neutral-500">
                                        <span>Livraison</span>
                                        <span className="font-semibold text-emerald-600">Gratuite</span>
                                    </div>
                                    <div className="flex justify-between items-baseline">
                                        <span className="font-bold text-base text-neutral-900">Sous-total</span>
                                        <span className="font-display font-extrabold text-2xl text-neutral-900">
                                            {formatPrice(cartTotal)}
                                        </span>
                                    </div>
                                </div>

                                <div className="space-y-2.5">
                                    <button
                                        onClick={() => {
                                            onClose();
                                            navigate('/checkout');
                                        }}
                                        className="w-full py-3.5 px-6 rounded-full bg-black text-white font-bold text-sm hover:bg-neutral-800 transition-all shadow-lg shadow-black/15 flex items-center justify-center gap-2"
                                    >
                                        <span>Commander maintenant</span>
                                        <ArrowRight className="w-4 h-4" />
                                    </button>
                                    <button
                                        onClick={() => {
                                            onClose();
                                            navigate('/cart');
                                        }}
                                        className="w-full py-3 px-6 rounded-full bg-white border border-neutral-200 text-neutral-900 font-bold text-sm hover:border-black transition-colors"
                                    >
                                        Voir le panier & Code promo
                                    </button>
                                </div>

                                <p className="text-[11px] text-center text-neutral-400 flex items-center justify-center gap-1.5">
                                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                                    Wave • Orange Money • Paiement à la livraison
                                </p>
                            </div>
                        )}
                    </motion.aside>
                </>
            )}
        </AnimatePresence>
    );
};

export default CartDrawer;
