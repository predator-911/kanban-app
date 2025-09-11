import create from 'zustand';
import axios from '../api';
import socket from '../utils/socket';

const useBoardStore = create((set, get) => ({
  boards: [],
  currentBoard: null,
  onlineUsers: [],
  notifications: [],
  editing: {},
  loading: false,
  error: null,

  loadBoard: async (boardId) => {
    set({ loading: true, error: null });
    try {
      // First try to get the board
      let board;
      try {
        const res = await axios.get(`/boards/${boardId}`);
        board = res.data;
      } catch (err) {
        if (err.response?.status === 404) {
          // Board doesn't exist, create it
          console.log('Board not found, creating new board...');
          await get().createDemoBoard();
          const res = await axios.get(`/boards/${boardId}`);
          board = res.data;
        } else {
          throw err;
        }
      }

      set({ currentBoard: board, loading: false });
      
      // Join the board room via socket
      if (socket.connected) {
        socket.emit('joinBoard', boardId);
      } else {
        socket.on('connect', () => {
          socket.emit('joinBoard', boardId);
        });
      }
    } catch (err) {
      console.error('Failed to load board:', err);
      set({ 
        error: err.response?.data?.error || 'Failed to load board', 
        loading: false 
      });
    }
  },

  createDemoBoard: async () => {
    try {
      // Create a demo board with sample data
      const boardRes = await axios.post('/boards', { title: 'My Kanban Board' });
      const boardId = boardRes.data.id;

      // Create columns
      const todoCol = await axios.post('/columns', { 
        title: 'To Do', 
        boardId, 
        order: 0 
      });
      const progressCol = await axios.post('/columns', { 
        title: 'In Progress', 
        boardId, 
        order: 1 
      });
      const doneCol = await axios.post('/columns', { 
        title: 'Done', 
        boardId, 
        order: 2 
      });

      // Create sample cards
      await axios.post('/cards', {
        title: 'Welcome to your Kanban board!',
        description: 'Click on me to edit. Drag me to move between columns.',
        columnId: todoCol.data.id,
        order: 0,
        boardId,
        labels: ['welcome']
      });

      await axios.post('/cards', {
        title: 'Add your first task',
        description: 'Start organizing your work with cards',
        columnId: todoCol.data.id,
        order: 1,
        boardId,
        labels: ['task']
      });

      await axios.post('/cards', {
        title: 'Sample in-progress item',
        description: 'This shows how work in progress looks',
        columnId: progressCol.data.id,
        order: 0,
        boardId
      });

      await axios.post('/cards', {
        title: 'Completed task',
        description: 'Great job! This task is finished.',
        columnId: doneCol.data.id,
        order: 0,
        boardId,
        labels: ['completed']
      });

      return boardRes.data;
    } catch (err) {
      console.error('Failed to create demo board:', err);
      throw err;
    }
  },

  updateCardOptimistic: (cardId, updates) => {
    const board = get().currentBoard;
    if (!board) return;

    const columns = board.columns.map(col => ({
      ...col,
      cards: col.cards.map(card => 
        card.id === cardId ? { ...card, ...updates, updatedAt: new Date() } : card
      )
    }));
    
    set({ currentBoard: { ...board, columns } });
    
    socket.emit('updateCard', { 
      boardId: board.id, 
      cardId, 
      updates, 
      clientUpdatedAt: new Date() 
    });
  },

  moveCardOptimistic: (cardId, newColumnId, newOrder) => {
    const board = get().currentBoard;
    if (!board) return;

    let cardToMove;
    
    const columns = board.columns.map(col => {
      const filteredCards = col.cards.filter(card => {
        if (card.id === cardId) {
          cardToMove = { ...card };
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
      cardToMove.updatedAt = new Date();
      
      targetColumn.cards.splice(newOrder, 0, cardToMove);
      
      targetColumn.cards.forEach((card, index) => {
        card.order = index;
      });
    }

    set({ currentBoard: { ...board, columns } });
    
    socket.emit('moveCard', { 
      boardId: board.id, 
      cardId, 
      newColumnId, 
      newOrder, 
      clientUpdatedAt: new Date() 
    });
  },

  addNotification: (notification) => {
    const notifications = get().notifications;
    set({ notifications: [...notifications, notification] });
  },

  clearError: () => set({ error: null }),
}));

// Socket event listeners
socket.on('connect', () => {
  console.log('Connected to server');
});

socket.on('cardUpdated', ({ cardId, updates }) => {
  const state = useBoardStore.getState();
  if (!state.currentBoard) return;

  const columns = state.currentBoard.columns.map(col => ({
    ...col,
    cards: col.cards.map(card => 
      card.id === cardId ? { ...card, ...updates } : card
    )
  }));
  
  useBoardStore.setState({ currentBoard: { ...state.currentBoard, columns } });
});

socket.on('cardMoved', ({ cardId, newColumnId, newOrder }) => {
  const state = useBoardStore.getState();
  if (!state.currentBoard) return;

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
  
  useBoardStore.setState({ currentBoard: { ...state.currentBoard, columns } });
});

socket.on('onlineUsers', (users) => {
  useBoardStore.setState({ onlineUsers: users });
});

socket.on('notification', (notif) => {
  useBoardStore.getState().addNotification(notif);
});

socket.on('conflict', (data) => {
  alert('Conflict detected! Reloading board data...');
  const state = useBoardStore.getState();
  if (state.currentBoard) {
    state.loadBoard(state.currentBoard.id);
  }
});

socket.on('editingCard', ({ userId, username, cardId }) => {
  const state = useBoardStore.getState();
  useBoardStore.setState({
    editing: { ...state.editing, [cardId]: { userId, username } },
  });
});

socket.on('stopEditingCard', ({ userId, username, cardId }) => {
  const state = useBoardStore.getState();
  const editing = { ...state.editing };
  if (editing[cardId]?.userId === userId) {
    delete editing[cardId];
  }
  useBoardStore.setState({ editing });
});

export default useBoardStore;