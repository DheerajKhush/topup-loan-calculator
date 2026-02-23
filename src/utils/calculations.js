/**
 * Loan Calculation Utility Functions
 */

export const calculateMonthlyPayment = (principal, annualRate, months) => {
  const monthlyRate = annualRate / 100 / 12;
  
  if (monthlyRate === 0) {
    return Number((principal / months).toFixed(2));
  }
  
  const monthlyPayment =
    (principal * (monthlyRate * Math.pow(1 + monthlyRate, months))) /
    (Math.pow(1 + monthlyRate, months) - 1);
  
  return Number(monthlyPayment.toFixed(2));
};

export const calculateTotalAmount = (monthlyPayment, months) => {
  return Number((monthlyPayment * months).toFixed(2));
};

export const calculateTotalInterest = (totalAmount, principal) => {
  return Number((totalAmount - principal).toFixed(2));
};

export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};

export const calculateLoanDetails = (principal, annualRate, months) => {
  const monthlyPayment = calculateMonthlyPayment(principal, annualRate, months);
  const totalAmount = calculateTotalAmount(monthlyPayment, months);
  const totalInterest = calculateTotalInterest(totalAmount, principal);
  
  return {
    monthlyPayment,
    totalAmount,
    totalInterest,
    principal,
    annualRate,
    months,
  };
};

/**
 * Calculate SIP (Systematic Investment Plan) returns
 * P = monthly contribution
 * r = monthly return rate (annual rate / 12 / 100)
 * n = number of months
 * Formula: FV = P × [((1 + r)^n - 1) / r] × (1 + r)
 */
export const calculateSIPReturns = (monthlyContribution, annualReturn, months) => {
  if (!monthlyContribution || !months || annualReturn < 0) return null;
  
  const monthlyRate = annualReturn / 100 / 12;
  
  let futureValue;
  if (monthlyRate === 0) {
    futureValue = monthlyContribution * months;
  } else {
    futureValue = monthlyContribution * 
      (((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate) * (1 + monthlyRate));
  }
  
  const totalInvested = monthlyContribution * months;
  const gains = futureValue - totalInvested;
  
  return {
    futureValue: Math.round(futureValue),
    totalInvested: Math.round(totalInvested),
    gains: Math.round(gains),
    annualReturn,
    months,
    monthlyContribution: Math.round(monthlyContribution),
  };
};
