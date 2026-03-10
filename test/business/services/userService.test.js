import { createUserService } from '../../../src/business/services/userService.js';
import { USER_STATUS } from '../../../src/data/models/constants/userStatus.js';
import { jest } from '@jest/globals';
import Either from '../../../src/business/utils/either.js';

process.env.JWT_SECRET = 'test_secret';

describe('userService tests', () => {
    let mockUserRepository;
    let mockblackListService;
    let userService;

    beforeEach(() => {
        mockUserRepository = {
            create: jest.fn(),
            setUserStatus: jest.fn(),
            findByUserName: jest.fn(),
            updateById: jest.fn(),
            getById: jest.fn(),
            deleteById: jest.fn()
        };

        mockblackListService = {
            invalidateToken: jest.fn()
        };

        userService = createUserService(mockUserRepository, mockblackListService);
    });

    test('Register new user', async () => {
        const dataUser = {
            username: 'Eithan',
            age: 17,
            email: 'Eithan@gmail.com'
        }
        
        const newUser = {
            id: 1,
            username: 'Eithan',
            age: 17,
            email: 'Eithan@gmail.com',
            status: USER_STATUS.OFFLINE
        }

        mockUserRepository.findByUserName.mockResolvedValue(null); 
        mockUserRepository.create.mockResolvedValue(newUser);

        const result = await userService.registerNewUser(dataUser);
        
        expect(result.isSuccess).toBe(true);
        expect(result.value).toMatchObject(newUser);
    });

    test('It should return a "not found" error.', async () => {
        mockUserRepository.getById.mockResolvedValue(null);

        const result = await userService.getUserProfileById(1243);
        
        expect(result.isSuccess).toBe(false);
        expect(result.value).toEqual({ 
            message: 'User not found', 
            statusCode: 404 
        });
    });

    test('Log in successfully and receive a token', async () => {
        const username = 'Eithan';
        const password = 'Eithan123';

        const data = {
            id: 1,
            username: username,
            password: password
        }

        mockUserRepository.findByUserName.mockResolvedValue(data);
        mockUserRepository.setUserStatus.mockResolvedValue(true); 

        const result = await userService.login(username, password);
        
        expect(result.isSuccess).toBe(true);
        expect(typeof result.value).toBe('string');
    });

    test('Invalidate token and logout', async () => {
        const id = 12345;
        const token = 'afasf2c3qvas123';

        mockUserRepository.setUserStatus.mockResolvedValue(true);
        mockblackListService.invalidateToken.mockResolvedValue(Either.right(true));

        const result = await userService.logout(id, token);
        
        expect(result.isSuccess).toBe(true);
        expect(result.value.message).toBe('User logged out successfully');
    });

    test('Should return error if email format is invalid', async () => {
        const invalidUser = {
            username: 'Hacker',
            email: 'esto-no-es-un-email', 
            age: 20
        };

        const result = await userService.registerNewUser(invalidUser);
        
        expect(result.isSuccess).toBe(false);
        expect(result.value.message).toBe('Invalid email format');
    });

    test('Login fails with invalid credentials', async () => {
        const username = 'Eithan';
        const realPassword = 'password123';
        const wrongPassword = 'wrongPassword';

        const userFound = { 
            id: 1, 
            username: username, 
            password: realPassword 
        };
        mockUserRepository.findByUserName.mockResolvedValue(userFound);

        const result = await userService.login(username, wrongPassword);
        
        expect(result.isSuccess).toBe(false);
        expect(result.value.message).toBe('Invalid credentials');
    });

    test('Login fails if user does not exist', async () => {
        mockUserRepository.findByUserName.mockResolvedValue(null);

        const result = await userService.login('GhostUser', '12345');
        
        expect(result.isSuccess).toBe(false);
        expect(result.value.message).toBe('User not found');
    });

    test('setStatus throws error if user not found', async () => {
        mockUserRepository.setUserStatus.mockResolvedValue(null);

        const result = await userService.setStatus(999, USER_STATUS.ONLINE);
        
        expect(result.isSuccess).toBe(false);
        expect(result.value.message).toBe('User update error')
    });

    test('getUserProfileById should NOT return the password', async () => {
        const sensitiveUser = {
            id: 1,
            username: 'Eithan',
            password: 'SECRET_PASSWORD', 
            status: 'ONLINE',
            age: 20,
            email: 'e@mail.com'
        };
        mockUserRepository.getById.mockResolvedValue(sensitiveUser);

        const result = await userService.getUserProfileById(1);

        expect(result.value).not.toHaveProperty('password');
        expect(result.value).toHaveProperty('username', 'Eithan');
    });
});