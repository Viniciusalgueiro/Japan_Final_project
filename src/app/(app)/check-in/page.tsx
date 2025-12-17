'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { handleCheckIn } from '@/app/actions';
import { useTasks } from '@/contexts/tasks-context';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Slider } from '@/components/ui/slider';
import { Loader2, Sparkles } from 'lucide-react';
import type { Task } from '@/lib/types';
import type { PrioritizeTasksOutput } from '@/ai/flows/ai-task-prioritizer';

const formSchema = z.object({
  mood_score: z.number().min(1).max(5),
  important_focus: z.string().min(1, 'Please enter your main focus.'),
  blockers: z.string().optional(),
});

type PrioritizedTaskInfo = {
  task: Task;
  reason: string;
};

const moodEmojis = ['😩', '😟', '😐', '🙂', '😃'];

export default function DailyCheckinPage() {
  const { tasks } = useTasks();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [prioritizedTasks, setPrioritizedTasks] = useState<PrioritizedTaskInfo[]>([]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      mood_score: 3,
      important_focus: '',
      blockers: '',
    },
  });

  const moodScore = form.watch('mood_score');

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setPrioritizedTasks([]);
    try {
      const result = await handleCheckIn(values, tasks);

      if (result && result.prioritized_tasks) {
        const prioritizedTasksWithDetails = result.prioritized_tasks
          .map(pTask => {
            const task = tasks.find(t => t.id === pTask.task_id);
            return task ? { task, reason: pTask.priority_reason } : null;
          })
          .filter((t): t is PrioritizedTaskInfo => t !== null);

        setPrioritizedTasks(prioritizedTasksWithDetails);
        
        toast({
          title: "Sent to Manager",
          description: "Your check-in has been submitted and AI has prioritized your tasks.",
          variant: "default",
          className: "bg-accent text-accent-foreground"
        });
      } else {
        throw new Error('Failed to get task prioritization.');
      }
    } catch (error) {
      console.error(error);
      toast({
        title: 'Error',
        description: 'Something went wrong. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="grid gap-8 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Daily Check-in</CardTitle>
          <CardDescription>Let's start your day with a quick check-in.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <FormField
                control={form.control}
                name="mood_score"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>How are you feeling today?</FormLabel>
                    <FormControl>
                      <div>
                         <div className="flex justify-center text-4xl mb-4">
                           {moodEmojis[moodScore - 1]}
                         </div>
                        <Slider
                          min={1}
                          max={5}
                          step={1}
                          value={[field.value]}
                          onValueChange={(value) => field.onChange(value[0])}
                          className="py-2"
                        />
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>Hate</span>
                          <span>Love</span>
                        </div>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="important_focus"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Do you have something important to finish today?</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Finalize the Q3 report" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="blockers"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Is there anything blocking you?</FormLabel>
                    <FormControl>
                      <Textarea placeholder="e.g., Waiting for feedback from the design team" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={isLoading} className="w-full">
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Submit Check-in
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="text-primary" />
            AI Prioritized Tasks
          </CardTitle>
          <CardDescription>Based on your check-in, here's what we suggest you focus on.</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading && (
            <div className="flex items-center justify-center h-40">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          )}
          {!isLoading && prioritizedTasks.length === 0 && (
            <div className="text-center text-muted-foreground py-10">
              <p>Submit your check-in to get your AI-prioritized tasks for the day.</p>
            </div>
          )}
          {!isLoading && prioritizedTasks.length > 0 && (
            <ul className="space-y-4">
              {prioritizedTasks.map(({task, reason}) => (
                <li key={task.id} className="p-4 bg-background rounded-lg border">
                  <p className="font-semibold">{task.title}</p>
                  <p className="text-sm text-muted-foreground italic">"{reason}"</p>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
