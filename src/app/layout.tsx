import type { Metadata, Viewport } from 'next';
import { Be_Vietnam_Pro, JetBrains_Mono } from 'next/font/google';
import Providers from '@/components/layout/providers';
import ThemeProvider from '@/components/themes/theme-provider';
import { Toaster } from '@/components/ui/sonner';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale, getMessages } from 'next-intl/server';
import './globals.css';

const fontSans = Be_Vietnam_Pro({
  variable: '--font-app-sans',
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700', '800']
});

const fontMono = JetBrains_Mono({
  variable: '--font-jetbrains',
  subsets: ['latin'],
  weight: ['500', '700']
});

export const metadata: Metadata = {
  title: 'Zentrix Admin Console',
  description: 'Operator console for the Zentrix affiliate rebate platform',
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/logo.svg', type: 'image/svg+xml' }
    ],
    shortcut: '/icon.svg',
    apple: '/icon.svg'
  }
};

// Draws under the notch and home bar; the shell pads with safe-area insets
export const viewport: Viewport = { viewportFit: 'cover' };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  const messages = await getMessages();

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${fontSans.variable} ${fontMono.variable} h-full antialiased`}
    >
      <body className='min-h-full flex flex-col bg-background font-sans text-foreground'>
        <ThemeProvider defaultTheme='light' enableSystem={false}>
          <NextIntlClientProvider locale={locale} messages={messages}>
            <Providers>
              {children}
              <Toaster richColors position='top-right' />
            </Providers>
          </NextIntlClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
