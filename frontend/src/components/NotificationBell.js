import React, { useState } from 'react';
import useBoardStore from '../store/useBoardStore';

const NotificationBell = () => {
  const { notifications } = useBoardStore();
  const [show, setShow] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setShow(!show)}
        className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition"
      >
        Notifications ({notifications.length})
      </button>
      {show && (
        <div className="absolute top-full right-0 bg-white shadow-lg rounded p-4 max-h-60 overflow-y-auto w-64">
          {notifications.length === 0 ? (
            <p className="text-sm text-gray-500">No notifications</p>
          ) : (
            notifications.map((notif, i) => (
              <p key={i} className="text-sm mb-2 border-b pb-2">
                {notif.message}
              </p>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationBell;