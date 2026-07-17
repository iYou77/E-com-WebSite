import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  LayoutDashboard, 
  Package, 
  UploadCloud, 
  Search, 
  Plus, 
  Minus,
  Edit3, 
  Trash2, 
  FileText, 
  AlertTriangle, 
  TrendingUp, 
  DollarSign, 
  Layers, 
  X, 
  CheckCircle2, 
  AlertCircle, 
  Loader2,
  HelpCircle,
  LogOut,
  ChevronRight,
  Database
} from 'lucide-react';
import InventoryCRUD from './InventoryCRUD';

export default function AdminDashboard({ user, onBack }) {
  // Navigation & Tab state
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // Data State
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  
  // Filtering & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;
  
  // Modals & Forms State
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  
  // Manual product form state
  const [formFields, setFormFields] = useState({
    prod_code: '',
    prod_name: '',
    cat_code: '',
    cat_name: '',
    price: '',
    stock_qty: '',
    spec_1: '',
    spec_2: ''
  });

  // AI Upload Drag & Drop State
  const [file, setFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [uploadStep, setUploadStep] = useState(1); // 1: Select, 2: Analyzing, 3: Success
  const [uploadStage, setUploadStage] = useState('');

  // Toast notifications state
  const [toasts, setToasts] = useState([]);

  // Fetch products on load
  useEffect(() => {
    fetchProducts();
  }, []);

  // Reset page when filter/search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, categoryFilter]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const response = await axios.get('http://localhost:5000/api/items');
      setProducts(response.data);
    } catch (error) {
      addToast('error', 'Erreur de chargement', 'Impossible de récupérer la liste des produits.');
    } finally {
      setLoading(false);
    }
  };

  // Toast helper
  const addToast = (type, title, message) => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, type, title, message }]);
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  };

  const removeToast = (id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // CRUD Operations
  const handleCreateProduct = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('http://localhost:5000/api/items', {
        ...formFields,
        price: parseFloat(formFields.price) || 0.00,
        stock_qty: parseInt(formFields.stock_qty) || 0,
        spec_1: formFields.spec_1 || null,
        spec_2: formFields.spec_2 || null
      });
      if (response.data.success) {
        addToast('success', 'Produit créé', 'Le produit a été inséré avec succès.');
        setShowAddModal(false);
        resetForm();
        fetchProducts();
      }
    } catch (error) {
      addToast('error', 'Création échouée', error.response?.data?.message || 'Erreur lors de l\'insertion.');
    }
  };

  const handleUpdateProduct = async (e) => {
    e.preventDefault();
    if (!editingProduct) return;
    try {
      const response = await axios.put(`http://localhost:5000/api/items/${editingProduct.id}`, {
        ...formFields,
        price: parseFloat(formFields.price) || 0.00,
        stock_qty: parseInt(formFields.stock_qty) || 0,
        spec_1: formFields.spec_1 || null,
        spec_2: formFields.spec_2 || null
      });
      if (response.data.success) {
        addToast('success', 'Produit mis à jour', 'Le produit a été modifié avec succès.');
        setShowEditModal(false);
        setEditingProduct(null);
        resetForm();
        fetchProducts();
      }
    } catch (error) {
      addToast('error', 'Mise à jour échouée', error.response?.data?.message || 'Erreur lors de la modification.');
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Voulez-vous vraiment supprimer ce produit ?')) return;
    try {
      const response = await axios.delete(`http://localhost:5000/api/items/${id}`);
      if (response.data.success) {
        addToast('success', 'Produit supprimé', 'Le produit a été retiré de la base de données.');
        fetchProducts();
      }
    } catch (error) {
      addToast('error', 'Suppression échouée', 'Impossible de supprimer le produit.');
    }
  };

  // AI PDF upload
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile.type === "application/pdf") {
        setFile(droppedFile);
      } else {
        addToast('error', 'Type de fichier invalide', 'Seuls les fichiers PDF sont acceptés.');
      }
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleAdjustStock = async (productId, amount) => {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    const newQty = Math.max(0, (product.stock_qty || 0) + amount);
    try {
      const response = await axios.put(`http://localhost:5000/api/items/${productId}`, {
        prod_code: product.prod_code,
        prod_name: product.prod_name,
        cat_code: product.cat_code,
        cat_name: product.cat_name,
        price: parseFloat(product.price) || 0.00,
        stock_qty: newQty,
        spec_1: product.spec_1 || null,
        spec_2: product.spec_2 || null
      });
      if (response.data.success) {
        addToast('success', 'Stock mis à jour', `Le stock de "${product.prod_name}" est de ${newQty}.`);
        fetchProducts();
      }
    } catch (error) {
      addToast('error', 'Erreur de stock', 'Impossible de modifier la quantité.');
    }
  };

  const handleAIUploadSubmit = async (e) => {
    e.preventDefault();
    if (!file) return;

    const formData = new FormData();
    formData.append('inventoryPdf', file);

    setUploadLoading(true);
    setUploadStep(2);
    
    const stages = [
      "Téléchargement du fichier PDF sur le serveur...",
      "Extraction du texte brut à l'aide de pdf-parse...",
      "Envoi des données textuelles au modèle Gemini 2.5 Flash...",
      "Structuration des produits au format JSON par l'IA...",
      "Enregistrement et vérification des doublons dans MySQL..."
    ];
    
    let currentStageIndex = 0;
    setUploadStage(stages[0]);
    const stageInterval = setInterval(() => {
      currentStageIndex++;
      if (currentStageIndex < stages.length) {
        setUploadStage(stages[currentStageIndex]);
      }
    }, 2000);

    try {
      const response = await axios.post('http://localhost:5000/api/items/ai-upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      clearInterval(stageInterval);
      setUploadStage("Importation réussie avec succès !");
      setUploadStep(3);
      addToast('success', 'Importation Réussie', `${response.data.count} produits importés/mis à jour par l'IA !`);
      setFile(null);
      fetchProducts();
      
      setTimeout(() => {
        setActiveTab('inventory');
        setUploadStep(1);
        setUploadStage('');
      }, 2000);
    } catch (error) {
      clearInterval(stageInterval);
      setUploadStep(1);
      setUploadStage('');
      console.error(error);
      addToast('error', 'Échec de l\'importation', 'Erreur d\'extraction du PDF par le modèle Gemini.');
    } finally {
      setUploadLoading(false);
    }
  };

  // Form helper methods
  const openEditModal = (product) => {
    setEditingProduct(product);
    setFormFields({
      prod_code: product.prod_code,
      prod_name: product.prod_name,
      cat_code: product.cat_code || '',
      cat_name: product.cat_name || '',
      price: product.price,
      stock_qty: product.stock_qty,
      spec_1: product.spec_1 || '',
      spec_2: product.spec_2 || ''
    });
    setShowEditModal(true);
  };

  const resetForm = () => {
    setFormFields({
      prod_code: '',
      prod_name: '',
      cat_code: '',
      cat_name: '',
      price: '',
      stock_qty: '',
      spec_1: '',
      spec_2: ''
    });
  };

  const handleFormFieldChange = (e) => {
    const { name, value } = e.target;
    setFormFields(prev => ({ ...prev, [name]: value }));
  };

  // Unique categories list for filters
  const categoriesList = Array.from(
    new Map(products.map(p => [p.cat_code, p.cat_name])).entries()
  ).filter(([code]) => code);

  // Filtered products list
  const filteredProducts = products.filter(product => {
    const matchesSearch = 
      product.prod_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.prod_code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (product.spec_1 && product.spec_1.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (product.spec_2 && product.spec_2.toLowerCase().includes(searchQuery.toLowerCase()));
      
    const matchesCategory = categoryFilter === 'all' || product.cat_code === categoryFilter;
    
    return matchesSearch && matchesCategory;
  });

  // Dashboard Stats Calculations
  const totalValue = products.reduce((acc, curr) => acc + (parseFloat(curr.price) * (curr.stock_qty || 0)), 0);
  const lowStockItems = products.filter(p => (p.stock_qty || 0) < 10);
  const avgPrice = products.length ? (products.reduce((acc, curr) => acc + parseFloat(curr.price), 0) / products.length) : 0;

  // Category counts/progress calculations
  const categoryStats = categoriesList.map(([code, name]) => {
    const catProds = products.filter(p => p.cat_code === code);
    const catStock = catProds.reduce((acc, curr) => acc + (curr.stock_qty || 0), 0);
    return { code, name, stock: catStock };
  }).sort((a, b) => b.stock - a.stock);

  const maxCategoryStock = categoryStats.length ? Math.max(...categoryStats.map(c => c.stock)) : 1;

  return (
    <div className="dashboard-container">
      {/* Sidebar Section */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div>
            <span className="sidebar-logo-text">SGTS ADMIN</span>
            <span className="sidebar-logo-sub">Gestion Commerciale</span>
          </div>
        </div>
        
        <nav className="sidebar-nav">
          <button 
            className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            <LayoutDashboard size={18} />
            <span>Tableau de Bord</span>
          </button>
          
          <button 
            className={`nav-item ${activeTab === 'inventory' ? 'active' : ''}`}
            onClick={() => setActiveTab('inventory')}
          >
            <Package size={18} />
            <span>Inventaire Produits</span>
          </button>
          
          <button 
            className={`nav-item ${activeTab === 'upload' ? 'active' : ''}`}
            onClick={() => setActiveTab('upload')}
          >
            <UploadCloud size={18} />
            <span>Importation IA PDF</span>
          </button>
          
          <button 
            className={`nav-item ${activeTab === 'crud' ? 'active' : ''}`}
            onClick={() => setActiveTab('crud')}
          >
            <Database size={18} />
            <span>CRUD Produits</span>
          </button>
          
          {onBack && (
            <button 
              className="nav-item exit-nav-btn"
              onClick={onBack}
              title="Retourner au catalogue de la boutique"
            >
              <LogOut size={18} />
              <span>Quitter le Dashboard</span>
            </button>
          )}
        </nav>
        
        {user && (
          <div className="sidebar-profile">
            <div className="profile-avatar">
              {user.username ? user.username.substring(0, 2).toUpperCase() : 'AD'}
            </div>
            <div className="profile-info">
              <div className="profile-name">{user.username}</div>
              <div className="profile-role">Administrateur</div>
            </div>
          </div>
        )}
        
        <div className="sidebar-footer">
          <Layers size={14} />
          <span>SGTS v2.2.0 • Connecté</span>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="main-content">
        
        {/* Page Header */}
        <header className="page-header">
          <div className="page-title-group">
            {activeTab === 'dashboard' && (
              <>
                <h1>Tableau de Bord</h1>
                <p>Statistiques globales et alertes de stock en temps réel.</p>
              </>
            )}
            {activeTab === 'inventory' && (
              <>
                <h1>Inventaire</h1>
                <p>Consultez, modifiez et gérez manuellement le stock de composants.</p>
              </>
            )}
            {activeTab === 'upload' && (
              <>
                <h1>Importation IA PDF</h1>
                <p>Déposez un fichier PDF de catalogue pour extraire les fiches produits.</p>
              </>
            )}
            {activeTab === 'crud' && (
              <>
                <h1>CRUD Produits</h1>
                <p>Gestion complète des produits — lecture, ajout, modification et suppression depuis MySQL.</p>
              </>
            )}
          </div>
          
          {activeTab === 'inventory' && (
            <button 
              className="btn btn-primary"
              onClick={() => { resetForm(); setShowAddModal(true); }}
            >
              <Plus size={18} />
              <span>Ajouter un produit</span>
            </button>
          )}
        </header>

        {/* Dashboard Tab Content */}
        {activeTab === 'dashboard' && (
          <div>
            {/* Stats Metrics Cards */}
            <div className="stats-grid">
              <div className="stat-card primary">
                <div className="stat-info">
                  <h4>Total Produits</h4>
                  <p>{products.length}</p>
                  <span className="stat-subtitle">Catalogue actif</span>
                </div>
                <div className="stat-icon-box">
                  <Package size={22} />
                </div>
              </div>

              <div className="stat-card success">
                <div className="stat-info">
                  <h4>Valeur du Stock</h4>
                  <p>{(totalValue).toLocaleString('fr-TN', { minimumFractionDigits: 3, maximumFractionDigits: 3 })} DT</p>
                  <span className="stat-subtitle">Valeur globale</span>
                </div>
                <div className="stat-icon-box">
                  <DollarSign size={22} />
                </div>
              </div>

              <div className="stat-card danger">
                <div className="stat-info">
                  <h4>Alerte Ruptures</h4>
                  <p>{lowStockItems.length}</p>
                  <span className="stat-subtitle">Stock &lt; 10 unités</span>
                </div>
                <div className="stat-icon-box">
                  <AlertTriangle size={22} />
                </div>
              </div>
              
              <div className="stat-card accent">
                <div className="stat-info">
                  <h4>Prix Moyen</h4>
                  <p>{(avgPrice).toLocaleString('fr-TN', { minimumFractionDigits: 3, maximumFractionDigits: 3 })} DT</p>
                  <span className="stat-subtitle">Par article</span>
                </div>
                <div className="stat-icon-box">
                  <TrendingUp size={22} />
                </div>
              </div>
            </div>

            {/* Dashboard Alerts and Categories Layout */}
            <div className="dashboard-sections">
              {/* Alert Card */}
              <div className="section-card">
                <h3>
                  <AlertTriangle size={18} color="#ef4444" />
                  <span>Alertes de Stock Faible (&lt; 10 unités)</span>
                </h3>
                
                {lowStockItems.length > 0 ? (
                  <div className="low-stock-list">
                    {lowStockItems.map(item => (
                      <div className="low-stock-item" key={item.id}>
                        <div className="low-stock-info">
                          <h5>{item.prod_name}</h5>
                          <span>Code: {item.prod_code} • Catégorie: {item.cat_name}</span>
                        </div>
                        <div className="low-stock-action-wrapper">
                          <span className="low-stock-badge">
                            {item.stock_qty} restants
                          </span>
                          <button 
                            className="btn-quick-replenish"
                            onClick={() => handleAdjustStock(item.id, 10)}
                            title="Ajouter 10 unités en stock"
                          >
                            +10
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="empty-state">
                    <CheckCircle2 size={40} color="#10b981" style={{ margin: '0 auto 12px' }} />
                    <p className="empty-state-title">Stock optimal</p>
                    <p className="empty-state-desc" style={{ margin: 0 }}>Aucun produit n'est en alerte de rupture.</p>
                  </div>
                )}
              </div>

              {/* Categories Card */}
              <div className="section-card">
                <h3>
                  <Layers size={18} color="#3b82f6" />
                  <span>Volume par Catégorie</span>
                </h3>
                
                {categoryStats.length > 0 ? (
                  <div>
                    {categoryStats.map(cat => {
                      const percent = (cat.stock / maxCategoryStock) * 100;
                      return (
                        <div className="cat-progress-item" key={cat.code}>
                          <div className="cat-progress-info">
                            <span style={{ fontWeight: '500' }}>{cat.name}</span>
                            <span>{cat.stock} pièces</span>
                          </div>
                          <div className="cat-progress-bar-bg">
                            <div 
                              className="cat-progress-bar-fill" 
                              style={{ width: `${percent}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="empty-state">
                    <HelpCircle size={40} color="#a0aec0" style={{ margin: '0 auto 12px' }} />
                    <p className="empty-state-title">Aucune donnée</p>
                    <p className="empty-state-desc" style={{ margin: 0 }}>Aucune catégorie répertoriée.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Inventory Tab Content */}
        {activeTab === 'inventory' && (() => {
          const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
          const currentItems = filteredProducts.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
          return (
          <div>
            {/* Search & Filter Bar */}
            <div className="filter-bar">
              <div className="search-input-wrapper">
                <Search size={18} className="search-icon" />
                <input 
                  type="text" 
                  placeholder="Rechercher par nom, code produit ou spécifications..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              
              <select 
                className="select-filter"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="all">Toutes les catégories</option>
                {categoriesList.map(([code, name]) => (
                  <option value={code} key={code}>{name}</option>
                ))}
              </select>
            </div>

            {/* Products Table */}
            <div className="table-container">
              {loading ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '60px 0', gap: '15px' }}>
                  <Loader2 size={30} style={{ animation: 'spin 1.5s linear infinite', color: '#1e3c72' }} />
                  <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>Mise à jour de l'inventaire...</span>
                </div>
              ) : currentItems.length > 0 ? (
                <>
                  <table className="responsive-table">
                    <thead>
                      <tr>
                        <th>Code</th>
                        <th>Nom du produit</th>
                        <th>Catégorie</th>
                        <th>Prix</th>
                        <th>Stock</th>
                        <th>Specs Principales</th>
                        <th style={{ textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentItems.map(product => (
                        <tr key={product.id}>
                          <td style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{product.prod_code}</td>
                          <td style={{ fontWeight: '500' }}>{product.prod_name}</td>
                          <td>
                            <span className={`badge ${
                              (product.cat_code || '').toUpperCase().includes('PC') ? 'badge-pc' :
                              (product.cat_code || '').toUpperCase().includes('COMP') || (product.cat_code || '').toUpperCase().includes('RAM') || (product.cat_code || '').toUpperCase().includes('CPU') ? 'badge-comp' :
                              (product.cat_code || '').toUpperCase().includes('ACC') || (product.cat_code || '').toUpperCase().includes('MOU') || (product.cat_code || '').toUpperCase().includes('KEY') ? 'badge-acc' : 'badge-other'
                            }`}>
                              {product.cat_name || 'Autre'}
                            </span>
                          </td>
                          <td style={{ fontWeight: '600' }}>
                            {(parseFloat(product.price)).toLocaleString('fr-TN', { minimumFractionDigits: 3, maximumFractionDigits: 3 })} DT
                          </td>
                          <td>
                            <div className="table-stock-adjuster">
                              <button 
                                className="stock-adjust-btn minus"
                                onClick={() => handleAdjustStock(product.id, -1)}
                                disabled={product.stock_qty <= 0}
                                title="Diminuer stock de 1"
                              >
                                <Minus size={12} />
                              </button>
                              <span className="table-stock-value" style={{ 
                                fontWeight: '700',
                                color: (product.stock_qty || 0) < 10 ? '#ef4444' : 'inherit'
                              }}>
                                {product.stock_qty || 0}
                              </span>
                              <button 
                                className="stock-adjust-btn plus"
                                onClick={() => handleAdjustStock(product.id, 1)}
                                title="Augmenter stock de 1"
                              >
                                <Plus size={12} />
                              </button>
                            </div>
                          </td>
                          <td>
                            <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                              {[product.spec_1, product.spec_2].filter(Boolean).join(' • ') || '-'}
                            </span>
                          </td>
                          <td>
                            <div className="action-btn-group" style={{ justifyContent: 'flex-end' }}>
                              <button 
                                className="action-btn edit"
                                onClick={() => openEditModal(product)}
                                title="Modifier"
                              >
                                <Edit3 size={16} />
                              </button>
                              <button 
                                className="action-btn delete"
                                onClick={() => handleDeleteProduct(product.id)}
                                title="Supprimer"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {totalPages > 1 && (
                    <div className="pagination-controls">
                      <button 
                        className="page-btn" 
                        onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                        disabled={currentPage === 1}
                      >
                        Précédent
                      </button>
                      <span className="page-info">
                        Page <strong>{currentPage}</strong> sur <strong>{totalPages}</strong> ({filteredProducts.length} articles)
                      </span>
                      <button 
                        className="page-btn" 
                        onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                        disabled={currentPage === totalPages}
                      >
                        Suivant
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <div className="empty-state">
                  <Package size={48} color="#94a3b8" style={{ margin: '0 auto 16px' }} />
                  <p className="empty-state-title">Aucun produit trouvé</p>
                  <p className="empty-state-desc">Aucun composant ne correspond à vos filtres de recherche.</p>
                  <button 
                    className="btn btn-secondary"
                    onClick={() => { setSearchQuery(''); setCategoryFilter('all'); }}
                  >
                    Réinitialiser les filtres
                  </button>
                </div>
              )}
            </div>
          </div>
          );
        })()}

        {/* AI Upload Tab Content */}
        {activeTab === 'upload' && (
          <div style={{ maxWidth: '650px', margin: '0 auto' }} className="upload-tab-wrapper">
            {/* Stepper Card */}
            <div className="stepper-container">
              <div className={`step-item ${uploadStep >= 1 ? 'active' : ''} ${uploadStep > 1 ? 'completed' : ''}`}>
                <div className="step-number">{uploadStep > 1 ? <CheckCircle2 size={16} /> : '1'}</div>
                <div className="step-text">Fichier PDF</div>
              </div>
              <div className="step-line" />
              <div className={`step-item ${uploadStep >= 2 ? 'active' : ''} ${uploadStep > 2 ? 'completed' : ''}`}>
                <div className="step-number">{uploadStep > 2 ? <CheckCircle2 size={16} /> : '2'}</div>
                <div className="step-text">Extraction IA</div>
              </div>
              <div className="step-line" />
              <div className={`step-item ${uploadStep >= 3 ? 'active' : ''}`}>
                <div className="step-number">3</div>
                <div className="step-text">Finalisation</div>
              </div>
            </div>

            <div className="section-card upload-card" style={{ padding: '35px' }}>
              <h3 style={{ margin: '0 0 10px 0' }}>
                <UploadCloud size={20} color="var(--primary-navy)" />
                <span>Importation Automatisée par Intelligence Artificielle</span>
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px', lineHeight: '1.6', marginBottom: '25px' }}>
                Faites glisser votre catalogue PDF de composants. Notre modèle Gemini extrait automatiquement les caractéristiques, prix, codes produits et catégories, puis les insère ou met à jour de façon intelligente dans la base de données.
              </p>

              {uploadStep === 2 ? (
                <div className="upload-processing-view" style={{ textAlign: 'center', padding: '30px 10px' }}>
                  <Loader2 size={42} className="spinner-icon" style={{ animation: 'spin 1.5s linear infinite', color: '#3a86ff', margin: '0 auto 20px' }} />
                  <h4 style={{ margin: '0 0 8px 0', fontSize: '16px', fontWeight: '600' }}>Analyse et extraction IA en cours</h4>
                  <p className="upload-stage-log" style={{ fontSize: '13px', color: 'var(--text-secondary)', fontStyle: 'italic', minHeight: '20px' }}>
                    {uploadStage}
                  </p>
                  <div className="processing-bar-container" style={{ height: '6px', width: '100%', backgroundColor: 'var(--border-color)', borderRadius: '3px', marginTop: '20px', overflow: 'hidden', position: 'relative' }}>
                    <div className="processing-bar-fill" style={{ height: '100%', width: '60%', background: 'linear-gradient(90deg, #3a86ff, #0072ff)', borderRadius: '3px', animation: 'pulse 1.5s ease-in-out infinite' }} />
                  </div>
                </div>
              ) : uploadStep === 3 ? (
                <div className="upload-success-view" style={{ textAlign: 'center', padding: '30px 10px' }}>
                  <CheckCircle2 size={52} color="#10b981" style={{ margin: '0 auto 15px' }} />
                  <h4 style={{ margin: '0 0 8px 0', fontSize: '18px', fontWeight: '700', color: '#10b981' }}>Importation Réussie !</h4>
                  <p style={{ fontSize: '14px', color: 'var(--text-secondary)', margin: '0 0 20px 0' }}>
                    Les données du catalogue ont été extraites et synchronisées dans MySQL.
                  </p>
                  <span style={{ fontSize: '12px', color: '#94a3b8' }}>Redirection vers votre inventaire...</span>
                </div>
              ) : (
                <form onSubmit={handleAIUploadSubmit}>
                  <div 
                    onDragEnter={handleDrag}
                    onDragOver={handleDrag}
                    onDragLeave={handleDrag}
                    onDrop={handleDrop}
                    className={`drop-zone ${dragActive ? 'drag-active' : ''} ${file ? 'has-file' : ''}`}
                    style={{
                      border: dragActive ? '2px solid #3a86ff' : file ? '2px solid #10b981' : '2px dashed #cbd5e1',
                      borderRadius: '12px',
                      padding: '50px 20px',
                      textAlign: 'center',
                      cursor: 'pointer',
                      backgroundColor: dragActive ? 'rgba(58, 134, 255, 0.05)' : file ? 'rgba(16, 185, 129, 0.03)' : 'var(--bg-main)',
                      transition: 'all 0.2s ease-in-out',
                      outline: 'none',
                      marginBottom: '24px'
                    }}
                  >
                    <input type="file" accept=".pdf" id="file-input-dash" onChange={handleFileChange} style={{ display: 'none' }} />
                    <label htmlFor="file-input-dash" style={{ cursor: 'pointer', display: 'block' }}>
                      {file ? (
                        <FileText size={52} color="#10b981" style={{ margin: '0 auto 15px' }} />
                      ) : (
                        <UploadCloud size={52} color={dragActive ? '#3a86ff' : '#a0aec0'} style={{ margin: '0 auto 15px' }} />
                      )}
                      <span style={{ display: 'block', fontWeight: '600', color: 'var(--text-primary)', fontSize: '15px' }}>
                        {file ? file.name : dragActive ? 'Déposez le document ici' : 'Sélectionnez ou déposez le catalogue PDF'}
                      </span>
                      <span style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginTop: '6px' }}>
                        {file ? `${(file.size / 1024 / 1024).toFixed(2)} Mo` : 'Formats acceptés : PDF uniquement'}
                      </span>
                    </label>
                  </div>

                  <div style={{ display: 'flex', gap: '12px' }}>
                    {file && (
                      <button 
                        type="button" 
                        className="btn btn-secondary"
                        onClick={() => setFile(null)}
                        disabled={uploadLoading}
                        style={{ flex: 1 }}
                      >
                        Annuler
                      </button>
                    )}
                    <button 
                      type="submit" 
                      className="btn btn-primary"
                      disabled={uploadLoading || !file}
                      style={{ flex: 2, display: 'flex', gap: '10px' }}
                    >
                      <UploadCloud size={18} />
                      <span>Lancer l'importation IA</span>
                    </button>
                  </div>
                </form>
              )}
            </div>

            <div className="info-box-catalogue" style={{ marginTop: '20px', padding: '20px', backgroundColor: 'rgba(29, 53, 87, 0.03)', border: '1px solid var(--border-color)', borderRadius: '12px' }}>
              <h5 style={{ margin: '0 0 10px 0', fontSize: '13.5px', fontWeight: '600', color: 'var(--primary-navy)' }}>💡 Fonctionnement de l'importation IA</h5>
              <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '12.5px', color: 'var(--text-secondary)', lineHeight: '1.7' }}>
                <li><strong>Lecture intelligente :</strong> Le modèle Gemini extrait dynamiquement les références et les caractéristiques techniques.</li>
                <li><strong>Mise à jour Intelligente :</strong> Si un code produit existe déjà, ses stocks et prix sont actualisés. Sinon, un nouvel article est inséré.</li>
                <li><strong>Catégorisation automatique :</strong> Crée automatiquement les catégories correspondantes en base de données.</li>
              </ul>
            </div>
          </div>
        )}

        {/* CRUD Tab Content — iframe-like panel */}
        {activeTab === 'crud' && (
          <div style={{
            border: '2px solid #e2e8f0',
            borderRadius: '12px',
            overflow: 'hidden',
            boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
            height: 'calc(100vh - 160px)',
            display: 'flex',
            flexDirection: 'column',
            background: '#f8fafc',
          }}>
            <InventoryCRUD />
          </div>
        )}

      </main>

      {/* Add Product Modal */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Ajouter un Nouveau Produit</h3>
              <button className="modal-close-btn" onClick={() => setShowAddModal(false)}>
                <X size={18} />
              </button>
            </div>
            
            <form onSubmit={handleCreateProduct}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="form-group">
                    <label>Code Produit *</label>
                    <input 
                      type="text" 
                      name="prod_code"
                      value={formFields.prod_code}
                      onChange={handleFormFieldChange}
                      required 
                      placeholder="Ex: RAM-DDR4-8G"
                    />
                  </div>
                  
                  <div className="form-group">
                    <label>Nom du Produit *</label>
                    <input 
                      type="text" 
                      name="prod_name"
                      value={formFields.prod_name}
                      onChange={handleFormFieldChange}
                      required 
                      placeholder="Ex: Corsair Vengeance LPX"
                    />
                  </div>

                  <div className="form-group">
                    <label>Code Catégorie *</label>
                    <input 
                      type="text" 
                      name="cat_code"
                      value={formFields.cat_code}
                      onChange={handleFormFieldChange}
                      required 
                      placeholder="Ex: COMP"
                    />
                  </div>

                  <div className="form-group">
                    <label>Nom Catégorie *</label>
                    <input 
                      type="text" 
                      name="cat_name"
                      value={formFields.cat_name}
                      onChange={handleFormFieldChange}
                      required 
                      placeholder="Ex: Composants"
                    />
                  </div>

                  <div className="form-group">
                    <label>Prix (€) *</label>
                    <input 
                      type="number" 
                      step="0.01"
                      name="price"
                      value={formFields.price}
                      onChange={handleFormFieldChange}
                      required 
                      placeholder="0.00"
                    />
                  </div>

                  <div className="form-group">
                    <label>Quantité en Stock *</label>
                    <input 
                      type="number" 
                      name="stock_qty"
                      value={formFields.stock_qty}
                      onChange={handleFormFieldChange}
                      required 
                      placeholder="0"
                    />
                  </div>

                  <div className="form-group">
                    <label>Spécification 1</label>
                    <input 
                      type="text" 
                      name="spec_1"
                      value={formFields.spec_1}
                      onChange={handleFormFieldChange}
                      placeholder="Ex: 8 Go"
                    />
                  </div>

                  <div className="form-group">
                    <label>Spécification 2</label>
                    <input 
                      type="text" 
                      name="spec_2"
                      value={formFields.spec_2}
                      onChange={handleFormFieldChange}
                      placeholder="Ex: 3200 MHz"
                    />
                  </div>
                </div>
              </div>
              
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddModal(false)}>
                  Fermer
                </button>
                <button type="submit" className="btn btn-primary">
                  Enregistrer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Product Modal */}
      {showEditModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Modifier le Produit</h3>
              <button className="modal-close-btn" onClick={() => setShowEditModal(false)}>
                <X size={18} />
              </button>
            </div>
            
            <form onSubmit={handleUpdateProduct}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="form-group">
                    <label>Code Produit *</label>
                    <input 
                      type="text" 
                      name="prod_code"
                      value={formFields.prod_code}
                      onChange={handleFormFieldChange}
                      required 
                    />
                  </div>
                  
                  <div className="form-group">
                    <label>Nom du Produit *</label>
                    <input 
                      type="text" 
                      name="prod_name"
                      value={formFields.prod_name}
                      onChange={handleFormFieldChange}
                      required 
                    />
                  </div>

                  <div className="form-group">
                    <label>Code Catégorie *</label>
                    <input 
                      type="text" 
                      name="cat_code"
                      value={formFields.cat_code}
                      onChange={handleFormFieldChange}
                      required 
                    />
                  </div>

                  <div className="form-group">
                    <label>Nom Catégorie *</label>
                    <input 
                      type="text" 
                      name="cat_name"
                      value={formFields.cat_name}
                      onChange={handleFormFieldChange}
                      required 
                    />
                  </div>

                  <div className="form-group">
                    <label>Prix (€) *</label>
                    <input 
                      type="number" 
                      step="0.01"
                      name="price"
                      value={formFields.price}
                      onChange={handleFormFieldChange}
                      required 
                    />
                  </div>

                  <div className="form-group">
                    <label>Quantité en Stock *</label>
                    <input 
                      type="number" 
                      name="stock_qty"
                      value={formFields.stock_qty}
                      onChange={handleFormFieldChange}
                      required 
                    />
                  </div>

                  <div className="form-group">
                    <label>Spécification 1</label>
                    <input 
                      type="text" 
                      name="spec_1"
                      value={formFields.spec_1}
                      onChange={handleFormFieldChange}
                    />
                  </div>

                  <div className="form-group">
                    <label>Spécification 2</label>
                    <input 
                      type="text" 
                      name="spec_2"
                      value={formFields.spec_2}
                      onChange={handleFormFieldChange}
                    />
                  </div>
                </div>
              </div>
              
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowEditModal(false)}>
                  Annuler
                </button>
                <button type="submit" className="btn btn-primary">
                  Enregistrer les modifications
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toast Alert System overlay */}
      <div className="toast-container">
        {toasts.map(toast => (
          <div className={`toast ${toast.type}`} key={toast.id}>
            {toast.type === 'success' && <CheckCircle2 size={18} color="#10b981" />}
            {toast.type === 'error' && <AlertCircle size={18} color="#ef4444" />}
            {toast.type === 'info' && <Loader2 size={18} style={{ animation: 'spin 1.5s linear' }} color="#3b82f6" />}
            <div className="toast-message-box">
              <div className="toast-title">{toast.title}</div>
              <div className="toast-desc">{toast.message}</div>
            </div>
            <button className="toast-close-btn" onClick={() => removeToast(toast.id)}>
              <X size={14} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}