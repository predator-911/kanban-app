import React from 'react';
import useBoardStore from '../store/useBoardStore';

const PresenceIndicator = () => {
  const { onlineUsers } = useBoardStore();
  
  if (!onlineUsers || onlineUsers.length === 0) {
    return (
      <div className="flex items-center space-x-2 text-sm text-gray-500">
        <div className="h-2 w-2 bg-gray-400 rounded-full"></div>
        <span>Connecting...</span>
      </div>
    );
  }

  const displayUsers = onlineUsers.slice(0, 3);
  const remainingCount = onlineUsers.length - 3;

  const getInitials = (username) => {
    return username
      .split(' ')
      .map(word => word.charAt(0).toUpperCase())
      .join('')
      .substring(0, 2);
  };

  const avatarColors = [
    'bg-blue-500',
    'bg-green-500', 
    'bg-purple-500',
    'bg-red-500',
    'bg-yellow-500',
    'bg-indigo-500',
    'bg-pink-500',
    'bg-gray-500'
  ];

  const getAvatarColor = (index) => {
    return avatarColors[index % avatarColors.length];
  };

  return (
    <div className="flex items-center space-x-3">
      <div className="flex items-center space-x-1">
        <div className="h-2 w-2 bg-green-500 rounded-full animate-pulse"></div>
        <span className="text-sm text-gray-600 font-medium">
          {onlineUsers.length} online
        </span>
      </div>
      
      <div className="flex -space-x-2">
        {displayUsers.map((user, index) => (
          <div
            key={user.id}
            className={`h-8 w-8 rounded-full ${getAvatarColor(index)} flex items-center justify-center text-white text-xs font-semibold ring-2 ring-white shadow-sm`}
            title={user.username}
          >
            {getInitials(user.username)}
          </div>
        ))}
        
        {remainingCount > 0 && (
          <div className="h-8 w-8 rounded-full bg-gray-300 flex items-center justify-center text-gray-600 text-xs font-semibold ring-2 ring-white shadow-sm">
            +{remainingCount}
          </div>
        )}
      </div>
      
      {/* Tooltip for mobile */}
      <div className="hidden sm:block">
        <div className="text-xs text-gray-500">
          {displayUsers.map(user => user.username).join(', ')}
          {remainingCount > 0 && ` and ${remainingCount} more`}
        </div>
      </div>
    </div>
  );
};

export default PresenceIndicator;