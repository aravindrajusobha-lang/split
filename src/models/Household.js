const mongoose = require('mongoose');

const memberSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, trim: true, lowercase: true, maxlength: 254, default: '' },
}, { timestamps: true });

const paymentSchema = new mongoose.Schema({
  billId: { type: mongoose.Schema.Types.ObjectId, required: true },
  memberId: { type: mongoose.Schema.Types.ObjectId, required: true },
  amount: { type: Number, required: true, min: 0.01 },
  paidAt: { type: Date, default: Date.now },
});

const billSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 100 },
  provider: { type: String, trim: true, maxlength: 100, default: '' },
  amount: { type: Number, required: true, min: 0.01 },
  dueDate: { type: Date, required: true },
  createdAt: { type: Date, default: Date.now },
});

const householdSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  members: { type: [memberSchema], default: [] },
  bills: { type: [billSchema], default: [] },
  payments: { type: [paymentSchema], default: [] },
}, { timestamps: true });

module.exports = mongoose.models.Household || mongoose.model('Household', householdSchema);
