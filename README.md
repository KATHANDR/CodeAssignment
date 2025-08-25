# 🏆 Customer Rewards Program

A comprehensive web application for tracking customer transactions and calculating reward points based on a tiered rewards system.

## 📋 Project Overview

This application implements a customer rewards program where customers earn points based on their transaction amounts:

- **2 points per dollar** for amounts over $100
- **1 point per dollar** for amounts between $50 and $100
- **0 points** for amounts under $50

### Example Calculation
- A $120 purchase = 2 × $20 + 1 × $50 = **90 points**

## ✨ Features

- **Dynamic Customer Management**: Display all customers with pagination
- **Real-time Point Calculation**: Calculate rewards for individual transactions and totals
- **Monthly Breakdown**: View reward points earned per month
- **Advanced Filtering**: Filter by customer, month, and year
- **Responsive Design**: Modern UI that works on all devices
- **Comprehensive Logging**: Built-in logging with Pino
- **Unit Testing**: Extensive test coverage with Jest

## 🚀 Technology Stack

- **Frontend**: Vanilla JavaScript (ES6+)
- **Backend**: Node.js with Express
- **Styling**: Modern CSS with responsive design
- **Logging**: Pino logger
- **Testing**: Jest testing framework
- **Data**: Local JSON mock data with API simulation

## 📁 Project Structure

```
rewards-program/
├── public/
│   ├── index.html          # Main application HTML
│   ├── css/
│   │   └── styles.css      # Application styling
│   ├── js/
│   │   ├── main.js         # Main application logic
│   │   ├── rewardsCalculator.js  # Reward calculation logic
│   │   ├── dataService.js  # API simulation service
│   │   └── logger.js       # Logging configuration
│   └── data/
│       └── transactions.json # Mock transaction data
├── tests/
│   ├── rewardsCalculator.test.js  # Calculator unit tests
│   └── dataService.test.js        # Data service unit tests
├── server.js               # Express server
├── package.json            # Project dependencies
├── jest.config.js          # Jest configuration
└── README.md               # Project documentation
```

## 🛠️ Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn package manager

### Installation Steps

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd rewards-program
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to `[http://localhost:3000/](http://localhost:3000/working)`

## 📖 Usage Instructions

### Running the Application

- **Development mode**: `npm run dev` (with auto-restart)
- **Production mode**: `npm start`
- **Testing**: `npm test`

### Application Features

1. **Customer Selection**: Choose from the dropdown to view specific customer data
2. **Month/Year Filtering**: Select specific months and years to filter transactions
3. **Monthly Points View**: See reward points earned for each month
4. **Transaction Details**: View detailed transaction information with pagination
5. **Real-time Updates**: Data updates automatically when filters change

## 🧪 Testing

### Running Tests

```bash
# Run all tests
npm test

# Run tests with coverage
npm test -- --coverage

# Run tests in watch mode
npm test -- --watch
```

### Test Coverage

The application includes comprehensive test coverage:

- **3+ Positive Test Cases**: Testing normal operation scenarios
- **3+ Negative Test Cases**: Testing error handling and edge cases
- **Unit Tests**: Individual function testing
- **Integration Tests**: End-to-end functionality testing

### Test Categories

- **Rewards Calculator**: Point calculation logic, edge cases, fractional values
- **Data Service**: API simulation, error handling, data filtering
- **Input Validation**: Null/undefined handling, type checking
- **Edge Cases**: Large amounts, small amounts, invalid data

## 🔧 Configuration

### Environment Variables

- `PORT`: Server port (default: 3000)
- `NODE_ENV`: Environment mode (development/production)

### Logging Configuration

The application uses Pino for structured logging:

- **Development**: Debug level logging
- **Production**: Info level logging
- **Browser Support**: Console logging for client-side

## 📱 UI Components

### Responsive Design
- **Desktop**: Full-featured interface with grid layouts
- **Tablet**: Optimized for medium screens
- **Mobile**: Mobile-first responsive design

### Key UI Elements
- **Header**: Application title and description
- **Filters**: Customer, month, and year selection
- **Customer Info**: Selected customer details and total points
- **Monthly Grid**: Visual representation of monthly points
- **Transactions Table**: Detailed transaction view with pagination
- **Loading States**: Spinner and progress indicators
- **Error Handling**: User-friendly error messages

## 🎯 Business Logic

### Reward Point Calculation

```javascript
// Example calculation for $120 transaction
if (amount <= 100) {
  points = (amount - 50) * 1;  // 1 point per dollar
} else {
  points = 50 * 1 + (amount - 100) * 2;  // 50 + 40 = 90 points
}
```

### Data Filtering

- **Customer Filtering**: Filter transactions by customer ID
- **Temporal Filtering**: Filter by month and year
- **Recent Transactions**: Last 3 months view
- **Pagination**: Handle large datasets efficiently

## 🔒 Security & Best Practices

- **Input Validation**: All inputs are validated and sanitized
- **Error Handling**: Comprehensive error handling with user feedback
- **Logging**: Structured logging for debugging and monitoring
- **Code Quality**: ES6+ standards, proper error handling
- **Testing**: High test coverage for reliability

## 🚀 Deployment

### Production Build

1. **Set environment variables**
   ```bash
   export NODE_ENV=production
   export PORT=8080
   ```

2. **Start production server**
   ```bash
   npm start
   ```

### Docker Deployment

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

## 📊 Performance Considerations

- **Lazy Loading**: Data loaded only when needed
- **Pagination**: Large datasets handled efficiently
- **Caching**: API responses cached appropriately
- **Optimized Rendering**: Minimal DOM manipulation

## 🐛 Troubleshooting

### Common Issues

1. **Port Already in Use**
   ```bash
   # Change port in package.json or set PORT environment variable
   PORT=3001 npm start
   ```

2. **Module Import Errors**
   ```bash
   # Ensure all dependencies are installed
   npm install
   ```

3. **Test Failures**
   ```bash
   # Clear Jest cache
   npm test -- --clearCache
   ```

### Debug Mode

Enable debug logging:
```bash
DEBUG=* npm run dev
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 👥 Support

For support and questions:
- Create an issue in the repository
- Check the troubleshooting section
- Review the test cases for usage examples

---

**Built with ❤️ using modern web technologies**
UI Looks like below:

<img width="798" height="816" alt="image" src="https://github.com/user-attachments/assets/d35cec52-8507-438a-ab61-4c69347a7048" />



