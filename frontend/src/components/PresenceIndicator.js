import React from 'react';
import useBoardStore from '../store/useBoardStore';

const PresenceIndicator = () => {
  const { onlineUsers } = useBoardStore();
  return (
    <div className="flex items-center space-x-2">
      <span className="font-medium">Online:</span>
      {onlineUsers.map(user => (
        <span key={user.id} className="bg-green-200 text-green-800 px-2 py-1 rounded text-xs">
          {user.username}
        </span>
      ))}
    </div>
  );
};

export default PresenceIndicator;