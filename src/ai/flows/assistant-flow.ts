'use server';

/**
 * @fileOverview A conversational AI assistant that can create tasks and provide advice.
 *
 * - chatWithAssistant - A function that handles the conversation with the assistant.
 * - ChatWithAssistantInput - The input type for the chatWithAssistant function.
 * - ChatWithAssistantOutput - The return type for the chatWithAssistant function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { v4 as uuidv4 } from 'uuid';
import wav from 'wav';

// Define a tool for creating tasks
const createTaskTool = ai.defineTool(
  {
    name: 'createTask',
    description: 'Creates a new task with a title and due date.',
    inputSchema: z.object({
      title: z.string().describe('The title of the task.'),
      // The model is more reliable with a concrete date format string.
      dueDate: z.string().describe("The due date for the task in 'YYYY-MM-DD' format."),
    }),
    outputSchema: z.object({
      taskId: z.string(),
      title: z.string(),
      status: z.string(),
      date_due: z.string(),
    }),
  },
  async ({ title, dueDate }) => {
    // In a real app, this would save to a database.
    // Here, we're just returning a new task object.
    console.log(`Creating task: ${title} due on ${dueDate}`);
    return {
      taskId: uuidv4(),
      title,
      status: 'To Do',
      date_due: new Date(dueDate).toISOString(),
    };
  }
);

const ChatWithAssistantInputSchema = z.object({
  message: z.string(),
});
export type ChatWithAssistantInput = z.infer<typeof ChatWithAssistantInputSchema>;

const ChatWithAssistantOutputSchema = z.object({
  textResponse: z.string().describe('The text response from the assistant.'),
  audioResponse: z.string().describe("The base64 encoded WAV audio of the assistant's response."),
});
export type ChatWithAssistantOutput = z.infer<typeof ChatWithAssistantOutputSchema>;

export async function chatWithAssistant(
  input: ChatWithAssistantInput
): Promise<ChatWithAssistantOutput> {
  return assistantFlow(input);
}

// Helper function to convert PCM audio data to WAV format
async function toWav(
  pcmData: Buffer,
  channels = 1,
  rate = 24000,
  sampleWidth = 2
): Promise<string> {
  return new Promise((resolve, reject) => {
    const writer = new wav.Writer({
      channels,
      sampleRate: rate,
      bitDepth: sampleWidth * 8,
    });

    const bufs: any[] = [];
    writer.on('error', reject);
    writer.on('data', function (d) {
      bufs.push(d);
    });
    writer.on('end', function () {
      resolve(Buffer.concat(bufs).toString('base64'));
    });

    writer.write(pcmData);
    writer.end();
  });
}

const assistantFlow = ai.defineFlow(
  {
    name: 'assistantFlow',
    inputSchema: ChatWithAssistantInputSchema,
    outputSchema: ChatWithAssistantOutputSchema,
  },
  async ({ message }) => {
    // Generate the text response using the available tools
    const llmResponse = await ai.generate({
      prompt: message,
      model: 'googleai/gemini-1.5-flash',
      tools: [createTaskTool],
      system: `You are LiLo, a friendly and helpful productivity assistant.
        Your role is to help users manage their tasks and offer advice to improve their well-being and productivity.
        When a user asks to create a task, use the createTask tool.
        For any other request, provide a helpful and encouraging conversational response.`,
    });

    const textResponse = llmResponse.text;

    // Generate the audio response from the text
    const { media } = await ai.generate({
      model: 'googleai/gemini-2.5-flash-preview-tts',
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Algenib' },
          },
        },
      },
      prompt: textResponse,
    });

    if (!media) {
      throw new Error('TTS media generation failed.');
    }

    const audioBuffer = Buffer.from(
      media.url.substring(media.url.indexOf(',') + 1),
      'base64'
    );
    const wavBase64 = await toWav(audioBuffer);

    return {
      textResponse,
      audioResponse: `data:audio/wav;base64,${wavBase64}`,
    };
  }
);
