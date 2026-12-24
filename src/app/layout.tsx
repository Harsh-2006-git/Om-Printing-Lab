import type { Metadata } from 'next';
import './globals.css';
import { CartProvider } from '@/context/CartContext';
import { AuthProvider } from '@/context/AuthContext';
import { FrameNestHeader } from '@/components/framenest/FrameNestHeader';
import { FrameNestFooter } from '@/components/framenest/FrameNestFooter';
import { CartDrawer } from '@/components/CartDrawer';
import { QuickViewModal } from '@/components/QuickViewModal';
import { RoomPreviewModal } from '@/components/RoomPreviewModal';
import { LoginModal } from '@/components/framejoy/LoginModal';
import { FloatingContactButton } from '@/components/framenest/FloatingContactButton';

export const metadata: Metadata = {
  title: 'Om Frames | Frame Your Moments — Custom Photo Frames & Wall Decor',
  description:
    'Shop premium wooden, acrylic, collage, and custom photo frames. Free shipping on orders above ₹999, secure payments, and 100% breakage-free delivery across India.',
  keywords: [
    'Om Frames',
    'photo frames online India',
    'custom photo frames',
    'wooden frames',
    'collage frames',
    'couple frames',
    'LED photo frame',
  ],
  icons: {
    icon: [
      { url: '/favicon.ico?v=3', sizes: 'any' },
      { url: '/icon.png?v=3', type: 'image/png', sizes: '512x512' },
    ],
    shortcut: '/favicon.ico?v=3',
    apple: '/apple-touch-icon.png?v=3',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.ico?v=3" sizes="any" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png?v=3" />
        <link rel="preload" as="image" href="/images/framenest/hero-main.jpg" fetchPriority="high" />
      </head>
      <body
        id="top"
        className="bg-[#FAF7F2] text-[#20231F] antialiased selection:bg-[#183B2B] selection:text-white min-h-screen flex flex-col font-sans"
      >
        <AuthProvider>
          <CartProvider>
            <FrameNestHeader />
            <main className="flex-grow w-full">{children}</main>
            <FrameNestFooter />

            <CartDrawer />
            <QuickViewModal />
            <RoomPreviewModal />
            <LoginModal />
            <FloatingContactButton />
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
