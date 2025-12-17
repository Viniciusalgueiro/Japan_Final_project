import type { Task } from './types';

const today = new Date();
const tomorrow = new Date(today);
tomorrow.setDate(today.getDate() + 1);
const yesterday = new Date(today);
yesterday.setDate(today.getDate() - 1);
const twoDaysAgo = new Date(today);
twoDaysAgo.setDate(today.getDate() - 2);


export const initialTasks: Task[] = [
  { id: '1', title: 'Draft Q3 marketing report', status: 'To Do', date_due: today.toISOString() },
  { id: '2', title: 'Prepare slides for Friday presentation', status: 'Doing', date_due: today.toISOString() },
  { id: '3', title: 'Review new design mockups', status: 'To Do', date_due: tomorrow.toISOString() },
  { id: '4', title: 'Finalize project budget', status: 'Done', date_due: yesterday.toISOString() },
  { id: '5', title: 'Onboard new team member', status: 'Doing', date_due: today.toISOString() },
  { id: '6', title: 'Update documentation for API v2', status: 'To Do', date_due: tomorrow.toISOString() },
  { id: '7', title: 'Fix login page bug', status: 'Done', date_due: twoDaysAgo.toISOString() },
  { id: '8', title: 'Brainstorm new feature ideas', status: 'To Do', date_due: new Date(today.getTime() + 3 * 24 * 60 * 60 * 1000).toISOString()},
  { id: '9', title: 'Client follow-up call', status: 'Done', date_due: yesterday.toISOString() },
];
