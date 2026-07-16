import express from 'express';
import cors from 'cors';
import health from './routes/health';
import auth from './routes/auth';
import leads from './routes/leads';
import dashboard from './routes/dashboard';
import crm from './routes/crm';
import products from './routes/products';
import customers from './routes/customers';
import users from './routes/users';
import conversations from './routes/conversations';
import followUps from './routes/followups';
import reports from './routes/reports';
import ai from './routes/ai';
import authMiddleware from './middleware/auth';
import { errorHandler } from './middleware/error';

const app = express();
app.use(cors());
app.use(express.json());

// Rutas públicas
app.use('/health', health);
app.use('/auth', auth);

// Rutas privadas (requieren JWT válido)
app.use('/leads', authMiddleware, leads);
app.use('/dashboard', authMiddleware, dashboard);
app.use('/crm', authMiddleware, crm);
app.use('/products', authMiddleware, products);
app.use('/customers', authMiddleware, customers);
app.use('/users', authMiddleware, users);
app.use('/conversations', authMiddleware, conversations);
app.use('/follow-ups', authMiddleware, followUps);
app.use('/reports', authMiddleware, reports);
app.use('/ai', authMiddleware, ai);

// Manejo centralizado de errores (siempre al final)
app.use(errorHandler);

export default app;
