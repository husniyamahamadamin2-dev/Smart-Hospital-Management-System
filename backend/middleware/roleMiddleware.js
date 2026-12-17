
// Check user role and allow access
const authorizeRoles = (...roles) => {
    return (req, res, next) => {

        // Check whether user is logged in
        if (!req.user) {
            return res.status(401).json({
                message: "Not authorized. Please login first."
            });
        }

        // Check whether user has permission
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                message: "Access denied. You do not have permission."
            });
        }

        // Allow access
        next();
    };
};

module.exports = { authorizeRoles };
