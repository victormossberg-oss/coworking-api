import jwt from "jsonwebtoken";

export const requireAuth = (req, res, next) => {
    // Hämta Authorization-headern
    const authHeader = req.headers.authorization;

    // Kontrollera att token finns
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Access denied. No token provided."
        });
    }

    // Plocka ut själva token
    const token = authHeader.split(" ")[1];

    try {
        // Verifiera token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Spara användarinformationen på request
        req.user = decoded;

        // Gå vidare till nästa steg
        next();

    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired token."
        });
    }
};