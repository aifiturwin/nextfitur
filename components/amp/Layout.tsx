import type { ReactNode } from 'react';
import Header from './Header';
import Footer from './Footer';
import './style.css';

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  return (
    <div className="amp-layout">
      <Header />

      <main className="amp-main">
        {children}
      </main>

      <Footer />
    </div>
  );
}
