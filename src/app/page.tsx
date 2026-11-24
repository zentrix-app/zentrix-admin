import PageContainer from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';

export default function Home() {
  return (
    <div className='flex min-h-screen flex-col items-center p-6 md:p-10'>
      <PageContainer
        pageTitle='Dashboard'
        pageDescription='Welcome to Zentrix Admin Dashboard'
        pageHeaderAction={
          <Button size='sm' className='gap-2'>
            <Icons.add className='h-4 w-4' />
            Create
          </Button>
        }
      >
        <div className='rounded-xl border border-border bg-card p-6 text-card-foreground shadow-sm'>
          <h2 className='text-xl font-semibold mb-2'>Zentrix Admin Console</h2>
          <p className='text-sm text-z-muted'>
            Source code is now configured with the feature-based structure, TanStack Form, React Query,
            and common UI primitives adhering to AGENTS.md.
          </p>
        </div>
      </PageContainer>
    </div>
  );
}
