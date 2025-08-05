export interface Currency {
  code: string;
  name: string;
  symbol?: string;
  rate?: number;
}

export interface ExchangeRateResponse {
  result: string;
  conversion_rates: { [key: string]: number };
}