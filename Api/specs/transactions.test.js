const supertest = require('supertest');
const app = require('../app');
const db = require('../db/connect-test');
const User = require('../models/user');
const Transaction = require('../models/transaction');
const { genereteAuthToken } = require('../helpers/auth');

const agent = supertest.agent(app);

let user;
let token;

beforeAll(async () => await db.connect());
beforeEach(async () => {
    await db.clear();

    user = await new User({
        email: 'test@meblabs.com',
        password: 'testtest',
        name: 'Test',
        lastname: 'User',
        active: true
    }).save();

    token = genereteAuthToken(user).token;
});

afterAll(async () => await db.close());

describe('Transactions API', () => {
    test('POST /transactions - Create a new transaction', async () => {
        const res = await agent
            .post('/transactions')
            .set('Cookie', `accessToken=${token}`)
            .send({
                amount: 100,
                category: 'Food',
                date: new Date(),
                description: 'Lunch',
                type: 'expense'
            })
            .expect(200);

        expect(res.body.amount).toBe(100);
        expect(res.body.category).toBe('Food');
        expect(res.body.type).toBe('expense');
    });

    test('GET /transactions - Get all transactions for user', async () => {
        await new Transaction({
            amount: 50,
            category: 'Transport',
            date: new Date(),
            type: 'expense',
            user: user.id
        }).save();

        const res = await agent
            .get('/transactions')
            .set('Cookie', `accessToken=${token}`)
            .expect(200);

        expect(res.body.length).toBe(1);
        expect(res.body[0].category).toBe('Transport');
    });

    test('PATCH /transactions/:id - Update a transaction', async () => {
        const transaction = await new Transaction({
            amount: 50,
            category: 'Transport',
            date: new Date(),
            type: 'expense',
            user: user.id
        }).save();

        const res = await agent
            .patch(`/transactions/${transaction.id}`)
            .set('Cookie', `accessToken=${token}`)
            .send({ amount: 60 })
            .expect(200);

        expect(res.body.amount).toBe(60);
    });

    test('DELETE /transactions/:id - Delete a transaction', async () => {
        const transaction = await new Transaction({
            amount: 50,
            category: 'Transport',
            date: new Date(),
            type: 'expense',
            user: user.id
        }).save();

        await agent
            .delete(`/transactions/${transaction.id}`)
            .set('Cookie', `accessToken=${token}`)
            .expect(200);

        const check = await Transaction.findOne({ _id: transaction.id, deleted: true });
        expect(check.deleted).toBe(true);
    });
});
