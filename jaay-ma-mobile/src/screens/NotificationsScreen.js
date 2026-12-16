import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    RefreshControl,
    ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import api from '../services/api';
import { COLORS } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const NotificationsScreen = ({ navigation }) => {
    const { user, token } = useAuth();
    const toast = useToast();
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchNotifications = useCallback(async () => {
        try {
            const res = await api.get('/notifications');
            setNotifications(Array.isArray(res.data) ? res.data : []);
        } catch (error) {
            console.log('Erreur fetch notifs:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        if (user && token) {
            fetchNotifications();
        } else {
            setLoading(false);
        }
    }, [user, token, fetchNotifications]);

    const handleRefresh = () => {
        setRefreshing(true);
        fetchNotifications();
    };

    const markAsRead = async (id) => {
        try {
            await api.put(`/notifications/${id}/read`);
            setNotifications((prev) =>
                prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
            );
        } catch (error) {
            console.log('Erreur mark read:', error);
        }
    };

    const markAllAsRead = async () => {
        try {
            await api.put('/notifications/read-all');
            setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
            toast.success('Toutes les notifications sont marquées comme lues');
        } catch (error) {
            console.log('Erreur mark all read:', error);
        }
    };

    const unreadCount = notifications.filter((n) => !n.isRead).length;

    const renderTopBar = () => (
        <View style={styles.headerRow}>
            <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
                <Ionicons name="arrow-back" size={22} color={COLORS.black} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Notifications</Text>
            {unreadCount > 0 ? (
                <TouchableOpacity onPress={markAllAsRead}>
                    <Text style={styles.markAllText}>Tout lire</Text>
                </TouchableOpacity>
            ) : (
                <View style={{ width: 52 }} />
            )}
        </View>
    );

    if (!user) {
        return (
            <SafeAreaView style={styles.container}>
                {renderTopBar()}
                <View style={styles.centerContainer}>
                    <View style={styles.emptyIconCircle}>
                        <Ionicons name="notifications-off-outline" size={38} color={COLORS.neutral500} />
                    </View>
                    <Text style={styles.emptyTitle}>Restez informé</Text>
                    <Text style={styles.emptyText}>
                        Connectez-vous pour suivre l'avancement de vos commandes et recevoir nos offres.
                    </Text>
                    <TouchableOpacity
                        style={styles.loginBtn}
                        onPress={() => navigation.navigate('MainTabs', { screen: 'Profil' })}
                    >
                        <Text style={styles.loginBtnText}>Se connecter</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    if (loading) {
        return (
            <SafeAreaView style={styles.container}>
                {renderTopBar()}
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color={COLORS.black} />
                </View>
            </SafeAreaView>
        );
    }

    const renderItem = ({ item }) => {
        const isOrder =
            (item.title || '').toLowerCase().includes('commande') ||
            (item.message || '').toLowerCase().includes('commande');

        return (
            <TouchableOpacity
                style={[styles.notificationCard, !item.isRead && styles.unreadCard]}
                activeOpacity={0.85}
                onPress={() => {
                    if (!item.isRead) markAsRead(item.id);
                    if (isOrder) {
                        navigation.navigate('MyOrders');
                    }
                }}
            >
                <View
                    style={[
                        styles.iconContainer,
                        !item.isRead && styles.iconContainerUnread,
                    ]}
                >
                    <Ionicons
                        name={isOrder ? 'cube-outline' : 'notifications-outline'}
                        size={20}
                        color={!item.isRead ? COLORS.primary : COLORS.neutral500}
                    />
                </View>
                <View style={styles.contentContainer}>
                    <Text style={[styles.title, !item.isRead && styles.unreadTitle]}>
                        {item.title}
                    </Text>
                    <Text style={styles.message}>{item.message}</Text>
                    <View style={styles.footerRow}>
                        <Text style={styles.date}>
                            {new Date(item.createdAt).toLocaleDateString('fr-FR', {
                                day: 'numeric',
                                month: 'short',
                                hour: '2-digit',
                                minute: '2-digit',
                            })}
                        </Text>
                        {isOrder && (
                            <Text style={styles.orderLink}>Voir mes commandes →</Text>
                        )}
                    </View>
                </View>
                {!item.isRead && <View style={styles.unreadDot} />}
            </TouchableOpacity>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            {renderTopBar()}

            {notifications.length === 0 ? (
                <View style={styles.centerContainer}>
                    <View style={styles.emptyIconCircle}>
                        <Ionicons name="checkmark-done-outline" size={38} color={COLORS.neutral500} />
                    </View>
                    <Text style={styles.emptyTitle}>Tout est à jour</Text>
                    <Text style={styles.emptyText}>
                        Vous n'avez aucune notification pour le moment.
                    </Text>
                </View>
            ) : (
                <FlatList
                    data={notifications}
                    keyExtractor={(item) => String(item.id)}
                    renderItem={renderItem}
                    contentContainerStyle={styles.listContainer}
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={handleRefresh}
                            tintColor={COLORS.black}
                            colors={[COLORS.black]}
                        />
                    }
                />
            )}
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 28,
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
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
    headerTitle: {
        fontSize: 18,
        fontFamily: 'Outfit_900Black',
        color: COLORS.black,
    },
    markAllText: {
        fontSize: 13,
        fontFamily: 'PlusJakartaSans_700Bold',
        color: COLORS.primary,
    },
    emptyIconCircle: {
        width: 78,
        height: 78,
        borderRadius: 39,
        backgroundColor: COLORS.ivory,
        borderWidth: 1,
        borderColor: COLORS.neutral200,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
    },
    emptyTitle: {
        fontSize: 20,
        fontFamily: 'Outfit_900Black',
        color: COLORS.black,
        marginBottom: 6,
    },
    emptyText: {
        fontSize: 14,
        fontFamily: 'PlusJakartaSans_400Regular',
        color: COLORS.neutral500,
        textAlign: 'center',
        lineHeight: 20,
        marginBottom: 22,
    },
    loginBtn: {
        backgroundColor: COLORS.black,
        paddingVertical: 14,
        paddingHorizontal: 28,
        borderRadius: 999,
    },
    loginBtnText: {
        color: COLORS.white,
        fontFamily: 'PlusJakartaSans_700Bold',
        fontSize: 15,
    },
    listContainer: {
        padding: 16,
        paddingBottom: 32,
    },
    notificationCard: {
        flexDirection: 'row',
        backgroundColor: COLORS.white,
        borderRadius: 18,
        padding: 14,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: COLORS.neutral200,
        alignItems: 'flex-start',
    },
    unreadCard: {
        backgroundColor: COLORS.primaryLight,
        borderColor: '#BFDBFE',
    },
    iconContainer: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: COLORS.neutral100,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    iconContainerUnread: {
        backgroundColor: COLORS.white,
    },
    contentContainer: {
        flex: 1,
    },
    title: {
        fontSize: 14,
        fontFamily: 'PlusJakartaSans_600SemiBold',
        color: COLORS.black,
        marginBottom: 4,
    },
    unreadTitle: {
        fontFamily: 'PlusJakartaSans_700Bold',
    },
    message: {
        fontSize: 13,
        fontFamily: 'PlusJakartaSans_400Regular',
        color: COLORS.neutral600,
        marginBottom: 8,
        lineHeight: 19,
    },
    footerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    date: {
        fontSize: 11,
        fontFamily: 'PlusJakartaSans_400Regular',
        color: COLORS.neutral400,
    },
    orderLink: {
        fontSize: 11,
        fontFamily: 'PlusJakartaSans_700Bold',
        color: COLORS.primary,
    },
    unreadDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: COLORS.primary,
        marginTop: 6,
        marginLeft: 8,
    },
});

export default NotificationsScreen;
