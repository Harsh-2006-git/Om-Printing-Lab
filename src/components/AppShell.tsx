'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { FrameNestHeader } from '@/components/framenest/FrameNestHeader';
import { FrameNestFooter } from '@/components/framenest/FrameNestFooter';
import { CartDrawer } from '@/components/CartDrawer';
import { QuickViewModal } from '@/components/QuickViewModal';
import { RoomPreviewModal } from '@/components/RoomPreviewModal';
import { LoginModal } from '@/components/framejoy/LoginModal';
import { FloatingContactButton } from '@/components/framenest/FloatingContactButton';

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith('/admin');

  if (isAdminRoute) {
    return <main className="min-h-screen w-full bg-[#FAF8F4]">{children}</main>;
  }

  return (
    <>
      <FrameNestHeader />
      <main className="flex-grow w-full">{children}</main>
      <FrameNestFooter />
      <CartDrawer />
      <QuickViewModal />
      <RoomPreviewModal />
      <LoginModal />
      <FloatingContactButton />
    </>
  );
};
