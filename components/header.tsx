import { User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/icons';
import {
  Dialog,
  DialogContent,
  DialogTrigger,
} from '@/components/ui/dialog';
import { AuthForm } from '@/components/auth-form';

export const Header = () => (
  <header className="border-b bg-card">
    <div className="container mx-auto px-4 py-4 flex items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <Logo />
        <div className="relative h-6 flex flex-col overflow-y-hidden">
          <h1 className="animate-marquee whitespace-nowrap text-xl font-bold text-green-600 tracking-tight">
            CleanSweep
          </h1>
          <h1 className="absolute top-0 animate-marquee2 whitespace-nowrap text-xl font-bold text-green-600 tracking-tight">
            CleanSweep
          </h1>
        </div>
      </div>
      <Dialog>
        <DialogTrigger asChild>
          <Button variant="outline">
            <User className="mr-2 h-4 w-4" />
            Log In / Sign Up
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[425px]">
          <AuthForm />
        </DialogContent>
      </Dialog>
    </div>
  </header>
);