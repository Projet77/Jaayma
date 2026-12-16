import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';
import { getImageUrl, formatPrice } from '../utils/helpers';
import { useToast } from '../context/ToastContext';

const ProductCardMobile = ({
    product,
    onPress,
    onAddToCart,
    onAddToWishlist,
    isWishlisted = false
}) => {
    const toast = useToast();
    const [justAdded, setJustAdded] = useState(false);

    if (!product) return null;

    const outOfStock = product.inStock === false || product.stock === 0;
    const oldPrice = product.originalPrice || product.oldPrice;
    const hasDiscount = oldPrice && oldPrice > product.price;
    const discountPercent = hasDiscount ? Math.round((1 - product.price / oldPrice) * 100) : 0;

    const handleQuickAdd = () => {
        if (outOfStock || !onAddToCart) return;
        onAddToCart(product);
        setJustAdded(true);
        toast.success(`"${product.name}" ajouté au panier`);
        setTimeout(() => setJustAdded(false), 1100);
    };

    return (
        <TouchableOpacity
            style={styles.card}
            onPress={onPress}
            activeOpacity={0.92}
        >
            {/* Image Container */}
            <View style={styles.imageContainer}>
                <Image
                    source={{ uri: getImageUrl(product.image || product.imageUrl || product.images?.[0]) }}
                    style={[styles.image, outOfStock && { opacity: 0.5 }]}
                    resizeMode="cover"
                />

                {/* Top Left Badges */}
                <View style={styles.badgeStack}>
                    {outOfStock ? (
                        <View style={styles.outOfStockBadge}>
                            <Text style={styles.badgeText}>ÉPUISÉ</Text>
                        </View>
                    ) : (
                        <>
                            {discountPercent > 0 && (
                                <View style={styles.discountBadge}>
                                    <Text style={styles.badgeText}>-{discountPercent}%</Text>
                                </View>
                            )}
                            {product.isFeatured && !discountPercent && (
                                <View style={styles.featuredBadge}>
                                    <Text style={styles.featuredBadgeText}>POPULAIRE</Text>
                                </View>
                            )}
                        </>
                    )}
                </View>

                {/* Wishlist Heart Button */}
                {onAddToWishlist && (
                    <TouchableOpacity
                        style={[styles.wishlistBtnTop, isWishlisted && styles.wishlistBtnActive]}
                        onPress={onAddToWishlist}
                        activeOpacity={0.8}
                    >
                        <Ionicons
                            name={isWishlisted ? 'heart' : 'heart-outline'}
                            size={17}
                            color={isWishlisted ? COLORS.accentRed : COLORS.neutral600}
                        />
                    </TouchableOpacity>
                )}
            </View>

            {/* Body */}
            <View style={styles.contentContainer}>
                <View style={styles.metaRow}>
                    <Text style={styles.brand} numberOfLines={1}>
                        {(product.brand || product.category || 'Jaay-Ma').toUpperCase()}
                    </Text>
                    {product.rating > 0 && (
                        <View style={styles.ratingPill}>
                            <Ionicons name="star" size={10} color={COLORS.accentAmber} />
                            <Text style={styles.ratingText}>{Number(product.rating).toFixed(1)}</Text>
                        </View>
                    )}
                </View>

                <Text style={styles.name} numberOfLines={2}>
                    {product.name}
                </Text>

                <View style={styles.bottomRow}>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.price} numberOfLines={1}>
                            {formatPrice(product.price)}
                        </Text>
                        {hasDiscount && (
                            <Text style={styles.originalPrice} numberOfLines={1}>
                                {formatPrice(oldPrice)}
                            </Text>
                        )}
                    </View>

                    {!outOfStock && onAddToCart && (
                        <TouchableOpacity
                            style={[styles.addBtn, justAdded && styles.addBtnAdded]}
                            onPress={handleQuickAdd}
                            activeOpacity={0.85}
                        >
                            <Ionicons
                                name={justAdded ? 'checkmark' : 'bag-add-outline'}
                                size={16}
                                color={COLORS.white}
                            />
                        </TouchableOpacity>
                    )}
                </View>
            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: COLORS.white,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: COLORS.neutral200,
        overflow: 'hidden',
        flex: 1,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
        elevation: 2,
    },
    imageContainer: {
        width: '100%',
        aspectRatio: 0.9,
        backgroundColor: COLORS.ivory,
        position: 'relative',
        overflow: 'hidden',
    },
    image: {
        width: '100%',
        height: '100%',
    },
    badgeStack: {
        position: 'absolute',
        top: 8,
        left: 8,
        gap: 4,
    },
    discountBadge: {
        backgroundColor: COLORS.accentRed,
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 99,
    },
    outOfStockBadge: {
        backgroundColor: COLORS.black,
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 99,
    },
    featuredBadge: {
        backgroundColor: 'rgba(255,255,255,0.94)',
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 99,
    },
    badgeText: {
        color: COLORS.white,
        fontSize: 10,
        fontWeight: '800',
    },
    featuredBadgeText: {
        color: COLORS.black,
        fontSize: 9,
        fontWeight: '800',
        letterSpacing: 0.4,
    },
    wishlistBtnTop: {
        position: 'absolute',
        top: 8,
        right: 8,
        backgroundColor: 'rgba(255,255,255,0.92)',
        width: 32,
        height: 32,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 4,
        elevation: 2,
    },
    wishlistBtnActive: {
        backgroundColor: '#FFF1F2',
    },
    contentContainer: {
        padding: 12,
        flex: 1,
        justifyContent: 'space-between',
    },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 4,
        gap: 4,
    },
    brand: {
        fontSize: 10,
        fontWeight: '700',
        color: COLORS.neutral400,
        letterSpacing: 0.6,
        flex: 1,
    },
    ratingPill: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFBEB',
        paddingHorizontal: 5,
        paddingVertical: 2,
        borderRadius: 6,
        gap: 2,
    },
    ratingText: {
        fontSize: 10,
        fontWeight: '700',
        color: COLORS.text,
    },
    name: {
        fontFamily: 'PlusJakartaSans_600SemiBold',
        fontSize: 13,
        fontWeight: '700',
        color: COLORS.text,
        lineHeight: 18,
        marginBottom: 10,
    },
    bottomRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: 8,
        borderTopWidth: 1,
        borderTopColor: COLORS.neutral100,
        gap: 6,
    },
    price: {
        fontFamily: 'PlusJakartaSans_700Bold',
        fontSize: 14,
        fontWeight: '800',
        color: COLORS.black,
    },
    originalPrice: {
        fontSize: 10,
        color: COLORS.neutral400,
        textDecorationLine: 'line-through',
        marginTop: 1,
    },
    addBtn: {
        width: 34,
        height: 34,
        borderRadius: 17,
        backgroundColor: COLORS.black,
        alignItems: 'center',
        justifyContent: 'center',
    },
    addBtnAdded: {
        backgroundColor: COLORS.accentGreen,
    },
});

export default ProductCardMobile;
