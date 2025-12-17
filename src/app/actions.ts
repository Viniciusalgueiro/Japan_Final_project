'use server';

import { z } from 'zod';
import { prioritizeTasks, PrioritizeTasksInput } from '@/ai/flows/ai-task-prioritizer';
import type { Task } from '@/lib/types';

const checkInSchema = z.object({
  mood_score: z.number().min(1).max(5),
  important_focus: z.string(),
  blockers: z.string().optional(),
});

export async function handleCheckIn(
  values: z.infer<typeof checkInSchema>,
  tasks: Task[]
) {
  try {
    const validatedData = checkInSchema.parse(values);

    const nonDoneTasks = tasks.filter(task => task.status !== 'Done');

    const aiInput: PrioritizeTasksInput = {
      mood_score: validatedData.mood_score,
      blockers: validatedData.blockers || 'None',
      tasks: nonDoneTasks,
    };
    
    // Simulate saving to database
    console.log('Daily Check-in submitted:', { ...validatedData, date: new Date().toISOString() });
    
    // Call the AI flow
    const prioritizationResult = await prioritizeTasks(aiInput);
    
    return prioritizationResult;

  } catch (error) {
    if (error instanceof z.ZodError) {
      console.error('Validation error:', error.errors);
      throw new Error('Invalid form data.');
    }
    console.error('An unexpected error occurred:', error);
    throw new Error('Failed to process check-in.');
  }
}
