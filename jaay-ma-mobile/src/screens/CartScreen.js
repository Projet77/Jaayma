import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Image,
    TextInput,
    ActivityIndicator,
    Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getImageUrl, formatPrice } from '../utils/helpers';
import api from '../services/api';

const PAYMENT_OPTIONS = [
    {
        id: 'wave',
        label: 'Wave',
        sub: 'Mobile Money',
        icon: 'flash-outline',
        color: COLORS.waveBlue,
    },
    {
        id: 'orange-money',
        label: 'Orange Money',
        sub: 'Paiement mobile',
        icon: 'phone-portrait-outline',
        color: COLORS.orangeMoney,
    },
    {
        id: 'livraison',
        label: 'Livraison',
        sub: 'Espèces à la réception',
        icon: 'cash-outline',
        color: COLORS.accentGreen,
    },
];

const CartScreen = ({ navigation }) => {
    const { cartItems, removeFromCart, updateQuantity, clearCart, cartTotal } = useCart();
    const { user } = useAuth();
    const toast = useToast();

    const [paymentMethod, setPaymentMethod] = useState('wave');
    const [whatsappNumber, setWhatsappNumber] = useState('221764297495');

    const [promoCode, setPromoCode] = useState('');
    const [promoResult, setPromoResult] = useState(null);
    const [promoError, setPromoError] = useState('');
    const [promoLoading, setPromoLoading] = useState(false);

    useEffect(() => {
        api.get('/settings')
            .then((res) => {
                if (res.data?.whatsappNumber) {
                    setWhatsappNumber(res.data.whatsappNumber.replace(/\D/g, ''));
                }
            })
            .catch(() => {});
    }, []);

    // Réinitialise le promo si le panier change de montant
    useEffect(() => {
        if (promoResult && promoResult.originalTotal && promoResult.originalTotal !== cartTotal) {
            setPromoResult(null);
        }
    }, [cartTotal, promoResult]);

    const itemCount = cartItems.reduce((acc, i) => acc + (i.quantity || 1), 0);
    const discountAmount = promoResult?.discount || 0;
    const finalTotal = promoResult?.newTotal !== undefined ? promoResult.newTotal : cartTotal;

    const handleApplyPromo = async () => {
        const trimmed = promoCode.trim().toUpperCase();
        if (!trimmed) return;
        setPromoLoading(true);
        setPromoError('');
        try {
            const res = await api.post('/promos/validate', {
                code: trimmed,
                cartTotal,
            });
            setPromoResult({ ...res.data, code: trimmed, originalTotal: cartTotal });
            toast.success(`Code ${trimmed} appliqué !`);
        } catch (err) {
            const msg = err.response?.data?.message || 'Code promo invalide ou expiré.';
            setPromoError(msg);
            setPromoResult(null);
        } finally {
            setPromoLoading(false);
        }
    };

    const handleRemovePromo = () => {
        setPromoResult(null);
        setPromoCode('');
        setPromoError('');
    };

    const handleProceedCheckout = () => {
        navigation.navigate('Checkout', { paymentMethod });
    };

    const handleCheckoutWhatsApp = () => {
        const paymentLabels = {
            wave: 'Wave',
            'orange-money': 'Orange Money',
            livraison: 'Paiement à la livraison',
        };

        let message = `Bonjour Jaay-Ma ! 👋\nJe souhaite passer une commande depuis l'application :\n\n`;
        if (user?.name) {
            message += `👤 Client : ${user.name}\n`;
        }
        message += `📦 Articles (${itemCount}) :\n`;
        cartItems.forEach((item, index) => {
            message += `${index + 1}. ${item.name} (x${item.quantity}) — ${formatPrice(
                item.price * item.quantity
            )}\n`;
        });
        if (promoResult) {
            message += `\n🏷️ Code promo (${promoResult.code}) : -${formatPrice(discountAmount)}`;
        }
        message += `\n💳 Mode de paiement : ${paymentLabels[paymentMethod] || 'Wave'}`;
        message += `\n💰 TOTAL : ${formatPrice(finalTotal)}`;

        const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
        Linking.openURL(url).catch(() => {
            toast.error("Impossible d'ouvrir WhatsApp sur cet appareil.");
        });
    };

    if (cartItems.length === 0) {
        return (
            <View style={styles.container}>
                <ScrollView contentContainerStyle={styles.emptyScroll}>
                    <View style={styles.emptyCard}>
                        <View style={styles.emptyIconWrap}>
                            <Ionicons name="bag-outline" size={42} color={COLORS.black} />
                        </View>
                        <Text style={styles.emptyTitle}>Votre panier est vide</Text>
                        <Text style={styles.emptyDesc}>
                            Découvrez nos offres du moment, nos ventes flash et nos nouveautés livrées partout au Sénégal.
                        </Text>
                        <TouchableOpacity
                            style={styles.btnPrimary}
                            activeOpacity={0.85}
                            onPress={() => navigation.navigate('Catégories')}
                        >
                            <Text style={styles.btnPrimaryText}>Explorer le catalogue</Text>
                            <Ionicons name="arrow-forward" size={18} color={COLORS.white} />
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {/* Header Panier */}
                <View style={styles.topSummaryRow}>
                    <View style={styles.topSummaryLeft}>
                        <Text style={styles.sectionHeading}>Mon Panier</Text>
                        <View style={styles.countPill}>
                            <Text style={styles.countPillText}>
                                {itemCount} {itemCount > 1 ? 'articles' : 'article'}
                            </Text>
                        </View>
                    </View>
                    <TouchableOpacity
                        onPress={() => {
                            clearCart();
                            toast.info('Panier vidé');
                        }}
                    >
                        <Text style={styles.clearText}>Tout vider</Text>
                    </TouchableOpacity>
                </View>

                {/* Liste des articles */}
                {cartItems.map((item) => {
                    const itemId = item.id || item._id;
                    const img = getImageUrl(item.image || item.imageUrl || item.images?.[0]);
                    return (
                        <View key={String(itemId)} style={styles.cartItem}>
                            <TouchableOpacity
                                activeOpacity={0.85}
                                onPress={() =>
                                    navigation.navigate('Catégories', {
                                        screen: 'ProductDetail',
                                        params: { product: item },
                                    })
                                }
                            >
                                <Image source={{ uri: img }} style={styles.itemImage} />
                            </TouchableOpacity>

                            <View style={styles.itemDetails}>
                                <View style={styles.itemHeaderRow}>
                                    <TouchableOpacity
                                        style={{ flex: 1, marginRight: 8 }}
                                        onPress={() =>
                                            navigation.navigate('Catégories', {
                                                screen: 'ProductDetail',
                                                params: { product: item },
                                            })
                                        }
                                    >
                                        <Text style={styles.itemName} numberOfLines={2}>
                                            {item.name}
                                        </Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={styles.deleteBtn}
                                        onPress={() => {
                                            removeFromCart(itemId);
                                            toast.info('Article retiré du panier');
                                        }}
                                    >
                                        <Ionicons name="trash-outline" size={18} color={COLORS.neutral400} />
                                    </TouchableOpacity>
                                </View>

                                <Text style={styles.unitPrice}>{formatPrice(item.price)} / unité</Text>

                                <View style={styles.itemBottomRow}>
                                    <View style={styles.quantityPill}>
                                        <TouchableOpacity
                                            style={styles.qtyBtn}
                                            onPress={() => updateQuantity(itemId, item.quantity - 1)}
                                        >
                                            <Ionicons name="remove" size={15} color={COLORS.black} />
                                        </TouchableOpacity>

                                        <Text style={styles.qtyText}>{item.quantity}</Text>

                                        <TouchableOpacity
                                            style={styles.qtyBtn}
                                            onPress={() => updateQuantity(itemId, item.quantity + 1)}
                                        >
                                            <Ionicons name="add" size={15} color={COLORS.black} />
                                        </TouchableOpacity>
                                    </View>

                                    <Text style={styles.lineTotal}>
                                        {formatPrice(item.price * item.quantity)}
                                    </Text>
                                </View>
                            </View>
                        </View>
                    );
                })}

                {/* Code Promo */}
                <View style={styles.cardBlock}>
                    <View style={styles.blockHeader}>
                        <Ionicons name="pricetag-outline" size={18} color={COLORS.black} />
                        <Text style={styles.blockTitle}>Code promo</Text>
                    </View>

                    {promoResult ? (
                        <View style={styles.promoAppliedBox}>
                            <View style={styles.promoAppliedLeft}>
                                <Ionicons name="checkmark-circle" size={20} color={COLORS.accentGreen} />
                                <View style={{ marginLeft: 10 }}>
                                    <Text style={styles.promoCodeTag}>{promoResult.code}</Text>
                                    <Text style={styles.promoSavedText}>
                                        Réduction de -{formatPrice(discountAmount)}
                                    </Text>
                                </View>
                            </View>
                            <TouchableOpacity onPress={handleRemovePromo} style={styles.promoRemoveBtn}>
                                <Ionicons name="close" size={18} color={COLORS.neutral600} />
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <>
                            <View style={styles.promoRow}>
                                <TextInput
                                    style={styles.promoInput}
                                    placeholder="Ex: BIENVENUE10"
                                    placeholderTextColor={COLORS.neutral400}
                                    value={promoCode}
                                    onChangeText={(txt) => {
                                        setPromoCode(txt);
                                        if (promoError) setPromoError('');
                                    }}
                                    autoCapitalize="characters"
                                />
                                <TouchableOpacity
                                    style={styles.promoApplyBtn}
                                    onPress={handleApplyPromo}
                                    disabled={promoLoading}
                                >
                                    {promoLoading ? (
                                        <ActivityIndicator size="small" color={COLORS.white} />
                                    ) : (
                                        <Text style={styles.promoApplyText}>Appliquer</Text>
                                    )}
                                </TouchableOpacity>
                            </View>
                            {promoError ? <Text style={styles.promoError}>{promoError}</Text> : null}
                        </>
                    )}
                </View>

                {/* Choix rapide du mode de paiement */}
                <View style={styles.cardBlock}>
                    <View style={styles.blockHeader}>
                        <Ionicons name="wallet-outline" size={18} color={COLORS.black} />
                        <Text style={styles.blockTitle}>Mode de paiement souhaité</Text>
                    </View>
                    <View style={styles.paymentRow}>
                        {PAYMENT_OPTIONS.map((opt) => {
                            const selected = paymentMethod === opt.id;
                            return (
                                <TouchableOpacity
                                    key={opt.id}
                                    style={[
                                        styles.paymentOption,
                                        selected && styles.paymentOptionActive,
                                    ]}
                                    activeOpacity={0.85}
                                    onPress={() => setPaymentMethod(opt.id)}
                                >
                                    <View
                                        style={[
                                            styles.paymentIconCircle,
                                            {
                                                backgroundColor: selected
                                                    ? opt.color
                                                    : COLORS.neutral100,
                                            },
                                        ]}
                                    >
                                        <Ionicons
                                            name={opt.icon}
                                            size={18}
                                            color={selected ? COLORS.white : COLORS.neutral600}
                                        />
                                    </View>
                                    <Text
                                        style={[
                                            styles.paymentLabel,
                                            selected && styles.paymentLabelActive,
                                        ]}
                                        numberOfLines={1}
                                    >
                                        {opt.label}
                                    </Text>
                                    <Text style={styles.paymentSub} numberOfLines={1}>
                                        {opt.sub}
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                </View>

                {/* Récapitulatif */}
                <View style={styles.summaryCard}>
                    <View style={styles.summaryLine}>
                        <Text style={styles.summaryLabel}>Sous-total</Text>
                        <Text style={styles.summaryValue}>{formatPrice(cartTotal)}</Text>
                    </View>
                    {discountAmount > 0 && (
                        <View style={styles.summaryLine}>
                            <Text style={[styles.summaryLabel, { color: COLORS.accentGreen }]}>
                                Réduction promo
                            </Text>
                            <Text style={[styles.summaryValue, { color: COLORS.accentGreen }]}>
                                -{formatPrice(discountAmount)}
                            </Text>
                        </View>
                    )}
                    <View style={styles.summaryLine}>
                        <Text style={styles.summaryLabel}>Livraison (Dakar & régions)</Text>
                        <Text style={[styles.summaryValue, { color: COLORS.accentGreen }]}>
                            Rapide 24-48h
                        </Text>
                    </View>
                    <View style={styles.summaryDivider} />
                    <View style={styles.summaryLine}>
                        <Text style={styles.totalLabel}>Total à régler</Text>
                        <Text style={styles.totalValue}>{formatPrice(finalTotal)}</Text>
                    </View>

                    <TouchableOpacity
                        style={styles.checkoutBtn}
                        activeOpacity={0.88}
                        onPress={handleProceedCheckout}
                    >
                        <Text style={styles.checkoutBtnText}>Passer la commande</Text>
                        <Ionicons name="arrow-forward" size={18} color={COLORS.white} />
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.whatsappBtn}
                        activeOpacity={0.85}
                        onPress={handleCheckoutWhatsApp}
                    >
                        <Ionicons name="logo-whatsapp" size={19} color={COLORS.whatsapp} />
                        <Text style={styles.whatsappBtnText}>Commander via WhatsApp</Text>
                    </TouchableOpacity>

                    <View style={styles.trustRow}>
                        <Ionicons name="shield-checkmark-outline" size={15} color={COLORS.neutral500} />
                        <Text style={styles.trustText}>
                            Commande sécurisée • Stock vérifié en temps réel
                        </Text>
                    </View>
                </View>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    scrollContent: {
        padding: 16,
        paddingBottom: 36,
    },
    emptyScroll: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: 20,
    },
    emptyCard: {
        backgroundColor: COLORS.ivory,
        borderRadius: 28,
        padding: 32,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: COLORS.neutral200,
    },
    emptyIconWrap: {
        width: 84,
        height: 84,
        borderRadius: 42,
        backgroundColor: COLORS.white,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 20,
        borderWidth: 1,
        borderColor: COLORS.neutral200,
    },
    emptyTitle: {
        fontSize: 22,
        fontFamily: 'Outfit_900Black',
        color: COLORS.black,
        marginBottom: 8,
    },
    emptyDesc: {
        fontSize: 14,
        fontFamily: 'PlusJakartaSans_400Regular',
        color: COLORS.neutral500,
        textAlign: 'center',
        lineHeight: 21,
        marginBottom: 26,
    },
    btnPrimary: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: COLORS.black,
        paddingVertical: 15,
        paddingHorizontal: 26,
        borderRadius: 999,
    },
    btnPrimaryText: {
        color: COLORS.white,
        fontSize: 15,
        fontFamily: 'PlusJakartaSans_700Bold',
    },
    topSummaryRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 14,
    },
    topSummaryLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    sectionHeading: {
        fontSize: 20,
        fontFamily: 'Outfit_900Black',
        color: COLORS.black,
    },
    countPill: {
        backgroundColor: COLORS.neutral100,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 999,
        borderWidth: 1,
        borderColor: COLORS.neutral200,
    },
    countPillText: {
        fontSize: 12,
        fontFamily: 'PlusJakartaSans_600SemiBold',
        color: COLORS.neutral600,
    },
    clearText: {
        fontSize: 13,
        fontFamily: 'PlusJakartaSans_600SemiBold',
        color: COLORS.accentRed,
    },
    cartItem: {
        flexDirection: 'row',
        backgroundColor: COLORS.white,
        borderRadius: 20,
        padding: 12,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: COLORS.neutral200,
    },
    itemImage: {
        width: 86,
        height: 92,
        borderRadius: 14,
        backgroundColor: COLORS.neutral100,
    },
    itemDetails: {
        flex: 1,
        marginLeft: 12,
        justifyContent: 'space-between',
    },
    itemHeaderRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
    },
    itemName: {
        fontSize: 14,
        fontFamily: 'PlusJakartaSans_700Bold',
        color: COLORS.black,
        lineHeight: 19,
    },
    deleteBtn: {
        padding: 4,
    },
    unitPrice: {
        fontSize: 12,
        fontFamily: 'PlusJakartaSans_400Regular',
        color: COLORS.neutral500,
        marginTop: 2,
    },
    itemBottomRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 10,
    },
    quantityPill: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.neutral100,
        borderRadius: 999,
        paddingHorizontal: 4,
        paddingVertical: 3,
    },
    qtyBtn: {
        width: 26,
        height: 26,
        borderRadius: 13,
        backgroundColor: COLORS.white,
        alignItems: 'center',
        justifyContent: 'center',
    },
    qtyText: {
        fontSize: 13,
        fontFamily: 'PlusJakartaSans_700Bold',
        marginHorizontal: 12,
        color: COLORS.black,
    },
    lineTotal: {
        fontSize: 14,
        fontFamily: 'PlusJakartaSans_700Bold',
        color: COLORS.black,
    },
    cardBlock: {
        backgroundColor: COLORS.white,
        borderRadius: 20,
        padding: 16,
        marginTop: 6,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: COLORS.neutral200,
    },
    blockHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 12,
    },
    blockTitle: {
        fontSize: 14,
        fontFamily: 'PlusJakartaSans_700Bold',
        color: COLORS.black,
    },
    promoRow: {
        flexDirection: 'row',
        gap: 8,
    },
    promoInput: {
        flex: 1,
        backgroundColor: COLORS.neutral50,
        borderWidth: 1,
        borderColor: COLORS.neutral200,
        borderRadius: 14,
        paddingHorizontal: 14,
        paddingVertical: 11,
        fontSize: 14,
        fontFamily: 'PlusJakartaSans_600SemiBold',
        color: COLORS.black,
    },
    promoApplyBtn: {
        backgroundColor: COLORS.black,
        paddingHorizontal: 18,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
    },
    promoApplyText: {
        color: COLORS.white,
        fontSize: 13,
        fontFamily: 'PlusJakartaSans_700Bold',
    },
    promoError: {
        color: COLORS.accentRed,
        fontSize: 12,
        fontFamily: 'PlusJakartaSans_600SemiBold',
        marginTop: 8,
    },
    promoAppliedBox: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#ECFDF5',
        borderWidth: 1,
        borderColor: '#A7F3D0',
        borderRadius: 14,
        padding: 12,
    },
    promoAppliedLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    promoCodeTag: {
        fontSize: 13,
        fontFamily: 'PlusJakartaSans_700Bold',
        color: '#065F46',
    },
    promoSavedText: {
        fontSize: 12,
        fontFamily: 'PlusJakartaSans_600SemiBold',
        color: '#047857',
    },
    promoRemoveBtn: {
        padding: 6,
    },
    paymentRow: {
        flexDirection: 'row',
        gap: 8,
    },
    paymentOption: {
        flex: 1,
        borderRadius: 16,
        borderWidth: 1.5,
        borderColor: COLORS.neutral200,
        backgroundColor: COLORS.neutral50,
        padding: 10,
        alignItems: 'center',
    },
    paymentOptionActive: {
        borderColor: COLORS.black,
        backgroundColor: COLORS.ivory,
    },
    paymentIconCircle: {
        width: 34,
        height: 34,
        borderRadius: 17,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 6,
    },
    paymentLabel: {
        fontSize: 12,
        fontFamily: 'PlusJakartaSans_700Bold',
        color: COLORS.neutral600,
    },
    paymentLabelActive: {
        color: COLORS.black,
    },
    paymentSub: {
        fontSize: 10,
        fontFamily: 'PlusJakartaSans_400Regular',
        color: COLORS.neutral500,
        marginTop: 2,
    },
    summaryCard: {
        backgroundColor: COLORS.white,
        borderRadius: 24,
        padding: 18,
        marginTop: 4,
        borderWidth: 1,
        borderColor: COLORS.neutral200,
    },
    summaryLine: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    summaryLabel: {
        fontSize: 13,
        fontFamily: 'PlusJakartaSans_400Regular',
        color: COLORS.neutral500,
    },
    summaryValue: {
        fontSize: 14,
        fontFamily: 'PlusJakartaSans_600SemiBold',
        color: COLORS.black,
    },
    summaryDivider: {
        height: 1,
        backgroundColor: COLORS.neutral200,
        marginVertical: 10,
    },
    totalLabel: {
        fontSize: 16,
        fontFamily: 'PlusJakartaSans_700Bold',
        color: COLORS.black,
    },
    totalValue: {
        fontSize: 20,
        fontFamily: 'Outfit_900Black',
        color: COLORS.black,
    },
    checkoutBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        backgroundColor: COLORS.black,
        paddingVertical: 16,
        borderRadius: 999,
        marginTop: 14,
    },
    checkoutBtnText: {
        color: COLORS.white,
        fontSize: 15,
        fontFamily: 'PlusJakartaSans_700Bold',
    },
    whatsappBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        backgroundColor: '#F0FDF4',
        borderWidth: 1,
        borderColor: '#BBF7D0',
        paddingVertical: 14,
        borderRadius: 999,
        marginTop: 10,
    },
    whatsappBtnText: {
        color: '#15803D',
        fontSize: 14,
        fontFamily: 'PlusJakartaSans_700Bold',
    },
    trustRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        marginTop: 14,
    },
    trustText: {
        fontSize: 11,
        fontFamily: 'PlusJakartaSans_400Regular',
        color: COLORS.neutral500,
    },
});

export default CartScreen;
