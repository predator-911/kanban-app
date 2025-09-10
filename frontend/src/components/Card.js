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

  return (
    <Draggable draggableId={card.id.toString()} index={index}>
      {(provided) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className="bg-gray-50 p-4 mb-2 rounded shadow hover:bg-gray-100 transition-colors"
        >
          {editing.title ? (
            <input
              className="w-full border rounded p-2 mb-2 font-semibold"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={() => handleStopEdit('title')}
              autoFocus
            />
          ) : (
            <h3 className="font-semibold cursor-pointer" onClick={() => handleEdit('title')}>
              {card.title}
            </h3>
          )}
          {editing.description ? (
            <textarea
              className="w-full border rounded p-2"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              onBlur={() => handleStopEdit('description')}
              autoFocus
            />
          ) : (
            <p className="text-sm text-gray-600 cursor-pointer" onClick={() => handleEdit('description')}>
              {card.description || 'Add description'}
            </p>
          )}
          <div className="flex flex-wrap mt-2">
            {card.labels?.map((label, i) => (
              <span key={i} className="bg-blue-200 text-blue-800 px-2 py-1 rounded text-xs mr-1 mb-1">
                {label}
              </span>
            ))}
          </div>
          {card.dueDate && (
            <p className={`text-sm mt-2 ${new Date(card.dueDate) < new Date() ? 'text-red-500' : 'text-green-500'}`}>
              Due: {new Date(card.dueDate).toLocaleDateString()}
            </p>
          )}
          {card.assignee && <p className="text-sm mt-1">Assignee: {card.assignee.username}</p>}
          {editingUser && (
            <p className="text-sm text-gray-500 italic mt-1">{editingUser.username} is editing...</p>
          )}
        </div>
      )}
    </Draggable>
  );
};

export default Card;