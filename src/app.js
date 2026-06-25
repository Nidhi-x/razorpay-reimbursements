const express = require('express');
const cookieParser = require('cookie-parser');
require('dotenv').config();

const routes = require('./routes/index');

const app = express();

// Standard middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Base route for connectivity check
app.get('/', (req, res) => {
  res.status(200).json({ status: 'success', message: 'Razorpay Reimbursement API is running' });
});

// Mounting all sub-routes under the required /rest prefix
app.use('/rest', routes);

// Handle undefined routes
app.use((req, res) => {
  res.status(404).json({ status: 'error', message: 'Endpoint not found' });
});

// Basic global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ status: 'error', message: 'Something went wrong on the server' });
});

module.exports = app;
