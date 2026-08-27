import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Onde Tá — Entregas em tempo real',
  description: 'Conectando quem envia, quem entrega e quem recebe com transparência em tempo real.',
  applicationName: 'Onde Tá',
  manifest: '/manifest.webmanifest',
  robots: { index: false, follow: false },
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    title: 'Onde Tá — Entregas em tempo real',
    description: 'Confiança que você vê. Do clique à entrega, sem mistério.',
    images: [{ url: '/og.png', width: 1200, height: 630, alt: 'Onde Tá — Entregas em tempo real' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Onde Tá — Entregas em tempo real',
    description: 'Confiança que você vê. Do clique à entrega, sem mistério.',
    images: ['/og.png'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
