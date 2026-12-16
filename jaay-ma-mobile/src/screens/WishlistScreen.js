import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, FlatList } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import ProductCard from '../components/ProductCard';

const WishlistScreen = ({ navigation }) => {
    const { wishlistItems, toggleFavorite, isFavorite } = useWishlist();
    const { addToCart } = useCart();
    const toast = useToast();

    const handleAddAllToCart = () => {
        let added = 0;
        wishlistItems.forEach((item) => {
            if (item.stock === undefined || item.stock > 0) {
                addToCart(item);
                added += 1;
            }
        });
        if (added > 0) {
            toast.success(`${added} ${added > 1 ? 'articles ajoutés' : 'article ajouté'} au panier !`);
        } else {
            toast.info('Aucun article disponible en stock.');
        }
    };

    if (wishlistItems.length === 0) {
        return (
            <View style={styles.container}>
                <ScrollView contentContainerStyle={styles.emptyScroll}>
                    <View style={styles.emptyCard}>
                        <View style={styles.emptyIconWrap}>
                            <Ionicons name="heart-outline" size={40} color={COLORS.accentRed} />
                        </View>
                        <Text style={styles.emptyTitle}>Vos favoris sont vides</Text>
                        <Text style={styles.emptyDesc}>
                            Touchez le cœur sur les articles qui vous plaisent pour les retrouver ici en un clin d'œil.
                        </Text>

                        <TouchableOpacity
                            style={styles.btnPrimary}
                            activeOpacity={0.85}
                            onPress={() => navigation.navigate('Catégories')}
                        >
                            <Text style={styles.btnPrimaryText}>Explorer les produits</Text>
                            <Ionicons name="arrow-forward" size={18} color={COLORS.white} />
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <View style={styles.topBar}>
                <View>
                    <Text style={styles.heading}>Mes Favoris</Text>
                    <Text style={styles.subHeading}>
                        {wishlistItems.length} {wishlistItems.length > 1 ? 'articles sauvegardés' : 'article sauvegardé'}
                    </Text>
                </View>
                <TouchableOpacity style={styles.addAllBtn} activeOpacity={0.85} onPress={handleAddAllToCart}>
                    <Ionicons name="bag-add-outline" size={16} color={COLORS.white} />
                    <Text style={styles.addAllText}>Tout ajouter</Text>
                </TouchableOpacity>
            </View>

            <FlatList
                data={wishlistItems}
                keyExtractor={(item) => String(item.id || item._id)}
                numColumns={2}
                columnWrapperStyle={styles.columnWrapper}
                contentContainerStyle={styles.listContent}
                renderItem={({ item }) => (
                    <View style={styles.cardWrap}>
                        <ProductCard
                            product={item}
                            isWishlisted={isFavorite(item.id || item._id)}
                            onPress={() =>
                                navigation.navigate('Catégories', {
                                    screen: 'ProductDetail',
                                    params: { product: item },
                                })
                            }
                            onAddToCart={() => {
                                addToCart(item);
                                toast.success(`${item.name} ajouté au panier`);
                            }}
                            onAddToWishlist={() => {
                                toggleFavorite(item);
                                toast.info('Retiré des favoris');
                            }}
                        />
                    </View>
                )}
                showsVerticalScrollIndicator={false}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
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
        width: 82,
        height: 82,
        borderRadius: 41,
        backgroundColor: '#FFF1F2',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 20,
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
    topBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingTop: 14,
        paddingBottom: 10,
    },
    heading: {
        fontSize: 20,
        fontFamily: 'Outfit_900Black',
        color: COLORS.black,
    },
    subHeading: {
        fontSize: 12,
        fontFamily: 'PlusJakartaSans_400Regular',
        color: COLORS.neutral500,
        marginTop: 2,
    },
    addAllBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: COLORS.black,
        paddingHorizontal: 14,
        paddingVertical: 9,
        borderRadius: 999,
    },
    addAllText: {
        color: COLORS.white,
        fontSize: 12,
        fontFamily: 'PlusJakartaSans_700Bold',
    },
    listContent: {
        paddingTop: 6,
        paddingBottom: 32,
    },
    columnWrapper: {
        justifyContent: 'space-between',
        paddingHorizontal: 16,
    },
    cardWrap: {
        width: '48.2%',
        marginBottom: 14,
    },
});

export default WishlistScreen;
