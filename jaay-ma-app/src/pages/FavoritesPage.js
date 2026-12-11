import React from 'react';
import { Heart, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { getAssetUrl } from '../utils/assetUtils';
import { Button } from '../components/ui/core';
import { useNavigate } from 'react-router-dom';

const FavoritesPage = ({ favorites = [], toggleFavorite, addToCart, setSelectedProduct, formatPrice }) => {
    const navigate = useNavigate();

    const displayPrice = (amount) => {
        if (formatPrice) return formatPrice(amount);
        return `${new Intl.NumberFormat('fr-SN', { maximumFractionDigits: 0 }).format(Math.round(amount || 0))} FCFA`;
    };

    if (favorites.length === 0) {
        return (
            <div className="pt-28 pb-20 min-h-screen bg-[#FAFAFA] px-4">
                <div className="flex flex-col items-center justify-center text-center max-w-md mx-auto py-20 px-6 bg-white rounded-3xl border border-neutral-200 border-dashed">
                    <div className="w-16 h-16 rounded-full bg-neutral-100 flex items-center justify-center mb-5">
                        <Heart className="w-8 h-8 text-neutral-400" />
                    </div>
                    <h2 className="text-2xl font-display font-bold text-neutral-900 mb-2">Aucun favori</h2>
                    <p className="text-sm text-neutral-500 mb-7">
                        Enregistrez vos articles préférés en cliquant sur le cœur pour les retrouver facilement ici.
                    </p>
                    <Button onClick={() => navigate('/shop')} variant="primary" className="rounded-full px-8">
                        Découvrir le catalogue
                        <ArrowRight className="w-4 h-4" />
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="pt-28 pb-20 min-h-screen bg-[#FAFAFA] animate-fade-in">
            <div className="container mx-auto">
                <div className="mb-10">
                    <span className="text-xs font-bold uppercase tracking-widest text-primary-600 block mb-1">
                        Liste de souhaits
                    </span>
                    <h1 className="text-3xl sm:text-4xl font-display font-bold text-neutral-950 tracking-tight">
                        Vos Favoris
                    </h1>
                    <p className="text-sm text-neutral-500 mt-1">
                        {favorites.length} {favorites.length > 1 ? 'articles enregistrés' : 'article enregistré'}
                    </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {favorites.map((product) => (
                        <div
                            key={product.id}
                            onClick={() => {
                                if (setSelectedProduct) setSelectedProduct(product);
                                navigate(`/product/${product.id}`);
                            }}
                            className="group cursor-pointer bg-white rounded-3xl border border-neutral-100 hover:border-neutral-200 hover:shadow-xl hover:shadow-black/5 transition-all duration-300 overflow-hidden flex flex-col"
                        >
                            <div className="aspect-[4/5] bg-neutral-100 overflow-hidden relative">
                                <img
                                    src={product.image ? getAssetUrl(product.image) : "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80"}
                                    alt={product.name}
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                                />

                                <button
                                    className="absolute top-3 right-3 z-10 w-9 h-9 bg-white/90 backdrop-blur-sm rounded-full hover:bg-red-50 transition-colors shadow-sm flex items-center justify-center group/btn"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        toggleFavorite(product);
                                    }}
                                    title="Retirer des favoris"
                                    aria-label="Retirer des favoris"
                                >
                                    <Trash2 className="w-4 h-4 text-red-500 group-hover/btn:scale-110 transition-transform" />
                                </button>
                            </div>

                            <div className="p-4 flex-1 flex flex-col justify-between">
                                <div>
                                    <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 mb-0.5 truncate">
                                        {typeof product.category === 'string' ? product.category : (product.category?.name || 'Catégorie')}
                                    </p>
                                    <h3 className="font-bold text-base text-neutral-900 leading-snug group-hover:text-primary-600 transition-colors line-clamp-2">
                                        {product.name}
                                    </h3>
                                </div>
                                <div className="mt-4 pt-3 border-t border-neutral-100 flex items-center justify-between gap-2">
                                    <p className="font-display font-extrabold text-base text-neutral-950 whitespace-nowrap">
                                        {displayPrice(product.price)}
                                    </p>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            addToCart(product, 1);
                                        }}
                                        className="px-3.5 py-2 rounded-full bg-black text-white text-xs font-bold hover:bg-neutral-800 transition-colors inline-flex items-center gap-1.5 shrink-0"
                                    >
                                        <ShoppingBag className="w-3.5 h-3.5" />
                                        <span>Ajouter</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default FavoritesPage;
