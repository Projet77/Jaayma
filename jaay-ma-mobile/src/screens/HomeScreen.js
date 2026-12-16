import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Image,
    Dimensions,
    TextInput,
    RefreshControl,
    Linking
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api from '../services/api';
import ProductCardMobile from '../components/ProductCard';
import { COLORS } from '../constants/theme';
import { getImageUrl, formatPrice } from '../utils/helpers';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

const { width } = Dimensions.get('window');

const CATEGORY_META = {
    Mobile: { icon: 'phone-portrait-outline', bg: '#EFF6FF', color: '#2563EB' },
    Laptop: { icon: 'laptop-outline', bg: '#EEF2FF', color: '#4F46E5' },
    Audio: { icon: 'headset-outline', bg: '#FAF5FF', color: '#9333EA' },
    Mode: { icon: 'shirt-outline', bg: '#FFF1F2', color: '#E11D48' },
    Gaming: { icon: 'game-controller-outline', bg: '#ECFDF5', color: '#059669' },
    Photo: { icon: 'camera-outline', bg: '#FFFBEB', color: '#D97706' },
};

const HomeScreen = ({ navigation }) => {
    const [banners, setBanners] = useState([]);
    const [products, setProducts] = useState([]);
    const [refreshing, setRefreshing] = useState(false);
    const [heroSearch, setHeroSearch] = useState('');
    const [timeLeft, setTimeLeft] = useState({ h: '06', m: '42', s: '18' });

    const { toggleFavorite, isFavorite } = useWishlist();
    const { addToCart } = useCart();
    const toast = useToast();

    const fetchData = useCallback(async () => {
        try {
            const [bannerRes, prodRes] = await Promise.all([
                api.get('/banners').catch(() => ({ data: [] })),
                api.get('/products').catch(() => ({ data: [] })),
            ]);

            setBanners(Array.isArray(bannerRes.data) ? bannerRes.data : []);

            let allProducts = [];
            if (Array.isArray(prodRes.data)) allProducts = prodRes.data;
            else if (Array.isArray(prodRes.data?.data)) allProducts = prodRes.data.data;
            else if (Array.isArray(prodRes.data?.products)) allProducts = prodRes.data.products;

            setProducts(allProducts);
        } catch (error) {
            console.error('Erreur chargement Home:', error);
        } finally {
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    // Compte à rebours temps réel Ventes Flash
    useEffect(() => {
        const updateTimer = () => {
            const now = new Date();
            const midnight = new Date();
            midnight.setHours(23, 59, 59, 999);
            const diff = Math.max(0, midnight.getTime() - now.getTime());
            setTimeLeft({
                h: String(Math.floor(diff / 3600000)).padStart(2, '0'),
                m: String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0'),
                s: String(Math.floor((diff % 60000) / 1000)).padStart(2, '0'),
            });
        };
        updateTimer();
        const timer = setInterval(updateTimer, 1000);
        return () => clearInterval(timer);
    }, []);

    const popularProducts = useMemo(() => {
        const featured = products.filter((p) => p.isFeatured);
        return featured.length >= 4 ? featured.slice(0, 8) : products.slice(0, 8);
    }, [products]);

    const flashDeals = useMemo(() => {
        const discounted = products.filter((p) => p.originalPrice && p.originalPrice > p.price);
        return discounted.length >= 2 ? discounted.slice(0, 5) : products.slice(0, 5);
    }, [products]);

    const categories = useMemo(
        () => [...new Set(products.map((p) => p.category).filter(Boolean))],
        [products]
    );

    const quickCategories = useMemo(() => {
        const base = ['Mobile', 'Mode', 'Audio', 'Laptop', 'Gaming', 'Photo'];
        const merged = [...new Set([...categories, ...base])].slice(0, 6);
        return merged.map((name) => ({
            name,
            count: products.filter((p) => p.category === name).length,
            ...(CATEGORY_META[name] || { icon: 'sparkles-outline', bg: COLORS.neutral100, color: COLORS.black }),
        }));
    }, [categories, products]);

    const handleHeroSearch = () => {
        if (heroSearch.trim()) {
            navigation.navigate('Catégories', {
                screen: 'ProductsList',
                params: { searchQuery: heroSearch.trim() },
            });
            setHeroSearch('');
        } else {
            navigation.navigate('Catégories');
        }
    };

    const openProduct = (product) => {
        navigation.navigate('Catégories', { screen: 'ProductDetail', params: { product } });
    };

    const handleToggleFav = (product) => {
        const alreadyFav = isFavorite(product.id || product._id);
        toggleFavorite(product);
        toast.info(alreadyFav ? 'Retiré des favoris' : 'Ajouté aux favoris');
    };

    return (
        <ScrollView
            style={styles.container}
            showsVerticalScrollIndicator={false}
            refreshControl={
                <RefreshControl
                    refreshing={refreshing}
                    onRefresh={() => {
                        setRefreshing(true);
                        fetchData();
                    }}
                />
            }
        >
            {/* 1. EDITORIAL IVORY HERO */}
            <View style={styles.heroSection}>
                <View style={styles.liveBadge}>
                    <View style={styles.liveDot} />
                    <Text style={styles.liveBadgeText}>MARKETPLACE N°1 AU SÉNÉGAL</Text>
                </View>

                <Text style={styles.heroTitle}>
                    Le shopping{'\n'}
                    <Text style={styles.heroTitleAccent}>réinventé</Text> à Dakar.
                </Text>

                <Text style={styles.heroSubtitle}>
                    Vendeurs vérifiés, livraison 24h–48h et paiement sécurisé par Wave, Orange Money ou à la livraison.
                </Text>

                {/* Inline Search Bar */}
                <View style={styles.heroSearchBox}>
                    <Ionicons name="search" size={18} color={COLORS.neutral400} style={{ marginLeft: 14 }} />
                    <TextInput
                        style={styles.heroSearchInput}
                        placeholder="Rechercher iPhone, Nike, AirPods..."
                        placeholderTextColor={COLORS.neutral400}
                        value={heroSearch}
                        onChangeText={setHeroSearch}
                        onSubmitEditing={handleHeroSearch}
                        returnKeyType="search"
                    />
                    <TouchableOpacity style={styles.heroSearchBtn} onPress={handleHeroSearch}>
                        <Ionicons name="arrow-forward" size={17} color={COLORS.white} />
                    </TouchableOpacity>
                </View>

                {/* Trust Strip */}
                <View style={styles.trustRow}>
                    <View style={styles.trustPill}>
                        <Ionicons name="checkmark-circle" size={14} color={COLORS.accentGreen} />
                        <Text style={styles.trustText}>Livraison 24h–48h</Text>
                    </View>
                    <View style={styles.trustPill}>
                        <Ionicons name="checkmark-circle" size={14} color={COLORS.accentGreen} />
                        <Text style={styles.trustText}>Wave • OM • Cash</Text>
                    </View>
                </View>
            </View>

            {/* 2. QUICK CATEGORY TILES */}
            <View style={styles.quickCatSection}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.quickCatScroll}>
                    {quickCategories.map((cat) => (
                        <TouchableOpacity
                            key={cat.name}
                            style={styles.catTile}
                            activeOpacity={0.85}
                            onPress={() =>
                                navigation.navigate('Catégories', {
                                    screen: 'ProductsList',
                                    params: { category: cat.name },
                                })
                            }
                        >
                            <View style={[styles.catIconBox, { backgroundColor: cat.bg }]}>
                                <Ionicons name={cat.icon} size={22} color={cat.color} />
                            </View>
                            <Text style={styles.catTileName} numberOfLines={1}>{cat.name}</Text>
                            <Text style={styles.catTileCount}>
                                {cat.count > 0 ? `${cat.count} art.` : 'Voir'}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>

            {/* 3. BANNERS ADMIN */}
            {banners.length > 0 && (
                <View style={styles.bannersSection}>
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        snapToInterval={width * 0.84 + 14}
                        decelerationRate="fast"
                        contentContainerStyle={{ paddingHorizontal: 16 }}
                    >
                        {banners.map((banner) => (
                            <TouchableOpacity
                                key={banner._id || banner.id}
                                activeOpacity={0.92}
                                onPress={() =>
                                    banner.linkUrl
                                        ? Linking.openURL(banner.linkUrl).catch(() => {})
                                        : navigation.navigate('Catégories')
                                }
                                style={[styles.bannerWrapper, { width: width * 0.84 }]}
                            >
                                <Image
                                    source={{ uri: getImageUrl(banner.imageUrl) }}
                                    style={styles.bannerImage}
                                    resizeMode="cover"
                                />
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>
            )}

            {/* 4. LES PLUS POPULAIRES */}
            {popularProducts.length > 0 && (
                <View style={styles.sectionWhite}>
                    <View style={styles.sectionHeaderRow}>
                        <View>
                            <Text style={styles.sectionEyebrow}>TENDANCES</Text>
                            <Text style={styles.sectionTitle}>
                                Les Plus <Text style={styles.sectionTitleAccent}>Populaires</Text>.
                            </Text>
                        </View>
                        <TouchableOpacity onPress={() => navigation.navigate('Catégories')}>
                            <Text style={styles.seeAllLink}>Tout voir</Text>
                        </TouchableOpacity>
                    </View>

                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.horizontalCarousel}
                    >
                        {popularProducts.map((product, i) => (
                            <View key={(product.id || product._id || i).toString()} style={styles.carouselCardWrap}>
                                <ProductCardMobile
                                    product={product}
                                    isWishlisted={isFavorite(product.id || product._id)}
                                    onPress={() => openProduct(product)}
                                    onAddToCart={() => addToCart(product)}
                                    onAddToWishlist={() => handleToggleFav(product)}
                                />
                            </View>
                        ))}
                    </ScrollView>
                </View>
            )}

            {/* 5. DARK OBSIDIAN — VENTES FLASH + COMPTE À REBOURS */}
            {flashDeals.length > 0 && (
                <View style={styles.flashSection}>
                    <View style={styles.flashTopRow}>
                        <View>
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 4 }}>
                                <Ionicons name="flash" size={14} color={COLORS.accentAmber} />
                                <Text style={styles.flashEyebrow}>OFFRES LIMITÉES</Text>
                            </View>
                            <Text style={styles.flashTitle}>Ventes Flash</Text>
                        </View>

                        <View style={styles.timerBox}>
                            <Text style={styles.timerDigit}>{timeLeft.h}</Text>
                            <Text style={styles.timerColon}>:</Text>
                            <Text style={styles.timerDigit}>{timeLeft.m}</Text>
                            <Text style={styles.timerColon}>:</Text>
                            <Text style={[styles.timerDigit, { backgroundColor: 'rgba(225,29,72,0.28)', color: '#FDA4AF' }]}>
                                {timeLeft.s}
                            </Text>
                        </View>
                    </View>

                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}
                    >
                        {flashDeals.map((item) => {
                            const oldP = item.originalPrice || item.oldPrice;
                            const hasDisc = oldP && oldP > item.price;
                            return (
                                <TouchableOpacity
                                    key={(item.id || item._id).toString()}
                                    style={styles.flashCard}
                                    activeOpacity={0.9}
                                    onPress={() => openProduct(item)}
                                >
                                    <View style={styles.flashImgBox}>
                                        <Image
                                            source={{ uri: getImageUrl(item.image || item.images?.[0]) }}
                                            style={styles.flashImg}
                                            resizeMode="cover"
                                        />
                                        {hasDisc && (
                                            <View style={styles.flashDiscBadge}>
                                                <Text style={styles.flashDiscText}>
                                                    -{Math.round((1 - item.price / oldP) * 100)}%
                                                </Text>
                                            </View>
                                        )}
                                    </View>
                                    <Text style={styles.flashBrand} numberOfLines={1}>
                                        {(item.brand || item.category || 'Jaay-Ma').toUpperCase()}
                                    </Text>
                                    <Text style={styles.flashName} numberOfLines={1}>{item.name}</Text>
                                    <View style={styles.flashPriceRow}>
                                        <View style={{ flex: 1 }}>
                                            <Text style={styles.flashPrice}>{formatPrice(item.price)}</Text>
                                            {hasDisc && (
                                                <Text style={styles.flashOldPrice}>{formatPrice(oldP)}</Text>
                                            )}
                                        </View>
                                        <TouchableOpacity
                                            style={styles.flashAddBtn}
                                            onPress={() => {
                                                addToCart(item);
                                                toast.success(`"${item.name}" ajouté au panier`);
                                            }}
                                        >
                                            <Ionicons name="bag-add-outline" size={16} color={COLORS.black} />
                                        </TouchableOpacity>
                                    </View>
                                </TouchableOpacity>
                            );
                        })}
                    </ScrollView>
                </View>
            )}

            {/* 6. NOTRE CATALOGUE PAR CATÉGORIE */}
            {categories.length > 0 && (
                <View style={styles.catalogSection}>
                    <View style={styles.sectionHeaderRow}>
                        <View>
                            <Text style={styles.sectionEyebrow}>PAR RAYON</Text>
                            <Text style={styles.sectionTitle}>
                                Notre <Text style={{ color: COLORS.neutral400 }}>Catalogue</Text>
                            </Text>
                        </View>
                        <TouchableOpacity onPress={() => navigation.navigate('Catégories')}>
                            <Text style={styles.seeAllLink}>Explorer</Text>
                        </TouchableOpacity>
                    </View>

                    {categories.map((category) => {
                        const catProducts = products.filter((p) => p.category === category).slice(0, 4);
                        if (catProducts.length === 0) return null;
                        return (
                            <View key={category} style={styles.categoryBlock}>
                                <View style={styles.categoryHeaderRow}>
                                    <Text style={styles.categoryHeading}>{category}</Text>
                                    <TouchableOpacity
                                        onPress={() =>
                                            navigation.navigate('Catégories', {
                                                screen: 'ProductsList',
                                                params: { category },
                                            })
                                        }
                                    >
                                        <Text style={styles.categorySeeMore}>Voir tout →</Text>
                                    </TouchableOpacity>
                                </View>

                                <View style={styles.categoryGrid}>
                                    {catProducts.map((product) => (
                                        <View key={(product.id || product._id).toString()} style={styles.categoryGridItem}>
                                            <ProductCardMobile
                                                product={product}
                                                isWishlisted={isFavorite(product.id || product._id)}
                                                onPress={() => openProduct(product)}
                                                onAddToCart={() => addToCart(product)}
                                                onAddToWishlist={() => handleToggleFav(product)}
                                            />
                                        </View>
                                    ))}
                                </View>
                            </View>
                        );
                    })}
                </View>
            )}

            {/* 7. GARANTIES JAAY-MA */}
            <View style={styles.guaranteesSection}>
                {[
                    { icon: 'shield-checkmark', title: 'Paiement 100% Sécurisé', desc: 'Wave, Orange Money ou espèces à la réception.' },
                    { icon: 'flash', title: 'Livraison Rapide 24h–48h', desc: 'Suivi de votre commande en temps réel partout au Sénégal.' },
                    { icon: 'ribbon', title: 'Vendeurs Vérifiés', desc: 'Produits contrôlés et support client WhatsApp 7j/7.' },
                ].map((g, idx) => (
                    <View key={idx} style={styles.guaranteeCard}>
                        <View style={styles.guaranteeIcon}>
                            <Ionicons name={g.icon} size={22} color={COLORS.white} />
                        </View>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.guaranteeTitle}>{g.title}</Text>
                            <Text style={styles.guaranteeDesc}>{g.desc}</Text>
                        </View>
                    </View>
                ))}
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.white },
    heroSection: {
        backgroundColor: COLORS.ivory,
        paddingHorizontal: 20,
        paddingTop: 22,
        paddingBottom: 26,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.neutral200,
    },
    liveBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        backgroundColor: COLORS.white,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 99,
        borderWidth: 1,
        borderColor: COLORS.neutral200,
        marginBottom: 14,
        gap: 7,
    },
    liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: COLORS.accentGreen },
    liveBadgeText: { fontSize: 10, fontWeight: '800', letterSpacing: 1, color: COLORS.neutral600 },
    heroTitle: {
        fontFamily: 'Outfit_900Black',
        fontSize: 36,
        lineHeight: 40,
        color: COLORS.black,
        letterSpacing: -1,
        marginBottom: 10,
    },
    heroTitleAccent: { color: COLORS.primary, fontStyle: 'italic' },
    heroSubtitle: {
        fontSize: 14,
        lineHeight: 21,
        color: COLORS.neutral600,
        marginBottom: 18,
    },
    heroSearchBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.white,
        borderRadius: 99,
        borderWidth: 1,
        borderColor: COLORS.neutral200,
        padding: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.06,
        shadowRadius: 12,
        elevation: 3,
        marginBottom: 16,
    },
    heroSearchInput: {
        flex: 1,
        paddingHorizontal: 10,
        paddingVertical: 9,
        fontSize: 14,
        color: COLORS.black,
    },
    heroSearchBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: COLORS.black,
        alignItems: 'center',
        justifyContent: 'center',
    },
    trustRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
    trustPill: { flexDirection: 'row', alignItems: 'center', gap: 5 },
    trustText: { fontSize: 12, fontWeight: '600', color: COLORS.neutral600 },

    // Quick Categories
    quickCatSection: {
        paddingVertical: 16,
        backgroundColor: COLORS.white,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.neutral100,
    },
    quickCatScroll: { paddingHorizontal: 16, gap: 10 },
    catTile: {
        width: 92,
        backgroundColor: COLORS.neutral50,
        borderRadius: 18,
        padding: 12,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: COLORS.neutral200,
        marginRight: 10,
    },
    catIconBox: {
        width: 44,
        height: 44,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 8,
    },
    catTileName: { fontSize: 12, fontWeight: '700', color: COLORS.black },
    catTileCount: { fontSize: 10, color: COLORS.neutral400, fontWeight: '600', marginTop: 2 },

    // Banners
    bannersSection: { paddingTop: 18, paddingBottom: 6 },
    bannerWrapper: {
        marginRight: 14,
        borderRadius: 22,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: COLORS.neutral200,
    },
    bannerImage: { width: '100%', height: 175 },

    // Sections
    sectionWhite: { paddingVertical: 22, backgroundColor: COLORS.white },
    sectionHeaderRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        paddingHorizontal: 16,
        marginBottom: 16,
    },
    sectionEyebrow: {
        fontSize: 10,
        fontWeight: '800',
        letterSpacing: 1.2,
        color: COLORS.primary,
        marginBottom: 3,
    },
    sectionTitle: {
        fontFamily: 'Outfit_900Black',
        fontSize: 24,
        color: COLORS.black,
        letterSpacing: -0.5,
    },
    sectionTitleAccent: { color: COLORS.primary, fontStyle: 'italic' },
    seeAllLink: { fontSize: 13, fontWeight: '700', color: COLORS.primary },
    horizontalCarousel: { paddingHorizontal: 16, gap: 12 },
    carouselCardWrap: { width: 185, marginRight: 12 },

    // Flash Deals (Dark)
    flashSection: {
        backgroundColor: COLORS.darkBg,
        paddingVertical: 26,
    },
    flashTopRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        marginBottom: 18,
    },
    flashEyebrow: {
        fontSize: 10,
        fontWeight: '800',
        letterSpacing: 1.2,
        color: COLORS.accentAmber,
    },
    flashTitle: {
        fontFamily: 'Outfit_900Black',
        fontSize: 25,
        color: COLORS.white,
    },
    timerBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.08)',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 12,
        gap: 4,
    },
    timerDigit: {
        backgroundColor: 'rgba(255,255,255,0.14)',
        color: COLORS.white,
        fontSize: 13,
        fontWeight: '800',
        paddingHorizontal: 6,
        paddingVertical: 3,
        borderRadius: 6,
        overflow: 'hidden',
    },
    timerColon: { color: COLORS.neutral500, fontWeight: '800' },
    flashCard: {
        width: 175,
        backgroundColor: 'rgba(255,255,255,0.06)',
        borderRadius: 20,
        padding: 10,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
        marginRight: 12,
    },
    flashImgBox: {
        width: '100%',
        aspectRatio: 1,
        borderRadius: 14,
        overflow: 'hidden',
        backgroundColor: '#1a1a1f',
        marginBottom: 10,
        position: 'relative',
    },
    flashImg: { width: '100%', height: '100%' },
    flashDiscBadge: {
        position: 'absolute',
        top: 8,
        left: 8,
        backgroundColor: COLORS.accentRed,
        paddingHorizontal: 7,
        paddingVertical: 3,
        borderRadius: 99,
    },
    flashDiscText: { color: COLORS.white, fontSize: 10, fontWeight: '800' },
    flashBrand: { fontSize: 9, fontWeight: '700', color: COLORS.neutral400, letterSpacing: 0.6 },
    flashName: { fontSize: 13, fontWeight: '700', color: COLORS.white, marginTop: 2, marginBottom: 10 },
    flashPriceRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    flashPrice: { fontSize: 14, fontWeight: '800', color: COLORS.white },
    flashOldPrice: { fontSize: 10, color: COLORS.neutral500, textDecorationLine: 'line-through' },
    flashAddBtn: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: COLORS.white,
        alignItems: 'center',
        justifyContent: 'center',
    },

    // Catalog
    catalogSection: { paddingTop: 24, paddingBottom: 10, backgroundColor: COLORS.background },
    categoryBlock: { marginBottom: 22, paddingHorizontal: 16 },
    categoryHeaderRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    categoryHeading: { fontSize: 18, fontWeight: '800', color: COLORS.black },
    categorySeeMore: { fontSize: 12, fontWeight: '700', color: COLORS.neutral500 },
    categoryGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    categoryGridItem: { width: '48.2%', marginBottom: 12 },

    // Guarantees
    guaranteesSection: {
        padding: 16,
        paddingBottom: 32,
        backgroundColor: COLORS.white,
        gap: 10,
    },
    guaranteeCard: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        backgroundColor: COLORS.neutral50,
        padding: 16,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: COLORS.neutral200,
    },
    guaranteeIcon: {
        width: 44,
        height: 44,
        borderRadius: 14,
        backgroundColor: COLORS.black,
        alignItems: 'center',
        justifyContent: 'center',
    },
    guaranteeTitle: { fontSize: 14, fontWeight: '800', color: COLORS.black, marginBottom: 2 },
    guaranteeDesc: { fontSize: 12, color: COLORS.neutral500, lineHeight: 17 },
});

export default HomeScreen;
