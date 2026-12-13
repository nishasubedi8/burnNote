import jwt from"jsonwebtoken";
export async function auth(req, res, next) {
    const bearerToken = req.headers.authorization;
    const token = bearerToken.split(' ')[1];
    if (!token) {
        return res.status(401).json({ message: 'No token provided' });
    }
};
    module.exports = protectedRoute;