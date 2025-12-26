
import { CurrencyType, CostItem, CalculationMethod, CostBase } from './types';

export const formatCurrency = (val: number, currency: string = 'USD') => {
  return new Intl.NumberFormat('es-VE', {
    style: 'decimal',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(val) + (currency ? ` ${currency}` : '');
};

export const calculateLineCost = (
  item: CostItem,
  officialRate: number,
  parallelRate: number
) => {
  let usdCash = 0;
  let usdOff = 0;

  if (officialRate <= 0 || parallelRate <= 0) return { usdCash, usdOff };

  switch (item.currency) {
    case CurrencyType.USD_CASH:
      usdCash = item.amount;
      usdOff = item.amount;
      break;
    case CurrencyType.USD_OFFICIAL:
      usdOff = item.amount;
      const bsEquiv = item.amount * officialRate;
      usdCash = bsEquiv / parallelRate;
      break;
    case CurrencyType.BS:
      usdOff = item.amount / officialRate;
      usdCash = item.amount / parallelRate;
      break;
  }

  return { usdCash, usdOff };
};

export const exportToCSV = (data: any[], filename: string) => {
  if (!data || data.length === 0) return;
  
  const headers = Object.keys(data[0]).join(',');
  const rows = data.map(obj => 
    Object.values(obj).map(val => `"${val}"`).join(',')
  ).join('\n');
  
  const csvContent = "data:text/csv;charset=utf-8," + headers + "\n" + rows;
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", `${filename}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
