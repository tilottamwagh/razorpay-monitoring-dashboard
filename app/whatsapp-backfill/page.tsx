import { redirect } from 'next/navigation';
import { isAuthenticated } from '@/lib/auth';
import WhatsAppBackfill from '@/components/WhatsAppBackfill';

export default async function WhatsAppBackfillPage() {
  if (!(await isAuthenticated())) redirect('/login');
  return <WhatsAppBackfill />;
}
