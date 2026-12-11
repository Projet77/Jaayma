import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ChevronDown,
    SlidersHorizontal,
    Heart,
    ShoppingBag,
    Search,
    X,
    Star,
    RotateCcw
} from 'lucide-react';
import { getAssetUrl } from '../utils/assetUtils';
import { Button } from '../components/ui/core';
import { useNavigate, useSearchParams } from 'react-router-dom';

const ShopPage = ({
    addToCart,
    setSelectedProduct,
    products = [],
    favorites = [],
    toggleFavorite,
    searchKeyword = '',
    setSearchKeyword,
    formatPrice
}) => {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();

    const urlCategory = searchParams.get('category') || 'Tous';
    const urlSearch = searchParams.get('search') || '';

    const [selectedCategory, setSelectedCategory] = useState(urlCategory);
    const [localSearch, setLocalSearch] = useState(urlSearch || searchKeyword);
    const [sortOption, setSortOption] = useState('Nouveautés');
    const [isSortOpen, setIsSortOpen] = useState(false);
    const [isFiltersOpen, setIsFiltersOpen] = useState(false);

    // Filtres avancés
    const [priceRange, setPriceRange] = useState('ALL'); // ALL, UNDER_25K, 25K_100K, OVER_100K
    const [inStockOnly, setInStockOnly] = useState(false);
    const [selectedBrand, setSelectedBrand] = useState('ALL');

    const [shopProducts, setShopProducts] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    // Synchroniser avec l'URL quand l'utilisateur clique un lien Navbar / Footer
    useEffect(() => {
        setSelectedCategory(urlCategory);
        if (urlSearch !== localSearch && urlSearch) {
            setLocalSearch(urlSearch);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [urlCategory, urlSearch]);

    // Synchroniser si searchKeyword prop change depuis la Navbar
    useEffect(() => {
        if (searchKeyword !== undefined) {
            setLocalSearch(searchKeyword);
        }
    }, [searchKeyword]);

    // Catégories dynamiques combinées avec les standards
    const categoriesList = useMemo(() => {
        const dynamicCats = [...new Set(products.map(p => p.category).filter(Boolean))];
        const baseCats = ['Audio', 'Laptop', 'Mode', 'Gaming', 'Mobile', 'Photo'];
        const merged = [...new Set([...dynamicCats, ...baseCats])];
        return ['Tous', ...merged];
    }, [products]);

    useEffect(() => {
        const fetchShopProducts = async () => {
            setIsLoading(true);
            try {
                const url = `${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/products?`;
                const params = new URLSearchParams();

                if (localSearch.trim()) params.append('search', localSearch.trim());
                if (selectedCategory && selectedCategory !== 'Tous') params.append('category', selectedCategory);

                let apiSort = 'newest';
                if (sortOption === 'Prix croissant') apiSort = 'price_asc';
                if (sortOption === 'Prix décroissant') apiSort = 'price_desc';
                params.append('sort', apiSort);

                const response = await fetch(url + params.toString());
                const data = await response.json();
                setShopProducts(Array.isArray(data) ? data : []);
            } catch (error) {
                console.error("Erreur lors de la récupération des produits", error);
                setShopProducts([]);
            } finally {
                setIsLoading(false);
            }
        };

        fetchShopProducts();
    }, [localSearch, selectedCategory, sortOption]);

    // Marques disponibles dans la liste courante
    const availableBrands = useMemo(() => {
        return ['ALL', ...new Set(shopProducts.map(p => p.brand).filter(Boolean))];
    }, [shopProducts]);

    // Filtrage local supplémentaire (prix, stock, marque)
    const displayedProducts = useMemo(() => {
        return shopProducts.filter((p) => {
            if (inStockOnly && (p.inStock === false || p.stock <= 0)) return false;
            if (selectedBrand !== 'ALL' && p.brand !== selectedBrand) return false;
            if (priceRange === 'UNDER_25K' && p.price >= 25000) return false;
            if (priceRange === '25K_100K' && (p.price < 25000 || p.price > 100000)) return false;
            if (priceRange === 'OVER_100K' && p.price <= 100000) return false;
            return true;
        });
    }, [shopProducts, inStockOnly, selectedBrand, priceRange]);

    const activeAdvancedFiltersCount =
        (priceRange !== 'ALL' ? 1 : 0) +
        (inStockOnly ? 1 : 0) +
        (selectedBrand !== 'ALL' ? 1 : 0);

    const handleCategorySelect = (cat) => {
        setSelectedCategory(cat);
        const nextParams = new URLSearchParams(searchParams);
        if (cat === 'Tous') nextParams.delete('category');
        else nextParams.set('category', cat);
        setSearchParams(nextParams);
    };

    const handleResetAll = () => {
        setSelectedCategory('Tous');
        setLocalSearch('');
        if (setSearchKeyword) setSearchKeyword('');
        setPriceRange('ALL');
        setInStockOnly(false);
        setSelectedBrand('ALL');
        setSortOption('Nouveautés');
        setSearchParams({});
    };

    const displayPrice = (amount) => {
        if (formatPrice) return formatPrice(amount);
        return `${new Intl.NumberFormat('fr-SN', { maximumFractionDigits: 0 }).format(Math.round(amount || 0))} FCFA`;
    };

    return (
        <div className="min-h-screen bg-[#FAFAFA] pt-28 pb-24">
            <div className="container mx-auto">

                {/* Clean Editorial Header */}
                <div className="mb-10">
                    <motion.div
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.45 }}
                        className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-neutral-200/80"
                    >
                        <div>
                            <span className="text-xs font-bold uppercase tracking-widest text-primary-600 mb-2 block">
                                Catalogue Jaay-Ma
                            </span>
                            <h1 className="text-4xl sm:text-5xl md:text-6xl font-display font-bold text-neutral-950 tracking-tight">
                                {selectedCategory === 'Tous' ? 'Toute la Boutique' : selectedCategory}
                            </h1>
                            <p className="mt-3 max-w-lg text-sm sm:text-base text-neutral-500 font-medium leading-relaxed">
                                Qualité vérifiée, paiement flexible (Wave, Orange Money, Livraison) et expédition rapide partout au Sénégal.
                            </p>
                        </div>

                        {/* Inline search box */}
                        <div className="w-full md:w-80">
                            <div className="relative">
                                <Search className="w-4 h-4 text-neutral-400 absolute left-4 top-1/2 -translate-y-1/2" />
                                <input
                                    type="text"
                                    value={localSearch}
                                    onChange={(e) => {
                                        setLocalSearch(e.target.value);
                                        if (setSearchKeyword) setSearchKeyword(e.target.value);
                                    }}
                                    placeholder="Filtrer par nom ou marque..."
                                    className="w-full pl-11 pr-9 py-3 bg-white border border-neutral-200 rounded-full text-sm font-medium focus:outline-none focus:border-black transition-colors shadow-sm"
                                />
                                {localSearch && (
                                    <button
                                        onClick={() => {
                                            setLocalSearch('');
                                            if (setSearchKeyword) setSearchKeyword('');
                                        }}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-neutral-400 hover:text-black hover:bg-neutral-100"
                                    >
                                        <X className="w-3.5 h-3.5" />
                                    </button>
                                )}
                            </div>
                        </div>
                    </motion.div>
                </div>

                {/* Sticky Toolbar */}
                <div className="sticky top-[68px] z-30 bg-[#FAFAFA]/90 backdrop-blur-xl py-3.5 mb-6 border-b border-neutral-200/70">
                    <div className="flex flex-col lg:flex-row justify-between items-stretch lg:items-center gap-4">
                        {/* Categories Pills */}
                        <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0 no-scrollbar">
                            {categoriesList.map((cat) => (
                                <button
                                    key={cat}
                                    onClick={() => handleCategorySelect(cat)}
                                    className={`px-4 py-2 rounded-full text-xs font-bold tracking-wide transition-all whitespace-nowrap ${
                                        selectedCategory.toLowerCase() === cat.toLowerCase()
                                            ? 'bg-black text-white shadow-sm'
                                            : 'bg-white text-neutral-600 hover:text-black border border-neutral-200 hover:border-neutral-400'
                                    }`}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>

                        {/* Actions: Count + Filters + Sort */}
                        <div className="flex items-center justify-between lg:justify-end gap-2.5 shrink-0">
                            <span className="text-xs font-bold text-neutral-400 hidden sm:inline mr-2">
                                {displayedProducts.length} {displayedProducts.length > 1 ? 'produits' : 'produit'}
                            </span>

                            <button
                                onClick={() => setIsFiltersOpen(!isFiltersOpen)}
                                className={`px-4 py-2 rounded-full text-xs font-bold border flex items-center gap-2 transition-all ${
                                    isFiltersOpen || activeAdvancedFiltersCount > 0
                                        ? 'bg-black text-white border-black'
                                        : 'bg-white text-neutral-700 border-neutral-200 hover:border-black'
                                }`}
                            >
                                <SlidersHorizontal className="w-3.5 h-3.5" />
                                <span>Filtres</span>
                                {activeAdvancedFiltersCount > 0 && (
                                    <span className="w-5 h-5 rounded-full bg-primary-500 text-white text-[10px] flex items-center justify-center">
                                        {activeAdvancedFiltersCount}
                                    </span>
                                )}
                            </button>

                            <div className="relative">
                                <button
                                    onClick={() => setIsSortOpen(!isSortOpen)}
                                    className="bg-white rounded-full px-4 py-2 flex items-center gap-2 border border-neutral-200 hover:border-black transition-colors text-xs font-bold text-neutral-700"
                                >
                                    <span>Trier : {sortOption}</span>
                                    <ChevronDown className={`w-3.5 h-3.5 text-neutral-400 transition-transform ${isSortOpen ? 'rotate-180' : ''}`} />
                                </button>

                                <AnimatePresence>
                                    {isSortOpen && (
                                        <motion.div
                                            initial={{ opacity: 0, y: 8, scale: 0.96 }}
                                            animate={{ opacity: 1, y: 0, scale: 1 }}
                                            exit={{ opacity: 0, y: 8, scale: 0.96 }}
                                            transition={{ duration: 0.15 }}
                                            className="absolute right-0 top-full mt-2 w-48 bg-white border border-neutral-100 rounded-2xl shadow-2xl overflow-hidden z-50 p-1.5"
                                        >
                                            {['Nouveautés', 'Prix croissant', 'Prix décroissant'].map(option => (
                                                <button
                                                    key={option}
                                                    onClick={() => {
                                                        setSortOption(option);
                                                        setIsSortOpen(false);
                                                    }}
                                                    className={`w-full text-left px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors ${
                                                        sortOption === option
                                                            ? 'bg-neutral-100 font-bold text-black'
                                                            : 'text-neutral-600 hover:bg-neutral-50 hover:text-black'
                                                    }`}
                                                >
                                                    {option}
                                                </button>
                                            ))}
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        </div>
                    </div>

                    {/* Collapsible Advanced Filters Panel */}
                    <AnimatePresence>
                        {isFiltersOpen && (
                            <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.22 }}
                                className="overflow-hidden"
                            >
                                <div className="mt-4 p-5 bg-white rounded-2xl border border-neutral-200 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-6">
                                    {/* Budget */}
                                    <div>
                                        <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 mb-2.5">Budget</p>
                                        <div className="flex flex-wrap gap-2">
                                            {[
                                                { id: 'ALL', label: 'Tous les prix' },
                                                { id: 'UNDER_25K', label: '< 25 000 FCFA' },
                                                { id: '25K_100K', label: '25k – 100k FCFA' },
                                                { id: 'OVER_100K', label: '> 100 000 FCFA' },
                                            ].map(b => (
                                                <button
                                                    key={b.id}
                                                    onClick={() => setPriceRange(b.id)}
                                                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                                                        priceRange === b.id
                                                            ? 'bg-black text-white border-black'
                                                            : 'bg-neutral-50 text-neutral-600 border-neutral-200 hover:border-neutral-400'
                                                    }`}
                                                >
                                                    {b.label}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Marque */}
                                    <div>
                                        <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 mb-2.5">Marque</p>
                                        <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                                            {availableBrands.map(brand => (
                                                <button
                                                    key={brand}
                                                    onClick={() => setSelectedBrand(brand)}
                                                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                                                        selectedBrand === brand
                                                            ? 'bg-black text-white border-black'
                                                            : 'bg-neutral-50 text-neutral-600 border-neutral-200 hover:border-neutral-400'
                                                    }`}
                                                >
                                                    {brand === 'ALL' ? 'Toutes' : brand}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Disponibilité & Reset */}
                                    <div className="flex flex-col justify-between gap-4">
                                        <div>
                                            <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 mb-2.5">Disponibilité</p>
                                            <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
                                                <input
                                                    type="checkbox"
                                                    checked={inStockOnly}
                                                    onChange={(e) => setInStockOnly(e.target.checked)}
                                                    className="w-4 h-4 rounded border-neutral-300 text-black focus:ring-black"
                                                />
                                                <span className="text-sm font-semibold text-neutral-700">En stock uniquement</span>
                                            </label>
                                        </div>

                                        {activeAdvancedFiltersCount > 0 && (
                                            <button
                                                onClick={() => {
                                                    setPriceRange('ALL');
                                                    setSelectedBrand('ALL');
                                                    setInStockOnly(false);
                                                }}
                                                className="inline-flex items-center gap-1.5 text-xs font-bold text-red-600 hover:underline self-start"
                                            >
                                                <RotateCcw className="w-3.5 h-3.5" />
                                                Effacer les filtres
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Product Grid / Skeletons / Empty State */}
                {isLoading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {[...Array(8)].map((_, idx) => (
                            <div key={idx} className="bg-white rounded-3xl border border-neutral-100 overflow-hidden p-3">
                                <div className="aspect-[4/5] rounded-2xl skeleton mb-4" />
                                <div className="h-3 w-1/3 rounded-full skeleton mb-2" />
                                <div className="h-5 w-3/4 rounded-full skeleton mb-3" />
                                <div className="h-5 w-1/2 rounded-full skeleton" />
                            </div>
                        ))}
                    </div>
                ) : displayedProducts.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-3xl border border-neutral-200 border-dashed max-w-xl mx-auto px-6">
                        <div className="w-16 h-16 rounded-full bg-neutral-100 flex items-center justify-center mx-auto mb-5">
                            <Search className="w-7 h-7 text-neutral-400" />
                        </div>
                        <h2 className="text-2xl font-display font-bold text-neutral-900 mb-2">Aucun produit trouvé</h2>
                        <p className="text-sm text-neutral-500 mb-7">
                            Essayez de modifier vos filtres ou d'explorer une autre catégorie.
                        </p>
                        <Button onClick={handleResetAll} className="bg-black text-white hover:bg-neutral-800 rounded-full px-8">
                            Réinitialiser les filtres
                        </Button>
                    </div>
                ) : (
                    <motion.div
                        layout
                        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
                    >
                        <AnimatePresence mode="popLayout">
                            {displayedProducts.map((product) => {
                                const isFav = favorites.some(f => f.id === product.id);
                                const outOfStock = product.inStock === false || product.stock === 0;
                                const hasDiscount = product.originalPrice && product.originalPrice > product.price;
                                const discountPct = hasDiscount
                                    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
                                    : 0;

                                return (
                                    <motion.div
                                        layout
                                        initial={{ opacity: 0, y: 16 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, scale: 0.95 }}
                                        transition={{ duration: 0.3 }}
                                        key={product.id}
                                        onClick={() => {
                                            if (setSelectedProduct) setSelectedProduct(product);
                                            navigate(`/product/${product.id}`);
                                        }}
                                        className="group cursor-pointer bg-white rounded-3xl border border-neutral-100 hover:border-neutral-200 hover:shadow-xl hover:shadow-black/5 transition-all duration-300 overflow-hidden flex flex-col"
                                    >
                                        <div className="relative aspect-[4/5] bg-neutral-100 overflow-hidden">
                                            <img
                                                src={getAssetUrl(product.image)}
                                                alt={product.name}
                                                className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out ${outOfStock ? 'opacity-60 grayscale' : ''}`}
                                            />

                                            {/* Top Left Badges */}
                                            <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                                                {outOfStock ? (
                                                    <span className="bg-neutral-900 text-white text-[10px] font-bold px-2.5 py-1 uppercase tracking-wider rounded-full">
                                                        Épuisé
                                                    </span>
                                                ) : (
                                                    <>
                                                        {hasDiscount && (
                                                            <span className="bg-red-500 text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow-sm">
                                                                -{discountPct}%
                                                            </span>
                                                        )}
                                                        {(product.isFeatured || product.is_featured) && (
                                                            <span className="bg-white/90 backdrop-blur-sm text-black text-[10px] font-bold px-2.5 py-1 uppercase tracking-wider rounded-full shadow-sm">
                                                                Populaire
                                                            </span>
                                                        )}
                                                    </>
                                                )}
                                            </div>

                                            {/* Favorite Button */}
                                            <button
                                                className="absolute top-3 right-3 z-10 w-9 h-9 bg-white/90 backdrop-blur-sm rounded-full hover:bg-white transition-all shadow-sm flex items-center justify-center hover:scale-110"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    toggleFavorite(product);
                                                }}
                                                aria-label="Ajouter aux favoris"
                                            >
                                                <Heart className={`w-4 h-4 ${isFav ? 'fill-red-500 text-red-500' : 'text-neutral-600'}`} />
                                            </button>

                                            {/* Quick Add Overlay (Desktop hover) */}
                                            {!outOfStock && (
                                                <div className="hidden sm:block absolute inset-x-3 bottom-3 translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            addToCart(product, 1);
                                                        }}
                                                        className="w-full bg-black/90 hover:bg-black backdrop-blur-md text-white py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-xl"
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
                                                    <p className="text-[11px] text-neutral-400 uppercase tracking-wider font-bold truncate">
                                                        {product.brand || (typeof product.category === 'string' ? product.category : (product.category?.name || 'Général'))}
                                                    </p>
                                                    {product.rating > 0 && (
                                                        <span className="flex items-center gap-1 text-xs font-bold text-neutral-700 shrink-0">
                                                            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                                                            {product.rating.toFixed(1)}
                                                        </span>
                                                    )}
                                                </div>
                                                <h3 className="font-bold text-base text-neutral-900 leading-snug line-clamp-2 group-hover:text-primary-600 transition-colors">
                                                    {product.name}
                                                </h3>
                                            </div>

                                            <div className="mt-3 pt-3 border-t border-neutral-100 flex items-center justify-between gap-2">
                                                <div className="flex flex-col">
                                                    <span className="font-display font-extrabold text-base text-neutral-950 whitespace-nowrap">
                                                        {displayPrice(product.price)}
                                                    </span>
                                                    {hasDiscount && (
                                                        <span className="text-xs text-neutral-400 line-through">
                                                            {displayPrice(product.originalPrice)}
                                                        </span>
                                                    )}
                                                </div>

                                                {/* Mobile visible quick add button */}
                                                {!outOfStock && (
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            addToCart(product, 1);
                                                        }}
                                                        className="sm:hidden w-9 h-9 rounded-full bg-black text-white flex items-center justify-center shrink-0 active:scale-95 transition-transform"
                                                        aria-label="Ajouter au panier"
                                                    >
                                                        <ShoppingBag className="w-4 h-4" />
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </AnimatePresence>
                    </motion.div>
                )}
            </div>
        </div>
    );
};

export default ShopPage;
