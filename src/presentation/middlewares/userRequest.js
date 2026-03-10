const validateUser = (req, res, next) => {
    const { username, age, email, password} = req.body;

    if (!username || !age || !email || !password) {
        return res.status(400).json({ 
            message: "Required data is missing" 
        });
    }
    next(); 
};

const validateLogin = (req, res, next) => {
    const { username, password} = req.body;

    if (!username || !password) {
        return res.status(400).json({ 
            message: "Required data is missing" 
        });
    }
    next(); 
};


export default { validateUser, validateLogin };