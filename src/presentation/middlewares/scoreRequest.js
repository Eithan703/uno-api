const validateScore = (req, res, next) => {
    const { playerId, gameId, score} = req.body;

    if (!playerId || !gameId) {
        return res.status(400).json({ 
            message: "Required data is missing" 
        });
    }

    if(score <= 0){
        return res.status(400).json({ 
            message: "Enter a valid score" 
        });
    }
    next(); 
};

export default { validateScore };