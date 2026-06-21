export interface StockData {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  volume?: number;
  marketCap?: number;
  fiftyTwoWeekHigh?: number;
  fiftyTwoWeekLow?: number;
  currency?: string;
  exchange?: string;
  lastUpdated: string;
  error?: boolean;
}

export interface Holding {
  symbol: string;
  shares: number;
  avgCost: number;
}
