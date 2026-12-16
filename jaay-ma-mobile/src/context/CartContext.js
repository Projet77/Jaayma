import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const CartContext = createContext();
const CART_STORAGE_KEY = 'jaayma_mobile_cart';

export const CartProvider = ({ children }) => {
    const [cartItems, setCartItems] = useState([]);

    useEffect(() => {
        const loadCart = async () => {
            try {
                const raw = await AsyncStorage.getItem(CART_STORAGE_KEY);
                if (raw) {
                    const parsed = JSON.parse(raw);
                    if (Array.isArray(parsed)) setCartItems(parsed);
                }
            } catch (e) {
                console.log('Erreur chargement panier:', e);
            }
        };
        loadCart();
    }, []);

    useEffect(() => {
        AsyncStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems)).catch(() => {});
    }, [cartItems]);

    const addToCart = (product, quantityToAdd = 1) => {
        const targetId = product.id || product._id;
        setCartItems(prevItems => {
            const existingItem = prevItems.find(item => (item.id || item._id) === targetId);
            if (existingItem) {
                return prevItems.map(item =>
                    (item.id || item._id) === targetId
                        ? { ...item, quantity: item.quantity + quantityToAdd }
                        : item
                );
            }
            return [...prevItems, { ...product, quantity: quantityToAdd }];
        });
    };

    const removeFromCart = (productId) => {
        setCartItems(prevItems => prevItems.filter(item => (item.id || item._id) !== productId));
    };

    const updateQuantity = (productId, newQuantity) => {
        if (newQuantity < 1) {
            removeFromCart(productId);
            return;
        }
        setCartItems(prevItems =>
            prevItems.map(item =>
                (item.id || item._id) === productId
                    ? { ...item, quantity: newQuantity }
                    : item
            )
        );
    };

    const clearCart = () => {
        setCartItems([]);
    };

    const cartTotal = cartItems.reduce((total, item) => total + ((Number(item.price) || 0) * (item.quantity || 1)), 0);
    const cartCount = cartItems.reduce((count, item) => count + (item.quantity || 1), 0);

    return (
        <CartContext.Provider value={{
            cartItems,
            addToCart,
            removeFromCart,
            updateQuantity,
            clearCart,
            cartTotal,
            cartCount
        }}>
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => useContext(CartContext);
