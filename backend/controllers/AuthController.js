const db = require('../config/db');
const bcrypt = require('bcryptjs');

// REGISTER USER (Forces standard user role)
exports.register = async (req, res) => {
    try {
        const { username, email, password, first_name, last_name, phone_number, date_of_birth, location } = req.body;

        if (!username || !email || !password || !first_name || !last_name || !phone_number || !date_of_birth || !location) {
            return res.status(400).json({ message: "Veuillez remplir tous les champs obligatoires." });
        }

        if (!email.includes('@') || !email.includes('.')) {
            return res.status(400).json({ message: "Format de l'adresse email invalide." });
        }

        if (password.length < 6) {
            return res.status(400).json({ message: "Le mot de passe doit contenir au moins 6 caractères." });
        }

        const [existingUsers] = await db.query('SELECT id FROM users WHERE email = ? OR username = ?', [email, username]);
        if (existingUsers.length > 0) {
            return res.status(400).json({ message: "L'adresse email ou le nom d'utilisateur est déjà utilisé." });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        // Forces role = 'user' and is_approved = 1 for immediate normal access
        await db.query(
            'INSERT INTO users (username, email, password, first_name, last_name, phone_number, date_of_birth, location, role, is_approved) VALUES (?, ?, ?, ?, ?, ?, ?, ?, "user", 1)',
            [username, email, hashedPassword, first_name, last_name, phone_number, date_of_birth, location]
        );

        res.status(201).json({ success: true, message: "Inscription réussie ! Vous pouvez vous connecter." });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// LOGIN USER
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: "Veuillez saisir votre email et mot de passe." });
        }

        const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        if (rows.length === 0) {
            return res.status(401).json({ message: "Aucun compte trouvé avec cette adresse email." });
        }

        const user = rows[0];

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: "Mot de passe incorrect." });
        }

        if (user.role === 'admin' && !user.is_approved) {
            return res.status(403).json({ message: "Votre accès Administrateur n'a pas encore été approuvé." });
        }

        res.status(200).json({
            success: true,
            message: "Connexion réussie !",
            user: { id: user.id, username: user.username, role: user.role, name: `${user.first_name} ${user.last_name}` }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ACCOUNT RECOVERY
exports.recoverAccount = async (req, res) => {
    try {
        const { identity } = req.body;
        if (!identity) {
            return res.status(400).json({ message: "Veuillez entrer votre email ou numéro de téléphone." });
        }

        const [rows] = await db.query('SELECT username FROM users WHERE email = ? OR phone_number = ?', [identity, identity]);
        if (rows.length === 0) {
            return res.status(404).json({ message: "Aucun compte correspondant trouvé." });
        }

        res.status(200).json({ success: true, message: "Un lien de réinitialisation a été envoyé." });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};