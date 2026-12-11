import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ShieldCheck,
  Truck,
  Tag,
  ArrowRight,
  MessageCircle,
  CheckCircle2
} from 'lucide-react';
import { getAssetUrl } from '../utils/assetUtils';
import Button from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import { trackInitiateCheckout } from '../hooks/usePixel';

const API = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const CartPage = ({
  cart = [],
  cartItemsCount = 0,
  cartTotal = 0,
  updateCartQuantity,
  removeFromCart,
  formatPrice,
  handleCheckout
}) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [paymentMethod, setPaymentMethod] = useState('wave');
  const [whatsappNumber, setWhatsappNumber] = useState('221764297495');

  useEffect(() => {
    fetch(`${API}/api/settings`)
      .then(res => res.json())
      .then(data => {
        if (data && data.whatsappNumber) setWhatsappNumber(data.whatsappNumber.replace(/\D/g, ''));
      })
      .catch(() => {});
  }, []);

  // Code promo states
  const [promoCode, setPromoCode] = useState('');
  const [promoResult, setPromoResult] = useState(null);
  const [promoError, setPromoError] = useState('');
  const [promoLoading, setPromoLoading] = useState(false);

  const finalTotal = promoResult ? promoResult.newTotal : cartTotal;

  const paymentLabels = {
    'wave': 'Wave',
    'orange-money': 'Orange Money',
    'livraison': 'Paiement à la livraison'
  };

  const handleApplyPromo = async () => {
    if (!promoCode.trim()) return;
    setPromoLoading(true);
    setPromoError('');
    setPromoResult(null);
    try {
      const res = await fetch(`${API}/api/promos/validate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: promoCode.trim(), cartTotal })
      });
      const data = await res.json();
      if (!res.ok) {
        setPromoError(data.message || 'Code invalide');
      } else {
        setPromoResult(data);
      }
    } catch {
      setPromoError('Erreur réseau, réessayez.');
    } finally {
      setPromoLoading(false);
    }
  };

  const handleWhatsAppCheckout = () => {
    trackInitiateCheckout(cart, finalTotal);

    let text = `Bonjour Jaay-Ma ! 👋\nJe souhaite passer une commande.\n\n`;
    if (user && user.name) {
      text += `👤 *Client :* ${user.name}\n`;
    }
    text += `📦 *Nombre de pièces :* ${cartItemsCount}\n\n`;
    text += `*🛍️ DÉTAIL DE LA COMMANDE :*\n`;

    cart.forEach((item, index) => {
      text += `${index + 1}. *${item.product.name}* (x${item.quantity})\n`;
      text += `   Prix unitaire: ${formatPrice(item.product.price)}\n`;
      if (item.product.image) {
        const imgUrl = getAssetUrl(item.product.image);
        text += `   Aperçu : ${imgUrl}\n`;
      }
      text += `\n`;
    });

    if (promoResult) {
      text += `🎟️ *Code Promo appliqué :* ${promoResult.code} (-${formatPrice(promoResult.discountAmount)})\n`;
    }
    text += `*💳 Mode de paiement choisi :* ${paymentLabels[paymentMethod] || paymentMethod}\n`;
    text += `*💰 TOTAL À PAYER :* ${formatPrice(finalTotal)}\n\n`;
    text += `Merci de m'indiquer la marche à suivre pour la livraison !`;

    const encodedText = encodeURIComponent(text);
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodedText}`;

    window.open(whatsappUrl, '_blank');
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] pt-28 pb-20 animate-fade-in">
      <div className="container mx-auto">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs font-semibold text-neutral-500 mb-6">
          <span className="cursor-pointer hover:text-black transition-colors" onClick={() => navigate('/')}>Accueil</span>
          <span>/</span>
          <span className="text-neutral-900">Panier</span>
        </div>

        {cart.length === 0 ? (
          <div className="text-center py-24 bg-white rounded-3xl border border-neutral-200 border-dashed max-w-2xl mx-auto px-6">
            <div className="w-20 h-20 rounded-full bg-neutral-100 flex items-center justify-center mx-auto mb-6">
              <ShoppingBag className="w-9 h-9 text-neutral-400" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-neutral-900 mb-2">Votre panier est vide</h2>
            <p className="text-sm text-neutral-500 mb-8 max-w-md mx-auto">
              Vous n'avez pas encore ajouté d'articles. Explorez notre boutique pour trouver vos coups de cœur.
            </p>
            <Button onClick={() => navigate('/shop')} variant="primary" size="lg">
              Explorer la boutique
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Cart Items */}
            <div className="lg:col-span-8 space-y-4">
              <div className="flex items-baseline justify-between mb-2">
                <h1 className="text-2xl sm:text-3xl font-display font-bold text-neutral-950">
                  Votre panier <span className="text-neutral-400 font-medium text-xl">({cartItemsCount})</span>
                </h1>
                <button
                  onClick={() => navigate('/shop')}
                  className="text-xs font-bold text-primary-600 hover:underline"
                >
                  + Continuer mes achats
                </button>
              </div>

              <div className="space-y-3">
                {cart.map(item => (
                  <div
                    key={item.product.id}
                    className="bg-white rounded-2xl p-4 sm:p-5 border border-neutral-100 shadow-sm hover:border-neutral-200 transition-all flex flex-col sm:flex-row sm:items-center gap-4"
                  >
                    <div className="flex items-center gap-4 flex-1 min-w-0">
                      <img
                        src={getAssetUrl(item.product.image)}
                        alt={item.product.name}
                        onClick={() => navigate(`/product/${item.product.id}`)}
                        className="w-20 h-20 sm:w-24 sm:h-24 object-cover rounded-xl bg-neutral-50 border border-neutral-100 shrink-0 cursor-pointer"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                          {item.product.brand || item.product.category}
                        </p>
                        <h3
                          onClick={() => navigate(`/product/${item.product.id}`)}
                          className="font-bold text-base text-neutral-900 truncate cursor-pointer hover:text-primary-600 transition-colors"
                        >
                          {item.product.name}
                        </h3>
                        <p className="text-sm font-semibold text-neutral-500 mt-1">
                          {formatPrice(item.product.price)} / unité
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:flex-col sm:items-end gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 border-neutral-100">
                      <div className="flex items-center gap-3">
                        <div className="flex items-center bg-neutral-50 border border-neutral-200 rounded-full p-0.5">
                          <button
                            onClick={() => updateCartQuantity(item.product.id, item.quantity - 1)}
                            disabled={item.quantity <= 1}
                            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white text-neutral-600 disabled:opacity-30 transition-colors"
                            aria-label="Diminuer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-8 text-center text-sm font-bold text-neutral-900">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateCartQuantity(item.product.id, item.quantity + 1)}
                            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white text-neutral-600 transition-colors"
                            aria-label="Augmenter"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <button
                          onClick={() => removeFromCart(item.product.id)}
                          className="p-2 text-neutral-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
                          title="Retirer du panier"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <p className="font-display font-extrabold text-base text-neutral-950">
                        {formatPrice(item.product.price * item.quantity)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Order Summary Sidebar */}
            <div className="lg:col-span-4">
              <div className="bg-white rounded-3xl p-6 border border-neutral-200/80 shadow-lg shadow-black/5 sticky top-28 space-y-6">
                <h2 className="font-display text-xl font-bold text-neutral-950">Récapitulatif</h2>

                <div className="space-y-3 text-sm">
                  <div className="flex justify-between text-neutral-600">
                    <span>Sous-total ({cartItemsCount} art.)</span>
                    <span className="font-semibold text-neutral-900">{formatPrice(cartTotal)}</span>
                  </div>
                  {promoResult && (
                    <div className="flex justify-between text-emerald-600 font-semibold">
                      <span>Code promo ({promoResult.code})</span>
                      <span>-{formatPrice(promoResult.discountAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-neutral-600">
                    <span className="flex items-center gap-1.5">
                      <Truck className="w-4 h-4 text-emerald-600" /> Livraison
                    </span>
                    <span className="text-emerald-600 font-bold">Gratuite</span>
                  </div>
                </div>

                {/* Promo Code */}
                <div className="pt-4 border-t border-neutral-100">
                  <label className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2 flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5" /> Code promo
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Ex: JAAYMA10"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                      className="flex-1 px-3.5 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-sm font-semibold focus:outline-none focus:border-black focus:bg-white uppercase transition-colors"
                    />
                    <button
                      onClick={handleApplyPromo}
                      disabled={promoLoading || !promoCode}
                      className="px-4 py-2.5 bg-neutral-900 text-white text-xs font-bold rounded-xl hover:bg-black transition-colors disabled:opacity-40"
                    >
                      {promoLoading ? '...' : 'Appliquer'}
                    </button>
                  </div>
                  {promoError && <p className="text-xs text-red-500 mt-1.5 font-medium">{promoError}</p>}
                  {promoResult && (
                    <p className="text-xs text-emerald-600 mt-1.5 font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> {promoResult.message || 'Réduction appliquée'}
                    </p>
                  )}
                </div>

                {/* Preferred Payment Method */}
                <div className="pt-4 border-t border-neutral-100">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-3">
                    Moyen de paiement souhaité
                  </h3>
                  <div className="space-y-2.5">
                    {[
                      { id: 'wave', label: 'Wave', sub: 'Paiement instantané', badge: 'W', badgeBg: 'bg-blue-600', activeBorder: 'border-blue-500 bg-blue-50/40' },
                      { id: 'orange-money', label: 'Orange Money', sub: 'Transfert mobile', badge: 'OM', badgeBg: 'bg-orange-500', activeBorder: 'border-orange-500 bg-orange-50/40' },
                      { id: 'livraison', label: 'Paiement à la livraison', sub: 'Espèces à réception', badge: '💵', badgeBg: 'bg-emerald-600', activeBorder: 'border-emerald-500 bg-emerald-50/40' },
                    ].map((opt) => (
                      <label
                        key={opt.id}
                        className={`flex items-center justify-between p-3 border-2 rounded-xl cursor-pointer transition-all ${
                          paymentMethod === opt.id ? opt.activeBorder : 'border-neutral-100 hover:border-neutral-200 bg-white'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="radio"
                            name="payment"
                            value={opt.id}
                            checked={paymentMethod === opt.id}
                            onChange={(e) => setPaymentMethod(e.target.value)}
                            className="w-4 h-4 accent-black"
                          />
                          <div>
                            <span className="font-bold text-sm text-neutral-900 block leading-tight">{opt.label}</span>
                            <span className="text-[11px] text-neutral-500">{opt.sub}</span>
                          </div>
                        </div>
                        <div className={`w-8 h-8 ${opt.badgeBg} rounded-lg flex items-center justify-center text-white font-bold text-xs shrink-0`}>
                          {opt.badge}
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Total */}
                <div className="border-t border-dashed border-neutral-200 pt-4">
                  <div className="flex justify-between items-baseline">
                    <span className="text-base font-bold text-neutral-900">Total à payer</span>
                    <span className="text-2xl font-display font-extrabold text-neutral-950">
                      {formatPrice(finalTotal)}
                    </span>
                  </div>
                </div>

                {/* CTAs */}
                <div className="space-y-3">
                  <Button
                    onClick={() => {
                      trackInitiateCheckout(cart, finalTotal);
                      handleCheckout(paymentMethod);
                    }}
                    variant="primary"
                    size="lg"
                    className="w-full"
                  >
                    <span>Passer la commande</span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>

                  <button
                    onClick={handleWhatsAppCheckout}
                    className="w-full flex items-center justify-center gap-2 border-2 border-[#25D366] text-[#1da851] font-bold py-3 rounded-full hover:bg-emerald-50 transition-colors text-sm"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Commander via WhatsApp</span>
                  </button>
                </div>

                <p className="text-xs text-center text-neutral-400 flex items-center justify-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  Commande vérifiée & paiement 100% sécurisé
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartPage;
