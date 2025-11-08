import express from 'express';
import dotenv from 'dotenv';
import { getDatos, login, register } from '../controllers/authController.js';
import { verifyToken } from '../middleware/auth.js';

dotenv.config();
const router = express.Router();

router.post('/register', register);

router.post('/login', login);

router.get('/datos', verifyToken, getDatos);

export default router;
