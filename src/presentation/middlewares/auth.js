import Blacklist from '../../data/models/tokens/blackListModel.js';
import jwt from 'jsonwebtoken';

const validateId = (req, res, next) => {
    const {id} = req.params;
    if (!id) {
        return res.status(400).json({ 
            message: "The ID must be valid." 
        });
    }
    next();
};

const validateNotEmpty = (req, res, next) => {
    if (Object.keys(req.body).length === 0) {
        return res.status(400).json({ 
            message: "The body of the request cannot be empty." 
        });
    }
    next();
};

const authenticateToken = async (req, res, next) => {
    let token = req.headers['authorization'];

    if (token && token.startsWith('Bearer ')) {
        token = token.slice(7, token.length);
    }

    if (!token && req.body.access_token) {
        token = req.body.access_token;
    }

    if (!token) return res.sendStatus(401);

    try {
        const isBlacklisted = await Blacklist.findOne({ where: { token: req.body.access_token} });
        if (isBlacklisted) {
            return res.status(403).json({ error: "Token invalidated. Please login again." });
        }

        jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
            if (err) return res.sendStatus(403);
            req.user = user; 
            
            next(); 
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export default { validateId, validateNotEmpty, authenticateToken };