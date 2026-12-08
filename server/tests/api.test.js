import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';
import { ensureDemoUserExists } from '../src/services/demoDataService.js';

let mongod = null;
let server = null;
let baseUrl = '';
let tempDbPath = '';

async function startBackend() {
  mongod = await MongoMemoryServer.create({
    instance: {
      dbName: 'fintwin_test',
      dbPath: tempDbPath,
      storageEngine: 'wiredTiger',
    },
  });
  await mongoose.connect(mongod.getUri('fintwin_test'));
  await ensureDemoUserExists();

  const app = createApp();
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const addr = server.address();
      baseUrl = `http://127.0.0.1:${addr.port}/api`;
      resolve();
    });
  });
}

async function stopBackend() {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
    server = null;
  }
  if (mongoose.connection.readyState === 1) {
    try {
      await mongoose.connection.db.admin().command({ fsync: 1 });
    } catch {
      // ignore
    }
  }
  await mongoose.disconnect();
  if (mongod) {
    await mongod.stop({ doCleanup: false });
    mongod = null;
  }
}

async function apiReq(endpoint, { method = 'GET', token, body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${baseUrl}${endpoint}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

test('End-to-End Personal Financial Digital Twin Verification', async (t) => {
  tempDbPath = fs.mkdtempSync(path.join(os.tmpdir(), 'fintwin-db-'));
  await startBackend();

  t.after(async () => {
    await stopBackend();
    fs.rmSync(tempDbPath, { recursive: true, force: true });
  });

  let userAToken = '';
  let userBToken = '';
  let txIncomeId = '';
  let txExpenseId = '';
  let budgetId = '';
  let goalId = '';

  await t.test('1. Registration, login, and protected routes', async () => {
    const unauth = await apiReq('/profile');
    assert.equal(unauth.status, 401);

    const regA = await apiReq('/auth/register', {
      method: 'POST',
      body: {
        name: 'Alice Tester',
        email: 'alice@example.com',
        password: 'Password123',
        monthlyIncome: 40000,
        openingBalance: 10000,
      },
    });
    assert.equal(regA.status, 201);
    assert.ok(regA.data.token);
    assert.equal(regA.data.profile.summary.availableBalance, 10000);

    const loginA = await apiReq('/auth/login', {
      method: 'POST',
      body: { email: 'alice@example.com', password: 'Password123' },
    });
    assert.equal(loginA.status, 200);
    userAToken = loginA.data.token;

    const regB = await apiReq('/auth/register', {
      method: 'POST',
      body: {
        name: 'Bob Tester',
        email: 'bob@example.com',
        password: 'Password123',
        monthlyIncome: 20000,
        openingBalance: 5000,
      },
    });
    assert.equal(regB.status, 201);
    userBToken = regB.data.token;
  });

  await t.test('2-6. Transaction CRUD & dynamic profile recalculation', async () => {
    // Add income: +15,000 -> Available = 10,000 + 15,000 = 25,000
    const addInc = await apiReq('/transactions', {
      method: 'POST',
      token: userAToken,
      body: {
        type: 'income',
        category: 'Salary',
        amount: 15000,
        date: new Date().toISOString(),
        description: 'Monthly salary credit',
      },
    });
    assert.equal(addInc.status, 201);
    txIncomeId = addInc.data.transaction.id;
    assert.equal(addInc.data.profile.summary.totalIncome, 15000);
    assert.equal(addInc.data.profile.summary.availableBalance, 25000);

    // Add expense: -4,000 Food -> Available = 21,000
    const addExp = await apiReq('/transactions', {
      method: 'POST',
      token: userAToken,
      body: {
        type: 'expense',
        category: 'Food',
        amount: 4000,
        date: new Date().toISOString(),
        description: 'Monthly groceries',
      },
    });
    assert.equal(addExp.status, 201);
    txExpenseId = addExp.data.transaction.id;
    assert.equal(addExp.data.profile.summary.totalExpenses, 4000);
    assert.equal(addExp.data.profile.summary.availableBalance, 21000);

    // Edit expense: 4,000 -> 5,500 -> Available = 19,500
    const editExp = await apiReq(`/transactions/${txExpenseId}`, {
      method: 'PUT',
      token: userAToken,
      body: { amount: 5500, description: 'Monthly groceries + dining' },
    });
    assert.equal(editExp.status, 200);
    assert.equal(editExp.data.profile.summary.totalExpenses, 5500);
    assert.equal(editExp.data.profile.summary.availableBalance, 19500);

    // Add & delete temporary expense
    const tempExp = await apiReq('/transactions', {
      method: 'POST',
      token: userAToken,
      body: {
        type: 'expense',
        category: 'Other',
        amount: 500,
        date: new Date().toISOString(),
        description: 'Temp entry',
      },
    });
    assert.equal(tempExp.data.profile.summary.availableBalance, 19000);

    const delExp = await apiReq(`/transactions/${tempExp.data.transaction.id}`, {
      method: 'DELETE',
      token: userAToken,
    });
    assert.equal(delExp.status, 200);
    assert.equal(delExp.data.profile.summary.availableBalance, 19500);
  });

  await t.test('7. Budget creation & utilization tracking', async () => {
    const createBudget = await apiReq('/budgets', {
      method: 'POST',
      token: userAToken,
      body: { category: 'Food', limit: 6000 },
    });
    assert.equal(createBudget.status, 201);
    budgetId = createBudget.data.budget.id;
    assert.equal(createBudget.data.budget.spentAmount, 5500);
    assert.equal(createBudget.data.budget.remainingAmount, 500);
    assert.equal(createBudget.data.budget.status, 'warning'); // 5500/6000 = 91.7% >= 80%

    const createShopBudget = await apiReq('/budgets', {
      method: 'POST',
      token: userAToken,
      body: { category: 'Shopping', limit: 5000 },
    });
    assert.equal(createShopBudget.status, 201);
  });

  await t.test('8. Savings goal creation, zero-target safety & idempotent contribution', async () => {
    // Zero-target edge case
    const zeroGoal = await apiReq('/savings', {
      method: 'POST',
      token: userAToken,
      body: { title: 'Zero Target Check', targetAmount: 0, initialAmount: 0 },
    });
    assert.equal(zeroGoal.status, 201);
    assert.equal(zeroGoal.data.goal.progressPct, 0);
    await apiReq(`/savings/${zeroGoal.data.goal.id}`, {
      method: 'DELETE',
      token: userAToken,
    });

    const goalRes = await apiReq('/savings', {
      method: 'POST',
      token: userAToken,
      body: { title: 'Emergency Reserve', targetAmount: 20000, initialAmount: 5000 },
    });
    assert.equal(goalRes.status, 201);
    goalId = goalRes.data.goal.id;
    assert.equal(goalRes.data.goal.progressPct, 25);

    const contribRes = await apiReq(`/savings/${goalId}/contribute`, {
      method: 'POST',
      token: userAToken,
      body: { amount: 5000, note: 'Top up', clientRequestId: 'req-unique-1' },
    });
    assert.equal(contribRes.status, 201);
    assert.equal(contribRes.data.goal.currentAmount, 10000);
    assert.equal(contribRes.data.goal.progressPct, 50);

    // Duplicate contribution request must be rejected
    const dupContrib = await apiReq(`/savings/${goalId}/contribute`, {
      method: 'POST',
      token: userAToken,
      body: { amount: 5000, note: 'Top up', clientRequestId: 'req-unique-1' },
    });
    assert.equal(dupContrib.status, 409);
  });

  await t.test('9-10. Simulated transaction ingestion & duplicate/invalid rejection', async () => {
    const invalidSim = await apiReq('/simulate/transaction', {
      method: 'POST',
      token: userAToken,
      body: {
        eventId: 'sim_bad_1',
        type: 'expense',
        category: 'Food',
        amount: -100,
      },
    });
    assert.equal(invalidSim.status, 400);

    const validSim = await apiReq('/simulate/transaction', {
      method: 'POST',
      token: userAToken,
      body: {
        eventId: 'sim_event_001',
        type: 'income',
        category: 'Refund',
        amount: 500,
        description: 'Simulated cashback',
      },
    });
    assert.equal(validSim.status, 201);
    // Available balance: 19,500 + 500 = 20,000
    assert.equal(validSim.data.profile.summary.availableBalance, 20000);

    const dupSim = await apiReq('/simulate/transaction', {
      method: 'POST',
      token: userAToken,
      body: {
        eventId: 'sim_event_001',
        type: 'income',
        category: 'Refund',
        amount: 500,
      },
    });
    assert.equal(dupSim.status, 409);
  });

  await t.test('11-13. Purchase evaluation (SAFE, CONSIDER, NOT RECOMMENDED), non-mutation, and single confirm', async () => {
    // Current Available = 20,000; Shopping budget = 5,000 (spent 0); Food remaining = 500
    const safeEval = await apiReq('/purchase/evaluate', {
      method: 'POST',
      token: userAToken,
      body: { name: 'Headphones', amount: 1500, category: 'Shopping' },
    });
    assert.equal(safeEval.status, 200);
    assert.equal(safeEval.data.evaluation.decision, 'SAFE');
    assert.equal(safeEval.data.evaluation.metrics.projectedBalance, 18500);

    // Exceeds Food remaining budget (500), though overall balance remains 18,800 -> CONSIDER
    const considerEval = await apiReq('/purchase/evaluate', {
      method: 'POST',
      token: userAToken,
      body: { name: 'Team Dinner', amount: 1200, category: 'Food' },
    });
    assert.equal(considerEval.status, 200);
    assert.equal(considerEval.data.evaluation.decision, 'CONSIDER');

    // Exceeds available balance (20,000) -> NOT RECOMMENDED
    const badEval = await apiReq('/purchase/evaluate', {
      method: 'POST',
      token: userAToken,
      body: { name: 'Laptop', amount: 35000, category: 'Shopping' },
    });
    assert.equal(badEval.status, 200);
    assert.equal(badEval.data.evaluation.decision, 'NOT RECOMMENDED');
    assert.equal(badEval.data.evaluation.metrics.projectedBalance, -15000);

    // Confirm evaluations did NOT mutate actual balance (still 20,000)
    const profileAfterEval = await apiReq('/profile', { token: userAToken });
    assert.equal(profileAfterEval.data.profile.summary.availableBalance, 20000);

    // Confirm purchase once -> creates exactly 1 expense (20,000 - 1,500 = 18,500)
    const confirm1 = await apiReq('/purchase/confirm', {
      method: 'POST',
      token: userAToken,
      body: {
        name: 'Headphones',
        amount: 1500,
        category: 'Shopping',
        idempotencyKey: 'confirm-key-123',
      },
    });
    assert.equal(confirm1.status, 201);
    assert.equal(confirm1.data.profile.summary.availableBalance, 18500);

    // Duplicate confirm with same key is rejected
    const confirmDup = await apiReq('/purchase/confirm', {
      method: 'POST',
      token: userAToken,
      body: {
        name: 'Headphones',
        amount: 1500,
        category: 'Shopping',
        idempotencyKey: 'confirm-key-123',
      },
    });
    assert.equal(confirmDup.status, 409);
  });

  await t.test('15. Cross-user data isolation', async () => {
    const bobTxList = await apiReq('/transactions', { token: userBToken });
    assert.equal(bobTxList.status, 200);
    assert.equal(bobTxList.data.transactions.length, 0);

    // Bob cannot edit or delete Alice's transaction, budget, or savings goal
    const bobEditAliceTx = await apiReq(`/transactions/${txIncomeId}`, {
      method: 'PUT',
      token: userBToken,
      body: { amount: 1 },
    });
    assert.equal(bobEditAliceTx.status, 404);

    const bobDeleteAliceBudget = await apiReq(`/budgets/${budgetId}`, {
      method: 'DELETE',
      token: userBToken,
    });
    assert.equal(bobDeleteAliceBudget.status, 404);

    const bobContribAliceGoal = await apiReq(`/savings/${goalId}/contribute`, {
      method: 'POST',
      token: userBToken,
      body: { amount: 100 },
    });
    assert.equal(bobContribAliceGoal.status, 404);
  });

  await t.test('14. Persistence after backend & database restart', async () => {
    await stopBackend();
    await startBackend();

    const loginAfterRestart = await apiReq('/auth/login', {
      method: 'POST',
      body: { email: 'alice@example.com', password: 'Password123' },
    });
    assert.equal(loginAfterRestart.status, 200);
    assert.equal(loginAfterRestart.data.profile.summary.availableBalance, 18500);
    assert.equal(loginAfterRestart.data.profile.summary.totalSaved, 10000);
    assert.equal(loginAfterRestart.data.profile.budgets.length, 2);
  });

  await t.test('Demo login & isolated demo reset', async () => {
    const demo = await apiReq('/auth/demo-login', { method: 'POST' });
    assert.equal(demo.status, 200);
    assert.equal(demo.data.profile.summary.availableBalance, 52200);
    assert.equal(demo.data.profile.savingsGoals.length, 2);
    assert.equal(demo.data.profile.commitments.length, 2);

    // Alice's balance must still be untouched
    const aliceProfile = await apiReq('/profile', { token: userAToken });
    assert.equal(aliceProfile.data.profile.summary.availableBalance, 18500);
  });
});
