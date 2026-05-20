const mongoose = require('mongoose');

const TransactionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ['BUY', 'SELL'],
      required: [true, 'Transaction type is required'],
    },
    symbol: {
      type: String,
      required: [true, 'Stock symbol is required'],
      uppercase: true,
      trim: true,
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [1, 'Quantity must be at least 1'],
    },
    price: {
      type: Number,
      required: [true, 'Execution price is required'],
      min: [0, 'Price cannot be negative'],
    },
    totalValue: {
      type: Number,
      required: true,
      min: 0,
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
    orderType: {
      type: String,
      enum: ['MARKET', 'LIMIT'],
      default: 'MARKET',
    },
  },
  {
    timestamps: true,
  }
);

TransactionSchema.pre('validate', function (next) {
  if (this.quantity != null && this.price != null && !this.totalValue) {
    this.totalValue = this.quantity * this.price;
  }
  next();
});

TransactionSchema.index({ user: 1, timestamp: -1 });
TransactionSchema.index({ user: 1, symbol: 1 });

module.exports = mongoose.model('Transaction', TransactionSchema);
