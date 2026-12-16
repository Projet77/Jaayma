import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  MapPin,
  CreditCard,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  ShieldCheck,
  Truck,
  Banknote,
  ShoppingBag
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getAssetUrl } from '../utils/assetUtils';
import { trackInitiateCheckout, trackPurchase } from '../hooks/usePixel';

const API = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const normalizePaymentMethod = (method) => {
  if (!method) return 'wave';
  const m = method.toLowerCase();
  if (m.includes('wave')) return 'wave';
  if (m.includes('orange')) return 'orange-money';
  if (m.includes('livraison') || m.includes('cash')) return 'livraison';
  return 'wave';
};

const CheckoutPage = ({ cart = [], setCart, formatPrice }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const toast = useToast();

  const [shippingInfo, setShippingInfo] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: user?.address || '',
    city: user?.city || 'Dakar'
  });

  const [paymentMethod, setPaymentMethod] = useState(
    normalizePaymentMethod(location.state?.paymentMethod)
  );
  const [checkoutStep, setCheckoutStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  useEffect(() => {
    if (user) {
      setShippingInfo(prev => ({
        fullName: prev.fullName || user.name || '',
        email: prev.email || user.email || '',
        phone: prev.phone || user.phone || '',
        address: prev.address || user.address || '',
        city: prev.city || user.city || 'Dakar'
      }));
    }
  }, [user]);

  const cartSubtotal = cart.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
  const cartItemsCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  const steps = [
    { id: 1, name: 'Livraison', icon: MapPin, complete: checkoutStep > 1 },
    { id: 2, name: 'Paiement', icon: CreditCard, complete: checkoutStep > 2 },
    { id: 3, name: 'Confirmation', icon: CheckCircle2, complete: checkoutStep === 3 }
  ];

  const handleShippingSubmit = (e) => {
    e.preventDefault();
    setErrorMessage('');
    if (!shippingInfo.address.trim()) {
      setErrorMessage('Veuillez renseigner votre adresse de livraison.');
      return;
    }
    if (!shippingInfo.phone.trim()) {
      setErrorMessage('Veuillez renseigner votre numéro de téléphone.');
      return;
    }
    trackInitiateCheckout(cart, cartSubtotal);
    setCheckoutStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleProcessOrder = async (e) => {
    if (e) e.preventDefault();
    setErrorMessage('');

    if (cart.length === 0) {
      setErrorMessage('Votre panier est vide.');
      return;
    }

    const token = localStorage.getItem('token');
    if (!token) {
      setErrorMessage('Veuillez vous reconnecter pour finaliser votre commande.');
      navigate('/login');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(`${API}/api/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          items: cart.map(item => ({
            productId: item.product.id,
            quantity: item.quantity
          })),
          address: shippingInfo.address,
          city: shippingInfo.city,
          phone: shippingInfo.phone,
          paymentMethod: paymentMethod
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Erreur lors de l'enregistrement de votre commande.");
      }

      const orderedItems = [...cart];
      setConfirmedOrder(data);

      // Suivi de conversion Meta Pixel (Purchase) avec le montant valide par le serveur
      trackPurchase(orderedItems, data.totalPrice || cartSubtotal, data.orderId);

      if (setCart) {
        setCart([]);
      }

      toast.success('Commande enregistrée avec succès !');

      if (paymentMethod === 'wave' && data.wavePaymentUrl) {
        window.open(data.wavePaymentUrl, '_blank');
      }

      setCheckoutStep(3);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      console.error('Erreur commande:', err);
      setErrorMessage(err.message || 'Une erreur inattendue est survenue.');
      toast.error(err.message || 'Erreur lors de la commande');
    } finally {
      setIsSubmitting(false);
    }
  };

  const defaultFormatPrice = (amount) => {
    if (formatPrice) return formatPrice(amount);
    return `${new Intl.NumberFormat('fr-SN', { maximumFractionDigits: 0 }).format(Math.round(amount || 0))} FCFA`;
  };

  if (cart.length === 0 && checkoutStep !== 3) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] pt-32 pb-20 px-4">
        <div className="max-w-lg mx-auto bg-white rounded-3xl border border-neutral-200 p-10 text-center shadow-sm">
          <div className="w-16 h-16 rounded-full bg-neutral-100 flex items-center justify-center mx-auto mb-5">
            <ShoppingBag className="w-8 h-8 text-neutral-400" />
          </div>
          <h2 className="text-2xl font-display font-bold text-neutral-900 mb-2">Votre panier est vide</h2>
          <p className="text-sm text-neutral-500 mb-6">
            Ajoutez au moins un article à votre panier avant de valider une commande.
          </p>
          <button
            onClick={() => navigate('/shop')}
            className="px-7 py-3 rounded-full bg-black text-white text-sm font-bold hover:bg-neutral-800 transition-colors"
          >
            Découvrir la boutique
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA] pt-32 pb-20 animate-fade-in">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs font-semibold text-neutral-500 mb-6">
          <span className="cursor-pointer hover:text-black" onClick={() => navigate('/')}>Accueil</span>
          <span>/</span>
          <span className="cursor-pointer hover:text-black" onClick={() => navigate('/cart')}>Panier</span>
          <span>/</span>
          <span className="text-neutral-900">Finaliser ma commande</span>
        </div>

        {/* Stepper */}
        <div className="mb-8 bg-white px-6 py-4 rounded-2xl border border-neutral-200/80 shadow-sm max-w-3xl">
          <nav className="flex items-center justify-between">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isCompleted = step.id < checkoutStep || (checkoutStep === 3 && step.id === 3);
              const isCurrent = step.id === checkoutStep;
              return (
                <React.Fragment key={step.id}>
                  <div className="flex items-center gap-2.5">
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm transition-all ${
                      isCompleted
                        ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                        : isCurrent
                          ? 'bg-black text-white shadow-md'
                          : 'bg-neutral-100 text-neutral-400'
                    }`}>
                      {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                    </div>
                    <span className={`text-sm font-bold hidden sm:inline ${
                      isCurrent || isCompleted ? 'text-neutral-900' : 'text-neutral-400'
                    }`}>
                      {step.name}
                    </span>
                  </div>
                  {index < steps.length - 1 && (
                    <div className={`flex-1 h-0.5 mx-3 sm:mx-5 rounded-full transition-colors ${
                      step.complete ? 'bg-emerald-500' : 'bg-neutral-200'
                    }`} />
                  )}
                </React.Fragment>
              );
            })}
          </nav>
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
            <div className="flex-1 text-sm font-semibold">{errorMessage}</div>
            <button onClick={() => setErrorMessage('')} className="text-red-400 hover:text-red-700 font-bold text-xs">
              Fermer
            </button>
          </div>
        )}

        {checkoutStep < 3 ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Main Checkout Step */}
            <div className="lg:col-span-7">
              {checkoutStep === 1 && (
                <div className="bg-white rounded-3xl p-6 sm:p-8 border border-neutral-200/80 shadow-sm">
                  <div className="flex items-center gap-3 mb-6 pb-5 border-b border-neutral-100">
                    <div className="w-10 h-10 rounded-xl bg-neutral-100 flex items-center justify-center text-neutral-900">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                      <h1 className="text-xl font-display font-bold text-neutral-950">Adresse de livraison</h1>
                      <p className="text-xs text-neutral-500">Indiquez où nous devons vous livrer votre commande</p>
                    </div>
                  </div>

                  <form onSubmit={handleShippingSubmit} className="space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-neutral-600 uppercase tracking-wider mb-1.5">
                          Nom complet *
                        </label>
                        <input
                          type="text"
                          value={shippingInfo.fullName}
                          onChange={(e) => setShippingInfo({ ...shippingInfo, fullName: e.target.value })}
                          placeholder="Ex: Cheikh Anta Diop"
                          className="w-full px-4 py-3 bg-neutral-50 border border-neutral-200 rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:border-black transition-colors"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-neutral-600 uppercase tracking-wider mb-1.5">
                          Email de confirmation *
                        </label>
                        <input
                          type="email"
                          value={shippingInfo.email}
                          onChange={(e) => setShippingInfo({ ...shippingInfo, email: e.target.value })}
                          placeholder="nom@exemple.com"
                          className="w-full px-4 py-3 bg-neutral-50 border border-neutral-200 rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:border-black transition-colors"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-neutral-600 uppercase tracking-wider mb-1.5">
                          Téléphone (Wave / Orange Money) *
                        </label>
                        <input
                          type="tel"
                          value={shippingInfo.phone}
                          onChange={(e) => setShippingInfo({ ...shippingInfo, phone: e.target.value })}
                          placeholder="Ex: 77 123 45 67"
                          className="w-full px-4 py-3 bg-neutral-50 border border-neutral-200 rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:border-black transition-colors"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-neutral-600 uppercase tracking-wider mb-1.5">
                          Ville / Région *
                        </label>
                        <input
                          type="text"
                          value={shippingInfo.city}
                          onChange={(e) => setShippingInfo({ ...shippingInfo, city: e.target.value })}
                          placeholder="Dakar, Thiès, Saint-Louis..."
                          className="w-full px-4 py-3 bg-neutral-50 border border-neutral-200 rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:border-black transition-colors"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-neutral-600 uppercase tracking-wider mb-1.5">
                        Adresse exacte / Quartier / Point de repère *
                      </label>
                      <textarea
                        rows="2"
                        value={shippingInfo.address}
                        onChange={(e) => setShippingInfo({ ...shippingInfo, address: e.target.value })}
                        placeholder="Ex: Mermoz, Rue 12, à côté de la pharmacie"
                        className="w-full px-4 py-3 bg-neutral-50 border border-neutral-200 rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:border-black transition-colors resize-none"
                        required
                      />
                    </div>

                    <div className="flex flex-col-reverse sm:flex-row justify-between items-center gap-4 pt-5 border-t border-neutral-100">
                      <button
                        type="button"
                        onClick={() => navigate('/cart')}
                        className="inline-flex items-center gap-2 text-neutral-500 hover:text-black font-bold text-sm transition-colors"
                      >
                        <ArrowLeft className="w-4 h-4" /> Retour au panier
                      </button>
                      <button
                        type="submit"
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-black hover:bg-neutral-800 text-white px-8 py-3.5 rounded-full font-bold text-sm transition-all shadow-lg shadow-black/10"
                      >
                        <span>Continuer vers le paiement</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {checkoutStep === 2 && (
                <div className="bg-white rounded-3xl p-6 sm:p-8 border border-neutral-200/80 shadow-sm">
                  <div className="flex items-center gap-3 mb-6 pb-5 border-b border-neutral-100">
                    <div className="w-10 h-10 rounded-xl bg-neutral-100 flex items-center justify-center text-neutral-900">
                      <CreditCard className="w-5 h-5" />
                    </div>
                    <div>
                      <h1 className="text-xl font-display font-bold text-neutral-950">Mode de paiement</h1>
                      <p className="text-xs text-neutral-500">Choisissez votre moyen de règlement</p>
                    </div>
                  </div>

                  {/* Résumé livraison rapide */}
                  <div className="mb-6 p-4 rounded-2xl bg-neutral-50 border border-neutral-200/60 flex items-center justify-between gap-4 text-xs">
                    <div className="min-w-0">
                      <p className="font-bold text-neutral-900 truncate">{shippingInfo.fullName} • {shippingInfo.phone}</p>
                      <p className="text-neutral-500 truncate mt-0.5">{shippingInfo.address}, {shippingInfo.city}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCheckoutStep(1)}
                      className="text-primary-600 font-bold hover:underline shrink-0"
                    >
                      Modifier
                    </button>
                  </div>

                  <div className="space-y-3 mb-8">
                    <label className={`flex items-center justify-between p-4 border-2 rounded-2xl cursor-pointer transition-all ${
                      paymentMethod === 'wave' ? 'border-blue-500 bg-blue-50/40 shadow-sm' : 'border-neutral-200 hover:border-neutral-300'
                    }`}>
                      <div className="flex items-center gap-3.5">
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="wave"
                          checked={paymentMethod === 'wave'}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                          className="w-4 h-4 accent-blue-600"
                        />
                        <div className="w-11 h-11 bg-blue-600 rounded-xl flex items-center justify-center text-white font-extrabold text-base shadow-sm shrink-0">
                          W
                        </div>
                        <div>
                          <span className="font-bold text-neutral-900 block">Wave</span>
                          <p className="text-xs text-neutral-500">Paiement instantané via lien Wave officiel</p>
                        </div>
                      </div>
                      <span className="hidden sm:inline-block text-[11px] bg-blue-100 text-blue-700 font-bold px-3 py-1 rounded-full">
                        Recommandé
                      </span>
                    </label>

                    <label className={`flex items-center justify-between p-4 border-2 rounded-2xl cursor-pointer transition-all ${
                      paymentMethod === 'orange-money' ? 'border-orange-500 bg-orange-50/40 shadow-sm' : 'border-neutral-200 hover:border-neutral-300'
                    }`}>
                      <div className="flex items-center gap-3.5">
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="orange-money"
                          checked={paymentMethod === 'orange-money'}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                          className="w-4 h-4 accent-orange-500"
                        />
                        <div className="w-11 h-11 bg-orange-500 rounded-xl flex items-center justify-center text-white font-extrabold text-sm shadow-sm shrink-0">
                          OM
                        </div>
                        <div>
                          <span className="font-bold text-neutral-900 block">Orange Money</span>
                          <p className="text-xs text-neutral-500">Paiement mobile rapide et sécurisé</p>
                        </div>
                      </div>
                    </label>

                    <label className={`flex items-center justify-between p-4 border-2 rounded-2xl cursor-pointer transition-all ${
                      paymentMethod === 'livraison' ? 'border-emerald-600 bg-emerald-50/40 shadow-sm' : 'border-neutral-200 hover:border-neutral-300'
                    }`}>
                      <div className="flex items-center gap-3.5">
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="livraison"
                          checked={paymentMethod === 'livraison'}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                          className="w-4 h-4 accent-emerald-600"
                        />
                        <div className="w-11 h-11 bg-emerald-600 rounded-xl flex items-center justify-center text-white shadow-sm shrink-0">
                          <Banknote className="w-5 h-5" />
                        </div>
                        <div>
                          <span className="font-bold text-neutral-900 block">Paiement à la livraison</span>
                          <p className="text-xs text-neutral-500">Réglez en espèces à la réception de votre colis</p>
                        </div>
                      </div>
                      <span className="hidden sm:inline-block text-[11px] bg-emerald-100 text-emerald-700 font-bold px-3 py-1 rounded-full">
                        À réception
                      </span>
                    </label>
                  </div>

                  <div className="flex flex-col-reverse sm:flex-row justify-between items-center gap-4 pt-4 border-t border-neutral-100">
                    <button
                      type="button"
                      onClick={() => setCheckoutStep(1)}
                      disabled={isSubmitting}
                      className="inline-flex items-center gap-2 text-neutral-500 hover:text-black font-bold text-sm disabled:opacity-50"
                    >
                      <ArrowLeft className="w-4 h-4" /> Retour
                    </button>

                    <button
                      onClick={handleProcessOrder}
                      disabled={isSubmitting}
                      className={`w-full sm:w-auto px-8 py-3.5 rounded-full font-bold text-sm text-white transition-all shadow-lg flex items-center justify-center gap-2 ${
                        paymentMethod === 'wave'
                          ? 'bg-blue-600 hover:bg-blue-700 shadow-blue-600/20'
                          : 'bg-black hover:bg-neutral-800 shadow-black/15'
                      } disabled:opacity-50`}
                    >
                      {isSubmitting ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          <span>Validation en cours...</span>
                        </>
                      ) : paymentMethod === 'wave' ? (
                        <>
                          <span>Payer avec Wave</span>
                          <ExternalLink className="w-4 h-4" />
                        </>
                      ) : (
                        <>
                          <span>Confirmer la commande</span>
                          <CheckCircle2 className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Right: Persistent Sticky Order Summary */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-3xl p-6 border border-neutral-200/80 shadow-lg shadow-black/[0.04] lg:sticky lg:top-28">
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-neutral-100">
                  <h2 className="font-display font-bold text-lg text-neutral-950">
                    Votre commande ({cartItemsCount})
                  </h2>
                  <span className="text-xs font-bold text-emerald-600 inline-flex items-center gap-1">
                    <Truck className="w-3.5 h-3.5" /> Livraison offerte
                  </span>
                </div>

                <div className="space-y-3 max-h-72 overflow-y-auto pr-1 divide-y divide-neutral-100">
                  {cart.map(item => (
                    <div key={item.product.id} className="pt-3 first:pt-0 flex items-center justify-between gap-3 text-sm">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="relative shrink-0">
                          <img
                            src={getAssetUrl(item.product.image)}
                            alt={item.product.name}
                            className="w-12 h-12 object-cover rounded-xl bg-neutral-50 border border-neutral-100"
                          />
                          <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-black text-white text-[10px] font-bold flex items-center justify-center">
                            {item.quantity}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-neutral-900 truncate">{item.product.name}</p>
                          <p className="text-xs text-neutral-400">{defaultFormatPrice(item.product.price)} / u</p>
                        </div>
                      </div>
                      <span className="font-bold text-neutral-900 whitespace-nowrap tabular-nums">
                        {defaultFormatPrice(item.product.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-5 pt-4 border-t border-dashed border-neutral-200 space-y-2 text-sm">
                  <div className="flex justify-between text-neutral-500">
                    <span>Livraison</span>
                    <span className="font-bold text-emerald-600">Gratuite</span>
                  </div>
                  <div className="flex justify-between items-baseline pt-2">
                    <span className="font-bold text-neutral-900">Total estimé</span>
                    <span className="text-2xl font-display font-extrabold text-neutral-950 tabular-nums">
                      {defaultFormatPrice(cartSubtotal)}
                    </span>
                  </div>
                </div>

                <p className="text-[11px] text-neutral-500 mt-4 pt-4 border-t border-neutral-100 flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>Le montant total est strictement recalculé et sécurisé côté serveur à partir des prix officiels.</span>
                </p>
              </div>
            </div>
          </div>
        ) : (
          /* Étape 3 : Confirmation */
          confirmedOrder && (
            <div className="max-w-2xl mx-auto bg-white rounded-3xl p-8 sm:p-10 border border-neutral-200/80 shadow-sm text-center">
              <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6 text-emerald-600">
                <CheckCircle2 className="w-10 h-10" />
              </div>

              <h2 className="text-3xl font-display font-bold text-neutral-950 mb-2">
                Commande enregistrée !
              </h2>
              <p className="text-neutral-500 mb-8 max-w-md mx-auto text-sm leading-relaxed">
                Merci pour votre confiance. Votre commande est enregistrée sous le statut{' '}
                <span className="font-bold text-amber-600">EN ATTENTE</span>. Un email de confirmation vous a été envoyé.
              </p>

              <div className="bg-neutral-50 rounded-2xl p-6 mb-8 text-left border border-neutral-200/70 space-y-3 text-sm">
                <div className="flex justify-between pb-2.5 border-b border-neutral-200/70">
                  <span className="text-neutral-500">Numéro de commande</span>
                  <span className="font-mono font-bold text-neutral-950">
                    #{confirmedOrder.orderRef || confirmedOrder.orderId?.slice(-6).toUpperCase()}
                  </span>
                </div>
                <div className="flex justify-between pb-2.5 border-b border-neutral-200/70">
                  <span className="text-neutral-500">Mode de paiement</span>
                  <span className="font-bold text-neutral-900 capitalize">
                    {confirmedOrder.order?.paymentMethod || paymentMethod}
                  </span>
                </div>
                <div className="flex justify-between pb-2.5 border-b border-neutral-200/70 gap-4">
                  <span className="text-neutral-500 shrink-0">Adresse</span>
                  <span className="font-semibold text-neutral-900 text-right">
                    {confirmedOrder.order?.shippingAddress || shippingInfo.address}
                  </span>
                </div>
                <div className="flex justify-between pt-1 items-baseline">
                  <span className="font-bold text-neutral-900">Montant total</span>
                  <span className="font-display font-extrabold text-xl text-emerald-600 tabular-nums">
                    {defaultFormatPrice(confirmedOrder.totalPrice || confirmedOrder.order?.totalPrice)}
                  </span>
                </div>
              </div>

              {paymentMethod === 'wave' && confirmedOrder.wavePaymentUrl && (
                <div className="mb-8 p-4 bg-blue-50 border border-blue-200 rounded-2xl text-xs text-blue-900 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <span className="text-left">
                    La fenêtre de paiement Wave ne s'est pas ouverte automatiquement ?
                  </span>
                  <a
                    href={confirmedOrder.wavePaymentUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-blue-600 text-white font-bold hover:bg-blue-700 transition-colors"
                  >
                    <span>Payer sur Wave</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3 justify-center max-w-md mx-auto">
                <button
                  onClick={() => navigate('/orders')}
                  className="flex-1 bg-black hover:bg-neutral-800 text-white py-3.5 px-6 rounded-full font-bold text-sm transition-all"
                >
                  Suivre mes commandes
                </button>
                <button
                  onClick={() => navigate('/shop')}
                  className="flex-1 bg-neutral-100 hover:bg-neutral-200 text-neutral-900 py-3.5 px-6 rounded-full font-bold text-sm transition-all"
                >
                  Continuer mes achats
                </button>
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
};

export default CheckoutPage;
