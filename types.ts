
export enum CurrencyType {
  USD_CASH = 'USD_CASH',
  USD_OFFICIAL = 'USD_OFFICIAL',
  BS = 'BS'
}

export enum CalculationMethod {
  MARKUP = 'MARKUP',
  MARGIN = 'MARGIN'
}

export enum CostBase {
  USD_CASH = 'USD_CASH',
  USD_OFFICIAL = 'USD_OFFICIAL'
}

export interface CostItem {
  id: string;
  name: string;
  amount: number;
  currency: CurrencyType;
}

export interface DailyCalculation {
  id: string;
  date: string;
  officialRate: number;
  parallelRate: number;
  dozens: number;
  costs: CostItem[];
  markupPct: number;
  coveragePct: number;
  marginPct: number;
  method: CalculationMethod;
  costBase: CostBase;
  results: {
    totalCostBase: number;
    costPerDozen: number;
    targetPriceUsdCash: number;
    priceBsOfficial: number;
    priceBsParallel: number;
    usdOfficialEquiv: number;
    gapPct: number;
  };
}
