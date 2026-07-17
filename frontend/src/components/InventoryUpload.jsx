import React, { useState } from 'react';
import { Upload, FileText, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import axios from 'axios';

export default function InventoryUpload() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });
  const [dragActive, setDragActive] = useState(false);

  const handleFileChange = (e) => {
    if (e.target.files[0]) {
      setFile(e.target.files[0]);
      setStatus({ type: '', message: '' });
    }
  };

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
        setStatus({ type: '', message: '' });
      } else {
        setStatus({ type: 'error', message: 'Seuls les fichiers PDF sont acceptés.' });
      }
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      setStatus({ type: 'error', message: 'Veuillez sélectionner un fichier PDF.' });
      return;
    }

    const formData = new FormData();
    formData.append('inventoryPdf', file);

    setLoading(true);
    setStatus({ type: 'info', message: "L'IA SGTS analyse le document..." });

    try {
      // Fixed URL endpoint mismatch: changed from /api/products/ai-upload to /api/items/ai-upload
      const response = await axios.post('http://localhost:5000/api/items/ai-upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setStatus({ type: 'success', message: `${response.data.count} produits importés avec succès !` });
      setFile(null);
    } catch (error) {
      setStatus({ type: 'error', message: "Erreur lors du traitement du fichier par l'IA." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '600px', margin: '50px auto', fontFamily: '"Segoe UI", Roboto, sans-serif' }}>
      {/* Top Graphic Header inspired by the card angles */}
      <div style={{
        background: 'linear-gradient(135deg, #1d3557 0%, #3a86ff 100%)',
        padding: '30px',
        borderRadius: '12px 12px 0 0',
        position: 'relative',
        overflow: 'hidden',
        color: '#fff'
      }}>
        {/* Subtle geometric overlay effect */}
        <div style={{
          position: 'absolute', right: '-20px', bottom: '-40px', width: '150px', height: '150px',
          background: 'rgba(255, 255, 255, 0.1)', transform: 'rotate(45deg)'
        }} />
        
        {/* Mock Logo / Branding matching the card text layout */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            border: '2px solid #00a8e8', borderRadius: '50%', width: '40px', height: '40px',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '14px', letterSpacing: '1px'
          }}>
            SGTS
          </div>
          <div>
            <h2 style={{ margin: 0, fontSize: '20px', fontWeight: '600', letterSpacing: '0.5px' }}>SYSTEME GESTION DE STOCK</h2>
            <span style={{ fontSize: '11px', color: '#00a8e8', fontWeight: '700', letterSpacing: '1px' }}>TECHNICO-COMMERCIAL</span>
          </div>
        </div>
      </div>

      {/* Main Form Body */}
      <div style={{ backgroundColor: '#ffffff', borderRadius: '0 0 12px 12px', boxShadow: '0 10px 25px rgba(29, 53, 87, 0.1)', padding: '35px', border: '1px solid #e2e8f0', borderTop: 'none' }}>
        <h3 style={{ color: '#1d3557', margin: '0 0 10px 0', fontSize: '18px' }}>Importation Automatisée par IA</h3>
        <p style={{ color: '#64748b', fontSize: '13.5px', lineHeight: '1.6', marginBottom: '25px' }}>
          Glissez-déposez vos catalogues de composants ou fiches produits au format PDF. L'intelligence artificielle extrait automatiquement les données pour mettre à jour la base de données MySQL.
        </p>

        <form onSubmit={handleUpload}>
          <div 
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            style={{
              border: dragActive ? '2px solid #3a86ff' : file ? '2px solid #10b981' : '2px dashed #cbd5e1',
              borderRadius: '8px',
              padding: '45px 20px',
              textAlign: 'center',
              cursor: 'pointer',
              backgroundColor: dragActive ? '#eff6ff' : file ? '#f0fdf4' : '#ffffff',
              transition: 'all 0.2s ease-in-out',
              outline: 'none'
            }}
          >
            <input type="file" accept=".pdf" id="file-input" onChange={handleFileChange} style={{ display: 'none' }} />
            <label htmlFor="file-input" style={{ cursor: 'pointer', display: 'block' }}>
              {file ? (
                <FileText size={50} color="#10b981" style={{ margin: '0 auto 15px' }} />
              ) : (
                <Upload size={50} color={dragActive ? '#3a86ff' : '#a0aec0'} style={{ margin: '0 auto 15px' }} />
              )}
              <span style={{ display: 'block', fontWeight: '600', color: '#1d3557', fontSize: '15px' }}>
                {file ? file.name : dragActive ? 'Déposez le fichier ici !' : 'Sélectionnez ou déposez le catalogue PDF'}
              </span>
              <span style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginTop: '6px' }}>
                Fichiers d'inventaire uniquement
              </span>
            </label>
          </div>

          <button 
            type="submit" 
            disabled={loading || !file}
            style={{
              width: '100%',
              backgroundColor: loading || !file ? '#cbd5e1' : '#1d3557',
              color: '#ffffff',
              border: 'none',
              borderRadius: '6px',
              padding: '14px',
              fontSize: '15px',
              fontWeight: '600',
              marginTop: '25px',
              cursor: loading || !file ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px',
              boxShadow: !file || loading ? 'none' : '0 4px 12px rgba(29, 53, 87, 0.2)',
              transition: 'all 0.2s'
            }}
          >
            {loading && <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} />}
            {loading ? 'Analyse Documentaire IA...' : "Exécuter l'importation automatique"}
          </button>
        </form>

        {/* Status Alerts styled to match clean UI boxes */}
        {status.message && (
          <div style={{
            marginTop: '25px',
            padding: '14px 16px',
            borderRadius: '6px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            fontSize: '14px',
            fontWeight: '500',
            backgroundColor: status.type === 'success' ? '#f0fdf4' : status.type === 'error' ? '#fef2f2' : '#f0f9ff',
            color: status.type === 'success' ? '#166534' : status.type === 'error' ? '#991b1b' : '#0369a1',
            border: `1px solid ${status.type === 'success' ? '#bbf7d0' : status.type === 'error' ? '#fecaca' : '#bae6fd'}`
          }}>
            {status.type === 'success' && <CheckCircle2 size={18} color="#166534" />}
            {status.type === 'error' && <AlertCircle size={18} color="#991b1b" />}
            {status.type === 'info' && <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} />}
            <span>{status.message}</span>
          </div>
        )}
      </div>
    </div>
  );
}