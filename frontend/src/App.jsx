import React, { useState, useEffect } from 'react';
import axios from 'axios';
import AuthForm from './components/AuthForm';
import AdminDashboard from './components/AdminDashboard';
import ProductDetail from './components/ProductDetail';
import CheckoutPage from './components/CheckoutPage';
import AiChat from './components/AiChat';
import { ShoppingCart, X, Trash2, Plus, Minus, Package, ShoppingBag, Search, Filter } from 'lucide-react';

export default function App() {
  const [view, setView] = useState('home');
  const [user, setUser] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cartOpen, setCartOpen] = useState(false);

  // Cart: load from localStorage on init
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem('sgts_cart');
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });

  const [addedAnimation, setAddedAnimation] = useState(null);
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState(null);
  const [orderSuccess, setOrderSuccess] = useState(null);

  // Fetch live products from backend
  const fetchStoreData = async () => {
    try {
      setLoading(true);
      const res = await axios.get('http://localhost:5000/api/items');
      setProducts(res.data);

      const uniqueCats = [];
      const map = new Map();
      for (const p of res.data) {
        if (p.category_id && !map.has(p.category_id)) {
          map.set(p.category_id, true);
          uniqueCats.push({ id: p.category_id, cat_code: p.cat_code, cat_name: p.cat_name });
        }
      }
      setCategories(uniqueCats);
    } catch (err) {
      console.error('Erreur chargement données:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStoreData();
  }, []);

  // Persist cart to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem('sgts_cart', JSON.stringify(cart));
    } catch { /* ignore storage errors */ }
  }, [cart]);

  // Refresh products when coming back from dashboard
  useEffect(() => {
    if (view === 'home') fetchStoreData();
  }, [view]);

  const handleLoginSuccess = (userData) => {
    setUser(userData);
    if (userData.role === 'admin') {
      setView('dashboard');
    } else {
      setView('home');
    }
  };

  // ── CART LOGIC ──
  const addToCart = (product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item =>
          item.id === product.id
            ? { ...item, cartQty: Math.min(item.cartQty + 1, item.stock_qty) }
            : item
        );
      }
      return [...prev, { ...product, cartQty: 1 }];
    });
    setAddedAnimation(product.id);
    setTimeout(() => setAddedAnimation(null), 800);
  };

  const removeFromCart = (productId) => {
    setCart(prev => prev.filter(item => item.id !== productId));
  };

  const updateCartQty = (productId, delta) => {
    setCart(prev => prev
      .map(item => item.id === productId
        ? { ...item, cartQty: Math.max(1, Math.min(item.cartQty + delta, item.stock_qty)) }
        : item
      )
    );
  };

  const clearCart = () => setCart([]);

  const cartTotal = cart.reduce((sum, item) => sum + parseFloat(item.price) * item.cartQty, 0);
  const cartCount = cart.reduce((sum, item) => sum + item.cartQty, 0);

  const formatDT = (val) =>
    parseFloat(val).toLocaleString('fr-TN', { minimumFractionDigits: 3, maximumFractionDigits: 3 }) + ' DT';

  // ── VIEW: Product Detail ──
  const openProduct = (id) => {
    setSelectedProductId(id);
    setView('product');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // ── VIEW: Checkout ── (no login required — guest checkout supported)
  const goToCheckout = () => {
    setCartOpen(false);
    setView('checkout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const buyNow = (product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) return prev;
      return [...prev, { ...product, cartQty: 1 }];
    });
    setCartOpen(false);
    setView('checkout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOrderSuccess = (ref) => {
    setOrderSuccess(ref);
    // After success, button on checkout takes back to home
  };

  // ── Filtered products ──
  const filteredProducts = products.filter(p => {
    const matchSearch = !searchQuery ||
      p.prod_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.prod_code?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.cat_name?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchCat = !activeCategory || p.category_id === activeCategory;
    return matchSearch && matchCat;
  });

  return (
    <div style={{ fontFamily: "'Plus Jakarta Sans', 'Segoe UI', sans-serif", background: '#f8fafc', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>

      {/* NAVIGATION BAR */}
      <nav style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '0 40px', height: '64px',
        background: 'linear-gradient(135deg, #1d3557 0%, #1e4a7a 100%)',
        color: '#fff', boxShadow: '0 2px 12px rgba(29,53,87,0.3)', position: 'sticky', top: 0, zIndex: 200
      }}>
        {/* Logo */}
        <div style={{ fontWeight: '800', fontSize: '20px', cursor: 'pointer', letterSpacing: '0.5px' }} onClick={() => { setView('home'); setActiveCategory(null); setSearchQuery(''); }}>
          <span style={{ color: '#38bdf8' }}>GS</span>
          <span style={{ color: '#fff', marginLeft: '6px', fontSize: '14px', fontWeight: '500', opacity: 0.8 }}>Général Store</span>
        </div>

        {/* Categories nav */}
        <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
          <span
            style={{ cursor: 'pointer', fontWeight: '500', fontSize: '14px', opacity: 0.9 }}
            onClick={() => { setView('home'); setActiveCategory(null); setSearchQuery(''); }}
          >Accueil</span>
          {categories.slice(0, 4).map(cat => (
            <span key={cat.id}
              style={{
                cursor: 'pointer', fontSize: '13px', transition: 'color 0.2s',
                color: activeCategory === cat.id ? '#38bdf8' : '#94a3b8',
                fontWeight: activeCategory === cat.id ? '700' : '400'
              }}
              onClick={() => { setView('home'); setActiveCategory(cat.id); }}
              onMouseEnter={e => { if (activeCategory !== cat.id) e.target.style.color = '#e2e8f0'; }}
              onMouseLeave={e => { if (activeCategory !== cat.id) e.target.style.color = '#94a3b8'; }}
            >
              {cat.cat_name}
            </span>
          ))}
        </div>

        {/* Auth + Cart — Cart always visible for all visitors */}
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          {(!user || user.role !== 'admin') && (
            <button onClick={() => setCartOpen(true)} style={{
              position: 'relative', background: 'rgba(255,255,255,0.1)',
              border: '1px solid rgba(255,255,255,0.2)', color: '#fff',
              padding: '8px 12px', borderRadius: '10px', cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: '6px', fontSize: '14px',
              transition: 'all 0.2s'
            }}>
              <ShoppingCart size={18} />
              {cartCount > 0 && (
                <span style={{
                  position: 'absolute', top: '-6px', right: '-6px',
                  background: '#ef4444', color: '#fff', borderRadius: '9999px',
                  width: '18px', height: '18px', display: 'flex', alignItems: 'center',
                  justifyContent: 'center', fontSize: '10px', fontWeight: '800'
                }}>{cartCount}</span>
              )}
              Panier
            </button>
          )}

          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ fontSize: '13px', opacity: 0.85 }}>
                Bonjour, <strong>{user.username}</strong>
              </span>
              {user.role === 'admin' && (
                <button onClick={() => setView('dashboard')} style={{
                  background: '#0072ff', color: '#fff', border: 'none',
                  padding: '7px 14px', borderRadius: '8px', cursor: 'pointer',
                  fontSize: '13px', fontWeight: '600'
                }}>Dashboard</button>
              )}
              <button onClick={() => { setUser(null); setCart([]); setView('home'); }} style={{
                background: 'rgba(239,68,68,0.15)', color: '#fca5a5',
                border: '1px solid rgba(239,68,68,0.3)', padding: '7px 14px',
                borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: '600'
              }}>Déconnexion</button>
            </div>
          ) : (
            <>
              <button onClick={() => setView('login')} style={{
                background: 'transparent', color: '#fff',
                border: '1px solid rgba(255,255,255,0.35)', padding: '7px 18px',
                borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: '500'
              }}>Connexion</button>
              <button onClick={() => setView('signup')} style={{
                background: '#0072ff', color: '#fff', border: 'none',
                padding: '7px 18px', borderRadius: '8px', cursor: 'pointer',
                fontSize: '13px', fontWeight: '700'
              }}>Inscription</button>
            </>
          )}
        </div>
      </nav>

      {/* BODY CONTENT */}
      <div style={{ flex: 1 }}>
        {view === 'login' && <AuthForm isSignUpInit={false} onLoginSuccess={handleLoginSuccess} />}
        {view === 'signup' && <AuthForm isSignUpInit={true} onLoginSuccess={handleLoginSuccess} />}
        {view === 'dashboard' && <AdminDashboard user={user} onBack={() => setView('home')} />}

        {view === 'product' && (
          <ProductDetail
            productId={selectedProductId}
            onBack={() => setView('home')}
            onAddToCart={addToCart}
            buyNow={buyNow}
            cart={cart}
            updateCartQty={updateCartQty}
            user={user}
            onViewProduct={openProduct}
            formatDT={formatDT}
          />
        )}

        {view === 'checkout' && (
          <CheckoutPage
            cart={cart}
            cartTotal={cartTotal}
            user={user}
            formatDT={formatDT}
            onSuccess={handleOrderSuccess}
            onBack={() => { setView('home'); }}
            clearCart={clearCart}
          />
        )}

        {view === 'home' && (
          <>
            {/* Hero */}
            <header style={{
              background: 'linear-gradient(135deg, #1d3557 0%, #2563eb 60%, #0ea5e9 100%)',
              color: '#fff', padding: '70px 40px', textAlign: 'center',
              position: 'relative', overflow: 'hidden'
            }}>
              {/* Background decorations */}
              <div style={{ position: 'absolute', top: '-40px', left: '-40px', width: '200px', height: '200px', borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }} />
              <div style={{ position: 'absolute', bottom: '-60px', right: '-20px', width: '280px', height: '280px', borderRadius: '50%', background: 'rgba(255,255,255,0.04)' }} />

              <h1 style={{ fontSize: '38px', marginBottom: '12px', fontWeight: '800', letterSpacing: '-0.5px', position: 'relative' }}>
                Catalogue de Produits
              </h1>
              <p style={{ fontSize: '17px', color: '#bfdbfe', maxWidth: '500px', margin: '0 auto', position: 'relative' }}>
                Données gérées en temps réel via l'intelligence artificielle.
              </p>
              {!user && (
                <div style={{ marginTop: '28px', display: 'flex', gap: '12px', justifyContent: 'center', position: 'relative' }}>
                  <button onClick={() => setCartOpen(true)} style={{
                    background: 'rgba(255,255,255,0.15)', color: '#fff',
                    border: '1px solid rgba(255,255,255,0.4)', padding: '10px 24px',
                    borderRadius: '10px', cursor: 'pointer', fontSize: '14px', fontWeight: '600',
                    display: 'flex', alignItems: 'center', gap: '8px'
                  }}>
                    <ShoppingCart size={16} /> Commander maintenant
                  </button>
                </div>
              )}

              {/* Search bar in hero */}
              <div style={{ maxWidth: '500px', margin: '24px auto 0', position: 'relative' }}>
                <Search size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8', zIndex: 1 }} />
                <input
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Rechercher un produit, code, catégorie..."
                  style={{
                    width: '100%', padding: '12px 14px 12px 40px',
                    borderRadius: '12px', border: 'none', fontSize: '14px',
                    outline: 'none', boxSizing: 'border-box',
                    background: 'rgba(255,255,255,0.95)', color: '#1e293b',
                    boxShadow: '0 8px 32px rgba(0,0,0,0.15)'
                  }}
                />
              </div>
            </header>

            <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '40px 24px' }}>

              {/* CATEGORIES filter pills */}
              {categories.length > 0 && (
                <div style={{ marginBottom: '40px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
                    <Filter size={15} style={{ color: '#64748b' }} />
                    <h2 style={{ color: '#1e293b', fontSize: '15px', fontWeight: '700', margin: 0 }}>Filtrer par catégorie</h2>
                  </div>
                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    <div
                      onClick={() => setActiveCategory(null)}
                      style={{
                        padding: '8px 18px', borderRadius: '9999px', cursor: 'pointer',
                        fontWeight: '600', fontSize: '13px', transition: 'all 0.2s',
                        background: !activeCategory ? '#1d3557' : '#f1f5f9',
                        color: !activeCategory ? '#fff' : '#475569',
                        border: !activeCategory ? '1px solid transparent' : '1px solid #e2e8f0'
                      }}
                    >
                      Tous ({products.length})
                    </div>
                    {categories.map((cat, i) => {
                      const colors = ['#eff6ff', '#f0fdf4', '#fdf4ff', '#fff7ed', '#f0f9ff'];
                      const borders = ['#93c5fd', '#86efac', '#d8b4fe', '#fdba74', '#7dd3fc'];
                      const texts = ['#1d4ed8', '#166534', '#6b21a8', '#9a3412', '#0369a1'];
                      const isActive = activeCategory === cat.id;
                      const count = products.filter(p => p.category_id === cat.id).length;
                      return (
                        <div key={cat.id}
                          onClick={() => setActiveCategory(isActive ? null : cat.id)}
                          style={{
                            background: isActive ? texts[i % texts.length] : colors[i % colors.length],
                            border: `1px solid ${borders[i % borders.length]}`,
                            color: isActive ? '#fff' : texts[i % texts.length],
                            padding: '8px 18px', borderRadius: '9999px',
                            fontWeight: '600', fontSize: '13px', cursor: 'pointer',
                            transition: 'all 0.2s'
                          }}
                        >
                          {cat.cat_name} ({count})
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* PRODUCTS GRID */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h2 style={{ color: '#1e293b', fontSize: '20px', fontWeight: '700', margin: 0 }}>
                  Articles disponibles <span style={{ fontSize: '14px', color: '#64748b', fontWeight: '400' }}>({filteredProducts.length} produit{filteredProducts.length !== 1 ? 's' : ''})</span>
                </h2>
              </div>

              {loading ? (
                <div style={{ textAlign: 'center', padding: '80px 0', color: '#64748b' }}>
                  <div style={{ width: '44px', height: '44px', border: '3px solid #e2e8f0', borderTopColor: '#2563eb', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 16px' }} />
                  <div style={{ fontSize: '14px' }}>Chargement du catalogue...</div>
                </div>
              ) : filteredProducts.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '80px 0', color: '#94a3b8' }}>
                  <Package size={52} style={{ margin: '0 auto 16px', opacity: 0.4, display: 'block' }} />
                  <p style={{ fontSize: '16px', fontWeight: '600', color: '#475569' }}>
                    {searchQuery ? `Aucun résultat pour "${searchQuery}"` : 'Catalogue vide'}
                  </p>
                  {searchQuery && <button onClick={() => setSearchQuery('')} style={{ ...backBtnStyle, marginTop: '12px' }}>Effacer la recherche</button>}
                  {!searchQuery && <p style={{ fontSize: '13px' }}>Connectez-vous en tant qu'admin pour importer un catalogue PDF.</p>}
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))', gap: '22px' }}>
                  {filteredProducts.map(prod => {
                    const inCart = cart.find(c => c.id === prod.id);
                    const isAnimating = addedAnimation === prod.id;
                    const outOfStock = (prod.stock_qty || 0) <= 0;
                    const hasImage = prod.img_src && prod.img_src.trim();

                    return (
                      <div key={prod.id} style={{
                        background: '#fff', borderRadius: '16px',
                        border: '1px solid #e2e8f0',
                        boxShadow: '0 4px 16px rgba(15,23,42,0.04)',
                        overflow: 'hidden', display: 'flex', flexDirection: 'column',
                        transition: 'box-shadow 0.2s, transform 0.2s', cursor: 'pointer'
                      }}
                        onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 10px 30px rgba(15,23,42,0.1)'; e.currentTarget.style.transform = 'translateY(-3px)'; }}
                        onMouseLeave={e => { e.currentTarget.style.boxShadow = '0 4px 16px rgba(15,23,42,0.04)'; e.currentTarget.style.transform = 'translateY(0)'; }}
                      >
                        {/* Product Image */}
                        <div
                          onClick={() => openProduct(prod.id)}
                          style={{
                            height: '180px', background: hasImage ? '#f8fafc' : 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            overflow: 'hidden', position: 'relative', borderBottom: '1px solid #f1f5f9'
                          }}
                        >
                          {hasImage ? (
                            <img
                              src={prod.img_src}
                              alt={prod.prod_name}
                              onError={e => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
                              style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain', padding: '12px', transition: 'transform 0.3s' }}
                              onMouseEnter={e => e.target.style.transform = 'scale(1.05)'}
                              onMouseLeave={e => e.target.style.transform = 'scale(1)'}
                            />
                          ) : null}
                          {/* Fallback always present, hidden if image loads */}
                          <div style={{ display: hasImage ? 'none' : 'flex', flexDirection: 'column', alignItems: 'center', color: '#cbd5e1' }}>
                            <Package size={44} style={{ opacity: 0.4 }} />
                            <span style={{ fontSize: '10px', marginTop: '6px', fontFamily: 'monospace', opacity: 0.6 }}>{prod.prod_code}</span>
                          </div>

                          {/* Out of stock overlay */}
                          {outOfStock && (
                            <div style={{
                              position: 'absolute', inset: 0, background: 'rgba(255,255,255,0.75)',
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                              backdropFilter: 'blur(2px)'
                            }}>
                              <span style={{ background: '#fee2e2', color: '#991b1b', padding: '6px 14px', borderRadius: '9999px', fontSize: '11px', fontWeight: '800' }}>
                                Rupture de stock
              </span>
                            </div>
                          )}
                        </div>

                        {/* Product top bar */}
                        <div style={{ padding: '14px 16px 0 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: '11px', background: '#f1f5f9', padding: '3px 8px', borderRadius: '6px', color: '#64748b', fontWeight: '700', fontFamily: 'monospace' }}>
                            {prod.prod_code}
                          </span>
                          <span style={{
                            fontSize: '11px', padding: '3px 8px', borderRadius: '6px', fontWeight: '600',
                            background: outOfStock ? '#fee2e2' : prod.stock_qty < 10 ? '#fef3c7' : '#dcfce7',
                            color: outOfStock ? '#991b1b' : prod.stock_qty < 10 ? '#92400e' : '#166534'
                          }}>
                            {outOfStock ? 'Rupture' : `Stock: ${prod.stock_qty}`}
                          </span>
                        </div>

                        <div onClick={() => openProduct(prod.id)} style={{ padding: '10px 16px 16px 16px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                          <h3 style={{ fontSize: '14px', color: '#1e293b', margin: '0 0 4px 0', fontWeight: '700', lineHeight: '1.4', minHeight: '40px' }}>
                            {prod.prod_name}
                          </h3>
                          <p style={{ fontSize: '12px', color: '#94a3b8', margin: '0 0 4px 0' }}>
                            {prod.cat_name}
                          </p>
                          {prod.spec_1 && (
                            <p style={{ fontSize: '12px', color: '#64748b', margin: '0 0 10px 0', lineHeight: '1.4' }}>
                              {[prod.spec_1, prod.spec_2].filter(Boolean).join(' • ')}
                            </p>
                          )}

                          <div style={{ marginTop: 'auto', paddingTop: '12px', borderTop: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontWeight: '800', color: '#1d3557', fontSize: '16px' }}>
                              {formatDT(prod.price)}
                            </span>

                            {/* Add to cart — available to ALL visitors, no login required */}
                            {user?.role !== 'admin' && (
                              outOfStock ? (
                                <span style={{ fontSize: '12px', color: '#ef4444', fontWeight: '600' }}>Indisponible</span>
                              ) : inCart ? (
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }} onClick={e => e.stopPropagation()}>
                                  <button onClick={() => updateCartQty(prod.id, -1)} style={smallBtnStyle}>
                                    <Minus size={11} />
                                  </button>
                                  <span style={{ fontSize: '13px', fontWeight: '700', minWidth: '18px', textAlign: 'center' }}>{inCart.cartQty}</span>
                                  <button onClick={() => updateCartQty(prod.id, 1)} style={{ ...smallBtnStyle, background: '#2563eb', color: '#fff', border: 'none' }}>
                                    <Plus size={11} />
                                  </button>
                                </div>
                              ) : (
                                <button
                                  onClick={e => { e.stopPropagation(); addToCart(prod); }}
                                  style={{
                                    background: isAnimating ? '#10b981' : '#2563eb',
                                    color: '#fff', border: 'none',
                                    padding: '7px 12px', borderRadius: '8px',
                                    cursor: 'pointer', fontSize: '12px', fontWeight: '700',
                                    display: 'flex', alignItems: 'center', gap: '5px',
                                    transition: 'background 0.3s'
                                  }}
                                >
                                  <ShoppingCart size={13} />
                                  {isAnimating ? 'Ajouté !' : 'Ajouter'}
                                </button>
                              )
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* FOOTER */}
      <footer style={{
        background: '#1d3557', color: '#94a3b8', padding: '28px 40px',
        textAlign: 'center', borderTop: '3px solid #0072ff'
      }}>
        <p style={{ fontSize: '13px', margin: 0 }}>© 2026 SGTS — Système de Gestion de Stock. Interface synchronisée en temps réel.</p>
      </footer>

      {/* CART SLIDE-IN PANEL */}
      {cartOpen && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 1000,
          background: 'rgba(15,23,42,0.5)', backdropFilter: 'blur(4px)',
        }} onClick={() => setCartOpen(false)}>
          <div
            style={{
              position: 'absolute', right: 0, top: 0, bottom: 0,
              width: '440px', background: '#fff',
              boxShadow: '-10px 0 40px rgba(0,0,0,0.15)',
              display: 'flex', flexDirection: 'column',
              animation: 'slideInRight 0.25s ease-out'
            }}
            onClick={e => e.stopPropagation()}
          >
            {/* Cart Header */}
            <div style={{
              padding: '20px 24px', borderBottom: '1px solid #e2e8f0',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              background: 'linear-gradient(135deg, #1d3557 0%, #1e4a7a 100%)', color: '#fff'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <ShoppingBag size={20} />
                <span style={{ fontWeight: '700', fontSize: '16px' }}>Mon Panier</span>
                {cartCount > 0 && (
                  <span style={{
                    background: '#0072ff', color: '#fff', borderRadius: '9999px',
                    padding: '2px 8px', fontSize: '12px', fontWeight: '700'
                  }}>{cartCount} article{cartCount > 1 ? 's' : ''}</span>
                )}
              </div>
              <button onClick={() => setCartOpen(false)} style={{
                background: 'rgba(255,255,255,0.15)', border: 'none',
                color: '#fff', cursor: 'pointer', borderRadius: '8px', padding: '6px'
              }}>
                <X size={18} />
              </button>
            </div>

            {/* Cart Items */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '16px' }}>
              {cart.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '60px 20px', color: '#94a3b8' }}>
                  <ShoppingCart size={48} style={{ margin: '0 auto 16px', opacity: 0.3, display: 'block' }} />
                  <p style={{ fontWeight: '600', color: '#475569', margin: '0 0 6px' }}>Panier vide</p>
                  <p style={{ fontSize: '13px', margin: 0 }}>Ajoutez des articles depuis le catalogue.</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {cart.map(item => (
                    <div key={item.id} style={{
                      background: '#f8fafc', border: '1px solid #e2e8f0',
                      borderRadius: '12px', padding: '12px',
                      display: 'flex', alignItems: 'center', gap: '10px'
                    }}>
                      {/* Item image thumbnail */}
                      {item.img_src && (
                        <div style={{ width: '48px', height: '48px', borderRadius: '8px', overflow: 'hidden', background: '#fff', border: '1px solid #f1f5f9', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <img src={item.img_src} alt="" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} onError={e => e.target.style.display = 'none'} />
                        </div>
                      )}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: '700', fontSize: '13px', color: '#1e293b', marginBottom: '2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {item.prod_name}
                        </div>
                        <div style={{ fontSize: '11px', color: '#94a3b8' }}>{item.prod_code}</div>
                        <div style={{ fontWeight: '800', color: '#2563eb', fontSize: '13px', marginTop: '4px' }}>
                          {formatDT(item.price)} × {item.cartQty} = <span style={{ color: '#1d3557' }}>{formatDT(parseFloat(item.price) * item.cartQty)}</span>
                        </div>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <button onClick={() => updateCartQty(item.id, -1)} style={smallBtnStyle}>
                            <Minus size={11} />
                          </button>
                          <span style={{ fontSize: '13px', fontWeight: '700', minWidth: '20px', textAlign: 'center' }}>
                            {item.cartQty}
                          </span>
                          <button onClick={() => updateCartQty(item.id, 1)} style={{ ...smallBtnStyle, background: '#2563eb', color: '#fff', border: 'none' }}>
                            <Plus size={11} />
                          </button>
                        </div>
                        <button onClick={() => removeFromCart(item.id)} style={{
                          background: '#fee2e2', border: 'none', cursor: 'pointer',
                          color: '#ef4444', padding: '4px 8px', borderRadius: '6px',
                          fontSize: '10px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '3px'
                        }}>
                          <Trash2 size={11} /> Retirer
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Cart Footer */}
            {cart.length > 0 && (
              <div style={{ padding: '20px 24px', borderTop: '1px solid #e2e8f0', background: '#f8fafc' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <span style={{ fontWeight: '600', color: '#475569', fontSize: '14px' }}>Total</span>
                  <span style={{ fontWeight: '800', color: '#1d3557', fontSize: '20px' }}>
                    {formatDT(cartTotal)}
                  </span>
                </div>
                <button
                  onClick={goToCheckout}
                  style={{
                    width: '100%', padding: '14px',
                    background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)',
                    color: '#fff', border: 'none', borderRadius: '12px',
                    fontWeight: '700', fontSize: '15px', cursor: 'pointer',
                    boxShadow: '0 6px 20px rgba(30,60,114,0.3)',
                    marginBottom: '10px', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', gap: '8px'
                  }}>
                  <ShoppingBag size={16} />
                  Passer la commande
                </button>
                <button onClick={clearCart} style={{
                  width: '100%', padding: '10px',
                  background: 'transparent', color: '#ef4444',
                  border: '1px solid #fecaca', borderRadius: '10px',
                  fontWeight: '600', fontSize: '13px', cursor: 'pointer'
                }}>
                  Vider le panier
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* AI CHAT — Always visible */}
      <AiChat />

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        @keyframes slideInRight {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

// Reusable small button style
const smallBtnStyle = {
  width: '26px', height: '26px', borderRadius: '6px',
  border: '1px solid #e2e8f0', background: '#fff', color: '#475569',
  cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
  padding: 0, transition: 'all 0.15s'
};

const backBtnStyle = {
  display: 'inline-flex', alignItems: 'center', gap: '8px',
  background: 'transparent', border: '1px solid #e2e8f0', color: '#475569',
  padding: '8px 16px', borderRadius: '10px', cursor: 'pointer',
  fontSize: '13px', fontWeight: '600'
};