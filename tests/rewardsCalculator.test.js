import { 
  calculateRewardPoints, 
  calculateTotalRewardPoints, 
  calculateMonthlyRewardPoints,
  filterTransactionsByMonth,
  REWARD_CONSTANTS 
} from '../public/js/rewardsCalculator.js';

/**
 * Test suite for rewards calculator functionality
 */
describe('Rewards Calculator', () => {
  
  describe('REWARD_CONSTANTS', () => {
    test('should have correct constant values', () => {
      expect(REWARD_CONSTANTS.MIN_AMOUNT_FOR_POINTS).toBe(50);
      expect(REWARD_CONSTANTS.MAX_AMOUNT_FOR_SINGLE_POINTS).toBe(100);
      expect(REWARD_CONSTANTS.POINTS_PER_DOLLAR_UNDER_100).toBe(1);
      expect(REWARD_CONSTANTS.POINTS_PER_DOLLAR_OVER_100).toBe(2);
    });
  });

  describe('calculateRewardPoints - Positive Test Cases', () => {
    test('should calculate 0 points for transaction under $50', () => {
      expect(calculateRewardPoints(25.99)).toBe(0);
      expect(calculateRewardPoints(49.99)).toBe(0);
      expect(calculateRewardPoints(0)).toBe(0);
    });

    test('should calculate correct points for transaction between $50 and $100', () => {
      // $50 transaction = 0 points (50 - 50 = 0)
      expect(calculateRewardPoints(50)).toBe(0);
      
      // $75 transaction = 25 points (75 - 50 = 25)
      expect(calculateRewardPoints(75)).toBe(25);
      
      // $100 transaction = 50 points (100 - 50 = 50)
      expect(calculateRewardPoints(100)).toBe(50);
      
      // $99.99 transaction = 49 points (99.99 - 50 = 49.99, floored to 49)
      expect(calculateRewardPoints(99.99)).toBe(49);
    });

    test('should calculate correct points for transaction over $100', () => {
      // $120 transaction = 90 points (50 points for $50-$100 + 40 points for $100-$120)
      expect(calculateRewardPoints(120)).toBe(90);
      
      // $150 transaction = 150 points (50 points for $50-$100 + 100 points for $100-$150)
      expect(calculateRewardPoints(150)).toBe(150);
      
      // $200 transaction = 250 points (50 points for $50-$100 + 200 points for $100-$200)
      expect(calculateRewardPoints(200)).toBe(250);
    });

    test('should handle fractional values correctly', () => {
      // $67.50 transaction = 17.5 points, floored to 17
      expect(calculateRewardPoints(67.50)).toBe(17);
      
      // $125.75 transaction = 101.5 points, floored to 101
      expect(calculateRewardPoints(125.75)).toBe(101);
      
      // $199.99 transaction = 249.98 points, floored to 249
      expect(calculateRewardPoints(199.99)).toBe(249);
    });
  });

  describe('calculateRewardPoints - Negative Test Cases', () => {
    test('should return 0 for negative amounts', () => {
      expect(calculateRewardPoints(-10)).toBe(0);
      expect(calculateRewardPoints(-100)).toBe(0);
      expect(calculateRewardPoints(-999.99)).toBe(0);
    });

    test('should return 0 for non-numeric values', () => {
      expect(calculateRewardPoints('100')).toBe(0);
      expect(calculateRewardPoints(null)).toBe(0);
      expect(calculateRewardPoints(undefined)).toBe(0);
      expect(calculateRewardPoints({})).toBe(0);
      expect(calculateRewardPoints([])).toBe(0);
    });

    test('should return 0 for edge case amounts', () => {
      expect(calculateRewardPoints(49.999999)).toBe(0);
      expect(calculateRewardPoints(0.000001)).toBe(0);
    });
  });

  describe('calculateTotalRewardPoints - Positive Test Cases', () => {
    test('should calculate total points for multiple transactions', () => {
      const transactions = [
        { amount: 75 },   // 25 points
        { amount: 120 },  // 90 points
        { amount: 200 }   // 250 points
      ];
      expect(calculateTotalRewardPoints(transactions)).toBe(365);
    });

    test('should handle empty array', () => {
      expect(calculateTotalRewardPoints([])).toBe(0);
    });

    test('should handle single transaction', () => {
      const transactions = [{ amount: 150 }]; // 150 points
      expect(calculateTotalRewardPoints(transactions)).toBe(150);
    });

    test('should handle transactions with no points', () => {
      const transactions = [
        { amount: 25 },   // 0 points
        { amount: 45.99 } // 0 points
      ];
      expect(calculateTotalRewardPoints(transactions)).toBe(0);
    });
  });

  describe('calculateTotalRewardPoints - Negative Test Cases', () => {
    test('should return 0 for invalid input types', () => {
      expect(calculateTotalRewardPoints(null)).toBe(0);
      expect(calculateTotalRewardPoints(undefined)).toBe(0);
      expect(calculateTotalRewardPoints('invalid')).toBe(0);
      expect(calculateTotalRewardPoints(123)).toBe(0);
    });

    test('should handle transactions with invalid amounts', () => {
      const transactions = [
        { amount: 100 },    // 50 points
        { amount: 'invalid' }, // 0 points
        { amount: 150 }     // 150 points
      ];
      expect(calculateTotalRewardPoints(transactions)).toBe(200);
    });
  });

  describe('calculateMonthlyRewardPoints - Positive Test Cases', () => {
    test('should group transactions by month and calculate points', () => {
      const transactions = [
        { amount: 100, date: '2025-01-15' }, // 50 points
        { amount: 150, date: '2025-01-20' }, // 150 points
        { amount: 75, date: '2025-02-10' },  // 25 points
        { amount: 200, date: '2025-02-15' }  // 250 points
      ];
      
      const result = calculateMonthlyRewardPoints(transactions);
      
      expect(result['2025-01']).toBe(200); // 50 + 150
      expect(result['2025-02']).toBe(275); // 25 + 250
    });

    test('should handle single month', () => {
      const transactions = [
        { amount: 100, date: '2025-03-01' }, // 50 points
        { amount: 120, date: '2025-03-15' }  // 90 points
      ];
      
      const result = calculateMonthlyRewardPoints(transactions);
      expect(result['2025-03']).toBe(140);
    });

    test('should handle empty array', () => {
      const result = calculateMonthlyRewardPoints([]);
      expect(result).toEqual({});
    });
  });

  describe('calculateMonthlyRewardPoints - Negative Test Cases', () => {
    test('should return empty object for invalid input', () => {
      expect(calculateMonthlyRewardPoints(null)).toEqual({});
      expect(calculateMonthlyRewardPoints(undefined)).toEqual({});
      expect(calculateMonthlyRewardPoints('invalid')).toEqual({});
    });

    test('should handle transactions with invalid dates', () => {
      const transactions = [
        { amount: 100, date: 'invalid-date' }, // 0 points due to error
        { amount: 150, date: '2025-01-15' }   // 150 points
      ];
      
      const result = calculateMonthlyRewardPoints(transactions);
      expect(result['2025-01']).toBe(150);
    });
  });

  describe('filterTransactionsByMonth - Positive Test Cases', () => {
    test('should filter transactions by specific month and year', () => {
      const transactions = [
        { amount: 100, date: '2025-01-15' },
        { amount: 150, date: '2025-01-20' },
        { amount: 75, date: '2025-02-10' },
        { amount: 200, date: '2024-01-15' }
      ];
      
      const result = filterTransactionsByMonth(transactions, 1, 2025);
      expect(result).toHaveLength(2);
      expect(result[0].amount).toBe(100);
      expect(result[1].amount).toBe(150);
    });

    test('should return empty array for month with no transactions', () => {
      const transactions = [
        { amount: 100, date: '2025-01-15' },
        { amount: 150, date: '2025-02-20' }
      ];
      
      const result = filterTransactionsByMonth(transactions, 3, 2025);
      expect(result).toHaveLength(0);
    });

    test('should handle empty array', () => {
      const result = filterTransactionsByMonth([], 1, 2025);
      expect(result).toHaveLength(0);
    });
  });

  describe('filterTransactionsByMonth - Negative Test Cases', () => {
    test('should return empty array for invalid input', () => {
      expect(filterTransactionsByMonth(null, 1, 2025)).toEqual([]);
      expect(filterTransactionsByMonth(undefined, 1, 2025)).toEqual([]);
      expect(filterTransactionsByMonth('invalid', 1, 2025)).toEqual([]);
    });

    test('should handle invalid month values', () => {
      const transactions = [
        { amount: 100, date: '2025-01-15' }
      ];
      
      expect(filterTransactionsByMonth(transactions, 0, 2025)).toHaveLength(0);
      expect(filterTransactionsByMonth(transactions, 13, 2025)).toHaveLength(0);
      expect(filterTransactionsByMonth(transactions, -1, 2025)).toHaveLength(0);
    });

    test('should handle invalid year values', () => {
      const transactions = [
        { amount: 100, date: '2025-01-15' }
      ];
      
      expect(filterTransactionsByMonth(transactions, 1, 0)).toHaveLength(0);
      expect(filterTransactionsByMonth(transactions, 1, -2025)).toHaveLength(0);
    });
  });

  describe('Edge Cases and Integration', () => {
    test('should handle very large amounts', () => {
      expect(calculateRewardPoints(1000000)).toBe(1999850); // 50 + 1999850
    });

    test('should handle very small amounts', () => {
      expect(calculateRewardPoints(0.01)).toBe(0);
      expect(calculateRewardPoints(49.999999)).toBe(0);
    });

    test('should handle mixed transaction types in total calculation', () => {
      const transactions = [
        { amount: 25 },      // 0 points
        { amount: 50 },      // 0 points
        { amount: 75 },      // 25 points
        { amount: 100 },     // 50 points
        { amount: 125 },     // 90 points
        { amount: 200 }      // 250 points
      ];
      
      expect(calculateTotalRewardPoints(transactions)).toBe(425);
    });

    test('should handle complex monthly grouping with multiple years', () => {
      const transactions = [
        { amount: 100, date: '2024-12-15' }, // 50 points
        { amount: 150, date: '2025-01-01' }, // 150 points
        { amount: 200, date: '2025-01-15' }, // 250 points
        { amount: 75, date: '2025-02-01' }   // 25 points
      ];
      
      const result = calculateMonthlyRewardPoints(transactions);
      expect(result['2024-12']).toBe(50);
      expect(result['2025-01']).toBe(400);
      expect(result['2025-02']).toBe(25);
    });
  });
});
