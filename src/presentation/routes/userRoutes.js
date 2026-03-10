import { Router } from 'express';
import { userController } from '../../data/config/container.js';
import middleware from '../middlewares/auth.js';
import userMiddleware from '../middlewares/userRequest.js';

const router = Router();

router.post('/user/register', middleware.validateNotEmpty, userMiddleware.validateUser, userController.createUser);
router.post('/user/login', middleware.validateNotEmpty, userMiddleware.validateLogin, userController.login)
router.post('/user/logout', middleware.validateNotEmpty, middleware.authenticateToken, userController.logout)
router.get('/user/profile', middleware.validateNotEmpty, middleware.authenticateToken, userController.getProfile)

export default router;