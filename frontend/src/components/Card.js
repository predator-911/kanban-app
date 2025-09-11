import React, { useState } from 'react';
import { Draggable } from 'react-beautiful-dnd';
import socket from '../utils/socket';
import useBoardStore from '../store/useBoardStore';

const Card = ({ card, index }) => {
  const [editing, setEditing] = useState({ title: false, description: false });
  const [title, setTitle] = useState(card.title);
  const [description, setDescription] = useState(card.description || '');
  const editingUser = useBoardStore((state) => state.editing[card.id]);

  const handleEdit = (field) => {
    setEditing((prev) => ({ ...prev, [field]: true }));
    socket.emit('editingCard', card.id);
  };

  const handleStopEdit = (field) => {
    setEditing((prev) => ({ ...prev, [field]: false }));
    socket.emit('stopEditingCard', card.id);
    if (field === 'title' && title !== card.title) {
      useBoardStore.getState().updateCardOptimistic(card.id, { title });
    }
    if (field === 'description' && description !== card.description) {
      useBoardStore.getState().updateCardOptimistic(card.id, { description });
    }
  };

  const handleKeyPress = (e, field) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleStopEdit(field);
    } else if (e.key === 'Escape') {
      setTitle(card.title);
      setDescription(card.description);
      setEditing((prev) => ({ ...prev, [field]: false }));
      socket.emit('stopEditingCard', card.id);
    }
  };

  const isOverdue = card.dueDate && new Date(card.dueDate) < new Date();
  const isDueSoon = card.dueDate && new Date(card.dueDate) < new Date(Date.now() + 24 * 60 * 60 * 1000);

  const getLabelColor = (label) => {
    const colors = {
      'welcome': 'bg-blue-100 text-blue-800 border-blue-200',
      'tutorial': 'bg-purple-100 text-purple-800 border-purple-200',
      'planning': 'bg-yellow-100 text-yellow-800 border-yellow-200',
      'high-priority': 'bg-red-100 text-red-800 border-red-200',
      'research': 'bg-indigo-100 text-indigo-800 border-indigo-200',
      'development': 'bg-green-100 text-green-800 border-green-200',
      'backend': 'bg-gray-100 text-gray-800 border-gray-200',
      'design': 'bg-pink-100 text-pink-800 border-pink-200',
      'frontend': 'bg-cyan-100 text-cyan-800 border-cyan-200',
      'mobile': 'bg-orange-100 text-orange-800 border-orange-200',
      'responsive': 'bg-teal-100 text-teal-800 border-teal-200',
      'completed': 'bg-emerald-100 text-emerald-800 border-emerald-200',
      'setup': 'bg-violet-100 text-violet-800 border-violet-200',
      'task': 'bg-slate-100 text-slate-800 border-slate-200'
    };
    return colors[label.toLowerCase()] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  return (
    <Draggable draggableId={card.id.toString()} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={`bg-white rounded-xl shadow-sm border border-gray-200 p-4 transition-all duration-200 group hover:shadow-md ${
            snapshot.isDragging ? 'rotate-3 shadow-lg scale-105' : ''
          } ${editingUser ? 'ring-2 ring-blue-300' : ''}`}
        >
          {/* Card Header */}
          <div className="mb-3">
            {editing.title ? (
              <input
                className="w-full text-gray-900 font-semibold bg-transparent border-none outline-none resize-none"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onBlur={() => handleStopEdit('title')}
                onKeyDown={(e) => handleKeyPress(e, 'title')}
                autoFocus
              />
            ) : (
              <h3 
                className="font-semibold text-gray-900 cursor-pointer hover:text-blue-600 transition-colors duration-200 line-clamp-2"
                onClick={() => handleEdit('title')}
              >
                {card.title}
              </h3>
            )}
          </div>

          {/* Card Description */}
          <div className="mb-4">
            {editing.description ? (
              <textarea
                className="w-full text-sm text-gray-600 bg-transparent border-none outline-none resize-none"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                onBlur={() => handleStopEdit('description')}
                onKeyDown={(e) => handleKeyPress(e, 'description')}
                rows={3}
                autoFocus
              />
            ) : (
              <p 
                className="text-sm text-gray-600 cursor-pointer hover:text-gray-800 transition-colors duration-200 line-clamp-3"
                onClick={() => handleEdit('description')}
              >
                {card.description || (
                  <span className="text-gray-400 italic">Click to add description...</span>
                )}
              </p>
            )}
          </div>

          {/* Labels */}
          {card.labels && card.labels.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-3">
              {card.labels.slice(0, 3).map((label, i) => (
                <span 
                  key={i} 
                  className={`px-2 py-1 rounded-full text-xs font-medium border ${getLabelColor(label)}`}
                >
                  {label}
                </span>
              ))}
              {card.labels.length > 3 && (
                <span className="px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600 border border-gray-200">
                  +{card.labels.length - 3} more
                </span>
              )}
            </div>
          )}

          {/* Card Footer */}
          <div className="flex items-center justify-between text-xs text-gray-500">
            <div className="flex items-center space-x-2">
              {/* Due Date */}
              {card.dueDate && (
                <div className={`flex items-center space-x-1 px-2 py-1 rounded-full ${
                  isOverdue 
                    ? 'bg-red-100 text-red-700' 
                    : isDueSoon 
                    ? 'bg-yellow-100 text-yellow-700' 
                    : 'bg-gray-100 text-gray-600'
                }`}>
                  <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <span className="font-medium">
                    {new Date(card.dueDate).toLocaleDateString('en-US', { 
                      month: 'short', 
                      day: 'numeric' 
                    })}
                  </span>
                </div>
              )}

              {/* Assignee */}
              {card.assignee && (
                <div className="flex items-center space-x-1 px-2 py-1 bg-blue-100 text-blue-700 rounded-full">
                  <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  <span className="font-medium">{card.assignee.username}</span>
                </div>
              )}
            </div>

            {/* Card Actions */}
            <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center space-x-1">
              <button className="p-1 hover:bg-gray-100 rounded">
                <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                </svg>
              </button>
              <button className="p-1 hover:bg-gray-100 rounded">
                <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                </svg>
              </button>
            </div>
          </div>

          {/* Editing Indicator */}
          {editingUser && (
            <div className="mt-3 flex items-center space-x-2 text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded-lg">
              <div className="h-2 w-2 bg-blue-500 rounded-full animate-pulse"></div>
              <span className="font-medium">{editingUser.username} is editing...</span>
            </div>
          )}
        </div>
      )}
    </Draggable>
  );
};

export default Card;