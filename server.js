import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import pino from 'pino';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const logger = pino({
  level: process.env.NODE_ENV === 'production' ? 'info' : 'debug'
});

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
// Serve static files from src directory (CSS, JS)
app.use(express.static(path.join(__dirname, 'src')));

// Serve data files from public directory
app.use('/data', express.static(path.join(__dirname, 'public', 'data')));

app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path}`);
  next();
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'src', 'index.html'));
});

app.get('/test', (req, res) => {
  res.sendFile(path.join(__dirname, 'src', 'test.html'));
});

app.get('/simple', (req, res) => {
  res.sendFile(path.join(__dirname, 'src', 'rewards-basic.html'));
});

app.get('/working', (req, res) => {
  res.sendFile(path.join(__dirname, 'src', 'rewards-dashboard.html'));
});

app.get('/data/transactions.json', async (req, res) => {
  try {
    const transactionsPath = path.join(__dirname, 'public', 'data', 'transactions.json');
    logger.info(`Serving transactions from: ${transactionsPath}`);
    
    const fs = await import('fs');
    if (!fs.existsSync(transactionsPath)) {
      logger.error(`Transactions file not found at: ${transactionsPath}`);
      return res.status(404).json({ error: 'Transactions file not found' });
    }
    
    logger.info('Transactions file found, serving...');
    res.sendFile(transactionsPath);
  } catch (error) {
    logger.error(`Error serving transactions: ${error.message}`);
    res.status(500).json({ error: 'Failed to load transactions' });
  }
});

app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

app.get('/test-data', async (req, res) => {
  try {
    const transactionsPath = path.join(__dirname, 'public', 'data', 'transactions.json');
    const fs = await import('fs');

    if (fs.existsSync(transactionsPath)) {
      const data = JSON.parse(fs.readFileSync(transactionsPath, 'utf8'));
      res.json({ 
        status: 'OK', 
        fileExists: true,
        customerCount: data.transactions ? new Set(data.transactions.map(t => t.customerId)).size : 0,
        transactionCount: data.transactions ? data.transactions.length : 0,
        sampleCustomer: data.transactions ? data.transactions[0] : null
      });
    } else {
      res.json({ 
        status: 'ERROR', 
        fileExists: false,
        error: 'Transactions file not found'
      });
    }
  } catch (error) {
    res.json({ 
      status: 'ERROR', 
      error: error.message 
    });
  }
});

app.use((err, req, res, next) => {
  logger.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  logger.info(`Server running on http://localhost:${PORT}`);
  logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
});
