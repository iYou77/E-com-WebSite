import React, { useState } from 'react';
import axios from 'axios';

export default function AuthForm({ isSignUpInit, onLoginSuccess }) {
    const [viewState, setViewState] = useState(isSignUpInit ? 'signup' : 'login');
    const [message, setMessage] = useState('');
    const [recoveryInput, setRecoveryInput] = useState('');
    const [formData, setFormData] = useState({
        username: '', email: '', password: '',
        first_name: '', last_name: '', phone_number: '',
        date_of_birth: '', location: 'Tunis'
    });

    const governorates = [
        'Ariana', 'Beja', 'Ben Arous', 'Bizerte', 'Gabes', 'Gafsa',
        'Jendouba', 'Kairouan', 'Kasserine', 'Kebili', 'Kef', 'Mahdia',
        'Manouba', 'Medenine', 'Monastir', 'Nabeul', 'Sfax', 'Sidi Bouzid',
        'Siliana', 'Sousse', 'Tataouine', 'Tozeur', 'Tunis', 'Zaghouan'
    ];

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');

        // 1. Handle Account Recovery
        if (viewState === 'recover') {
            try {
                const res = await axios.post('http://localhost:5000/api/auth/recover', { identity: recoveryInput });
                setMessage(res.data.message);
            } catch (err) {
                setMessage(err.response?.data?.message || 'Erreur lors de la récupération.');
            }
            return;
        }

        // 2. Handle Login / Registration
        // Automatically convert 'signup' view state string to the 'register' API route string
        const targetEndpoint = viewState === 'signup' ? 'register' : 'login';

        try {
            const response = await axios.post(`http://localhost:5000/api/auth/${targetEndpoint}`, formData);
            setMessage(response.data.message || 'Opération réussie !');
            
            if (viewState === 'login' && response.data.success) {
                onLoginSuccess(response.data.user);
            }
        } catch (err) {
            setMessage(err.response?.data?.message || 'Une erreur est survenue.');
        }
    };

    return (
        <div style={{ maxWidth: '450px', margin: '50px auto', padding: '30px', background: '#fff', borderRadius: '12px', boxShadow: '0 10px 25px rgba(29, 53, 87, 0.1)', border: '1px solid #e2e8f0' }}>
            <h2 style={{ color: '#1d3557', marginBottom: '20px', textAlign: 'center' }}>
                {viewState === 'signup' && 'Créer un compte'}
                {viewState === 'login' && 'Connexion'}
                {viewState === 'recover' && 'Récupération de compte'}
            </h2>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {viewState === 'recover' ? (
                    <input type="text" placeholder="Email ou Numéro de Téléphone" required style={{ padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                        onChange={e => setRecoveryInput(e.target.value)} />
                ) : (
                    <>
                        <input type="email" placeholder="Adresse Email" required style={{ padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                            onChange={e => setFormData({ ...formData, email: e.target.value })} />

                        <input type="password" placeholder="Mot de passe" required style={{ padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                            onChange={e => setFormData({ ...formData, password: e.target.value })} />
                    </>
                )}

                {viewState === 'signup' && (
                    <>
                        <input type="text" placeholder="Nom d'utilisateur" required style={{ padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                            onChange={e => setFormData({ ...formData, username: e.target.value })} />
                        <input type="text" placeholder="Prénom" required style={{ padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                            onChange={e => setFormData({ ...formData, first_name: e.target.value })} />
                        <input type="text" placeholder="Nom" required style={{ padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                            onChange={e => setFormData({ ...formData, last_name: e.target.value })} />
                        <input type="tel" placeholder="Numéro de Téléphone" required style={{ padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                            onChange={e => setFormData({ ...formData, phone_number: e.target.value })} />
                        <input type="date" required style={{ padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                            onChange={e => setFormData({ ...formData, date_of_birth: e.target.value })} />

                        <select style={{ padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }} value={formData.location} onChange={e => setFormData({ ...formData, location: e.target.value })}>
                            {governorates.map(gov => <option key={gov} value={gov}>{gov}</option>)}
                        </select>
                    </>
                )}

                <button type="submit" style={{ backgroundColor: '#1d3557', color: '#fff', padding: '12px', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', marginTop: '10px' }}>
                    {viewState === 'signup' && "S'inscrire"}
                    {viewState === 'login' && "Se Connecter"}
                    {viewState === 'recover' && "Récupérer mon compte"}
                </button>
            </form>

            {message && <p style={{ textAlign: 'center', marginTop: '15px', color: '#00a8e8', fontWeight: '500' }}>{message}</p>}

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px', fontSize: '13px' }}>
                {viewState !== 'login' && (
                    <span style={{ color: '#64748b', cursor: 'pointer' }} onClick={() => { setViewState('login'); setMessage(''); }}>
                        Connexion
                    </span>
                )}
                {viewState !== 'signup' && (
                    <span style={{ color: '#64748b', cursor: 'pointer' }} onClick={() => { setViewState('signup'); setMessage(''); }}>
                        Créer un compte
                    </span>
                )}
                {viewState !== 'recover' && (
                    <span style={{ color: '#e63946', cursor: 'pointer', fontWeight: '500' }} onClick={() => { setViewState('recover'); setMessage(''); }}>
                        Mot de passe oublié ?
                    </span>
                )}
            </div>
        </div>
    );
}