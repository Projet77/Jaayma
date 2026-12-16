import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TextInput,
    TouchableOpacity,
    Image,
    ActivityIndicator,
    Linking,
    KeyboardAvoidingView,
    Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { getImageUrl, formatPrice } from '../utils/helpers';
import api from '../services/api';

const normalizePayment = (val) => {
    const s = (val || '').toLowerCase();
    if (s.includes('orange')) return 'orange-money';
    if (s.includes('livraison') || s.includes('cash')) return 'livraison';
    return 'wave';
};

const CheckoutScreen = ({ navigation, route }) => {
    const { user, isAuthenticated } = useAuth();
    const { cartItems, cartTotal, clearCart } = useCart();
    const toast = useToast();

    const [step, setStep] = useState(1); // 1: Livraison, 2: Paiement, 3: Confirmation
    const [fullName, setFullName] = useState(user?.name || '');
    const [phone, setPhone] = useState(user?.phone || '');
    const [address, setAddress] = useState(user?.address || '');
    const [city, setCity] = useState(user?.city || 'Dakar');
    const [paymentMethod, setPaymentMethod] = useState(
        normalizePayment(route?.params?.paymentMethod)
    );

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [confirmedOrder, setConfirmedOrder] = useState(null);

    const handleNextStep = () => {
        setErrorMessage('');
        if (!fullName.trim()) return setErrorMessage('Veuillez renseigner votre nom complet.');
        if (!phone.trim()) return setErrorMessage('Veuillez renseigner votre numéro de téléphone.');
        if (!address.trim()) return setErrorMessage('Veuillez renseigner votre adresse de livraison.');
        setStep(2);
    };

    const handlePlaceOrder = async () => {
        setErrorMessage('');
        if (!isAuthenticated) {
            toast.info('Connectez-vous pour valider votre commande.');
            navigation.navigate('MainTabs', { screen: 'Profil' });
            return;
        }
        if (cartItems.length === 0) {
            setErrorMessage('Votre panier est vide.');
            return;
        }

        setIsSubmitting(true);
        try {
            const payload = {
                items: cartItems.map((item) => ({
                    productId: item.id || item._id,
                    quantity: item.quantity || 1,
                })),
                address: address.trim(),
                city: city.trim() || 'Dakar',
                phone: phone.trim(),
                paymentMethod,
            };

            const res = await api.post('/orders', payload);
            const data = res.data;

            setConfirmedOrder(data);
            clearCart();
            toast.success('Commande enregistrée avec succès !');

            if (paymentMethod === 'wave' && data?.wavePaymentUrl) {
                Linking.openURL(data.wavePaymentUrl).catch(() => {});
            }

            setStep(3);
        } catch (err) {
            const msg =
                err.response?.data?.message ||
                "Erreur lors de l'enregistrement de votre commande.";
            setErrorMessage(msg);
            toast.error(msg);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!isAuthenticated && step !== 3) {
        return (
            <SafeAreaView style={styles.safeArea}>
                <View style={styles.topBar}>
                    <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
                        <Ionicons name="arrow-back" size={22} color={COLORS.black} />
                    </TouchableOpacity>
                    <Text style={styles.topBarTitle}>Finaliser la commande</Text>
                    <View style={{ width: 40 }} />
                </View>
                <View style={styles.emptyBox}>
                    <View style={styles.emptyIconCircle}>
                        <Ionicons name="lock-closed-outline" size={34} color={COLORS.black} />
                    </View>
                    <Text style={styles.emptyTitle}>Connexion requise</Text>
                    <Text style={styles.emptySub}>
                        Connectez-vous à votre compte Jaay-Ma pour passer commande et suivre la livraison en temps réel.
                    </Text>
                    <TouchableOpacity
                        style={styles.primaryBtn}
                        onPress={() => navigation.navigate('MainTabs', { screen: 'Profil' })}
                    >
                        <Text style={styles.primaryBtnText}>Se connecter / S'inscrire</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.safeArea}>
            {/* Top Bar */}
            <View style={styles.topBar}>
                <TouchableOpacity
                    style={styles.backBtn}
                    onPress={() => {
                        if (step === 2) setStep(1);
                        else navigation.goBack();
                    }}
                >
                    <Ionicons name="arrow-back" size={22} color={COLORS.black} />
                </TouchableOpacity>
                <Text style={styles.topBarTitle}>
                    {step === 1 ? 'Livraison' : step === 2 ? 'Paiement' : 'Confirmation'}
                </Text>
                <View style={{ width: 40 }} />
            </View>

            {/* Stepper */}
            <View style={styles.stepper}>
                {[
                    { id: 1, label: 'Livraison' },
                    { id: 2, label: 'Paiement' },
                    { id: 3, label: 'Confirmé' },
                ].map((s, idx) => {
                    const done = s.id < step || (step === 3 && s.id === 3);
                    const active = s.id === step;
                    return (
                        <React.Fragment key={s.id}>
                            <View style={styles.stepItem}>
                                <View
                                    style={[
                                        styles.stepCircle,
                                        done && styles.stepCircleDone,
                                        active && !done && styles.stepCircleActive,
                                    ]}
                                >
                                    {done ? (
                                        <Ionicons name="checkmark" size={14} color={COLORS.white} />
                                    ) : (
                                        <Text style={[styles.stepNum, (active || done) && { color: COLORS.white }]}>
                                            {s.id}
                                        </Text>
                                    )}
                                </View>
                                <Text style={[styles.stepLabel, (active || done) && styles.stepLabelActive]}>
                                    {s.label}
                                </Text>
                            </View>
                            {idx < 2 && (
                                <View style={[styles.stepLine, done && { backgroundColor: COLORS.accentGreen }]} />
                            )}
                        </React.Fragment>
                    );
                })}
            </View>

            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                    {errorMessage ? (
                        <View style={styles.errorBanner}>
                            <Ionicons name="alert-circle" size={18} color={COLORS.accentRed} />
                            <Text style={styles.errorBannerText}>{errorMessage}</Text>
                        </View>
                    ) : null}

                    {/* STEP 1 : LIVRAISON */}
                    {step === 1 && (
                        <View style={styles.card}>
                            <Text style={styles.cardTitle}>Coordonnées de livraison</Text>
                            <Text style={styles.cardSub}>Où souhaitez-vous recevoir votre colis ?</Text>

                            <Text style={styles.label}>Nom complet *</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="Ex: Moussa Diop"
                                placeholderTextColor={COLORS.neutral400}
                                value={fullName}
                                onChangeText={setFullName}
                            />

                            <Text style={styles.label}>Téléphone (Wave / OM) *</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="Ex: 77 123 45 67"
                                placeholderTextColor={COLORS.neutral400}
                                keyboardType="phone-pad"
                                value={phone}
                                onChangeText={setPhone}
                            />

                            <Text style={styles.label}>Ville / Région *</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="Dakar, Thiès, Saint-Louis..."
                                placeholderTextColor={COLORS.neutral400}
                                value={city}
                                onChangeText={setCity}
                            />

                            <Text style={styles.label}>Adresse exacte / Quartier *</Text>
                            <TextInput
                                style={[styles.input, { height: 78, textAlignVertical: 'top' }]}
                                placeholder="Ex: Mermoz, Rue 12, près de la pharmacie"
                                placeholderTextColor={COLORS.neutral400}
                                value={address}
                                onChangeText={setAddress}
                                multiline
                            />

                            <TouchableOpacity style={styles.primaryBtn} onPress={handleNextStep}>
                                <Text style={styles.primaryBtnText}>Continuer vers le paiement</Text>
                                <Ionicons name="arrow-forward" size={18} color={COLORS.white} />
                            </TouchableOpacity>
                        </View>
                    )}

                    {/* STEP 2 : PAIEMENT */}
                    {step === 2 && (
                        <>
                            <View style={styles.card}>
                                <Text style={styles.cardTitle}>Moyen de paiement</Text>
                                <Text style={styles.cardSub}>Sélectionnez votre mode de règlement</Text>

                                {[
                                    {
                                        id: 'wave',
                                        title: 'Wave Sénégal',
                                        sub: 'Paiement instantané par lien Wave officiel',
                                        badge: 'W',
                                        badgeColor: COLORS.waveBlue,
                                        tag: 'Recommandé',
                                    },
                                    {
                                        id: 'orange-money',
                                        title: 'Orange Money',
                                        sub: 'Transfert mobile sécurisé',
                                        badge: 'OM',
                                        badgeColor: COLORS.orangeMoney,
                                    },
                                    {
                                        id: 'livraison',
                                        title: 'Paiement à la livraison',
                                        sub: 'Réglez en espèces à la réception',
                                        badge: 'CASH',
                                        badgeColor: COLORS.accentGreen,
                                        tag: 'À réception',
                                    },
                                ].map((opt) => {
                                    const selected = paymentMethod === opt.id;
                                    return (
                                        <TouchableOpacity
                                            key={opt.id}
                                            activeOpacity={0.85}
                                            onPress={() => setPaymentMethod(opt.id)}
                                            style={[
                                                styles.paymentOption,
                                                selected && styles.paymentOptionActive,
                                            ]}
                                        >
                                            <View style={[styles.payBadge, { backgroundColor: opt.badgeColor }]}>
                                                <Text style={styles.payBadgeText}>{opt.badge}</Text>
                                            </View>
                                            <View style={{ flex: 1 }}>
                                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                                                    <Text style={styles.payTitle}>{opt.title}</Text>
                                                    {opt.tag && (
                                                        <View style={styles.payTag}>
                                                            <Text style={styles.payTagText}>{opt.tag}</Text>
                                                        </View>
                                                    )}
                                                </View>
                                                <Text style={styles.paySub}>{opt.sub}</Text>
                                            </View>
                                            <Ionicons
                                                name={selected ? 'radio-button-on' : 'radio-button-off'}
                                                size={22}
                                                color={selected ? COLORS.black : COLORS.neutral300}
                                            />
                                        </TouchableOpacity>
                                    );
                                })}
                            </View>

                            {/* Récapitulatif */}
                            <View style={styles.card}>
                                <Text style={styles.cardTitle}>Récapitulatif ({cartItems.length})</Text>
                                {cartItems.map((item) => (
                                    <View key={(item.id || item._id).toString()} style={styles.summaryRow}>
                                        <Image
                                            source={{ uri: getImageUrl(item.image || item.images?.[0]) }}
                                            style={styles.summaryImg}
                                        />
                                        <View style={{ flex: 1 }}>
                                            <Text style={styles.summaryName} numberOfLines={1}>{item.name}</Text>
                                            <Text style={styles.summaryQty}>Qté : {item.quantity}</Text>
                                        </View>
                                        <Text style={styles.summaryPrice}>
                                            {formatPrice(item.price * item.quantity)}
                                        </Text>
                                    </View>
                                ))}
                                <View style={styles.summaryDivider} />
                                <View style={styles.summaryTotalRow}>
                                    <Text style={styles.summaryTotalLabel}>Livraison</Text>
                                    <Text style={[styles.summaryTotalLabel, { color: COLORS.accentGreen, fontWeight: '700' }]}>
                                        Gratuite
                                    </Text>
                                </View>
                                <View style={styles.summaryTotalRow}>
                                    <Text style={styles.summaryTotalMain}>Total estimé</Text>
                                    <Text style={styles.summaryTotalPrice}>{formatPrice(cartTotal)}</Text>
                                </View>
                                <Text style={styles.serverNote}>
                                    Le montant final est vérifié et calculé côté serveur à partir des prix officiels.
                                </Text>

                                <TouchableOpacity
                                    style={[
                                        styles.primaryBtn,
                                        paymentMethod === 'wave' && { backgroundColor: COLORS.waveBlue },
                                        isSubmitting && { opacity: 0.6 },
                                    ]}
                                    disabled={isSubmitting}
                                    onPress={handlePlaceOrder}
                                >
                                    {isSubmitting ? (
                                        <ActivityIndicator color={COLORS.white} />
                                    ) : (
                                        <>
                                            <Text style={styles.primaryBtnText}>
                                                {paymentMethod === 'wave'
                                                    ? 'Payer avec Wave'
                                                    : 'Confirmer la commande'}
                                            </Text>
                                            <Ionicons
                                                name={paymentMethod === 'wave' ? 'open-outline' : 'checkmark-circle-outline'}
                                                size={18}
                                                color={COLORS.white}
                                            />
                                        </>
                                    )}
                                </TouchableOpacity>
                            </View>
                        </>
                    )}

                    {/* STEP 3 : CONFIRMATION */}
                    {step === 3 && confirmedOrder && (
                        <View style={[styles.card, { alignItems: 'center', paddingVertical: 32 }]}>
                            <View style={styles.successCircle}>
                                <Ionicons name="checkmark" size={38} color={COLORS.accentGreen} />
                            </View>
                            <Text style={styles.confirmTitle}>Commande confirmée !</Text>
                            <Text style={styles.confirmSub}>
                                Votre commande est enregistrée sous le statut EN ATTENTE. Un email récapitulatif vous a été envoyé.
                            </Text>

                            <View style={styles.confirmBox}>
                                <View style={styles.confirmRow}>
                                    <Text style={styles.confirmKey}>Référence</Text>
                                    <Text style={styles.confirmVal}>
                                        #{confirmedOrder.orderRef || confirmedOrder.orderId?.slice(-6).toUpperCase()}
                                    </Text>
                                </View>
                                <View style={styles.confirmRow}>
                                    <Text style={styles.confirmKey}>Paiement</Text>
                                    <Text style={[styles.confirmVal, { textTransform: 'capitalize' }]}>
                                        {confirmedOrder.order?.paymentMethod || paymentMethod}
                                    </Text>
                                </View>
                                <View style={styles.confirmRow}>
                                    <Text style={styles.confirmKey}>Adresse</Text>
                                    <Text style={[styles.confirmVal, { maxWidth: '60%', textAlign: 'right' }]} numberOfLines={2}>
                                        {confirmedOrder.order?.shippingAddress || address}
                                    </Text>
                                </View>
                                <View style={[styles.confirmRow, { borderBottomWidth: 0, paddingBottom: 0 }]}>
                                    <Text style={[styles.confirmKey, { fontWeight: '700', color: COLORS.black }]}>Total</Text>
                                    <Text style={styles.confirmTotal}>
                                        {formatPrice(confirmedOrder.totalPrice || confirmedOrder.order?.totalPrice)}
                                    </Text>
                                </View>
                            </View>

                            {paymentMethod === 'wave' && confirmedOrder.wavePaymentUrl && (
                                <TouchableOpacity
                                    style={[styles.primaryBtn, { backgroundColor: COLORS.waveBlue, width: '100%', marginBottom: 10 }]}
                                    onPress={() => Linking.openURL(confirmedOrder.wavePaymentUrl).catch(() => {})}
                                >
                                    <Text style={styles.primaryBtnText}>Ouvrir le lien Wave</Text>
                                    <Ionicons name="open-outline" size={18} color={COLORS.white} />
                                </TouchableOpacity>
                            )}

                            <TouchableOpacity
                                style={[styles.primaryBtn, { width: '100%' }]}
                                onPress={() => navigation.replace('MyOrders')}
                            >
                                <Text style={styles.primaryBtnText}>Suivre mes commandes</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.secondaryBtn}
                                onPress={() => navigation.navigate('MainTabs', { screen: 'Accueil' })}
                            >
                                <Text style={styles.secondaryBtnText}>Retour à l'accueil</Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: COLORS.background },
    topBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: COLORS.white,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.neutral200,
    },
    backBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: COLORS.neutral100,
        alignItems: 'center',
        justifyContent: 'center',
    },
    topBarTitle: {
        fontFamily: 'Outfit_500Medium',
        fontSize: 18,
        fontWeight: '700',
        color: COLORS.black,
    },
    stepper: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: COLORS.white,
        paddingHorizontal: 20,
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.neutral200,
    },
    stepItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    stepCircle: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: COLORS.neutral200,
        alignItems: 'center',
        justifyContent: 'center',
    },
    stepCircleActive: { backgroundColor: COLORS.black },
    stepCircleDone: { backgroundColor: COLORS.accentGreen },
    stepNum: { fontSize: 12, fontWeight: '700', color: COLORS.neutral500 },
    stepLabel: { fontSize: 12, fontWeight: '600', color: COLORS.neutral400 },
    stepLabelActive: { color: COLORS.black, fontWeight: '700' },
    stepLine: { flex: 1, height: 2, backgroundColor: COLORS.neutral200, marginHorizontal: 8 },
    scrollContent: { padding: 16, paddingBottom: 40 },
    errorBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: '#FEF2F2',
        borderWidth: 1,
        borderColor: '#FECACA',
        padding: 12,
        borderRadius: 14,
        marginBottom: 14,
    },
    errorBannerText: { flex: 1, color: '#B91C1C', fontSize: 13, fontWeight: '600' },
    card: {
        backgroundColor: COLORS.white,
        borderRadius: 24,
        padding: 20,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: COLORS.neutral200,
    },
    cardTitle: {
        fontFamily: 'Outfit_500Medium',
        fontSize: 19,
        fontWeight: '700',
        color: COLORS.black,
        marginBottom: 4,
    },
    cardSub: { fontSize: 13, color: COLORS.neutral500, marginBottom: 18 },
    label: {
        fontSize: 12,
        fontWeight: '700',
        color: COLORS.neutral600,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        marginBottom: 6,
    },
    input: {
        backgroundColor: COLORS.neutral50,
        borderWidth: 1,
        borderColor: COLORS.neutral200,
        borderRadius: 14,
        paddingHorizontal: 14,
        paddingVertical: 12,
        fontSize: 14,
        color: COLORS.black,
        marginBottom: 14,
    },
    paymentOption: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        padding: 14,
        borderRadius: 16,
        borderWidth: 1.5,
        borderColor: COLORS.neutral200,
        marginBottom: 10,
        backgroundColor: COLORS.white,
    },
    paymentOptionActive: {
        borderColor: COLORS.black,
        backgroundColor: COLORS.neutral50,
    },
    payBadge: {
        width: 44,
        height: 44,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    payBadgeText: { color: COLORS.white, fontWeight: '800', fontSize: 12 },
    payTitle: { fontSize: 14, fontWeight: '700', color: COLORS.black },
    paySub: { fontSize: 12, color: COLORS.neutral500, marginTop: 2 },
    payTag: {
        backgroundColor: COLORS.primaryLight,
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 10,
    },
    payTagText: { fontSize: 10, fontWeight: '700', color: COLORS.primary },
    summaryRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingVertical: 8,
    },
    summaryImg: { width: 44, height: 44, borderRadius: 10, backgroundColor: COLORS.neutral100 },
    summaryName: { fontSize: 13, fontWeight: '700', color: COLORS.black },
    summaryQty: { fontSize: 12, color: COLORS.neutral500 },
    summaryPrice: { fontSize: 13, fontWeight: '700', color: COLORS.black },
    summaryDivider: { height: 1, backgroundColor: COLORS.neutral200, marginVertical: 12 },
    summaryTotalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 6,
    },
    summaryTotalLabel: { fontSize: 13, color: COLORS.neutral500 },
    summaryTotalMain: { fontSize: 16, fontWeight: '700', color: COLORS.black },
    summaryTotalPrice: { fontSize: 20, fontWeight: '800', color: COLORS.black },
    serverNote: { fontSize: 11, color: COLORS.neutral400, marginTop: 6, marginBottom: 16 },
    primaryBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        backgroundColor: COLORS.black,
        paddingVertical: 15,
        paddingHorizontal: 20,
        borderRadius: 99,
        marginTop: 6,
    },
    primaryBtnText: { color: COLORS.white, fontSize: 15, fontWeight: '700' },
    secondaryBtn: {
        width: '100%',
        paddingVertical: 14,
        borderRadius: 99,
        backgroundColor: COLORS.neutral100,
        alignItems: 'center',
        marginTop: 10,
    },
    secondaryBtnText: { color: COLORS.black, fontSize: 14, fontWeight: '700' },
    successCircle: {
        width: 72,
        height: 72,
        borderRadius: 36,
        backgroundColor: '#ECFDF5',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
    },
    confirmTitle: { fontSize: 24, fontWeight: '800', color: COLORS.black, marginBottom: 8 },
    confirmSub: {
        fontSize: 13,
        color: COLORS.neutral500,
        textAlign: 'center',
        lineHeight: 20,
        marginBottom: 22,
    },
    confirmBox: {
        width: '100%',
        backgroundColor: COLORS.neutral50,
        borderRadius: 18,
        padding: 16,
        borderWidth: 1,
        borderColor: COLORS.neutral200,
        marginBottom: 20,
    },
    confirmRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingBottom: 10,
        marginBottom: 10,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.neutral200,
    },
    confirmKey: { fontSize: 13, color: COLORS.neutral500 },
    confirmVal: { fontSize: 13, fontWeight: '700', color: COLORS.black },
    confirmTotal: { fontSize: 18, fontWeight: '800', color: COLORS.accentGreen },
    emptyBox: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 32,
    },
    emptyIconCircle: {
        width: 72,
        height: 72,
        borderRadius: 36,
        backgroundColor: COLORS.neutral100,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 18,
    },
    emptyTitle: { fontSize: 22, fontWeight: '800', color: COLORS.black, marginBottom: 8 },
    emptySub: {
        fontSize: 14,
        color: COLORS.neutral500,
        textAlign: 'center',
        lineHeight: 21,
        marginBottom: 24,
    },
});

export default CheckoutScreen;
