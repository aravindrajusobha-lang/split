const express = require('express');
const Joi = require('joi');
const mongoose = require('mongoose');
const Household = require('../models/Household');
const asyncWrapper = require('../middlewares/asyncWrapper');
const paymentIntegrationRoutes = require('./paymentIntegration');

const router = express.Router();

router.use(paymentIntegrationRoutes);

const createHouseholdSchema = Joi.object({
  name: Joi.string().trim().min(1).max(100).required(),
  creatorName: Joi.string().trim().min(1).max(80).required(),
  creatorEmail: Joi.string().trim().email().max(254).allow('').default(''),
});

const addMemberSchema = Joi.object({
  name: Joi.string().trim().min(1).max(80).required(),
  email: Joi.string().trim().email().max(254).allow('').default(''),
});

const createBillSchema = Joi.object({
  title: Joi.string().trim().min(1).max(100).required(),
  provider: Joi.string().trim().max(100).allow('').default(''),
  amount: Joi.number().positive().precision(2).required(),
  dueDate: Joi.date().iso().required(),
});

const send = (res, data, message = 'OK', status = 200) =>
  res.status(status).json({ success: true, data, message, errors: null });

const fail = (status, message) => Object.assign(new Error(message), { statusCode: status });

const validate = (schema, value) => {
  const { error, value: validated } = schema.validate(value, { abortEarly: false, stripUnknown: true });
  if (error) {
    throw Object.assign(fail(400, 'Invalid request data'), {
      errors: error.details.map(detail => detail.message),
    });
  }
  return validated;
};

const findHousehold = async id => {
  if (!mongoose.isValidObjectId(id)) throw fail(404, 'Household not found');
  const household = await Household.findById(id);
  if (!household) throw fail(404, 'Household not found');
  return household;
};

const getBill = (household, billId) => {
  const bill = household.bills.id(billId);
  if (!bill) throw fail(404, 'Bill not found');
  return bill;
};

const billResponse = (bill, household) => {
  const billPayments = household.payments.filter(payment => payment.billId.equals(bill._id));
  const share = Math.round((bill.amount / Math.max(household.members.length, 1)) * 100) / 100;
  return {
    id: bill.id,
    title: bill.title,
    provider: bill.provider,
    amount: bill.amount,
    dueDate: bill.dueDate,
    createdAt: bill.createdAt,
    share,
    paidMemberIds: billPayments.map(payment => payment.memberId.toString()),
    status: billPayments.length >= household.members.length ? 'paid' : billPayments.length ? 'partial' : 'upcoming',
  };
};

const emitUpdate = (req, householdId, type) => {
  const io = req.app.get('io');
  if (io) io.emit('household:updated', { householdId: householdId.toString(), type });
};

const memberResponse = member => ({
  id: member.id,
  name: member.name,
  email: member.email,
});

const householdResponse = household => ({
  id: household.id,
  name: household.name,
  members: household.members.map(memberResponse),
  createdAt: household.createdAt,
  updatedAt: household.updatedAt,
});

router.get('/health', (req, res) => {
  send(res, { uptime: process.uptime() });
});

router.get('/households', asyncWrapper(async (req, res) => {
  const households = await Household.find().sort({ updatedAt: -1 }).select('name members createdAt updatedAt');
  send(res, households.map(householdResponse));
}));

router.post('/households', asyncWrapper(async (req, res) => {
  const input = validate(createHouseholdSchema, req.body);
  const household = await Household.create({
    name: input.name,
    members: [{ name: input.creatorName, email: input.creatorEmail }],
  });
  emitUpdate(req, household.id, 'household');
  send(res, householdResponse(household), 'Household created', 201);
}));

router.get('/households/:householdId', asyncWrapper(async (req, res) => {
  const household = await findHousehold(req.params.householdId);
  send(res, householdResponse(household));
}));

router.post('/households/:householdId/members', asyncWrapper(async (req, res) => {
  const household = await findHousehold(req.params.householdId);
  const input = validate(addMemberSchema, req.body);
  if (input.email && household.members.some(member => member.email === input.email)) {
    throw fail(409, 'A household member already uses this email');
  }
  household.members.push(input);
  await household.save();
  const member = household.members[household.members.length - 1];
  emitUpdate(req, household.id, 'member');
  send(res, { id: member.id, name: member.name, email: member.email }, 'Member added', 201);
}));

router.get('/households/:householdId/bills', asyncWrapper(async (req, res) => {
  const household = await findHousehold(req.params.householdId);
  send(res, household.bills
    .slice()
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .map(bill => billResponse(bill, household)));
}));

router.post('/households/:householdId/bills', asyncWrapper(async (req, res) => {
  const household = await findHousehold(req.params.householdId);
  const input = validate(createBillSchema, req.body);
  household.bills.push(input);
  await household.save();
  const bill = household.bills[household.bills.length - 1];
  emitUpdate(req, household.id, 'bill');
  send(res, billResponse(bill, household), 'Bill added', 201);
}));

router.get('/households/:householdId/payments', asyncWrapper(async (req, res) => {
  const household = await findHousehold(req.params.householdId);
  const payments = household.payments
    .slice()
    .sort((a, b) => new Date(b.paidAt) - new Date(a.paidAt))
    .map(payment => {
      const bill = household.bills.id(payment.billId);
      const member = household.members.id(payment.memberId);
      return {
        id: payment.id,
        billId: payment.billId.toString(),
        billTitle: bill ? bill.title : 'Bill',
        memberId: payment.memberId.toString(),
        memberName: member ? member.name : 'Former member',
        amount: payment.amount,
        paidAt: payment.paidAt,
      };
    });
  send(res, payments);
}));

router.post('/households/:householdId/bills/:billId/payments', asyncWrapper(async (req, res) => {
  const household = await findHousehold(req.params.householdId);
  const bill = getBill(household, req.params.billId);
  const memberId = req.body.memberId;
  if (!mongoose.isValidObjectId(memberId)) throw fail(400, 'A valid memberId is required');
  const member = household.members.id(memberId);
  if (!member) throw fail(404, 'Household member not found');
  if (household.payments.some(payment =>
    payment.billId.equals(bill._id) && payment.memberId.equals(member._id))) {
    throw fail(409, 'This member has already paid their share');
  }
  const amount = Math.round((bill.amount / household.members.length) * 100) / 100;
  household.payments.push({ billId: bill._id, memberId: member._id, amount });
  await household.save();
  const payment = household.payments[household.payments.length - 1];
  emitUpdate(req, household.id, 'payment');
  send(res, {
    id: payment.id,
    billId: bill.id,
    billTitle: bill.title,
    memberId: member.id,
    memberName: member.name,
    amount: payment.amount,
    paidAt: payment.paidAt,
  }, 'Share recorded', 201);
}));

router.get('/households/:householdId/reports/summary', asyncWrapper(async (req, res) => {
  const household = await findHousehold(req.params.householdId);
  const totalBills = household.bills.reduce((sum, bill) => sum + bill.amount, 0);
  const totalPaid = household.payments.reduce((sum, payment) => sum + payment.amount, 0);
  const memberId = req.query.memberId;
  const member = memberId && household.members.id(memberId);
  if (memberId && !member) throw fail(404, 'Household member not found');
  const share = member
    ? household.bills.reduce((sum, bill) =>
      sum + Math.round((bill.amount / household.members.length) * 100) / 100, 0)
    : 0;
  const memberPaid = member
    ? household.payments
      .filter(payment => payment.memberId.equals(member._id))
      .reduce((sum, payment) => sum + payment.amount, 0)
    : 0;
  send(res, {
    householdId: household.id,
    totalBills: Math.round(totalBills * 100) / 100,
    totalPaid: Math.round(totalPaid * 100) / 100,
    outstanding: Math.round((totalBills - totalPaid) * 100) / 100,
    memberShare: Math.round(share * 100) / 100,
    memberPaid: Math.round(memberPaid * 100) / 100,
    memberBalance: Math.round((share - memberPaid) * 100) / 100,
    billCount: household.bills.length,
    memberCount: household.members.length,
  });
}));

module.exports = router;

