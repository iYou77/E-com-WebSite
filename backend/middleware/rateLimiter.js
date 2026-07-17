const rateLimit = require('express-rate-limit');

// Strict limiter for authentication (Login / Register)
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes window
    max: 10, // Limit each IP to 10 login/register requests per window
    message: {
        message: "Trop de tentatives de connexion. Veuillez réessayer dans 15 minutes."
    },
    standardHeaders: true, // Return rate limit info in headers
    legacyHeaders: false, 
});

module.exports = { authLimiter };