import { 
  fetchTransactions, 
  fetchCustomerTransactions, 
  fetchCustomers,
  fetchTransactionsByMonth,
  fetchRecentTransactions,
  API_CONFIG 
} from '../public/js/dataService.js';

// Create a simple mock function
const createMockFn = () => {
  const mockFn = (...args) => mockFn.mockImplementation(...args);
  mockFn.mockResolvedValue = (value) => {
    mockFn.mockImplementation(() => Promise.resolve(value));
    return mockFn;
  };
  mockFn.mockResolvedValueOnce = (value) => {
    mockFn.mockImplementation(() => Promise.resolve(value));
    return mockFn;
  };
  mockFn.mockRejectedValue = (value) => {
    mockFn.mockImplementation(() => Promise.reject(value));
    return mockFn;
  };
  mockFn.mockRejectedValueOnce = (value) => {
    mockFn.mockImplementation(() => Promise.reject(value));
    return mockFn;
  };
  mockFn.mockImplementation = (impl) => {
    mockFn._impl = impl;
    return mockFn;
  };
  mockFn.toHaveBeenCalledWith = (...args) => {
    return mockFn._calls && mockFn._calls.some(call => 
      JSON.stringify(call) === JSON.stringify(args)
    );
  };
  mockFn.toHaveBeenCalledTimes = (times) => {
    return mockFn._calls && mockFn._calls.length === times;
  };
  mockFn._calls = [];
  
  // Override the function call
  const originalMockFn = mockFn;
  mockFn.mockImplementation = (impl) => {
    originalMockFn._impl = impl;
    return originalMockFn;
  };
  
  return mockFn;
};

// Mock fetch globally
global.fetch = createMockFn();

/**
 * Test suite for data service functionality
 */
describe('Data Service', () => {
  
  beforeEach(() => {
    // Clear all mocks before each test
    global.fetch = createMockFn();
  });

  describe('API_CONFIG', () => {
    test('should have correct configuration values', () => {
      expect(API_CONFIG.BASE_URL).toBe('/data');
      expect(API_CONFIG.ENDPOINTS.TRANSACTIONS).toBe('/transactions.json');
      expect(API_CONFIG.TIMEOUT).toBe(5000);
    });
  });

  describe('fetchTransactions - Positive Test Cases', () => {
    test('should successfully fetch transactions', async () => {
      const mockTransactions = {
        transactions: [
          { customerId: 'C001', amount: 100, date: '2025-01-15' },
          { customerId: 'C002', amount: 150, date: '2025-01-20' }
        ]
      };

      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockTransactions
      });

      const result = await fetchTransactions();
      
      expect(global.fetch.toHaveBeenCalledWith('/data/transactions.json')).toBe(true);
      expect(result).toEqual(mockTransactions);
    });

    test('should handle empty transactions array', async () => {
      const mockTransactions = { transactions: [] };

      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockTransactions
      });

      const result = await fetchTransactions();
      expect(result).toEqual(mockTransactions);
    });

    test('should handle large transaction datasets', async () => {
      const mockTransactions = {
        transactions: Array.from({ length: 1000 }, (_, i) => ({
          customerId: `C${String(i + 1).padStart(3, '0')}`,
          amount: 100 + i,
          date: '2025-01-15'
        }))
      };

      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockTransactions
      });

      const result = await fetchTransactions();
      expect(result.transactions).toHaveLength(1000);
    });
  });

  describe('fetchTransactions - Negative Test Cases', () => {
    test('should handle HTTP error responses', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: false,
        status: 404
      });

      await expect(fetchTransactions()).rejects.toThrow('Failed to fetch transactions: HTTP error! status: 404');
    });

    test('should handle network errors', async () => {
      global.fetch.mockRejectedValueOnce(new Error('Network error'));

      await expect(fetchTransactions()).rejects.toThrow('Failed to fetch transactions: Network error');
    });

    test('should handle JSON parsing errors', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => { throw new Error('Invalid JSON'); }
      });

      await expect(fetchTransactions()).rejects.toThrow('Failed to fetch transactions: Invalid JSON');
    });
  });

  describe('fetchCustomerTransactions - Positive Test Cases', () => {
    test('should fetch transactions for specific customer', async () => {
      const mockTransactions = {
        transactions: [
          { customerId: 'C001', amount: 100, date: '2025-01-15' },
          { customerId: 'C001', amount: 150, date: '2025-01-20' },
          { customerId: 'C002', amount: 200, date: '2025-01-25' }
        ]
      };

      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockTransactions
      });

      const result = await fetchCustomerTransactions('C001');
      
      expect(result).toHaveLength(2);
      expect(result.every(t => t.customerId === 'C001')).toBe(true);
    });

    test('should return empty array for customer with no transactions', async () => {
      const mockTransactions = {
        transactions: [
          { customerId: 'C001', amount: 100, date: '2025-01-15' }
        ]
      };

      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockTransactions
      });

      const result = await fetchCustomerTransactions('C999');
      expect(result).toHaveLength(0);
    });
  });

  describe('fetchCustomerTransactions - Negative Test Cases', () => {
    test('should handle errors from fetchTransactions', async () => {
      global.fetch.mockRejectedValueOnce(new Error('API Error'));

      await expect(fetchCustomerTransactions('C001')).rejects.toThrow('API Error');
    });

    test('should handle invalid customer ID', async () => {
      const mockTransactions = {
        transactions: [
          { customerId: 'C001', amount: 100, date: '2025-01-15' }
        ]
      };

      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockTransactions
      });

      const result = await fetchCustomerTransactions('');
      expect(result).toHaveLength(0);
    });
  });

  describe('fetchCustomers - Positive Test Cases', () => {
    test('should extract unique customers from transactions', async () => {
      const mockTransactions = {
        transactions: [
          { customerId: 'C001', customerName: 'John Smith', amount: 100, date: '2025-01-15' },
          { customerId: 'C001', customerName: 'John Smith', amount: 150, date: '2025-01-20' },
          { customerId: 'C002', customerName: 'Sarah Johnson', amount: 200, date: '2025-01-25' },
          { customerId: 'C003', customerName: 'Mike Brown', amount: 75, date: '2025-02-01' }
        ]
      };

      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockTransactions
      });

      const result = await fetchCustomers();
      
      expect(result).toHaveLength(3);
      expect(result).toEqual([
        { customerId: 'C001', customerName: 'John Smith' },
        { customerId: 'C002', customerName: 'Sarah Johnson' },
        { customerId: 'C003', customerName: 'Mike Brown' }
      ]);
    });

    test('should handle single customer with multiple transactions', async () => {
      const mockTransactions = {
        transactions: [
          { customerId: 'C001', customerName: 'John Smith', amount: 100, date: '2025-01-15' },
          { customerId: 'C001', customerName: 'John Smith', amount: 150, date: '2025-01-20' }
        ]
      };

      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockTransactions
      });

      const result = await fetchCustomers();
      expect(result).toHaveLength(1);
      expect(result[0].customerId).toBe('C001');
    });
  });

  describe('fetchCustomers - Negative Test Cases', () => {
    test('should handle empty transactions', async () => {
      const mockTransactions = { transactions: [] };

      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockTransactions
      });

      const result = await fetchCustomers();
      expect(result).toHaveLength(0);
    });

    test('should handle missing customer data', async () => {
      const mockTransactions = {
        transactions: [
          { customerId: 'C001', amount: 100, date: '2025-01-15' }, // Missing customerName
          { customerId: 'C002', customerName: 'Sarah Johnson', amount: 200, date: '2025-01-25' }
        ]
      };

      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockTransactions
      });

      const result = await fetchCustomers();
      expect(result).toHaveLength(2);
      expect(result[0].customerName).toBeUndefined();
    });
  });

  describe('fetchTransactionsByMonth - Positive Test Cases', () => {
    test('should filter transactions by month and year', async () => {
      const mockTransactions = {
        transactions: [
          { customerId: 'C001', amount: 100, date: '2025-01-15' },
          { customerId: 'C001', amount: 150, date: '2025-01-20' },
          { customerId: 'C002', amount: 200, date: '2025-02-01' }
        ]
      };

      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockTransactions
      });

      const result = await fetchTransactionsByMonth(1, 2025);
      expect(result).toHaveLength(2);
      expect(result.every(t => new Date(t.date).getMonth() === 0)).toBe(true); // January = month 0
    });

    test('should filter by customer when specified', async () => {
      const mockTransactions = {
        transactions: [
          { customerId: 'C001', amount: 100, date: '2025-01-15' },
          { customerId: 'C001', amount: 150, date: '2025-01-20' },
          { customerId: 'C002', amount: 200, date: '2025-01-25' }
        ]
      };

      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockTransactions
      });

      const result = await fetchTransactionsByMonth(1, 2025, 'C001');
      expect(result).toHaveLength(2);
      expect(result.every(t => t.customerId === 'C001')).toBe(true);
    });
  });

  describe('fetchTransactionsByMonth - Negative Test Cases', () => {
    test('should return empty array for month with no transactions', async () => {
      const mockTransactions = {
        transactions: [
          { customerId: 'C001', amount: 100, date: '2025-01-15' }
        ]
      };

      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockTransactions
      });

      const result = await fetchTransactionsByMonth(2, 2025); // February
      expect(result).toHaveLength(0);
    });

    test('should handle invalid month values', async () => {
      const mockTransactions = {
        transactions: [
          { customerId: 'C001', amount: 100, date: '2025-01-15' }
        ]
      };

      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockTransactions
      });

      const result = await fetchTransactionsByMonth(13, 2025); // Invalid month
      expect(result).toHaveLength(0);
    });
  });

  describe('fetchRecentTransactions - Positive Test Cases', () => {
    test('should fetch transactions from last 3 months', async () => {
      const mockTransactions = {
        transactions: [
          { customerId: 'C001', amount: 100, date: '2025-01-15' },
          { customerId: 'C001', amount: 150, date: '2025-02-20' },
          { customerId: 'C001', amount: 200, date: '2025-03-01' },
          { customerId: 'C001', amount: 75, date: '2024-10-15' } // Old transaction
        ]
      };

      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockTransactions
      });

      const result = await fetchRecentTransactions('C001');
      expect(result).toHaveLength(3); // Only recent 3 months
    });

    test('should handle current date edge cases', async () => {
      const mockTransactions = {
        transactions: [
          { customerId: 'C001', amount: 100, date: '2025-01-01' },
          { customerId: 'C001', amount: 150, date: '2025-02-01' },
          { customerId: 'C001', amount: 200, date: '2025-03-01' }
        ]
      };

      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockTransactions
      });

      const result = await fetchRecentTransactions('C001');
      expect(result).toHaveLength(3);
    });
  });

  describe('fetchRecentTransactions - Negative Test Cases', () => {
    test('should handle customer with no recent transactions', async () => {
      const mockTransactions = {
        transactions: [
          { customerId: 'C001', amount: 100, date: '2024-01-15' }, // Old transaction
          { customerId: 'C001', amount: 150, date: '2024-02-20' }  // Old transaction
        ]
      };

      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockTransactions
      });

      const result = await fetchRecentTransactions('C001');
      expect(result).toHaveLength(0);
    });

    test('should handle errors gracefully', async () => {
      global.fetch.mockRejectedValueOnce(new Error('API Error'));

      await expect(fetchRecentTransactions('C001')).rejects.toThrow('API Error');
    });
  });

  describe('Integration and Edge Cases', () => {
    test('should handle concurrent API calls', async () => {
      const mockTransactions = {
        transactions: [
          { customerId: 'C001', amount: 100, date: '2025-01-15' }
        ]
      };

      global.fetch.mockResolvedValue({
        ok: true,
        json: async () => mockTransactions
      });

      const promises = [
        fetchTransactions(),
        fetchCustomers(),
        fetchCustomerTransactions('C001')
      ];

      const results = await Promise.all(promises);
      expect(results).toHaveLength(3);
      expect(global.fetch.toHaveBeenCalledTimes(3)).toBe(true);
    });

    test('should handle malformed transaction data', async () => {
      const mockTransactions = {
        transactions: [
          { customerId: 'C001', amount: 100, date: '2025-01-15' },
          { customerId: 'C002', amount: 'invalid', date: '2025-01-20' }, // Invalid amount
          { customerId: 'C003', amount: 150, date: 'invalid-date' }      // Invalid date
        ]
      };

      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockTransactions
      });

      const result = await fetchTransactions();
      expect(result.transactions).toHaveLength(3);
    });
  });
});
