const validateCard = (req, res, next) => {
    const { color, value, gameId, playerId} = req.body;

    if (!color || !value || !gameId || !playerId) {
        return res.status(400).json({ 
            message: "Required data is missing" 
        });
    }
    next(); 
};

export default { validateCard };