import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Keyboard, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import api from '../../services/api';
import { COLORS } from '../../constants/theme';
import { formatPrice, getImageUrl } from '../../utils/helpers';
import { useAuth } from '../../context/AuthContext';

const Header = () => {
    const navigation = useNavigation();
    const insets = useSafeAreaInsets();
    const { user, token } = useAuth();

    const [isSearchActive, setIsSearchActive] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [allProducts, setAllProducts] = useState([]);
    const [suggestions, setSuggestions] = useState([]);
    const [notifications, setNotifications] = useState([]);

    useEffect(() => {
        if (user && token) {
            api.get('/notifications')
                .then((res) => setNotifications(Array.isArray(res.data) ? res.data : []))
                .catch(() => {});
        } else {
            setNotifications([]);
        }
    }, [user, token]);

    const unreadCount = notifications.filter(n => !n.isRead).length;

    useEffect(() => {
        if (isSearchActive && allProducts.length === 0) {
            api.get('/products')
                .then((response) => {
                    const data = response.data?.data || response.data?.products || response.data;
                    setAllProducts(Array.isArray(data) ? data : []);
                })
                .catch(() => {});
        }
    }, [isSearchActive, allProducts.length]);

    const handleSearchChange = (text) => {
        setSearchQuery(text);
        if (text.trim().length > 0) {
            const query = text.toLowerCase();
            const filtered = allProducts.filter(p =>
                (p.name && p.name.toLowerCase().includes(query)) ||
                (p.category && p.category.toLowerCase().includes(query)) ||
                (p.brand && p.brand.toLowerCase().includes(query))
            );
            setSuggestions(filtered.slice(0, 5));
        } else {
            setSuggestions([]);
        }
    };

    const handleSuggestionClick = (product) => {
        setIsSearchActive(false);
        setSearchQuery('');
        setSuggestions([]);
        Keyboard.dismiss();
        navigation.navigate('Catégories', { screen: 'ProductDetail', params: { product } });
    };

    const handleSearch = () => {
        if (searchQuery.trim()) {
            navigation.navigate('Catégories', {
                screen: 'ProductsList',
                params: { searchQuery: searchQuery.trim() }
            });
            setIsSearchActive(false);
            setSuggestions([]);
            Keyboard.dismiss();
            setSearchQuery('');
        }
    };

    return (
        <View style={[styles.container, { paddingTop: Math.max(insets.top, 12) + 6 }]}>
            <View style={styles.mainRow}>
                {!isSearchActive ? (
                    <>
                        <TouchableOpacity
                            style={styles.logoContainer}
                            activeOpacity={0.8}
                            onPress={() => navigation.navigate('Accueil')}
                        >
                            <Image source={require('../../../assets/logo.png')} style={styles.headerLogoImage} resizeMode="contain" />
                            <Text style={styles.logoTextSecondary}>Jaay</Text>
                            <Text style={styles.logoTextPrimary}>Ma</Text>
                            <Text style={styles.logoTextSecondary}>.</Text>
                        </TouchableOpacity>

                        <View style={styles.rightIconsContainer}>
                            <TouchableOpacity
                                style={styles.searchPill}
                                onPress={() => setIsSearchActive(true)}
                                activeOpacity={0.8}
                            >
                                <Ionicons name="search" size={16} color={COLORS.neutral500} />
                                <Text style={styles.searchPillText}>Rechercher...</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.iconBtn}
                                onPress={() => navigation.navigate('Notifications')}
                                activeOpacity={0.8}
                            >
                                <Ionicons name="notifications-outline" size={21} color={COLORS.black} />
                                {unreadCount > 0 && (
                                    <View style={styles.notificationBadge}>
                                        <Text style={styles.notificationBadgeText}>
                                            {unreadCount > 9 ? '9+' : unreadCount}
                                        </Text>
                                    </View>
                                )}
                            </TouchableOpacity>
                        </View>
                    </>
                ) : (
                    <View style={styles.searchActiveContainer}>
                        <TouchableOpacity
                            onPress={() => {
                                setIsSearchActive(false);
                                setSearchQuery('');
                                setSuggestions([]);
                            }}
                            style={styles.backBtn}
                        >
                            <Ionicons name="arrow-back" size={20} color={COLORS.black} />
                        </TouchableOpacity>
                        <TextInput
                            autoFocus
                            placeholder="iPhone, Nike, AirPods..."
                            style={styles.searchInputActive}
                            placeholderTextColor={COLORS.neutral400}
                            value={searchQuery}
                            onChangeText={handleSearchChange}
                            onSubmitEditing={handleSearch}
                            returnKeyType="search"
                        />
                        <TouchableOpacity onPress={handleSearch} style={styles.searchBtnActive}>
                            <Ionicons name="search" size={16} color={COLORS.white} />
                        </TouchableOpacity>
                    </View>
                )}
            </View>

            {/* Suggestions Dropdown */}
            {isSearchActive && suggestions.length > 0 && (
                <View style={[styles.suggestionsContainer, { top: Math.max(insets.top, 12) + 56 }]}>
                    {suggestions.map((item) => (
                        <TouchableOpacity
                            key={item.id || item._id}
                            style={styles.suggestionItem}
                            onPress={() => handleSuggestionClick(item)}
                        >
                            <Image
                                source={{ uri: getImageUrl(item.image || item.images?.[0]) }}
                                style={styles.suggestionThumb}
                            />
                            <View style={styles.suggestionTextContainer}>
                                <Text style={styles.suggestionName} numberOfLines={1}>{item.name}</Text>
                                <Text style={styles.suggestionCategory} numberOfLines={1}>
                                    {item.brand || item.category}
                                </Text>
                            </View>
                            <Text style={styles.suggestionPrice}>{formatPrice(item.price)}</Text>
                        </TouchableOpacity>
                    ))}
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: COLORS.white,
        paddingBottom: 10,
        paddingHorizontal: 16,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.neutral200,
        zIndex: 100,
    },
    mainRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: 42,
    },
    logoContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    headerLogoImage: {
        width: 28,
        height: 28,
        marginRight: 7,
        borderRadius: 7,
    },
    logoTextPrimary: {
        fontFamily: 'Outfit_900Black',
        fontSize: 20,
        color: COLORS.primary,
        letterSpacing: -0.5,
    },
    logoTextSecondary: {
        fontFamily: 'Outfit_900Black',
        fontSize: 20,
        color: COLORS.black,
        letterSpacing: -0.5,
    },
    rightIconsContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    searchPill: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: COLORS.neutral100,
        paddingHorizontal: 14,
        height: 38,
        borderRadius: 99,
        borderWidth: 1,
        borderColor: COLORS.neutral200,
    },
    searchPillText: {
        fontSize: 12,
        color: COLORS.neutral500,
        fontWeight: '600',
    },
    iconBtn: {
        backgroundColor: COLORS.neutral100,
        borderRadius: 19,
        width: 38,
        height: 38,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: COLORS.neutral200,
    },
    notificationBadge: {
        position: 'absolute',
        top: -2,
        right: -2,
        backgroundColor: COLORS.accentRed,
        borderRadius: 9,
        minWidth: 18,
        height: 18,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: COLORS.white,
    },
    notificationBadgeText: {
        color: COLORS.white,
        fontSize: 9,
        fontWeight: '800',
        paddingHorizontal: 2,
    },
    searchActiveContainer: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1.5,
        borderColor: COLORS.black,
        borderRadius: 99,
        backgroundColor: COLORS.neutral50,
        height: 40,
        overflow: 'hidden',
    },
    backBtn: {
        paddingHorizontal: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    searchInputActive: {
        flex: 1,
        height: '100%',
        fontSize: 14,
        color: COLORS.black,
    },
    searchBtnActive: {
        backgroundColor: COLORS.black,
        height: '100%',
        width: 44,
        alignItems: 'center',
        justifyContent: 'center',
    },
    suggestionsContainer: {
        position: 'absolute',
        left: 16,
        right: 16,
        backgroundColor: COLORS.white,
        borderRadius: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.14,
        shadowRadius: 18,
        elevation: 10,
        zIndex: 999,
        paddingVertical: 6,
        borderWidth: 1,
        borderColor: COLORS.neutral200,
    },
    suggestionItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10,
        paddingHorizontal: 14,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.neutral100,
        gap: 12,
    },
    suggestionThumb: {
        width: 40,
        height: 40,
        borderRadius: 10,
        backgroundColor: COLORS.neutral100,
    },
    suggestionTextContainer: { flex: 1 },
    suggestionName: { fontSize: 13, fontWeight: '700', color: COLORS.black },
    suggestionCategory: { fontSize: 11, color: COLORS.neutral400, marginTop: 2 },
    suggestionPrice: { fontSize: 12, fontWeight: '800', color: COLORS.black },
});

export default Header;
