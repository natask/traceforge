import { ReactNode } from 'react';
import { auth, signOut } from '@/auth';
import { Navigation } from './navigation';
import { redirect } from 'next/navigation';

export async function AppLayout({ children }: { children: ReactNode }) {
  const session = await auth();

  if (!session?.user) {
    redirect('/login');
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation
        user={session.user}
        onSignOut={async () => {
          'use server';
          await signOut();
        }}
      />
      <main className="mx-auto max-w-screen-2xl p-6">{children}</main>
    </div>
  );
}
