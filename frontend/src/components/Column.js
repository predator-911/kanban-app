import React from 'react';
import { Droppable } from 'react-beautiful-dnd';
import Card from './Card';

const Column = ({ column }) => {
  const getColumnStyle = (title) => {
    if (title.includes('To Do') || title.includes('📝')) {
      return 'bg-gradient-to-br from-gray-50 to-gray-100 border-gray-200';
    } else if (title.includes('Progress') || title.includes('🚀')) {
      return 'bg-gradient-to-br from-yellow-50 to-orange-50 border-yellow-200';
    } else if (title.includes('Review') || title.includes('👀')) {
      return 'bg-gradient-to-br from-purple-50 to-indigo-50 border-purple-200';
    } else if (title.includes('Done') || title.includes('✅')) {
      return 'bg-gradient-to-br from-green-50 to-emerald-50 border-green-200';
    }
    return 'bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200';
  };

  const getHeaderStyle = (title) => {
    if (title.includes('To Do') || title.includes('📝')) {
      return 'bg-gray-100 text-gray-700 border-gray-200';
    } else if (title.includes('Progress') || title.includes('🚀')) {
      return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    } else if (title.includes('Review') || title.includes('👀')) {
      return 'bg-purple-100 text-purple-800 border-purple-200';
    } else if (title.includes('Done') || title.includes('✅')) {
      return 'bg-green-100 text-green-800 border-green-200';
    }
    return 'bg-blue-100 text-blue-800 border-blue-200';
  };

  const cardCount = column.cards?.length || 0;

  return (
    <div className={`rounded-2xl shadow-sm border-2 w-80 flex-shrink-0 ${getColumnStyle(column.title)}`}>
      {/* Column Header */}
      <div className={`px-4 py-3 rounded-t-2xl border-b-2 ${getHeaderStyle(column.title)}`}>
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-lg truncate">{column.title}</h2>
          <div className="flex items-center space-x-2">
            <span className="text-xs font-medium px-2 py-1 bg-white/50 rounded-full">
              {cardCount}
            </span>
            <button className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 p-1 hover:bg-white/20 rounded">
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Cards Container */}
      <Droppable droppableId={column.id.toString()}>
        {(provided, snapshot) => (
          <div 
            ref={provided.innerRef} 
            {...provided.droppableProps} 
            className={`p-4 min-h-[600px] transition-colors duration-200 ${
              snapshot.isDraggingOver ? 'bg-white/30' : ''
            }`}
          >
            <div className="space-y-3">
              {column.cards?.map((card, index) => (
                <Card key={card.id} card={card} index={index} />
              ))}
              {provided.placeholder}
            </div>
            
            {/* Empty State */}
            {cardCount === 0 && !snapshot.isDraggingOver && (
              <div className="text-center py-12 text-gray-400">
                <div className="mx-auto h-16 w-16 bg-white/50 rounded-full flex items-center justify-center mb-4">
                  <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                </div>
                <p className="text-sm font-medium">No cards yet</p>
                <p className="text-xs mt-1">Drag cards here or create new ones</p>
              </div>
            )}
            
            {/* Drop Zone Indicator */}
            {snapshot.isDraggingOver && (
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-4 text-center text-gray-500 bg-white/20">
                <svg className="mx-auto h-8 w-8 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                </svg>
                <p className="text-sm font-medium">Drop card here</p>
              </div>
            )}
            
            {/* Add Card Button */}
            <button className="w-full mt-3 p-3 border-2 border-dashed border-gray-300 rounded-xl text-gray-500 hover:border-gray-400 hover:text-gray-600 hover:bg-white/30 transition-all duration-200 text-sm font-medium">
              <div className="flex items-center justify-center">
                <svg className="h-4 w-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Add a card
              </div>
            </button>
          </div>
        )}
      </Droppable>
    </div>
  );
};

export default Column;