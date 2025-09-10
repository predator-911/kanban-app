import React from 'react';
import { DragDropContext } from 'react-beautiful-dnd';
import useBoardStore from '../store/useBoardStore';
import Column from './Column';
import PresenceIndicator from './PresenceIndicator';
import NotificationBell from './NotificationBell';

const Board = ({ boardId }) => {
  const { currentBoard, loadBoard } = useBoardStore();

  React.useEffect(() => {
    loadBoard(boardId);
  }, [boardId]);

  const onDragEnd = (result) => {
    if (!result.destination) return;
    const { source, destination, draggableId } = result;
    if (source.droppableId !== destination.droppableId || source.index !== destination.index) {
      useBoardStore.getState().moveCardOptimistic(
        parseInt(draggableId),
        parseInt(destination.droppableId),
        destination.index
      );
    }
  };

  return (
    <div className="flex flex-col p-4 bg-gray-100 min-h-screen">
      <div className="flex justify-between items-center mb-4">
        <PresenceIndicator />
        <NotificationBell />
      </div>
      <div className="flex space-x-4 overflow-x-auto">
        <DragDropContext onDragEnd={onDragEnd}>
          {currentBoard?.columns?.map((col) => <Column key={col.id} column={col} />)}
        </DragDropContext>
      </div>
    </div>
  );
};

export default Board;