'use client';

import { useTasks } from '@/contexts/tasks-context';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { AreaChart, Area, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, PieChart, Pie, Cell } from 'recharts';
import { useMemo } from 'react';
import { isToday, subDays, format } from 'date-fns';
import {ClipboardCheck, ListTodo, Percent, Sparkles, User} from "lucide-react";
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { mockAppUsage } from '@/lib/data';
import type { AppUsageLog } from '@/lib/types';


const mockProductivityData = Array.from({ length: 30 }).map((_, i) => {
    const date = subDays(new Date(), 29 - i);
    return {
      date: format(date, 'MMM d'),
      productivity: Math.floor(Math.random() * (90 - 50 + 1)) + 50, // Random percentage between 50 and 90
    };
  });
  
  const mockTasksData = Array.from({ length: 30 }).map((_, i) => {
      const date = subDays(new Date(), 29 - i);
      return {
        date: format(date, 'MMM d'),
        tasks: Math.floor(Math.random() * 5) + 1,
        completed: Math.floor(Math.random() * 4),
      };
    });

const COLORS = {
    Productive: 'hsl(var(--chart-2))',
    Unproductive: 'hsl(var(--chart-5))',
    Meeting: 'hsl(var(--chart-4))'
};

export default function DashboardPage() {
  const { tasks } = useTasks();

  const { totalTasks, doneTasks, productivityRate, tasksDueToday } = useMemo(() => {
    const total = tasks.length;
    const done = tasks.filter(t => t.status === 'Done').length;
    const rate = total > 0 ? Math.round((done / total) * 100) : 0;
    const dueToday = tasks.filter(t => t.date_due && isToday(new Date(t.date_due)));
    
    return {
      totalTasks: total,
      doneTasks: done,
      productivityRate: rate,
      tasksDueToday: dueToday,
    };
  }, [tasks]);
  
  const chartData = useMemo(() => {
      return mockTasksData.map((taskItem, index) => ({
          name: taskItem.date,
          Tasks: taskItem.tasks,
          Completed: taskItem.completed,
          Productivity: mockProductivityData[index].productivity
      }));
  }, []);

  const appUsageData = useMemo(() => {
    const categoryTotals: { [key: string]: number } = {
      Productive: 0,
      Unproductive: 0,
      Meeting: 0,
    };

    mockAppUsage.forEach(log => {
      categoryTotals[log.category] += log.duration;
    });

    return Object.entries(categoryTotals).map(([name, value]) => ({
      name,
      value,
      fill: COLORS[name as keyof typeof COLORS],
    }));
  }, []);

  return (
    <div className="flex flex-col gap-8">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Welcome back!</CardTitle>
                    <User className="h-4 w-4 text-muted-foreground"/>
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">Vinicius S</div>
                    <p className="text-xs text-muted-foreground">Your recent activity is below.</p>
                </CardContent>
            </Card>
             <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Tasks Completed</CardTitle>
                    <ClipboardCheck className="h-4 w-4 text-muted-foreground"/>
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{doneTasks}</div>
                    <p className="text-xs text-muted-foreground">out of {totalTasks} total</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Productivity Rate</CardTitle>
                    <Percent className="h-4 w-4 text-muted-foreground"/>
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{productivityRate}%</div>
                    <p className="text-xs text-muted-foreground">Keep up the good work!</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">AI Suggestions</CardTitle>
                    <Sparkles className="h-4 w-4 text-muted-foreground"/>
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">3</div>
                    <p className="text-xs text-muted-foreground">new suggestions for you</p>
                </CardContent>
            </Card>
        </div>

        <div className="grid gap-8 md:grid-cols-2">
             <Card>
                <CardHeader>
                    <CardTitle>Your Progress</CardTitle>
                    <CardDescription>A look at your tasks, completions, and productivity over the last 30 days.</CardDescription>
                </CardHeader>
                <CardContent className="pl-2">
                    <ResponsiveContainer width="100%" height={350}>
                       <LineChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false}/>
                            <XAxis
                                dataKey="name"
                                stroke="hsl(var(--muted-foreground))"
                                fontSize={12}
                                tickLine={false}
                                axisLine={false}
                                tickFormatter={(str, index) => {
                                    if (index % 5 === 0) {
                                        return str;
                                    }
                                    return '';
                                }}
                            />
                            <YAxis yAxisId="left" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} label={{ value: 'Avg. Grade', angle: -90, position: 'insideLeft' }}/>
                            <YAxis yAxisId="right" orientation="right" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: 'hsl(var(--background))',
                                    borderColor: 'hsl(var(--border))',
                                }}
                            />
                            <Legend/>
                             <defs>
                                <linearGradient id="colorTasks" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.4}/>
                                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                                </linearGradient>
                                <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="hsl(var(--chart-2))" stopOpacity={0.4}/>
                                    <stop offset="95%" stopColor="hsl(var(--chart-2))" stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            <Line type="monotone" dataKey="Productivity" stroke="hsl(var(--chart-4))" yAxisId="right" strokeWidth={2} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }}/>
                            
                            <AreaChart data={chartData}>
                                <Area type="monotone" dataKey="Tasks" stroke="hsl(var(--primary))" fillOpacity={1} fill="url(#colorTasks)" yAxisId="left" />
                                <Area type="monotone" dataKey="Completed" stroke="hsl(var(--chart-2))" fillOpacity={1} fill="url(#colorCompleted)" yAxisId="left" />
                            </AreaChart>

                        </LineChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>
             <Card>
                <CardHeader>
                    <CardTitle>App Usage</CardTitle>
                    <CardDescription>Your time allocation for today.</CardDescription>
                </CardHeader>
                <CardContent>
                    <ResponsiveContainer width="100%" height={350}>
                        <PieChart>
                            <Pie
                                data={appUsageData}
                                cx="50%"
                                cy="50%"
                                labelLine={false}
                                outerRadius={80}
                                dataKey="value"
                                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                            >
                                {appUsageData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.fill} />
                                ))}
                            </Pie>
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: 'hsl(var(--background))',
                                    borderColor: 'hsl(var(--border))',
                                }}
                                formatter={(value, name) => [`${value} minutes`, name]}
                             />
                             <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>
        </div>
    </div>
  );
}
