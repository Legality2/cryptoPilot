
import type { CryptoAsset } from '@/types/crypto';

// This list defines the cryptocurrencies the application will support and attempt to fetch data for.
// `displaySymbol` is used for UI and Alpaca orders (e.g., "BTC/USD").
// `alpacaSymbol` is used for Alpaca data APIs like snapshots (e.g., "BTCUSD").
export const SUPPORTED_CRYPTO_ASSETS: CryptoAsset[] = [
  {
    id: 'BTC/USD', // Internal ID
    name: 'Bitcoin',
    symbol: 'BTC',
    displaySymbol: 'BTC/USD',
    alpacaSymbol: 'BTCUSD',
    logoUrl: 'https://picsum.photos/seed/bitcoin/32/32',
  },
  {
    id: 'ETH/USD',
    name: 'Ethereum',
    symbol: 'ETH',
    displaySymbol: 'ETH/USD',
    alpacaSymbol: 'ETHUSD',
    logoUrl: 'https://picsum.photos/seed/ethereum/32/32',
  },
  {
    id: 'SOL/USD',
    name: 'Solana',
    symbol: 'SOL',
    displaySymbol: 'SOL/USD',
    alpacaSymbol: 'SOLUSD',
    logoUrl: 'https://picsum.photos/seed/solana/32/32',
  },
  {
    id: 'DOGE/USD',
    name: 'Dogecoin',
    symbol: 'DOGE',
    displaySymbol: 'DOGE/USD',
    alpacaSymbol: 'DOGEUSD',
    logoUrl: 'https://picsum.photos/seed/dogecoin/32/32',
  },
  {
    id: 'ADA/USD',
    name: 'Cardano',
    symbol: 'ADA',
    displaySymbol: 'ADA/USD',
    alpacaSymbol: 'ADAUSD',
    logoUrl: 'https://picsum.photos/seed/cardano/32/32',
  },
];

// This can represent a target starting balance for P/L calculations,
// but actual cash will be fetched from Alpaca.
export const SIMULATED_INITIAL_BALANCE = 10000;
