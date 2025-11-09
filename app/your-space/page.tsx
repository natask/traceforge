import { AppLayout } from '@/components/app-layout';
import { Card, CardContent } from '@/components/ui/card';
import { User } from 'lucide-react';

export default async function YourSpacePage() {
  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-semibold">Your Space</h1>
          <p className="text-muted-foreground mt-1">
            Manage your profile, traces, and settings
          </p>
        </div>

        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <div className="rounded-full bg-muted p-4 mb-4">
              <User className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Coming Soon</h3>
            <p className="text-muted-foreground text-center max-w-sm">
              Your personal space for managing traces, API keys, and account settings.
            </p>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
