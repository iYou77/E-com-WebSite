import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API = 'http://localhost:5000/api/items';

const emptyForm = {
  prod_code: '',
  prod_name: '',
  cat_code: '',
  cat_name: '',
  price: '',
  stock_qty: '',
  spec_1: '',
  spec_2: '',
  img_src: '',
  description: '',
};

// ── Inline Styles ────────────────────────────────────────────────
const s = {
  wrap: {
    fontFamily: "'Segoe UI', Arial, sans-serif",
    fontSize: '14px',
    color: '#1e293b',
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: '#f8fafc',
    minHeight: '100%',
  },
  topBar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '12px 18px',
    background: '#1e3c72',
    color: '#fff',
    borderBottom: '3px solid #2a5298',
    flexShrink: 0,
  },
  topBarTitle: {
    fontWeight: '700',
    fontSize: '15px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  addBtn: {
    background: '#22c55e',
    color: '#fff',
    border: 'none',
    padding: '7px 14px',
    borderRadius: '5px',
    fontWeight: '600',
    fontSize: '13px',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
  },
  refreshBtn: {
    background: 'rgba(255,255,255,0.15)',
    color: '#fff',
    border: '1px solid rgba(255,255,255,0.3)',
    padding: '6px 12px',
    borderRadius: '5px',
    fontWeight: '500',
    fontSize: '12px',
    cursor: 'pointer',
  },
  body: {
    flex: 1,
    overflowY: 'auto',
    padding: '18px',
  },
  formCard: {
    background: '#fff',
    border: '1px solid #e2e8f0',
    borderRadius: '8px',
    marginBottom: '18px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
    overflow: 'hidden',
  },
  formCardHeader: {
    background: '#f1f5f9',
    borderBottom: '1px solid #e2e8f0',
    padding: '10px 16px',
    fontWeight: '700',
    fontSize: '13px',
    color: '#334155',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  formBody: { padding: '16px' },
  formGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '12px',
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  label: {
    fontSize: '11px',
    fontWeight: '700',
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
  },
  input: {
    padding: '7px 10px',
    border: '1px solid #cbd5e1',
    borderRadius: '5px',
    fontSize: '13px',
    color: '#1e293b',
    background: '#fff',
    outline: 'none',
    width: '100%',
    boxSizing: 'border-box',
  },
  inputDisabled: {
    padding: '7px 10px',
    border: '1px solid #e2e8f0',
    borderRadius: '5px',
    fontSize: '13px',
    color: '#94a3b8',
    background: '#f8fafc',
    outline: 'none',
    width: '100%',
    boxSizing: 'border-box',
  },
  formActions: {
    marginTop: '14px',
    display: 'flex',
    gap: '10px',
    justifyContent: 'flex-end',
  },
  btnSave: {
    padding: '8px 20px',
    background: '#1e3c72',
    color: '#fff',
    border: 'none',
    borderRadius: '5px',
    fontWeight: '700',
    fontSize: '13px',
    cursor: 'pointer',
  },
  btnUpdate: {
    padding: '8px 20px',
    background: '#0284c7',
    color: '#fff',
    border: 'none',
    borderRadius: '5px',
    fontWeight: '700',
    fontSize: '13px',
    cursor: 'pointer',
  },
  btnCancel: {
    padding: '8px 16px',
    background: '#fff',
    color: '#64748b',
    border: '1px solid #cbd5e1',
    borderRadius: '5px',
    fontWeight: '600',
    fontSize: '13px',
    cursor: 'pointer',
  },
  tableCard: {
    background: '#fff',
    border: '1px solid #e2e8f0',
    borderRadius: '8px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
    overflow: 'hidden',
  },
  tableHeader: {
    background: '#f1f5f9',
    borderBottom: '1px solid #e2e8f0',
    padding: '10px 16px',
    fontWeight: '700',
    fontSize: '13px',
    color: '#334155',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: '13px',
  },
  th: {
    padding: '10px 14px',
    textAlign: 'left',
    fontWeight: '700',
    fontSize: '11px',
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    background: '#f8fafc',
    borderBottom: '1px solid #e2e8f0',
    whiteSpace: 'nowrap',
  },
  td: {
    padding: '11px 14px',
    borderBottom: '1px solid #f1f5f9',
    color: '#1e293b',
    verticalAlign: 'middle',
  },
  badge: {
    display: 'inline-block',
    padding: '3px 9px',
    borderRadius: '20px',
    fontSize: '11px',
    fontWeight: '700',
    background: '#e0f2fe',
    color: '#0369a1',
    letterSpacing: '0.02em',
  },
  editBtn: {
    padding: '5px 11px',
    background: '#eff6ff',
    color: '#1d4ed8',
    border: '1px solid #bfdbfe',
    borderRadius: '4px',
    fontSize: '12px',
    fontWeight: '600',
    cursor: 'pointer',
    marginRight: '6px',
  },
  deleteBtn: {
    padding: '5px 11px',
    background: '#fff1f2',
    color: '#be123c',
    border: '1px solid #fecdd3',
    borderRadius: '4px',
    fontSize: '12px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  countBadge: {
    background: 'rgba(255,255,255,0.25)',
    color: '#fff',
    padding: '2px 8px',
    borderRadius: '12px',
    fontSize: '11px',
    fontWeight: '700',
    marginLeft: '8px',
    border: '1px solid rgba(255,255,255,0.35)',
  },
  thumbContainer: {
    width: '42px',
    height: '42px',
    borderRadius: '6px',
    backgroundColor: '#f1f5f9',
    border: '1px solid #e2e8f0',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  thumbImg: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  noImgIcon: {
    fontSize: '16px',
    color: '#94a3b8',
  }
};

const stockBadgeStyle = (qty) => ({
  display: 'inline-block',
  padding: '3px 9px',
  borderRadius: '20px',
  fontSize: '12px',
  fontWeight: '700',
  background: qty <= 5 ? '#fee2e2' : qty < 10 ? '#fef3c7' : '#dcfce7',
  color: qty <= 5 ? '#b91c1c' : qty < 10 ? '#92400e' : '#15803d',
});

export default function InventoryCRUD() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await axios.get(API);
      setProducts(Array.isArray(res.data) ? res.data : []);
    } catch {
      alert('Erreur : Impossible de charger les produits depuis la base de données.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProducts(); }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.prod_code.trim() || !form.prod_name.trim() || !form.cat_code.trim() || !form.cat_name.trim()) {
      alert('Veuillez remplir tous les champs obligatoires (*).');
      return;
    }
    const payload = {
      ...form,
      price: parseFloat(form.price) || 0,
      stock_qty: parseInt(form.stock_qty) || 0,
      spec_1: form.spec_1 || null,
      spec_2: form.spec_2 || null,
      img_src: form.img_src.trim() || null,
      description: form.description.trim() || null,
    };
    setSaving(true);
    try {
      if (editingId) {
        await axios.put(`${API}/${editingId}`, payload);
        alert(`Produit "${form.prod_name}" mis à jour avec succès !`);
      } else {
        await axios.post(API, payload);
        alert(`Produit "${form.prod_name}" ajouté avec succès !`);
      }
      resetForm();
      fetchProducts();
    } catch (err) {
      alert('Erreur : ' + (err.response?.data?.message || 'Une erreur est survenue lors de la sauvegarde.'));
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (product) => {
    setEditingId(product.id);
    setForm({
      prod_code: product.prod_code || '',
      prod_name: product.prod_name || '',
      cat_code: product.cat_code || '',
      cat_name: product.cat_name || '',
      price: product.price || '',
      stock_qty: product.stock_qty || '',
      spec_1: product.spec_1 || '',
      spec_2: product.spec_2 || '',
      img_src: product.img_src || '',
      description: product.description || '',
    });
    setShowForm(true);
    setTimeout(() => {
      document.getElementById('crud-form-top')?.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  };

  const handleDelete = async (product) => {
    const confirmed = window.confirm(
      `Supprimer le produit ?\n\nCode : ${product.prod_code}\nNom : ${product.prod_name}\n\nCette action est irréversible.`
    );
    if (!confirmed) return;
    try {
      await axios.delete(`${API}/${product.id}`);
      alert(`Produit "${product.prod_name}" supprimé avec succès !`);
      fetchProducts();
    } catch {
      alert('Erreur : Impossible de supprimer ce produit.');
    }
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  return (
    <div style={s.wrap}>
      {/* ── Top Bar ── */}
      <div style={s.topBar}>
        <div style={s.topBarTitle}>
          <span>📦</span>
          <span>CRUD — Gestion des Produits</span>
          <span style={s.countBadge}>{products.length} articles</span>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button style={s.refreshBtn} onClick={fetchProducts}>🔄 Actualiser</button>
          <button style={s.addBtn} onClick={() => { resetForm(); setShowForm(true); }}>＋ Ajouter un Produit</button>
        </div>
      </div>

      {/* ── Body ── */}
      <div style={s.body}>
        <div id="crud-form-top" />

        {/* FORM SECTION */}
        {showForm && (
          <div style={s.formCard}>
            <div style={s.formCardHeader}>
              <span>{editingId ? `✏️ Modifier le Produit — ID #${editingId}` : '➕ Nouveau Produit'}</span>
              <button onClick={resetForm} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', fontWeight: '700', fontSize: '16px' }} title="Fermer">✕</button>
            </div>

            <div style={s.formBody}>
              <form onSubmit={handleSubmit}>
                <div style={s.formGrid}>
                  <div style={s.formGroup}>
                    <label style={s.label}>Code Produit *</label>
                    <input style={editingId ? s.inputDisabled : s.input} type="text" name="prod_code" value={form.prod_code} onChange={handleChange} placeholder="ex: RAM-DDR4-8G" disabled={!!editingId} required />
                  </div>

                  <div style={{ ...s.formGroup, gridColumn: 'span 2' }}>
                    <label style={s.label}>Nom du Produit *</label>
                    <input style={s.input} type="text" name="prod_name" value={form.prod_name} onChange={handleChange} placeholder="ex: Kingston ValueRAM DDR4" required />
                  </div>

                  <div style={s.formGroup}>
                    <label style={s.label}>Prix (DT) *</label>
                    <input style={s.input} type="number" name="price" value={form.price} onChange={handleChange} step="0.001" min="0" placeholder="0.000" required />
                  </div>

                  <div style={s.formGroup}>
                    <label style={s.label}>Code Catégorie *</label>
                    <input style={s.input} type="text" name="cat_code" value={form.cat_code} onChange={handleChange} placeholder="ex: COMP" required />
                  </div>

                  <div style={s.formGroup}>
                    <label style={s.label}>Nom Catégorie *</label>
                    <input style={s.input} type="text" name="cat_name" value={form.cat_name} onChange={handleChange} placeholder="ex: Composants" required />
                  </div>

                  <div style={s.formGroup}>
                    <label style={s.label}>Quantité Stock *</label>
                    <input style={s.input} type="number" name="stock_qty" value={form.stock_qty} onChange={handleChange} min="0" placeholder="0" required />
                  </div>

                  <div style={{ ...s.formGroup, gridColumn: 'span 2' }}>
                    <label style={s.label}>Lien Image (URL)</label>
                    <input style={s.input} type="text" name="img_src" value={form.img_src} onChange={handleChange} placeholder="ex: https://site.com/image.jpg" />
                  </div>

                  <div style={{ ...s.formGroup, gridColumn: 'span 2' }}>
                    <label style={s.label}>Spécification 1</label>
                    <input style={s.input} type="text" name="spec_1" value={form.spec_1} onChange={handleChange} placeholder="ex: 8 Go, DDR4" />
                  </div>

                  <div style={{ ...s.formGroup, gridColumn: 'span 2' }}>
                    <label style={s.label}>Spécification 2</label>
                    <input style={s.input} type="text" name="spec_2" value={form.spec_2} onChange={handleChange} placeholder="ex: 3200 MHz" />
                  </div>

                  <div style={{ ...s.formGroup, gridColumn: 'span 4' }}>
                    <label style={s.label}>Description</label>
                    <input style={s.input} type="text" name="description" value={form.description} onChange={handleChange} placeholder="Description courte du produit..." />
                  </div>
                </div>

                <div style={s.formActions}>
                  <button type="button" style={s.btnCancel} onClick={resetForm}>Annuler</button>
                  <button type="submit" style={editingId ? s.btnUpdate : s.btnSave} disabled={saving}>
                    {saving ? '⏳ Sauvegarde...' : editingId ? '💾 Mettre à jour' : '💾 Enregistrer'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* TABLE SECTION */}
        <div style={s.tableCard}>
          <div style={s.tableHeader}>
            <span>📋 Liste du Stock — Base de Données MySQL</span>
            <span style={{ fontSize: '11px', color: '#94a3b8', fontWeight: '400' }}>{products.length} produit(s) trouvé(s)</span>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={s.table}>
              <thead>
                <tr>
                  <th style={s.th}>Visuel</th>
                  <th style={s.th}>ID</th>
                  <th style={s.th}>Code</th>
                  <th style={s.th}>Nom du Produit / Description</th>
                  <th style={s.th}>Catégorie</th>
                  <th style={s.th}>Prix</th>
                  <th style={s.th}>Stock</th>
                  <th style={s.th}>Spécifications</th>
                  <th style={{ ...s.th, textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan="9" style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>⏳ Chargement depuis la base de données...</td></tr>
                ) : products.length === 0 ? (
                  <tr>
                    <td colSpan="9" style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>
                      <div>📭 Aucun produit en base de données.</div>
                    </td>
                  </tr>
                ) : (
                  products.map((item, idx) => (
                    <tr
                      key={item.id}
                      style={{ backgroundColor: idx % 2 === 0 ? '#fff' : '#f8fafc', transition: 'background 0.15s' }}
                      onMouseEnter={e => e.currentTarget.style.backgroundColor = '#eff6ff'}
                      onMouseLeave={e => e.currentTarget.style.backgroundColor = idx % 2 === 0 ? '#fff' : '#f8fafc'}
                    >
                      {/* Image Thumbnail Column */}
                      <td style={s.td}>
                        <div style={s.thumbContainer}>
                          {item.img_src ? (
                            <img src={item.img_src} alt={item.prod_name} style={s.thumbImg} onError={(e) => { e.target.style.display = 'none'; }} />
                          ) : (
                            <span style={s.noImgIcon}>🖼️</span>
                          )}
                        </div>
                      </td>
                      <td style={{ ...s.td, color: '#94a3b8', fontSize: '12px' }}>#{item.id}</td>
                      <td style={{ ...s.td, fontWeight: '700', color: '#1e3c72' }}>{item.prod_code}</td>
                      <td style={s.td}>
                        <div style={{ fontWeight: '600' }}>{item.prod_name}</div>
                        {item.description && <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>{item.description}</div>}
                      </td>
                      <td style={s.td}><span style={s.badge}>{item.cat_name || item.cat_code || '—'}</span></td>
                      <td style={{ ...s.td, fontWeight: '700' }}>
                        {parseFloat(item.price || 0).toLocaleString('fr-TN', { minimumFractionDigits: 3, maximumFractionDigits: 3 })} DT
                      </td>
                      <td style={s.td}>
                        <span style={stockBadgeStyle(item.stock_qty || 0)}>{item.stock_qty || 0} pcs</span>
                      </td>
                      <td style={{ ...s.td, color: '#64748b', fontSize: '12px' }}>
                        {[item.spec_1, item.spec_2].filter(Boolean).join(' • ') || '—'}
                      </td>
                      <td style={{ ...s.td, textAlign: 'center', whiteSpace: 'nowrap' }}>
                        <button style={s.editBtn} onClick={() => handleEdit(item)}>✏️ Modifier</button>
                        <button style={s.deleteBtn} onClick={() => handleDelete(item)}>🗑️ Supprimer</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}