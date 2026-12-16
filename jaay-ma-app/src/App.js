import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import CartDrawer from './components/layout/CartDrawer';
import MobileBottomNav from './components/layout/MobileBottomNav';
import WhatsAppFloat from './components/layout/WhatsAppFloat';
import LandingPage from './pages/LandingPage';
import ShopPage from './pages/ShopPage';
import CartPage from './pages/CartPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import AdminDashboard from './pages/dashboard/AdminDashboard';
import VendorDashboard from './pages/dashboard/VendorDashboard';
import ProductPage from './pages/ProductPage';
import FavoritesPage from './pages/FavoritesPage';
import ProfilePage from './pages/ProfilePage';
import CheckoutPage from './pages/CheckoutPage';
import MyOrdersPage from './pages/MyOrdersPage';
import Footer from './components/layout/Footer';
import { motion, AnimatePresence } from 'framer-motion';
import logoUrl from './assets/logo.png';

import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider, useToast } from './context/ToastContext';
import { usePixel, trackAddToCart, trackAddToWishlist } from './hooks/usePixel';

function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <AppContent />
      </ToastProvider>
    </AuthProvider>
  );
}

// Composant utilitaire pour protéger les pages selon le rôle
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-white gap-3">
        <div className="w-8 h-8 border-2 border-black border-t-transparent rounded-full animate-spin" />
        <p className="text-sm font-medium text-neutral-500">Vérification de l'accès...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

function AppContent() {
  const { user } = useAuth();
  const toast = useToast();
  const location = useLocation();
  const navigate = useNavigate();

  // Initialisation du Pixel Meta depuis les settings + PageView par route
  usePixel();

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);

  // Persistance du panier dans localStorage
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem('jaayma_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('jaayma_cart', JSON.stringify(cart));
    } catch (e) {
      console.error('Erreur sauvegarde panier:', e);
    }
  }, [cart]);

  // Remonter en haut de page à chaque changement de route
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [location.pathname]);

  // Load products (public)
  const fetchProducts = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch((process.env.REACT_APP_API_URL || 'http://localhost:5000') + '/api/products');
      if (!response.ok) throw new Error('Erreur de réseau ou serveur injoignable');
      const data = await response.json();
      setProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Load favorites (Private - si user connecté)
  useEffect(() => {
    const fetchFavorites = async () => {
      const token = localStorage.getItem('token');
      if (!user || !token) {
        setFavorites([]);
        return;
      }
      try {
        const response = await fetch((process.env.REACT_APP_API_URL || 'http://localhost:5000') + '/api/favorites', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) {
          const data = await response.json();
          setFavorites(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        console.error("Erreur chargement favoris:", err);
      }
    };

    fetchFavorites();
  }, [user]);

  // Wishlist Helpers
  const toggleFavorite = async (product) => {
    const token = localStorage.getItem('token');
    if (!user || !token) {
      toast.info("Connectez-vous pour enregistrer vos favoris.", {
        actionLabel: "Se connecter",
        onAction: () => navigate('/login')
      });
      return;
    }

    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/favorites/${product.id}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        if (data.action === 'added') {
          setFavorites(prev => [...prev, product]);
          trackAddToWishlist(product);
          toast.success(`"${product.name}" ajouté à vos favoris`);
        } else {
          setFavorites(prev => prev.filter(p => p.id !== product.id));
          toast.info(`"${product.name}" retiré de vos favoris`);
        }
      } else {
        toast.error("Impossible de mettre à jour les favoris.");
      }
    } catch (err) {
      console.error("Erreur réseau toggle favoris:", err);
      toast.error("Erreur réseau lors de la mise à jour des favoris.");
    }
  };

  // Cart Helpers
  const addToCart = (product, qty = 1, options = {}) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item => item.product.id === product.id ? { ...item, quantity: item.quantity + qty } : item);
      }
      return [...prev, { product, quantity: qty }];
    });

    trackAddToCart(product, qty);

    if (!options.silent) {
      toast.success(`"${product.name}" ajouté au panier`, {
        actionLabel: "Voir le panier",
        onAction: () => setIsCartDrawerOpen(true)
      });
    }
  };

  const removeFromCart = (productId) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
    toast.info("Article retiré du panier");
  };

  const updateCartQuantity = (productId, newQuantity) => {
    if (newQuantity < 1) return;
    setCart(prev => prev.map(item => item.product.id === productId ? { ...item, quantity: newQuantity } : item));
  };

  const cartItemsCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const cartTotal = cart.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);

  const formatPrice = (price) => {
    return `${new Intl.NumberFormat('fr-SN', { maximumFractionDigits: 0 }).format(Math.round(price || 0))} FCFA`;
  };

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-neutral-50 px-6 text-center">
        <div className="bg-white p-8 rounded-3xl border border-neutral-200 shadow-xl max-w-md w-full">
          <img src={logoUrl} alt="Jaay-Ma" className="w-16 h-16 object-contain mx-auto mb-4" />
          <h2 className="text-xl font-display font-bold text-neutral-900 mb-2">Connexion interrompue</h2>
          <p className="text-sm text-neutral-500 mb-6">{error}</p>
          <button
            onClick={fetchProducts}
            className="w-full py-3 px-6 rounded-full bg-black text-white font-bold text-sm hover:bg-neutral-800 transition-colors"
          >
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  const isDashboardRoute = location.pathname.startsWith('/dashboard');
  const isHomeRoute = location.pathname === '/';

  return (
    <div className="bg-background min-h-screen flex flex-col selection:bg-black selection:text-white">
      {/* Splash Screen rapide (uniquement pendant le chargement initial) */}
      <AnimatePresence>
        {loading && (
          <motion.div
            key="splash"
            className="fixed inset-0 bg-white/95 backdrop-blur-md flex flex-col items-center justify-center z-[100]"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.4, ease: "easeOut" } }}
          >
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col items-center"
            >
              <div className="relative">
                <div className="absolute inset-0 bg-primary-500/15 blur-3xl rounded-full scale-150" />
                <img
                  src={logoUrl}
                  alt="JaayMa Logo"
                  className="relative w-24 h-24 object-contain drop-shadow-lg mb-5"
                />
              </div>
              <h1 className="text-4xl font-display font-bold text-black tracking-tight">
                Jaay<span className="text-primary-600">Ma</span>.
              </h1>
              <div className="mt-6 flex gap-2">
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    className="w-2 h-2 bg-black rounded-full"
                    animate={{ scale: [1, 1.4, 1], opacity: [0.35, 1, 0.35] }}
                    transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
                  />
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {!isDashboardRoute && (
        <Navbar
          cartCount={cartItemsCount}
          favoritesCount={favorites.length}
          transparent={isHomeRoute}
          onCartClick={() => setIsCartDrawerOpen(true)}
          onSearch={(query) => {
            setSearchKeyword(query);
            navigate(`/shop${query ? `?search=${encodeURIComponent(query)}` : ''}`);
          }}
        />
      )}

      {!isDashboardRoute && (
        <CartDrawer
          isOpen={isCartDrawerOpen}
          onClose={() => setIsCartDrawerOpen(false)}
          cart={cart}
          cartTotal={cartTotal}
          cartItemsCount={cartItemsCount}
          updateCartQuantity={updateCartQuantity}
          removeFromCart={removeFromCart}
          formatPrice={formatPrice}
        />
      )}

      <main className="flex-1">
        <AnimatePresence mode='wait'>
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={
              <LandingPage
                setSelectedProduct={setSelectedProduct}
                products={products}
                favorites={favorites}
                toggleFavorite={toggleFavorite}
                addToCart={addToCart}
                formatPrice={formatPrice}
              />
            } />

            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />

            <Route path="/shop" element={
              <ShopPage
                addToCart={addToCart}
                setSelectedProduct={setSelectedProduct}
                products={products}
                favorites={favorites}
                toggleFavorite={toggleFavorite}
                searchKeyword={searchKeyword}
                setSearchKeyword={setSearchKeyword}
                formatPrice={formatPrice}
              />
            } />

            <Route path="/product/:id" element={
              <ProductPage
                selectedProduct={selectedProduct}
                addToCart={addToCart}
                goBack={() => navigate('/shop')}
                setSelectedProduct={setSelectedProduct}
                products={products}
                favorites={favorites}
                toggleFavorite={toggleFavorite}
                formatPrice={formatPrice}
              />
            } />

            <Route path="/cart" element={
              <CartPage
                cart={cart}
                cartItemsCount={cartItemsCount}
                cartTotal={cartTotal}
                updateCartQuantity={updateCartQuantity}
                removeFromCart={removeFromCart}
                formatPrice={formatPrice}
                handleCheckout={(method) => navigate('/checkout', { state: { paymentMethod: method } })}
              />
            } />

            <Route path="/checkout" element={
              <ProtectedRoute>
                <CheckoutPage
                  cart={cart}
                  setCart={setCart}
                  formatPrice={formatPrice}
                />
              </ProtectedRoute>
            } />

            <Route path="/orders" element={
              <ProtectedRoute>
                <MyOrdersPage formatPrice={formatPrice} />
              </ProtectedRoute>
            } />

            <Route path="/favorites" element={
              <ProtectedRoute>
                <FavoritesPage
                  favorites={favorites}
                  toggleFavorite={toggleFavorite}
                  addToCart={addToCart}
                  setSelectedProduct={setSelectedProduct}
                  formatPrice={formatPrice}
                />
              </ProtectedRoute>
            } />

            <Route path="/profile" element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            } />

            {/* Dashboards - Protected Routes */}
            <Route path="/dashboard-super-admin" element={
              <ProtectedRoute allowedRoles={['super-admin']}>
                <AdminDashboard products={products} />
              </ProtectedRoute>
            } />

            <Route path="/dashboard-admin" element={
              <ProtectedRoute allowedRoles={['admin', 'super-admin']}>
                <AdminDashboard products={products} />
              </ProtectedRoute>
            } />

            <Route path="/dashboard-vendor" element={
              <ProtectedRoute allowedRoles={['vendor']}>
                <VendorDashboard products={products} />
              </ProtectedRoute>
            } />

            {/* Fallback 404 simple */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AnimatePresence>
      </main>

      {!isDashboardRoute && <Footer />}
      {!isDashboardRoute && <WhatsAppFloat />}
      {!isDashboardRoute && (
        <MobileBottomNav
          cartCount={cartItemsCount}
          favoritesCount={favorites.length}
          onCartClick={() => setIsCartDrawerOpen(true)}
        />
      )}
    </div>
  );
}

export default App;
