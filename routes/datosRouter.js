import express from 'express';
import { verifyToken } from '../middleware/auth.js';
import { actualizarDatos, registerDatos } from '../controllers/datosController.js';

const router = express.Router();

router.post('/registerdatos',verifyToken, registerDatos)
router.put('/updatedatos',verifyToken, actualizarDatos)

export default router;