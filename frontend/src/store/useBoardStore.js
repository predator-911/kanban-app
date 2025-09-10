import create from 'zustand';
import axios from '../api';
import socket from '../utils/socket';

const useBoardStore = create((set, get) => ({
  boards: [],
  currentBoard: null,
  onlineUsers: [],
  notifications: [],
  editing: {},
  loadBoard: async (boardId) => {
    const res = await axios.get(`/boards/${boardId}`);
    set({ currentBoard: res.data });
    socket.emit('joinBoard', boardId);
  },
  updateCardOptimistic: (cardId, updates) => {
    const board = get().currentBoard;
    const columns = board.columns.map(col => ({
      ...col,
      cards: col.cards.map(card => card.id === cardId ? { ...card, ...updates } : card)
    }));
    set({ currentBoard: { ...board, columns } });
    socket.emit('updateCard', { boardId: board.id, cardId, updates, clientUpdatedAt: new Date() });
  },
  moveCardOptimistic: (cardId, newColumnId, newOrder) => {
    const board = get().currentBoard;
    let cardToMove;
    const columns = board.columns.map(col => {
      const filteredCards = col.cards.filter(card => {
        if (card.id === cardId) {
          cardToMove = card;
          return false;
        }
        return true;
      });
      return { ...col, cards: filteredCards };
    });
    const targetColumn = columns.find(col => col.id === newColumnId);
    if (cardToMove && targetColumn) {
      cardToMove.columnId = newColumnId;
      cardToMove.order = newOrder;
      targetColumn.cards = [...targetColumn.cards, cardToMove].sort((a, b) => a.order - b.order);
    }
    set({ currentBoard: { ...board, columns } });
    socket.emit('moveCard', { boardId: board.id, cardId, newColumnId, newOrder, clientUpdatedAt: new Date() });
  },
}));

socket.on('cardUpdated', ({ cardId, updates }) => {
  useBoardStore.setState((state) => {
    const columns = state.currentBoard.columns.map(col => ({
      ...col,
      cards: col.cards.map(card => card.id === cardId ? { ...card, ...updates } : card)
    }));
    return { currentBoard: { ...state.currentBoard, columns } };
  });
});
socket.on('cardMoved', ({ cardId, newColumnId, newOrder }) => {
  useBoardStore.setState((state) => {
    let cardToMove;
    const columns = state.currentBoard.columns.map(col => {
      const filteredCards = col.cards.filter(card => {
        if (card.id === cardId) {
          cardToMove = card;
          return false;
        }
        return true;
      });
      return { ...col, cards: filteredCards };
    });
    const targetColumn = columns.find(col => col.id === newColumnId);
    if (cardToMove && targetColumn) {
      cardToMove.columnId = newColumnId;
      cardToMove.order = newOrder;
      targetColumn.cards = [...targetColumn.cards, cardToMove].sort((a, b) => a.order - b.order);
    }
    return { currentBoard: { ...state.currentBoard, columns } };
  });
});
socket.on('onlineUsers', (users) => useBoardStore.setState({ onlineUsers: users }));
socket.on('notification', (notif) => useBoardStore.setState({ notifications: [...useBoardStore.getState().notifications, notif] }));
socket.on('conflict', (data) => {
  alert('Conflict detected! Reverting changes.');
  useBoardStore.getState().loadBoard(data.boardId); // Reload to resolve
});
socket.on('editingCard', ({ userId, username, cardId }) => {
  useBoardStore.setState((state) => ({
    editing: { ...state.editing, [cardId]: { userId, username } },
  }));
});
socket.on('stopEditingCard', ({ userId, username, cardId }) => {
  useBoardStore.setState((state) => {
    const editing = { ...state.editing };
    if (editing[cardId]?.userId === userId) delete editing[cardId];
    return { editing };
  });
});

export default useBoardStore;