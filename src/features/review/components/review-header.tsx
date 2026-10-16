import { PageHeader } from '@/components/ui/page-header';
import { STR } from '@/ui/strings';


export function ReviewHeader({ compact = false }: { compact?: boolean }) {
  return <PageHeader compact={compact} title={STR.review.title} description={STR.review.lead} />;
}
