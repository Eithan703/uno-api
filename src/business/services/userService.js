import jwt from 'jsonwebtoken';
import { USER_STATUS } from '../../data/models/constants/userStatus.js';
import Either from '../utils/either.js';

export const createUserService = (userRepository, blackListService) => {
    
    const getUserProfileById = async (Id) => {
        const user = await userRepository.getById(Id);
        if(!user){
            return Either.left({
                message: 'User not found',
                statusCode: 404
            });
        }
        const userProfile = {
            id: user.id,
            username: user.username,
            status: user.status,
            age: user.age,
            email: user.email
        };
        return Either.right(userProfile);
    }

    const registerNewUser = async (data) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(data.email)) {
            return Either.left({
                message: 'Invalid email format',
                statusCode: 400
            });
        }
        const user = await userRepository.findByUserName(data.username);
        if (user) {
            return Either.left({
                message: 'The user currently exists',
                statusCode: 400
            });
        }
        const newUser = await userRepository.create(data);
        return Either.right(newUser);
    }

    const updateById = async (id, data) => {
        const userUpdated = await userRepository.updateById(data, id); 
        if(!userUpdated){
            return Either.left({
                message: 'User update error',
                statusCode: 503
            });
        }
        return Either.right(userUpdated);
    }

    const deleteById = async (id) => {
        await userRepository.deleteById(id);
        return Either.right({
                message: 'Successfully deleted',
        });
    }

    const setStatus = async (id, status) => {
        const user = await userRepository.setUserStatus(id, status);
        if(!user){
            return Either.left({
                message: 'User update error',
                statusCode: 503
            });
        }
        return Either.right();
    }

    const login = async (username, password) => {
        const user = await userRepository.findByUserName(username);

        if(!user){
            return Either.left({
                message: 'User not found',
                statusCode: 404
            });
        }
        if (user.password !== password) {
            return Either.left({
                message: 'Invalid credentials',
                statusCode: 400
            });
        }

        const userUpdated = await userRepository.setUserStatus(user.id, USER_STATUS.ONLINE);
        if(!userUpdated){
            return Either.left({
                message: 'User update error',
                statusCode: 503
            });
        }
        const token = jwt.sign(
            { id: user.id, username: user.username },
            process.env.JWT_SECRET,             
            { expiresIn: '1h' }                
        );

        return Either.right(token);
    }

    const logout = async (id, token) => {
        const result = await Either.chain(
            async () => setStatus(id, USER_STATUS.OFFLINE),
            async () => blackListService.invalidateToken(token)
        );
        return result.map(() => ({
            message: 'User logged out successfully'
        }));
    }

    return {
        getUserProfileById, registerNewUser, setStatus,
        updateById, deleteById, login, logout
    }
}