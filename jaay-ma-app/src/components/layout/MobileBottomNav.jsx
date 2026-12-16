import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Home, Store, ShoppingBag, Heart, Package, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const MobileBottomNav = ({ cartCount = 0, favoritesCount = 0, onCartClick }) => {
    const location = useLocation();
    const navigate = useNavigate();
    const { user } = useAuth();

    // Ne pas afficher sur le checkout ou la page produit (qui a sa propre barre d'achat sticky)
    if (location.pathname.startsWith('/product/') || location.pathname === '/checkout') {
        return null;
    }

    const items = [
        {
            id: 'home',
            label: 'Accueil',
            icon: Home,
            active: location.pathname === '/',
            onClick: () => navigate('/'),
        },
        {
            id: 'shop',
            label: 'Boutique',
            icon: Store,
            active: location.pathname === '/shop',
            onClick: () => navigate('/shop'),
        },
        {
            id: 'cart',
            label: 'Panier',
            icon: ShoppingBag,
            badge: cartCount,
            active: location.pathname === '/cart',
            onClick: () => (onCartClick ? onCartClick() : navigate('/cart')),
        },
        {
            id: 'favorites',
            label: 'Favoris',
            icon: Heart,
            badge: favoritesCount,
            active: location.pathname === '/favorites',
            onClick: () => navigate('/favorites'),
        },
        {
            id: 'account',
            label: user ? 'Commandes' : 'Compte',
            icon: user ? Package : User,
            active: location.pathname === '/orders' || location.pathname === '/profile' || location.pathname === '/login',
            onClick: () => navigate(user ? '/orders' : '/login'),
        },
    ];

    return (
        <nav
            aria-label="Navigation mobile"
            className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-xl border-t border-neutral-200/80 shadow-[0_-8px_24px_rgba(0,0,0,0.06)] px-2 pb-[env(safe-area-inset-bottom)]"
        >
            <div className="grid grid-cols-5 h-16">
                {items.map((item) => {
                    const Icon = item.icon;
                    return (
                        <button
                            key={item.id}
                            onClick={item.onClick}
                            className={`flex flex-col items-center justify-center gap-1 relative transition-colors ${
                                item.active ? 'text-black' : 'text-neutral-400 hover:text-neutral-700'
                            }`}
                        >
                            <div className="relative">
                                <Icon className={`w-5 h-5 transition-transform ${item.active ? 'scale-110 stroke-[2.4]' : ''}`} />
                                {item.badge > 0 && (
                                    <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 bg-black text-white text-[9px] font-extrabold rounded-full flex items-center justify-center ring-2 ring-white">
                                        {item.badge > 9 ? '9+' : item.badge}
                                    </span>
                                )}
                            </div>
                            <span className={`text-[10px] leading-none ${item.active ? 'font-bold text-black' : 'font-medium'}`}>
                                {item.label}
                            </span>
                            {item.active && (
                                <span className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full bg-black" />
                            )}
                        </button>
                    );
                })}
            </div>
        </nav>
    );
};

export default MobileBottomNav;
