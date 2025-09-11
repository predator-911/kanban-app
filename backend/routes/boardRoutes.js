const express = require('express');
const boardController = require('../controllers/boardController');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

router.get('/', authMiddleware, boardController.getAllBoards);
router.post('/', authMiddleware, boardController.createBoard);
router.get('/:id', authMiddleware, boardController.getBoard);
router.put('/:id', authMiddleware, boardController.updateBoard);
router.delete('/:id', authMiddleware, boardController.deleteBoard);

module.exports = router;