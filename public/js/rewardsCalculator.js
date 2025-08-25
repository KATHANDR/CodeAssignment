import logger from './logger.js';

const REWARD_CONSTANTS = {
  MIN_AMOUNT_FOR_POINTS: 50,
  MAX_AMOUNT_FOR_SINGLE_POINTS: 100,
  POINTS_PER_DOLLAR_UNDER_100: 1,
  POINTS_PER_DOLLAR_OVER_100: 2
};

export const calculateRewardPoints = (amount) => {
  try {
    if (typeof amount !== 'number' || amount < 0) {
      logger.warn(`Invalid amount provided: ${amount}`);
      return 0;
    }

    let points = 0;

    if (amount < REWARD_CONSTANTS.MIN_AMOUNT_FOR_POINTS) {
      return 0;
    }

    if (amount <= REWARD_CONSTANTS.MAX_AMOUNT_FOR_SINGLE_POINTS) {
      points = (amount - REWARD_CONSTANTS.MIN_AMOUNT_FOR_POINTS) * REWARD_CONSTANTS.POINTS_PER_DOLLAR_UNDER_100;
    } else {
      points += (REWARD_CONSTANTS.MAX_AMOUNT_FOR_SINGLE_POINTS - REWARD_CONSTANTS.MIN_AMOUNT_FOR_POINTS) * REWARD_CONSTANTS.POINTS_PER_DOLLAR_UNDER_100;
      points += (amount - REWARD_CONSTANTS.MAX_AMOUNT_FOR_SINGLE_POINTS) * REWARD_CONSTANTS.POINTS_PER_DOLLAR_OVER_100;
    }

    return Math.floor(points);
  } catch (error) {
    logger.error(`Error calculating reward points: ${error.message}`);
    return 0;
  }
};

export const calculateTotalRewardPoints = (transactions) => {
  try {
    if (!Array.isArray(transactions)) {
      logger.warn('Invalid transactions parameter provided');
      return 0;
    }

    const totalPoints = transactions.reduce((total, transaction) => {
      const points = calculateRewardPoints(transaction.amount);
      return total + points;
    }, 0);

    return totalPoints;
  } catch (error) {
    logger.error(`Error calculating total reward points: ${error.message}`);
    return 0;
  }
};

export const calculateMonthlyRewardPoints = (transactions) => {
  try {
    if (!Array.isArray(transactions)) {
      logger.warn('Invalid transactions parameter provided for monthly calculation');
      return {};
    }

    const monthlyPoints = {};

    transactions.forEach(transaction => {
      const date = new Date(transaction.date);
      const monthYear = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      
      if (!monthlyPoints[monthYear]) {
        monthlyPoints[monthYear] = 0;
      }
      
      monthlyPoints[monthYear] += calculateRewardPoints(transaction.amount);
    });

    return monthlyPoints;
  } catch (error) {
    logger.error(`Error calculating monthly reward points: ${error.message}`);
    return {};
  }
};

export const filterTransactionsByMonth = (transactions, month, year) => {
  try {
    if (!Array.isArray(transactions)) {
      logger.warn('Invalid transactions parameter provided for filtering');
      return [];
    }

    return transactions.filter(transaction => {
      const date = new Date(transaction.date);
      return date.getMonth() + 1 === month && date.getFullYear() === year;
    });
  } catch (error) {
    logger.error(`Error filtering transactions by month: ${error.message}`);
    return [];
  }
};
