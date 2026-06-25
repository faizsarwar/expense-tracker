const Transaction = require('../models/transaction');
const { SendData, ServerError, NotFound } = require('../helpers/response');

const getUserFromReq = (req, res) => {
    return req.user || res.locals?.user;
};

module.exports.get = async (req, res, next) => {
    try {
        const user = getUserFromReq(req, res);
        if (!user) return next(ServerError({ message: 'User not found in request' }));

        const { type, category, startDate, endDate } = req.query;
        const query = { user: user.id || user._id };

        if (type) query.type = type;
        if (category) query.category = category;
        if (startDate || endDate) {
            query.date = {};
            if (startDate) query.date.$gte = new Date(startDate);
            if (endDate) query.date.$lte = new Date(endDate);
        }

        const data = await Transaction.find(query).sort({ date: -1 });
        return next(SendData(data));
    } catch (err) {
        return next(ServerError(err));
    }
};

module.exports.getById = async (req, res, next) => {
    try {
        const user = getUserFromReq(req, res);
        if (!user) return next(ServerError({ message: 'User not found in request' }));

        const transaction = await Transaction.findOne({ _id: req.params.id, user: user.id || user._id });
        if (!transaction) return next(NotFound());
        return next(SendData(transaction));
    } catch (err) {
        return next(ServerError(err));
    }
};

module.exports.create = async (req, res, next) => {
    try {
        const user = getUserFromReq(req, res);
        if (!user) return next(ServerError({ message: 'User not found in request' }));

        const transaction = new Transaction({
            ...req.body,
            user: user.id || user._id
        });
        await transaction.save();
        return next(SendData(transaction));
    } catch (err) {
        return next(ServerError(err));
    }
};

module.exports.update = async (req, res, next) => {
    try {
        const user = getUserFromReq(req, res);
        if (!user) return next(ServerError({ message: 'User not found in request' }));

        const transaction = await Transaction.findOneAndUpdate(
            { _id: req.params.id, user: user.id || user._id },
            req.body,
            { new: true }
        );
        if (!transaction) return next(NotFound());
        return next(SendData(transaction));
    } catch (err) {
        return next(ServerError(err));
    }
};

module.exports.delete = async (req, res, next) => {
    try {
        const user = getUserFromReq(req, res);
        if (!user) return next(ServerError({ message: 'User not found in request' }));

        const transaction = await Transaction.findOne({ _id: req.params.id, user: user.id || user._id });
        if (!transaction) return next(NotFound());

        if (transaction.softDelete) {
            await transaction.softDelete();
        } else {
            await Transaction.deleteOne({ _id: req.params.id });
        }

        return next(SendData({ message: 'Transaction deleted successfully' }));
    } catch (err) {
        return next(ServerError(err));
    }
};
