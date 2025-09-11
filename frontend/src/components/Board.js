import React from 'react';
import { DragDropContext } from 'react-beautiful-dnd';
import useBoardStore from '../store/useBoardStore';
import Column from './Column';
import PresenceIndicator from './PresenceIndicator';
import NotificationBell from './NotificationBell';

const Board = ({ boardId }) => {
  const { 
    currentBoard, 
    loadBoard, 
    loading, 
    error, 
    clearError 
  } = useBoardStore();

  React.useEffect(() => {
    loadBoard(boardId);
  }, [boardId]);

  const onDragEnd = (result) => {
    if (!result.destination) return;
    
    const { source, destination, draggableId } = result;
    
    if (
      source.droppableId !== destination.droppableId || 
      source.index !== destination.index
    ) {
      useBoardStore.getState().moveCardOptimistic(
        parseInt(draggableId),
        parseInt(destination.droppableId),
        destination.index
      );
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading your board...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="bg-red-100 border border-red-400 text-red-700 px-6 py-4 rounded">
            <h3 className="font-bold">Error loading board</h3>
            <p className="mt-2">{error}</p>
            <button 
              onClick={() => {
                clearError();
                loadBoard(boardId);
              }}
              className="mt-4 bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!currentBoard) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <p className="text-gray-600">No board data available</p>
          <button 
            onClick={() => loadBoard(boardId)}
            className="mt-4 bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
          >
            Reload
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col p-4 bg-gray-100 min-h-screen">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">{currentBoard.title}</h1>
          <PresenceIndicator />
        </div>
        <NotificationBell />
      </div>
      
      <div className="flex space-x-6 overflow-x-auto pb-4">
        <DragDropContext onDragEnd={onDragEnd}>
          {currentBoard.columns && currentBoard.columns.length > 0 ? (
            currentBoard.columns
              .sort((a, b) => a.order - b.order)
              .map((col) => (
                <Column key={col.id} column={col} />
              ))
          ) : (
            <div className="flex items-center justify-center w-full h-64 text-gray-500">
              <div className="text-center">
                <p>No columns found</p>
                <button 
                  onClick={() => useBoardStore.getState().createDemoBoard()}
                  className="mt-2 bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
                >
                  Create Demo Board
                </button>
              </div>
            </div>
          )}
        </DragDropContext>
      </div>
    </div>
  );
};

export default Board;