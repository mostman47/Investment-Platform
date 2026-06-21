import { StockData } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const MOCK_DATA: StockData[] = [
  { symbol: 'AAPL',    name: 'Apple Inc.',             price: 213.55, change: 2.30,  changePercent: 1.09,  currency: 'USD', exchange: 'NASDAQ', lastUpdated: new Date().toISOString() },
  { symbol: 'MSFT',    name: 'Microsoft Corporation',  price: 449.20, change: -1.80, changePercent: -0.40, currency: 'USD', exchange: 'NASDAQ', lastUpdated: new Date().toISOString() },
  { symbol: 'SHOP.TO', name: 'Shopify Inc.',           price: 138.60, change: 1.15,  changePercent: 0.84,  currency: 'CAD', exchange: 'TSX',    lastUpdated: new Date().toISOString() },
  { symbol: 'CNQ.TO',  name: 'Canadian Natural Res.',  price: 43.22,  change: -0.38, changePercent: -0.87, currency: 'CAD', exchange: 'TSX',    lastUpdated: new Date().toISOString() },
  { symbol: 'NVDA',    name: 'NVIDIA Corporation',     price: 138.85, change: 4.20,  changePercent: 3.12,  currency: 'USD', exchange: 'NASDAQ', lastUpdated: new Date().toISOString() },
];

export async function fetchStocks(symbols: string[]): Promise<StockData[]> {
  try {
    const res = await fetch(`${API_URL}/api/stocks?symbols=${symbols.join(',')}`);
    if (!res.ok) throw new Error('API error');
    return await res.json();
  } catch {
    return MOCK_DATA.filter(s => symbols.includes(s.symbol));
  }
}
