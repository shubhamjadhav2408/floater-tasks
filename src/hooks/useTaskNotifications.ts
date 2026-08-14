import { useEffect, useState } from 'react';
import { isPermissionGranted, requestPermission, sendNotification } from '@tauri-apps/plugin-notification';
import { Task } from '../types';

export function useTaskNotifications(tasks: Task[]) {
  const [notificationsEnabled, setNotificationsEnabled] = useState(() => {
    return localStorage.getItem('notifications_enabled') !== 'false';
  });

  const toggleNotifications = async () => {
    const newVal = !notificationsEnabled;
    
    // If enabling, request permission right away
    if (newVal) {
      let granted = await isPermissionGranted();
      if (!granted) {
        const permission = await requestPermission();
        granted = permission === 'granted';
        if (!granted) return; // User denied, keep it false
      }
    }
    
    setNotificationsEnabled(newVal);
    localStorage.setItem('notifications_enabled', newVal.toString());
  };

  useEffect(() => {
    if (!notificationsEnabled) return;

    let permissionGranted = false;
    
    const initNotifications = async () => {
      permissionGranted = await isPermissionGranted();
    };
    initNotifications();

    const interval = setInterval(() => {
      if (!permissionGranted) return;
      
      const now = new Date();
      // Read latest notified state from local storage so we don't overwrite other window states
      const notifiedTasks = JSON.parse(localStorage.getItem('notified_tasks') || '{}');
      let modified = false;

      // Clean up old tasks from localStorage (tasks that no longer exist or are completed)
      const currentTaskIds = new Set(tasks.map(t => t.id));
      for (const id in notifiedTasks) {
        if (!currentTaskIds.has(id)) {
          delete notifiedTasks[id];
          modified = true;
        }
      }

      tasks.forEach(task => {
        if (task.completed) return;
        if (!task.dueDate) return;

        if (!notifiedTasks[task.id]) {
          notifiedTasks[task.id] = { 20: false, 10: false, 5: false, endOfDay: false };
        }

        const taskState = notifiedTasks[task.id];
        
        if (task.dueTime) {
          const dueDateTime = new Date(`${task.dueDate}T${task.dueTime}`);
          const diffMinutes = (dueDateTime.getTime() - now.getTime()) / (1000 * 60);

          if (diffMinutes > 0 && diffMinutes <= 20 && !taskState['20']) {
            sendNotification({ title: 'Task Expiring Soon', body: `"${task.title}" is due in 20 minutes.` });
            taskState['20'] = true;
            modified = true;
          }
          if (diffMinutes > 0 && diffMinutes <= 10 && !taskState['10']) {
            sendNotification({ title: 'Task Expiring Soon', body: `"${task.title}" is due in 10 minutes.` });
            taskState['10'] = true;
            modified = true;
          }
          if (diffMinutes > 0 && diffMinutes <= 5 && !taskState['5']) {
            sendNotification({ title: 'Task Expiring Very Soon!', body: `"${task.title}" is due in 5 minutes.` });
            taskState['5'] = true;
            modified = true;
          }
        } else {
          // Task has dueDate but no dueTime
          // Notify at 4:00 PM local time if the dueDate is today
          const tzOffset = now.getTimezoneOffset() * 60000;
          const localISODate = new Date(now.getTime() - tzOffset).toISOString().split('T')[0];
          
          if (localISODate === task.dueDate) {
            const currentHour = now.getHours();
            // 16 is 4:00 PM
            if (currentHour >= 16 && !taskState.endOfDay) {
              sendNotification({ 
                title: 'Task due today!', 
                body: `Before you close the day, don't forget to complete: "${task.title}"` 
              });
              taskState.endOfDay = true;
              modified = true;
            }
          }
        }
      });

      if (modified) {
        localStorage.setItem('notified_tasks', JSON.stringify(notifiedTasks));
      }
    }, 60000); // Check every 1 minute

    return () => clearInterval(interval);
  }, [tasks, notificationsEnabled]);

  return { notificationsEnabled, toggleNotifications };
}
