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
      let board;
      try {
        const res = await axios.get(`/boards/${boardId}`);
        board = res.data;
      } catch (err) {
        if (err.response?.status === 404) {
          console.log('Board not found, creating demo board...');
          board = await get().createDemoBoard(boardId);
        } else {
          throw err;
        }
      }

      set({ currentBoard: board, loading: false });
      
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

  createDemoBoard: async (boardId = null) => {
    try {
      set({ loading: true });
      
      // Create the board with specific ID if provided
      const boardData = { title: 'My Kanban Board' };
      const boardRes = await axios.post('/boards', boardData);
      const createdBoardId = boardRes.data.id;

      // Create columns
      const todoCol = await axios.post('/columns', { 
        title: '📝 To Do', 
        boardId: createdBoardId, 
        order: 0 
      });
      
      const progressCol = await axios.post('/columns', { 
        title: '🚀 In Progress', 
        boardId: createdBoardId, 
        order: 1 
      });
      
      const reviewCol = await axios.post('/columns', { 
        title: '👀 Review', 
        boardId: createdBoardId, 
        order: 2 
      });
      
      const doneCol = await axios.post('/columns', { 
        title: '✅ Done', 
        boardId: createdBoardId, 
        order: 3 
      });

      // Create sample cards
      await axios.post('/cards', {
        title: '🎉 Welcome to your Kanban board!',
        description: 'Click on this card to edit it. You can change the title, description, add labels, and assign due dates. Drag cards between columns to update their status.',
        columnId: todoCol.data.id,
        order: 0,
        labels: ['welcome', 'tutorial'],
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() // 7 days from now
      });

      await axios.post('/cards', {
        title: '📋 Plan your first project',
        description: 'Break down your project into smaller, manageable tasks. Each task becomes a card on this board.',
        columnId: todoCol.data.id,
        order: 1,
        labels: ['planning', 'high-priority']
      });

      await axios.post('/cards', {
        title: '🔍 Research task',
        description: 'Currently investigating the best approach for the new feature implementation.',
        columnId: progressCol.data.id,
        order: 0,
        labels: ['research']
      });

      await axios.post('/cards', {
        title: '💻 Implement core functionality',
        description: 'Working on the main features of the application.',
        columnId: progressCol.data.id,
        order: 1,
        labels: ['development', 'backend']
      });

      await axios.post('/cards', {
        title: '🎨 UI/UX improvements',
        description: 'Enhanced the user interface based on feedback. Ready for final review.',
        columnId: reviewCol.data.id,
        order: 0,
        labels: ['design', 'frontend']
      });

      await axios.post('/cards', {
        title: '📱 Mobile responsiveness',
        description: 'Successfully implemented responsive design. App now works perfectly on mobile devices.',
        columnId: doneCol.data.id,
        order: 0,
        labels: ['mobile', 'responsive', 'completed']
      });

      await axios.post('/cards', {
        title: '🚀 Initial setup',
        description: 'Project initialization and basic structure setup completed.',
        columnId: doneCol.data.id,
        order: 1,
        labels: ['setup', 'completed']
      });

      // Fetch the complete board with all relations
      const completeBoard = await axios.get(`/boards/${createdBoardId}`);
      set({ loading: false });
      
      return completeBoard.data;
    } catch (err) {
      console.error('Failed to create demo board:', err);
      set({ loading: false, error: 'Failed to create demo board' });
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