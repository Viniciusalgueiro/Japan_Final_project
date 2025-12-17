'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Mic, Send, Bot, User, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { chatWithAssistant } from '@/ai/flows/assistant-flow';
import { useTasks } from '@/contexts/tasks-context';

type Message = {
  id: string;
  text: string;
  sender: 'user' | 'bot';
};

type Inputs = {
  message: string;
};

// Hook for speech recognition
const useSpeechRecognition = (onResult: (text: string) => void) => {
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.error('Speech recognition not supported in this browser.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      onResult(transcript);
      setIsListening(false);
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      setIsListening(false);
    };
    
    recognition.onend = () => {
        setIsListening(false);
    }

    recognitionRef.current = recognition;
  }, [onResult]);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      recognitionRef.current?.start();
      setIsListening(true);
    }
  };

  return { isListening, toggleListening };
};

export default function AssistantPage() {
  const { addTask } = useTasks();
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', text: "Hello! I'm LiLo, your personal assistant. How can I help you be more productive today?", sender: 'bot' },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  const { register, handleSubmit, setValue, watch, reset } = useForm<Inputs>();
  const messageInput = watch('message');

  const addMessage = (text: string, sender: 'user' | 'bot') => {
    setMessages(prev => [...prev, { id: Date.now().toString(), text, sender }]);
  };
  
  // Callback for speech recognition result
  const handleSpeechResult = useCallback((text: string) => {
    setValue('message', text);
  },[setValue]);
  
  const { isListening, toggleListening } = useSpeechRecognition(handleSpeechResult);


  const onSubmit: SubmitHandler<Inputs> = async (data) => {
    if (!data.message.trim()) return;
    
    addMessage(data.message, 'user');
    reset();
    setIsLoading(true);

    try {
      const result = await chatWithAssistant({ message: data.message });
      addMessage(result.textResponse, 'bot');
      
      // Play audio response
      if (audioRef.current && result.audioResponse) {
          audioRef.current.src = result.audioResponse;
          audioRef.current.play().catch(e => console.error("Audio playback failed:", e));
      }

    } catch (error) {
      console.error('Error with assistant:', error);
      addMessage("Sorry, I'm having trouble connecting. Please try again later.", 'bot');
    } finally {
      setIsLoading(false);
    }
  };
  
   useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({
        top: scrollAreaRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [messages]);

  return (
    <div className="flex h-[calc(100vh-8rem)] flex-col">
      <h1 className="text-2xl font-bold mb-4">AI Assistant</h1>
      <div className="flex-1 overflow-hidden rounded-lg border">
        <ScrollArea className="h-full" ref={scrollAreaRef}>
          <div className="p-4 space-y-6">
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  'flex items-start gap-3',
                  message.sender === 'user' ? 'justify-end' : ''
                )}
              >
                {message.sender === 'bot' && (
                  <Avatar className="h-8 w-8 border">
                    <AvatarFallback><Bot size={20} /></AvatarFallback>
                  </Avatar>
                )}
                <div
                  className={cn(
                    'max-w-md rounded-lg p-3 text-sm',
                    message.sender === 'user'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted'
                  )}
                >
                  <p>{message.text}</p>
                </div>
                 {message.sender === 'user' && (
                  <Avatar className="h-8 w-8 border">
                    <AvatarFallback><User size={20} /></AvatarFallback>
                  </Avatar>
                )}
              </div>
            ))}
             {isLoading && (
              <div className="flex items-start gap-3">
                <Avatar className="h-8 w-8 border">
                   <AvatarFallback><Bot size={20} /></AvatarFallback>
                </Avatar>
                <div className="max-w-md rounded-lg p-3 bg-muted flex items-center">
                  <Loader2 className="h-5 w-5 animate-spin"/>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>
      </div>
      <div className="mt-4">
        <form onSubmit={handleSubmit(onSubmit)} className="flex items-center gap-2">
          <Input
            {...register('message')}
            placeholder="Ask to create a task or for some advice..."
            autoComplete="off"
            disabled={isLoading}
          />
          <Button type="button" variant="outline" size="icon" onClick={toggleListening} disabled={isLoading}>
            <Mic className={cn("h-5 w-5", isListening && "text-destructive animate-pulse")} />
          </Button>
          <Button type="submit" size="icon" disabled={!messageInput || isLoading}>
            <Send className="h-5 w-5" />
          </Button>
        </form>
      </div>
      <audio ref={audioRef} className="hidden" />
    </div>
  );
}
