const validatePlayer = (req, res, next) => {
    const gameId = req.body.gameId;

    if (!gameId) {
        return res.status(400).json({ 
            message: "Required data is missing" 
        });
    }

    next(); 
};

export default { validatePlayer };