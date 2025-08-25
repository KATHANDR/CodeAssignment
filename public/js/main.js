import logger from './logger.js';
import { 
  calculateRewardPoints, 
  calculateTotalRewardPoints, 
  calculateMonthlyRewardPoints,
  filterTransactionsByMonth 
} from './rewardsCalculator.js';
import { 
  fetchCustomers, 
  fetchCustomerTransactions, 
  fetchTransactionsByMonth,
  fetchRecentTransactions 
} from './dataService.js';

const AppState = {
  currentCustomer: null,
  currentMonth: new Date().getMonth() + 1,
  currentYear: 2025,
  customers: [],
  transactions: [],
  monthlyPoints: {},
  totalPoints: 0,
  currentPage: 1,
  itemsPerPage: 10,
  loading: false,
  error: null,
  lastThreeMonths: []
};

const DOM = {
  customerSelect: null,
  monthSelect: null,
  yearSelect: null,
  customerInfo: null,
  monthlyPointsContainer: null,
  transactionsContainer: null,
  paginationContainer: null,
  loadingSpinner: null,
  errorContainer: null
};

export const initializeApp = async () => {
  try {
    initializeDOMElements();
    setupEventListeners();
    await loadInitialData();
    renderCustomerList();
  } catch (error) {
    logger.error(`Failed to initialize application: ${error.message}`);
    showError('Failed to initialize application');
  }
};

const initializeDOMElements = () => {
  DOM.customerSelect = document.getElementById('customerSelect');
  DOM.monthSelect = document.getElementById('monthSelect');
  DOM.yearSelect = document.getElementById('yearSelect');
  DOM.customerInfo = document.getElementById('customerInfo');
  DOM.monthlyPointsContainer = document.getElementById('monthlyPointsContainer');
  DOM.transactionsContainer = document.getElementById('transactionsContainer');
  DOM.paginationContainer = document.getElementById('paginationContainer');
  DOM.loadingSpinner = document.getElementById('loadingSpinner');
  DOM.errorContainer = document.getElementById('errorContainer');
};

const setupEventListeners = () => {
  if (DOM.customerSelect) {
    DOM.customerSelect.addEventListener('change', handleCustomerChange);
  }
  
  if (DOM.monthSelect) {
    DOM.monthSelect.addEventListener('change', handleMonthChange);
  }
  
  if (DOM.yearSelect) {
    DOM.yearSelect.addEventListener('change', handleYearChange);
  }
};

const loadInitialData = async () => {
  try {
    setLoading(true);
    clearError();

    AppState.customers = await fetchCustomers();
    
    if (AppState.customers.length > 0) {
      AppState.currentCustomer = AppState.customers[0];
      await loadCustomerData();
    } else {
      showError('No customers found in the system');
    }
    
    setLoading(false);
  } catch (error) {
    logger.error(`Failed to load initial data: ${error.message}`);
    showError(`Failed to load customer data: ${error.message}`);
    setLoading(false);
  }
};

const loadCustomerData = async () => {
  try {
    if (!AppState.currentCustomer) return;
    
    setLoading(true);
    clearError();
    
    AppState.transactions = await fetchCustomerTransactions(AppState.currentCustomer.customerId);
    AppState.totalPoints = calculateTotalRewardPoints(AppState.transactions);
    AppState.monthlyPoints = calculateMonthlyRewardPoints(AppState.transactions);
    AppState.currentPage = 1;
    
    setLoading(false);
    renderCustomerData();
  } catch (error) {
    logger.error(`Failed to load customer data: ${error.message}`);
    showError('Failed to load customer data');
    setLoading(false);
  }
};

const loadLastThreeMonths = async () => {
  try {
    if (!AppState.currentCustomer) return;
    
    setLoading(true);
    clearError();
    
    const recentTransactions = await fetchRecentTransactions(AppState.currentCustomer.customerId);
    AppState.transactions = recentTransactions;
    AppState.totalPoints = calculateTotalRewardPoints(recentTransactions);
    AppState.monthlyPoints = calculateMonthlyRewardPoints(recentTransactions);
    AppState.currentPage = 1;
    
    setLoading(false);
    renderLastThreeMonthsView();
  } catch (error) {
    logger.error(`Failed to load last three months: ${error.message}`);
    showError('Failed to load recent data');
    setLoading(false);
  }
};

const loadMonthlyTransactions = async () => {
  try {
    if (!AppState.currentCustomer) return;
    
    setLoading(true);
    clearError();
    
    const monthTransactions = await fetchTransactionsByMonth(
      AppState.currentCustomer.customerId,
      AppState.currentMonth,
      AppState.currentYear
    );
    
    AppState.transactions = monthTransactions;
    AppState.totalPoints = calculateTotalRewardPoints(monthTransactions);
    AppState.currentPage = 1;
    
    setLoading(false);
    renderCustomerData();
  } catch (error) {
    logger.error(`Failed to load monthly transactions: ${error.message}`);
    showError('Failed to load monthly transactions');
    setLoading(false);
  }
};

const renderCustomerList = () => {
  if (!DOM.customerSelect) return;

  DOM.customerSelect.innerHTML = '';

  if (AppState.customers.length === 0) {
    const errorOption = document.createElement('option');
    errorOption.value = '';
    errorOption.textContent = 'No customers available';
    DOM.customerSelect.appendChild(errorOption);
    return;
  }

  const defaultOption = document.createElement('option');
  defaultOption.value = '';
  defaultOption.textContent = 'Select a customer...';
  DOM.customerSelect.appendChild(defaultOption);

  AppState.customers.forEach(customer => {
    const option = document.createElement('option');
    option.value = customer.customerId;
    option.textContent = `${customer.customerName} (${customer.customerId})`;
    DOM.customerSelect.appendChild(option);
  });

  if (AppState.customers.length > 0) {
    DOM.customerSelect.value = AppState.customers[0].customerId;
  }
};

const renderCustomerInfo = () => {
  if (!DOM.customerInfo || !AppState.currentCustomer) return;
  
  DOM.customerInfo.innerHTML = `
    <h2>${AppState.currentCustomer.customerName}</h2>
    <p><strong>Customer ID:</strong> ${AppState.currentCustomer.customerId}</p>
    <p><strong>Total Reward Points:</strong> <span class="points-highlight">${AppState.totalPoints}</span></p>
    <p><strong>Total Transactions:</strong> ${AppState.transactions.length}</p>
  `;
};

const renderMonthlyPoints = () => {
  if (!DOM.monthlyPointsContainer) return;
  
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  
  let html = '<h3>Monthly Reward Points</h3><div class="monthly-points-grid">';
  
  for (let month = 1; month <= 12; month++) {
    const monthKey = `${AppState.currentYear}-${String(month).padStart(2, '0')}`;
    const points = AppState.monthlyPoints[monthKey] || 0;
    const isCurrentMonth = month === AppState.currentMonth;
    
    html += `
      <div class="month-point ${isCurrentMonth ? 'current-month' : ''}">
        <div class="month-name">${monthNames[month - 1]}</div>
        <div class="month-points">${points} pts</div>
      </div>
    `;
  }
  
  html += '</div>';
  DOM.monthlyPointsContainer.innerHTML = html;
};

const renderLastThreeMonthsView = () => {
  renderCustomerInfo();
  renderMonthlyPoints();
  renderTransactions();
  renderPagination();
};

const renderTransactions = () => {
  if (!DOM.transactionsContainer) return;
  
  const startIndex = (AppState.currentPage - 1) * AppState.itemsPerPage;
  const endIndex = startIndex + AppState.itemsPerPage;
  const paginatedTransactions = AppState.transactions.slice(startIndex, endIndex);
  
  if (paginatedTransactions.length === 0) {
    DOM.transactionsContainer.innerHTML = '<p class="no-data">No transactions found for the selected period.</p>';
    return;
  }
  
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  
  let html = `
    <h3>Transactions for ${monthNames[AppState.currentMonth - 1]} ${AppState.currentYear}</h3>
    <div class="transactions-table">
      <table>
        <thead>
          <tr>
            <th>Transaction ID</th>
            <th>Date</th>
            <th>Amount</th>
            <th>Reward Points</th>
          </tr>
        </thead>
        <tbody>
  `;
  
  paginatedTransactions.forEach(transaction => {
    const points = calculateRewardPoints(transaction.amount);
    const date = new Date(transaction.date).toLocaleDateString();
    
    html += `
      <tr>
        <td>${transaction.transactionId}</td>
        <td>${date}</td>
        <td>$${transaction.amount.toFixed(2)}</td>
        <td class="points-cell">${points} pts</td>
      </tr>
    `;
  });
  
  html += '</tbody></table></div>';
  DOM.transactionsContainer.innerHTML = html;
};

const renderPagination = () => {
  if (!DOM.paginationContainer) return;
  
  const totalPages = Math.ceil(AppState.transactions.length / AppState.itemsPerPage);
  
  if (totalPages <= 1) {
    DOM.paginationContainer.innerHTML = '';
    return;
  }
  
  let html = '<div class="pagination">';
  
  if (AppState.currentPage > 1) {
    html += `<button onclick="goToPage(${AppState.currentPage - 1})" class="page-btn">Previous</button>`;
  }
  
  for (let i = 1; i <= totalPages; i++) {
    const isCurrentPage = i === AppState.currentPage;
    html += `<button onclick="goToPage(${i})" class="page-btn ${isCurrentPage ? 'current' : ''}">${i}</button>`;
  }
  
  if (AppState.currentPage < totalPages) {
    html += `<button onclick="goToPage(${AppState.currentPage + 1})" class="page-btn">Next</button>`;
  }
  
  html += '</div>';
  DOM.paginationContainer.innerHTML = html;
};

const renderCustomerData = () => {
  if (!AppState.currentCustomer) return;
  
  renderCustomerInfo();
  renderMonthlyPoints();
  renderTransactions();
  renderPagination();
};

const handleCustomerChange = async (event) => {
  const customerId = event.target.value;
  const customer = AppState.customers.find(c => c.customerId === customerId);
  
  if (customer) {
    AppState.currentCustomer = customer;
    await loadCustomerData();
  }
};

const handleMonthChange = async (event) => {
  const month = parseInt(event.target.value);
  AppState.currentMonth = month;
  
  if (AppState.currentCustomer) {
    await loadMonthlyTransactions();
  }
};

const handleYearChange = async (event) => {
  const year = parseInt(event.target.value);
  AppState.currentYear = year;
  
  if (AppState.currentCustomer) {
    await loadMonthlyTransactions();
  }
};

const setLoading = (isLoading) => {
  if (DOM.loadingSpinner) {
    DOM.loadingSpinner.style.display = isLoading ? 'block' : 'none';
  }
};

const showError = (message) => {
  if (DOM.errorContainer) {
    DOM.errorContainer.innerHTML = `<div class="error-message">${message}</div>`;
    DOM.errorContainer.style.display = 'block';
  }
};

const clearError = () => {
  if (DOM.errorContainer) {
    DOM.errorContainer.style.display = 'none';
  }
};

const goToPage = (page) => {
  if (page >= 1 && page <= Math.ceil(AppState.transactions.length / AppState.itemsPerPage)) {
    AppState.currentPage = page;
    renderTransactions();
    renderPagination();
  }
};

window.goToPage = goToPage;

document.addEventListener('DOMContentLoaded', initializeApp);
