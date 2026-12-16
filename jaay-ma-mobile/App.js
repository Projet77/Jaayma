import React, { useState } from 'react';
import { StatusBar } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from './src/constants/theme';
import { useFonts } from 'expo-font';
import { Outfit_500Medium, Outfit_900Black } from '@expo-google-fonts/outfit';
import {
    PlusJakartaSans_400Regular,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
} from '@expo-google-fonts/plus-jakarta-sans';

// Screens
import HomeScreen from './src/screens/HomeScreen';
import ProductsScreen from './src/screens/ProductsScreen';
import ProductDetailScreen from './src/screens/ProductDetailScreen';
import CartScreen from './src/screens/CartScreen';
import WishlistScreen from './src/screens/WishlistScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import NotificationsScreen from './src/screens/NotificationsScreen';
import CheckoutScreen from './src/screens/CheckoutScreen';
import MyOrdersScreen from './src/screens/MyOrdersScreen';

// Contexts
import { CartProvider, useCart } from './src/context/CartContext';
import { WishlistProvider, useWishlist } from './src/context/WishlistContext';
import { AuthProvider } from './src/context/AuthContext';
import { ToastProvider } from './src/context/ToastContext';

// Composants Globaux
import Header from './src/components/layout/Header';
import SplashScreenAnim from './src/screens/SplashScreenAnim';

const Stack = createNativeStackNavigator();
const RootStack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Stack pour la navigation des produits
const ProductsStack = () => {
    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="ProductsList" component={ProductsScreen} />
            <Stack.Screen name="ProductDetail" component={ProductDetailScreen} />
        </Stack.Navigator>
    );
};

const TabNavigatorComponent = () => {
    const { cartItems } = useCart();
    const { wishlistItems } = useWishlist();
    const insets = useSafeAreaInsets();
    const cartCount = cartItems?.reduce((acc, item) => acc + (item.quantity || 1), 0) || 0;
    const wishlistCount = wishlistItems?.length || 0;
    const bottomPad = Math.max(insets.bottom, 8);

    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                header: () => <Header title={route.name} />,
                tabBarActiveTintColor: COLORS.black,
                tabBarInactiveTintColor: COLORS.neutral400,
                tabBarLabelStyle: {
                    fontSize: 10,
                    fontFamily: 'PlusJakartaSans_600SemiBold',
                    marginBottom: 2,
                },
                tabBarStyle: {
                    height: 60 + bottomPad,
                    paddingBottom: bottomPad,
                    paddingTop: 8,
                    backgroundColor: COLORS.white,
                    borderTopWidth: 1,
                    borderTopColor: COLORS.neutral200,
                },
                tabBarIcon: ({ focused, color }) => {
                    let iconName;

                    if (route.name === 'Accueil') {
                        iconName = focused ? 'home' : 'home-outline';
                    } else if (route.name === 'Catégories') {
                        iconName = focused ? 'grid' : 'grid-outline';
                    } else if (route.name === 'Panier') {
                        iconName = focused ? 'bag' : 'bag-outline';
                    } else if (route.name === 'Favoris') {
                        iconName = focused ? 'heart' : 'heart-outline';
                    } else if (route.name === 'Profil') {
                        iconName = focused ? 'person' : 'person-outline';
                    }

                    return <Ionicons name={iconName} size={22} color={color} />;
                },
            })}
        >
            <Tab.Screen name="Accueil" component={HomeScreen} />
            <Tab.Screen name="Catégories" component={ProductsStack} />
            <Tab.Screen
                name="Panier"
                component={CartScreen}
                options={{
                    tabBarBadge: cartCount > 0 ? cartCount : null,
                    tabBarBadgeStyle: {
                        backgroundColor: COLORS.black,
                        color: COLORS.white,
                        fontSize: 10,
                        fontFamily: 'PlusJakartaSans_700Bold',
                    },
                }}
            />
            <Tab.Screen
                name="Favoris"
                component={WishlistScreen}
                options={{
                    tabBarBadge: wishlistCount > 0 ? wishlistCount : null,
                    tabBarBadgeStyle: {
                        backgroundColor: COLORS.accentRed,
                        color: COLORS.white,
                        fontSize: 10,
                        fontFamily: 'PlusJakartaSans_700Bold',
                    },
                }}
            />
            <Tab.Screen name="Profil" component={ProfileScreen} />
        </Tab.Navigator>
    );
};

const MainNavigation = () => {
    return (
        <NavigationContainer>
            <RootStack.Navigator screenOptions={{ headerShown: false }}>
                <RootStack.Screen name="MainTabs" component={TabNavigatorComponent} />
                <RootStack.Screen name="Notifications" component={NotificationsScreen} />
                <RootStack.Screen name="Checkout" component={CheckoutScreen} />
                <RootStack.Screen name="MyOrders" component={MyOrdersScreen} />
            </RootStack.Navigator>
        </NavigationContainer>
    );
};

export default function App() {
    const [fontsLoaded] = useFonts({
        Outfit_500Medium,
        Outfit_900Black,
        PlusJakartaSans_400Regular,
        PlusJakartaSans_600SemiBold,
        PlusJakartaSans_700Bold,
    });

    const [isSplashVisible, setIsSplashVisible] = useState(true);

    if (!fontsLoaded) {
        return null;
    }

    if (isSplashVisible) {
        return <SplashScreenAnim onFinish={() => setIsSplashVisible(false)} />;
    }

    return (
        <SafeAreaProvider>
            <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />
            <ToastProvider>
                <AuthProvider>
                    <CartProvider>
                        <WishlistProvider>
                            <MainNavigation />
                        </WishlistProvider>
                    </CartProvider>
                </AuthProvider>
            </ToastProvider>
        </SafeAreaProvider>
    );
}
