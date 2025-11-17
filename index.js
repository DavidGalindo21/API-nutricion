import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.js';
import datosRouter from './routes/datosRouter.js';
import recetasRouter from './routes/recetasRouter.js';
import userDatos from './routes/userRouter.js';

dotenv.config();
const app = express();

app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/datos', datosRouter);
app.use('/api/recetas', recetasRouter);
app.use('/api/user', userDatos);

app.get('/', (req, res) => {
    res.send('API funcionando correctamente');
})


const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servidor corriendo en puerto ${PORT}`));
