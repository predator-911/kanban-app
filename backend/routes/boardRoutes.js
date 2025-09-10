const express = require('express');
const boardController = require('../controllers/boardController');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

router.post('/', authMiddleware, boardController.createBoard);
router.get('/:id', authMiddleware, boardController.getBoard);

module.exports = router;