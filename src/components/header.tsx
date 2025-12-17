'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Menu, Timer, Trello, ClipboardPen, Home, MessageCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ThemeToggle } from './theme-toggle';
import { Logo } from './logo';
import { VisuallyHidden } from '@/components/ui/visually-hidden';

const navItems = [
  { href: '/dashboard', label: 'Home', icon: Home },
  { href: '/check-in', label: 'Daily Check-in', icon: ClipboardPen },
  { href: '/timer', label: 'Productivity Timer', icon: Timer },
  { href: '/tasks', label: 'Task Board', icon: Trello },
  { href: '/assistant', label: 'Chat', icon: MessageCircle },
];

export function Header() {
  const pathname = usePathname();

  const NavLinks = ({ className }: { className?: string }) => (
    <nav className={cn('flex items-start gap-2 text-sm font-medium md:items-center md:gap-4 lg:gap-6', className)}>
      {navItems.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          className={cn(
            'flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary',
            { 'text-primary bg-primary/10': pathname === href },
            className?.includes('flex-col') ? 'w-full justify-start' : ''
          )}
        >
          <Icon className="h-4 w-4" />
          {label}
        </Link>
      ))}
    </nav>
  );

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-background px-4 md:px-6">
      <Link
        href="/dashboard"
        className="flex items-center gap-2 text-lg font-semibold md:text-base"
      >
        <Logo className="h-6 w-6" />
        <span className="font-bold">LiLo</span>
      </Link>
      <div className="hidden md:flex md:flex-1 md:items-center md:justify-center">
        <NavLinks />
      </div>
      <div className="flex w-full items-center justify-end gap-4 md:ml-auto md:w-auto">
         <ThemeToggle />
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon" className="shrink-0 md:hidden">
              <Menu className="h-5 w-5" />
              <span className="sr-only">Toggle navigation menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="left">
            <VisuallyHidden>
              <SheetTitle>Main Navigation</SheetTitle>
            </VisuallyHidden>
             <NavLinks className="grid gap-6 text-lg font-medium" />
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
