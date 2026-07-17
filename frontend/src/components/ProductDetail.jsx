import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import {
  ShoppingCart, Plus, Minus, ArrowLeft, ChevronLeft, ChevronRight,
  Package, Tag, Hash, Layers, Star, CheckCircle, AlertTriangle, Share2
} from 'lucide-react';

export default function ProductDetail({ productId, onBack, onAddToCart, buyNow, cart, updateCartQty, user, onViewProduct, formatDT }) {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [slideIndex, setSlideIndex] = useState(0);
  const [imgError, setImgError] = useState(false);
  const [addedFlash, setAddedFlash] = useState(false);
  const [copied, setCopied] = useState(false);

  const fetchProduct = useCallback(async () => {
    setLoading(true);
    setSlideIndex(0);
    setImgError(false);
    try {
      const res = await axios.get(`http://localhost:5000/api/items/${productId}`);
      setProduct(res.data);
    } catch {
      setProduct(null);
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => { fetchProduct(); }, [fetchProduct]);

  if (loading) return (
    <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '14px' }}>
      <div style={{ width: '44px', height: '44px', border: '3px solid #e2e8f0', borderTopColor: '#2563eb', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      <span style={{ color: '#64748b', fontSize: '14px' }}>Chargement du produit...</span>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  if (!product) return (
    <div style={{ textAlign: 'center', padding: '80px 20px' }}>
      <Package size={52} style={{ color: '#94a3b8', margin: '0 auto 16px' }} />
      <p style={{ color: '#475569', fontWeight: '600' }}>Produit introuvable</p>
      <button onClick={onBack} style={backBtnStyle}>← Retour</button>
    </div>
  );

  // Build image list — use img_src as primary, add fallback placeholder
  const images = [];
  if (product.img_src && product.img_src.trim()) images.push(product.img_src.trim());
  // If no images, use generated placeholder
  const hasImages = images.length > 0;

  const outOfStock = (product.stock_qty || 0) <= 0;
  const inCart = cart.find(c => c.id === product.id);

  const handleAddToCart = () => {
    onAddToCart(product);
    setAddedFlash(true);
    setTimeout(() => setAddedFlash(false), 1200);
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href + '?product=' + product.id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const nextSlide = () => setSlideIndex(i => (i + 1) % images.length);
  const prevSlide = () => setSlideIndex(i => (i - 1 + images.length) % images.length);

  const specs = [product.spec_1, product.spec_2].filter(Boolean);

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '30px 24px 60px' }}>
      {/* Back button */}
      <button onClick={onBack} style={backBtnStyle}>
        <ArrowLeft size={16} />
        Retour au catalogue
      </button>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '48px', marginTop: '24px' }}>

        {/* ── LEFT: Image Slider ── */}
        <div>
          <div style={{
            position: 'relative', borderRadius: '20px', overflow: 'hidden',
            background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
            border: '1px solid #e2e8f0', aspectRatio: '1/1',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 20px 60px rgba(15,23,42,0.08)'
          }}>
            {hasImages && !imgError ? (
              <>
                <img
                  src={images[slideIndex]}
                  alt={product.prod_name}
                  onError={() => setImgError(true)}
                  style={{ width: '100%', height: '100%', objectFit: 'contain', padding: '20px' }}
                />
                {images.length > 1 && (
                  <>
                    <button onClick={prevSlide} style={sliderBtnStyle('left')}>
                      <ChevronLeft size={20} />
                    </button>
                    <button onClick={nextSlide} style={sliderBtnStyle('right')}>
                      <ChevronRight size={20} />
                    </button>
                    <div style={{ position: 'absolute', bottom: '12px', left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: '6px' }}>
                      {images.map((_, i) => (
                        <div key={i} onClick={() => setSlideIndex(i)} style={{
                          width: i === slideIndex ? '22px' : '8px', height: '8px',
                          borderRadius: '9999px', cursor: 'pointer', transition: 'all 0.3s',
                          background: i === slideIndex ? '#2563eb' : '#cbd5e1'
                        }} />
                      ))}
                    </div>
                  </>
                )}
              </>
            ) : (
              <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
                <Package size={80} style={{ opacity: 0.3, margin: '0 auto 12px', display: 'block' }} />
                <div style={{ fontSize: '13px', color: '#cbd5e1', fontWeight: '500' }}>Pas d'image disponible</div>
                <div style={{ marginTop: '10px', fontSize: '11px', color: '#e2e8f0', background: '#f8fafc', padding: '6px 12px', borderRadius: '8px', display: 'inline-block', fontFamily: 'monospace' }}>{product.prod_code}</div>
              </div>
            )}

            {/* Stock badge overlay */}
            <div style={{
              position: 'absolute', top: '14px', right: '14px',
              background: outOfStock ? '#fee2e2' : product.stock_qty < 10 ? '#fef3c7' : '#dcfce7',
              color: outOfStock ? '#991b1b' : product.stock_qty < 10 ? '#92400e' : '#166534',
              padding: '4px 10px', borderRadius: '9999px', fontSize: '11px', fontWeight: '700'
            }}>
              {outOfStock ? '⚠ Rupture de stock' : `✓ En stock (${product.stock_qty})`}
            </div>
          </div>

          {/* Thumbnail row (if multiple images in future) */}
          {images.length > 1 && (
            <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
              {images.map((src, i) => (
                <div key={i} onClick={() => setSlideIndex(i)} style={{
                  width: '70px', height: '70px', borderRadius: '10px', overflow: 'hidden',
                  border: `2px solid ${i === slideIndex ? '#2563eb' : '#e2e8f0'}`,
                  cursor: 'pointer', background: '#f8fafc', transition: 'border 0.2s'
                }}>
                  <img src={src} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain', padding: '4px' }} onError={() => {}} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ── RIGHT: Product Info ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {/* Category & code */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ background: '#eff6ff', color: '#1d4ed8', padding: '4px 12px', borderRadius: '9999px', fontSize: '12px', fontWeight: '700' }}>
              {product.cat_name || 'Général'}
            </span>
            <span style={{ background: '#f1f5f9', color: '#64748b', padding: '4px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: '600', fontFamily: 'monospace' }}>
              {product.prod_code}
            </span>
          </div>

          {/* Name */}
          <h1 style={{ fontSize: '26px', fontWeight: '800', color: '#0f172a', margin: 0, lineHeight: '1.3' }}>
            {product.prod_name}
          </h1>

          {/* Rating placeholder */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            {[1,2,3,4,5].map(s => (
              <Star key={s} size={14} fill={s <= 4 ? '#f59e0b' : 'none'} stroke={s <= 4 ? '#f59e0b' : '#d1d5db'} />
            ))}
            <span style={{ fontSize: '12px', color: '#64748b', marginLeft: '4px' }}>4.0 / 5</span>
          </div>

          {/* Price */}
          <div style={{
            background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
            border: '1px solid #bfdbfe', borderRadius: '14px', padding: '18px 22px',
            display: 'flex', alignItems: 'center', gap: '14px'
          }}>
            <div>
              <div style={{ fontSize: '11px', color: '#3b82f6', fontWeight: '600', marginBottom: '2px' }}>PRIX</div>
              <div style={{ fontSize: '32px', fontWeight: '900', color: '#1d3557', letterSpacing: '-0.5px' }}>
                {formatDT(product.price)}
              </div>
            </div>
            <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
              <div style={{ fontSize: '11px', color: '#64748b', fontWeight: '600' }}>TVA incluse</div>
              <div style={{ fontSize: '12px', color: '#10b981', fontWeight: '700', marginTop: '2px' }}>
                ✓ Livraison disponible
              </div>
            </div>
          </div>

          {/* Description */}
          {product.description && (
            <div>
              <h3 style={{ fontSize: '13px', fontWeight: '700', color: '#475569', margin: '0 0 6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Description</h3>
              <p style={{ fontSize: '14px', color: '#334155', lineHeight: '1.7', margin: 0 }}>
                {product.description}
              </p>
            </div>
          )}

          {/* Specs */}
          {specs.length > 0 && (
            <div>
              <h3 style={{ fontSize: '13px', fontWeight: '700', color: '#475569', margin: '0 0 10px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Spécifications</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {specs.map((spec, i) => (
                  <div key={i} style={{
                    display: 'flex', alignItems: 'center', gap: '10px',
                    background: '#f8fafc', borderRadius: '8px', padding: '9px 14px',
                    border: '1px solid #f1f5f9'
                  }}>
                    <Layers size={13} style={{ color: '#3b82f6', flexShrink: 0 }} />
                    <span style={{ fontSize: '13px', color: '#334155' }}>{spec}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Add to Cart Controls */}
          <div style={{ marginTop: 'auto', paddingTop: '8px' }}>
            {!user ? (
              <div style={{ background: '#fef3c7', border: '1px solid #fde68a', borderRadius: '12px', padding: '16px', textAlign: 'center' }}>
                <AlertTriangle size={18} style={{ color: '#d97706', margin: '0 auto 6px', display: 'block' }} />
                <p style={{ margin: 0, fontSize: '13px', color: '#92400e', fontWeight: '600' }}>Connectez-vous pour ajouter au panier</p>
              </div>
            ) : user.role === 'admin' ? null : outOfStock ? (
              <div style={{ background: '#fee2e2', border: '1px solid #fecaca', borderRadius: '12px', padding: '16px', textAlign: 'center' }}>
                <p style={{ margin: 0, fontSize: '14px', color: '#991b1b', fontWeight: '700' }}>⚠ Produit indisponible</p>
              </div>
            ) : inCart ? (
              <div>
                <div style={{ fontSize: '12px', color: '#10b981', fontWeight: '700', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <CheckCircle size={14} />
                  Dans votre panier
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                  <button onClick={() => updateCartQty(product.id, -1)} style={qtyBtnStyle}>
                    <Minus size={16} />
                  </button>
                  <span style={{ fontSize: '22px', fontWeight: '800', color: '#1d3557', minWidth: '36px', textAlign: 'center' }}>
                    {inCart.cartQty}
                  </span>
                  <button onClick={() => updateCartQty(product.id, 1)} style={{ ...qtyBtnStyle, background: '#2563eb', color: '#fff', border: 'none' }}>
                    <Plus size={16} />
                  </button>
                  <span style={{ fontSize: '12px', color: '#64748b' }}>× {formatDT(product.price)} = </span>
                  <span style={{ fontSize: '14px', fontWeight: '800', color: '#2563eb' }}>{formatDT(parseFloat(product.price) * inCart.cartQty)}</span>
                </div>
                <button
                  onClick={() => buyNow(product)}
                  style={{
                    width: '100%', padding: '15px 24px',
                    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                    color: '#fff', border: 'none', borderRadius: '14px',
                    fontWeight: '700', fontSize: '15px', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
                    boxShadow: '0 8px 25px rgba(16,185,129,0.3)',
                    transition: 'all 0.3s'
                  }}
                >
                  <CheckCircle size={18} />
                  Acheter maintenant
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', gap: '12px', flexDirection: 'column' }}>
                <button
                  onClick={handleAddToCart}
                  style={{
                    width: '100%', padding: '15px 24px',
                    background: addedFlash
                      ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
                      : 'linear-gradient(135deg, #1d3557 0%, #2563eb 100%)',
                    color: '#fff', border: 'none', borderRadius: '14px',
                    fontWeight: '700', fontSize: '15px', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
                    boxShadow: addedFlash
                      ? '0 8px 25px rgba(16,185,129,0.35)'
                      : '0 8px 25px rgba(37,99,235,0.3)',
                    transition: 'all 0.3s'
                  }}
                >
                  {addedFlash ? <CheckCircle size={18} /> : <ShoppingCart size={18} />}
                  {addedFlash ? 'Ajouté au panier !' : 'Ajouter au panier'}
                </button>
                <button
                  onClick={() => buyNow(product)}
                  style={{
                    width: '100%', padding: '15px 24px',
                    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                    color: '#fff', border: 'none', borderRadius: '14px',
                    fontWeight: '700', fontSize: '15px', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
                    boxShadow: '0 8px 25px rgba(16,185,129,0.3)',
                    transition: 'all 0.3s'
                  }}
                >
                  <CheckCircle size={18} />
                  Acheter maintenant
                </button>
              </div>
            )}

            <button onClick={handleShare} style={{
              width: '100%', marginTop: '10px', padding: '11px',
              background: 'transparent', border: '1px solid #e2e8f0', borderRadius: '12px',
              color: '#64748b', cursor: 'pointer', display: 'flex', alignItems: 'center',
              justifyContent: 'center', gap: '8px', fontSize: '13px', fontWeight: '600', transition: 'all 0.2s'
            }}
              onMouseEnter={e => e.currentTarget.style.borderColor = '#93c5fd'}
              onMouseLeave={e => e.currentTarget.style.borderColor = '#e2e8f0'}
            >
              <Share2 size={14} />
              {copied ? 'Lien copié !' : 'Partager ce produit'}
            </button>
          </div>
        </div>
      </div>

      {/* ── Related Products ── */}
      {product.related && product.related.length > 0 && (
        <div style={{ marginTop: '64px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: '800', color: '#0f172a', marginBottom: '20px' }}>
            Produits similaires
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '16px' }}>
            {product.related.map(rel => {
              const relOutOfStock = (rel.stock_qty || 0) <= 0;
              return (
                <div key={rel.id}
                  onClick={() => onViewProduct(rel.id)}
                  style={{
                    background: '#fff', borderRadius: '14px', border: '1px solid #e2e8f0',
                    padding: '16px', cursor: 'pointer', transition: 'all 0.2s',
                    boxShadow: '0 2px 8px rgba(15,23,42,0.04)'
                  }}
                  onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 8px 24px rgba(15,23,42,0.1)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                  onMouseLeave={e => { e.currentTarget.style.boxShadow = '0 2px 8px rgba(15,23,42,0.04)'; e.currentTarget.style.transform = 'translateY(0)'; }}
                >
                  {rel.img_src && (
                    <div style={{ height: '100px', marginBottom: '10px', background: '#f8fafc', borderRadius: '8px', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <img src={rel.img_src} alt={rel.prod_name} style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain' }} onError={e => e.target.style.display = 'none'} />
                    </div>
                  )}
                  <div style={{ fontWeight: '700', fontSize: '13px', color: '#1e293b', marginBottom: '4px', lineHeight: '1.4' }}>{rel.prod_name}</div>
                  <div style={{ fontWeight: '800', color: '#2563eb', fontSize: '14px' }}>{formatDT(rel.price)}</div>
                  {relOutOfStock && <div style={{ fontSize: '11px', color: '#ef4444', marginTop: '4px', fontWeight: '600' }}>Rupture de stock</div>}
                </div>
              );
            })}
          </div>
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .product-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}

const backBtnStyle = {
  display: 'inline-flex', alignItems: 'center', gap: '8px',
  background: 'transparent', border: '1px solid #e2e8f0', color: '#475569',
  padding: '9px 18px', borderRadius: '10px', cursor: 'pointer',
  fontSize: '13px', fontWeight: '600', transition: 'all 0.2s'
};

const sliderBtnStyle = (side) => ({
  position: 'absolute', top: '50%', transform: 'translateY(-50%)',
  [side]: '12px',
  background: 'rgba(255,255,255,0.9)', border: '1px solid #e2e8f0',
  borderRadius: '50%', width: '38px', height: '38px',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  color: '#1e293b', zIndex: 2
});

const qtyBtnStyle = {
  width: '44px', height: '44px', borderRadius: '10px',
  border: '1px solid #e2e8f0', background: '#fff', color: '#475569',
  cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
  fontSize: '18px', transition: 'all 0.15s'
};
