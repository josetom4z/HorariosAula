import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import professorRoutes from './routes/professorRoutes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
  res.json({
    message: 'API da Escola do Chavito - Professor Girafales',
    version: '1.0.0',
    endpoints: {
      professorHours: '/api/professors/hours',
      roomSchedules: '/api/professors/rooms/schedules',
      availableTimeSlots: '/api/professors/rooms/available'
    }
  });
});

app.use('/api/professors', professorRoutes);

app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint não encontrado'
  });
});

app.use((error: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', error);
  res.status(500).json({
    success: false,
    message: 'Erro interno do servidor',
    error: process.env.NODE_ENV === 'development' ? error.message : undefined
  });
});

export default app;
