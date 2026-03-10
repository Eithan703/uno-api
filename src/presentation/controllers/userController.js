export const createUserController = (userService) => {

    const createUser = async (req, res) =>{
        const data = req.body;
        let result = await userService.registerNewUser(data);
        return result.fold(
            (error) => {
                res.status(error.statusCode || 500).json({ 
                    error: error.message 
                });
            },
            (newUser) => {
                res.status(201).json({
                    message: "User registered successfully",
                    id: newUser.id
                });
            }
        )  
    };

    const login = async (req, res) =>{
        const username = req.body.username;
        const password = req.body.password
        let result = await userService.login(username, password);
        return result.fold(
            (error) => {
                res.status(error.statusCode || 500).json({ 
                    error: error.message 
                });
            },
            (token) => {
                res.status(200).json({
                    access_token: token
                });
            }
        )  
    };

    const logout = async (req, res) =>{
        const userId = req.user.id;
        const token = req.body.access_token;
        let result = await userService.logout(userId, token);
        return result.fold(
            (error) => {
                res.status(error.statusCode || 500).json({ 
                    error: error.message 
                });
            },
            (data) => {
                res.status(200).json({data});
            }
        )
    };

    const getProfile = async (req, res) => {
        const userId = req.user.id;
        let result = await userService.getUserProfileById(userId);
        return result.fold(
            (error) => {
                res.status(error.statusCode || 500).json({ 
                    error: error.message 
                });
            },
            (user) => {
                res.status(200).json({
                    id: user.id,
                    username: user.username,
                    status: user.status,
                    age: user.age,
                    email: user.email
                });
            }
        )
    };

    return{
        createUser, login, logout, getProfile
    }
}