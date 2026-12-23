import { describe, it, expect } from 'vitest';
import {
  calculateMonthlyPayment,
  calculateTotalAmount,
  calculateTotalInterest,
  calculateLoanDetails,
  calculateSIPReturns,
  formatCurrency,
} from './calculations';

// EMI = P*r*(1+r)^n / ((1+r)^n - 1), r = annual/1200.
// Reference values computed independently (hand calculation / spreadsheet PMT).
describe('calculateMonthlyPayment', () => {
  it('100,000 at 12% for 12 months is 8884.88', () => {
    // r = 0.01, 1.01^12 = 1.126825 -> 100000*0.01*1.126825/0.126825
    expect(calculateMonthlyPayment(100000, 12, 12)).toBeCloseTo(8884.88, 2);
  });

  it('1,000,000 at 10% for 120 months is 13215.07', () => {
    expect(calculateMonthlyPayment(1000000, 10, 120)).toBeCloseTo(13215.07, 2);
  });

  it('500,000 at 8.5% for 240 months is 4339.12', () => {
    expect(calculateMonthlyPayment(500000, 8.5, 240)).toBeCloseTo(4339.12, 2);
  });

  it('zero interest divides principal evenly', () => {
    expect(calculateMonthlyPayment(120000, 0, 12)).toBe(10000);
  });
});

describe('totals', () => {
  it('total amount is EMI times months', () => {
    expect(calculateTotalAmount(8884.88, 12)).toBeCloseTo(106618.56, 2);
  });

  it('total interest is total minus principal', () => {
    expect(calculateTotalInterest(106618.56, 100000)).toBeCloseTo(6618.56, 2);
  });

  it('calculateLoanDetails combines the pieces', () => {
    const d = calculateLoanDetails(100000, 12, 12);
    expect(d.monthlyPayment).toBeCloseTo(8884.88, 2);
    expect(d.totalAmount).toBeCloseTo(106618.56, 2);
    expect(d.totalInterest).toBeCloseTo(6618.56, 2);
    expect(d).toMatchObject({ principal: 100000, annualRate: 12, months: 12 });
  });
});

describe('calculateSIPReturns', () => {
  it('5,000/month at 12% for 12 months (annuity due) is 64,047', () => {
    // FV = 5000 * ((1.01^12 - 1)/0.01) * 1.01 = 64046.64
    const r = calculateSIPReturns(5000, 12, 12);
    expect(r.futureValue).toBe(64047);
    expect(r.totalInvested).toBe(60000);
    expect(r.gains).toBe(4047);
  });

  it('zero return gives no gains', () => {
    const r = calculateSIPReturns(1000, 0, 10);
    expect(r.futureValue).toBe(10000);
    expect(r.gains).toBe(0);
  });

  it('returns null for invalid input', () => {
    expect(calculateSIPReturns(0, 12, 12)).toBeNull();
    expect(calculateSIPReturns(1000, 12, 0)).toBeNull();
    expect(calculateSIPReturns(1000, -1, 12)).toBeNull();
  });
});

describe('formatCurrency', () => {
  it('formats USD with two decimals', () => {
    expect(formatCurrency(1234.5)).toBe('$1,234.50');
  });
});
