import React, { createContext, useContext, useState } from 'react';

// Basic shell for NotificationContext
const NotificationContext = createContext();

export const useNotification = () => useContext(NotificationContext);

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);

  const addNotification = (message, type = 'info') => {
    console.log(`[Notification ${type}]: ${message}`);
    // In a full implementation, this would update state to render UI toasts
    setNotifications((prev) => [...prev, { id: Date.now(), message, type }]);
  };

  return (
    <NotificationContext.Provider value={{ notifications, addNotification }}>
      {children}
    </NotificationContext.Provider>
  );
};
