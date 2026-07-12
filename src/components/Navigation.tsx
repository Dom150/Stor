/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { Avatar, ThemeToggle, Dropdown } from './UI';
import {
  Home,
  Compass,
  MessageSquare,
  Bell,
  User,
  Settings,
  LayoutDashboard,
  ShoppingBag,
  FolderHeart,
  Radio,
  BarChart3,
  CreditCard,
  FileText,
  Sliders,
  Users,
  Store,
  Tag,
  Flag,
  ShieldAlert,
  ChevronDown,
  LogOut,
  Sparkles
} from 'lucide-react';

interface NavigationProps {
  activePage: string;
  setActivePage: (page: string) => void;
}

interface NavItem {
  id: string;
  label: string;
  icon: React.ComponentType<any>;
  badge?: number;
}

export const Navigation: React.FC<NavigationProps> = ({ activePage, setActivePage }) => {
  const { user, role, switchRole, logout } = useAuth();
  const { chats, notifications } = useApp();

  const unreadChatsCount = chats.reduce((sum, chat) => sum + chat.unreadCount, 0);
  const unreadNotificationsCount = notifications.filter((n) => !n.isRead).length;

  // Navigation Items by Role
  const customerItems: NavItem[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'discover', label: 'Discover', icon: Compass },
    { id: 'chat', label: 'Chat', icon: MessageSquare, badge: unreadChatsCount },
    { id: 'notifications', label: 'Alerts', icon: Bell, badge: unreadNotificationsCount },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  const sellerItems: NavItem[] = [
    { id: 'seller_dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'seller_messages', label: 'Messages', icon: MessageSquare, badge: unreadChatsCount },
    { id: 'seller_products', label: 'Products', icon: ShoppingBag },
    { id: 'seller_collections', label: 'Collections', icon: FolderHeart },
    { id: 'seller_stories', label: 'Stories', icon: Radio },
    { id: 'seller_analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'seller_subscription', label: 'Subscription', icon: CreditCard },
    { id: 'seller_reports', label: 'Reports', icon: FileText },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const adminItems: NavItem[] = [
    { id: 'admin_dashboard', label: 'Dashboard', icon: Sliders },
    { id: 'admin_users', label: 'Users', icon: Users },
    { id: 'admin_sellers', label: 'Sellers', icon: Store },
    { id: 'admin_locations', label: 'Locations Map', icon: Compass },
    { id: 'admin_categories', label: 'Categories', icon: Tag },
    { id: 'admin_reports', label: 'Reports', icon: Flag },
    { id: 'admin_analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const getActiveNavItems = () => {
    if (role === 'admin') return adminItems;
    if (role === 'seller') return sellerItems;
    return customerItems;
  };

  const navItems = getActiveNavItems();

  return (
    <>
      {/* 1. TOP APP BAR (All Devices) */}
      <header className="fixed top-0 left-0 right-0 h-16 bg-white/80 dark:bg-zinc-950/85 backdrop-blur-md border-b border-zinc-100 dark:border-zinc-900 z-30 px-4 flex items-center justify-between select-none">
        {/* Brand Logo */}
        <div 
          onClick={() => {
            if (role === 'customer') setActivePage('home');
            else if (role === 'seller') setActivePage('seller_dashboard');
            else setActivePage('admin_dashboard');
          }}
          className="flex items-center gap-1.5 cursor-pointer"
        >
          <span className="font-serif text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
            Stor
          </span>
          <div className="w-1.5 h-1.5 rounded-full bg-zinc-900 dark:bg-white animate-pulse" />
        </div>

        {/* Action Controls & Role Switcher */}
        <div className="flex items-center gap-2">
          {/* Theme Switcher */}
          <ThemeToggle />

          {/* User Account Button */}
          {user && (
            <Dropdown
              align="right"
              trigger={
                <button className="flex items-center cursor-pointer">
                  <Avatar src={user.avatar} name={user.name} size="sm" className="ring-1 ring-zinc-100 dark:ring-zinc-800" />
                </button>
              }
            >
              <div className="px-4 py-3 border-b border-zinc-50 dark:border-zinc-800/60 flex items-center gap-2">
                <Avatar src={user.avatar} name={user.name} size="xs" />
                <div className="text-left leading-tight min-w-0">
                  <h4 className="text-xs font-bold text-zinc-900 dark:text-white truncate">{user.name}</h4>
                  <p className="text-4xs font-semibold text-zinc-400 truncate uppercase tracking-wider">{role}</p>
                </div>
              </div>
              
              {role === 'customer' && (
                <button
                  onClick={() => setActivePage('profile')}
                  className="px-4 py-2.5 text-xs text-left hover:bg-zinc-50 dark:hover:bg-zinc-800/60 font-semibold text-zinc-600 dark:text-zinc-400 cursor-pointer"
                >
                  My Profile
                </button>
              )}

              <button
                onClick={() => setActivePage('settings')}
                className="px-4 py-2.5 text-xs text-left hover:bg-zinc-50 dark:hover:bg-zinc-800/60 font-semibold text-zinc-600 dark:text-zinc-400 cursor-pointer"
              >
                Settings
              </button>

              <button
                onClick={logout}
                className="px-4 py-2.5 text-xs text-left hover:bg-zinc-50 dark:hover:bg-zinc-850 border-t border-zinc-50 dark:border-zinc-800/60 font-bold text-rose-500 flex items-center gap-2 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Log Out</span>
              </button>
            </Dropdown>
          )}
        </div>
      </header>

      {/* 2. SIDEBAR NAVIGATION (Desktop: width >= 1024px) */}
      <aside className="hidden lg:flex fixed left-0 top-16 bottom-0 w-64 bg-white dark:bg-zinc-950 border-r border-zinc-100 dark:border-zinc-900 flex-col py-6 px-4 select-none">
        <div className="flex-1 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActivePage(item.id)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-xs font-bold tracking-tight cursor-pointer transition-all ${
                  isActive
                    ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 shadow-sm'
                    : 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-900'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'scale-110' : 'opacity-80'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className={`px-2 py-0.5 rounded-full text-4xs font-bold uppercase tracking-wider ${
                    isActive ? 'bg-white text-zinc-900 dark:bg-zinc-900 dark:text-white' : 'bg-zinc-900 text-white dark:bg-zinc-800 dark:text-zinc-100'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Boutique Indicator for Sellers */}
        {role === 'seller' && (
          <div className="mt-auto border border-zinc-100 dark:border-zinc-900 rounded-2xl p-3 bg-zinc-50 dark:bg-zinc-900/50 flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-zinc-900 dark:bg-white flex items-center justify-center text-white dark:text-zinc-900 font-bold font-serif text-xs">
              AN
            </div>
            <div className="text-left min-w-0">
              <h5 className="text-[11px] font-bold text-zinc-900 dark:text-white truncate">Atelier Noir</h5>
              <p className="text-[9px] font-semibold text-emerald-500 uppercase tracking-wider">● Online Pro</p>
            </div>
          </div>
        )}
      </aside>

      {/* 3. NAVIGATION RAIL (Tablet: width >= 768px && < 1024px) */}
      <aside className="hidden md:flex lg:hidden fixed left-0 top-16 bottom-0 w-20 bg-white dark:bg-zinc-950 border-r border-zinc-100 dark:border-zinc-900 flex-col items-center py-6 select-none">
        <div className="flex-1 flex flex-col gap-4 w-full px-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActivePage(item.id)}
                className={`relative group w-full flex flex-col items-center justify-center py-3 rounded-xl text-4xs font-bold uppercase tracking-widest cursor-pointer transition-all ${
                  isActive
                    ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-800 dark:text-zinc-500 dark:hover:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-900'
                }`}
                title={item.label}
              >
                <Icon className={`w-4 h-4 mb-1 ${isActive ? 'scale-110' : 'opacity-80'}`} />
                <span className="scale-90">{item.label.substring(0, 5)}</span>

                {item.badge !== undefined && item.badge > 0 && (
                  <span className="absolute top-1 right-2 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 text-5xs font-bold h-3.5 w-3.5 flex items-center justify-center rounded-full">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </aside>

      {/* 4. BOTTOM NAVIGATION (Mobile: width < 768px) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-md border-t border-zinc-100 dark:border-zinc-900/60 z-30 flex items-center justify-around select-none">
        {navItems.slice(0, 5).map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActivePage(item.id)}
              className="relative flex flex-col items-center justify-center w-14 h-full cursor-pointer"
            >
              <div
                className={`p-1.5 rounded-xl transition-all ${
                  isActive
                    ? 'text-zinc-900 dark:text-white'
                    : 'text-zinc-400 dark:text-zinc-500'
                }`}
              >
                <Icon className={`w-5.5 h-5.5 ${isActive ? 'scale-110' : 'opacity-80'}`} />
              </div>

              {item.badge !== undefined && item.badge > 0 && (
                <span className="absolute top-2.5 right-2 bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 text-5xs font-black h-4 w-4 flex items-center justify-center rounded-full border border-white dark:border-zinc-950">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </>
  );
};
