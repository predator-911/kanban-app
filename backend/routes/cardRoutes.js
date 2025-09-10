const express = require('express');
const cardController = require('../controllers/cardController');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

router.post('/', authMiddleware, cardController.createCard);

module.exports = router;