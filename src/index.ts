import app from './app';
import { pool } from './config/database';

const PORT = process.env.PORT || 3000;

const waitForDatabase = async (maxRetries = 30, delay = 2000) => {
  for (let i = 0; i < maxRetries; i++) {
    try {
      await pool.execute('SELECT 1');
      console.log('✅ Database connection established');
      return;
    } catch (error) {
      console.log(`⏳ Waiting for database... (attempt ${i + 1}/${maxRetries})`);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
  throw new Error('Database connection timeout');
};

const startServer = async () => {
  try {
    await waitForDatabase();
    
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📚 API da Escola do Chavito - Professor Girafales`);
      console.log(`🌐 http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
