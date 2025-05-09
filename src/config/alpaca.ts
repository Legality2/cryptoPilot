
import Alpaca from '@alpacahq/alpaca-trade-api';

if (!process.env.ALPACA_API_KEY_ID || !process.env.ALPACA_SECRET_KEY) {
  throw new Error('Alpaca API Key ID and Secret Key must be set in .env');
}

const alpaca = new Alpaca({
  keyId: process.env.ALPACA_API_KEY_ID,
  secretKey: process.env.ALPACA_SECRET_KEY,
  paper: true, // Use paper trading
  baseUrl: 'https://paper-api.alpaca.markets', // Explicitly set paper trading URL
});

export default alpaca;
