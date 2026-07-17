const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
    // 1. Get token from the request header
    const token = req.header('Authorization')?.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: "Access denied. No token provided." });
    }

    try {
        // 2. Verify token using your secret key
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');
        req.user = decoded; // Store user details in the request object
        next(); // Move to the next function
    } catch (err) {
        res.status(401).json({ message: "Invalid or expired token." });
    }
};