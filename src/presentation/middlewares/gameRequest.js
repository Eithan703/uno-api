const validateGame = (req, res, next) => {
    const { name, rules, maxPlayers} = req.body;

    if (!name || !rules || !maxPlayers) {
        return res.status(400).json({ 
            message: "Required data is missing" 
        });
    }

    if(maxPlayers <= 0){
        return res.status(400).json({ 
            message: "A minimum of 1 player is required." 
        });
    }
    next(); 
};

export default { validateGame };