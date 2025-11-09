import { AppLayout } from '@/components/app-layout';
import TracesClient from './traces-client';

export default function TracesPage() {
  return (
    <AppLayout>
      <TracesClient />
    </AppLayout>
  );
}
