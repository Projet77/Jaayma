import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    ScrollView,
    ActivityIndicator,
    FlatList,
    Image,
    Modal,
    Linking,
    Alert,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useWishlist } from '../context/WishlistContext';
import api from '../services/api';
import { getImageUrl, formatPrice } from '../utils/helpers';

const ProfileScreen = ({ navigation }) => {
    const {
        user,
        login,
        register,
        logout,
        updateProfile,
        isAuthenticated,
        isLoading,
    } = useAuth();
    const { wishlistItems } = useWishlist();
    const toast = useToast();

    // Auth form state
    const [isLoginView, setIsLoginView] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [phone, setPhone] = useState('');
    const [address, setAddress] = useState('');
    const [city, setCity] = useState('');
    const [authLoading, setAuthLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');

    // Edit profile modal state
    const [editModalVisible, setEditModalVisible] = useState(false);
    const [editName, setEditName] = useState('');
    const [editPhone, setEditPhone] = useState('');
    const [editAddress, setEditAddress] = useState('');
    const [editCity, setEditCity] = useState('');
    const [savingProfile, setSavingProfile] = useState(false);

    // Extra info
    const [popularProducts, setPopularProducts] = useState([]);
    const [ordersCount, setOrdersCount] = useState(null);

    useEffect(() => {
        if (isAuthenticated) {
            fetchPopularProducts();
            fetchOrdersCount();
        }
    }, [isAuthenticated]);

    const fetchPopularProducts = async () => {
        try {
            const response = await api.get('/products');
            const list = Array.isArray(response.data)
                ? response.data
                : response.data?.data || [];
            setPopularProducts(list.slice(0, 8));
        } catch (error) {
            console.log('Erreur chargement produits populaires:', error);
        }
    };

    const fetchOrdersCount = async () => {
        try {
            const res = await api.get('/orders/me');
            const list = Array.isArray(res.data) ? res.data : res.data?.orders || [];
            setOrdersCount(list.length);
        } catch {
            setOrdersCount(null);
        }
    };

    const openEditModal = () => {
        setEditName(user?.name || '');
        setEditPhone(user?.phone || '');
        setEditAddress(user?.address || '');
        setEditCity(user?.city || 'Dakar');
        setEditModalVisible(true);
    };

    const handleSaveProfile = async () => {
        if (!editName.trim()) {
            toast.error('Veuillez renseigner votre nom.');
            return;
        }
        setSavingProfile(true);
        const res = await updateProfile({
            name: editName.trim(),
            phone: editPhone.trim(),
            address: editAddress.trim(),
            city: editCity.trim(),
        });
        setSavingProfile(false);
        if (res.success) {
            setEditModalVisible(false);
            toast.success('Profil mis à jour avec succès !');
        } else {
            toast.error(res.error || 'Impossible de mettre à jour le profil.');
        }
    };

    const handleAuth = async () => {
        setErrorMsg('');
        setAuthLoading(true);
        let res;
        if (isLoginView) {
            if (!email.trim() || !password) {
                setAuthLoading(false);
                return setErrorMsg('Veuillez remplir tous les champs.');
            }
            res = await login(email.trim(), password);
        } else {
            if (!firstName.trim() || !lastName.trim() || !email.trim() || !password) {
                setAuthLoading(false);
                return setErrorMsg('Veuillez remplir tous les champs obligatoires.');
            }
            const fullName = `${firstName.trim()} ${lastName.trim()}`;
            res = await register(fullName, email.trim(), password, {
                phone: phone.trim(),
                address: address.trim(),
                city: city.trim() || 'Dakar',
            });
        }

        setAuthLoading(false);
        if (!res.success) {
            setErrorMsg(res.error || 'Une erreur est survenue.');
            toast.error(res.error || 'Échec de la connexion');
        } else {
            toast.success(isLoginView ? 'Ravi de vous revoir !' : 'Compte créé avec succès !');
        }
    };

    const handleLogout = async () => {
        await logout();
        toast.info('Vous êtes déconnecté.');
    };

    const handleSupportWhatsApp = () => {
        const msg = `Bonjour le support Jaay-Ma, j'ai une question concernant mon compte (${user?.email || ''}).`;
        Linking.openURL(`https://wa.me/221764297495?text=${encodeURIComponent(msg)}`).catch(() => {
            toast.error("Impossible d'ouvrir WhatsApp.");
        });
    };

    const handleLegalInfo = () => {
        Alert.alert(
            'Jaay-Ma Sénégal',
            'Vos paiements Wave, Orange Money et livraisons sont sécurisés.\n\n• Livraison express Dakar (24h) & régions (48h)\n• Retour gratuit sous 7 jours\n• Service client 7j/7 sur WhatsApp'
        );
    };

    if (isLoading) {
        return (
            <View style={[styles.container, styles.centerAll]}>
                <ActivityIndicator size="large" color={COLORS.black} />
            </View>
        );
    }

    if (!isAuthenticated) {
        return (
            <KeyboardAvoidingView
                style={{ flex: 1, backgroundColor: COLORS.background }}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollAuth}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                >
                    <View style={styles.authCard}>
                        <View style={styles.authHeader}>
                            <View style={styles.authIconCircle}>
                                <Ionicons name="person-outline" size={28} color={COLORS.white} />
                            </View>
                            <Text style={styles.authTitle}>
                                {isLoginView ? 'Bon retour' : 'Créer un compte'}
                            </Text>
                            <Text style={styles.authSubtitle}>
                                Suivez vos commandes, enregistrez votre adresse et commandez en un clic.
                            </Text>
                        </View>

                        {/* Switcher Connexion / Inscription */}
                        <View style={styles.modeSwitch}>
                            <TouchableOpacity
                                style={[styles.modeTab, isLoginView && styles.modeTabActive]}
                                onPress={() => {
                                    setIsLoginView(true);
                                    setErrorMsg('');
                                }}
                            >
                                <Text style={[styles.modeTabText, isLoginView && styles.modeTabTextActive]}>
                                    Connexion
                                </Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.modeTab, !isLoginView && styles.modeTabActive]}
                                onPress={() => {
                                    setIsLoginView(false);
                                    setErrorMsg('');
                                }}
                            >
                                <Text style={[styles.modeTabText, !isLoginView && styles.modeTabTextActive]}>
                                    Inscription
                                </Text>
                            </TouchableOpacity>
                        </View>

                        {errorMsg ? (
                            <View style={styles.errorBanner}>
                                <Ionicons name="alert-circle" size={18} color={COLORS.accentRed} />
                                <Text style={styles.errorBannerText}>{errorMsg}</Text>
                            </View>
                        ) : null}

                        {!isLoginView && (
                            <View style={styles.row}>
                                <View style={[styles.inputGroup, { flex: 1, marginRight: 6 }]}>
                                    <Text style={styles.label}>Prénom *</Text>
                                    <TextInput
                                        style={styles.input}
                                        placeholder="Moussa"
                                        placeholderTextColor={COLORS.neutral400}
                                        value={firstName}
                                        onChangeText={setFirstName}
                                    />
                                </View>
                                <View style={[styles.inputGroup, { flex: 1, marginLeft: 6 }]}>
                                    <Text style={styles.label}>Nom *</Text>
                                    <TextInput
                                        style={styles.input}
                                        placeholder="Diop"
                                        placeholderTextColor={COLORS.neutral400}
                                        value={lastName}
                                        onChangeText={setLastName}
                                    />
                                </View>
                            </View>
                        )}

                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Adresse e-mail *</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="nom@exemple.com"
                                placeholderTextColor={COLORS.neutral400}
                                value={email}
                                onChangeText={setEmail}
                                keyboardType="email-address"
                                autoCapitalize="none"
                            />
                        </View>

                        {!isLoginView && (
                            <>
                                <View style={styles.inputGroup}>
                                    <Text style={styles.label}>Téléphone</Text>
                                    <TextInput
                                        style={styles.input}
                                        placeholder="77 123 45 67"
                                        placeholderTextColor={COLORS.neutral400}
                                        value={phone}
                                        onChangeText={setPhone}
                                        keyboardType="phone-pad"
                                    />
                                </View>

                                <View style={styles.row}>
                                    <View style={[styles.inputGroup, { flex: 1.4, marginRight: 6 }]}>
                                        <Text style={styles.label}>Quartier / Adresse</Text>
                                        <TextInput
                                            style={styles.input}
                                            placeholder="Sacré-Cœur 3"
                                            placeholderTextColor={COLORS.neutral400}
                                            value={address}
                                            onChangeText={setAddress}
                                        />
                                    </View>
                                    <View style={[styles.inputGroup, { flex: 1, marginLeft: 6 }]}>
                                        <Text style={styles.label}>Ville</Text>
                                        <TextInput
                                            style={styles.input}
                                            placeholder="Dakar"
                                            placeholderTextColor={COLORS.neutral400}
                                            value={city}
                                            onChangeText={setCity}
                                        />
                                    </View>
                                </View>
                            </>
                        )}

                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Mot de passe *</Text>
                            <View style={styles.passwordWrap}>
                                <TextInput
                                    style={styles.passwordInput}
                                    placeholder="••••••••"
                                    placeholderTextColor={COLORS.neutral400}
                                    value={password}
                                    onChangeText={setPassword}
                                    secureTextEntry={!showPassword}
                                />
                                <TouchableOpacity
                                    style={styles.eyeBtn}
                                    onPress={() => setShowPassword(!showPassword)}
                                >
                                    <Ionicons
                                        name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                                        size={20}
                                        color={COLORS.neutral500}
                                    />
                                </TouchableOpacity>
                            </View>
                        </View>

                        <TouchableOpacity
                            style={styles.authBtn}
                            activeOpacity={0.88}
                            onPress={handleAuth}
                            disabled={authLoading}
                        >
                            {authLoading ? (
                                <ActivityIndicator color={COLORS.white} />
                            ) : (
                                <Text style={styles.authBtnText}>
                                    {isLoginView ? 'Se connecter' : 'Créer mon compte'}
                                </Text>
                            )}
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        );
    }

    const renderMenuItem = (icon, title, onPress, options = {}) => (
        <TouchableOpacity style={styles.menuItem} activeOpacity={0.75} onPress={onPress}>
            <View style={styles.menuItemLeft}>
                <View
                    style={[
                        styles.menuIconWrap,
                        options.accentBg && { backgroundColor: options.accentBg },
                    ]}
                >
                    <Ionicons
                        name={icon}
                        size={20}
                        color={options.iconColor || COLORS.black}
                    />
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={styles.menuItemTitle}>{title}</Text>
                    {options.subtitle ? (
                        <Text style={styles.menuItemSubtitle} numberOfLines={1}>
                            {options.subtitle}
                        </Text>
                    ) : null}
                </View>
            </View>
            <View style={styles.menuItemRight}>
                {options.badge !== null && options.badge !== undefined ? (
                    <View style={styles.menuBadge}>
                        <Text style={styles.menuBadgeText}>{options.badge}</Text>
                    </View>
                ) : null}
                {options.value ? <Text style={styles.menuItemValue}>{options.value}</Text> : null}
                <Ionicons name="chevron-forward" size={18} color={COLORS.neutral400} />
            </View>
        </TouchableOpacity>
    );

    const initials = (user?.name || 'U')
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();

    return (
        <View style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollProfile}>
                {/* Profile Hero Card */}
                <View style={styles.profileHero}>
                    <View style={styles.avatarContainer}>
                        <Text style={styles.avatarText}>{initials}</Text>
                    </View>
                    <Text style={styles.userName}>{user?.name || 'Client Jaay-Ma'}</Text>
                    <Text style={styles.userEmail}>{user?.email || ''}</Text>

                    {(user?.phone || user?.city) && (
                        <View style={styles.userMetaRow}>
                            {user?.phone ? (
                                <View style={styles.metaChip}>
                                    <Ionicons name="call-outline" size={12} color={COLORS.neutral600} />
                                    <Text style={styles.metaChipText}>{user.phone}</Text>
                                </View>
                            ) : null}
                            {user?.city ? (
                                <View style={styles.metaChip}>
                                    <Ionicons name="location-outline" size={12} color={COLORS.neutral600} />
                                    <Text style={styles.metaChipText}>{user.city}</Text>
                                </View>
                            ) : null}
                        </View>
                    )}

                    {/* Quick Action Shortcuts */}
                    <View style={styles.quickGrid}>
                        <TouchableOpacity
                            style={styles.quickCard}
                            onPress={() => navigation.navigate('MyOrders')}
                        >
                            <Ionicons name="cube-outline" size={22} color={COLORS.black} />
                            <Text style={styles.quickCount}>
                                {ordersCount !== null ? ordersCount : '—'}
                            </Text>
                            <Text style={styles.quickLabel}>Commandes</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.quickCard}
                            onPress={() => navigation.navigate('Favoris')}
                        >
                            <Ionicons name="heart-outline" size={22} color={COLORS.accentRed} />
                            <Text style={styles.quickCount}>{wishlistItems.length}</Text>
                            <Text style={styles.quickLabel}>Favoris</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.quickCard}
                            onPress={() => navigation.navigate('Notifications')}
                        >
                            <Ionicons name="notifications-outline" size={22} color={COLORS.primary} />
                            <Text style={styles.quickCount}>Alertes</Text>
                            <Text style={styles.quickLabel}>Suivi</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Compte & Commandes */}
                <Text style={styles.groupLabel}>MON ESPACE</Text>
                <View style={styles.menuCard}>
                    {renderMenuItem('cube-outline', 'Mes commandes', () => navigation.navigate('MyOrders'), {
                        subtitle: 'Suivre mes livraisons et paiements',
                        badge: ordersCount > 0 ? ordersCount : null,
                        accentBg: COLORS.primaryLight,
                        iconColor: COLORS.primary,
                    })}
                    {renderMenuItem('person-outline', 'Informations personnelles', openEditModal, {
                        subtitle: user?.phone || 'Ajouter votre téléphone',
                    })}
                    {renderMenuItem('location-outline', 'Adresse de livraison', openEditModal, {
                        subtitle: user?.address
                            ? `${user.address}${user?.city ? `, ${user.city}` : ''}`
                            : 'Définir une adresse par défaut',
                    })}
                </View>

                {/* Assistance & App */}
                <Text style={styles.groupLabel}>ASSISTANCE & INFOS</Text>
                <View style={styles.menuCard}>
                    {renderMenuItem('logo-whatsapp', 'Support client WhatsApp', handleSupportWhatsApp, {
                        subtitle: 'Réponse rapide 7j/7',
                        accentBg: '#ECFDF5',
                        iconColor: COLORS.whatsapp,
                    })}
                    {renderMenuItem('shield-checkmark-outline', 'Garanties & Politiques', handleLegalInfo)}
                    {renderMenuItem('information-circle-outline', 'Version Jaay-Ma', () => {}, {
                        value: '2.0.0',
                    })}
                </View>

                {/* Logout */}
                <TouchableOpacity style={styles.logoutCard} activeOpacity={0.8} onPress={handleLogout}>
                    <Ionicons name="log-out-outline" size={20} color={COLORS.accentRed} />
                    <Text style={styles.logoutText}>Se déconnecter</Text>
                </TouchableOpacity>

                {/* Popular Products Carousel */}
                {popularProducts.length > 0 && (
                    <View style={styles.popularSection}>
                        <Text style={styles.popularTitle}>Recommandés pour vous</Text>
                        <FlatList
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            data={popularProducts}
                            keyExtractor={(item) => String(item.id || item._id)}
                            contentContainerStyle={{ paddingHorizontal: 16 }}
                            renderItem={({ item }) => (
                                <TouchableOpacity
                                    style={styles.popularCard}
                                    activeOpacity={0.88}
                                    onPress={() =>
                                        navigation.navigate('Catégories', {
                                            screen: 'ProductDetail',
                                            params: { product: item },
                                        })
                                    }
                                >
                                    <Image
                                        source={{ uri: getImageUrl(item.image || item.images?.[0]) }}
                                        style={styles.popularImage}
                                    />
                                    <View style={styles.popularInfo}>
                                        <Text style={styles.popularName} numberOfLines={1}>
                                            {item.name}
                                        </Text>
                                        <Text style={styles.popularPrice}>
                                            {formatPrice(item.price)}
                                        </Text>
                                    </View>
                                </TouchableOpacity>
                            )}
                        />
                    </View>
                )}
            </ScrollView>

            {/* Modal Édition Profil / Adresse */}
            <Modal
                visible={editModalVisible}
                animationType="slide"
                transparent
                onRequestClose={() => setEditModalVisible(false)}
            >
                <View style={styles.modalBackdrop}>
                    <KeyboardAvoidingView
                        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                        style={styles.modalSheet}
                    >
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Mon profil & livraison</Text>
                            <TouchableOpacity onPress={() => setEditModalVisible(false)}>
                                <Ionicons name="close" size={24} color={COLORS.black} />
                            </TouchableOpacity>
                        </View>

                        <ScrollView showsVerticalScrollIndicator={false}>
                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>Nom complet *</Text>
                                <TextInput
                                    style={styles.input}
                                    value={editName}
                                    onChangeText={setEditName}
                                    placeholder="Votre nom complet"
                                    placeholderTextColor={COLORS.neutral400}
                                />
                            </View>

                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>Téléphone</Text>
                                <TextInput
                                    style={styles.input}
                                    value={editPhone}
                                    onChangeText={setEditPhone}
                                    placeholder="77 123 45 67"
                                    placeholderTextColor={COLORS.neutral400}
                                    keyboardType="phone-pad"
                                />
                            </View>

                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>Adresse / Quartier</Text>
                                <TextInput
                                    style={styles.input}
                                    value={editAddress}
                                    onChangeText={setEditAddress}
                                    placeholder="Ex: Liberté 6, près de la pharmacie..."
                                    placeholderTextColor={COLORS.neutral400}
                                />
                            </View>

                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>Ville</Text>
                                <TextInput
                                    style={styles.input}
                                    value={editCity}
                                    onChangeText={setEditCity}
                                    placeholder="Dakar"
                                    placeholderTextColor={COLORS.neutral400}
                                />
                            </View>

                            <TouchableOpacity
                                style={styles.authBtn}
                                onPress={handleSaveProfile}
                                disabled={savingProfile}
                            >
                                {savingProfile ? (
                                    <ActivityIndicator color={COLORS.white} />
                                ) : (
                                    <Text style={styles.authBtnText}>Enregistrer les modifications</Text>
                                )}
                            </TouchableOpacity>
                        </ScrollView>
                    </KeyboardAvoidingView>
                </View>
            </Modal>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    centerAll: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    scrollAuth: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: 16,
        paddingVertical: 24,
    },
    authCard: {
        backgroundColor: COLORS.white,
        borderRadius: 28,
        padding: 22,
        borderWidth: 1,
        borderColor: COLORS.neutral200,
    },
    authHeader: {
        alignItems: 'center',
        marginBottom: 20,
    },
    authIconCircle: {
        width: 58,
        height: 58,
        borderRadius: 29,
        backgroundColor: COLORS.black,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 14,
    },
    authTitle: {
        fontSize: 24,
        fontFamily: 'Outfit_900Black',
        color: COLORS.black,
        marginBottom: 6,
    },
    authSubtitle: {
        fontSize: 13,
        fontFamily: 'PlusJakartaSans_400Regular',
        color: COLORS.neutral500,
        textAlign: 'center',
        lineHeight: 19,
    },
    modeSwitch: {
        flexDirection: 'row',
        backgroundColor: COLORS.neutral100,
        borderRadius: 14,
        padding: 4,
        marginBottom: 18,
    },
    modeTab: {
        flex: 1,
        paddingVertical: 10,
        borderRadius: 11,
        alignItems: 'center',
    },
    modeTabActive: {
        backgroundColor: COLORS.white,
    },
    modeTabText: {
        fontSize: 13,
        fontFamily: 'PlusJakartaSans_600SemiBold',
        color: COLORS.neutral500,
    },
    modeTabTextActive: {
        color: COLORS.black,
        fontFamily: 'PlusJakartaSans_700Bold',
    },
    errorBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: '#FFF1F2',
        borderWidth: 1,
        borderColor: '#FECDD3',
        borderRadius: 14,
        padding: 12,
        marginBottom: 14,
    },
    errorBannerText: {
        flex: 1,
        color: COLORS.accentRed,
        fontSize: 13,
        fontFamily: 'PlusJakartaSans_600SemiBold',
    },
    row: {
        flexDirection: 'row',
    },
    inputGroup: {
        marginBottom: 14,
    },
    label: {
        fontSize: 12,
        fontFamily: 'PlusJakartaSans_700Bold',
        color: COLORS.neutral800,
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
        fontFamily: 'PlusJakartaSans_400Regular',
        color: COLORS.black,
    },
    passwordWrap: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.neutral50,
        borderWidth: 1,
        borderColor: COLORS.neutral200,
        borderRadius: 14,
    },
    passwordInput: {
        flex: 1,
        paddingHorizontal: 14,
        paddingVertical: 12,
        fontSize: 14,
        fontFamily: 'PlusJakartaSans_400Regular',
        color: COLORS.black,
    },
    eyeBtn: {
        paddingHorizontal: 14,
    },
    authBtn: {
        backgroundColor: COLORS.black,
        paddingVertical: 15,
        borderRadius: 999,
        alignItems: 'center',
        marginTop: 6,
    },
    authBtnText: {
        color: COLORS.white,
        fontSize: 15,
        fontFamily: 'PlusJakartaSans_700Bold',
    },
    scrollProfile: {
        paddingBottom: 40,
    },
    profileHero: {
        backgroundColor: COLORS.ivory,
        margin: 16,
        borderRadius: 28,
        padding: 22,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: COLORS.neutral200,
    },
    avatarContainer: {
        width: 74,
        height: 74,
        borderRadius: 37,
        backgroundColor: COLORS.black,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 12,
    },
    avatarText: {
        fontSize: 26,
        fontFamily: 'Outfit_900Black',
        color: COLORS.white,
    },
    userName: {
        fontSize: 20,
        fontFamily: 'Outfit_900Black',
        color: COLORS.black,
    },
    userEmail: {
        fontSize: 13,
        fontFamily: 'PlusJakartaSans_400Regular',
        color: COLORS.neutral500,
        marginTop: 2,
    },
    userMetaRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: 8,
        marginTop: 10,
    },
    metaChip: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: COLORS.white,
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 999,
        borderWidth: 1,
        borderColor: COLORS.neutral200,
    },
    metaChipText: {
        fontSize: 11,
        fontFamily: 'PlusJakartaSans_600SemiBold',
        color: COLORS.neutral600,
    },
    quickGrid: {
        flexDirection: 'row',
        gap: 10,
        marginTop: 18,
        width: '100%',
    },
    quickCard: {
        flex: 1,
        backgroundColor: COLORS.white,
        borderRadius: 18,
        paddingVertical: 12,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: COLORS.neutral200,
    },
    quickCount: {
        fontSize: 15,
        fontFamily: 'Outfit_900Black',
        color: COLORS.black,
        marginTop: 6,
    },
    quickLabel: {
        fontSize: 11,
        fontFamily: 'PlusJakartaSans_600SemiBold',
        color: COLORS.neutral500,
        marginTop: 2,
    },
    groupLabel: {
        fontSize: 11,
        fontFamily: 'PlusJakartaSans_700Bold',
        color: COLORS.neutral500,
        letterSpacing: 1,
        marginHorizontal: 22,
        marginTop: 8,
        marginBottom: 8,
    },
    menuCard: {
        backgroundColor: COLORS.white,
        marginHorizontal: 16,
        marginBottom: 14,
        borderRadius: 22,
        borderWidth: 1,
        borderColor: COLORS.neutral200,
        overflow: 'hidden',
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 14,
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.neutral100,
    },
    menuItemLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        marginRight: 10,
    },
    menuIconWrap: {
        width: 38,
        height: 38,
        borderRadius: 12,
        backgroundColor: COLORS.neutral100,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    menuItemTitle: {
        fontSize: 14,
        fontFamily: 'PlusJakartaSans_700Bold',
        color: COLORS.black,
    },
    menuItemSubtitle: {
        fontSize: 12,
        fontFamily: 'PlusJakartaSans_400Regular',
        color: COLORS.neutral500,
        marginTop: 2,
    },
    menuItemRight: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    menuBadge: {
        backgroundColor: COLORS.black,
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 999,
    },
    menuBadgeText: {
        color: COLORS.white,
        fontSize: 11,
        fontFamily: 'PlusJakartaSans_700Bold',
    },
    menuItemValue: {
        fontSize: 13,
        fontFamily: 'PlusJakartaSans_600SemiBold',
        color: COLORS.neutral400,
    },
    logoutCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        backgroundColor: '#FFF1F2',
        borderWidth: 1,
        borderColor: '#FECDD3',
        marginHorizontal: 16,
        marginTop: 4,
        paddingVertical: 14,
        borderRadius: 18,
    },
    logoutText: {
        fontSize: 14,
        fontFamily: 'PlusJakartaSans_700Bold',
        color: COLORS.accentRed,
    },
    popularSection: {
        marginTop: 24,
    },
    popularTitle: {
        fontSize: 17,
        fontFamily: 'Outfit_900Black',
        color: COLORS.black,
        marginHorizontal: 18,
        marginBottom: 12,
    },
    popularCard: {
        width: 148,
        backgroundColor: COLORS.white,
        borderRadius: 18,
        marginRight: 12,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: COLORS.neutral200,
    },
    popularImage: {
        width: '100%',
        height: 126,
        backgroundColor: COLORS.neutral100,
    },
    popularInfo: {
        padding: 10,
    },
    popularName: {
        fontSize: 12,
        fontFamily: 'PlusJakartaSans_700Bold',
        color: COLORS.black,
        marginBottom: 4,
    },
    popularPrice: {
        fontSize: 12,
        fontFamily: 'PlusJakartaSans_700Bold',
        color: COLORS.primary,
    },
    modalBackdrop: {
        flex: 1,
        backgroundColor: 'rgba(10, 10, 10, 0.45)',
        justifyContent: 'flex-end',
    },
    modalSheet: {
        backgroundColor: COLORS.white,
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        padding: 22,
        maxHeight: '85%',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 18,
    },
    modalTitle: {
        fontSize: 19,
        fontFamily: 'Outfit_900Black',
        color: COLORS.black,
    },
});

export default ProfileScreen;
