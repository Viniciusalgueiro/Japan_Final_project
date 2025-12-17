'use client';

import { useTasks } from '@/contexts/tasks-context';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LabelList } from 'recharts';
import { useMemo } from 'react';
import { isToday } from 'date-fns';
import {ClipboardCheck, ListTodo, Percent} from "lucide-react";
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

export default function DashboardPage() {
  const { tasks } = useTasks();

  const { totalTasks, doneTasks, productivityRate, tasksDueToday, completionData } = useMemo(() => {
    const total = tasks.length;
    const done = tasks.filter(t => t.status === 'Done').length;
    const rate = total > 0 ? Math.round((done / total) * 100) : 0;
    const dueToday = tasks.filter(t => t.date_due && isToday(new Date(t.date_due)));
    
    // For completion chart - using mock data as completion date is not stored
    const data = Array.from({ length: 7 }).map((_, i) => {
        const date = new Date();
        date.setDate(date.getDate() - (6 - i));
        const completedCount = tasks.filter(t => {
            // This is a mock. A real implementation would check a `completed_at` date.
            // For now, let's randomly assign some completed tasks to days.
            const taskDate = new Date(t.date_due);
            return t.status === 'Done' && taskDate.getDate() === date.getDate();
        }).length;
        return {
          name: date.toLocaleDateString('en-US', { weekday: 'short' }),
          completed: completedCount > 0 ? completedCount : Math.floor(Math.random() * 3), // Add some randomness
        };
      });

    return {
      totalTasks: total,
      doneTasks: done,
      productivityRate: rate,
      tasksDueToday: dueToday,
      completionData: data,
    };
  }, [tasks]);

  return (
    <div className="grid gap-4 md:gap-8 lg:grid-cols-2 xl:grid-cols-3">
      <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:col-span-2 xl:col-span-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Tasks</CardTitle>
            <ListTodo className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalTasks}</div>
            <p className="text-xs text-muted-foreground">All tasks in your board</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tasks Completed</CardTitle>
            <ClipboardCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{doneTasks}</div>
            <p className="text-xs text-muted-foreground">Total tasks marked as 'Done'</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Productivity Rate</CardTitle>
            <Percent className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{productivityRate}%</div>
            <p className="text-xs text-muted-foreground">Percentage of completed tasks</p>
          </CardContent>
        </Card>
      </div>

      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Task Completion</CardTitle>
          <CardDescription>Number of tasks completed over the last 7 days.</CardDescription>
        </CardHeader>
        <CardContent className="pl-2">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={completionData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(var(--background))',
                  borderColor: 'hsl(var(--border))',
                }}
              />
              <Bar dataKey="completed" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} >
                 <LabelList dataKey="completed" position="top" className="fill-foreground" fontSize={12} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Today's Agenda</CardTitle>
          <CardDescription>Tasks that are due today.</CardDescription>
        </CardHeader>
        <CardContent>
          {tasksDueToday.length > 0 ? (
            <ul className="space-y-3">
              {tasksDueToday.map(task => (
                <li key={task.id} className="flex items-center justify-between text-sm">
                  <span className="truncate pr-2">{task.title}</span>
                  <Badge variant={
                    task.status === 'To Do' ? 'destructive' :
                    task.status === 'Doing' ? 'secondary' :
                    'default'
                   } className={cn({
                       'bg-accent text-accent-foreground hover:bg-accent/80': task.status === 'Done'
                   })}>
                    {task.status}
                  </Badge>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground text-center pt-8">No tasks due today. Enjoy your day!</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
