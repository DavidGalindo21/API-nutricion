import express from 'express';
import {verifyToken} from '../middleware/auth.js'
import { getUsers } from '../controllers/userController.js';

const router = express.Router();
router.get('/perfil', verifyToken, getUsers);

export default router;