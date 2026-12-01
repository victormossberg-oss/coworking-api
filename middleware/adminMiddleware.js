export const requireAdmin = (req, res, next) => {
    // Kontrollera om användaren är administratör
    if (req.user.role !== "Admin") {
        return res.status(403).json({
            message: "Access denied. Admin privileges required."
        });
    }

    // Användaren är Admin – gå vidare
    next();
};