import React from 'react';
import './globals.css';
export const metadata = { title: 'CareSync', description: 'One platform, many hospitals' };
export default function RootLayout({ children }: {
    children: React.ReactNode;
}) { return <html lang="en" suppressHydrationWarning><body>{children}</body></html>; }
