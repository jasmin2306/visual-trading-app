const express = require('express');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const { protect } = require('../middleware/auth');
const { serializePortfolio } = require('../utils/portfolio');

const router = express.Router();

router.use(protect);

router.get('/balance', async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({ balance: user.balance });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/portfolio', async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({
      portfolio: serializePortfolio(user.portfolio),
      totalInvested: user.totalInvested,
      totalReturns: user.totalReturns,
      balance: user.balance,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/buy', async (req, res) => {
  try {
    const symbol = String(req.body.symbol || '').toUpperCase().trim();
    const quantity = Number(req.body.quantity);
    const price = Number(req.body.price);

    if (!symbol || !quantity || !price) {
      return res.status(400).json({ message: 'symbol, quantity, and price are required' });
    }
    if (quantity <= 0 || price <= 0) {
      return res.status(400).json({ message: 'Quantity and price must be positive' });
    }

    const user = await User.findById(req.user._id);
    const totalCost = quantity * price;

    if (user.balance < totalCost) {
      return res.status(400).json({ message: 'Insufficient balance' });
    }

    const existing = user.portfolio.get(symbol);
    if (existing) {
      const totalQty = existing.quantity + quantity;
      const totalCostBasis = existing.avgPrice * existing.quantity + totalCost;
      existing.quantity = totalQty;
      existing.avgPrice = totalCostBasis / totalQty;
      user.portfolio.set(symbol, existing);
    } else {
      user.portfolio.set(symbol, { symbol, quantity, avgPrice: price });
    }

    user.balance -= totalCost;
    user.totalInvested += totalCost;
    await user.save();

    const transaction = await Transaction.create({
      user: user._id,
      type: 'BUY',
      symbol,
      quantity,
      price,
      totalValue: totalCost,
    });

    res.status(201).json({
      message: `Bought ${quantity} shares of ${symbol} at $${price.toFixed(2)}`,
      transaction,
      balance: user.balance,
      portfolio: serializePortfolio(user.portfolio),
      totalInvested: user.totalInvested,
      totalReturns: user.totalReturns,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/sell', async (req, res) => {
  try {
    const symbol = String(req.body.symbol || '').toUpperCase().trim();
    const quantity = Number(req.body.quantity);
    const price = Number(req.body.price);

    if (!symbol || !quantity || !price) {
      return res.status(400).json({ message: 'symbol, quantity, and price are required' });
    }
    if (quantity <= 0 || price <= 0) {
      return res.status(400).json({ message: 'Quantity and price must be positive' });
    }

    const user = await User.findById(req.user._id);
    const holding = user.portfolio.get(symbol);

    if (!holding || holding.quantity < quantity) {
      return res.status(400).json({
        message: holding
          ? `Only ${holding.quantity} ${symbol} share(s) available to sell`
          : `You do not own any ${symbol} shares`,
      });
    }

    const saleValue = quantity * price;
    const costBasis = holding.avgPrice * quantity;
    const pnl = saleValue - costBasis;

    holding.quantity -= quantity;
    if (holding.quantity === 0) {
      user.portfolio.delete(symbol);
    } else {
      user.portfolio.set(symbol, holding);
    }

    user.balance += saleValue;
    user.totalInvested -= costBasis;
    user.totalReturns += pnl;
    await user.save();

    const transaction = await Transaction.create({
      user: user._id,
      type: 'SELL',
      symbol,
      quantity,
      price,
      totalValue: saleValue,
    });

    res.status(201).json({
      message: `Sold ${quantity} shares of ${symbol} at $${price.toFixed(2)}`,
      transaction,
      balance: user.balance,
      portfolio: serializePortfolio(user.portfolio),
      totalInvested: user.totalInvested,
      totalReturns: user.totalReturns,
      pnl,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/transactions', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const transactions = await Transaction.find({ user: req.user._id })
      .sort({ timestamp: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Transaction.countDocuments({ user: req.user._id });

    res.json({
      transactions,
      total,
      page,
      pages: Math.ceil(total / limit),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
