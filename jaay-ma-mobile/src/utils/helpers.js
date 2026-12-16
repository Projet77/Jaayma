import { BASE_URL } from '../services/api';

/**
 * Corrige l'URL de l'image pour l'application mobile.
 */
export const getImageUrl = (url) => {
    if (!url) {
        return 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&q=80';
    }

    const normalizedUrl = String(url).replace(/\\/g, '/');

    if (normalizedUrl.startsWith('http') && !normalizedUrl.includes('localhost')) {
        return normalizedUrl;
    }

    let cleanUrl = normalizedUrl;
    if (cleanUrl.startsWith('/api/')) {
        cleanUrl = cleanUrl.replace('/api/', '/');
    }

    if (normalizedUrl.includes('localhost')) {
        return normalizedUrl.replace(/http:\/\/localhost:\d+/, BASE_URL);
    }

    if (!cleanUrl.startsWith('/')) {
        cleanUrl = `/${cleanUrl}`;
    }

    return `${BASE_URL}${cleanUrl}`;
};

/**
 * Formate un montant en FCFA de manière propre et homogène (ex: 15 000 FCFA)
 */
export const formatPrice = (amount) => {
    const rounded = Math.round(Number(amount) || 0);
    try {
        return `${new Intl.NumberFormat('fr-SN', { maximumFractionDigits: 0 }).format(rounded)} FCFA`;
    } catch {
        return `${rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} FCFA`;
    }
};
