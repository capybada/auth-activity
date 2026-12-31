import { Suspense } from 'react';
import { io } from 'next/cache';
import { redirect } from 'next/navigation';
import SiteNav from '@/components/site-nav';
import { MeadowFooter } from '@/components/MeadowFooter';
import { DashboardClient, type ActivityItem } from '@/components/DashboardClient';
import { getServerSession, toIsoString } from '@/lib/auth';
import { db } from '@/prisma/db';

export const instant = false;

function formatDate(date: string | Date | null | undefined) {
  if (!date) return "Never";
  return new Date(date).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

async function DashboardContent() {
  // Tell Next.js to render this at request time (before jwt.verify reads Date.now())
  await io();

  const session = await getServerSession();
  if (!session) {
    redirect('/login');
  }

  const user = await db.orm.User.where({ id: session.userId }).first();
  if (!user) {
    redirect('/login');
  }

  const activityItems: ActivityItem[] = [
    {
      title: 'Signed in via HTTP-only JWT cookie',
      time: formatDate(user.lastLoginAt),
      status: 'active',
    },
    {
      title: 'Email address verified with 6-digit OTP',
      time: user.isVerified ? 'Completed' : 'Pending',
      status: user.isVerified ? 'done' : 'pending',
    },
    {
      title: 'Account created in local SQLite database',
      time: formatDate(user.createdAt),
      status: 'done',
    },
  ];

  return (
    <>
      <SiteNav userEmail={user.email} userName={user.fullName} />
      <DashboardClient
        user={{
          fullName: user.fullName,
          email: user.email,
          role: user.role,
          isVerified: user.isVerified,
          memberSince: formatDate(user.createdAt),
          lastLogin: formatDate(user.lastLoginAt),
        }}
        activityItems={activityItems}
      />
    </>
  );
}

export default function DashboardPage() {
  return (
    <div
      className="min-h-screen flex flex-col relative overflow-x-hidden"
      style={{ background: 'var(--paper)', color: 'var(--ink)' }}
    >
      <div className="wf-dot-grid" aria-hidden="true" />
      <Suspense fallback={null}>
        <DashboardContent />
      </Suspense>
      <MeadowFooter />
    </div>
  );
}