// app/dashboard/layout.tsx
import { ReactNode } from "react";
import Sidebar from "@/components/SidebarLayout/sidebarlayout";
import AuthGuard from '@/components/AuthGuard';
import AuthGuardOwner from '@/components/AuthGuardOwner';

interface LayoutProps {
    children: ReactNode;
}

export default function RootLayout({ children }: LayoutProps) {
    return (
        <html lang="en" suppressHydrationWarning>
            <body className="relative" suppressHydrationWarning>
                {/* Sidebar berada di latar belakang */}
                <Sidebar />
                {/* Konten utama: gunakan margin kiri pada layar besar */}
                <main className="relative z-10  transition-all duration-300 ml-0 lg:ml-[300px] ">
                    <AuthGuard>
                        <AuthGuardOwner>
                            {children}
                        </AuthGuardOwner>
                    </AuthGuard>
                </main>
            </body>
        </html>
    );
}
