import { AppLayout } from '@/components/app-layout';
import { getProjectById } from '@/lib/storage/projects';
import { getTracesByIds } from '@/lib/storage/traces';
import { auth } from '@/auth';
import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, MessageSquare, Trash2, Plus, Sparkles } from 'lucide-react';
import Image from 'next/image';

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();
  const project = getProjectById(id);

  if (!project) {
    notFound();
  }

  if (project.ownerId !== session?.user?.id) {
    redirect('/projects');
  }

  const traces = getTracesByIds(project.traceIds);

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <Link href="/projects">
            <Button variant="ghost" size="sm" className="mb-4">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Projects
            </Button>
          </Link>

          <div className="flex items-start gap-6">
            <div className="relative h-32 w-32 overflow-hidden rounded-lg flex-shrink-0">
              <Image
                src={project.imageUrl}
                alt={project.name}
                fill
                className="object-cover"
              />
            </div>
            <div className="flex-1">
              <h1 className="text-3xl font-semibold">{project.name}</h1>
              <p className="text-muted-foreground mt-1">{project.description}</p>
              <div className="flex gap-2 mt-4">
                <Button disabled>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Fine-tune & Serve (Coming Soon)
                </Button>
                <Link href="/marketplace">
                  <Button variant="outline">
                    <Plus className="mr-2 h-4 w-4" />
                    Add Traces from Marketplace
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-4">
            Data Sources ({traces.length})
          </h2>

          {traces.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-16">
                <MessageSquare className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No traces yet</h3>
                <p className="text-muted-foreground text-center max-w-sm mb-4">
                  Add traces from the marketplace to start building your fine-tuning dataset.
                </p>
                <Link href="/marketplace">
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Browse Marketplace
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {traces.map((trace) => (
                <Card key={trace.id} className="hover:border-foreground/20 transition-colors">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg">{trace.title}</CardTitle>
                        <CardDescription className="mt-1.5">
                          {trace.description}
                        </CardDescription>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive hover:text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div className="flex flex-wrap gap-1.5">
                        {trace.tags.slice(0, 4).map((tag) => (
                          <Badge key={tag} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                        {trace.tags.length > 4 && (
                          <Badge variant="secondary" className="text-xs">
                            +{trace.tags.length - 4}
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <MessageSquare className="h-4 w-4" />
                        <span>{trace.messages.length} messages</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
