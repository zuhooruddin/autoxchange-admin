import './globals.css';
import { Toaster } from 'react-hot-toast';

export const metadata = {
  title: 'AutoXchange PK — Admin Panel',
  description: 'Admin dashboard for AutoXchange PK automobile marketplace',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-[#05080f] text-slate-100 antialiased">
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            style: { background: '#1e293b', color: '#f1f5f9', border: '1px solid #334155' },
            success: { iconTheme: { primary: '#ea580c', secondary: '#fff' } },
            error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
          }}
        />
      </body>
    </html>
  );
}
