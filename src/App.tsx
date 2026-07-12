/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Providers } from './components/Providers';
import { useAuth } from './context/AuthContext';
import { Navigation } from './components/Navigation';
import { AuthPages } from './pages/AuthPages';
import { CustomerPages } from './pages/CustomerPages';
import { SellerPages } from './pages/SellerPages';
import { AdminPages } from './pages/AdminPages';
import { motion, AnimatePresence } from 'motion/react';

function AppContent() {
  const { authState, role } = useAuth();
  
  // Navigation states
  const [activePage, setActivePage] = useState('home');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [selectedBoutiqueId, setSelectedBoutiqueId] = useState<string | null>(null);

  // Automatically redirect user to appropriate landing page on role change
  useEffect(() => {
    if (authState === 'authenticated') {
      if (role === 'customer') {
        setActivePage('home');
      } else if (role === 'seller') {
        setActivePage('seller_dashboard');
      } else if (role === 'admin') {
        setActivePage('admin_dashboard');
      }
    }
  }, [role, authState]);

  // If not authenticated, render the rich auth flow pages
  if (authState !== 'authenticated') {
    return <AuthPages />;
  }

  // Determine active view mode (Customer, Seller, Admin) with role-based guard enforcement
  const isCustomerPage = [
    'home',
    'discover',
    'chat',
    'notifications',
    'profile',
    'settings',
    'product_detail',
    'boutique_profile',
    'search',
    'category_detail',
    'boutique_discovery',
  ].includes(activePage);

  const isSellerPage = role === 'seller' && [
    'seller_dashboard',
    'seller_messages',
    'seller_products',
    'seller_collections',
    'seller_stories',
    'seller_analytics',
    'seller_subscription',
    'seller_reports',
  ].includes(activePage);

  const isAdminPage = role === 'admin' && [
    'admin_dashboard',
    'admin_users',
    'admin_sellers',
    'admin_locations',
    'admin_categories',
    'admin_reports',
    'admin_analytics',
  ].includes(activePage);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 font-sans antialiased transition-colors duration-300">
      {/* 1. Responsive Shell Layout Navigation */}
      <Navigation activePage={activePage} setActivePage={setActivePage} />

      {/* 2. Main Content Stage with Adaptive Padding depending on screen sizes */}
      <main className="pt-16 lg:pl-64 md:pl-20 pb-20 md:pb-6 min-h-screen">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-6 select-text">
          <AnimatePresence mode="wait">
            <motion.div
              key={activePage}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.28, ease: 'easeOut' }}
            >
              {/* Customer viewports */}
              {isCustomerPage && (
                <CustomerPages
                  activePage={activePage}
                  setActivePage={setActivePage}
                  selectedProductId={selectedProductId}
                  setSelectedProductId={setSelectedProductId}
                  selectedBoutiqueId={selectedBoutiqueId}
                  setSelectedBoutiqueId={setSelectedBoutiqueId}
                />
              )}

              {/* Seller viewports */}
              {isSellerPage && (
                <SellerPages
                  activePage={activePage}
                  setActivePage={setActivePage}
                  selectedProductId={selectedProductId}
                  setSelectedProductId={setSelectedProductId}
                />
              )}

              {/* Admin viewports */}
              {isAdminPage && (
                <AdminPages
                  activePage={activePage}
                  setActivePage={setActivePage}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <Providers>
      <AppContent />
    </Providers>
  );
}
