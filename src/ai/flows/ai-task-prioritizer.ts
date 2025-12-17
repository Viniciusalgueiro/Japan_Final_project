// A flow to prioritize tasks based on mood and blockers from the daily check-in.

'use server';

/**
 * @fileOverview This file defines a Genkit flow for prioritizing tasks based on user's mood and blockers provided in the daily check-in.
 *  It uses AI to suggest the most important tasks to focus on, based on the user's mood and any blockers they are experiencing.
 *
 * - prioritizeTasks - A function that takes mood and blockers as input and returns a list of prioritized tasks with reasons.
 * - PrioritizeTasksInput - The input type for the prioritizeTasks function.
 * - PrioritizeTasksOutput - The output type for the prioritizeTasks function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Assuming a simple Task type for demonstration.  Adjust as needed to match the app's actual Task type.
const TaskSchema = z.object({
  id: z.string(),
  title: z.string(),
  status: z.enum(['To Do', 'Doing', 'Done']),
  date_due: z.string().optional(), // Assuming date is stored as a string
});

const PrioritizeTasksInputSchema = z.object({
  mood_score: z
    .number()
    .min(1)
    .max(5)
    .describe('Mood score from 1 (Very Anxious/Boring) to 5 (Very Happy)'),
  blockers: z.string().describe('A description of any blockers the user is facing'),
  tasks: z.array(TaskSchema).describe('A list of tasks to prioritize'),
});

export type PrioritizeTasksInput = z.infer<typeof PrioritizeTasksInputSchema>;

const PrioritizedTaskSchema = z.object({
  task_id: z.string(),
  priority_reason: z.string(),
});

const PrioritizeTasksOutputSchema = z.object({
  prioritized_tasks: z
    .array(PrioritizedTaskSchema)
    .describe('A list of task IDs with their priority reasons'),
});

export type PrioritizeTasksOutput = z.infer<typeof PrioritizeTasksOutputSchema>;

export async function prioritizeTasks(input: PrioritizeTasksInput): Promise<PrioritizeTasksOutput> {
  return prioritizeTasksFlow(input);
}

const prioritizeTasksPrompt = ai.definePrompt({
  name: 'prioritizeTasksPrompt',
  input: {schema: PrioritizeTasksInputSchema},
  output: {schema: PrioritizeTasksOutputSchema},
  prompt: `You are an AI task prioritization expert. Given a user's mood score (1-5, 1=Very Anxious/Boring, 5=Very Happy) and any blockers they are facing, your job is to intelligently prioritize a list of tasks for them.

Mood Score: {{{mood_score}}}
Blockers: {{{blockers}}}

Here are the tasks:
{{#each tasks}}
- Task ID: {{this.id}}, Title: {{this.title}}, Status: {{this.status}}, Due Date: {{this.date_due}}
{{/each}}

Prioritize these tasks, focusing on what the user can realistically achieve to maximize productivity and well-being.  Consider the blockers and mood when suggesting the prioritization.

Return a list of task IDs and a short (one sentence) reason for the prioritization.

Ensure that the returned list only include tasks passed in the input. Do not invent new tasks.

Output:
`,
});

const prioritizeTasksFlow = ai.defineFlow(
  {
    name: 'prioritizeTasksFlow',
    inputSchema: PrioritizeTasksInputSchema,
    outputSchema: PrioritizeTasksOutputSchema,
  },
  async input => {
    const {output} = await prioritizeTasksPrompt(input);
    return output!;
  }
);
