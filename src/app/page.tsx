import { redirect } from 'next/navigation';
import { getServerSession } from '@/lib/auth';
import SiteNav from '@/components/site-nav';
import { HomeHero } from '@/components/HomeHero';
import { MeadowFooter } from '@/components/MeadowFooter';

export const instant = false;

export default async function HomePage() {
  const session = await getServerSession();
  if (session) {
    redirect('/dashboard');
  }

  return (
    <div
      className="h-dvh w-full flex flex-col relative overflow-hidden"
      style={{ background: 'var(--paper)', color: 'var(--ink)' }}
    >
      <div className="wf-dot-grid" aria-hidden="true" />
      <SiteNav />
      <HomeHero />
      <MeadowFooter />
    </div>
  );
}