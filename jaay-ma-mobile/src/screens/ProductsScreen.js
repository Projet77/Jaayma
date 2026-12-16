import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
    View,
    StyleSheet,
    FlatList,
    ActivityIndicator,
    Text,
    ScrollView,
    TouchableOpacity,
    RefreshControl
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api from '../services/api';
import ProductCardMobile from '../components/ProductCard';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { COLORS } from '../constants/theme';

const ProductsScreen = ({ route, navigation }) => {
    const [products, setProducts] = useState([]);
    const [allProducts, setAllProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const routeCategory = route.params?.category || 'Toutes';
    const routeSearch = route.params?.searchQuery || '';

    const [selectedCategory, setSelectedCategory] = useState(routeCategory);
    const [activeSearch, setActiveSearch] = useState(routeSearch);
    const [sortBy, setSortBy] = useState('newest'); // newest | price_asc | price_desc
    const [inStockOnly, setInStockOnly] = useState(false);

    const { toggleFavorite, isFavorite } = useWishlist();
    const { addToCart } = useCart();
    const toast = useToast();

    useEffect(() => {
        if (route.params?.category) setSelectedCategory(route.params.category);
    }, [route.params?.category]);

    useEffect(() => {
        if (route.params?.searchQuery !== undefined) setActiveSearch(route.params.searchQuery);
    }, [route.params?.searchQuery]);

    const fetchAllProductsForCategories = useCallback(async () => {
        try {
            const response = await api.get('/products');
            const data = response.data?.data || response.data?.products || response.data;
            setAllProducts(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error('Erreur liste catégories:', error);
        }
    }, []);

    const fetchFilteredProducts = useCallback(async (isRefresh = false) => {
        try {
            if (!isRefresh) setLoading(true);
            let url = `/products?sort=${sortBy}&`;
            if (activeSearch) url += `search=${encodeURIComponent(activeSearch)}&`;
            if (selectedCategory && selectedCategory !== 'Toutes') {
                url += `category=${encodeURIComponent(selectedCategory)}&`;
            }

            const response = await api.get(url);
            const data = response.data?.data || response.data?.products || response.data;
            setProducts(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error('Erreur produits filtrés:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [activeSearch, selectedCategory, sortBy]);

    useEffect(() => {
        fetchAllProductsForCategories();
    }, [fetchAllProductsForCategories]);

    useEffect(() => {
        fetchFilteredProducts();
    }, [fetchFilteredProducts]);

    const displayedProducts = useMemo(() => {
        if (!inStockOnly) return products;
        return products.filter((p) => p.inStock !== false && (p.stock === undefined || p.stock > 0));
    }, [products, inStockOnly]);

    const categoriesList = useMemo(
        () => ['Toutes', ...new Set(allProducts.map((p) => p.category).filter(Boolean))],
        [allProducts]
    );

    const getCategoryIcon = (catName) => {
        const lower = (catName || '').toLowerCase();
        if (lower === 'toutes') return 'grid-outline';
        if (lower.includes('audio')) return 'headset-outline';
        if (lower.includes('mobile')) return 'phone-portrait-outline';
        if (lower.includes('laptop')) return 'laptop-outline';
        if (lower.includes('mode')) return 'shirt-outline';
        if (lower.includes('gaming')) return 'game-controller-outline';
        if (lower.includes('photo')) return 'camera-outline';
        return 'pricetag-outline';
    };

    const handleReset = () => {
        setSelectedCategory('Toutes');
        setActiveSearch('');
        setSortBy('newest');
        setInStockOnly(false);
        navigation.setParams({ category: undefined, searchQuery: undefined });
    };

    return (
        <View style={styles.container}>
            {/* Category Pills */}
            <View style={styles.categoriesWrapper}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoriesScroll}>
                    {categoriesList.map((cat) => {
                        const isActive = selectedCategory.toLowerCase() === cat.toLowerCase();
                        return (
                            <TouchableOpacity
                                key={cat}
                                style={[styles.categoryPill, isActive && styles.categoryPillActive]}
                                onPress={() => setSelectedCategory(cat)}
                            >
                                <Ionicons
                                    name={getCategoryIcon(cat)}
                                    size={15}
                                    color={isActive ? COLORS.white : COLORS.neutral600}
                                    style={{ marginRight: 6 }}
                                />
                                <Text style={[styles.categoryText, isActive && styles.categoryTextActive]}>
                                    {cat}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </ScrollView>

                {/* Sort & Stock Toolbar */}
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.sortScroll}
                >
                    {[
                        { id: 'newest', label: 'Nouveautés' },
                        { id: 'price_asc', label: 'Prix croissant' },
                        { id: 'price_desc', label: 'Prix décroissant' },
                    ].map((s) => {
                        const active = sortBy === s.id;
                        return (
                            <TouchableOpacity
                                key={s.id}
                                onPress={() => setSortBy(s.id)}
                                style={[styles.sortChip, active && styles.sortChipActive]}
                            >
                                <Text style={[styles.sortChipText, active && styles.sortChipTextActive]}>
                                    {s.label}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}

                    <TouchableOpacity
                        onPress={() => setInStockOnly(!inStockOnly)}
                        style={[styles.sortChip, inStockOnly && styles.stockChipActive]}
                    >
                        <Ionicons
                            name={inStockOnly ? 'checkmark-circle' : 'ellipse-outline'}
                            size={13}
                            color={inStockOnly ? COLORS.accentGreen : COLORS.neutral500}
                            style={{ marginRight: 4 }}
                        />
                        <Text style={[styles.sortChipText, inStockOnly && { color: COLORS.accentGreen }]}>
                            En stock
                        </Text>
                    </TouchableOpacity>

                    {activeSearch ? (
                        <TouchableOpacity
                            onPress={() => {
                                setActiveSearch('');
                                navigation.setParams({ searchQuery: undefined });
                            }}
                            style={styles.searchActiveChip}
                        >
                            <Text style={styles.searchActiveText}>"{activeSearch}"</Text>
                            <Ionicons name="close" size={13} color={COLORS.black} />
                        </TouchableOpacity>
                    ) : null}
                </ScrollView>
            </View>

            {loading ? (
                <View style={styles.center}>
                    <ActivityIndicator size="large" color={COLORS.black} />
                </View>
            ) : displayedProducts.length === 0 ? (
                <View style={styles.center}>
                    <Ionicons name="search-outline" size={48} color={COLORS.neutral300} />
                    <Text style={styles.emptyTitle}>Aucun produit trouvé</Text>
                    <Text style={styles.emptyText}>Essayez une autre catégorie ou réinitialisez vos filtres.</Text>
                    <TouchableOpacity style={styles.resetBtn} onPress={handleReset}>
                        <Text style={styles.resetBtnText}>Réinitialiser</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <FlatList
                    data={displayedProducts}
                    keyExtractor={(item, idx) => (item.id || item._id || idx).toString()}
                    numColumns={2}
                    columnWrapperStyle={styles.columnWrapper}
                    contentContainerStyle={styles.list}
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={() => {
                                setRefreshing(true);
                                fetchFilteredProducts(true);
                            }}
                        />
                    }
                    renderItem={({ item }) => (
                        <View style={styles.gridItem}>
                            <ProductCardMobile
                                product={item}
                                isWishlisted={isFavorite(item.id || item._id)}
                                onPress={() => navigation.navigate('ProductDetail', { product: item })}
                                onAddToCart={() => addToCart(item)}
                                onAddToWishlist={() => {
                                    const wasFav = isFavorite(item.id || item._id);
                                    toggleFavorite(item);
                                    toast.info(wasFav ? 'Retiré des favoris' : 'Ajouté aux favoris');
                                }}
                            />
                        </View>
                    )}
                />
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.background },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
    categoriesWrapper: {
        backgroundColor: COLORS.white,
        paddingTop: 10,
        paddingBottom: 10,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.neutral200,
    },
    categoriesScroll: { paddingHorizontal: 16, paddingBottom: 10 },
    categoryPill: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 14,
        paddingVertical: 9,
        borderRadius: 99,
        backgroundColor: COLORS.neutral100,
        marginRight: 8,
    },
    categoryPillActive: { backgroundColor: COLORS.black },
    categoryText: { fontSize: 13, fontWeight: '700', color: COLORS.neutral600 },
    categoryTextActive: { color: COLORS.white },
    sortScroll: { paddingHorizontal: 16 },
    sortChip: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 99,
        borderWidth: 1,
        borderColor: COLORS.neutral200,
        backgroundColor: COLORS.white,
        marginRight: 8,
    },
    sortChipActive: { borderColor: COLORS.black, backgroundColor: COLORS.neutral100 },
    stockChipActive: { borderColor: COLORS.accentGreen, backgroundColor: '#ECFDF5' },
    sortChipText: { fontSize: 11, fontWeight: '700', color: COLORS.neutral600 },
    sortChipTextActive: { color: COLORS.black },
    searchActiveChip: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 99,
        backgroundColor: '#EFF6FF',
        borderWidth: 1,
        borderColor: '#BFDBFE',
    },
    searchActiveText: { fontSize: 11, fontWeight: '700', color: COLORS.primary },
    list: { padding: 14, paddingBottom: 32 },
    columnWrapper: { justifyContent: 'space-between' },
    gridItem: { width: '48.2%', marginBottom: 12 },
    emptyTitle: { fontSize: 18, fontWeight: '800', color: COLORS.black, marginTop: 14, marginBottom: 6 },
    emptyText: { color: COLORS.neutral500, fontSize: 13, textAlign: 'center', marginBottom: 20 },
    resetBtn: { backgroundColor: COLORS.black, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 99 },
    resetBtnText: { color: COLORS.white, fontWeight: '700', fontSize: 13 },
});

export default ProductsScreen;
