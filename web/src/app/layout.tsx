import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '智慧厕所系统',
  description: '基于AI的智慧厕所管理系统',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}