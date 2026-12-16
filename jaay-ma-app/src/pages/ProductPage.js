import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingBag,
  Heart,
  Star,
  Truck,
  ShieldCheck,
  ArrowLeft,
  Plus,
  Minus,
  UserCircle,
  Zap,
  CheckCircle2,
  PackageCheck,
  Share2,
  MessageCircle,
  ZoomIn,
  X,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { getAssetUrl } from '../utils/assetUtils';
import { Button } from '../components/ui/core';
import ProductCard from '../components/ui/ProductCard';
import QuickViewModal from '../components/ui/QuickViewModal';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { trackViewContent } from '../hooks/usePixel';

const API = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const ProductPage = ({
  selectedProduct,
  addToCart,
  goBack,
  setSelectedProduct,
  products = [],
  favorites = [],
  toggleFavorite,
  formatPrice
}) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const toast = useToast();

  const [product, setProduct] = useState(
    selectedProduct && selectedProduct.id === id ? selectedProduct : null
  );
  const [loadingProduct, setLoadingProduct] = useState(!product);
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [activeInfoTab, setActiveInfoTab] = useState('description'); // description | shipping | warranty
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [whatsappNumber, setWhatsappNumber] = useState('221764297495');

  const [reviews, setReviews] = useState([]);
  const [reviewText, setReviewText] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    fetch(`${API}/api/settings`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.whatsappNumber) setWhatsappNumber(d.whatsappNumber.replace(/\D/g, ''));
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    setActiveImage(0);
    setQuantity(1);
    setActiveInfoTab('description');

    const fromProp = selectedProduct && selectedProduct.id === id ? selectedProduct : null;
    const fromList = products.find((p) => p.id === id);

    if (fromProp) {
      setProduct(fromProp);
      setLoadingProduct(false);
    } else if (fromList) {
      setProduct(fromList);
      if (setSelectedProduct) setSelectedProduct(fromList);
      setLoadingProduct(false);
    } else if (id) {
      setLoadingProduct(true);
      fetch(`${API}/api/products/${id}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data) {
            setProduct(data);
            if (setSelectedProduct) setSelectedProduct(data);
          } else {
            setProduct(null);
          }
        })
        .catch(() => setProduct(null))
        .finally(() => setLoadingProduct(false));
    }
  }, [id, selectedProduct, products, setSelectedProduct]);

  useEffect(() => {
    if (product && product.id) {
      trackViewContent(product);

      fetch(`${API}/api/products/${product.id}/reviews`)
        .then((res) => (res.ok ? res.json() : []))
        .then((data) => {
          if (Array.isArray(data)) setReviews(data);
        })
        .catch(console.error);
    }
  }, [product]);

  const images = useMemo(() => {
    if (!product) return [];
    const list = Array.isArray(product.images) && product.images.length > 0
      ? product.images
      : product.image
        ? [product.image]
        : [];
    return [...new Set(list.filter(Boolean))];
  }, [product]);

  // Navigation clavier dans la Lightbox
  useEffect(() => {
    if (!isLightboxOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setIsLightboxOpen(false);
      if (e.key === 'ArrowRight' && images.length > 1) {
        setActiveImage((prev) => (prev + 1) % images.length);
      }
      if (e.key === 'ArrowLeft' && images.length > 1) {
        setActiveImage((prev) => (prev - 1 + images.length) % images.length);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isLightboxOpen, images.length]);

  const similarProducts = useMemo(() => {
    if (!product) return products.slice(0, 4);
    const sameCategory = products.filter(
      (p) => p.id !== product.id && p.category === product.category
    );
    const others = products.filter(
      (p) => p.id !== product.id && p.category !== product.category
    );
    return [...sameCategory, ...others].slice(0, 4);
  }, [products, product]);

  const displayPrice = (amount) => {
    if (formatPrice) return formatPrice(amount);
    return `${new Intl.NumberFormat('fr-SN', { maximumFractionDigits: 0 }).format(Math.round(amount || 0))} FCFA`;
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: product.name, text: `${product.name} sur Jaay-Ma`, url: shareUrl });
        return;
      } catch {
        // fallback copy
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success('Lien du produit copié !');
    } catch {
      toast.info('Partagez cette page via votre navigateur.');
    }
  };

  const handleWhatsAppQuestion = () => {
    const msg = encodeURIComponent(
      `Bonjour Jaay-Ma ! Je suis intéressé(e) par "${product.name}" (${displayPrice(product.price)}). Est-il disponible ?`
    );
    window.open(`https://wa.me/${whatsappNumber}?text=${msg}`, '_blank');
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.info('Connectez-vous pour publier un avis.', {
        actionLabel: 'Se connecter',
        onAction: () => navigate('/login')
      });
      return;
    }

    setSubmittingReview(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API}/api/products/${product.id}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ rating: reviewRating, comment: reviewText })
      });
      const data = await res.json();
      if (res.ok) {
        setReviews([
          { ...(data.review || { id: Date.now(), rating: reviewRating, comment: reviewText, createdAt: new Date().toISOString() }), user: { name: user.name } },
          ...reviews
        ]);
        setReviewText('');
        toast.success('Merci ! Votre avis a été publié.');
      } else {
        toast.error(data.message || "Erreur lors de la publication de l'avis.");
      }
    } catch (err) {
      console.error(err);
      toast.error('Erreur de connexion au serveur.');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleBuyNow = () => {
    addToCart(product, quantity, { silent: true });
    navigate('/checkout');
  };

  if (loadingProduct) {
    return (
      <div className="min-h-screen bg-white pt-32 pb-16">
        <div className="container mx-auto">
          <div className="h-5 w-40 rounded-full skeleton mb-8" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div className="aspect-square rounded-3xl skeleton" />
            <div className="space-y-5">
              <div className="h-6 w-32 rounded-full skeleton" />
              <div className="h-12 w-3/4 rounded-2xl skeleton" />
              <div className="h-10 w-1/3 rounded-xl skeleton" />
              <div className="h-28 w-full rounded-2xl skeleton" />
              <div className="h-14 w-full rounded-full skeleton" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-neutral-50 pt-36 pb-20 px-6 flex items-center justify-center">
        <div className="bg-white p-10 rounded-3xl border border-neutral-200 text-center max-w-md w-full shadow-sm">
          <h2 className="text-2xl font-display font-bold text-neutral-900 mb-2">Produit introuvable</h2>
          <p className="text-sm text-neutral-500 mb-6">
            Cet article n'est plus disponible ou le lien est incorrect.
          </p>
          <Button onClick={() => navigate('/shop')} className="rounded-full w-full">
            Retour à la boutique
          </Button>
        </div>
      </div>
    );
  }

  const isFavorite = favorites.some((fav) => fav.id === product.id);
  const outOfStock = product.inStock === false || product.stock === 0;
  const maxStock = product.stock > 0 ? product.stock : 99;
  const oldPrice = product.originalPrice || product.oldPrice;
  const hasDiscount = oldPrice && oldPrice > product.price;
  const discountPct = hasDiscount ? Math.round(((oldPrice - product.price) / oldPrice) * 100) : 0;
  const shortRef = product.id ? product.id.slice(-6).toUpperCase() : 'JAAYMA';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen bg-white pt-32 pb-28 lg:pb-20"
    >
      <div className="container mx-auto">
        {/* Top Bar: Breadcrumb + Share */}
        <div className="flex items-center justify-between gap-4 mb-8">
          <button
            onClick={goBack}
            className="inline-flex items-center gap-2 text-sm font-bold text-neutral-500 hover:text-black transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Retour à la boutique
          </button>

          <div className="flex items-center gap-3">
            <span className="text-xs font-mono font-semibold text-neutral-400 hidden sm:inline">
              REF #{shortRef}
            </span>
            <button
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-neutral-100 hover:bg-neutral-200 text-xs font-bold text-neutral-700 transition-colors"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Partager</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 xl:gap-16">
          {/* Visual Section: Gallery with Zoom */}
          <div className="lg:col-span-6 space-y-4">
            <div
              onClick={() => setIsLightboxOpen(true)}
              className="aspect-square bg-[#F6F5F1] rounded-[2rem] overflow-hidden relative group border border-neutral-100 cursor-zoom-in"
            >
              <img
                src={getAssetUrl(images[activeImage] || product.image)}
                alt={product.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              {hasDiscount && (
                <span className="absolute top-5 left-5 bg-rose-600 text-white text-xs font-extrabold px-3.5 py-1.5 rounded-full shadow-md">
                  -{discountPct}%
                </span>
              )}
              <div className="absolute bottom-4 right-4 px-3 py-1.5 rounded-full bg-white/90 backdrop-blur-md text-neutral-800 text-xs font-bold shadow-sm flex items-center gap-1.5 opacity-90 group-hover:opacity-100 transition-opacity">
                <ZoomIn className="w-3.5 h-3.5" />
                <span>Agrandir</span>
              </div>
            </div>

            {images.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImage(idx)}
                    className={`aspect-square rounded-2xl overflow-hidden border-2 transition-all bg-neutral-50 ${
                      activeImage === idx
                        ? 'border-black ring-2 ring-black/10'
                        : 'border-transparent opacity-65 hover:opacity-100'
                    }`}
                  >
                    <img src={getAssetUrl(img)} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            {/* Video Section */}
            {product.video && (
              <div className="rounded-3xl overflow-hidden border border-neutral-100 shadow-sm mt-6">
                <div className="bg-neutral-50 px-5 py-3.5 border-b border-neutral-100">
                  <h3 className="font-bold text-sm">Démonstration Vidéo</h3>
                </div>
                <div className="aspect-video">
                  <iframe
                    width="100%"
                    height="100%"
                    src={product.video.replace('watch?v=', 'embed/')}
                    title="Démonstration du produit"
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              </div>
            )}
          </div>

          {/* Product Details (Sticky) */}
          <div className="lg:col-span-6 lg:sticky lg:top-28 h-fit space-y-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="bg-neutral-100 text-neutral-800 text-[11px] font-bold px-3 py-1 uppercase tracking-wider rounded-full">
                  {typeof product.category === 'string' ? product.category : (product.category?.name || 'Général')}
                </span>
                {product.brand && (
                  <span className="text-xs font-bold uppercase tracking-wider text-neutral-400">
                    • {product.brand}
                  </span>
                )}
                {outOfStock ? (
                  <span className="bg-red-100 text-red-700 text-[11px] font-bold px-3 py-1 rounded-full">
                    Rupture de stock
                  </span>
                ) : product.stock <= 5 ? (
                  <span className="bg-amber-100 text-amber-800 text-[11px] font-bold px-3 py-1 rounded-full">
                    Plus que {product.stock} en stock
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 text-[11px] font-bold px-3 py-1 rounded-full">
                    <CheckCircle2 className="w-3 h-3" /> En stock ({product.stock})
                  </span>
                )}
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-display font-extrabold text-neutral-950 leading-[1.08] mb-3">
                {product.name}
              </h1>

              <div className="flex flex-wrap items-center gap-4 text-sm">
                <div className="flex items-center gap-1.5">
                  <div className="flex text-amber-400">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`w-4 h-4 ${s <= Math.round(product.rating || 0) ? 'fill-current' : 'text-neutral-200'}`}
                      />
                    ))}
                  </div>
                  <span className="font-bold text-neutral-900">
                    {product.rating ? product.rating.toFixed(1) : 'Nouveau'}
                  </span>
                  <span className="text-neutral-400">
                    ({reviews.length || product.reviews || 0} avis)
                  </span>
                </div>

                {product.vendorName && (
                  <span className="text-neutral-500">
                    Vendu par <strong className="text-neutral-900">{product.vendorName}</strong>
                  </span>
                )}
              </div>
            </div>

            {/* Price Block */}
            <div className="p-5 rounded-2xl bg-[#FAF8F4] border border-neutral-200/70 flex flex-wrap items-baseline gap-3">
              <h2 className="text-3xl sm:text-4xl font-display font-extrabold text-neutral-950 tabular-nums">
                {displayPrice(product.price)}
              </h2>
              {hasDiscount && (
                <>
                  <span className="text-base text-neutral-400 line-through font-medium tabular-nums">
                    {displayPrice(oldPrice)}
                  </span>
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                    -{displayPrice(oldPrice - product.price)}
                  </span>
                </>
              )}
            </div>

            {/* Quantity & CTA Buttons */}
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="flex items-center border border-neutral-200 rounded-full p-1 h-14 bg-neutral-50">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1 || outOfStock}
                    className="w-10 h-10 flex items-center justify-center hover:bg-white rounded-full transition-colors disabled:opacity-30"
                    aria-label="Diminuer la quantité"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-10 text-center font-bold text-base tabular-nums">{quantity}</span>
                  <button
                    onClick={() => setQuantity(Math.min(maxStock, quantity + 1))}
                    disabled={quantity >= maxStock || outOfStock}
                    className="w-10 h-10 flex items-center justify-center hover:bg-white rounded-full transition-colors disabled:opacity-30"
                    aria-label="Augmenter la quantité"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <Button
                  className="flex-1 h-14 rounded-full text-sm sm:text-base font-bold"
                  disabled={outOfStock}
                  onClick={() => addToCart(product, quantity)}
                >
                  <ShoppingBag className="w-5 h-5" />
                  <span>{outOfStock ? 'Indisponible' : 'Ajouter au panier'}</span>
                </Button>

                <button
                  className={`w-14 h-14 flex items-center justify-center border rounded-full transition-all shrink-0 ${
                    isFavorite
                      ? 'bg-rose-50 border-rose-200 text-rose-500'
                      : 'border-neutral-200 text-neutral-600 hover:border-black hover:text-black'
                  }`}
                  onClick={() => toggleFavorite(product)}
                  aria-label="Ajouter aux favoris"
                >
                  <Heart className={`w-5 h-5 ${isFavorite ? 'fill-rose-500 text-rose-500' : ''}`} />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {!outOfStock && (
                  <button
                    onClick={handleBuyNow}
                    className="py-3.5 px-5 rounded-full bg-primary-600 hover:bg-primary-700 text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors shadow-lg shadow-primary-600/20"
                  >
                    <Zap className="w-4 h-4" />
                    <span>Acheter maintenant</span>
                  </button>
                )}
                <button
                  onClick={handleWhatsAppQuestion}
                  className="py-3.5 px-5 rounded-full border-2 border-[#25D366] text-[#179c49] hover:bg-emerald-50 font-bold text-sm flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Question WhatsApp</span>
                </button>
              </div>
            </div>

            {/* Interactive Product Info Tabs */}
            <div className="pt-2">
              <div className="flex gap-1 p-1 bg-neutral-100 rounded-2xl mb-4">
                {[
                  { id: 'description', label: 'Description' },
                  { id: 'shipping', label: 'Livraison & Paiement' },
                  { id: 'warranty', label: 'Garantie' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveInfoTab(tab.id)}
                    className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all ${
                      activeInfoTab === tab.id
                        ? 'bg-white text-black shadow-sm'
                        : 'text-neutral-500 hover:text-neutral-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="p-5 rounded-2xl bg-neutral-50/70 border border-neutral-100 text-sm text-neutral-600 leading-relaxed min-h-[108px]">
                {activeInfoTab === 'description' && (
                  <p>
                    {product.description || "Découvrez ce produit soigneusement sélectionné sur Jaay-Ma. Qualité contrôlée et livraison rapide partout au Sénégal."}
                  </p>
                )}
                {activeInfoTab === 'shipping' && (
                  <ul className="space-y-2">
                    <li className="flex items-start gap-2">
                      <Truck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span><strong>Dakar :</strong> Livraison express sous 24h. <strong>Régions :</strong> 24h à 48h.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <ShieldCheck className="w-4 h-4 text-primary-600 shrink-0 mt-0.5" />
                      <span><strong>Paiements acceptés :</strong> Wave, Orange Money ou en espèces à la livraison.</span>
                    </li>
                  </ul>
                )}
                {activeInfoTab === 'warranty' && (
                  <div className="flex items-start gap-2.5">
                    <PackageCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <p>
                      Chaque vendeur et chaque produit est vérifié par l'équipe Jaay-Ma. Vous pouvez vérifier votre article à la réception avant paiement en cas de livraison cash.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Section Avis Clients */}
        <div className="mt-24 border-t border-neutral-100 pt-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-4 space-y-6">
              <div>
                <h2 className="text-3xl font-display font-bold text-neutral-950 mb-4">Avis Clients</h2>
                <div className="flex items-center gap-4">
                  <div className="text-5xl font-display font-extrabold text-black">
                    {product.rating ? product.rating.toFixed(1) : '0.0'}
                  </div>
                  <div>
                    <div className="flex gap-1 text-amber-400 mb-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star key={star} className={`w-4 h-4 ${star <= Math.round(product.rating || 0) ? 'fill-current' : 'text-neutral-200'}`} />
                      ))}
                    </div>
                    <p className="text-xs text-neutral-500 font-semibold">
                      Basé sur {reviews.length || product.reviews || 0} avis
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-neutral-50 p-6 rounded-3xl border border-neutral-100">
                <h3 className="font-bold text-base mb-4">Donner votre avis</h3>
                {user ? (
                  <form onSubmit={handleSubmitReview} className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2">Votre note</label>
                      <div className="flex gap-1.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setReviewRating(star)}
                            className="focus:outline-none transition-transform hover:scale-110"
                          >
                            <Star className={`w-7 h-7 transition-colors ${star <= reviewRating ? 'fill-amber-400 text-amber-400' : 'text-neutral-300'}`} />
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2">Votre commentaire</label>
                      <textarea
                        className="w-full p-3.5 bg-white border border-neutral-200 rounded-2xl text-sm focus:border-black outline-none resize-none transition-colors"
                        rows="3"
                        placeholder="Partagez votre expérience avec ce produit..."
                        value={reviewText}
                        onChange={(e) => setReviewText(e.target.value)}
                        required
                      />
                    </div>
                    <Button type="submit" isLoading={submittingReview} className="w-full rounded-full">
                      Publier l'avis
                    </Button>
                  </form>
                ) : (
                  <div className="text-center py-4">
                    <p className="text-sm text-neutral-500 mb-4">
                      Connectez-vous pour partager votre retour sur cet article.
                    </p>
                    <Button variant="secondary" onClick={() => navigate('/login')} className="rounded-full w-full">
                      Se connecter
                    </Button>
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-8 space-y-4">
              {reviews.length === 0 ? (
                <div className="py-16 text-center border-2 border-dashed border-neutral-200 rounded-3xl bg-neutral-50/50">
                  <Star className="w-10 h-10 text-neutral-300 mx-auto mb-3" />
                  <p className="text-neutral-600 font-semibold">Aucun avis pour le moment</p>
                  <p className="text-xs text-neutral-400 mt-1">Soyez le premier à noter ce produit !</p>
                </div>
              ) : (
                reviews.map((review) => (
                  <div key={review.id} className="p-6 rounded-2xl border border-neutral-100 bg-white shadow-sm">
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-500">
                          <UserCircle className="w-6 h-6" />
                        </div>
                        <div>
                          <p className="font-bold text-sm text-neutral-900">{review.user?.name || 'Client vérifié'}</p>
                          <div className="flex gap-0.5 text-amber-400 mt-0.5">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star key={star} className={`w-3 h-3 ${star <= review.rating ? 'fill-current' : 'text-neutral-200'}`} />
                            ))}
                          </div>
                        </div>
                      </div>
                      <span className="text-xs text-neutral-400 font-medium">
                        {review.createdAt ? new Date(review.createdAt).toLocaleDateString('fr-SN') : ''}
                      </span>
                    </div>
                    <p className="text-sm text-neutral-600 leading-relaxed">{review.comment}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Similar Products */}
        {similarProducts.length > 0 && (
          <div className="mt-24 border-t border-neutral-100 pt-16">
            <div className="flex justify-between items-end mb-10">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-widest text-neutral-400 block mb-1">Recommandations</span>
                <h2 className="text-3xl font-display font-bold text-neutral-950">Vous aimerez aussi</h2>
              </div>
              <button
                onClick={() => navigate('/shop')}
                className="text-sm font-bold text-primary-600 hover:underline"
              >
                Voir tout
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {similarProducts.map((item) => (
                <ProductCard
                  key={item.id}
                  product={item}
                  isFavorite={favorites.some((f) => f.id === item.id)}
                  onToggleFavorite={toggleFavorite}
                  onAddToCart={addToCart}
                  onQuickView={setQuickViewProduct}
                  onOpenProduct={(p) => {
                    if (setSelectedProduct) setSelectedProduct(p);
                    navigate(`/product/${p.id}`);
                  }}
                  formatPrice={formatPrice}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Sticky Mobile Bottom Buy Bar */}
      {!outOfStock && (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-xl border-t border-neutral-200 px-4 py-3 shadow-[0_-8px_24px_rgba(0,0,0,0.08)] flex items-center justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">Prix total</p>
            <p className="font-display font-extrabold text-lg text-neutral-950 tabular-nums leading-tight">
              {displayPrice(product.price * quantity)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => addToCart(product, quantity)}
              className="px-5 py-3 rounded-full bg-black text-white text-xs font-bold flex items-center gap-1.5 shadow-md active:scale-95 transition-transform"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Ajouter</span>
            </button>
            <button
              onClick={handleBuyNow}
              className="px-4 py-3 rounded-full bg-primary-600 text-white text-xs font-bold flex items-center gap-1 shadow-md active:scale-95 transition-transform"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Acheter</span>
            </button>
          </div>
        </div>
      )}

      {/* Fullscreen Image Lightbox */}
      <AnimatePresence>
        {isLightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsLightboxOpen(false)}
            className="fixed inset-0 z-[110] bg-black/92 backdrop-blur-xl flex items-center justify-center p-4 sm:p-10"
          >
            <button
              onClick={() => setIsLightboxOpen(false)}
              className="absolute top-5 right-5 w-11 h-11 rounded-full bg-white/15 hover:bg-white text-white hover:text-black flex items-center justify-center transition-colors"
              aria-label="Fermer le zoom"
            >
              <X className="w-5 h-5" />
            </button>

            {images.length > 1 && (
              <>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveImage((prev) => (prev - 1 + images.length) % images.length);
                  }}
                  className="absolute left-4 sm:left-8 w-11 h-11 rounded-full bg-white/15 hover:bg-white text-white hover:text-black flex items-center justify-center transition-colors"
                  aria-label="Image précédente"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveImage((prev) => (prev + 1) % images.length);
                  }}
                  className="absolute right-4 sm:right-8 w-11 h-11 rounded-full bg-white/15 hover:bg-white text-white hover:text-black flex items-center justify-center transition-colors"
                  aria-label="Image suivante"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}

            <img
              src={getAssetUrl(images[activeImage] || product.image)}
              alt={product.name}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[85vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Quick View Modal for similar products */}
      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        isFavorite={quickViewProduct ? favorites.some((f) => f.id === quickViewProduct.id) : false}
        onToggleFavorite={toggleFavorite}
        onAddToCart={addToCart}
        formatPrice={formatPrice}
      />
    </motion.div>
  );
};

export default ProductPage;
