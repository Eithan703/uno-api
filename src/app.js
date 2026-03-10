import express from 'express';
import gameRoutes from './presentation/routes/gameRoutes.js';
import cardsRoutes from './presentation/routes/cardsRoutes.js';
import playerRoutes from './presentation/routes/playerRoutes.js';
import scoreRoutes from './presentation/routes/scoreRoutes.js';
import userRoutes from './presentation/routes/userRoutes.js';
import apiMetricRoutes from './presentation/routes/apiMetricRoutes.js'
import errorLogger from './presentation/middlewares/errorLogger.js';
import responseLogger from './presentation/middlewares/responseLogger.js'

import { trackingApiMiddleware } from './data/config/container.js';

const app = express();

app.use(trackingApiMiddleware);
app.use(responseLogger);

app.use(express.json());
app.use('/api/v1', gameRoutes);
app.use('/api/v1', cardsRoutes);
app.use('/api/v1', playerRoutes);
app.use('/api/v1', scoreRoutes);
app.use('/api/v1', userRoutes);
app.use('/api/v1', apiMetricRoutes);

app.use(errorLogger);

export default app;