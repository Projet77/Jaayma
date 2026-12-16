import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../services/api';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadUserFromStorage();
    }, []);

    const loadUserFromStorage = async () => {
        try {
            const storedToken = await AsyncStorage.getItem('userToken');
            const storedUser = await AsyncStorage.getItem('userData');

            if (storedToken && storedUser) {
                setToken(storedToken);
                setUser(JSON.parse(storedUser));
                api.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
            }
        } catch (error) {
            console.error("Erreur lors du chargement des données d'authentification:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const saveSession = async (authToken, userData) => {
        const cleanUser = userData.user ? { ...userData, ...userData.user } : userData;
        setUser(cleanUser);
        setToken(authToken);
        api.defaults.headers.common['Authorization'] = `Bearer ${authToken}`;
        await AsyncStorage.setItem('userToken', authToken);
        await AsyncStorage.setItem('userData', JSON.stringify(cleanUser));
    };

    const login = async (email, password) => {
        try {
            setIsLoading(true);
            const response = await api.post('/auth/login', { email: email.trim(), password });

            if (response.data && response.data.token) {
                const { token: authToken, ...userData } = response.data;
                await saveSession(authToken, userData);
                return { success: true };
            }
            return { success: false, error: 'Identifiants invalides' };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.message || 'Identifiants incorrects'
            };
        } finally {
            setIsLoading(false);
        }
    };

    const register = async (name, email, password, otherData = {}) => {
        try {
            setIsLoading(true);
            const response = await api.post('/auth/register', {
                name,
                email: email.trim(),
                password,
                role: otherData.role || 'client',
                ...otherData
            });

            if (response.data && response.data.token) {
                const { token: authToken, ...userData } = response.data;
                await saveSession(authToken, userData);
                return { success: true };
            }
            return { success: false, error: 'Inscription échouée' };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.message || "Erreur lors de l'inscription"
            };
        } finally {
            setIsLoading(false);
        }
    };

    const updateProfile = async (profileUpdates) => {
        try {
            const response = await api.put('/auth/profile', profileUpdates);
            if (response.data) {
                const merged = { ...user, ...response.data };
                setUser(merged);
                await AsyncStorage.setItem('userData', JSON.stringify(merged));
                return { success: true, user: merged };
            }
            return { success: false, error: 'Erreur de mise à jour' };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.message || 'Impossible de mettre à jour le profil'
            };
        }
    };

    const loginWithGoogle = async (idToken) => {
        try {
            setIsLoading(true);
            const response = await api.post('/auth/google', { idToken });

            if (response.data && response.data.token) {
                const { token: authToken, ...userData } = response.data;
                await saveSession(authToken, userData);
                return { success: true };
            }
            return { success: false, error: 'Connexion Google échouée' };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.message || 'Erreur lors de la connexion Google'
            };
        } finally {
            setIsLoading(false);
        }
    };

    const logout = async () => {
        try {
            setIsLoading(true);
            await AsyncStorage.removeItem('userToken');
            await AsyncStorage.removeItem('userData');
            setUser(null);
            setToken(null);
            delete api.defaults.headers.common['Authorization'];
        } catch (error) {
            console.error('Erreur lors de la déconnexion:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const value = {
        user,
        token,
        isLoading,
        login,
        register,
        updateProfile,
        loginWithGoogle,
        logout,
        isAuthenticated: !!token
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};
