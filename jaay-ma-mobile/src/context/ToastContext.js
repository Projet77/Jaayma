import React, { createContext, useContext, useState, useRef, useCallback } from 'react';
import { View, Text, StyleSheet, Animated, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { COLORS } from '../constants/theme';

const ToastContext = createContext(null);

export const useToast = () => {
    const ctx = useContext(ToastContext);
    if (!ctx) {
        return { success: () => {}, error: () => {}, info: () => {} };
    }
    return ctx;
};

export const ToastProvider = ({ children }) => {
    const [toast, setToast] = useState(null);
    const translateY = useRef(new Animated.Value(-120)).current;
    const opacity = useRef(new Animated.Value(0)).current;
    const timerRef = useRef(null);

    const hideToast = useCallback(() => {
        Animated.parallel([
            Animated.timing(translateY, { toValue: -120, duration: 220, useNativeDriver: true }),
            Animated.timing(opacity, { toValue: 0, duration: 200, useNativeDriver: true }),
        ]).start(() => setToast(null));
    }, [opacity, translateY]);

    const showToast = useCallback((message, type = 'success') => {
        if (timerRef.current) clearTimeout(timerRef.current);

        try {
            if (type === 'error') {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            } else {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }
        } catch {}

        setToast({ message, type });
        translateY.setValue(-100);
        opacity.setValue(0);

        Animated.parallel([
            Animated.spring(translateY, { toValue: 0, friction: 8, tension: 80, useNativeDriver: true }),
            Animated.timing(opacity, { toValue: 1, duration: 200, useNativeDriver: true }),
        ]).start();

        timerRef.current = setTimeout(() => {
            hideToast();
        }, 2800);
    }, [hideToast, opacity, translateY]);

    const success = useCallback((msg) => showToast(msg, 'success'), [showToast]);
    const error = useCallback((msg) => showToast(msg, 'error'), [showToast]);
    const info = useCallback((msg) => showToast(msg, 'info'), [showToast]);

    const iconName =
        toast?.type === 'error'
            ? 'alert-circle'
            : toast?.type === 'info'
                ? 'information-circle'
                : 'checkmark-circle';

    const iconColor =
        toast?.type === 'error'
            ? COLORS.accentRed
            : toast?.type === 'info'
                ? COLORS.primary
                : COLORS.accentGreen;

    return (
        <ToastContext.Provider value={{ success, error, info }}>
            {children}
            {toast && (
                <Animated.View
                    pointerEvents="box-none"
                    style={[
                        styles.wrapper,
                        { opacity, transform: [{ translateY }] },
                    ]}
                >
                    <TouchableOpacity
                        activeOpacity={0.95}
                        onPress={hideToast}
                        style={styles.toastCard}
                    >
                        <Ionicons name={iconName} size={22} color={iconColor} />
                        <Text style={styles.toastText} numberOfLines={2}>
                            {toast.message}
                        </Text>
                        <Ionicons name="close" size={16} color={COLORS.neutral400} />
                    </TouchableOpacity>
                </Animated.View>
            )}
        </ToastContext.Provider>
    );
};

const styles = StyleSheet.create({
    wrapper: {
        position: 'absolute',
        top: 52,
        left: 16,
        right: 16,
        zIndex: 9999,
        alignItems: 'center',
    },
    toastCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.black,
        paddingVertical: 13,
        paddingHorizontal: 16,
        borderRadius: 16,
        width: '100%',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.22,
        shadowRadius: 16,
        elevation: 10,
        gap: 10,
    },
    toastText: {
        flex: 1,
        color: COLORS.white,
        fontSize: 13,
        fontWeight: '600',
        lineHeight: 18,
    },
});
