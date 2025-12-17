export type TaskStatus = 'To Do' | 'Doing' | 'Done';

export type Task = {
  id: string;
  title: string;
  status: TaskStatus;
  date_due: string; // ISO string
};

export type DailyCheckIn = {
  id: string;
  date: string; // ISO string
  mood_score: number; // 1-5
  important_focus: string;
  blockers: string;
  status: 'submitted';
};

export type TimerLog = {
  id: string;
  date: string; // ISO string
  minutes_focused: number;
};

export type AppUsageCategory = 'Productive' | 'Unproductive' | 'Meeting';

export type AppUsageLog = {
  id: string;
  appName: string;
  category: AppUsageCategory;
  duration: number; // in minutes
};
