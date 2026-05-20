const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: 50,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 6,
      select: false,
    },
    balance: {
      type: Number,
      default: 10000,
      min: 0,
    },
    portfolio: {
      type: Map,
      of: new mongoose.Schema(
        {
          symbol: { type: String, required: true },
          quantity: { type: Number, required: true, default: 0 },
          avgPrice: { type: Number, required: true, default: 0 },
        },
        { _id: false }
      ),
      default: {},
    },
    totalInvested: {
      type: Number,
      default: 0,
    },
    totalReturns: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

UserSchema.virtual('portfolioValue').get(function () {
  return this.totalInvested + this.totalReturns;
});

UserSchema.virtual('totalEquity').get(function () {
  return this.balance + this.portfolioValue;
});

UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

UserSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', UserSchema);
