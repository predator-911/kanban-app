const express = require('express');
const columnController = require('../controllers/columnController');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

router.post('/', authMiddleware, columnController.createColumn);

module.exports = router;