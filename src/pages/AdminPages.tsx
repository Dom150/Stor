/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useNotification } from '../context/NotificationContext';
import { Button, Card, Input, Avatar, Badge, EmptyState } from '../components/UI';
import BoutiqueMap from '../components/BoutiqueMap';
import { motion } from 'motion/react';
import {
  ShieldAlert,
  Users,
  Store,
  Tag,
  Flag,
  BarChart3,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Search,
  Plus,
  Lock,
  Unlock,
  Sliders,
  DollarSign,
  Sparkles,
  Eye
} from 'lucide-react';
import { User, Boutique, Category, Report } from '../types/models';

interface AdminPagesProps {
  activePage: string;
  setActivePage: (page: string) => void;
}

// Mock User Database for admin tools
const INITIAL_USERS_DB: User[] = [
  { id: 'usr_1', email: 'clara.vance@example.com', phone: '+1 (555) 283-9904', name: 'Clara Vance', role: 'customer', createdAt: '2026-03-12T10:00:00Z', status: 'active' },
  { id: 'usr_2', email: 'derek.stone@example.com', phone: '+1 (555) 819-2041', name: 'Derek Stone', role: 'customer', createdAt: '2026-04-15T14:30:00Z', status: 'active' },
  { id: 'usr_3', email: 'fiona.cross@example.com', phone: '+1 (555) 304-8819', name: 'Fiona Cross', role: 'customer', createdAt: '2026-05-18T09:12:00Z', status: 'suspended' },
  { id: 'usr_4', email: 'george.lopez@example.com', phone: '+1 (555) 551-0192', name: 'George Lopez', role: 'customer', createdAt: '2026-06-01T16:45:00Z', status: 'active' },
];

const INITIAL_BOUTIQUES_VERIFICATION: Boutique[] = [
  {
    id: 'btq_verify_1',
    sellerId: 'usr_seller_4',
    name: 'Maison de Rose',
    handle: '@maison_de_rose',
    logo: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=150&q=80',
    description: 'Bespoke tailoring, romantic bridal gowns, and silk veils hand-designed in Lyon.',
    rating: 0.0,
    followersCount: 0,
    followingCount: 0,
    totalReviews: 0,
    isActive: false, // Needs verification!
    createdAt: new Date().toISOString(),
  },
  {
    id: 'btq_verify_2',
    sellerId: 'usr_seller_5',
    name: 'Stealth Gear',
    handle: '@stealth_gear',
    logo: 'https://images.unsplash.com/photo-1518481612222-68bbe828ecd1?auto=format&fit=crop&w=150&q=80',
    description: 'Cyberpunk technical apparel, carbon-reinforced utility packs, and modular eyewear.',
    rating: 0.0,
    followersCount: 0,
    followingCount: 0,
    totalReviews: 0,
    isActive: false, // Needs verification!
    createdAt: new Date().toISOString(),
  }
];

const INITIAL_REPORTS_DB: Report[] = [
  { id: 'rep_1', reporterId: 'usr_1', reportedId: 'prd_3', reportedType: 'product', reason: 'Trademark violation', details: 'Using copyrighted prints without active brand license.', status: 'pending', createdAt: '2026-07-09T11:00:00Z' },
  { id: 'rep_2', reporterId: 'usr_2', reportedId: 'usr_seller_3', reportedType: 'user', reason: 'Spam advertising', details: 'Spamming story comment rails with suspicious external crypto urls.', status: 'resolved', createdAt: '2026-07-10T15:20:00Z' }
];

export const AdminPages: React.FC<AdminPagesProps> = ({ activePage, setActivePage }) => {
  const { categories, boutiques, updateBoutique, promotions, updatePromotionStatus, invoices } = useApp();
  const { showNotification } = useNotification();

  // Active state repositories
  const [usersDb, setUsersDb] = useState<User[]>(INITIAL_USERS_DB);
  
  // Combine context boutiques (pending) with mock verification list
  const [verificationList, setVerificationList] = useState<Boutique[]>(() => {
    const pendingBoutiques = boutiques.filter(b => b.approvalStatus === 'pending');
    const unique = [...pendingBoutiques];
    INITIAL_BOUTIQUES_VERIFICATION.forEach(mock => {
      if (!unique.some(b => b.id === mock.id) && !boutiques.some(b => b.id === mock.id && b.approvalStatus === 'approved')) {
        unique.push({
          ...mock,
          approvalStatus: 'pending',
          nationalIdPhoto: 'https://images.unsplash.com/photo-1554774853-aae0a22c8aa4?auto=format&fit=crop&w=300&q=80',
          storefrontPhoto: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=300&q=80',
          surroundingsPhoto: 'https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?auto=format&fit=crop&w=300&q=80',
          contactPhone: '+256740796527',
          contactEmail: 'dom2005144@gmail.com'
        } as Boutique);
      }
    });
    return unique;
  });

  const [reportsDb, setReportsDb] = useState<Report[]>(INITIAL_REPORTS_DB);
  const [categoryList, setCategoryList] = useState<Category[]>(categories);

  // Sub-tabs & detail modals
  const [bureauTab, setBureauTab] = useState<'boutiques' | 'promotions'>('boutiques');
  const [selectedVerificationBoutique, setSelectedVerificationBoutique] = useState<Boutique | null>(null);
  const [rejectionBoutiqueId, setRejectionBoutiqueId] = useState<string | null>(null);
  const [rejectionReasonText, setRejectionReasonText] = useState('');

  // Search Filters
  const [userQuery, setUserQuery] = useState('');
  const [newCatName, setNewCatName] = useState('');

  // Location Auditing States (Phase 6)
  const [adminLocSearch, setAdminLocSearch] = useState('');
  const [adminLocFilter, setAdminLocFilter] = useState<'all' | 'mapped' | 'missing'>('all');
  const [editingBoutique, setEditingBoutique] = useState<Boutique | null>(null);
  const [isEditingLocOnMap, setIsEditingLocOnMap] = useState(false);

  // Actions
  const handleToggleUserStatus = (userId: string, currentStatus: 'active' | 'suspended') => {
    const nextStatus = currentStatus === 'active' ? 'suspended' : 'active';
    setUsersDb((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, status: nextStatus } : u))
    );
    showNotification(
      `User ${userId} status updated to ${nextStatus.toUpperCase()}`,
      nextStatus === 'active' ? 'success' : 'error'
    );
  };

  const handleApproveBoutique = (btq: Boutique) => {
    // Remove from local pending cache
    setVerificationList((prev) => prev.filter((b) => b.id !== btq.id));
    
    // Update global state
    updateBoutique(btq.id, { 
      approvalStatus: 'approved', 
      isActive: true, 
      isVerified: true 
    });

    showNotification(`Boutique ${btq.name} approved and activated successfully!`, 'success');
  };

  const handleRejectBoutique = (btqId: string, reason?: string) => {
    // Remove from local pending cache
    setVerificationList((prev) => prev.filter((b) => b.id !== btqId));
    
    // Update global state
    updateBoutique(btqId, { 
      approvalStatus: 'rejected', 
      isActive: false, 
      rejectionReason: reason || 'Identity document mismatch or low-quality verification photos.' 
    });

    showNotification(`Boutique application rejected.`, 'info');
  };

  const handleResolveReport = (reportId: string) => {
    setReportsDb((prev) =>
      prev.map((r) => (r.id === reportId ? { ...r, status: 'resolved' } : r))
    );
    showNotification(`Dispute file marked as RESOLVED.`, 'success');
  };

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;

    const newCat: Category = {
      id: `cat_${Math.random().toString(36).substr(2, 9)}`,
      name: newCatName,
      slug: newCatName.toLowerCase().replace(/\s+/g, '-'),
      isActive: true,
    };

    setCategoryList((prev) => [...prev, newCat]);
    categories.push(newCat); // Push to global
    setNewCatName('');
    showNotification(`Category "${newCat.name}" added to global market taxonomies!`, 'success');
  };

  // User search filter
  const filteredUsers = usersDb.filter(
    (u) =>
      u.name.toLowerCase().includes(userQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(userQuery.toLowerCase()) ||
      u.phone.includes(userQuery)
  );

  // --- SUB PAGES ---

  // 1. ADMIN DASHBOARD
  if (activePage === 'admin_dashboard') {
    return (
      <div className="space-y-8 select-none text-left">
        <div>
          <h2 className="font-serif text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">Admin Command Center</h2>
          <p className="text-xs text-zinc-400 font-semibold">System Diagnostics & Platform Governance</p>
        </div>

        {/* System KPIs Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-5 flex items-center gap-4 border-l-4 border-l-zinc-900 dark:border-l-white">
            <div className="p-3 bg-zinc-50 dark:bg-zinc-850 rounded-2xl text-zinc-900 dark:text-white">
              <DollarSign className="w-5 h-5" />
            </div>
            <div className="leading-tight">
              <span className="text-4xs font-extrabold uppercase tracking-widest text-zinc-400">Platform GMV</span>
              <h3 className="text-lg font-extrabold text-zinc-900 dark:text-white mt-1">$412,890</h3>
              <p className="text-[10px] font-semibold text-emerald-500 mt-0.5">+14.2% YoY</p>
            </div>
          </Card>

          <Card className="p-5 flex items-center gap-4">
            <div className="p-3 bg-zinc-50 dark:bg-zinc-850 rounded-2xl text-zinc-900 dark:text-white">
              <Users className="w-5 h-5" />
            </div>
            <div className="leading-tight">
              <span className="text-4xs font-extrabold uppercase tracking-widest text-zinc-400">Total Users</span>
              <h3 className="text-lg font-extrabold text-zinc-900 dark:text-white mt-1">42,800</h3>
              <p className="text-[10px] font-semibold text-emerald-500 mt-0.5">+4.8% MoM</p>
            </div>
          </Card>

          <Card className="p-5 flex items-center gap-4">
            <div className="p-3 bg-zinc-50 dark:bg-zinc-850 rounded-2xl text-zinc-900 dark:text-white">
              <Store className="w-5 h-5" />
            </div>
            <div className="leading-tight">
              <span className="text-4xs font-extrabold uppercase tracking-widest text-zinc-400">Verified Boutiques</span>
              <h3 className="text-lg font-extrabold text-zinc-900 dark:text-white mt-1">{boutiques.length}</h3>
              <p className="text-[10px] font-semibold text-amber-500 mt-0.5">{verificationList.length} Pending</p>
            </div>
          </Card>

          <Card className="p-5 flex items-center gap-4">
            <div className="p-3 bg-zinc-50 dark:bg-zinc-850 rounded-2xl text-zinc-900 dark:text-white">
              <Flag className="w-5 h-5" />
            </div>
            <div className="leading-tight">
              <span className="text-4xs font-extrabold uppercase tracking-widest text-zinc-400">Active Disputes</span>
              <h3 className="text-lg font-extrabold text-zinc-900 dark:text-white mt-1">
                {reportsDb.filter((r) => r.status === 'pending').length}
              </h3>
              <p className="text-[10px] font-semibold text-zinc-400 mt-0.5">Needs Resolution</p>
            </div>
          </Card>
        </div>

        {/* Platform traffic chart mockup & Pending approvals */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="p-6 lg:col-span-2 text-left space-y-4">
            <div className="flex justify-between items-center border-b border-zinc-50 dark:border-zinc-850 pb-3">
              <div className="space-y-0.5">
                <h3 className="text-xs font-extrabold uppercase tracking-widest text-zinc-400">Platform metrics</h3>
                <h4 className="text-sm font-bold text-zinc-900 dark:text-white">New User Registrations</h4>
              </div>
              <Badge variant="neutral">Live diagnostics</Badge>
            </div>

            {/* Admin registration chart mockup */}
            <div className="h-56 relative w-full flex items-end">
              <svg className="w-full h-full select-none animate-pulse" viewBox="0 0 400 150">
                <defs>
                  <linearGradient id="adminChartGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ef4444" stopOpacity="0.08" />
                    <stop offset="100%" stopColor="#ef4444" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                <line x1="0" y1="30" x2="400" y2="30" stroke="#f4f4f5" strokeWidth="1" strokeDasharray="5,5" className="dark:stroke-zinc-800" />
                <line x1="0" y1="80" x2="400" y2="80" stroke="#f4f4f5" strokeWidth="1" strokeDasharray="5,5" className="dark:stroke-zinc-800" />
                <line x1="0" y1="130" x2="400" y2="130" stroke="#f4f4f5" strokeWidth="1" strokeDasharray="5,5" className="dark:stroke-zinc-800" />

                <path
                  d="M 10,120 Q 80,140 150,90 T 290,40 T 390,50 L 390,140 L 10,140 Z"
                  fill="url(#adminChartGrad)"
                />

                <path
                  d="M 10,120 Q 80,140 150,90 T 290,40 T 390,50"
                  fill="none"
                  stroke="#ef4444"
                  strokeWidth="3.5"
                />
              </svg>
              <div className="absolute bottom-[-16px] left-0 right-0 flex justify-between px-2 text-[9px] font-bold font-mono text-zinc-400">
                <span>00:00</span>
                <span>06:00</span>
                <span>12:00</span>
                <span>18:00</span>
                <span>24:00</span>
              </div>
            </div>
          </Card>

          {/* Quick Pending Verifications list */}
          <Card className="p-6 text-left space-y-4">
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-zinc-400 border-b border-zinc-50 dark:border-zinc-850 pb-3">
              Pending Boutique Applications ({verificationList.length})
            </h3>
            {verificationList.length > 0 ? (
              <div className="space-y-4">
                {verificationList.map((btq) => (
                  <div key={btq.id} className="flex items-center justify-between gap-3 border-b border-zinc-50 dark:border-zinc-850/60 pb-3.5 last:border-b-0">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Avatar src={btq.logo} name={btq.name} size="sm" />
                      <div className="text-left leading-tight min-w-0">
                        <h4 className="text-xs font-bold text-zinc-900 dark:text-white truncate">{btq.name}</h4>
                        <p className="text-[10px] font-semibold text-zinc-400 truncate">{btq.handle}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleApproveBoutique(btq)}
                      className="px-3 py-1 bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 rounded-full text-4xs font-black uppercase tracking-widest hover:scale-103 transition-transform cursor-pointer"
                    >
                      Approve
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-6 text-center text-zinc-450 dark:text-zinc-500 font-semibold text-xs leading-relaxed">
                All boutique portfolios successfully verified!
              </div>
            )}

            <div className="pt-2 border-t border-zinc-50 dark:border-zinc-850">
              <Button variant="outline" size="sm" fullWidth onClick={() => setActivePage('admin_sellers')}>
                Verification board
              </Button>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  // 2. ADMIN USERS MANAGER
  if (activePage === 'admin_users') {
    return (
      <div className="space-y-6 select-none text-left">
        <div className="space-y-2">
          <h2 className="font-serif text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">Shopper Directory</h2>
          <p className="text-xs text-zinc-400 font-semibold">Track and manage registered customer credentials and status permissions.</p>
        </div>

        {/* Search layout */}
        <div className="relative max-w-sm">
          <Search className="absolute left-4 inset-y-0 my-auto text-zinc-400 w-4 h-4 pointer-events-none" />
          <input
            type="text"
            value={userQuery}
            onChange={(e) => setUserQuery(e.target.value)}
            placeholder="Search Clara, derek@example, phone number..."
            className="w-full pl-11 pr-4 py-3 bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-full text-xs outline-none focus:bg-white focus:border-zinc-900"
          />
        </div>

        {/* User directory lists */}
        {filteredUsers.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredUsers.map((u) => {
              const isActive = u.status === 'active';
              return (
                <Card key={u.id} className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar src={u.avatar} name={u.name} size="md" />
                    <div className="text-left leading-tight">
                      <h4 className="text-xs font-bold text-zinc-900 dark:text-white">{u.name}</h4>
                      <p className="text-[10px] font-semibold text-zinc-400">{u.email}</p>
                      <span className="text-[9px] font-mono text-zinc-400 block mt-1">{u.phone}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Badge variant={isActive ? 'success' : 'danger'}>{u.status}</Badge>
                    <button
                      onClick={() => handleToggleUserStatus(u.id, u.status as any)}
                      className="p-2 rounded-full border border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-850 cursor-pointer"
                    >
                      {isActive ? <Lock className="w-3.5 h-3.5 text-zinc-500" /> : <Unlock className="w-3.5 h-3.5 text-emerald-500" />}
                    </button>
                  </div>
                </Card>
              );
            })}
          </div>
        ) : (
          <EmptyState title="No users matched your query" description="Try searching for Vance, Derek, or +1 phone formats." />
        )}
      </div>
    );
  }

  // 3. ADMIN SELLERS VERIFICATION BUREAU (Boutiques, IDs, Storefront reviews and Promotion campaigns)
  if (activePage === 'admin_sellers') {
    return (
      <div className="space-y-6 select-none text-left">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">Governance Bureau</h2>
            <p className="text-xs text-zinc-400 font-semibold font-sans">Verify boutique onboarding documents, showroom geolocations, and spotlight campaign promotions.</p>
          </div>

          {/* Sub Tab selection */}
          <div className="flex bg-zinc-100 dark:bg-zinc-900 p-1 rounded-2xl border border-zinc-200/50 dark:border-zinc-800/50 self-start">
            <button
              onClick={() => setBureauTab('boutiques')}
              className={`px-4 py-2 rounded-xl text-3xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                bureauTab === 'boutiques'
                  ? 'bg-white text-zinc-900 shadow-xs dark:bg-zinc-850 dark:text-white'
                  : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300'
              }`}
            >
              Boutique Applications ({verificationList.length})
            </button>
            <button
              onClick={() => setBureauTab('promotions')}
              className={`px-4 py-2 rounded-xl text-3xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                bureauTab === 'promotions'
                  ? 'bg-white text-zinc-900 shadow-xs dark:bg-zinc-850 dark:text-white'
                  : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300'
              }`}
            >
              Campaign Promotions ({promotions.filter(p => p.status === 'pending').length})
            </button>
          </div>
        </div>

        {bureauTab === 'boutiques' ? (
          verificationList.length > 0 ? (
            <div className="grid grid-cols-1 gap-4">
              {verificationList.map((btq) => {
                const associatedInvoices = invoices.filter(inv => inv.targetId === btq.id || inv.name === btq.name);
                const hasPaidSub = associatedInvoices.length > 0;
                
                return (
                  <Card key={btq.id} className="p-6 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 rounded-[24px]">
                    <div className="flex gap-4 min-w-0">
                      <Avatar src={btq.logo} name={btq.name} size="lg" className="shrink-0 rounded-2xl" />
                      <div className="text-left space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-serif font-bold text-zinc-900 dark:text-white">{btq.name}</h3>
                          <Badge variant={btq.verificationPriority ? 'warning' : 'neutral'}>
                            {btq.verificationPriority ? '⚡ Priority' : 'Standard'}
                          </Badge>
                          {hasPaidSub ? (
                            <Badge variant="success">Paid Onboarding</Badge>
                          ) : (
                            <Badge variant="danger">Pending Payment</Badge>
                          )}
                        </div>
                        <p className="text-[10px] text-zinc-400 font-bold tracking-wide uppercase">{btq.handle}</p>
                        <p className="text-xs text-zinc-500 dark:text-zinc-450 leading-relaxed font-medium line-clamp-2 max-w-2xl">
                          {btq.description || 'No description provided by seller.'}
                        </p>
                        <p className="text-[10px] font-semibold text-zinc-400">
                          Owner Phone: <span className="text-zinc-600 dark:text-zinc-350">{btq.contactPhone || 'None'}</span> • Email: <span className="text-zinc-600 dark:text-zinc-350">{btq.contactEmail || 'None'}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 shrink-0 self-end lg:self-center w-full lg:w-auto justify-end">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedVerificationBoutique(btq)}
                        className="font-bold text-xs"
                      >
                        Inspect Credentials
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setRejectionBoutiqueId(btq.id);
                          setRejectionReasonText('');
                        }}
                        className="text-rose-500 hover:bg-rose-50 dark:hover:bg-zinc-900 border-rose-200 font-bold text-xs"
                      >
                        Reject
                      </Button>
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => handleApproveBoutique(btq)}
                        className="bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100 font-bold text-xs"
                      >
                        Approve & Activate
                      </Button>
                    </div>
                  </Card>
                );
              })}
            </div>
          ) : (
            <Card className="p-12 text-center rounded-[32px] border border-dashed">
              <CheckCircle className="w-10 h-10 text-emerald-500 mx-auto mb-3" />
              <h3 className="font-serif text-lg font-bold">Onboarding Bureau Clear</h3>
              <p className="text-xs text-zinc-400 mt-1 max-w-sm mx-auto">All boutique registrations are fully verified, approved, and active in Stor Uganda.</p>
            </Card>
          )
        ) : (
          /* Promotions Tab inside Bureau */
          promotions.length > 0 ? (
            <div className="grid grid-cols-1 gap-4">
              {promotions.map((p) => {
                const isPending = p.status === 'pending';
                const relatedInvoice = invoices.find(inv => inv.targetId === p.productId || inv.targetId === p.boutiqueId || inv.amount === p.cost);
                
                return (
                  <Card key={p.id} className="p-6 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 rounded-[24px]">
                    <div className="text-left space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-serif font-bold text-zinc-900 dark:text-white">
                          {p.type === 'boost_product' ? 'Product Booster' : 'Boutique Spotlight'}
                        </span>
                        <Badge variant={p.status === 'active' ? 'success' : p.status === 'pending' ? 'warning' : 'danger'}>
                          {p.status}
                        </Badge>
                      </div>

                      <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
                        Boutique: <span className="font-bold text-zinc-800 dark:text-zinc-200">{p.boutiqueName}</span> • Duration: <span className="font-mono font-bold text-zinc-800 dark:text-zinc-200">{p.durationDays} Days</span>
                      </p>

                      {p.productId && (
                        <p className="text-[10px] text-zinc-400 font-mono">
                          Target Product Design Reference ID: {p.productId}
                        </p>
                      )}

                      <p className="text-[10px] text-zinc-400 font-semibold mt-1">
                        Invoice status: {relatedInvoice ? (
                          <span className="text-emerald-500 font-bold">✓ Payment Verified ({relatedInvoice.paymentMethod} • Ref: {relatedInvoice.transactionId})</span>
                        ) : (
                          <span className="text-amber-500 font-bold">⚠️ No matching invoice found</span>
                        )}
                      </p>
                    </div>

                    <div className="flex gap-2 shrink-0 self-end lg:self-center w-full lg:w-auto justify-end">
                      <span className="text-sm font-black mr-4 self-center text-zinc-900 dark:text-white">
                        {p.cost.toLocaleString()} UGX
                      </span>
                      {isPending && (
                        <>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              updatePromotionStatus(p.id, 'rejected');
                              showNotification('Promotion campaign marked as rejected', 'info');
                            }}
                            className="text-rose-500 hover:bg-rose-50 font-bold text-xs"
                          >
                            Reject
                          </Button>
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => {
                              updatePromotionStatus(p.id, 'active');
                              showNotification('Campaign approved! Campaign is now spotlighting live.', 'success');
                            }}
                            className="bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 font-bold text-xs"
                          >
                            Activate Campaign
                          </Button>
                        </>
                      )}
                    </div>
                  </Card>
                );
              })}
            </div>
          ) : (
            <Card className="p-12 text-center rounded-[32px] border border-dashed">
              <Sparkles className="w-10 h-10 text-amber-500 mx-auto mb-3" />
              <h3 className="font-serif text-lg font-bold">No Promotions Enrolled</h3>
              <p className="text-xs text-zinc-400 mt-1 max-w-sm mx-auto">Sellers can request product boost or boutique brand spotlights from their subscription page.</p>
            </Card>
          )
        )}

        {/* Dynamic LIGHTBOX: Review Credentials Modal */}
        {selectedVerificationBoutique && (
          <div className="fixed inset-0 bg-black/75 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-fadeIn">
            <Card className="w-full max-w-2xl bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-[32px] p-6 text-left space-y-6 shadow-2xl relative max-h-[90vh] overflow-y-auto scrollbar-none">
              <button
                onClick={() => setSelectedVerificationBoutique(null)}
                className="absolute top-4 right-4 p-1.5 text-zinc-400 hover:text-zinc-600 dark:hover:text-white rounded-full cursor-pointer"
              >
                <XCircle className="w-5 h-5" />
              </button>

              <div className="space-y-1">
                <span className="text-[8px] font-extrabold uppercase tracking-widest text-zinc-400">Onboarding Credentials</span>
                <h3 className="font-serif text-xl font-bold text-zinc-900 dark:text-white">{selectedVerificationBoutique.name}</h3>
                <p className="text-2xs font-semibold text-zinc-400">Review official verification files and storefront visual documentation before activation.</p>
              </div>

              {/* Photos Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[9px] font-extrabold uppercase tracking-widest text-zinc-400">National ID Photo</label>
                  <div className="h-40 rounded-xl overflow-hidden border border-zinc-150 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 relative group">
                    <img
                      src={selectedVerificationBoutique.nationalIdPhoto || 'https://images.unsplash.com/photo-1554774853-aae0a22c8aa4?auto=format&fit=crop&w=300&q=80'}
                      alt="National ID"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-extrabold uppercase tracking-widest text-zinc-400">Storefront Photo</label>
                  <div className="h-40 rounded-xl overflow-hidden border border-zinc-150 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 relative group">
                    <img
                      src={selectedVerificationBoutique.storefrontPhoto || 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=300&q=80'}
                      alt="Storefront Photo"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-extrabold uppercase tracking-widest text-zinc-400">Surrounding / Landmark</label>
                  <div className="h-40 rounded-xl overflow-hidden border border-zinc-150 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 relative group">
                    <img
                      src={selectedVerificationBoutique.surroundingsPhoto || 'https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?auto=format&fit=crop&w=300&q=80'}
                      alt="Surrounding Photo"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                    />
                  </div>
                </div>
              </div>

              {/* Informational specs */}
              <div className="bg-zinc-50 dark:bg-zinc-950/40 p-4 rounded-2xl border border-zinc-150 dark:border-zinc-850 grid grid-cols-2 gap-4 text-xs">
                <div className="text-left space-y-1">
                  <span className="text-4xs font-bold uppercase tracking-widest text-zinc-400">Physical Address</span>
                  <p className="font-semibold text-zinc-800 dark:text-zinc-200">
                    {selectedVerificationBoutique.address || '—'}
                  </p>
                  <p className="text-[10px] text-zinc-400 font-semibold">
                    {selectedVerificationBoutique.city ? `${selectedVerificationBoutique.city}, ${selectedVerificationBoutique.country}` : 'Unmapped Location'}
                  </p>
                </div>

                <div className="text-left space-y-1">
                  <span className="text-4xs font-bold uppercase tracking-widest text-zinc-400">Showroom Registration Status</span>
                  <p className="font-semibold text-zinc-800 dark:text-zinc-200">
                    Priority Verification: {selectedVerificationBoutique.verificationPriority ? '⚡ Enrolled (Paid)' : 'Standard Queue'}
                  </p>
                  <p className="text-[10px] text-zinc-400 font-semibold">
                    Account: {selectedVerificationBoutique.contactEmail || 'None'}
                  </p>
                </div>
              </div>

              <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800 flex justify-end gap-2">
                <Button
                  onClick={() => setSelectedVerificationBoutique(null)}
                  variant="outline"
                  size="sm"
                  className="font-bold text-xs"
                >
                  Dismiss Review
                </Button>
                <Button
                  onClick={() => {
                    handleApproveBoutique(selectedVerificationBoutique);
                    setSelectedVerificationBoutique(null);
                  }}
                  variant="primary"
                  size="sm"
                  className="bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100 font-bold text-xs"
                >
                  Confirm & Activate Boutique
                </Button>
              </div>
            </Card>
          </div>
        )}

        {/* REJECTION Reason Modal */}
        {rejectionBoutiqueId && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-fadeIn">
            <Card className="w-full max-w-md bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-[32px] p-6 text-left space-y-4 shadow-2xl relative">
              <button
                onClick={() => setRejectionBoutiqueId(null)}
                className="absolute top-4 right-4 p-1.5 text-zinc-400 hover:text-zinc-600 dark:hover:text-white rounded-full cursor-pointer"
              >
                <XCircle className="w-5 h-5" />
              </button>

              <div className="space-y-1">
                <h3 className="font-serif text-lg font-bold text-zinc-900 dark:text-white">Reject Registration</h3>
                <p className="text-2xs font-semibold text-zinc-400">Specify reason to guide the boutique owner during their second onboarding attempt.</p>
              </div>

              <div className="space-y-1 text-left">
                <label className="text-4xs font-bold uppercase text-zinc-400">Disqualification Reason Details</label>
                <textarea
                  value={rejectionReasonText}
                  onChange={(e) => setRejectionReasonText(e.target.value)}
                  placeholder="e.g. National ID picture is too blurry to read, or storefront coordinates do not match the city listed."
                  className="w-full px-3 py-2.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-850 rounded-xl text-xs outline-none focus:border-zinc-900 transition-all text-zinc-900 dark:text-white h-24 font-medium"
                />
              </div>

              <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800 flex justify-end gap-2">
                <Button
                  onClick={() => setRejectionBoutiqueId(null)}
                  variant="outline"
                  size="sm"
                  className="font-bold text-xs"
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => {
                    handleRejectBoutique(rejectionBoutiqueId, rejectionReasonText);
                    setRejectionBoutiqueId(null);
                  }}
                  variant="primary"
                  size="sm"
                  className="bg-rose-500 hover:bg-rose-600 text-white font-bold text-xs border-none"
                >
                  Decline Registration
                </Button>
              </div>
            </Card>
          </div>
        )}
      </div>
    );
  }

  // 4. ADMIN CATEGORIES
  if (activePage === 'admin_categories') {
    return (
      <div className="space-y-6 select-none text-left max-w-2xl mx-auto">
        <div>
          <h2 className="font-serif text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">Market Taxonomies</h2>
          <p className="text-xs text-zinc-400 font-semibold">Configure global catalog categories for boutique products</p>
        </div>

        {/* Add Category Form */}
        <Card className="p-4 bg-zinc-50 dark:bg-zinc-900/30">
          <form onSubmit={handleAddCategory} className="flex gap-3 items-end">
            <div className="flex-1 text-left">
              <label className="block text-3xs font-extrabold text-zinc-400 mb-1 ml-1 uppercase tracking-wider">New Category Name</label>
              <input
                type="text"
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                placeholder="e.g. Fine Jewelry, Activewear"
                className="w-full px-4 py-2.5 bg-white dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-800 text-zinc-950 dark:text-white rounded-xl text-xs outline-none focus:border-zinc-900"
                required
              />
            </div>
            <Button type="submit" size="sm" className="h-10 shrink-0">
              Add Taxonomy
            </Button>
          </form>
        </Card>

        {/* Taxonomies list */}
        <div className="space-y-2">
          {categoryList.map((cat) => (
            <Card key={cat.id} className="p-4 flex justify-between items-center">
              <div className="text-left font-bold text-xs text-zinc-900 dark:text-white leading-normal flex items-center gap-2">
                <Tag className="w-3.5 h-3.5 text-zinc-450" />
                <span>{cat.name}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-3xs font-semibold text-zinc-400">{cat.slug}</span>
                <Badge variant={cat.isActive ? 'success' : 'neutral'}>{cat.isActive ? 'Active' : 'Muted'}</Badge>
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  // 5. ADMIN REPORTS QUEUE
  if (activePage === 'admin_reports') {
    const pendingReports = reportsDb.filter((r) => r.status === 'pending');
    const resolvedReports = reportsDb.filter((r) => r.status === 'resolved');

    return (
      <div className="space-y-6 select-none text-left max-w-4xl mx-auto">
        <div>
          <h2 className="font-serif text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">Platform Disputes</h2>
          <p className="text-xs text-zinc-400 font-semibold">Resolve product copyright flags, boutique spam report tickets, or shopper safety reviews.</p>
        </div>

        {reportsDb.length > 0 ? (
          <div className="space-y-4">
            {reportsDb.map((rep) => {
              const isPending = rep.status === 'pending';
              return (
                <Card key={rep.id} className="p-5 flex flex-col md:flex-row justify-between gap-4 border-l-4 border-l-rose-500">
                  <div className="text-left space-y-1 max-w-xl">
                    <div className="flex items-center gap-2">
                      <span className="text-4xs font-mono font-bold text-zinc-400">DISPUTE: {rep.id}</span>
                      <Badge variant={isPending ? 'danger' : 'success'}>{rep.status}</Badge>
                    </div>
                    <h4 className="text-xs font-bold text-zinc-900 dark:text-white">Reason: {rep.reason}</h4>
                    <p className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 leading-relaxed">
                      {rep.details}
                    </p>
                    <span className="text-[9px] font-mono text-zinc-400 block pt-1">Reporter: {rep.reporterId} | Target: {rep.reportedId}</span>
                  </div>

                  {isPending && (
                    <Button variant="outline" size="sm" onClick={() => handleResolveReport(rep.id)} className="h-fit py-1.5 px-4 font-black text-emerald-500 hover:bg-emerald-50 shrink-0">
                      Mark Resolved
                    </Button>
                  )}
                </Card>
              );
            })}
          </div>
        ) : (
          <EmptyState title="Dispute registry clean" description="No safety logs, spam tickets, or brand trademark complaints." />
        )}
      </div>
    );
  }

  // 6. ADMIN LOCATION AUDIT DASHBOARD (Phase 6)
  if (activePage === 'admin_locations') {
    const auditBoutiques = boutiques.filter((b) => {
      const hasGps = b.gpsCoordinates && b.gpsCoordinates.lat !== 48.8675 && b.gpsCoordinates.lng !== 2.3294; // non default Paris
      const matchesSearch = b.name.toLowerCase().includes(adminLocSearch.toLowerCase()) ||
                            (b.address && b.address.toLowerCase().includes(adminLocSearch.toLowerCase())) ||
                            (b.city && b.city.toLowerCase().includes(adminLocSearch.toLowerCase())) ||
                            (b.country && b.country.toLowerCase().includes(adminLocSearch.toLowerCase()));
      
      if (adminLocFilter === 'mapped') return hasGps && matchesSearch;
      if (adminLocFilter === 'missing') return !hasGps && matchesSearch;
      return matchesSearch;
    });

    const mappedCount = boutiques.filter(b => b.gpsCoordinates && b.gpsCoordinates.lat !== 48.8675).length;
    const missingCount = boutiques.length - mappedCount;

    return (
      <div className="space-y-6 select-none text-left max-w-6xl mx-auto animate-fadeIn pb-12">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="font-serif text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">Boutique Location Audit</h2>
            <p className="text-xs text-zinc-400 font-semibold">Monitor, map, and edit physical showroom coordinates of all platform storefronts.</p>
          </div>
          <div className="flex gap-2 text-2xs font-bold uppercase tracking-wider">
            <span className="bg-emerald-500/10 text-emerald-500 px-3 py-1 rounded-full">✓ {mappedCount} Mapped</span>
            <span className="bg-amber-500/10 text-amber-500 px-3 py-1 rounded-full">⚠️ {missingCount} Missing Lock</span>
          </div>
        </div>

        {/* Filters and Search Bar */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2 relative">
            <input
              type="text"
              placeholder="Search boutique name, street, city or country..."
              value={adminLocSearch}
              onChange={(e) => setAdminLocSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-850 rounded-2xl text-xs outline-none focus:border-zinc-950 transition-all text-zinc-900 dark:text-white shadow-sm"
            />
            <Search className="w-4 h-4 text-zinc-400 absolute left-4 top-3.5" />
          </div>

          <div className="flex bg-zinc-100 dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 p-1 rounded-2xl">
            {[
              { id: 'all', label: 'All Storefronts' },
              { id: 'mapped', label: 'Mapped Only' },
              { id: 'missing', label: 'Missing Location' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setAdminLocFilter(tab.id as any)}
                className={`flex-1 py-1.5 rounded-xl text-3xs font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
                  adminLocFilter === tab.id
                    ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-xs'
                    : 'text-zinc-400 hover:text-zinc-600'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Global Directory Map */}
        <div className="h-[400px] w-full rounded-[32px] overflow-hidden border border-zinc-150 dark:border-zinc-800 shadow-md relative">
          <BoutiqueMap 
            mode="discovery" 
            boutiques={boutiques.filter(b => b.gpsCoordinates)} 
            onSelectBoutique={(b) => {
              setEditingBoutique(b);
              setIsEditingLocOnMap(false);
            }}
          />
        </div>

        {/* Location Table & Action Grid */}
        <Card className="overflow-hidden border border-zinc-150 dark:border-zinc-800">
          <div className="p-4 border-b border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 flex justify-between items-center">
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-zinc-400">Storefront Directories</h3>
            <span className="text-3xs font-mono font-bold text-zinc-400">{auditBoutiques.length} records shown</span>
          </div>

          <div className="overflow-x-auto scrollbar-none">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-zinc-100 dark:border-zinc-800 text-[10px] font-extrabold uppercase tracking-widest text-zinc-400 bg-zinc-50/50 dark:bg-zinc-900/30">
                  <th className="p-4">Storefront / Handle</th>
                  <th className="p-4">Street Address</th>
                  <th className="p-4">City / Country</th>
                  <th className="p-4">GPS coordinates</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60">
                {auditBoutiques.map((btq) => {
                  const hasGps = btq.gpsCoordinates && btq.gpsCoordinates.lat !== 48.8675 && btq.gpsCoordinates.lng !== 2.3294;
                  return (
                    <tr key={btq.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/30 transition-colors">
                      <td className="p-4 font-bold flex items-center gap-2.5 min-w-[200px]">
                        <Avatar src={btq.logo} name={btq.name} size="sm" />
                        <div>
                          <div className="flex items-center gap-1">
                            <span className="text-zinc-900 dark:text-white font-serif">{btq.name}</span>
                            {btq.isVerified && <Badge variant="success">✓</Badge>}
                          </div>
                          <span className="text-[10px] text-zinc-400 font-mono block mt-0.5">{btq.handle}</span>
                        </div>
                      </td>
                      <td className="p-4 font-semibold text-zinc-500 max-w-xs truncate">
                        {btq.address || '—'}
                      </td>
                      <td className="p-4 font-semibold text-zinc-500">
                        {btq.city ? `${btq.city}, ${btq.country || 'FR'}` : '—'}
                      </td>
                      <td className="p-4 font-mono text-2xs text-zinc-400">
                        {hasGps ? (
                          <span className="text-emerald-500 font-bold">
                            {btq.gpsCoordinates.lat.toFixed(4)}, {btq.gpsCoordinates.lng.toFixed(4)}
                          </span>
                        ) : (
                          <span className="text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-full font-bold">
                            ⚠️ Unmapped
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex gap-2 justify-end">
                          <Button 
                            variant="outline" 
                            size="xs" 
                            onClick={() => {
                              setEditingBoutique(btq);
                              setIsEditingLocOnMap(false);
                            }}
                            className="font-bold text-[10px] uppercase rounded-lg px-3 py-1.5"
                          >
                            Edit Location
                          </Button>
                          {hasGps && (
                            <Button 
                              variant="outline" 
                              size="xs" 
                              onClick={() => {
                                updateBoutique(btq.id, {
                                  gpsCoordinates: { lat: 48.8675, lng: 2.3294 },
                                  address: '',
                                  city: '',
                                  district: '',
                                  country: ''
                                });
                                showNotification(`Removed geocoding from ${btq.name}`, 'info');
                              }}
                              className="font-bold text-[10px] uppercase rounded-lg px-3 py-1.5 text-rose-500 hover:bg-rose-50 border-rose-150"
                            >
                              Reset
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Modal: Admin Edit Location Details */}
        {editingBoutique && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-fadeIn">
            <Card className="w-full max-w-lg p-6 bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-[32px] text-left space-y-5 shadow-2xl relative">
              <button 
                onClick={() => setEditingBoutique(null)} 
                className="absolute top-4 right-4 p-1.5 text-zinc-400 hover:text-zinc-600 dark:hover:text-white rounded-full cursor-pointer"
              >
                <XCircle className="w-5 h-5" />
              </button>

              <div className="space-y-1">
                <h3 className="font-serif text-lg font-bold text-zinc-900 dark:text-white">Edit Storefront Location details</h3>
                <p className="text-2xs font-semibold text-zinc-400">Administrative overrides for {editingBoutique.name}.</p>
              </div>

              {isEditingLocOnMap ? (
                <div className="h-[350px] w-full rounded-2xl overflow-hidden relative border border-zinc-150 dark:border-zinc-800 shadow-inner">
                  <BoutiqueMap 
                    mode="seller_edit"
                    initialCoords={{
                      lat: editingBoutique.gpsCoordinates?.lat || 48.8675,
                      lng: editingBoutique.gpsCoordinates?.lng || 2.3294
                    }}
                    initialAddress={editingBoutique.address}
                    onConfirmLocation={(coords, address, details) => {
                      updateBoutique(editingBoutique.id, {
                        address,
                        gpsCoordinates: coords,
                        city: details.city,
                        district: details.district,
                        country: details.country,
                        postalCode: details.postalCode
                      });
                      setEditingBoutique(null);
                      setIsEditingLocOnMap(false);
                      showNotification('Boutique showroom geocoding confirmed!', 'success');
                    }}
                    onBack={() => setIsEditingLocOnMap(false)}
                  />
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex gap-4 items-center bg-zinc-50 dark:bg-zinc-950 p-4 rounded-2xl border border-zinc-150 dark:border-zinc-850">
                    <Avatar src={editingBoutique.logo} name={editingBoutique.name} size="md" />
                    <div>
                      <h4 className="font-serif font-bold text-zinc-900 dark:text-white">{editingBoutique.name}</h4>
                      <p className="text-3xs font-mono text-zinc-400">{editingBoutique.handle}</p>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-4xs font-extrabold uppercase tracking-widest text-zinc-400 pl-0.5">Physical Storefront Address</label>
                    <input 
                      type="text" 
                      value={editingBoutique.address || ''} 
                      onChange={(e) => {
                        const updatedVal = e.target.value;
                        setEditingBoutique(prev => prev ? ({ ...prev, address: updatedVal }) : null);
                      }}
                      className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-850 rounded-xl text-xs outline-none focus:border-zinc-900 transition-all text-zinc-900 dark:text-white"
                      placeholder="e.g. 24 Rue du Faubourg Saint-Honoré, Paris"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-3xs">
                    <div className="space-y-0.5">
                      <label className="text-[8px] font-bold text-zinc-400 uppercase">City</label>
                      <input 
                        type="text" 
                        value={editingBoutique.city || ''} 
                        onChange={(e) => {
                          const val = e.target.value;
                          setEditingBoutique(prev => prev ? ({ ...prev, city: val }) : null);
                        }} 
                        className="w-full p-2 border border-zinc-150 dark:border-zinc-850 rounded-lg bg-zinc-50 dark:bg-zinc-950" 
                        placeholder="e.g. Paris"
                      />
                    </div>
                    <div className="space-y-0.5">
                      <label className="text-[8px] font-bold text-zinc-400 uppercase">Country</label>
                      <input 
                        type="text" 
                        value={editingBoutique.country || ''} 
                        onChange={(e) => {
                          const val = e.target.value;
                          setEditingBoutique(prev => prev ? ({ ...prev, country: val }) : null);
                        }} 
                        className="w-full p-2 border border-zinc-150 dark:border-zinc-850 rounded-lg bg-zinc-50 dark:bg-zinc-950" 
                        placeholder="e.g. France"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-3xs">
                    <div className="space-y-0.5">
                      <label className="text-[8px] font-bold text-zinc-400 uppercase">Latitude</label>
                      <input 
                        type="number" 
                        step="0.000001"
                        value={editingBoutique.gpsCoordinates?.lat || ''} 
                        onChange={(e) => {
                          const latVal = parseFloat(e.target.value) || 0;
                          setEditingBoutique(prev => prev ? ({ ...prev, gpsCoordinates: { lat: latVal, lng: prev.gpsCoordinates?.lng || 0 } }) : null);
                        }} 
                        className="w-full p-2 border border-zinc-150 dark:border-zinc-850 rounded-lg bg-zinc-50 dark:bg-zinc-950 font-mono" 
                      />
                    </div>
                    <div className="space-y-0.5">
                      <label className="text-[8px] font-bold text-zinc-400 uppercase">Longitude</label>
                      <input 
                        type="number" 
                        step="0.000001"
                        value={editingBoutique.gpsCoordinates?.lng || ''} 
                        onChange={(e) => {
                          const lngVal = parseFloat(e.target.value) || 0;
                          setEditingBoutique(prev => prev ? ({ ...prev, gpsCoordinates: { lat: prev.gpsCoordinates?.lat || 0, lng: lngVal } }) : null);
                        }} 
                        className="w-full p-2 border border-zinc-150 dark:border-zinc-850 rounded-lg bg-zinc-50 dark:bg-zinc-950 font-mono" 
                      />
                    </div>
                  </div>

                  <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 flex gap-2">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => setIsEditingLocOnMap(true)}
                      className="flex-1 text-xs py-2 px-3 font-bold flex items-center justify-center gap-1 border-dashed border-zinc-300 hover:border-zinc-900"
                    >
                      🗺️ Interactive Pin Editor
                    </Button>
                    <Button 
                      type="button" 
                      onClick={() => {
                        updateBoutique(editingBoutique.id, {
                          address: editingBoutique.address,
                          city: editingBoutique.city,
                          country: editingBoutique.country,
                          gpsCoordinates: editingBoutique.gpsCoordinates
                        });
                        setEditingBoutique(null);
                        showNotification('Storefront physical override saved successfully!', 'success');
                      }}
                      className="flex-1 text-xs py-2 px-3 font-bold bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100"
                    >
                      Save Overrides
                    </Button>
                  </div>
                </div>
              )}
            </Card>
          </div>
        )}
      </div>
    );
  }

  // 7. ADMIN SYSTEM ANALYTICS DASHBOARD
  if (activePage === 'admin_analytics') {
    // Dynamic financial aggregates
    const totalRevenue = invoices.reduce((sum, inv) => sum + inv.amount, 0);
    const subscriptionRevenue = invoices
      .filter((inv) => inv.name?.toLowerCase().includes('onboarding') || inv.name?.toLowerCase().includes('sub') || inv.amount === 10000 || inv.amount === 20000)
      .reduce((sum, inv) => sum + inv.amount, 0);
    const marketingRevenue = totalRevenue - subscriptionRevenue;

    // Geographic density metrics
    const geocodedBoutiques = boutiques.filter(
      (b) => b.gpsCoordinates && b.gpsCoordinates.lat !== 48.8675 && b.gpsCoordinates.lng !== 2.3294
    ).length;
    const geocodeRatio = boutiques.length > 0 ? Math.round((geocodedBoutiques / boutiques.length) * 100) : 0;

    // Promotions stats
    const livePromos = promotions.filter((p) => p.status === 'active').length;
    const pendingPromos = promotions.filter((p) => p.status === 'pending').length;

    // Regional district estimation counts
    const districts = [
      { name: 'Kampala Central', count: Math.ceil(boutiques.length * 0.55), color: 'bg-zinc-900 dark:bg-white' },
      { name: 'Entebbe / Wakiso', count: Math.ceil(boutiques.length * 0.2), color: 'bg-amber-500' },
      { name: 'Jinja Municipality', count: Math.ceil(boutiques.length * 0.15), color: 'bg-emerald-500' },
      { name: 'Mbarara & Gulu', count: Math.max(1, boutiques.length - Math.ceil(boutiques.length * 0.9)), color: 'bg-indigo-500' },
    ];

    return (
      <div className="space-y-6 select-none text-left max-w-6xl mx-auto animate-fadeIn pb-12">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">System Analytics</h2>
            <p className="text-xs text-zinc-400 font-semibold font-sans">Real-time telemetry, live Uganda Shilling (UGX) ledger records, and geocoding coverage mapping.</p>
          </div>
          
          <Badge variant="success">● LIVE SYSTEM METRICS</Badge>
        </div>

        {/* Financial KPI Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-5 space-y-2">
            <span className="text-4xs font-extrabold uppercase tracking-widest text-zinc-400">Total Governance Income</span>
            <div className="text-lg font-black text-zinc-900 dark:text-white font-mono flex items-baseline gap-1">
              <span>{totalRevenue.toLocaleString()}</span>
              <span className="text-3xs text-zinc-400 font-sans">UGX</span>
            </div>
            <p className="text-4xs font-bold text-zinc-400">Aggregated lifetime merchant fees</p>
          </Card>

          <Card className="p-5 space-y-2">
            <span className="text-4xs font-extrabold uppercase tracking-widest text-zinc-400">Onboarding Licenses</span>
            <div className="text-lg font-black text-emerald-500 font-mono flex items-baseline gap-1">
              <span>{subscriptionRevenue.toLocaleString()}</span>
              <span className="text-3xs text-emerald-400 font-sans">UGX</span>
            </div>
            <p className="text-4xs font-bold text-zinc-400">Merchant registration & priority queue</p>
          </Card>

          <Card className="p-5 space-y-2">
            <span className="text-4xs font-extrabold uppercase tracking-widest text-zinc-400">Marketing Boosts</span>
            <div className="text-lg font-black text-indigo-500 font-mono flex items-baseline gap-1">
              <span>{marketingRevenue.toLocaleString()}</span>
              <span className="text-3xs text-indigo-400 font-sans">UGX</span>
            </div>
            <p className="text-4xs font-bold text-zinc-400">Product boosts & brand spotlights</p>
          </Card>

          <Card className="p-5 space-y-2">
            <span className="text-4xs font-extrabold uppercase tracking-widest text-zinc-400">Geomap Integration</span>
            <div className="text-lg font-black text-zinc-900 dark:text-white font-mono">
              {geocodeRatio}%
            </div>
            <p className="text-4xs font-bold text-zinc-400">{geocodedBoutiques} of {boutiques.length} showrooms geocoded</p>
          </Card>
        </div>

        {/* Graphs & Charts split */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Custom SVG Sparkline Revenue Trend */}
          <Card className="p-6 lg:col-span-2 space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-widest text-zinc-400">Financial Velocity Trends</h3>
                <p className="text-2xs text-zinc-400 font-medium">30-day merchant transaction activity volume.</p>
              </div>
              <span className="text-[10px] font-bold font-mono px-2 py-1 bg-zinc-100 dark:bg-zinc-800 rounded-lg">Last 30 Days</span>
            </div>

            {/* Premium Native SVG Chart */}
            <div className="h-48 w-full relative pt-2">
              <svg className="w-full h-full overflow-visible" viewBox="0 0 500 150" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                {/* Horizontal grid lines */}
                <line x1="0" y1="30" x2="500" y2="30" stroke="#f4f4f5" className="dark:stroke-zinc-800/40" strokeDasharray="3,3" />
                <line x1="0" y1="75" x2="500" y2="75" stroke="#f4f4f5" className="dark:stroke-zinc-800/40" strokeDasharray="3,3" />
                <line x1="0" y1="120" x2="500" y2="120" stroke="#f4f4f5" className="dark:stroke-zinc-800/40" strokeDasharray="3,3" />

                {/* Filled area */}
                <path
                  d="M 0 150 Q 50 110 100 130 T 200 60 T 300 80 T 400 30 T 500 10 L 500 150 Z"
                  fill="url(#chartGrad)"
                />

                {/* Path stroke line */}
                <path
                  d="M 0 150 Q 50 110 100 130 T 200 60 T 300 80 T 400 30 T 500 10"
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="3"
                  strokeLinecap="round"
                />

                {/* Graph Dots */}
                <circle cx="200" cy="60" r="5" fill="#10b981" stroke="#ffffff" strokeWidth="2" className="dark:stroke-zinc-900" />
                <circle cx="400" cy="30" r="5" fill="#10b981" stroke="#ffffff" strokeWidth="2" className="dark:stroke-zinc-900" />
                <circle cx="500" cy="10" r="5" fill="#10b981" stroke="#ffffff" strokeWidth="2" className="dark:stroke-zinc-900" />
              </svg>
            </div>

            <div className="flex justify-between text-[9px] font-mono font-bold text-zinc-400 px-1">
              <span>June 12</span>
              <span>June 22</span>
              <span>July 02</span>
              <span>July 12 (Today)</span>
            </div>
          </Card>

          {/* Regional representation distribution */}
          <Card className="p-6 space-y-4">
            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-widest text-zinc-400">Regional Distribution</h3>
              <p className="text-2xs text-zinc-400 font-medium">Boutique geographic concentrations across Uganda.</p>
            </div>

            <div className="space-y-4 pt-2">
              {districts.map((d, idx) => {
                const percentage = boutiques.length > 0 ? Math.round((d.count / boutiques.length) * 100) : 0;
                return (
                  <div key={idx} className="space-y-1.5 text-left">
                    <div className="flex justify-between text-xs font-bold">
                      <span className="text-zinc-700 dark:text-zinc-350">{d.name}</span>
                      <span className="font-mono text-zinc-500">{d.count} boutiques ({percentage}%)</span>
                    </div>
                    <div className="h-2 w-full bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${d.color}`} style={{ width: `${percentage}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>

        {/* Live Ledger Activity */}
        <Card className="overflow-hidden border border-zinc-150 dark:border-zinc-800">
          <div className="p-4 border-b border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 flex justify-between items-center">
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-zinc-400">Uganda Mobile Money Ledger</h3>
            <span className="text-3xs font-mono font-bold text-zinc-400">{invoices.length} transactions processed</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-zinc-100 dark:border-zinc-800 text-[10px] font-extrabold uppercase tracking-widest text-zinc-400 bg-zinc-50/50 dark:bg-zinc-900/30">
                  <th className="p-4">Transaction ID</th>
                  <th className="p-4">Boutique / Merchant</th>
                  <th className="p-4">Campaign/License</th>
                  <th className="p-4">Network Provider</th>
                  <th className="p-4">Paid On</th>
                  <th className="p-4 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60">
                {invoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/30 transition-colors">
                    <td className="p-4 font-mono font-bold text-zinc-900 dark:text-white">
                      {inv.transactionId}
                    </td>
                    <td className="p-4 font-bold text-zinc-600 dark:text-zinc-300">
                      {inv.name}
                    </td>
                    <td className="p-4 font-semibold text-zinc-500">
                      {inv.description || 'Merchant Onboarding subscription'}
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded-full text-4xs font-extrabold uppercase tracking-wider ${
                        inv.paymentMethod?.toLowerCase().includes('mtn') 
                          ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-400'
                          : 'bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-400'
                      }`}>
                        {inv.paymentMethod}
                      </span>
                    </td>
                    <td className="p-4 font-medium text-zinc-400 font-mono text-2xs">
                      {new Date(inv.createdAt).toLocaleDateString('en-UG', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </td>
                    <td className="p-4 text-right font-mono font-black text-zinc-900 dark:text-white">
                      {inv.amount.toLocaleString()} UGX
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    );
  }

  return null;
};
