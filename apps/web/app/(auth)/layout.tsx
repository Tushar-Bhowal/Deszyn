import type { ReactNode } from 'react';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div data-auth="" className="font-sans">
      {children}
    </div>
  );
}
