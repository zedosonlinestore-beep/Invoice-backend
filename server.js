
// server.js
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(bodyParser.json());

// Temporary in-memory storage (replace with database in production)
let invoices = [];

// Create invoice
app.post('/api/invoices', (req, res) => {
  const invoice = { id: invoices.length + 1, ...req.body };
  invoices.push(invoice);
  res.status(201).json(invoice);
});

// Get all invoices
app.get('/api/invoices', (req, res) => {
  res.json(invoices);
});

// Sales report (daily, weekly, monthly, yearly)
app.get('/api/reports/:type', (req, res) => {
  const { type } = req.params;
  const now = new Date();
  let filtered = [];

  if (type === 'daily') {
    filtered = invoices.filter(inv => new Date(inv.date).toDateString() === now.toDateString());
  } else if (type === 'weekly') {
    const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
    filtered = invoices.filter(inv => new Date(inv.date) >= startOfWeek);
  } else if (type === 'monthly') {
    filtered = invoices.filter(inv => new Date(inv.date).getMonth() === now.getMonth());
  } else if (type === 'yearly') {
    filtered = invoices.filter(inv => new Date(inv.date).getFullYear() === now.getFullYear());
  }

  const total = filtered.reduce((sum, inv) => sum + (inv.total || 0), 0);
  res.json({ type, total, count: filtered.length });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
