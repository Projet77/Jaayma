import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Image,
    ActivityIndicator,
    RefreshControl
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';
import { getImageUrl, formatPrice } from '../utils/helpers';
import api from '../services/api';

const normalizeStatus = (status) => {
    const s = (status || '').toUpperCase().trim();
    if (s === 'EN ATTENTE' || s === 'EN_ATTENTE') return 'EN_ATTENTE';
    if (s === 'PAYEE' || s === 'PAYÉE') return 'PAYEE';
    if (s === 'EXPEDIEE' || s === 'EXPÉDIÉE') return 'EXPEDIEE';
    if (s === 'LIVREE' || s === 'LIVRÉE') return 'LIVREE';
    if (s === 'ANNULEE' || s === 'ANNULÉE') return 'ANNULEE';
    return s || 'EN_ATTENTE';
};

const STATUS_META = {
    EN_ATTENTE: { label: 'En attente', bg: '#FEF3C7', text: '#B45309' },
    PAYEE: { label: 'Payée', bg: '#DBEAFE', text: '#1D4ED8' },
    EXPEDIEE: { label: 'Expédiée', bg: '#F3E8FF', text: '#7E22CE' },
    LIVREE: { label: 'Livrée', bg: '#D1FAE5', text: '#047857' },
    ANNULEE: { label: 'Annulée', bg: '#FEE2E2', text: '#B91C1C' },
};

const STEPS = [
    { key: 'EN_ATTENTE', label: 'Attente', icon: 'time-outline' },
    { key: 'PAYEE', label: 'Payée', icon: 'card-outline' },
    { key: 'EXPEDIEE', label: 'Expédiée', icon: 'car-outline' },
    { key: 'LIVREE', label: 'Livrée', icon: 'checkmark-circle-outline' },
];

const MyOrdersScreen = ({ navigation }) => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [filter, setFilter] = useState('ALL');
    const [error, setError] = useState('');

    const fetchOrders = useCallback(async (isRefresh = false) => {
        try {
            if (!isRefresh) setLoading(true);
            setError('');
            const res = await api.get('/orders/me');
            setOrders(Array.isArray(res.data) ? res.data : []);
        } catch (err) {
            setError(err.response?.data?.message || 'Impossible de charger vos commandes.');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchOrders();
    }, [fetchOrders]);

    const filteredOrders = orders.filter((o) =>
        filter === 'ALL' ? true : normalizeStatus(o.status) === filter
    );

    return (
        <SafeAreaView style={styles.safeArea}>
            {/* Header */}
            <View style={styles.topBar}>
                <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
                    <Ionicons name="arrow-back" size={22} color={COLORS.black} />
                </TouchableOpacity>
                <Text style={styles.topBarTitle}>Mes Commandes</Text>
                <TouchableOpacity style={styles.backBtn} onPress={() => { setRefreshing(true); fetchOrders(true); }}>
                    <Ionicons name="refresh" size={19} color={COLORS.black} />
                </TouchableOpacity>
            </View>

            {/* Filter Pills */}
            {orders.length > 0 && (
                <View style={styles.filtersBar}>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filtersScroll}>
                        {[
                            { key: 'ALL', label: `Toutes (${orders.length})` },
                            { key: 'EN_ATTENTE', label: 'En attente' },
                            { key: 'PAYEE', label: 'Payées' },
                            { key: 'EXPEDIEE', label: 'Expédiées' },
                            { key: 'LIVREE', label: 'Livrées' },
                            { key: 'ANNULEE', label: 'Annulées' },
                        ].map((tab) => {
                            const active = filter === tab.key;
                            return (
                                <TouchableOpacity
                                    key={tab.key}
                                    onPress={() => setFilter(tab.key)}
                                    style={[styles.filterPill, active && styles.filterPillActive]}
                                >
                                    <Text style={[styles.filterText, active && styles.filterTextActive]}>
                                        {tab.label}
                                    </Text>
                                </TouchableOpacity>
                            );
                        })}
                    </ScrollView>
                </View>
            )}

            {loading ? (
                <View style={styles.centerBox}>
                    <ActivityIndicator size="large" color={COLORS.black} />
                    <Text style={styles.loadingText}>Chargement de vos commandes...</Text>
                </View>
            ) : error ? (
                <View style={styles.centerBox}>
                    <Ionicons name="alert-circle-outline" size={44} color={COLORS.accentRed} />
                    <Text style={styles.errorText}>{error}</Text>
                    <TouchableOpacity style={styles.primaryBtn} onPress={() => fetchOrders()}>
                        <Text style={styles.primaryBtnText}>Réessayer</Text>
                    </TouchableOpacity>
                </View>
            ) : orders.length === 0 ? (
                <View style={styles.centerBox}>
                    <View style={styles.emptyIcon}>
                        <Ionicons name="cube-outline" size={40} color={COLORS.neutral400} />
                    </View>
                    <Text style={styles.emptyTitle}>Aucune commande</Text>
                    <Text style={styles.emptySub}>
                        Vos achats et leur suivi de livraison apparaîtront ici.
                    </Text>
                    <TouchableOpacity
                        style={styles.primaryBtn}
                        onPress={() => navigation.navigate('MainTabs', { screen: 'Catégories' })}
                    >
                        <Text style={styles.primaryBtnText}>Découvrir la boutique</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={() => {
                                setRefreshing(true);
                                fetchOrders(true);
                            }}
                        />
                    }
                    showsVerticalScrollIndicator={false}
                >
                    {filteredOrders.length === 0 ? (
                        <Text style={styles.noMatchText}>Aucune commande avec ce statut.</Text>
                    ) : (
                        filteredOrders.map((order) => {
                            const normalized = normalizeStatus(order.status);
                            const meta = STATUS_META[normalized] || STATUS_META.EN_ATTENTE;
                            const stepIdx = STEPS.findIndex((s) => s.key === normalized);
                            const orderRef = (order.id || '').slice(-6).toUpperCase();
                            const dateStr = order.createdAt
                                ? new Date(order.createdAt).toLocaleDateString('fr-SN', {
                                    day: '2-digit',
                                    month: 'short',
                                    year: 'numeric',
                                })
                                : '';

                            return (
                                <View key={order.id} style={styles.orderCard}>
                                    {/* Top Row */}
                                    <View style={styles.orderHeader}>
                                        <View>
                                            <Text style={styles.orderRef}>Commande #{orderRef}</Text>
                                            <Text style={styles.orderDate}>
                                                {dateStr} • <Text style={{ textTransform: 'capitalize' }}>{order.paymentMethod || 'Livraison'}</Text>
                                            </Text>
                                        </View>
                                        <View style={[styles.statusBadge, { backgroundColor: meta.bg }]}>
                                            <Text style={[styles.statusText, { color: meta.text }]}>{meta.label}</Text>
                                        </View>
                                    </View>

                                    {/* Visual Progress Bar */}
                                    {normalized === 'ANNULEE' ? (
                                        <View style={styles.cancelledBar}>
                                            <Ionicons name="close-circle" size={16} color="#B91C1C" />
                                            <Text style={styles.cancelledText}>Cette commande a été annulée.</Text>
                                        </View>
                                    ) : (
                                        <View style={styles.timeline}>
                                            {STEPS.map((st, idx) => {
                                                const done = idx <= stepIdx;
                                                return (
                                                    <React.Fragment key={st.key}>
                                                        <View style={styles.timelineNode}>
                                                            <View style={[styles.timelineDot, done && styles.timelineDotDone]}>
                                                                <Ionicons
                                                                    name={st.icon}
                                                                    size={12}
                                                                    color={done ? COLORS.white : COLORS.neutral400}
                                                                />
                                                            </View>
                                                            <Text style={[styles.timelineLabel, done && styles.timelineLabelDone]}>
                                                                {st.label}
                                                            </Text>
                                                        </View>
                                                        {idx < STEPS.length - 1 && (
                                                            <View
                                                                style={[
                                                                    styles.timelineLine,
                                                                    idx < stepIdx && { backgroundColor: COLORS.accentGreen },
                                                                ]}
                                                            />
                                                        )}
                                                    </React.Fragment>
                                                );
                                            })}
                                        </View>
                                    )}

                                    {/* Items */}
                                    <View style={styles.itemsBox}>
                                        {(order.orderItems || []).map((item) => (
                                            <View key={item.id} style={styles.itemRow}>
                                                <Image
                                                    source={{ uri: getImageUrl(item.product?.image) }}
                                                    style={styles.itemImg}
                                                />
                                                <View style={{ flex: 1 }}>
                                                    <Text style={styles.itemName} numberOfLines={1}>
                                                        {item.product?.name || 'Article'}
                                                    </Text>
                                                    <Text style={styles.itemMeta}>
                                                        Qté : {item.quantity} × {formatPrice(item.price)}
                                                    </Text>
                                                </View>
                                                <Text style={styles.itemTotal}>
                                                    {formatPrice(item.price * item.quantity)}
                                                </Text>
                                            </View>
                                        ))}
                                    </View>

                                    {/* Footer */}
                                    <View style={styles.orderFooter}>
                                        <View style={styles.addressRow}>
                                            <Ionicons name="location-outline" size={14} color={COLORS.neutral400} />
                                            <Text style={styles.addressText} numberOfLines={1}>
                                                {order.shippingAddress || 'Adresse enregistrée'}
                                            </Text>
                                        </View>
                                        <Text style={styles.orderTotal}>{formatPrice(order.totalPrice)}</Text>
                                    </View>
                                </View>
                            );
                        })
                    )}
                </ScrollView>
            )}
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
    filtersBar: {
        backgroundColor: COLORS.white,
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.neutral200,
    },
    filtersScroll: { paddingHorizontal: 16, gap: 8 },
    filterPill: {
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 99,
        backgroundColor: COLORS.neutral100,
        marginRight: 8,
    },
    filterPillActive: { backgroundColor: COLORS.black },
    filterText: { fontSize: 12, fontWeight: '700', color: COLORS.neutral600 },
    filterTextActive: { color: COLORS.white },
    centerBox: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
    loadingText: { marginTop: 12, fontSize: 13, color: COLORS.neutral500 },
    errorText: { marginVertical: 14, fontSize: 14, color: COLORS.accentRed, textAlign: 'center' },
    emptyIcon: {
        width: 76,
        height: 76,
        borderRadius: 38,
        backgroundColor: COLORS.neutral100,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
    },
    emptyTitle: { fontSize: 20, fontWeight: '800', color: COLORS.black, marginBottom: 6 },
    emptySub: { fontSize: 13, color: COLORS.neutral500, textAlign: 'center', marginBottom: 22 },
    primaryBtn: {
        backgroundColor: COLORS.black,
        paddingHorizontal: 26,
        paddingVertical: 14,
        borderRadius: 99,
    },
    primaryBtnText: { color: COLORS.white, fontWeight: '700', fontSize: 14 },
    scrollContent: { padding: 16, paddingBottom: 40 },
    noMatchText: { textAlign: 'center', color: COLORS.neutral500, marginTop: 40, fontSize: 14 },
    orderCard: {
        backgroundColor: COLORS.white,
        borderRadius: 22,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: COLORS.neutral200,
        overflow: 'hidden',
    },
    orderHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        backgroundColor: COLORS.neutral50,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.neutral100,
    },
    orderRef: { fontSize: 15, fontWeight: '800', color: COLORS.black },
    orderDate: { fontSize: 12, color: COLORS.neutral500, marginTop: 2 },
    statusBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 99 },
    statusText: { fontSize: 11, fontWeight: '800' },
    cancelledBar: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: '#FEF2F2',
        paddingHorizontal: 16,
        paddingVertical: 10,
    },
    cancelledText: { fontSize: 12, fontWeight: '600', color: '#B91C1C' },
    timeline: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 14,
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.neutral100,
    },
    timelineNode: { alignItems: 'center', gap: 4 },
    timelineDot: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: COLORS.neutral100,
        alignItems: 'center',
        justifyContent: 'center',
    },
    timelineDotDone: { backgroundColor: COLORS.accentGreen },
    timelineLabel: { fontSize: 10, fontWeight: '600', color: COLORS.neutral400 },
    timelineLabelDone: { color: COLORS.black, fontWeight: '700' },
    timelineLine: {
        flex: 1,
        height: 2,
        backgroundColor: COLORS.neutral200,
        marginHorizontal: 4,
        marginBottom: 14,
    },
    itemsBox: { padding: 16, gap: 12 },
    itemRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    itemImg: { width: 52, height: 52, borderRadius: 12, backgroundColor: COLORS.neutral100 },
    itemName: { fontSize: 14, fontWeight: '700', color: COLORS.black },
    itemMeta: { fontSize: 12, color: COLORS.neutral500, marginTop: 2 },
    itemTotal: { fontSize: 13, fontWeight: '800', color: COLORS.black },
    orderFooter: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 13,
        backgroundColor: COLORS.neutral50,
        borderTopWidth: 1,
        borderTopColor: COLORS.neutral100,
        gap: 10,
    },
    addressRow: { flexDirection: 'row', alignItems: 'center', gap: 4, flex: 1 },
    addressText: { fontSize: 12, color: COLORS.neutral500, flex: 1 },
    orderTotal: { fontSize: 16, fontWeight: '800', color: COLORS.black },
});

export default MyOrdersScreen;
