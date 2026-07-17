const { GoogleGenerativeAI } = require('@google/generative-ai');
const db = require('../config/db');

const ai = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// In-memory chat sessions per user (by session id header or ip)
const sessions = {};

exports.chat = async (req, res) => {
  try {
    const { message, sessionId } = req.body;
    if (!message) return res.status(400).json({ error: 'Message requis.' });

    const sid = sessionId || req.ip || 'default';

    // Fetch live product catalog for context
    const [products] = await db.query(`
      SELECT p.prod_name, p.prod_code, p.price, p.stock_qty, p.spec_1, p.spec_2, p.description, c.cat_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      ORDER BY p.id DESC
      LIMIT 60
    `);

    const catalogContext = products.map(p =>
      `- ${p.prod_name} (Code: ${p.prod_code}, Catégorie: ${p.cat_name || 'N/A'}, Prix: ${p.price} DT, Stock: ${p.stock_qty > 0 ? `${p.stock_qty} unités disponibles` : 'RUPTURE DE STOCK'}${p.spec_1 ? ', ' + p.spec_1 : ''}${p.spec_2 ? ', ' + p.spec_2 : ''}${p.description ? ', ' + p.description : ''})`
    ).join('\n');

    const systemPrompt = `Tu es un assistant commercial intelligent pour SGTS (Général Store - Tunisie). Tu parles français et arabe selon la préférence du client. Tu es sympathique, professionnel et concis.

CATALOGUE ACTUEL DES PRODUITS:
${catalogContext || 'Aucun produit disponible pour le moment.'}

TES MISSIONS:
1. Répondre aux questions sur la disponibilité des produits
2. Donner les prix en dinars tunisiens (DT)
3. Aider le client à trouver le bon produit selon ses besoins
4. Informer sur les ruptures de stock
5. Suggérer des alternatives si un produit est indisponible
6. Répondre en moins de 150 mots sauf si le client demande plus de détails

RÈGLES:
- Ne pas inventer des produits qui ne sont pas dans le catalogue
- Si tu ne sais pas, dis-le honnêtement
- Toujours être poli et professionnel
- Les prix sont en Dinars Tunisiens (DT)`;

    const model = ai.getGenerativeModel({ model: 'gemini-2.0-flash' });

    // Build or resume chat session
    if (!sessions[sid]) {
      sessions[sid] = { history: [] };
    }

    const chat = model.startChat({
      history: [
        {
          role: 'user',
          parts: [{ text: 'Contexte système: ' + systemPrompt }]
        },
        {
          role: 'model',
          parts: [{ text: 'Bonjour! Je suis l\'assistant SGTS. Comment puis-je vous aider aujourd\'hui? Je peux vous renseigner sur nos produits, leurs disponibilités et leurs prix.' }]
        },
        ...sessions[sid].history
      ]
    });

    const result = await chat.sendMessage(message);
    const reply = result.response.text();

    // Save to session history
    sessions[sid].history.push(
      { role: 'user', parts: [{ text: message }] },
      { role: 'model', parts: [{ text: reply }] }
    );

    // Trim history to last 20 exchanges to save tokens
    if (sessions[sid].history.length > 40) {
      sessions[sid].history = sessions[sid].history.slice(-40);
    }

    res.json({ reply, sessionId: sid });
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ error: 'Erreur du service chat. Réessayez.', details: error.message });
  }
};

// Clear session
exports.clearSession = async (req, res) => {
  const { sessionId } = req.body;
  if (sessionId && sessions[sessionId]) {
    delete sessions[sessionId];
  }
  res.json({ success: true });
};
