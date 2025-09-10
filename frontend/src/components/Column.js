import React from 'react';
import { Droppable } from 'react-beautiful-dnd';
import Card from './Card';

const Column = ({ column }) => {
  return (
    <div className="bg-white p-4 rounded-lg shadow w-80 flex-shrink-0">
      <h2 className="font-bold mb-4 text-lg">{column.title}</h2>
      <Droppable droppableId={column.id.toString()}>
        {(provided) => (
          <div ref={provided.innerRef} {...provided.droppableProps} className="min-h-[500px]">
            {column.cards?.map((card, index) => <Card key={card.id} card={card} index={index} />)}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </div>
  );
};

export default Column;