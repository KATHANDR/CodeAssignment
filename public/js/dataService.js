import logger from './logger.js';

const API_CONFIG = {
  BASE_URL: '/data',
  ENDPOINTS: {
    TRANSACTIONS: '/transactions.json'
  },
  TIMEOUT: 5000
};

const simulateApiDelay = (delay = 1000) => {
  return new Promise(resolve => setTimeout(resolve, delay));
};

export const fetchTransactions = async () => {
  try {
    await simulateApiDelay(800);
    
    const url = `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.TRANSACTIONS}`;
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    logger.error(`Error fetching transactions: ${error.message}`);
    throw new Error(`Failed to fetch transactions: ${error.message}`);
  }
};

export const fetchCustomerTransactions = async (customerId) => {
  try {
    const allTransactions = await fetchTransactions();
    const customerTransactions = allTransactions.transactions.filter(
      transaction => transaction.customerId === customerId
    );
    
    return customerTransactions;
  } catch (error) {
    logger.error(`Error fetching customer transactions: ${error.message}`);
    throw error;
  }
};

export const fetchCustomers = async () => {
  try {
    const allTransactions = await fetchTransactions();
    const customersMap = new Map();
    
    allTransactions.transactions.forEach(transaction => {
      if (!customersMap.has(transaction.customerId)) {
        customersMap.set(transaction.customerId, {
          customerId: transaction.customerId,
          customerName: transaction.customerName
        });
      }
    });
    
    const customers = Array.from(customersMap.values());
    return customers;
  } catch (error) {
    logger.error(`Error fetching customers: ${error.message}`);
    throw error;
  }
};

export const fetchTransactionsByMonth = async (customerId, month, year) => {
  try {
    const allTransactions = await fetchTransactions();
    const customerTransactions = allTransactions.transactions.filter(
      transaction => transaction.customerId === customerId
    );
    
    const monthTransactions = customerTransactions.filter(transaction => {
      const date = new Date(transaction.date);
      return date.getMonth() + 1 === month && date.getFullYear() === year;
    });
    
    return monthTransactions;
  } catch (error) {
    logger.error(`Error fetching monthly transactions: ${error.message}`);
    throw error;
  }
};

export const fetchRecentTransactions = async (customerId, months = 3) => {
  try {
    const allTransactions = await fetchTransactions();
    const customerTransactions = allTransactions.transactions.filter(
      transaction => transaction.customerId === customerId
    );
    
    const currentDate = new Date();
    const cutoffDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - months, 1);
    
    const recentTransactions = customerTransactions.filter(transaction => {
      const transactionDate = new Date(transaction.date);
      return transactionDate >= cutoffDate;
    });
    
    return recentTransactions;
  } catch (error) {
    logger.error(`Error fetching recent transactions: ${error.message}`);
    throw error;
  }
};
