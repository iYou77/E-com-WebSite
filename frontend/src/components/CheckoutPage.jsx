import React, { useState } from 'react';
import axios from 'axios';

import {
  ShoppingBag, CreditCard, Truck, Phone, MapPin, User,
  CheckCircle, ArrowLeft, AlertCircle, Loader, ChevronRight,
  Shield, Clock, Package
} from 'lucide-react';

export default function CheckoutPage({ cart, cartTotal, user, formatDT, onSuccess, onBack, clearCart }) {
  const [step, setStep] = useState(1); // 1=info, 2=payment, 3=confirm
  const [form, setForm] = useState({
    customer_name: user?.username || '',
    customer_phone: '',
    customer_address: '',
  });
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [flouciPhone, setFlouciPhone] = useState('');
  const [cardDetails, setCardDetails] = useState({ number: '', expiry: '', cvv: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [orderRef, setOrderRef] = useState('');

  const handleInput = (field, val) => setForm(f => ({ ...f, [field]: val }));

  const validateStep1 = () => {
    if (!form.customer_name.trim()) return setError('Veuillez entrer votre nom.'), false;
    if (!form.customer_phone.trim() || form.customer_phone.length < 8) return setError('Numéro de téléphone invalide (min 8 chiffres).'), false;
    if (!form.customer_address.trim() || form.customer_address.length < 10) return setError('Adresse trop courte (min 10 caractères).'), false;
    setError('');
    return true;
  };

  const validateStep2 = () => {
    if (paymentMethod === 'flouci' && (!flouciPhone.trim() || flouciPhone.length < 8)) {
      return setError('Entrez votre numéro Flouci (min 8 chiffres).'), false;
    }
    if (paymentMethod === 'card') {
      if (cardDetails.number.replace(/\s/g, '').length < 16) return setError('Numéro de carte invalide (16 chiffres requis).'), false;
      if (cardDetails.expiry.length < 5) return setError('Date d\'expiration invalide (MM/AA).'), false;
      if (cardDetails.cvv.length < 3) return setError('CVV invalide (3 chiffres).'), false;
    }
    setError('');
    return true;
  };

  const placeOrder = async () => {
    setLoading(true);
    setError('');

    // Simulate payment processing delay for digital payments
    if (paymentMethod !== 'cod') {
      await new Promise(r => setTimeout(r, 2000));
    }

    try {
      const res = await axios.post('http://localhost:5000/api/orders', {
        ...form,
        payment_method: paymentMethod,
        items: cart.map(i => ({ id: i.id, cartQty: i.cartQty, prod_name: i.prod_name, price: i.price }))
      });
      setOrderRef(res.data.order_ref);
      clearCart();
      setStep(4);
      onSuccess(res.data.order_ref);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la commande. Réessayez.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '960px', margin: '0 auto', padding: '32px 24px 80px' }}>
      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <button onClick={onBack} style={backBtnStyle}>
          <ArrowLeft size={15} /> Retour au panier
        </button>
        <h1 style={{ fontSize: '26px', fontWeight: '800', color: '#0f172a', margin: '16px 0 6px' }}>
          Finaliser la commande
        </h1>
        {/* Step indicators */}
        <div style={stepContainerStyle}>
          {[
            { n: 1, label: 'Coordonnées' },
            { n: 2, label: 'Paiement' },
            { n: 3, label: 'Confirmation' }
          ].map((s, i) => {
            const isActive = step >= s.n;
            return (
              <React.Fragment key={s.n}>
                <div style={stepItemStyle}>
                  <div style={{
                    ...stepCircleStyle,
                    background: isActive ? 'linear-gradient(135deg, #1d3557, #2563eb)' : '#f1f5f9',
                    color: isActive ? '#fff' : '#94a3b8',
                  }}>
                    {step > s.n ? <CheckCircle size={16} /> : s.n}
                  </div>
                  <span style={{ ...stepLabelStyle, color: isActive ? '#2563eb' : '#94a3b8' }}>{s.label}</span>
                </div>
                {i < 2 && (
                  <div style={{ 
                    ...stepLineStyle, 
                    background: step > s.n ? '#2563eb' : '#e2e8f0' 
                  }} />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: '28px' }}>
        {/* ── MAIN FORM ── */}
        <div>
          {/* STEP 1: Customer Info */}
          {step === 1 && (
            <div style={cardStyle}>
              <h2 style={sectionTitleStyle}><User size={17} /> Vos coordonnées</h2>

              <label style={labelStyle}>Nom complet *</label>
              <input
                value={form.customer_name}
                onChange={e => handleInput('customer_name', e.target.value)}
                placeholder="Ex: Mohamed Ben Ali"
                style={inputStyle}
              />

              <label style={labelStyle}><Phone size={13} style={{ verticalAlign: 'middle', marginRight: '4px' }} />Numéro de téléphone *</label>
              <input
                value={form.customer_phone}
                onChange={e => handleInput('customer_phone', e.target.value.replace(/\D/g, ''))}
                placeholder="Ex: 55 123 456"
                maxLength={15}
                style={inputStyle}
                type="tel"
              />

              <label style={labelStyle}><MapPin size={13} style={{ verticalAlign: 'middle', marginRight: '4px' }} />Adresse de livraison complète *</label>
              <textarea
                value={form.customer_address}
                onChange={e => handleInput('customer_address', e.target.value)}
                placeholder="Ex: 12 Rue de la République, Cité El Khadra, Tunis 1003"
                rows={3}
                style={{ ...inputStyle, resize: 'vertical', minHeight: '80px', lineHeight: '1.5' }}
              />

              {error && <ErrorBox msg={error} />}
              <button onClick={() => { if (validateStep1()) setStep(2); }} style={primaryBtnStyle}>
                Continuer vers le paiement <ChevronRight size={16} />
              </button>
            </div>
          )}

          {/* STEP 2: Payment */}
          {step === 2 && (
            <div style={cardStyle}>
              <h2 style={sectionTitleStyle}><CreditCard size={17} /> Choisir le mode de paiement</h2>

              {/* COD Option */}
              <div
                onClick={() => setPaymentMethod('cod')}
                style={{
                  ...paymentOptionStyle,
                  border: `2px solid ${paymentMethod === 'cod' ? '#2563eb' : '#e2e8f0'}`,
                  background: paymentMethod === 'cod' ? '#eff6ff' : '#fff'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: paymentMethod === 'cod' ? '#dbeafe' : '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Truck size={22} style={{ color: paymentMethod === 'cod' ? '#2563eb' : '#94a3b8' }} />
                  </div>
                  <div>
                    <div style={{ fontWeight: '800', color: '#0f172a', fontSize: '15px' }}>Paiement à la livraison</div>
                    <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>Payez en cash quand vous recevez votre colis</div>
                  </div>
                  <div style={{ marginLeft: 'auto' }}>
                    <div style={{
                      width: '20px', height: '20px', borderRadius: '50%',
                      border: `2px solid ${paymentMethod === 'cod' ? '#2563eb' : '#cbd5e1'}`,
                      background: paymentMethod === 'cod' ? '#2563eb' : 'transparent',
                      display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}>
                      {paymentMethod === 'cod' && <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#fff' }} />}
                    </div>
                  </div>
                </div>
                <div style={{ marginTop: '12px', display: 'flex', gap: '8px' }}>
                  <span style={badgeStyle('#dcfce7', '#166534')}>✓ Disponible partout en Tunisie</span>
                  <span style={badgeStyle('#dcfce7', '#166534')}>✓ 100% sécurisé</span>
                </div>
              </div>

              {/* Flouci Option */}
              <div
                onClick={() => setPaymentMethod('flouci')}
                style={{
                  ...paymentOptionStyle,
                  border: `2px solid ${paymentMethod === 'flouci' ? '#7c3aed' : '#e2e8f0'}`,
                  background: paymentMethod === 'flouci' ? '#faf5ff' : '#fff'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div style={{
                    width: '48px', height: '48px', borderRadius: '12px',
                    background: paymentMethod === 'flouci' ? 'linear-gradient(135deg,#7c3aed,#5b21b6)' : '#f8fafc',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '22px'
                  }}>
                    {paymentMethod === 'flouci' ? '💳' : <Phone size={22} style={{ color: '#94a3b8' }} />}
                  </div>
                  <div>
                    <div style={{ fontWeight: '800', color: '#0f172a', fontSize: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      Flouci <span style={{ background: 'linear-gradient(90deg,#7c3aed,#5b21b6)', color: '#fff', fontSize: '10px', padding: '2px 6px', borderRadius: '4px', fontWeight: '700' }}>TN</span>
                    </div>
                    <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>Paiement mobile — Portefeuille électronique Tunisien</div>
                  </div>
                  <div style={{ marginLeft: 'auto' }}>
                    <div style={{
                      width: '20px', height: '20px', borderRadius: '50%',
                      border: `2px solid ${paymentMethod === 'flouci' ? '#7c3aed' : '#cbd5e1'}`,
                      background: paymentMethod === 'flouci' ? '#7c3aed' : 'transparent',
                      display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}>
                      {paymentMethod === 'flouci' && <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#fff' }} />}
                    </div>
                  </div>
                </div>

                {paymentMethod === 'flouci' && (
                  <div style={{ marginTop: '16px', borderTop: '1px solid #ede9fe', paddingTop: '16px' }}>
                    <label style={{ ...labelStyle, color: '#6d28d9' }}>Numéro de téléphone Flouci *</label>
                    <input
                      value={flouciPhone}
                      onChange={e => setFlouciPhone(e.target.value.replace(/\D/g, ''))}
                      placeholder="Ex: 55 000 000"
                      maxLength={15}
                      type="tel"
                      style={{ ...inputStyle, borderColor: '#7c3aed' }}
                    />
                    <div style={{ background: '#f5f3ff', border: '1px solid #ede9fe', borderRadius: '10px', padding: '12px', marginTop: '10px' }}>
                      <div style={{ fontSize: '12px', color: '#6d28d9', fontWeight: '700', marginBottom: '6px' }}>📱 Instructions Flouci</div>
                      <ol style={{ margin: 0, padding: '0 0 0 16px', fontSize: '12px', color: '#5b21b6', lineHeight: '1.7' }}>
                        <li>Ouvrez l'app Flouci sur votre téléphone</li>
                        <li>Confirmez le paiement de <strong>{formatDT(cartTotal)}</strong></li>
                        <li>Un SMS de confirmation sera envoyé au <strong>{flouciPhone || 'votre numéro'}</strong></li>
                        <li>Votre commande sera validée dès réception</li>
                      </ol>
                    </div>
                  </div>
                )}

                <div style={{ marginTop: '12px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <span style={badgeStyle('#f5f3ff', '#6d28d9')}>✓ Paiement instantané</span>
                  <span style={badgeStyle('#f5f3ff', '#6d28d9')}>✓ 100% Tunisien</span>
                  <span style={badgeStyle('#f5f3ff', '#6d28d9')}>✓ Crypté & sécurisé</span>
                </div>
              </div>

              {/* Credit Card Option */}
              <div
                onClick={() => setPaymentMethod('card')}
                style={{
                  ...paymentOptionStyle,
                  border: `2px solid ${paymentMethod === 'card' ? '#0ea5e9' : '#e2e8f0'}`,
                  background: paymentMethod === 'card' ? '#f0f9ff' : '#fff'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div style={{
                    width: '48px', height: '48px', borderRadius: '12px',
                    background: paymentMethod === 'card' ? 'linear-gradient(135deg,#0ea5e9,#0284c7)' : '#f8fafc',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: paymentMethod === 'card' ? '#fff' : '#94a3b8'
                  }}>
                    <CreditCard size={22} />
                  </div>
                  <div>
                    <div style={{ fontWeight: '800', color: '#0f172a', fontSize: '15px' }}>
                      Carte Bancaire
                    </div>
                    <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>Paiement en ligne sécurisé</div>
                  </div>
                  <div style={{ marginLeft: 'auto' }}>
                    <div style={{
                      width: '20px', height: '20px', borderRadius: '50%',
                      border: `2px solid ${paymentMethod === 'card' ? '#0ea5e9' : '#cbd5e1'}`,
                      background: paymentMethod === 'card' ? '#0ea5e9' : 'transparent',
                      display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}>
                      {paymentMethod === 'card' && <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#fff' }} />}
                    </div>
                  </div>
                </div>

                {paymentMethod === 'card' && (
                  <div style={{ marginTop: '16px', borderTop: '1px solid #e0f2fe', paddingTop: '16px' }}>
                    <label style={{ ...labelStyle, color: '#0369a1' }}>Numéro de la carte *</label>
                    <input
                      value={cardDetails.number.replace(/(\d{4})/g, '$1 ').trim()}
                      onChange={e => setCardDetails({ ...cardDetails, number: e.target.value.replace(/\D/g, '').slice(0, 16) })}
                      placeholder="XXXX XXXX XXXX XXXX"
                      style={{ ...inputStyle, borderColor: '#38bdf8', marginBottom: '10px' }}
                    />
                    
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <div style={{ flex: 1 }}>
                        <label style={{ ...labelStyle, color: '#0369a1' }}>Date d'expiration *</label>
                        <input
                          value={cardDetails.expiry}
                          onChange={e => {
                            let val = e.target.value.replace(/\D/g, '').slice(0, 4);
                            if (val.length >= 2) val = val.slice(0, 2) + '/' + val.slice(2);
                            setCardDetails({ ...cardDetails, expiry: val });
                          }}
                          placeholder="MM/AA"
                          style={{ ...inputStyle, borderColor: '#38bdf8' }}
                        />
                      </div>
                      <div style={{ flex: 1 }}>
                        <label style={{ ...labelStyle, color: '#0369a1' }}>CVV *</label>
                        <input
                          value={cardDetails.cvv}
                          onChange={e => setCardDetails({ ...cardDetails, cvv: e.target.value.replace(/\D/g, '').slice(0, 3) })}
                          placeholder="123"
                          type="password"
                          style={{ ...inputStyle, borderColor: '#38bdf8' }}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {error && <ErrorBox msg={error} />}

              <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
                <button onClick={() => { setError(''); setStep(1); }} style={secondaryBtnStyle}>← Retour</button>
                <button onClick={() => { if (validateStep2()) setStep(3); }} style={{ ...primaryBtnStyle, flex: 1 }}>
                  Confirmer le paiement <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Review & Place Order */}
          {step === 3 && (
            <div style={cardStyle}>
              <h2 style={sectionTitleStyle}><CheckCircle size={17} /> Récapitulatif final</h2>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
                <div style={reviewRowStyle}>
                  <User size={13} style={{ color: '#64748b', flexShrink: 0 }} />
                  <span style={{ color: '#64748b', fontSize: '13px', width: '120px', flexShrink: 0 }}>Nom</span>
                  <strong style={{ fontSize: '13px' }}>{form.customer_name}</strong>
                </div>
                <div style={reviewRowStyle}>
                  <Phone size={13} style={{ color: '#64748b', flexShrink: 0 }} />
                  <span style={{ color: '#64748b', fontSize: '13px', width: '120px', flexShrink: 0 }}>Téléphone</span>
                  <strong style={{ fontSize: '13px' }}>{form.customer_phone}</strong>
                </div>
                <div style={reviewRowStyle}>
                  <MapPin size={13} style={{ color: '#64748b', flexShrink: 0 }} />
                  <span style={{ color: '#64748b', fontSize: '13px', width: '120px', flexShrink: 0 }}>Adresse</span>
                  <strong style={{ fontSize: '13px' }}>{form.customer_address}</strong>
                </div>
                <div style={reviewRowStyle}>
                  <CreditCard size={13} style={{ color: '#64748b', flexShrink: 0 }} />
                  <span style={{ color: '#64748b', fontSize: '13px', width: '120px', flexShrink: 0 }}>Paiement</span>
                  <strong style={{ fontSize: '13px' }}>
                    {paymentMethod === 'cod' ? '💵 Paiement à la livraison' : paymentMethod === 'card' ? `💳 Carte Bancaire (...${cardDetails.number.slice(-4)})` : `📱 Flouci (${flouciPhone})`}
                  </strong>
                </div>
              </div>

              <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '12px', padding: '14px', marginBottom: '20px', display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                <Shield size={16} style={{ color: '#16a34a', flexShrink: 0, marginTop: '1px' }} />
                <div style={{ fontSize: '12px', color: '#166534', lineHeight: '1.6' }}>
                  <strong>Commande sécurisée.</strong> Votre paiement est protégé. En passant commande, vous acceptez nos conditions générales de vente. Livraison dans les 2-5 jours ouvrables.
                </div>
              </div>

              {error && <ErrorBox msg={error} />}

              <div style={{ display: 'flex', gap: '10px' }}>
                <button onClick={() => { setError(''); setStep(2); }} style={secondaryBtnStyle}>← Retour</button>
                <button onClick={placeOrder} disabled={loading} style={{ ...primaryBtnStyle, flex: 1, opacity: loading ? 0.7 : 1 }}>
                  {loading ? (
                    <><Loader size={16} style={{ animation: 'spin 0.8s linear infinite' }} /> Traitement...</>
                  ) : (
                    <><CheckCircle size={16} /> Confirmer ma commande</>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: Success */}
          {step === 4 && (
            <div style={{ ...cardStyle, textAlign: 'center', padding: '50px 40px' }}>
              <div style={{
                width: '80px', height: '80px', borderRadius: '50%',
                background: 'linear-gradient(135deg, #10b981, #059669)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 20px',
                boxShadow: '0 12px 35px rgba(16,185,129,0.3)'
              }}>
                <CheckCircle size={38} color="#fff" />
              </div>
              <h2 style={{ fontSize: '24px', fontWeight: '800', color: '#0f172a', margin: '0 0 10px' }}>Commande confirmée !</h2>
              <p style={{ color: '#64748b', fontSize: '14px', margin: '0 0 20px' }}>
                Merci pour votre commande. Notre équipe vous contactera sous peu.
              </p>
              <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '12px', padding: '16px', marginBottom: '24px', display: 'inline-block' }}>
                <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '4px' }}>Référence de commande</div>
                <div style={{ fontFamily: 'monospace', fontWeight: '800', fontSize: '16px', color: '#0f172a' }}>{orderRef}</div>
              </div>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: '#f8fafc', padding: '10px 16px', borderRadius: '10px', fontSize: '12px', color: '#475569' }}>
                  <Clock size={14} style={{ color: '#2563eb' }} /> Livraison dans 2-5 jours
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: '#f8fafc', padding: '10px 16px', borderRadius: '10px', fontSize: '12px', color: '#475569' }}>
                  <Phone size={14} style={{ color: '#2563eb' }} /> Confirmation par SMS
                </div>
              </div>
              <button onClick={onBack} style={{ ...primaryBtnStyle, marginTop: '24px', display: 'inline-flex' }}>
                <Package size={16} /> Continuer mes achats
              </button>
            </div>
          )}
        </div>

        {/* ── ORDER SUMMARY SIDEBAR ── */}
        {step < 4 && (
          <div>
            <div style={{ ...cardStyle, position: 'sticky', top: '80px' }}>
              <h3 style={{ fontSize: '15px', fontWeight: '800', color: '#0f172a', margin: '0 0 16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <ShoppingBag size={16} /> Récapitulatif
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '16px', maxHeight: '280px', overflowY: 'auto' }}>
                {cart.map(item => (
                  <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '12px', fontWeight: '600', color: '#1e293b', lineHeight: '1.3' }}>{item.prod_name}</div>
                      <div style={{ fontSize: '11px', color: '#94a3b8' }}>× {item.cartQty}</div>
                    </div>
                    <div style={{ fontWeight: '700', fontSize: '13px', color: '#1d3557', flexShrink: 0 }}>
                      {formatDT(parseFloat(item.price) * item.cartQty)}
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '14px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#64748b', marginBottom: '6px' }}>
                  <span>Sous-total</span><span>{formatDT(cartTotal)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#64748b', marginBottom: '12px' }}>
                  <span>Livraison</span><span style={{ color: '#10b981', fontWeight: '700' }}>Gratuite</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '800', color: '#0f172a' }}>
                  <span style={{ fontSize: '15px' }}>Total</span>
                  <span style={{ fontSize: '20px', color: '#1d3557' }}>{formatDT(cartTotal)}</span>
                </div>
              </div>
              <div style={{ marginTop: '16px', background: '#f0fdf4', borderRadius: '10px', padding: '10px', fontSize: '11px', color: '#166534', display: 'flex', gap: '6px', alignItems: 'center' }}>
                <Shield size={12} />
                Paiement 100% sécurisé et crypté
              </div>
            </div>
          </div>
        )}
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

// ── Sub-components ──
const ErrorBox = ({ msg }) => (
  <div style={{ background: '#fee2e2', border: '1px solid #fecaca', borderRadius: '10px', padding: '12px', marginBottom: '12px', display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
    <AlertCircle size={15} style={{ color: '#ef4444', flexShrink: 0, marginTop: '1px' }} />
    <span style={{ fontSize: '13px', color: '#991b1b', fontWeight: '600' }}>{msg}</span>
  </div>
);

// ── Styles ──
const cardStyle = {
  background: '#fff', borderRadius: '16px', border: '1px solid #e2e8f0',
  padding: '28px', boxShadow: '0 4px 16px rgba(15,23,42,0.04)'
};
const sectionTitleStyle = {
  fontSize: '16px', fontWeight: '800', color: '#0f172a', margin: '0 0 22px',
  display: 'flex', alignItems: 'center', gap: '10px'
};
const labelStyle = {
  display: 'block', fontSize: '12px', fontWeight: '700', color: '#374151',
  marginBottom: '6px', marginTop: '14px', textTransform: 'uppercase', letterSpacing: '0.4px'
};
const inputStyle = {
  width: '100%', padding: '11px 14px', borderRadius: '10px',
  border: '1px solid #e2e8f0', fontSize: '14px', color: '#0f172a',
  outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit',
  transition: 'border 0.2s', background: '#fafafa'
};
const paymentOptionStyle = {
  borderRadius: '14px', padding: '18px', cursor: 'pointer', marginBottom: '14px',
  transition: 'all 0.2s'
};
const primaryBtnStyle = {
  width: '100%', padding: '13px 24px', marginTop: '6px',
  background: 'linear-gradient(135deg, #1d3557 0%, #2563eb 100%)',
  color: '#fff', border: 'none', borderRadius: '12px',
  fontWeight: '700', fontSize: '14px', cursor: 'pointer',
  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
  boxShadow: '0 6px 20px rgba(37,99,235,0.25)', transition: 'all 0.2s'
};
const secondaryBtnStyle = {
  padding: '13px 20px', background: '#f8fafc', border: '1px solid #e2e8f0',
  borderRadius: '12px', color: '#475569', cursor: 'pointer', fontSize: '13px', fontWeight: '600'
};
const backBtnStyle = {
  display: 'inline-flex', alignItems: 'center', gap: '8px',
  background: 'transparent', border: '1px solid #e2e8f0', color: '#475569',
  padding: '8px 16px', borderRadius: '10px', cursor: 'pointer',
  fontSize: '13px', fontWeight: '600'
};
const reviewRowStyle = {
  display: 'flex', alignItems: 'flex-start', gap: '10px',
  background: '#f8fafc', borderRadius: '10px', padding: '12px',
  border: '1px solid #f1f5f9'
};
const badgeStyle = (bg, color) => ({
  background: bg, color, padding: '3px 8px', borderRadius: '6px',
  fontSize: '11px', fontWeight: '600'
});

const stepContainerStyle = {
  display: 'flex', alignItems: 'center', gap: '0', marginTop: '20px'
};
const stepItemStyle = {
  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px'
};
const stepCircleStyle = {
  width: '34px', height: '34px', borderRadius: '50%',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  fontWeight: '800', fontSize: '13px', transition: 'all 0.3s'
};
const stepLabelStyle = {
  fontSize: '11px', fontWeight: '600'
};
const stepLineStyle = {
  flex: 1, height: '2px', margin: '0 6px 18px', transition: 'all 0.3s'
};
