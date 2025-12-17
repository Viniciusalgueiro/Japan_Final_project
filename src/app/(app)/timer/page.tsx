'use client';

import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { AlertDialog, AlertDialogAction, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Play, Pause, RotateCcw } from 'lucide-react';
import { useTimer } from '@/contexts/timer-context';

const DEFAULT_TIME = 25 * 60; // 25 minutes in seconds

export default function TimerPage() {
  const { isTimerActive, setIsTimerActive } = useTimer();
  const [time, setTime] = useState(DEFAULT_TIME);
  const [showBreakAlert, setShowBreakAlert] = useState(false);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    if (isTimerActive && time > 0) {
      interval = setInterval(() => {
        setTime(prevTime => prevTime - 1);
      }, 1000);
    } else if (time === 0 && isTimerActive) {
      setIsTimerActive(false);
      setShowBreakAlert(true);
      
      // Request permission and show notification
      if (Notification.permission === "granted") {
        new Notification("Time's up!", {
          body: "Great work! Time to take a short break.",
        });
      }
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [isTimerActive, time, setIsTimerActive]);
  
  useEffect(() => {
    if (Notification.permission !== "granted" && Notification.permission !== "denied") {
      Notification.requestPermission();
    }
  }, []);

  const toggleTimer = () => {
    setIsTimerActive(!isTimerActive);
  };

  const resetTimer = useCallback(() => {
    setIsTimerActive(false);
    setTime(DEFAULT_TIME);
  }, [setIsTimerActive]);

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex justify-center items-center h-full">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="text-center">
          <CardTitle className="text-4xl">Productivity Timer</CardTitle>
          <CardDescription>Stay productive with the Pomodoro technique.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-8">
          <div className="relative h-64 w-64">
            <svg className="h-full w-full" viewBox="0 0 100 100">
              <circle
                className="stroke-current text-gray-200 dark:text-gray-700"
                strokeWidth="4"
                cx="50"
                cy="50"
                r="45"
                fill="transparent"
              ></circle>
              <circle
                className="stroke-current text-primary"
                strokeWidth="4"
                cx="50"
                cy="50"
                r="45"
                fill="transparent"
                strokeDasharray="283"
                strokeDashoffset={283 - (time / DEFAULT_TIME) * 283}
                transform="rotate(-90 50 50)"
                style={{ transition: 'stroke-dashoffset 1s linear' }}
              ></circle>
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-5xl font-bold font-mono tabular-nums">{formatTime(time)}</span>
            </div>
          </div>
          <div className="flex gap-4">
            <Button size="lg" onClick={toggleTimer} className="w-32">
              {isTimerActive ? <Pause className="mr-2 h-5 w-5" /> : <Play className="mr-2 h-5 w-5" />}
              {isTimerActive ? 'Pause' : 'Start'}
            </Button>
            <Button size="lg" variant="outline" onClick={resetTimer}>
              <RotateCcw className="mr-2 h-5 w-5" />
              Reset
            </Button>
          </div>
        </CardContent>
      </Card>

      <AlertDialog open={showBreakAlert} onOpenChange={setShowBreakAlert}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Time's up!</AlertDialogTitle>
            <AlertDialogDescription>
              Great work! Time to take a short break. Stretch, grab some water, or just rest your eyes.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={() => {
              setShowBreakAlert(false);
              resetTimer();
            }}>
              Start a new session
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
