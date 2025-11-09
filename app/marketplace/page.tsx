import { AppLayout } from '@/components/app-layout';
import { getPublicTraces } from '@/lib/storage/traces';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ShoppingCart, MessageSquare } from 'lucide-react';

export default async function MarketplacePage() {
  const publicTraces = getPublicTraces();

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-semibold">Marketplace</h1>
          <p className="text-muted-foreground mt-1">
            Browse and purchase high-quality LLM conversation traces
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {publicTraces.map((trace) => (
            <Card key={trace.id} className="flex flex-col h-full">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg line-clamp-1">{trace.title}</CardTitle>
                    <CardDescription className="line-clamp-2 mt-1.5">
                      {trace.description}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col">
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {trace.tags.slice(0, 3).map((tag) => (
                    <Badge key={tag} variant="secondary" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                  {trace.tags.length > 3 && (
                    <Badge variant="secondary" className="text-xs">
                      +{trace.tags.length - 3}
                    </Badge>
                  )}
                </div>

                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                  <MessageSquare className="h-4 w-4" />
                  <span>{trace.messages.length} messages</span>
                </div>

                <div className="mt-auto flex items-center justify-between">
                  <div className="text-2xl font-bold">${trace.price}</div>
                  <Button size="sm">
                    <ShoppingCart className="mr-2 h-4 w-4" />
                    Add to Project
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {publicTraces.length === 0 && (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-16">
              <ShoppingCart className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No traces available</h3>
              <p className="text-muted-foreground text-center max-w-sm">
                Check back later for new high-quality LLM conversation traces.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}
