'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  HomeIcon,
  DocumentTextIcon,
  UserGroupIcon,
  BellIcon,
  Cog6ToothIcon,
  ArrowRightOnRectangleIcon,
  Bars3Icon,
  XMarkIcon,
  ClipboardDocumentListIcon,
  CurrencyPoundIcon,
} from '@heroicons/react/24/outline';
import { useAuthStore, useNotificationStore } from '@/lib/store';
import { notificationsApi } from '@/lib/api';

interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const navigation: NavItem[] = [
  { name: 'Dashboard', href: '/dashboard', icon: HomeIcon },
  { name: 'Contracts', href: '/contracts', icon: DocumentTextIcon },
  { name: 'Connections', href: '/connections', icon: UserGroupIcon },
  { name: 'Job Board', href: '/classifieds', icon: ClipboardDocumentListIcon },
  { name: 'Transactions', href: '/transactions', icon: CurrencyPoundIcon },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout, fetchUser, isAuthenticated } = useAuthStore();
  const { unreadCount, setUnreadCount } = useNotificationStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
      if (!isAuthenticated) {
        const token = localStorage.getItem('accessToken');
        if (!token) {
          router.push('/login');
          return;
        }
        await fetchUser();
      }

      try {
        const response = await notificationsApi.unreadCount();
        setUnreadCount(response.data.count);
      } catch (error) {
        console.error('Failed to fetch notifications');
      }

      setIsLoading(false);
    };

    init();
  }, [isAuthenticated, fetchUser, router, setUnreadCount]);

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-stone-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 rounded bg-amber-700 flex items-center justify-center mx-auto mb-3">
            <span className="text-white font-bold text-lg">N</span>
          </div>
          <p className="text-sm text-stone-500">Loading...</p>
        </div>
      </div>
    );
  }

  const isTrade = user?.roles?.includes('ROLE_TRADE');

  return (
    <div className="min-h-screen bg-stone-100">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/30 lg:hidden"
        />
      )}

      {/* Mobile sidebar */}
      {sidebarOpen && (
        <aside className="fixed inset-y-0 left-0 z-50 w-60 bg-white border-r border-stone-200 lg:hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-stone-200">
            <Link href="/dashboard" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded bg-amber-700 flex items-center justify-center">
                <span className="text-white font-bold">N</span>
              </div>
              <span className="font-bold text-stone-900">Naileddown</span>
            </Link>
            <button
              onClick={() => setSidebarOpen(false)}
              className="p-1 text-stone-500 hover:text-stone-700"
            >
              <XMarkIcon className="w-5 h-5" />
            </button>
          </div>
          <nav className="p-3 space-y-1">
            {navigation.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={isActive ? 'nav-item-active' : 'nav-item-inactive'}
                >
                  <item.icon className="w-5 h-5" />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </aside>
      )}

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden lg:flex lg:w-52 lg:flex-col bg-white border-r border-stone-200">
        {/* Logo */}
        <div className="flex items-center gap-2 px-4 py-3 border-b border-stone-200">
          <div className="w-8 h-8 rounded bg-amber-700 flex items-center justify-center">
            <span className="text-white font-bold">N</span>
          </div>
          <span className="font-bold text-stone-900">Naileddown</span>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3 space-y-1">
          {navigation.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
            return (
              <Link
                key={item.name}
                href={item.href}
                className={isActive ? 'nav-item-active' : 'nav-item-inactive'}
              >
                <item.icon className="w-5 h-5" />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Bottom */}
        <div className="p-3 border-t border-stone-200">
          <Link href="/settings" className="nav-item-inactive">
            <Cog6ToothIcon className="w-5 h-5" />
            Settings
          </Link>
          <button
            onClick={handleLogout}
            className="nav-item-inactive w-full text-left text-red-700 hover:bg-red-50"
          >
            <ArrowRightOnRectangleIcon className="w-5 h-5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="lg:pl-52">
        {/* Top bar */}
        <header className="sticky top-0 z-20 bg-white border-b border-stone-200">
          <div className="flex items-center justify-between px-4 py-2">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2 text-stone-600 hover:text-stone-900 lg:hidden"
            >
              <Bars3Icon className="w-5 h-5" />
            </button>

            <div className="flex-1" />

            {/* Right actions */}
            <div className="flex items-center gap-1">
              <Link
                href="/notifications"
                className="relative p-2 text-stone-600 hover:text-stone-900 hover:bg-stone-100 rounded"
              >
                <BellIcon className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 flex items-center justify-center text-[10px] font-bold bg-red-600 text-white rounded-full">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </Link>

              <Link
                href="/settings"
                className="flex items-center gap-2 p-1.5 rounded hover:bg-stone-100"
              >
                <div className="w-7 h-7 rounded-full bg-amber-100 flex items-center justify-center">
                  {user?.profileImage ? (
                    <img
                      src={user.profileImage}
                      alt={user.firstName}
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (
                    <span className="text-amber-800 font-semibold text-xs">
                      {user?.firstName?.[0]}{user?.lastName?.[0]}
                    </span>
                  )}
                </div>
                <span className="hidden sm:block text-sm font-medium text-stone-700">
                  {user?.firstName}
                </span>
              </Link>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
