import React, { useState, useEffect, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    ScrollView,
    TouchableOpacity,
    Linking,
    ActivityIndicator,
    TextInput,
    Dimensions
} from 'react-native';
import { COLORS } from '../constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { getImageUrl, formatPrice } from '../utils/helpers';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../services/api';
import ProductCardMobile from '../components/ProductCard';

const { width } = Dimensions.get('window');

const ProductDetailScreen = ({ route, navigation }) => {
    const { product } = route.params;
    const { addToCart } = useCart();
    const { toggleFavorite, isFavorite } = useWishlist();
    const { user, isAuthenticated } = useAuth();
    const toast = useToast();

    const [activeImgIdx, setActiveImgIdx] = useState(0);
    const [activeTab, setActiveTab] = useState('description'); // description | shipping | warranty
    const [reviews, setReviews] = useState([]);
    const [reviewText, setReviewText] = useState('');
    const [reviewRating, setReviewRating] = useState(5);
    const [submittingReview, setSubmittingReview] = useState(false);

    const [similarProducts, setSimilarProducts] = useState([]);
    const [isLoadingSimilar, setIsLoadingSimilar] = useState(true);
    const [quantity, setQuantity] = useState(1);

    const images = useMemo(() => {
        const raw = Array.isArray(product.images) && product.images.length > 0
            ? product.images
            : product.image || product.imageUrl
                ? [product.image || product.imageUrl]
                : [];
        return [...new Set(raw.filter(Boolean))];
    }, [product]);

    const outOfStock = product.inStock === false || product.stock === 0;
    const maxStock = product.stock > 0 ? product.stock : 99;
    const oldPrice = product.originalPrice || product.oldPrice;
    const hasDiscount = oldPrice && oldPrice > product.price;
    const fav = isFavorite(product.id || product._id);

    useEffect(() => {
        setQuantity(1);
        setActiveImgIdx(0);
        setActiveTab('description');

        const fetchExtra = async () => {
            try {
                const [prodRes, revRes] = await Promise.all([
                    api.get('/products').catch(() => ({ data: [] })),
                    api.get(`/products/${product.id || product._id}/reviews`).catch(() => ({ data: [] })),
                ]);

                const allProducts = Array.isArray(prodRes.data)
                    ? prodRes.data
                    : prodRes.data?.data || prodRes.data?.products || [];
                const currentId = product.id || product._id;
                const sameCat = allProducts.filter(
                    (p) => p.category === product.category && (p.id || p._id) !== currentId
                );
                const others = allProducts.filter(
                    (p) => p.category !== product.category && (p.id || p._id) !== currentId
                );
                setSimilarProducts([...sameCat, ...others].slice(0, 6));

                if (Array.isArray(revRes.data)) setReviews(revRes.data);
            } catch (error) {
                console.log('Erreur détails produit:', error);
            } finally {
                setIsLoadingSimilar(false);
            }
        };

        fetchExtra();
    }, [product]);

    const handleWhatsAppQuestion = () => {
        const phoneNumber = '221764297495';
        const message = `Bonjour Jaay-Ma ! Je suis intéressé(e) par "${product.name}" (${formatPrice(product.price)}). Est-il disponible ?`;
        Linking.openURL(`https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`)
            .catch(() => toast.error("Impossible d'ouvrir WhatsApp."));
    };

    const handleBuyNow = () => {
        if (outOfStock) return;
        addToCart(product, quantity);
        navigation.navigate('Checkout');
    };

    const submitReview = async () => {
        if (!reviewText.trim()) return toast.error('Veuillez écrire un commentaire.');
        if (!isAuthenticated) {
            toast.info('Connectez-vous pour publier un avis.');
            navigation.navigate('MainTabs', { screen: 'Profil' });
            return;
        }

        setSubmittingReview(true);
        try {
            const res = await api.post(`/products/${product.id || product._id}/reviews`, {
                rating: reviewRating,
                comment: reviewText.trim(),
            });
            setReviews([
                {
                    ...(res.data?.review || {
                        id: Date.now().toString(),
                        rating: reviewRating,
                        comment: reviewText.trim(),
                        createdAt: new Date().toISOString(),
                    }),
                    user: { name: user?.name || 'Moi' },
                },
                ...reviews,
            ]);
            setReviewText('');
            toast.success('Merci ! Votre avis a été publié.');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Erreur lors de la publication.');
        } finally {
            setSubmittingReview(false);
        }
    };

    return (
        <View style={styles.screen}>
            <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
                {/* Swipeable Gallery */}
                <View style={styles.galleryContainer}>
                    <ScrollView
                        horizontal
                        pagingEnabled
                        showsHorizontalScrollIndicator={false}
                        onMomentumScrollEnd={(e) => {
                            const idx = Math.round(e.nativeEvent.contentOffset.x / width);
                            setActiveImgIdx(idx);
                        }}
                    >
                        {(images.length > 0 ? images : [product.image]).map((img, idx) => (
                            <Image
                                key={idx}
                                source={{ uri: getImageUrl(img) }}
                                style={styles.galleryImage}
                                resizeMode="cover"
                            />
                        ))}
                    </ScrollView>

                    {/* Floating Back & Fav */}
                    <TouchableOpacity style={styles.floatingBack} onPress={() => navigation.goBack()}>
                        <Ionicons name="arrow-back" size={20} color={COLORS.black} />
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.floatingFav, fav && { backgroundColor: '#FFF1F2' }]}
                        onPress={() => {
                            toggleFavorite(product);
                            toast.info(fav ? 'Retiré des favoris' : 'Ajouté aux favoris');
                        }}
                    >
                        <Ionicons
                            name={fav ? 'heart' : 'heart-outline'}
                            size={20}
                            color={fav ? COLORS.accentRed : COLORS.black}
                        />
                    </TouchableOpacity>

                    {hasDiscount && (
                        <View style={styles.discountBadge}>
                            <Text style={styles.discountText}>
                                -{Math.round((1 - product.price / oldPrice) * 100)}%
                            </Text>
                        </View>
                    )}

                    {/* Pagination Dots */}
                    {images.length > 1 && (
                        <View style={styles.dotsRow}>
                            {images.map((_, idx) => (
                                <View
                                    key={idx}
                                    style={[styles.dot, activeImgIdx === idx && styles.dotActive]}
                                />
                            ))}
                        </View>
                    )}
                </View>

                <View style={styles.content}>
                    {/* Meta Pills */}
                    <View style={styles.metaRow}>
                        {product.category && (
                            <View style={styles.catBadge}>
                                <Text style={styles.catBadgeText}>{product.category}</Text>
                            </View>
                        )}
                        {outOfStock ? (
                            <View style={[styles.stockBadge, { backgroundColor: '#FEE2E2' }]}>
                                <Text style={[styles.stockText, { color: '#B91C1C' }]}>Épuisé</Text>
                            </View>
                        ) : (
                            <View style={[styles.stockBadge, { backgroundColor: '#ECFDF5' }]}>
                                <Ionicons name="checkmark-circle" size={12} color={COLORS.accentGreen} />
                                <Text style={[styles.stockText, { color: '#047857' }]}>
                                    En stock {product.stock ? `(${product.stock})` : ''}
                                </Text>
                            </View>
                        )}
                    </View>

                    {product.brand && <Text style={styles.brandText}>{product.brand.toUpperCase()}</Text>}
                    <Text style={styles.title}>{product.name}</Text>

                    {/* Rating */}
                    <View style={styles.ratingRow}>
                        {[1, 2, 3, 4, 5].map((s) => (
                            <Ionicons
                                key={s}
                                name="star"
                                size={14}
                                color={s <= Math.round(product.rating || 0) ? COLORS.accentAmber : COLORS.neutral200}
                            />
                        ))}
                        <Text style={styles.ratingText}>
                            {product.rating ? Number(product.rating).toFixed(1) : 'Nouveau'} ({reviews.length || product.reviews || 0} avis)
                        </Text>
                    </View>

                    {/* Price Box */}
                    <View style={styles.priceBox}>
                        <Text style={styles.price}>{formatPrice(product.price)}</Text>
                        {hasDiscount && (
                            <Text style={styles.oldPrice}>{formatPrice(oldPrice)}</Text>
                        )}
                    </View>

                    {/* Quantity Selector */}
                    <View style={styles.quantityRow}>
                        <Text style={styles.quantityLabel}>Quantité</Text>
                        <View style={styles.quantitySelector}>
                            <TouchableOpacity
                                onPress={() => setQuantity((q) => Math.max(1, q - 1))}
                                style={styles.qtyBtn}
                                disabled={quantity <= 1 || outOfStock}
                            >
                                <Ionicons name="remove" size={18} color={COLORS.black} />
                            </TouchableOpacity>
                            <Text style={styles.qtyText}>{quantity}</Text>
                            <TouchableOpacity
                                onPress={() => setQuantity((q) => Math.min(maxStock, q + 1))}
                                style={styles.qtyBtn}
                                disabled={quantity >= maxStock || outOfStock}
                            >
                                <Ionicons name="add" size={18} color={COLORS.black} />
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* WhatsApp quick question */}
                    <TouchableOpacity style={styles.waRowBtn} onPress={handleWhatsAppQuestion}>
                        <Ionicons name="logo-whatsapp" size={18} color={COLORS.whatsapp} />
                        <Text style={styles.waRowText}>Poser une question sur WhatsApp</Text>
                    </TouchableOpacity>

                    {/* Interactive Info Tabs */}
                    <View style={styles.tabsHeader}>
                        {[
                            { id: 'description', label: 'Description' },
                            { id: 'shipping', label: 'Livraison' },
                            { id: 'warranty', label: 'Garantie' },
                        ].map((tab) => (
                            <TouchableOpacity
                                key={tab.id}
                                onPress={() => setActiveTab(tab.id)}
                                style={[styles.tabBtn, activeTab === tab.id && styles.tabBtnActive]}
                            >
                                <Text style={[styles.tabText, activeTab === tab.id && styles.tabTextActive]}>
                                    {tab.label}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    <View style={styles.tabBody}>
                        {activeTab === 'description' && (
                            <Text style={styles.tabBodyText}>
                                {product.description || 'Article sélectionné avec soin sur Jaay-Ma. Qualité contrôlée et expédition rapide.'}
                            </Text>
                        )}
                        {activeTab === 'shipping' && (
                            <Text style={styles.tabBodyText}>
                                • Dakar : Livraison express sous 24h.{'\n'}
                                • Régions : 24h à 48h partout au Sénégal.{'\n'}
                                • Paiement accepté : Wave, Orange Money ou espèces à la livraison.
                            </Text>
                        )}
                        {activeTab === 'warranty' && (
                            <Text style={styles.tabBodyText}>
                                Chaque vendeur est vérifié par Jaay-Ma. Vérifiez votre article à la réception avant paiement en cas de livraison cash.
                            </Text>
                        )}
                    </View>

                    {/* Reviews Section */}
                    <View style={styles.sectionBlock}>
                        <Text style={styles.sectionHeading}>Avis Clients ({reviews.length})</Text>

                        <View style={styles.reviewForm}>
                            <Text style={styles.reviewFormTitle}>Donner votre avis</Text>
                            <View style={{ flexDirection: 'row', gap: 6, marginBottom: 10 }}>
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <TouchableOpacity key={star} onPress={() => setReviewRating(star)}>
                                        <Ionicons
                                            name={star <= reviewRating ? 'star' : 'star-outline'}
                                            size={24}
                                            color={COLORS.accentAmber}
                                        />
                                    </TouchableOpacity>
                                ))}
                            </View>
                            <TextInput
                                style={styles.reviewInput}
                                placeholder="Partagez votre avis sur cet article..."
                                placeholderTextColor={COLORS.neutral400}
                                value={reviewText}
                                onChangeText={setReviewText}
                                multiline
                            />
                            <TouchableOpacity
                                style={[styles.reviewSubmitBtn, submittingReview && { opacity: 0.6 }]}
                                onPress={submitReview}
                                disabled={submittingReview}
                            >
                                {submittingReview ? (
                                    <ActivityIndicator size="small" color={COLORS.white} />
                                ) : (
                                    <Text style={styles.reviewSubmitText}>Publier l'avis</Text>
                                )}
                            </TouchableOpacity>
                        </View>

                        {reviews.slice(0, 4).map((rev) => (
                            <View key={rev.id} style={styles.reviewCard}>
                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                                    <Text style={{ fontWeight: '700', color: COLORS.black, fontSize: 13 }}>
                                        {rev.user?.name || 'Client vérifié'}
                                    </Text>
                                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
                                        <Ionicons name="star" size={12} color={COLORS.accentAmber} />
                                        <Text style={{ fontSize: 11, fontWeight: '700' }}>{rev.rating}</Text>
                                    </View>
                                </View>
                                <Text style={{ fontSize: 13, color: COLORS.neutral600, lineHeight: 19 }}>
                                    {rev.comment}
                                </Text>
                            </View>
                        ))}
                    </View>

                    {/* Similar Products */}
                    <View style={styles.sectionBlock}>
                        <Text style={styles.sectionHeading}>Vous aimerez aussi</Text>
                        {isLoadingSimilar ? (
                            <ActivityIndicator size="small" color={COLORS.black} style={{ marginVertical: 16 }} />
                        ) : (
                            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
                                {similarProducts.map((item) => (
                                    <View key={(item.id || item._id).toString()} style={{ width: 170, marginRight: 12 }}>
                                        <ProductCardMobile
                                            product={item}
                                            isWishlisted={isFavorite(item.id || item._id)}
                                            onPress={() => navigation.push('ProductDetail', { product: item })}
                                            onAddToCart={() => addToCart(item)}
                                            onAddToWishlist={() => toggleFavorite(item)}
                                        />
                                    </View>
                                ))}
                            </ScrollView>
                        )}
                    </View>
                </View>
            </ScrollView>

            {/* Sticky Bottom Buy Bar */}
            <View style={styles.stickyBar}>
                <TouchableOpacity
                    style={[styles.stickyCartBtn, outOfStock && { opacity: 0.4 }]}
                    disabled={outOfStock}
                    onPress={() => {
                        addToCart(product, quantity);
                        toast.success(`${quantity} article(s) ajouté(s) au panier`);
                    }}
                >
                    <Ionicons name="bag-add-outline" size={19} color={COLORS.white} />
                    <Text style={styles.stickyBtnText}>
                        {outOfStock ? 'Indisponible' : 'Ajouter'}
                    </Text>
                </TouchableOpacity>

                {!outOfStock && (
                    <TouchableOpacity style={styles.stickyBuyBtn} onPress={handleBuyNow}>
                        <Ionicons name="flash" size={17} color={COLORS.white} />
                        <Text style={styles.stickyBtnText}>Acheter</Text>
                    </TouchableOpacity>
                )}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: COLORS.white },
    container: { flex: 1 },
    galleryContainer: { width, height: 370, backgroundColor: COLORS.ivory, position: 'relative' },
    galleryImage: { width, height: 370 },
    floatingBack: {
        position: 'absolute',
        top: 14,
        left: 14,
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.92)',
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 3,
    },
    floatingFav: {
        position: 'absolute',
        top: 14,
        right: 14,
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.92)',
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 3,
    },
    discountBadge: {
        position: 'absolute',
        bottom: 16,
        left: 16,
        backgroundColor: COLORS.accentRed,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 99,
    },
    discountText: { color: COLORS.white, fontSize: 11, fontWeight: '800' },
    dotsRow: {
        position: 'absolute',
        bottom: 16,
        alignSelf: 'center',
        flexDirection: 'row',
        gap: 6,
        backgroundColor: 'rgba(0,0,0,0.35)',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 99,
    },
    dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.45)' },
    dotActive: { width: 16, backgroundColor: COLORS.white },
    content: { padding: 18, paddingBottom: 100 },
    metaRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
    catBadge: {
        backgroundColor: COLORS.neutral100,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 99,
    },
    catBadgeText: { fontSize: 11, fontWeight: '700', color: COLORS.neutral600 },
    stockBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 99,
    },
    stockText: { fontSize: 11, fontWeight: '700' },
    brandText: { fontSize: 11, fontWeight: '800', color: COLORS.neutral400, letterSpacing: 1, marginBottom: 4 },
    title: {
        fontFamily: 'Outfit_900Black',
        fontSize: 25,
        lineHeight: 30,
        color: COLORS.black,
        marginBottom: 8,
    },
    ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 14 },
    ratingText: { fontSize: 12, fontWeight: '700', color: COLORS.neutral600, marginLeft: 4 },
    priceBox: {
        flexDirection: 'row',
        alignItems: 'baseline',
        gap: 10,
        backgroundColor: COLORS.ivory,
        padding: 16,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: COLORS.neutral200,
        marginBottom: 16,
    },
    price: { fontFamily: 'Outfit_900Black', fontSize: 26, color: COLORS.black },
    oldPrice: { fontSize: 15, color: COLORS.neutral400, textDecorationLine: 'line-through' },
    quantityRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 12,
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: COLORS.neutral100,
        marginBottom: 14,
    },
    quantityLabel: { fontSize: 15, fontWeight: '700', color: COLORS.black },
    quantitySelector: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.neutral100,
        borderRadius: 99,
        padding: 4,
    },
    qtyBtn: {
        width: 34,
        height: 34,
        borderRadius: 17,
        backgroundColor: COLORS.white,
        alignItems: 'center',
        justifyContent: 'center',
    },
    qtyText: { fontSize: 15, fontWeight: '800', minWidth: 34, textAlign: 'center', color: COLORS.black },
    waRowBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingVertical: 12,
        borderRadius: 99,
        borderWidth: 1.5,
        borderColor: COLORS.whatsapp,
        marginBottom: 20,
    },
    waRowText: { color: '#15803D', fontWeight: '700', fontSize: 13 },
    tabsHeader: {
        flexDirection: 'row',
        backgroundColor: COLORS.neutral100,
        borderRadius: 14,
        padding: 4,
        marginBottom: 12,
    },
    tabBtn: { flex: 1, paddingVertical: 9, borderRadius: 10, alignItems: 'center' },
    tabBtnActive: { backgroundColor: COLORS.white },
    tabText: { fontSize: 12, fontWeight: '700', color: COLORS.neutral500 },
    tabTextActive: { color: COLORS.black },
    tabBody: {
        backgroundColor: COLORS.neutral50,
        borderRadius: 16,
        padding: 15,
        borderWidth: 1,
        borderColor: COLORS.neutral200,
        marginBottom: 24,
    },
    tabBodyText: { fontSize: 14, color: COLORS.neutral600, lineHeight: 22 },
    sectionBlock: { marginBottom: 26 },
    sectionHeading: { fontSize: 18, fontWeight: '800', color: COLORS.black, marginBottom: 14 },
    reviewForm: {
        backgroundColor: COLORS.neutral50,
        padding: 16,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: COLORS.neutral200,
        marginBottom: 14,
    },
    reviewFormTitle: { fontSize: 14, fontWeight: '700', color: COLORS.black, marginBottom: 8 },
    reviewInput: {
        backgroundColor: COLORS.white,
        borderWidth: 1,
        borderColor: COLORS.neutral200,
        borderRadius: 12,
        padding: 12,
        height: 76,
        textAlignVertical: 'top',
        fontSize: 13,
        marginBottom: 10,
        color: COLORS.black,
    },
    reviewSubmitBtn: {
        backgroundColor: COLORS.black,
        paddingVertical: 12,
        borderRadius: 99,
        alignItems: 'center',
    },
    reviewSubmitText: { color: COLORS.white, fontWeight: '700', fontSize: 13 },
    reviewCard: {
        backgroundColor: COLORS.white,
        borderRadius: 14,
        padding: 14,
        borderWidth: 1,
        borderColor: COLORS.neutral100,
        marginBottom: 10,
    },
    stickyBar: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        flexDirection: 'row',
        gap: 10,
        paddingHorizontal: 16,
        paddingTop: 12,
        paddingBottom: 18,
        backgroundColor: COLORS.white,
        borderTopWidth: 1,
        borderTopColor: COLORS.neutral200,
    },
    stickyCartBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        backgroundColor: COLORS.black,
        paddingVertical: 14,
        borderRadius: 99,
    },
    stickyBuyBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        backgroundColor: COLORS.primary,
        paddingVertical: 14,
        borderRadius: 99,
    },
    stickyBtnText: { color: COLORS.white, fontSize: 15, fontWeight: '800' },
});

export default ProductDetailScreen;
