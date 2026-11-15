import Providers from '@/components/layout/providers';
import { Toaster } from '@/components/ui/sonner';
import ThemeProvider from '@/components/themes/theme-provider';
import type { Metadata } from 'next';
import '../styles/globals.css';

export const metadata: Metadata = {
  title: 'Zentrix Admin Console',
  description: 'Internal LAN Platform Operator & Super Admin Console'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang='vi' suppressHydrationWarning className='dark'>
      <body className='min-h-screen bg-background font-sans antialiased text-foreground'>
        <ThemeProvider defaultTheme='dark' enableSystem={false}>
          <Providers>
            {children}
            <Toaster richColors position='top-right' />
          </Providers>
        </ThemeProvider>
      </body>
    </html>
  );
}
