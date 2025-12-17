'use client';

import type { ReactNode } from 'react';
import { createContext, useContext, useState, useCallback, useMemo } from 'react';
import type { Task, TaskStatus } from '@/lib/types';
import { initialTasks } from '@/lib/data';
import { v4 as uuidv4 } from 'uuid';

interface TasksContextType {
  tasks: Task[];
  addTask: (title: string, date_due: string) => void;
  updateTaskStatus: (taskId: string, status: TaskStatus) => void;
  deleteTask: (taskId: string) => void;
  setTasks: (newTasks: Task[]) => void;
}

const TasksContext = createContext<TasksContextType | undefined>(undefined);

export function TasksProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);

  const addTask = useCallback((title: string, date_due: string) => {
    const newTask: Task = {
      id: uuidv4(),
      title,
      status: 'To Do',
      date_due,
    };
    setTasks(prevTasks => [...prevTasks, newTask]);
  }, []);

  const updateTaskStatus = useCallback((taskId: string, status: TaskStatus) => {
    setTasks(prevTasks =>
      prevTasks.map(task =>
        task.id === taskId ? { ...task, status } : task
      )
    );
  }, []);

  const deleteTask = useCallback((taskId: string) => {
    setTasks(prevTasks => prevTasks.filter(task => task.id !== taskId));
  }, []);
  
  const setAllTasks = useCallback((newTasks: Task[]) => {
    setTasks(newTasks);
  }, []);

  const contextValue = useMemo(() => ({
    tasks,
    addTask,
    updateTaskStatus,
    deleteTask,
    setTasks: setAllTasks
  }), [tasks, addTask, updateTaskStatus, deleteTask, setAllTasks]);

  return (
    <TasksContext.Provider value={contextValue}>
      {children}
    </TasksContext.Provider>
  );
}

export function useTasks() {
  const context = useContext(TasksContext);
  if (context === undefined) {
    throw new Error('useTasks must be used within a TasksProvider');
  }
  return context;
}
