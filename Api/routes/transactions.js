const express = require('express');
const controller = require('../controllers/transactions');
const { isAuth } = require('../middlewares/isAuth');

const router = express.Router();

router.use(isAuth); // Protect all transaction routes

router.route('/')
    .get(controller.get)
    .post(controller.create);

router.route('/:id')
    .get(controller.getById)
    .patch(controller.update)
    .delete(controller.delete);

module.exports = router;
