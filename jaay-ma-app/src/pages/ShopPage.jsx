import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ChevronDown,
    SlidersHorizontal,
    Search,
    X,
    RotateCcw,
    LayoutGrid,
    Grid2X2
} from 'lucide-react';
import { Button } from '../components/ui/core';
import ProductCard from '../components/ui/ProductCard';
import QuickViewModal from '../components/ui/QuickViewModal';
import { useNavigate, useSearchParams } from 'react-router-dom';

const PRICE_LABELS = {
    UNDER_25K: '< 25 000 FCFA',
    '25K_100K': '25k – 100k FCFA',
    OVER_100K: '> 100 000 FCFA',
};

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
    const [gridCols, setGridCols] = useState(4); // 3 or 4 on desktop
    const [quickViewProduct, setQuickViewProduct] = useState(null);

    // Filtres avancés
    const [priceRange, setPriceRange] = useState('ALL');
    const [inStockOnly, setInStockOnly] = useState(false);
    const [selectedBrand, setSelectedBrand] = useState('ALL');

    const [shopProducts, setShopProducts] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        setSelectedCategory(urlCategory);
        if (urlSearch !== localSearch && urlSearch) {
            setLocalSearch(urlSearch);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [urlCategory, urlSearch]);

    useEffect(() => {
        if (searchKeyword !== undefined) {
            setLocalSearch(searchKeyword);
        }
    }, [searchKeyword]);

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

    const availableBrands = useMemo(() => {
        return ['ALL', ...new Set(shopProducts.map(p => p.brand).filter(Boolean))];
    }, [shopProducts]);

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

    const openProduct = (product) => {
        if (setSelectedProduct) setSelectedProduct(product);
        navigate(`/product/${product.id}`);
    };

    return (
        <div className="min-h-screen bg-[#FAFAFA] pt-32 pb-28 md:pb-24">
            <div className="container mx-auto">

                {/* Clean Editorial Header */}
                <div className="mb-8">
                    <motion.div
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4 }}
                        className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-neutral-200/80"
                    >
                        <div>
                            <span className="text-xs font-extrabold uppercase tracking-widest text-primary-600 mb-2 block">
                                Catalogue Jaay-Ma
                            </span>
                            <h1 className="text-4xl sm:text-5xl md:text-6xl font-display font-extrabold text-neutral-950 tracking-tight">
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
                                    placeholder="Rechercher un article, une marque..."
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
                <div className="sticky top-[62px] z-30 bg-[#FAFAFA]/92 backdrop-blur-xl py-3.5 mb-6 border-b border-neutral-200/70">
                    <div className="flex flex-col lg:flex-row justify-between items-stretch lg:items-center gap-3.5">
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

                        {/* Actions: Count + Grid Toggle + Filters + Sort */}
                        <div className="flex items-center justify-between lg:justify-end gap-2 shrink-0">
                            <span className="text-xs font-bold text-neutral-400 hidden sm:inline mr-1 tabular-nums">
                                {displayedProducts.length} {displayedProducts.length > 1 ? 'articles' : 'article'}
                            </span>

                            {/* Grid density toggle (Desktop) */}
                            <div className="hidden xl:flex items-center bg-white border border-neutral-200 rounded-full p-0.5">
                                <button
                                    onClick={() => setGridCols(3)}
                                    className={`p-1.5 rounded-full transition-colors ${gridCols === 3 ? 'bg-black text-white' : 'text-neutral-400 hover:text-black'}`}
                                    title="Grille 3 colonnes"
                                >
                                    <Grid2X2 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                    onClick={() => setGridCols(4)}
                                    className={`p-1.5 rounded-full transition-colors ${gridCols === 4 ? 'bg-black text-white' : 'text-neutral-400 hover:text-black'}`}
                                    title="Grille 4 colonnes"
                                >
                                    <LayoutGrid className="w-3.5 h-3.5" />
                                </button>
                            </div>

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

                    {/* Active Filter Chips */}
                    {(selectedCategory !== 'Tous' || localSearch.trim() || activeAdvancedFiltersCount > 0) && (
                        <div className="flex flex-wrap items-center gap-2 mt-3 pt-3 border-t border-neutral-200/60">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 mr-1">Actifs :</span>
                            {selectedCategory !== 'Tous' && (
                                <button
                                    onClick={() => handleCategorySelect('Tous')}
                                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-neutral-900 text-white text-xs font-semibold"
                                >
                                    <span>{selectedCategory}</span>
                                    <X className="w-3 h-3" />
                                </button>
                            )}
                            {localSearch.trim() && (
                                <button
                                    onClick={() => {
                                        setLocalSearch('');
                                        if (setSearchKeyword) setSearchKeyword('');
                                    }}
                                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-neutral-200 text-neutral-800 text-xs font-semibold"
                                >
                                    <span>"{localSearch.trim()}"</span>
                                    <X className="w-3 h-3" />
                                </button>
                            )}
                            {priceRange !== 'ALL' && (
                                <button
                                    onClick={() => setPriceRange('ALL')}
                                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-50 text-primary-700 border border-primary-200 text-xs font-semibold"
                                >
                                    <span>{PRICE_LABELS[priceRange]}</span>
                                    <X className="w-3 h-3" />
                                </button>
                            )}
                            {selectedBrand !== 'ALL' && (
                                <button
                                    onClick={() => setSelectedBrand('ALL')}
                                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-neutral-100 text-neutral-800 border border-neutral-200 text-xs font-semibold"
                                >
                                    <span>Marque : {selectedBrand}</span>
                                    <X className="w-3 h-3" />
                                </button>
                            )}
                            {inStockOnly && (
                                <button
                                    onClick={() => setInStockOnly(false)}
                                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold"
                                >
                                    <span>En stock</span>
                                    <X className="w-3 h-3" />
                                </button>
                            )}
                            <button
                                onClick={handleResetAll}
                                className="text-xs font-bold text-rose-600 hover:underline ml-1"
                            >
                                Tout effacer
                            </button>
                        </div>
                    )}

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

                                    <div className="flex flex-col justify-between gap-4">
                                        <div>
                                            <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 mb-2.5">Disponibilité</p>
                                            <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
                                                <input
                                                    type="checkbox"
                                                    checked={inStockOnly}
                                                    onChange={(e) => setInStockOnly(e.target.checked)}
                                                    className="w-4 h-4 rounded border-neutral-300 accent-black"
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
                                                className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-600 hover:underline self-start"
                                            >
                                                <RotateCcw className="w-3.5 h-3.5" />
                                                Réinitialiser les filtres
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
                            Essayez d'élargir vos filtres ou d'explorer une autre catégorie.
                        </p>
                        <Button onClick={handleResetAll} className="bg-black text-white hover:bg-neutral-800 rounded-full px-8">
                            Réinitialiser les filtres
                        </Button>
                    </div>
                ) : (
                    <motion.div
                        layout
                        className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 ${gridCols === 4 ? 'xl:grid-cols-4' : 'xl:grid-cols-3'} gap-6`}
                    >
                        <AnimatePresence mode="popLayout">
                            {displayedProducts.map((product) => (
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
                        </AnimatePresence>
                    </motion.div>
                )}
            </div>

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

export default ShopPage;
