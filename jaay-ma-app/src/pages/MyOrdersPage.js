import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Package,
  RefreshCw,
  MapPin,
  Phone,
  CreditCard,
  Clock,
  CheckCircle2,
  Truck,
  XCircle,
  ShoppingBag
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getAssetUrl } from '../utils/assetUtils';

const API = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const normalizeStatus = (status) => {
  const s = (status || '').toUpperCase().trim();
  if (s === 'EN ATTENTE' || s === 'EN_ATTENTE') return 'EN_ATTENTE';
  if (s === 'PAYEE' || s === 'PAYÉE') return 'PAYEE';
  if (s === 'EXPEDIEE' || s === 'EXPÉDIÉE') return 'EXPEDIEE';
  if (s === 'LIVREE' || s === 'LIVRÉE') return 'LIVREE';
  if (s === 'ANNULEE' || s === 'ANNULÉE') return 'ANNULEE';
  return s || 'EN_ATTENTE';
};

const getStatusBadge = (status) => {
  switch (normalizeStatus(status)) {
    case 'EN_ATTENTE':
      return { label: 'En attente', classes: 'bg-amber-50 text-amber-700 border-amber-200' };
    case 'PAYEE':
      return { label: 'Payée', classes: 'bg-blue-50 text-blue-700 border-blue-200' };
    case 'EXPEDIEE':
      return { label: 'Expédiée', classes: 'bg-purple-50 text-purple-700 border-purple-200' };
    case 'LIVREE':
      return { label: 'Livrée', classes: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
    case 'ANNULEE':
      return { label: 'Annulée', classes: 'bg-red-50 text-red-700 border-red-200' };
    default:
      return { label: status || 'Inconnu', classes: 'bg-neutral-50 text-neutral-700 border-neutral-200' };
  }
};

const ORDER_STEPS = [
  { key: 'EN_ATTENTE', label: 'En attente', icon: Clock },
  { key: 'PAYEE', label: 'Payée', icon: CreditCard },
  { key: 'EXPEDIEE', label: 'Expédiée', icon: Truck },
  { key: 'LIVREE', label: 'Livrée', icon: CheckCircle2 },
];

const MyOrdersPage = ({ formatPrice }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const fetchOrders = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError('');
      const res = await fetch(`${API}/api/orders/me`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!res.ok) {
        throw new Error('Impossible de charger vos commandes');
      }

      const data = await res.json();
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [user]);

  const defaultFormatPrice = (amount) => {
    if (formatPrice) return formatPrice(amount);
    return `${new Intl.NumberFormat('fr-SN', { maximumFractionDigits: 0 }).format(Math.round(amount || 0))} FCFA`;
  };

  const filteredOrders = orders.filter((o) =>
    statusFilter === 'ALL' ? true : normalizeStatus(o.status) === statusFilter
  );

  return (
    <div className="min-h-screen bg-[#FAFAFA] pt-28 pb-20 animate-fade-in">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-primary-600 block mb-1">
              Suivi & Historique
            </span>
            <h1 className="text-3xl sm:text-4xl font-display font-bold text-neutral-950 tracking-tight">
              Mes Commandes
            </h1>
            <p className="text-sm text-neutral-500 mt-1">
              Suivez l'avancement de vos achats en temps réel sur Jaay-Ma.
            </p>
          </div>
          <button
            onClick={fetchOrders}
            disabled={loading}
            className="self-start sm:self-auto px-4 py-2.5 bg-white hover:bg-neutral-50 border border-neutral-200 text-neutral-800 text-xs font-bold rounded-full transition-colors inline-flex items-center gap-2 shadow-sm disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Actualiser</span>
          </button>
        </div>

        {/* Status Filter Pills */}
        {orders.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-6 no-scrollbar">
            {[
              { key: 'ALL', label: `Toutes (${orders.length})` },
              { key: 'EN_ATTENTE', label: 'En attente' },
              { key: 'PAYEE', label: 'Payées' },
              { key: 'EXPEDIEE', label: 'Expédiées' },
              { key: 'LIVREE', label: 'Livrées' },
              { key: 'ANNULEE', label: 'Annulées' },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setStatusFilter(tab.key)}
                className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                  statusFilter === tab.key
                    ? 'bg-black text-white shadow-sm'
                    : 'bg-white text-neutral-600 border border-neutral-200 hover:border-black'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <div key={i} className="bg-white rounded-3xl border border-neutral-100 p-6 space-y-4">
                <div className="flex justify-between">
                  <div className="h-5 w-40 rounded-full skeleton" />
                  <div className="h-5 w-24 rounded-full skeleton" />
                </div>
                <div className="h-20 w-full rounded-2xl skeleton" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="p-8 rounded-3xl bg-red-50 border border-red-200 text-red-700 text-center">
            <p className="font-bold text-base mb-1">Erreur de chargement</p>
            <p className="text-sm mb-5">{error}</p>
            <button
              onClick={fetchOrders}
              className="px-6 py-2.5 bg-red-600 text-white rounded-full text-xs font-bold hover:bg-red-700"
            >
              Réessayer
            </button>
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-neutral-200 border-dashed px-6">
            <div className="w-16 h-16 rounded-full bg-neutral-100 flex items-center justify-center mx-auto mb-5">
              <Package className="w-8 h-8 text-neutral-400" />
            </div>
            <h3 className="text-xl font-display font-bold text-neutral-900 mb-2">
              Aucune commande pour le moment
            </h3>
            <p className="text-neutral-500 text-sm mb-7 max-w-sm mx-auto">
              Découvrez notre catalogue et profitez de la livraison rapide partout au Sénégal.
            </p>
            <button
              onClick={() => navigate('/shop')}
              className="px-7 py-3.5 bg-black text-white text-sm font-bold rounded-full hover:bg-neutral-800 transition-colors shadow-lg inline-flex items-center gap-2"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Explorer la boutique</span>
            </button>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="text-center py-14 bg-white rounded-3xl border border-neutral-200">
            <p className="text-neutral-500 text-sm font-medium">Aucune commande avec ce statut.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {filteredOrders.map((order) => {
              const normalized = normalizeStatus(order.status);
              const badge = getStatusBadge(normalized);
              const orderRef = order.id.slice(-6).toUpperCase();
              const orderDate = new Date(order.createdAt).toLocaleDateString('fr-SN', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              });

              const currentStepIndex = ORDER_STEPS.findIndex((s) => s.key === normalized);

              return (
                <div
                  key={order.id}
                  className="bg-white rounded-3xl border border-neutral-200/80 shadow-sm overflow-hidden transition-all hover:shadow-md"
                >
                  {/* Header */}
                  <div className="px-6 py-4 bg-neutral-50/70 border-b border-neutral-100 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-mono font-extrabold text-base text-neutral-950">
                        #{orderRef}
                      </span>
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border ${badge.classes}`}>
                        {badge.label}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-neutral-500">
                      <span>{orderDate}</span>
                      <span className="hidden sm:inline text-neutral-300">•</span>
                      <span className="inline-flex items-center gap-1 font-semibold text-neutral-700 capitalize">
                        <CreditCard className="w-3.5 h-3.5 text-neutral-400" />
                        {order.paymentMethod || 'Non spécifié'}
                      </span>
                    </div>
                  </div>

                  {/* Visual Progress Stepper */}
                  {normalized === 'ANNULEE' ? (
                    <div className="px-6 py-3 bg-red-50/60 border-b border-red-100 flex items-center gap-2 text-xs font-semibold text-red-700">
                      <XCircle className="w-4 h-4 shrink-0" />
                      <span>Cette commande a été annulée.</span>
                    </div>
                  ) : (
                    <div className="px-6 py-4 border-b border-neutral-100 bg-white">
                      <div className="flex items-center justify-between">
                        {ORDER_STEPS.map((step, idx) => {
                          const Icon = step.icon;
                          const isDone = idx <= currentStepIndex;
                          return (
                            <React.Fragment key={step.key}>
                              <div className="flex items-center gap-2">
                                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs transition-colors ${
                                  isDone ? 'bg-emerald-600 text-white' : 'bg-neutral-100 text-neutral-400'
                                }`}>
                                  <Icon className="w-3.5 h-3.5" />
                                </div>
                                <span className={`text-xs font-bold hidden sm:inline ${
                                  isDone ? 'text-neutral-900' : 'text-neutral-400'
                                }`}>
                                  {step.label}
                                </span>
                              </div>
                              {idx < ORDER_STEPS.length - 1 && (
                                <div className={`flex-1 h-0.5 mx-2 sm:mx-4 rounded-full ${
                                  idx < currentStepIndex ? 'bg-emerald-500' : 'bg-neutral-200'
                                }`} />
                              )}
                            </React.Fragment>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Order Items */}
                  <div className="px-6 py-4 divide-y divide-neutral-100">
                    {order.orderItems && order.orderItems.length > 0 ? (
                      order.orderItems.map((item) => (
                        <div key={item.id} className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
                          <div className="flex items-center gap-4 min-w-0">
                            <img
                              src={getAssetUrl(item.product?.image)}
                              alt={item.product?.name || 'Produit'}
                              onClick={() => item.product?.id && navigate(`/product/${item.product.id}`)}
                              className="w-16 h-16 object-cover rounded-2xl border border-neutral-100 bg-neutral-50 shrink-0 cursor-pointer"
                            />
                            <div className="min-w-0">
                              <h4
                                onClick={() => item.product?.id && navigate(`/product/${item.product.id}`)}
                                className="font-bold text-sm text-neutral-900 truncate cursor-pointer hover:text-primary-600 transition-colors"
                              >
                                {item.product?.name || 'Article du catalogue'}
                              </h4>
                              <p className="text-xs text-neutral-500 mt-0.5">
                                {item.product?.brand ? `${item.product.brand} • ` : ''}Quantité : {item.quantity}
                              </p>
                              <p className="text-xs text-neutral-400 font-medium mt-0.5">
                                {defaultFormatPrice(item.price)} / unité
                              </p>
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <span className="font-bold text-sm text-neutral-900">
                              {defaultFormatPrice(item.price * item.quantity)}
                            </span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-neutral-400 py-2">Détails des articles indisponibles.</p>
                    )}
                  </div>

                  {/* Footer */}
                  <div className="px-6 py-4 bg-neutral-50/50 border-t border-neutral-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-neutral-600">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-neutral-400" />
                        <span>{order.shippingAddress || 'Adresse enregistrée'}</span>
                      </span>
                      {order.phone && (
                        <span className="inline-flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5 text-neutral-400" />
                          <span>{order.phone}</span>
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-2.5">
                      <span className="text-neutral-500 font-semibold">Total :</span>
                      <span className="font-display font-extrabold text-lg text-neutral-950">
                        {defaultFormatPrice(order.totalPrice)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyOrdersPage;
