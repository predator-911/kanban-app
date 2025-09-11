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
    clearError,
    createDemoBoard 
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
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <div className="animate-spin rounded-full h-20 w-20 border-4 border-blue-200"></div>
            <div className="animate-spin rounded-full h-20 w-20 border-t-4 border-blue-500 absolute top-0 left-0"></div>
          </div>
          <div className="mt-6">
            <h3 className="text-lg font-semibold text-gray-800">Loading your workspace</h3>
            <p className="text-gray-600 mt-2">Setting up your Kanban board...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-pink-50 flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <div className="bg-white rounded-2xl shadow-xl p-8 border border-red-100">
            <div className="mx-auto h-16 w-16 bg-red-100 rounded-full flex items-center justify-center mb-6">
              <svg className="h-8 w-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Oops! Something went wrong</h3>
            <p className="text-gray-600 mb-6">{error}</p>
            <div className="space-y-3">
              <button 
                onClick={() => {
                  clearError();
                  loadBoard(boardId);
                }}
                className="w-full bg-red-500 text-white px-6 py-3 rounded-xl hover:bg-red-600 transition-colors duration-200 font-medium shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
              >
                Try Again
              </button>
              <button 
                onClick={() => {
                  clearError();
                  createDemoBoard();
                }}
                className="w-full bg-blue-500 text-white px-6 py-3 rounded-xl hover:bg-blue-600 transition-colors duration-200 font-medium shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
              >
                Create Demo Board
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!currentBoard || !currentBoard.columns || currentBoard.columns.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50 flex items-center justify-center p-4">
        <div className="text-center max-w-lg">
          <div className="bg-white rounded-2xl shadow-xl p-12 border border-gray-100">
            <div className="mx-auto h-24 w-24 bg-gradient-to-r from-blue-100 to-purple-100 rounded-full flex items-center justify-center mb-8">
              <svg className="h-12 w-12 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14-7l-7 7-7-7m14 18l-7-7-7 7" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-4">Welcome to your workspace!</h3>
            <p className="text-gray-600 mb-8">
              Get started by creating your first Kanban board with sample tasks and columns.
            </p>
            <button 
              onClick={() => createDemoBoard()}
              className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-8 py-4 rounded-xl font-semibold hover:from-blue-600 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-1 text-lg"
            >
              <span className="flex items-center">
                <svg className="h-5 w-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Create Demo Board
              </span>
            </button>
            <p className="text-sm text-gray-500 mt-4">
              This will create a sample board with tasks to help you get started
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-gray-200/50 sticky top-0 z-10">
        <div className="px-6 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <div className="h-10 w-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14-7l-7 7-7-7m14 18l-7-7-7 7" />
                </svg>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{currentBoard.title}</h1>
                <PresenceIndicator />
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <NotificationBell />
              <div className="hidden sm:flex items-center space-x-2 text-sm text-gray-500">
                <div className="h-2 w-2 bg-green-400 rounded-full animate-pulse"></div>
                <span>Live sync active</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Board Content */}
      <div className="p-6">
        <div className="flex space-x-6 overflow-x-auto pb-6">
          <DragDropContext onDragEnd={onDragEnd}>
            {currentBoard.columns
              .sort((a, b) => a.order - b.order)
              .map((col) => (
                <Column key={col.id} column={col} />
              ))
            }
          </DragDropContext>
          
          {/* Add Column Button */}
          <div className="flex-shrink-0 w-80">
            <button className="w-full h-32 border-2 border-dashed border-gray-300 rounded-xl text-gray-500 hover:border-gray-400 hover:text-gray-600 transition-colors duration-200 flex flex-col items-center justify-center group">
              <div className="h-12 w-12 bg-gray-100 rounded-full flex items-center justify-center mb-2 group-hover:bg-gray-200 transition-colors duration-200">
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
              </div>
              <span className="font-medium">Add Column</span>
              <span className="text-xs mt-1 opacity-75">Create a new status</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Board;