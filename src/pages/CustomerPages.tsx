/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { Button, Card, SearchBar, Avatar, Badge, EmptyState, Input, ThemeToggle, ErrorState } from '../components/UI';
import BoutiqueMap, { calculateDistance, PARIS_COORDS } from '../components/BoutiqueMap';
import { Locate, Navigation, Compass } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Heart,
  Bookmark,
  Share2,
  ChevronRight,
  Send,
  Trash2,
  CheckCheck,
  MapPin,
  Star,
  Users,
  Instagram,
  Globe,
  Bell,
  Sparkles,
  Sliders,
  ShieldCheck,
  HelpCircle,
  Smartphone,
  Eye,
  Camera,
  X,
  ArrowLeft,
  MessageSquare,
  Search,
  Pin,
  Archive,
  MoreVertical,
  Phone,
  Video,
  AlertTriangle,
  Smile,
  Reply,
  Copy,
  Mail,
  User as UserIcon,
  LayoutGrid,
  List,
  SlidersHorizontal,
  ArrowUpDown,
  Plus,
  Check,
  ExternalLink,
  Clock,
  Filter
} from 'lucide-react';
import { Product, Boutique, Story } from '../types/models';

const SkeletonLoader = ({ className }: { className?: string }) => (
  <div className={`animate-pulse bg-zinc-200 dark:bg-zinc-850 rounded-2xl ${className || ''}`} />
);

interface CustomerPagesProps {
  activePage: string;
  setActivePage: (page: string) => void;
  selectedProductId: string | null;
  setSelectedProductId: (id: string | null) => void;
  selectedBoutiqueId: string | null;
  setSelectedBoutiqueId: (id: string | null) => void;
}

export const CustomerPages: React.FC<CustomerPagesProps> = ({
  activePage,
  setActivePage,
  selectedProductId,
  setSelectedProductId,
  selectedBoutiqueId,
  setSelectedBoutiqueId,
}) => {
  const {
    products,
    categories,
    stories,
    collections,
    boutiques,
    chats,
    messages,
    wishlistedProductIds,
    savedProductIds,
    followedBoutiqueIds,
    savedCollectionIds,
    settings,
    notifications,
    reports,
    blockedUserIds,
    typingChats,
    toggleWishlist,
    toggleSaveProduct,
    toggleFollowBoutique,
    toggleSaveCollection,
    sendChatMessage,
    updateSettings,
    markNotificationAsRead,
    clearAllNotifications,
    addReport,
    resolveReport,
    toggleBlockUser,
    isUserBlocked,
    deleteMessage,
    addMessageReaction,
    togglePinChat,
    toggleArchiveChat,
    deleteChatLocally,
    createChat,
    viewStory,
  } = useApp();

  const { user, role, switchRole, logout } = useAuth();
  const { showNotification } = useNotification();

  // Local interaction states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('cat_all');
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [chatInput, setChatInput] = useState('');
  const [profileTab, setProfileTab] = useState<'wishlist' | 'saved' | 'collections' | 'following' | 'edit'>('wishlist');
  const [settingsTab, setSettingsTab] = useState<'general' | 'notifications' | 'privacy'>('general');
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // Chat Phase 7 State
  const [draftProductCard, setDraftProductCard] = useState<{
    id: string;
    name: string;
    price: number;
    image: string;
    boutiqueName: string;
  } | null>(null);
  const [draftImages, setDraftImages] = useState<string[]>([]);
  const [replyToId, setReplyToId] = useState<string | null>(null);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [reportTargetId, setReportTargetId] = useState('');
  const [reportTargetType, setReportTargetType] = useState<'message' | 'conversation' | 'user' | 'product'>('message');
  const [reportReason, setReportReason] = useState('Spam');
  const [reportDetails, setReportDetails] = useState('');
  const [isBlockedListOpen, setIsBlockedListOpen] = useState(false);
  const [chatSearchQuery, setChatSearchQuery] = useState('');
  const [chatFilter, setChatFilter] = useState<'all' | 'unread' | 'archived'>('all');

  // Active Story modal & sequence
  const [storyQueue, setStoryQueue] = useState<Story[]>([]);
  const [activeStoryIndex, setActiveStoryIndex] = useState<number | null>(null);
  const [isStoryPaused, setIsStoryPaused] = useState(false);
  const [storyProgress, setStoryProgress] = useState(0);
  const currentStory = activeStoryIndex !== null ? storyQueue[activeStoryIndex] : null;
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

  // Collection details state
  const [selectedCollectionId, setSelectedCollectionId] = useState<string | null>(null);
  const [collectionBackPage, setCollectionBackPage] = useState<string>('search');

  // Profile Edit fields
  const [editName, setEditName] = useState(user?.name || '');
  const [editEmail, setEditEmail] = useState(user?.email || '');
  const [editPhone, setEditPhone] = useState(user?.phone || '');

  // Boutique Tab State
  const [boutiqueTab, setBoutiqueTab] = useState<'products' | 'about' | 'collections' | 'stories' | 'reviews'>('products');

  // Reviews list state (Ratings & Comments Architecture)
  const [reviewsList, setReviewsList] = useState<{
    id: string;
    boutiqueId: string;
    author: string;
    rating: number;
    text: string;
    date: string;
  }[]>([
    {
      id: 'rev_1',
      boutiqueId: 'btq_1',
      author: 'Sophia Laurent',
      rating: 5,
      text: 'Exquisite attention to detail. The cashmere trench is a dream—the stitch density and hand-finished shoulder pads reflect ultimate luxury.',
      date: '2026-06-28'
    },
    {
      id: 'rev_2',
      boutiqueId: 'btq_1',
      author: 'Marc-Antoine',
      rating: 4,
      text: 'Stunning minimalist designs. Perfect for contemporary silhouettes. The shipping was incredibly prompt too.',
      date: '2026-07-02'
    },
    {
      id: 'rev_3',
      boutiqueId: 'btq_2',
      author: 'Emma Watson',
      rating: 5,
      text: 'The artisan leather boots are incredibly comfortable and well-crafted. Worth every cent.',
      date: '2026-06-15'
    }
  ]);

  const [newReviewAuthor, setNewReviewAuthor] = useState('');
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [newReviewText, setNewReviewText] = useState('');

  // Handle automatic progress on active story sequence
  const handleNextStory = () => {
    setStoryProgress(0);
    setActiveStoryIndex((prev) => {
      if (prev === null) return null;
      if (prev + 1 >= storyQueue.length) {
        // End of stories
        return null;
      }
      // Track view on next story
      const nextStory = storyQueue[prev + 1];
      if (nextStory) {
        viewStory(nextStory.id);
      }
      return prev + 1;
    });
  };

  const handlePrevStory = () => {
    setStoryProgress(0);
    setActiveStoryIndex((prev) => {
      if (prev === null) return null;
      if (prev - 1 < 0) {
        // First story, stay here
        return 0;
      }
      // Track view on prev story
      const prevStory = storyQueue[prev - 1];
      if (prevStory) {
        viewStory(prevStory.id);
      }
      return prev - 1;
    });
  };

  const startStoryViewer = (storiesToView: Story[], startIndex: number = 0) => {
    if (storiesToView.length === 0) return;
    setStoryQueue(storiesToView);
    setActiveStoryIndex(startIndex);
    setStoryProgress(0);
    setIsStoryPaused(false);
    // Track view on first story
    viewStory(storiesToView[startIndex].id);
  };

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (currentStory && !isStoryPaused) {
      interval = setInterval(() => {
        setStoryProgress((prev) => {
          if (prev >= 100) {
            handleNextStory();
            return 0;
          }
          return prev + 1.25; // completed in ~4 seconds
        });
      }, 50);
    }
    return () => clearInterval(interval);
  }, [currentStory, isStoryPaused, storyQueue, activeStoryIndex]);

  // Handle mock incoming boutique reply
  useEffect(() => {
    if (activeChatId) {
      const chatMessages = messages[activeChatId] || [];
      if (chatMessages.length > 0) {
        const lastMsg = chatMessages[chatMessages.length - 1];
        if (lastMsg.senderId === 'usr_self') {
          // Boutique replies after 1.5 seconds
          const timer = setTimeout(() => {
            const boutiqueName = chats.find((c) => c.id === activeChatId)?.chatName || 'Boutique';
            sendChatMessage(
              activeChatId,
              'usr_seller_1',
              `Hello! This is the automated assistant for ${boutiqueName}. We received your query about design specs and our team will get back to you shortly!`
            );
            showNotification(`New message from ${boutiqueName}`, 'info');
          }, 1500);
          return () => clearTimeout(timer);
        }
      }
    }
  }, [messages, activeChatId, chats, sendChatMessage, showNotification]);

  // Phase 6 background geolocation loader
  useEffect(() => {
    if (navigator.geolocation) {
      setIsGpsLoading(true);
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocationCoords({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
          setIsGpsLoading(false);
        },
        () => {
          setIsGpsLoading(false);
        },
        { timeout: 8000 }
      );
    }
  }, []);

  // --- Phase 4 states ---
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem('stor_recent_searches');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });
  const [preferredLayout, setPreferredLayout] = useState<'shopping' | 'social'>(() => {
    try {
      const stored = localStorage.getItem('stor_preferred_feed_layout');
      return (stored as 'shopping' | 'social') || 'shopping';
    } catch {
      return 'shopping';
    }
  });
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem('stor_recently_viewed_ids');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(null);
  const [filterPriceMin, setFilterPriceMin] = useState<number>(0);
  const [filterPriceMax, setFilterPriceMax] = useState<number>(1200);
  const [filterSizes, setFilterSizes] = useState<string[]>([]);
  const [filterColors, setFilterColors] = useState<string[]>([]);
  const [filterBrands, setFilterBrands] = useState<string[]>([]);
  const [filterGenders, setFilterGenders] = useState<string[]>([]);
  const [filterConditions, setFilterConditions] = useState<string[]>([]);
  const [filterAvailability, setFilterAvailability] = useState<'all' | 'in_stock'>('all');
  const [sortBy, setSortBy] = useState<string>('newest');
  const [isFilterOpen, setIsFilterOpen] = useState<boolean>(false);

  // Location discovery & filtering states (Phase 6)
  const [filterDistance, setFilterDistance] = useState<number>(10000); // in km (default 10,000 km means any)
  const [filterCity, setFilterCity] = useState<string>('all');
  const [filterDistrict, setFilterDistrict] = useState<string>('all');
  const [filterNearbyOnly, setFilterNearbyOnly] = useState<boolean>(false);
  const [userLocationCoords, setUserLocationCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [isGpsLoading, setIsGpsLoading] = useState<boolean>(false);

  // Boutique Discovery states
  const [boutiqueViewMode, setBoutiqueViewMode] = useState<'grid' | 'list' | 'map'>('grid');
  const [boutiqueDiscoverTab, setBoutiqueDiscoverTab] = useState<'all' | 'featured' | 'new' | 'popular'>('all');

  // Infinite scroll simulation states
  const [visibleProductCount, setVisibleProductCount] = useState<number>(6);
  const [isFeedLoadingMore, setIsFeedLoadingMore] = useState<boolean>(false);

  // Sharing states
  const [sharingProduct, setSharingProduct] = useState<Product | null>(null);

  // Simulated likes & comments for social feed layout
  const [socialLikes, setSocialLikes] = useState<{ [productId: string]: boolean }>({});
  const [socialComments, setSocialComments] = useState<{ [productId: string]: { id: string; author: string; text: string; date: string }[] }>({
    prd_1: [
      { id: 'sc_1', author: 'Emma Watson', text: 'This cashmere trench is pure perfection!', date: '1h ago' },
      { id: 'sc_2', author: 'Sophia Laurent', text: 'I love how the raw shoulder seams look.', date: '30m ago' }
    ],
    prd_3: [
      { id: 'sc_3', author: 'Sophia Laurent', text: 'Stunning fabric texture.', date: '3h ago' }
    ]
  });
  const [activeCommentProduct, setActiveCommentProduct] = useState<Product | null>(null);
  const [commentInputText, setCommentInputText] = useState<string>('');

  const viewProductDetails = (id: string) => {
    setSelectedProductId(id);
    setActiveImageIndex(0);
    setSelectedSize('');
    setSelectedColor('');
    
    // Track recently viewed
    setRecentlyViewedIds((prev) => {
      const filtered = prev.filter((pid) => pid !== id);
      const updated = [id, ...filtered].slice(0, 10);
      try {
        localStorage.setItem('stor_recently_viewed_ids', JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });

    setActivePage('product_detail');
  };

  // Reusable filtering and sorting engine
  const getFilteredProductsList = (productList: Product[]) => {
    let result = productList.filter((p) => {
      // Basic visibility checks
      const isPublic = p.visibility !== 'hidden' && p.status !== 'draft' && p.status !== 'archived';
      if (!isPublic) return false;

      // Price Filter
      if (p.price < filterPriceMin || p.price > filterPriceMax) return false;

      // Size Filter
      if (filterSizes.length > 0) {
        const hasSize = p.sizes.some((size) => filterSizes.includes(size));
        if (!hasSize) return false;
      }

      // Color Filter
      if (filterColors.length > 0) {
        const hasColor = p.colors.some((col) => 
          filterColors.some((fc) => col.toLowerCase().includes(fc.toLowerCase()))
        );
        if (!hasColor) return false;
      }

      // Brand Filter
      if (filterBrands.length > 0 && p.brand) {
        if (!filterBrands.includes(p.brand)) return false;
      }

      // Gender Filter
      if (filterGenders.length > 0) {
        if (!filterGenders.includes(p.gender)) return false;
      }

      // Condition Filter
      if (filterConditions.length > 0) {
        if (!filterConditions.includes(p.condition)) return false;
      }

      // Availability Filter
      if (filterAvailability === 'in_stock') {
        if (p.stock <= 0) return false;
      }

      return true;
    });

    // Sorting
    result = [...result].sort((a, b) => {
      if (sortBy === 'newest') {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      if (sortBy === 'oldest') {
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      }
      if (sortBy === 'price_asc') {
        return a.price - b.price;
      }
      if (sortBy === 'price_desc') {
        return b.price - a.price;
      }
      if (sortBy === 'rating') {
        return b.averageRating - a.averageRating;
      }
      if (sortBy === 'popular') {
        return b.ratingsCount - a.ratingsCount;
      }
      return 0;
    });

    return result;
  };

  const viewBoutiqueProfile = (id: string) => {
    setSelectedBoutiqueId(id);
    setActivePage('boutique_profile');
  };

  const loadMoreProducts = () => {
    setIsFeedLoadingMore(true);
    setTimeout(() => {
      setVisibleProductCount((prev) => prev + 6);
      setIsFeedLoadingMore(false);
    }, 800);
  };

  const renderFilterPanel = () => {
    if (!isFilterOpen) return null;
    
    const sizesList = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '36', '37', '38', '39', '40', '41', '42'];
    const colorsList = [
      { name: 'Black', hex: '#000000' },
      { name: 'White', hex: '#ffffff', border: true },
      { name: 'Beige', hex: '#f5f5dc' },
      { name: 'Gray', hex: '#808080' },
      { name: 'Brown', hex: '#8b4513' },
      { name: 'Blue', hex: '#0000ff' },
      { name: 'Pink', hex: '#ffc0cb' }
    ];
    const brandsList = Array.from(new Set(products.map(p => p.brand).filter(Boolean))) as string[];
    const gendersList = ['Men', 'Women', 'Unisex'];
    const conditionsList = ['New', 'Used'];

    return (
      <AnimatePresence>
        <div className="fixed inset-0 bg-black/55 backdrop-blur-xs z-50 flex justify-end">
          <div className="absolute inset-0" onClick={() => setIsFilterOpen(false)} />
          
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="relative w-full max-w-md h-full bg-white dark:bg-zinc-950 shadow-2xl flex flex-col justify-between z-10 text-left"
          >
            <div className="p-5 border-b border-zinc-100 dark:border-zinc-900 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-5 h-5 text-zinc-900 dark:text-white" />
                <h3 className="font-serif text-lg font-bold text-zinc-900 dark:text-white">Filters & Sorting</h3>
              </div>
              <button
                onClick={() => setIsFilterOpen(false)}
                className="p-1.5 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6 flex-1 scrollbar-thin">
              <div className="space-y-2.5 text-left">
                <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-zinc-400">Sort Catalog</h4>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'newest', label: 'Newest Arrivals' },
                    { id: 'oldest', label: 'Oldest' },
                    { id: 'price_asc', label: 'Price: Low-High' },
                    { id: 'price_desc', label: 'Price: High-Low' },
                    { id: 'rating', label: 'Top Rated' },
                    { id: 'popular', label: 'Most Popular' }
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => setSortBy(opt.id)}
                      className={`px-3.5 py-2 rounded-xl text-3xs font-bold uppercase tracking-wider border transition-all text-left ${
                        sortBy === opt.id
                          ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-white dark:text-zinc-900 dark:border-white'
                          : 'border-zinc-200 text-zinc-500 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-900'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3.5 text-left">
                <div className="flex justify-between items-center">
                  <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-zinc-400">Price Range</h4>
                  <span className="text-3xs font-black text-zinc-900 dark:text-white bg-zinc-100 dark:bg-zinc-900 px-2.5 py-1 rounded-md">
                    ${filterPriceMin} - ${filterPriceMax}
                  </span>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-4">
                    <div className="flex-1 space-y-1">
                      <span className="text-[9px] font-bold text-zinc-400 uppercase">Min Price</span>
                      <input
                        type="range"
                        min="0"
                        max="600"
                        step="10"
                        value={filterPriceMin}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          if (val <= filterPriceMax) setFilterPriceMin(val);
                        }}
                        className="w-full h-1 bg-zinc-200 dark:bg-zinc-850 rounded-lg appearance-none cursor-pointer accent-zinc-900 dark:accent-white"
                      />
                    </div>
                    <div className="flex-1 space-y-1">
                      <span className="text-[9px] font-bold text-zinc-400 uppercase">Max Price</span>
                      <input
                        type="range"
                        min="400"
                        max="1200"
                        step="10"
                        value={filterPriceMax}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          if (val >= filterPriceMin) setFilterPriceMax(val);
                        }}
                        className="w-full h-1 bg-zinc-200 dark:bg-zinc-850 rounded-lg appearance-none cursor-pointer accent-zinc-900 dark:accent-white"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-2.5 text-left">
                <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-zinc-400">Gender Segment</h4>
                <div className="flex flex-wrap gap-2">
                  {gendersList.map((g) => {
                    const isSelected = filterGenders.includes(g);
                    return (
                      <button
                        key={g}
                        onClick={() => {
                          setFilterGenders(prev =>
                            isSelected ? prev.filter(x => x !== g) : [...prev, g]
                          );
                        }}
                        className={`px-3.5 py-1.5 rounded-full text-3xs font-black uppercase tracking-wider border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-zinc-900 border-zinc-900 text-white dark:bg-white dark:border-white dark:text-zinc-900'
                            : 'border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:bg-zinc-50 dark:hover:bg-zinc-900'
                        }`}
                      >
                        {g}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2.5 text-left">
                <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-zinc-400">Available Sizes</h4>
                <div className="flex flex-wrap gap-2">
                  {sizesList.map((sz) => {
                    const isSelected = filterSizes.includes(sz);
                    return (
                      <button
                        key={sz}
                        onClick={() => {
                          setFilterSizes(prev =>
                            isSelected ? prev.filter(x => x !== sz) : [...prev, sz]
                          );
                        }}
                        className={`h-9 w-10 flex items-center justify-center rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-zinc-900 border-zinc-900 text-white dark:bg-white dark:border-white dark:text-zinc-900 shadow-xs'
                            : 'border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:bg-zinc-50 dark:hover:bg-zinc-900'
                        }`}
                      >
                        {sz}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2.5 text-left">
                <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-zinc-400">Color Palette</h4>
                <div className="flex flex-wrap gap-2.5">
                  {colorsList.map((col) => {
                    const isSelected = filterColors.some(fc => fc.toLowerCase() === col.name.toLowerCase());
                    return (
                      <button
                        key={col.name}
                        onClick={() => {
                          setFilterColors(prev =>
                            isSelected
                              ? prev.filter(x => x.toLowerCase() !== col.name.toLowerCase())
                              : [...prev, col.name]
                          );
                        }}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-3xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-white dark:text-zinc-900 dark:border-white'
                            : 'bg-white border-zinc-200 text-zinc-600 hover:bg-zinc-50 dark:bg-zinc-900 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-850'
                        }`}
                      >
                        <span
                          className={`h-2.5 w-2.5 rounded-full ${col.border ? 'border border-zinc-350' : ''}`}
                          style={{ backgroundColor: col.hex }}
                        />
                        <span>{col.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {brandsList.length > 0 && (
                <div className="space-y-2.5 text-left">
                  <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-zinc-400">Design House</h4>
                  <div className="flex flex-wrap gap-2">
                    {brandsList.map((br) => {
                      const isSelected = filterBrands.includes(br);
                      return (
                        <button
                          key={br}
                          onClick={() => {
                            setFilterBrands(prev =>
                              isSelected ? prev.filter(x => x !== br) : [...prev, br]
                            );
                          }}
                          className={`px-3.5 py-1.5 rounded-xl text-3xs font-bold uppercase tracking-wider border transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-zinc-900 border-zinc-900 text-white dark:bg-white dark:border-white dark:text-zinc-900'
                              : 'border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:bg-zinc-50 dark:hover:bg-zinc-900'
                          }`}
                        >
                          {br}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="space-y-2.5 text-left">
                <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-zinc-400">Condition</h4>
                <div className="flex flex-wrap gap-2">
                  {conditionsList.map((cond) => {
                    const isSelected = filterConditions.includes(cond);
                    return (
                      <button
                        key={cond}
                        onClick={() => {
                          setFilterConditions(prev =>
                            isSelected ? prev.filter(x => x !== cond) : [...prev, cond]
                          );
                        }}
                        className={`px-3.5 py-1.5 rounded-full text-3xs font-black uppercase tracking-wider border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-zinc-900 border-zinc-900 text-white dark:bg-white dark:border-white dark:text-zinc-900'
                            : 'border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:bg-zinc-50 dark:hover:bg-zinc-900'
                        }`}
                      >
                        {cond}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2.5 text-left">
                <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-zinc-400">Atelier Location (City)</h4>
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'all', label: 'All Cities' },
                    { id: 'paris', label: 'Paris 🇫🇷' },
                    { id: 'madrid', label: 'Madrid 🇪🇸' },
                    { id: 'new york', label: 'New York 🇺🇸' }
                  ].map((city) => (
                    <button
                      key={city.id}
                      onClick={() => {
                        setFilterCity(city.id);
                        if (city.id === 'all') setFilterDistrict('all');
                      }}
                      className={`px-3.5 py-1.5 rounded-full text-3xs font-black uppercase tracking-wider border transition-all cursor-pointer ${
                        filterCity === city.id
                          ? 'bg-zinc-900 border-zinc-900 text-white dark:bg-white dark:border-white dark:text-zinc-900'
                          : 'border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:bg-zinc-50 dark:hover:bg-zinc-900'
                      }`}
                    >
                      {city.label}
                    </button>
                  ))}
                </div>
              </div>

              {filterCity !== 'all' && (
                <div className="space-y-2.5 text-left animate-fadeIn">
                  <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-zinc-400">Local District</h4>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => setFilterDistrict('all')}
                      className={`px-3 py-1.5 rounded-xl text-3xs font-bold uppercase border transition-all cursor-pointer ${
                        filterDistrict === 'all'
                          ? 'bg-zinc-900 border-zinc-900 text-white dark:bg-white dark:border-white dark:text-zinc-900'
                          : 'border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:bg-zinc-50 dark:hover:bg-zinc-900'
                      }`}
                    >
                      All Districts
                    </button>
                    {filterCity === 'paris' && [
                      '1er Arrondissement',
                      '3ème Arrondissement',
                      '8ème Arrondissement'
                    ].map((dist) => (
                      <button
                        key={dist}
                        onClick={() => setFilterDistrict(dist)}
                        className={`px-3 py-1.5 rounded-xl text-3xs font-bold uppercase border transition-all cursor-pointer ${
                          filterDistrict === dist
                            ? 'bg-zinc-900 border-zinc-900 text-white dark:bg-white dark:border-white dark:text-zinc-900'
                            : 'border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:bg-zinc-50 dark:hover:bg-zinc-900'
                        }`}
                      >
                        {dist}
                      </button>
                    ))}
                    {filterCity === 'madrid' && [
                      'Salamanca'
                    ].map((dist) => (
                      <button
                        key={dist}
                        onClick={() => setFilterDistrict(dist)}
                        className={`px-3 py-1.5 rounded-xl text-3xs font-bold uppercase border transition-all cursor-pointer ${
                          filterDistrict === dist
                            ? 'bg-zinc-900 border-zinc-900 text-white dark:bg-white dark:border-white dark:text-zinc-900'
                            : 'border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:bg-zinc-50 dark:hover:bg-zinc-900'
                        }`}
                      >
                        {dist}
                      </button>
                    ))}
                    {filterCity === 'new york' && [
                      'SoHo'
                    ].map((dist) => (
                      <button
                        key={dist}
                        onClick={() => setFilterDistrict(dist)}
                        className={`px-3 py-1.5 rounded-xl text-3xs font-bold uppercase border transition-all cursor-pointer ${
                          filterDistrict === dist
                            ? 'bg-zinc-900 border-zinc-900 text-white dark:bg-white dark:border-white dark:text-zinc-900'
                            : 'border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:bg-zinc-50 dark:hover:bg-zinc-900'
                        }`}
                      >
                        {dist}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2.5 text-left">
                <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-zinc-400">Proximity Range</h4>
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 10000, label: 'Unlimited' },
                    { id: 10, label: 'Within 10 km' },
                    { id: 50, label: 'Within 50 km' },
                    { id: 100, label: 'Within 100 km' },
                    { id: 500, label: 'Within 500 km' }
                  ].map((dist) => (
                    <button
                      key={dist.id}
                      onClick={() => setFilterDistance(dist.id)}
                      className={`px-3 py-1.5 rounded-xl text-3xs font-bold uppercase border transition-all cursor-pointer ${
                        filterDistance === dist.id
                          ? 'bg-zinc-900 border-zinc-900 text-white dark:bg-white dark:border-white dark:text-zinc-900'
                          : 'border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:bg-zinc-50 dark:hover:bg-zinc-900'
                      }`}
                    >
                      {dist.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5 text-left">
                <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-zinc-400">Proximity Radar</h4>
                <div className="flex items-center justify-between bg-zinc-50 dark:bg-zinc-900 p-4 rounded-2xl border border-zinc-100 dark:border-zinc-850">
                  <div className="text-left">
                    <p className="text-xs font-bold text-zinc-900 dark:text-white">Nearby Ateliers Only</p>
                    <p className="text-[10px] font-semibold text-zinc-400">Limit results to brands within 100km of your GPS lock.</p>
                  </div>
                  <button
                    onClick={() => setFilterNearbyOnly(prev => !prev)}
                    className={`w-11 h-6 rounded-full p-1 transition-colors duration-200 focus:outline-none cursor-pointer ${
                      filterNearbyOnly ? 'bg-zinc-950 dark:bg-white' : 'bg-zinc-250 dark:bg-zinc-800'
                    }`}
                  >
                    <div
                      className={`bg-white dark:bg-zinc-950 w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                        filterNearbyOnly ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>

              <div className="space-y-2.5 text-left">
                <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-zinc-400">In Stock Preference</h4>
                <div className="flex items-center justify-between bg-zinc-50 dark:bg-zinc-900 p-4 rounded-2xl border border-zinc-100 dark:border-zinc-850">
                  <div className="text-left">
                    <p className="text-xs font-bold text-zinc-900 dark:text-white">In-Stock Designs Only</p>
                    <p className="text-[10px] font-semibold text-zinc-400">Hide boutique listings currently on backorder.</p>
                  </div>
                  <button
                    onClick={() => setFilterAvailability(prev => prev === 'all' ? 'in_stock' : 'all')}
                    className={`w-11 h-6 rounded-full p-1 transition-colors duration-200 focus:outline-none cursor-pointer ${
                      filterAvailability === 'in_stock' ? 'bg-zinc-950 dark:bg-white' : 'bg-zinc-250 dark:bg-zinc-800'
                    }`}
                  >
                    <div
                      className={`bg-white dark:bg-zinc-950 w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                        filterAvailability === 'in_stock' ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>

            <div className="p-5 border-t border-zinc-100 dark:border-zinc-900 flex gap-3 bg-white dark:bg-zinc-950">
              <Button
                variant="outline"
                size="md"
                fullWidth
                onClick={() => {
                  setFilterPriceMin(0);
                  setFilterPriceMax(1200);
                  setFilterSizes([]);
                  setFilterColors([]);
                  setFilterBrands([]);
                  setFilterGenders([]);
                  setFilterConditions([]);
                  setFilterAvailability('all');
                  setSortBy('newest');
                  setFilterDistance(10000);
                  setFilterCity('all');
                  setFilterDistrict('all');
                  setFilterNearbyOnly(false);
                  showNotification('All filters have been reset', 'info');
                }}
                className="text-xs font-bold uppercase tracking-widest py-3.5"
              >
                Reset All
              </Button>
              <Button
                variant="primary"
                size="md"
                fullWidth
                onClick={() => {
                  setIsFilterOpen(false);
                  showNotification('Applied premium filters', 'success');
                }}
                className="text-xs font-bold uppercase tracking-widest py-3.5"
              >
                Apply Filters
              </Button>
            </div>
          </motion.div>
        </div>
      </AnimatePresence>
    );
  };

  const renderSharingModal = () => {
    if (!sharingProduct) return null;

    const copyToClipboard = () => {
      const url = `https://storia.app/designs/${sharingProduct.id}`;
      navigator.clipboard.writeText(url).then(() => {
        showNotification('Product link copied to clipboard!', 'success');
      }).catch(() => {
        showNotification('Link copied: ' + url, 'success');
      });
    };

    return (
      <AnimatePresence>
        <div className="fixed inset-0 bg-black/55 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0" onClick={() => setSharingProduct(null)} />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="relative w-full max-w-sm bg-white dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-850 rounded-[32px] p-6 shadow-2xl z-10 text-left space-y-6"
          >
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[9px] font-extrabold uppercase tracking-widest text-zinc-400">Share Design Card</span>
                <h3 className="font-serif text-lg font-bold text-zinc-900 dark:text-white mt-0.5">Spread the Aesthetic</h3>
              </div>
              <button onClick={() => setSharingProduct(null)} className="p-1 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center gap-3 bg-zinc-50 dark:bg-zinc-900 p-3 rounded-2xl border border-zinc-100 dark:border-zinc-850/60">
              <img src={sharingProduct.images[0]} alt={sharingProduct.name} className="w-12 h-16 object-cover rounded-xl shrink-0" />
              <div className="min-w-0 leading-tight">
                <h4 className="text-xs font-bold text-zinc-900 dark:text-white truncate">{sharingProduct.name}</h4>
                <p className="text-[10px] font-bold text-zinc-400 mt-0.5">{sharingProduct.boutiqueName}</p>
                <p className="text-xs font-black text-zinc-900 dark:text-white mt-1">${sharingProduct.price}</p>
              </div>
            </div>

            <div className="space-y-2.5">
              <Button
                variant="primary"
                size="sm"
                fullWidth
                onClick={copyToClipboard}
                className="gap-2 font-bold uppercase tracking-widest text-3xs py-3.5"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>Copy Curated Link</span>
              </Button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    showNotification('Shared via Instagram Stories simulation!', 'success');
                    setSharingProduct(null);
                  }}
                  className="flex items-center justify-center gap-1.5 p-3 rounded-xl bg-zinc-50 dark:bg-zinc-900 hover:bg-zinc-100 border border-zinc-100 dark:border-zinc-850 text-xs font-bold text-zinc-600 dark:text-zinc-300"
                >
                  <Instagram className="w-4 h-4 text-pink-500" />
                  <span>Instagram</span>
                </button>
                <button
                  onClick={() => {
                    showNotification('WhatsApp share successful!', 'success');
                    setSharingProduct(null);
                  }}
                  className="flex items-center justify-center gap-1.5 p-3 rounded-xl bg-zinc-50 dark:bg-zinc-900 hover:bg-zinc-100 border border-zinc-100 dark:border-zinc-850 text-xs font-bold text-zinc-600 dark:text-zinc-300"
                >
                  <Users className="w-4 h-4 text-emerald-500" />
                  <span>WhatsApp</span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </AnimatePresence>
    );
  };

  const renderCommentsModal = () => {
    if (!activeCommentProduct) return null;

    const comments = socialComments[activeCommentProduct.id] || [];

    const handleAddComment = (e: React.FormEvent) => {
      e.preventDefault();
      if (!commentInputText.trim()) return;

      const newComment = {
        id: 'sc_new_' + Date.now(),
        author: user?.name || 'Alex Rivera',
        text: commentInputText.trim(),
        date: 'Just now'
      };

      setSocialComments((prev) => ({
        ...prev,
        [activeCommentProduct.id]: [newComment, ...comments]
      }));

      setCommentInputText('');
      showNotification('Comment published successfully!', 'success');
    };

    return (
      <AnimatePresence>
        <div className="fixed inset-0 bg-black/55 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0" onClick={() => setActiveCommentProduct(null)} />

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="relative w-full max-w-md bg-white dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-850 rounded-[32px] overflow-hidden flex flex-col max-h-[80vh] shadow-2xl z-10 text-left"
          >
            <div className="p-5 border-b border-zinc-100 dark:border-zinc-900 flex items-center justify-between shrink-0">
              <div className="text-left">
                <span className="text-[9px] font-extrabold uppercase tracking-widest text-zinc-400">Discussion</span>
                <h3 className="font-serif text-lg font-bold text-zinc-900 dark:text-white leading-normal">Curator Feed Comments</h3>
              </div>
              <button
                onClick={() => setActiveCommentProduct(null)}
                className="p-1.5 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 flex-1 scrollbar-thin">
              {comments.length > 0 ? (
                <div className="space-y-4">
                  {comments.map((comment) => (
                    <div key={comment.id} className="flex gap-3 text-left">
                      <Avatar name={comment.author} size="xs" />
                      <div className="flex-1 bg-zinc-50 dark:bg-zinc-900 p-3 rounded-2xl border border-zinc-100 dark:border-zinc-850/60 leading-normal text-left">
                        <div className="flex justify-between items-center mb-0.5">
                          <h5 className="text-xs font-bold text-zinc-900 dark:text-white">{comment.author}</h5>
                          <span className="text-[9px] font-semibold text-zinc-400">{comment.date}</span>
                        </div>
                        <p className="text-xs text-zinc-600 dark:text-zinc-300 font-medium">
                          {comment.text}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center space-y-2">
                  <MessageSquare className="w-8 h-8 text-zinc-300 mx-auto" />
                  <p className="text-xs font-bold text-zinc-500">No active discussion yet</p>
                  <p className="text-[10px] text-zinc-400">Be the first curator to share thoughts on this luxury design!</p>
                </div>
              )}
            </div>

            <form onSubmit={handleAddComment} className="p-4 border-t border-zinc-100 dark:border-zinc-900 flex gap-2.5 bg-zinc-50/50 dark:bg-zinc-950 shrink-0">
              <Input
                value={commentInputText}
                onChange={(e) => setCommentInputText(e.target.value)}
                placeholder="Share your thoughts..."
                fullWidth
                className="bg-white dark:bg-zinc-900"
              />
              <Button type="submit" size="sm" className="px-5 font-bold uppercase tracking-widest text-3xs">
                Post
              </Button>
            </form>
          </motion.div>
        </div>
      </AnimatePresence>
    );
  };

  // Filter products based on search query, active category, and location filters (Phase 6)
  const filteredProducts = products.filter((p) => {
    const btq = boutiques.find((b) => b.id === p.boutiqueId);
    
    // Search matching (expanded with city, district, boutique location, boutique name, and product attributes)
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.boutiqueName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (btq?.location?.city || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (btq?.location?.district || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (btq?.address || '').toLowerCase().includes(searchQuery.toLowerCase());
                          
    const matchesCategory = selectedCategory === 'cat_all' || p.categoryId === selectedCategory;
    const isPublic = p.visibility !== 'hidden' && p.status !== 'draft' && p.status !== 'archived';
    
    // Location City Filter
    const matchesCity = filterCity === 'all' || (btq?.location?.city || '').toLowerCase() === filterCity.toLowerCase();
    
    // Location District Filter
    const matchesDistrict = filterDistrict === 'all' || (btq?.location?.district || '').toLowerCase() === filterDistrict.toLowerCase();
    
    // Distance / Proximity Limit Filter
    let matchesDistance = true;
    if (filterDistance < 10000 && btq?.gpsCoordinates) {
      const userLat = userLocationCoords?.lat || PARIS_COORDS.lat;
      const userLng = userLocationCoords?.lng || PARIS_COORDS.lng;
      const distance = calculateDistance(userLat, userLng, btq.gpsCoordinates.lat, btq.gpsCoordinates.lng);
      matchesDistance = distance <= filterDistance;
    }
    
    // Nearby Proximity Radar Toggle Filter
    let matchesNearby = true;
    if (filterNearbyOnly && btq?.gpsCoordinates) {
      const userLat = userLocationCoords?.lat || PARIS_COORDS.lat;
      const userLng = userLocationCoords?.lng || PARIS_COORDS.lng;
      const distance = calculateDistance(userLat, userLng, btq.gpsCoordinates.lat, btq.gpsCoordinates.lng);
      matchesNearby = distance <= 100; // Less than 100km for "nearby" list
    }

    return matchesSearch && matchesCategory && isPublic && matchesCity && matchesDistrict && matchesDistance && matchesNearby;
  });

  // --- SUB PAGES ---

  // 1. HOME SCREEN
  if (activePage === 'home') {
    return (
      <div className="space-y-8 select-none text-left animate-fadeIn">
        
        {/* 1. Welcome Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-100 dark:border-zinc-800/40 pb-6">
          <div className="space-y-1 text-left">
            <div className="flex items-center gap-2">
              <span className="text-zinc-400 font-mono text-xs uppercase tracking-wider">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</span>
              <span className="h-1 w-1 rounded-full bg-zinc-300 dark:bg-zinc-700" />
              <span className="text-zinc-400 font-mono text-xs uppercase tracking-wider">UTC 13:58</span>
            </div>
            <h1 className="font-serif text-3xl md:text-4xl font-bold tracking-tight text-zinc-900 dark:text-white">
              {(() => {
                const hour = new Date().getHours();
                const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
                return `${greeting}, ${user?.name || 'Alex Rivera'}`;
              })()}
            </h1>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium leading-relaxed">
              Welcome back to your curated space of avant-garde design and luxury silhouettes.
            </p>
          </div>
          <div className="flex items-center gap-3 self-start md:self-auto bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800/60 p-2.5 rounded-2xl shadow-2xs">
            <div className="h-10 w-10 rounded-full bg-amber-500/10 text-amber-500 flex items-center justify-center font-bold">
              ★
            </div>
            <div className="text-left pr-2">
              <p className="text-[10px] font-black uppercase text-zinc-400 tracking-wider">Membership Level</p>
              <p className="text-xs font-bold text-zinc-900 dark:text-white">Elite Curator</p>
            </div>
          </div>
        </div>

        {/* Stories list */}
        <div>
          <h3 className="text-xs font-extrabold uppercase tracking-widest text-zinc-400 mb-3.5 pl-1">Boutique Stories</h3>
          <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-none">
            {(() => {
              // Group active stories by boutiqueId
              const groupedStories: { [boutiqueId: string]: Story[] } = {};
              stories.forEach((story) => {
                if (!groupedStories[story.boutiqueId]) {
                  groupedStories[story.boutiqueId] = [];
                }
                groupedStories[story.boutiqueId].push(story);
              });

              if (Object.keys(groupedStories).length === 0) {
                return (
                  <p className="text-3xs font-medium text-zinc-400 italic pl-1 py-1">No active boutique stories today.</p>
                );
              }

              return Object.entries(groupedStories).map(([btqId, btqStories]) => {
                const boutique = boutiques.find((b) => b.id === btqId);
                const boutiqueName = btqStories[0].boutiqueName;
                const boutiqueLogo = btqStories[0].boutiqueLogo || boutique?.logo;
                
                // If any story in this boutique is unviewed, show colorful gradient ring, else grey ring
                const hasUnviewed = btqStories.some(s => !s.isViewed);
                
                return (
                  <div
                    key={btqId}
                    onClick={() => startStoryViewer(btqStories, 0)}
                    className="flex flex-col items-center shrink-0 cursor-pointer group"
                  >
                    <div className={`p-[2.5px] rounded-full transition-all duration-300 group-hover:scale-105 ${
                      hasUnviewed 
                        ? 'bg-gradient-to-tr from-amber-500 via-rose-500 to-violet-600 shadow-sm' 
                        : 'bg-zinc-250 dark:bg-zinc-800'
                    }`}>
                      <div className="p-[2px] bg-white dark:bg-zinc-950 rounded-full">
                        <Avatar src={boutiqueLogo} name={boutiqueName} size="md" />
                      </div>
                    </div>
                    <span className="text-[10px] font-bold text-zinc-600 dark:text-zinc-400 mt-1.5 truncate max-w-[70px]">
                      {boutiqueName}
                    </span>
                  </div>
                );
              });
            })()}
          </div>
        </div>

        {/* 2. Search Bar */}
        <div className="relative group/search max-w-2xl">
          <SearchBar 
            value={searchQuery} 
            onChange={(v) => {
              setSearchQuery(v);
              if (v) {
                setActivePage('search');
              }
            }} 
            placeholder="Search trench, cashmere, slides, Maison, brands, tags..." 
          />
          <div className="mt-2.5 flex flex-wrap gap-2 items-center">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-400 pl-1">Recent:</span>
            {recentSearches.length > 0 ? (
              recentSearches.slice(0, 3).map((rs) => (
                <button
                  key={rs}
                  onClick={() => {
                    setSearchQuery(rs);
                    setActivePage('search');
                  }}
                  className="px-2.5 py-1 bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-900 rounded-full text-4xs font-bold uppercase tracking-widest text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors cursor-pointer"
                >
                  {rs}
                </button>
              ))
            ) : (
              ['Atelier Noir', 'Trench', 'Mulberry Silk'].map((sug) => (
                <button
                  key={sug}
                  onClick={() => {
                    setSearchQuery(sug);
                    setRecentSearches((prev) => {
                      const filtered = prev.filter((p) => p !== sug);
                      const updated = [sug, ...filtered].slice(0, 6);
                      localStorage.setItem('stor_recent_searches', JSON.stringify(updated));
                      return updated;
                    });
                    setActivePage('search');
                  }}
                  className="px-2.5 py-1 bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-900 rounded-full text-4xs font-bold uppercase tracking-widest text-zinc-400 hover:text-zinc-800 dark:hover:text-white transition-colors cursor-pointer"
                >
                  {sug}
                </button>
              ))
            )}
          </div>
        </div>

        {/* 3. Featured Categories */}
        <div>
          <div className="flex justify-between items-end mb-4">
            <div className="text-left">
              <h3 className="text-xs font-extrabold uppercase tracking-widest text-zinc-400">Featured Curations</h3>
              <p className="text-[10px] font-semibold text-zinc-400 mt-0.5">Explore by main departments</p>
            </div>
          </div>
          <div className="flex gap-6 overflow-x-auto pb-2 scrollbar-none">
            {categories.filter(c => !c.parentId && c.id !== 'cat_all').slice(0, 6).map((cat) => (
              <div
                key={cat.id}
                onClick={() => {
                  setSelectedCategory(cat.id);
                  setSelectedSubcategory(null);
                  setActivePage('category_detail');
                }}
                className="flex flex-col items-center shrink-0 cursor-pointer group"
              >
                <div className="h-16 w-16 rounded-full overflow-hidden border border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 group-hover:scale-105 transition-transform duration-300 relative">
                  {cat.image ? (
                    <img src={cat.image} alt={cat.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center font-bold text-zinc-400">
                      {cat.name[0]}
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/5 group-hover:bg-transparent transition-colors" />
                </div>
                <span className="text-[10px] font-bold text-zinc-700 dark:text-zinc-300 mt-2 group-hover:underline">
                  {cat.name}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 4. Popular Categories */}
        <div>
          <div className="mb-4 text-left">
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-zinc-400">Popular Departments</h3>
            <p className="text-[10px] font-semibold text-zinc-400 mt-0.5">Highly sought after seasonal collections</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {categories.filter(c => !c.parentId && ['cat_jewelry', 'cat_sportswear', 'cat_accessories', 'cat_beauty'].includes(c.id)).map((cat) => (
              <Card
                key={cat.id}
                onClick={() => {
                  setSelectedCategory(cat.id);
                  setSelectedSubcategory(null);
                  setActivePage('category_detail');
                }}
                className="p-3 cursor-pointer group relative overflow-hidden h-24 flex flex-col justify-end border border-zinc-100 dark:border-zinc-800/40 hover:shadow-md transition-shadow"
              >
                {cat.image && (
                  <img src={cat.image} alt={cat.name} className="absolute inset-0 w-full h-full object-cover opacity-20 group-hover:scale-105 transition-transform duration-500" referrerPolicy="no-referrer" />
                )}
                <div className="relative z-10 text-left">
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-zinc-400">Collection</span>
                  <h4 className="text-xs font-bold text-zinc-900 dark:text-white mt-0.5">{cat.name}</h4>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* 5. Trending Products */}
        <div>
          <div className="flex justify-between items-end mb-4 text-left">
            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-widest text-zinc-400">Trending Now</h3>
              <p className="text-[10px] font-semibold text-zinc-400 mt-0.5">Most favorited and reviewed pieces</p>
            </div>
          </div>
          <div className="flex gap-6 overflow-x-auto pb-4 scrollbar-none">
            {products.filter(p => p.isFeatured || p.averageRating >= 4.8).map((product) => {
              const isWishlisted = wishlistedProductIds.includes(product.id);
              return (
                <div key={product.id} className="w-48 shrink-0 group relative text-left">
                  <div className="relative aspect-[3/4] bg-zinc-150 dark:bg-zinc-900 rounded-3xl overflow-hidden mb-2.5">
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      onClick={() => viewProductDetails(product.id)}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 cursor-pointer"
                      referrerPolicy="no-referrer"
                    />
                    <button
                      onClick={() => {
                        toggleWishlist(product.id);
                        showNotification(
                          isWishlisted ? 'Removed from Wishlist' : 'Saved to Wishlist!',
                          isWishlisted ? 'info' : 'success'
                        );
                      }}
                      className="absolute top-3.5 right-3.5 p-1.5 rounded-full bg-white/80 dark:bg-zinc-900/80 hover:bg-white dark:hover:bg-zinc-900 text-zinc-600 dark:text-zinc-300 transition-colors shadow-sm cursor-pointer"
                    >
                      <Heart className={`w-3 h-3 ${isWishlisted ? 'fill-rose-500 text-rose-500' : ''}`} />
                    </button>
                    <div className="absolute bottom-3 left-3 bg-zinc-950/85 backdrop-blur-xs text-white text-[8px] font-black uppercase px-2 py-0.5 rounded-full tracking-wider">
                      ★ {product.averageRating}
                    </div>
                  </div>
                  <div onClick={() => viewProductDetails(product.id)} className="cursor-pointer space-y-0.5 pl-1 leading-normal">
                    <span className="text-[9px] font-extrabold uppercase tracking-widest text-zinc-400">{product.boutiqueName}</span>
                    <h4 className="text-xs font-bold text-zinc-900 dark:text-white group-hover:underline truncate">{product.name}</h4>
                    <span className="text-xs font-bold text-zinc-900 dark:text-white">${product.price}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 6. New Arrivals */}
        <div>
          <div className="mb-4 text-left">
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-zinc-400">New Arrivals</h3>
            <p className="text-[10px] font-semibold text-zinc-400 mt-0.5">Freshly released designs from top ateliers</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {products.slice().sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 4).map((product) => {
              const isWishlisted = wishlistedProductIds.includes(product.id);
              return (
                <div key={product.id} className="group relative text-left">
                  <div className="relative aspect-[3/4] bg-zinc-105 dark:bg-zinc-900 rounded-3xl overflow-hidden mb-2.5 border border-zinc-100 dark:border-zinc-850">
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      onClick={() => viewProductDetails(product.id)}
                      className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500 cursor-pointer"
                      referrerPolicy="no-referrer"
                    />
                    <button
                      onClick={() => {
                        toggleWishlist(product.id);
                        showNotification(isWishlisted ? 'Removed from Wishlist' : 'Saved to Wishlist!', isWishlisted ? 'info' : 'success');
                      }}
                      className="absolute top-3.5 right-3.5 p-1.5 rounded-full bg-white/80 dark:bg-zinc-900/85 text-zinc-600 dark:text-zinc-300 transition-colors shadow-sm cursor-pointer"
                    >
                      <Heart className={`w-3 h-3 ${isWishlisted ? 'fill-rose-500 text-rose-500' : ''}`} />
                    </button>
                    <div className="absolute top-3.5 left-3.5 bg-emerald-500 text-white text-[8px] font-black uppercase px-2 py-0.5 rounded-full tracking-wider shadow-xs">
                      New
                    </div>
                  </div>
                  <div onClick={() => viewProductDetails(product.id)} className="cursor-pointer space-y-0.5 pl-1 leading-normal text-left">
                    <span className="text-[9px] font-extrabold uppercase tracking-widest text-zinc-400">{product.boutiqueName}</span>
                    <h4 className="text-xs font-bold text-zinc-900 dark:text-white group-hover:underline truncate">{product.name}</h4>
                    <span className="text-xs font-bold text-zinc-900 dark:text-white">${product.price}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 7. Featured Boutiques */}
        <div>
          <div className="flex justify-between items-end mb-4">
            <div className="text-left">
              <h3 className="text-xs font-extrabold uppercase tracking-widest text-zinc-400">Featured Boutiques</h3>
              <p className="text-[10px] font-semibold text-zinc-400 mt-0.5">Renowned independent fashion houses</p>
            </div>
            <button onClick={() => setActivePage('boutique_discovery')} className="text-xs font-bold text-zinc-900 dark:text-white underline">
              Discover All
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {boutiques.map((btq) => {
              const isFollowing = followedBoutiqueIds.includes(btq.id);
              return (
                <Card key={btq.id} className="p-4 flex items-center justify-between hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-3 min-w-0" onClick={() => viewBoutiqueProfile(btq.id)}>
                    <Avatar src={btq.logo} name={btq.name} size="md" className="cursor-pointer" />
                    <div className="text-left leading-tight min-w-0">
                      <h4 className="text-xs font-bold text-zinc-900 dark:text-white hover:underline cursor-pointer truncate">{btq.name}</h4>
                      <p className="text-[10px] font-semibold text-zinc-400 truncate">{btq.handle}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="flex items-center gap-0.5 text-3xs font-black text-amber-500">
                          <Star className="w-3 h-3 fill-amber-500" /> {btq.rating}
                        </span>
                        <span className="text-4xs font-semibold text-zinc-400 uppercase">
                          {(btq.followersCount / 1000).toFixed(1)}k followers
                        </span>
                      </div>
                    </div>
                  </div>

                  <Button
                    variant={isFollowing ? 'secondary' : 'outline'}
                    size="sm"
                    className="px-3 py-1.5 text-4xs uppercase tracking-widest font-black"
                    onClick={() => {
                      toggleFollowBoutique(btq.id);
                      showNotification(
                        isFollowing ? `Left ${btq.name} circle` : `Joined ${btq.name} circle!`,
                        'info'
                      );
                    }}
                  >
                    {isFollowing ? 'Joined' : 'Join'}
                  </Button>
                </Card>
              );
            })}
          </div>
        </div>

        {/* 8. Recommended Products */}
        <Card className="p-6 overflow-hidden relative border border-zinc-150 dark:border-zinc-800 bg-linear-to-tr from-zinc-50 to-zinc-100/30 dark:from-zinc-900 dark:to-zinc-950/60 rounded-[32px]">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="text-left space-y-2 max-w-md">
              <Badge variant="warning">AI Style Match</Badge>
              <h3 className="font-serif text-xl font-bold tracking-tight text-zinc-900 dark:text-white">Style Recommendation Engine</h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium leading-relaxed">
                Our recommendation neural engine is currently scanning your browsing preferences, item wishlists, and size profiles to generate custom-tailored fashion cards.
              </p>
              <div className="flex gap-2 pt-2">
                {['Minimalist', 'Avant-Garde', 'Streetwear', 'Linen'].map((tag) => (
                  <span key={tag} className="px-2.5 py-1 bg-white dark:bg-zinc-800 border border-zinc-100 dark:border-zinc-850 rounded-full text-4xs font-bold uppercase tracking-widest text-zinc-400">
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex -space-x-4 shrink-0 overflow-hidden p-2">
              {products.slice(0, 3).map((p) => (
                <div key={p.id} className="h-20 w-16 rounded-2xl overflow-hidden border-2 border-white dark:border-zinc-950 shadow-md transform rotate-3 hover:rotate-0 transition-transform duration-300">
                  <img src={p.images[0]} alt={p.name} className="h-full w-full object-cover" />
                </div>
              ))}
            </div>
          </div>
        </Card>

        {/* 9. Recently Viewed */}
        {recentlyViewedIds.length > 0 && (
          <div>
            <div className="flex justify-between items-end mb-4 text-left">
              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-widest text-zinc-400">Recently Viewed</h3>
                <p className="text-[10px] font-semibold text-zinc-400 mt-0.5">Pick up where you left off</p>
              </div>
              <button 
                onClick={() => {
                  setRecentlyViewedIds([]);
                  localStorage.removeItem('stor_recently_viewed_ids');
                  showNotification('Viewing history cleared', 'info');
                }}
                className="text-4xs font-bold uppercase tracking-widest text-rose-500 hover:underline cursor-pointer"
              >
                Clear History
              </button>
            </div>
            <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-none">
              {products.filter(p => recentlyViewedIds.includes(p.id)).map((product) => {
                return (
                  <div key={product.id} className="w-36 shrink-0 group relative text-left">
                    <div className="relative aspect-[3/4] bg-zinc-100 dark:bg-zinc-900 rounded-2xl overflow-hidden mb-2">
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        onClick={() => viewProductDetails(product.id)}
                        className="w-full h-full object-cover cursor-pointer"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div onClick={() => viewProductDetails(product.id)} className="cursor-pointer space-y-0.5 pl-1 leading-tight text-left">
                      <h4 className="text-xs font-bold text-zinc-900 dark:text-white truncate">{product.name}</h4>
                      <span className="text-4xs font-bold text-zinc-400">${product.price}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Nearby Boutiques Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="text-left">
              <h3 className="text-xs font-extrabold uppercase tracking-widest text-zinc-400 pl-1 flex items-center gap-2">
                <span>Nearby Boutiques</span>
                {userLocationCoords ? (
                  <span className="flex items-center gap-1 text-[8px] text-emerald-500 font-mono tracking-wider">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    GPS ACTIVE
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-[8px] text-zinc-400 font-mono tracking-wider">
                    <span className="h-1.5 w-1.5 rounded-full bg-zinc-400" />
                    DEFAULT (PARIS)
                  </span>
                )}
              </h3>
              <p className="text-[10px] font-semibold text-zinc-400 mt-0.5">Explore physical storefronts and independent designer ateliers</p>
            </div>
            
            <Button
              size="xs"
              variant="outline"
              onClick={() => {
                setActivePage('boutique_discovery');
                setBoutiqueViewMode('map');
                showNotification('Opening Discover Map', 'info');
              }}
              className="font-bold text-[10px] tracking-wider uppercase rounded-full shrink-0 border-zinc-200 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-900"
            >
              View Full Map
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {boutiques.filter(b => b.gpsCoordinates).slice(0, 4).map((btq) => {
              const distance = calculateDistance(
                userLocationCoords?.lat || PARIS_COORDS.lat,
                userLocationCoords?.lng || PARIS_COORDS.lng,
                btq.gpsCoordinates!.lat,
                btq.gpsCoordinates!.lng
              );
              return (
                <Card 
                  key={btq.id}
                  onClick={() => {
                    setSelectedBoutiqueId(btq.id);
                    setActivePage('boutique_profile');
                  }}
                  className="p-4 border border-zinc-150 dark:border-zinc-850 hover:border-zinc-900 dark:hover:border-white transition-all duration-300 rounded-[24px] flex items-center gap-3.5 text-left cursor-pointer hover:shadow-md hover:scale-[1.01] group bg-white dark:bg-zinc-900/40"
                >
                  <img 
                    src={btq.logo} 
                    alt={btq.name} 
                    className="w-11 h-11 rounded-full object-cover border-2 border-zinc-100 dark:border-zinc-800 group-hover:scale-105 transition-transform shrink-0"
                    referrerPolicy="no-referrer" 
                  />
                  <div className="min-w-0 flex-1 leading-tight space-y-1">
                    <h4 className="text-xs font-extrabold text-zinc-900 dark:text-white truncate group-hover:text-amber-500 transition-colors">{btq.name}</h4>
                    <p className="text-[10px] text-zinc-400 font-semibold line-clamp-1">{btq.address}</p>
                    <div className="flex items-center gap-1.5 pt-0.5">
                      <span className="text-[9px] font-mono font-black text-amber-500 bg-amber-500/10 px-1.5 py-0.5 rounded-full shrink-0">
                        ★ {btq.rating}
                      </span>
                      <span className="text-[9px] font-mono text-zinc-400 font-bold">
                        📍 {distance} km away
                      </span>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>

        {/* 11. Marketplace Feed */}
        <div className="space-y-6 pt-4 border-t border-zinc-150 dark:border-zinc-800/60">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="text-left">
              <h3 className="text-xs font-extrabold uppercase tracking-widest text-zinc-400 pl-1">Marketplace Feed</h3>
              <p className="text-[10px] font-semibold text-zinc-400 mt-0.5">Curated showcase of designer fashion catalogs</p>
            </div>

            {/* Layout Switcher */}
            <div className="flex items-center gap-2 self-start sm:self-auto bg-zinc-100 dark:bg-zinc-900 p-1 rounded-full border border-zinc-150 dark:border-zinc-800">
              <button
                onClick={() => {
                  setPreferredLayout('shopping');
                  try { localStorage.setItem('stor_preferred_feed_layout', 'shopping'); } catch(e){}
                  showNotification('Switched to Shopping Layout', 'info');
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-3xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                  preferredLayout === 'shopping'
                    ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 shadow-xs'
                    : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Shopping</span>
              </button>
              
              <button
                onClick={() => {
                  setPreferredLayout('social');
                  try { localStorage.setItem('stor_preferred_feed_layout', 'social'); } catch(e){}
                  showNotification('Switched to Social Layout', 'info');
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-3xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                  preferredLayout === 'social'
                    ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 shadow-xs'
                    : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
                }`}
              >
                <Instagram className="w-3.5 h-3.5" />
                <span>Social View</span>
              </button>
            </div>
          </div>

          {/* Quick advanced filters triggers */}
          <div className="flex flex-wrap gap-2 items-center text-left">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsFilterOpen(true)}
              className="gap-1.5 text-4xs uppercase tracking-widest font-black py-2 px-3.5"
            >
              <Filter className="w-3 h-3" />
              <span>Filters & Sort</span>
            </Button>
            {sortBy !== 'newest' && (
              <Badge variant="neutral">Sorted: {sortBy}</Badge>
            )}
            {(filterPriceMin > 0 || filterPriceMax < 1200) && (
              <Badge variant="neutral">${filterPriceMin}-${filterPriceMax}</Badge>
            )}
            {filterSizes.length > 0 && (
              <Badge variant="neutral">Sizes: {filterSizes.join(', ')}</Badge>
            )}
            {filterColors.length > 0 && (
              <Badge variant="neutral">Colors: {filterColors.join(', ')}</Badge>
            )}
            {filterBrands.length > 0 && (
              <Badge variant="neutral">Brands: {filterBrands.join(', ')}</Badge>
            )}
            {(filterPriceMin > 0 || filterPriceMax < 1200 || filterSizes.length > 0 || filterColors.length > 0 || filterBrands.length > 0) && (
              <button
                onClick={() => {
                  setFilterPriceMin(0);
                  setFilterPriceMax(1200);
                  setFilterSizes([]);
                  setFilterColors([]);
                  setFilterBrands([]);
                  setFilterGenders([]);
                  setFilterConditions([]);
                  setFilterAvailability('all');
                  setSortBy('newest');
                  showNotification('Filters cleared', 'info');
                }}
                className="text-4xs font-bold uppercase tracking-widest text-rose-500 hover:underline cursor-pointer ml-2"
              >
                Clear All
              </button>
            )}
          </div>

          {/* Feed Content Area */}
          {(() => {
            const finalFeedProducts = getFilteredProductsList(products);
            const visibleProducts = finalFeedProducts.slice(0, visibleProductCount);

            if (finalFeedProducts.length === 0) {
              return (
                <EmptyState
                  title="No boutique designs found"
                  description="Adjust your price slider, select other sizes, or clear active tags to find matching items."
                  actionText="Reset Filters"
                  onAction={() => {
                    setFilterPriceMin(0);
                    setFilterPriceMax(1200);
                    setFilterSizes([]);
                    setFilterColors([]);
                    setFilterBrands([]);
                    setFilterGenders([]);
                    setFilterConditions([]);
                    setFilterAvailability('all');
                  }}
                />
              );
            }

            if (preferredLayout === 'shopping') {
              return (
                <div className="space-y-6 text-left">
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                    {visibleProducts.map((product) => {
                      const isWishlisted = wishlistedProductIds.includes(product.id);
                      return (
                        <div key={product.id} className="group relative text-left">
                          <div className="relative aspect-[3/4] bg-zinc-150 dark:bg-zinc-900 rounded-3xl overflow-hidden mb-3 border border-zinc-100 dark:border-zinc-850">
                            <img
                              src={product.images[0]}
                              alt={product.name}
                              onClick={() => viewProductDetails(product.id)}
                              className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500 cursor-pointer"
                              referrerPolicy="no-referrer"
                            />
                            
                            <button
                              onClick={() => {
                                toggleWishlist(product.id);
                                showNotification(isWishlisted ? 'Removed from Wishlist' : 'Saved to Wishlist!', isWishlisted ? 'info' : 'success');
                              }}
                              className="absolute top-4 right-4 p-2 rounded-full bg-white/80 dark:bg-zinc-900/80 shadow-xs hover:scale-105 transition-all text-zinc-600 dark:text-zinc-300 cursor-pointer"
                            >
                              <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-rose-500 text-rose-500' : ''}`} />
                            </button>
                            
                            {product.originalPrice && (
                              <div className="absolute bottom-4 left-4 bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 text-[8px] font-black uppercase px-2 py-0.5 rounded-full">
                                Sale
                              </div>
                            )}
                          </div>
                          
                          <div className="space-y-0.5 pl-1 leading-normal text-left">
                            <div className="flex items-center justify-between">
                              <span
                                onClick={() => viewBoutiqueProfile(product.boutiqueId)}
                                className="text-[9px] font-extrabold uppercase tracking-widest text-zinc-400 hover:underline cursor-pointer"
                              >
                                {product.boutiqueName}
                              </span>
                              <div className="flex items-center gap-0.5 text-[10px] font-bold text-amber-500">
                                <span>★</span>
                                <span>{product.averageRating}</span>
                              </div>
                            </div>
                            <h4 onClick={() => viewProductDetails(product.id)} className="text-xs font-bold text-zinc-900 dark:text-white group-hover:underline cursor-pointer truncate text-left">
                              {product.name}
                            </h4>
                            <div className="flex items-center gap-1.5 pt-0.5 text-left">
                              <span className="text-xs font-extrabold text-zinc-900 dark:text-white">${product.price}</span>
                              {product.originalPrice && (
                                <span className="text-[10px] text-zinc-400 line-through">${product.originalPrice}</span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {visibleProductCount < finalFeedProducts.length && (
                    <div className="flex flex-col items-center justify-center pt-4">
                      {isFeedLoadingMore ? (
                        <div className="space-y-4 w-full">
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                            {Array.from({ length: 3 }).map((_, idx) => (
                              <div key={idx} className="space-y-3">
                                <SkeletonLoader className="aspect-[3/4] w-full" />
                                <SkeletonLoader className="h-3 w-1/3" />
                                <SkeletonLoader className="h-4 w-3/4" />
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <Button variant="outline" size="sm" onClick={loadMoreProducts} className="font-bold uppercase tracking-widest text-3xs py-3.5">
                          Load More Designs
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              );
            }

            return (
              <div className="space-y-8 max-w-lg mx-auto">
                <p className="hidden md:block text-center text-zinc-400 text-3xs font-bold uppercase tracking-wider pb-2 border-b border-zinc-100 dark:border-zinc-900">
                  ✦ Optimized Social Stream ✦
                </p>

                <div className="space-y-12">
                  {visibleProducts.map((product) => {
                    const isLiked = socialLikes[product.id] || false;
                    const commentsCount = (socialComments[product.id] || []).length;
                    const isWishlisted = wishlistedProductIds.includes(product.id);
                    const boutique = boutiques.find((b) => b.id === product.boutiqueId);

                    return (
                      <Card key={product.id} className="overflow-hidden border border-zinc-100 dark:border-zinc-850 bg-white dark:bg-zinc-900 text-left rounded-3xl shadow-xs">
                        <div className="p-4 flex items-center justify-between border-b border-zinc-50 dark:border-zinc-850">
                          <div className="flex items-center gap-3 cursor-pointer" onClick={() => viewBoutiqueProfile(product.boutiqueId)}>
                            <Avatar src={boutique?.logo} name={product.boutiqueName} size="xs" />
                            <div className="text-left leading-tight">
                              <h4 className="text-xs font-bold text-zinc-900 dark:text-white hover:underline">{product.boutiqueName}</h4>
                              <p className="text-[9px] font-semibold text-zinc-400">{boutique?.handle || `@${product.boutiqueName.toLowerCase().replace(/\s+/g, '')}`}</p>
                            </div>
                          </div>
                          <button
                            onClick={() => {
                              toggleFollowBoutique(product.boutiqueId);
                              showNotification(followedBoutiqueIds.includes(product.boutiqueId) ? `Unfollowed ${product.boutiqueName}` : `Joined ${product.boutiqueName} circle!`, 'info');
                            }}
                            className="text-4xs font-black uppercase tracking-widest text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-800 rounded-full px-3 py-1 hover:bg-zinc-50 dark:hover:bg-zinc-850 transition-colors"
                          >
                            {followedBoutiqueIds.includes(product.boutiqueId) ? 'Joined' : 'Join'}
                          </button>
                        </div>

                        <div className="relative aspect-[4/5] bg-zinc-50 dark:bg-zinc-950 overflow-hidden">
                          <img
                            src={product.images[0]}
                            alt={product.name}
                            onClick={() => viewProductDetails(product.id)}
                            className="w-full h-full object-cover cursor-pointer hover:opacity-95 transition-opacity"
                            referrerPolicy="no-referrer"
                          />

                          {product.originalPrice && (
                            <div className="absolute top-4 left-4 bg-zinc-950 text-white text-[8px] font-black uppercase px-2 py-0.5 rounded-full tracking-wider shadow-md">
                              Limited Sale
                            </div>
                          )}
                        </div>

                        <div className="p-4 flex items-center justify-between border-b border-zinc-50 dark:border-zinc-850/60 text-zinc-600 dark:text-zinc-300">
                          <div className="flex items-center gap-4">
                            <button
                              onClick={() => {
                                setSocialLikes((prev) => ({ ...prev, [product.id]: !isLiked }));
                                showNotification(!isLiked ? 'Loved this design!' : 'Unliked design', 'success');
                              }}
                              className="focus:outline-none hover:scale-115 transition-transform flex items-center gap-1.5 cursor-pointer"
                            >
                              <Heart className={`w-5 h-5 ${isLiked ? 'fill-rose-500 text-rose-500' : ''}`} />
                              <span className="text-3xs font-bold">{isLiked ? (product.ratingsCount + 1) : product.ratingsCount}</span>
                            </button>

                            <button
                              onClick={() => {
                                setActiveCommentProduct(product);
                              }}
                              className="focus:outline-none hover:scale-115 transition-transform flex items-center gap-1.5 cursor-pointer"
                            >
                              <MessageSquare className="w-5 h-5" />
                              <span className="text-3xs font-bold">{commentsCount}</span>
                            </button>

                            <button
                              onClick={() => {
                                setSharingProduct(product);
                              }}
                              className="focus:outline-none hover:scale-115 transition-transform cursor-pointer"
                            >
                              <Share2 className="w-5 h-5" />
                            </button>
                          </div>

                          <button
                            onClick={() => {
                              toggleWishlist(product.id);
                              showNotification(isWishlisted ? 'Removed from Wishlist' : 'Saved to Wishlist!', isWishlisted ? 'info' : 'success');
                            }}
                            className="focus:outline-none hover:scale-115 transition-transform cursor-pointer"
                          >
                            <Bookmark className={`w-5 h-5 ${isWishlisted ? 'fill-zinc-900 dark:fill-white text-zinc-900 dark:text-white' : ''}`} />
                          </button>
                        </div>

                        <div className="p-4 space-y-2 text-left">
                          <div>
                            <span className="text-xs font-bold text-zinc-900 dark:text-white hover:underline cursor-pointer" onClick={() => viewBoutiqueProfile(product.boutiqueId)}>
                              {product.boutiqueName}
                            </span>
                            <span className="text-xs text-zinc-600 dark:text-zinc-400 font-medium ml-2">
                              {product.caption || `Unveiling the gorgeous new ${product.name}. Crafted in limited quantities with signature organic textures.`}
                            </span>
                          </div>

                          <div onClick={() => viewProductDetails(product.id)} className="cursor-pointer bg-zinc-50 dark:bg-zinc-950 p-3 rounded-2xl flex items-center justify-between border border-zinc-100 dark:border-zinc-850/60 hover:border-zinc-200 transition-colors">
                            <div className="text-left">
                              <p className="text-[10px] font-extrabold uppercase text-zinc-400 tracking-wider text-left">Catalog Purchase</p>
                              <h5 className="text-xs font-bold text-zinc-900 dark:text-white truncate max-w-[200px] text-left">{product.name}</h5>
                              <p className="text-xs font-bold text-zinc-900 dark:text-white mt-0.5 text-left">${product.price}</p>
                            </div>
                            <Button size="sm" className="px-4 py-1.5 text-3xs font-black uppercase tracking-widest">
                              Buy Now
                            </Button>
                          </div>
                        </div>
                      </Card>
                    );
                  })}
                </div>

                {visibleProductCount < finalFeedProducts.length && (
                  <div className="flex flex-col items-center justify-center pt-4">
                    {isFeedLoadingMore ? (
                      <div className="space-y-4 w-full">
                        <SkeletonLoader className="h-64 w-full" />
                      </div>
                    ) : (
                      <Button variant="outline" size="sm" onClick={loadMoreProducts} className="font-bold uppercase tracking-widest text-3xs py-3.5">
                        Load More Designs
                      </Button>
                    )}
                  </div>
                )}
              </div>
            );
          })()}
        </div>

        {/* Story Viewer Overlay Portal Modal */}
        <AnimatePresence>
          {currentStory && activeStoryIndex !== null && (
            <div className="fixed inset-0 bg-black z-50 flex items-center justify-center p-0 md:p-4 select-none">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="relative w-full max-w-md h-full md:h-[88vh] bg-zinc-950 md:rounded-[32px] overflow-hidden flex flex-col justify-between shadow-2xl"
                onTouchStart={(e) => {
                  setTouchStart(e.targetTouches[0].clientX);
                  setIsStoryPaused(true);
                }}
                onTouchMove={(e) => {
                  setTouchEnd(e.targetTouches[0].clientX);
                }}
                onTouchEnd={() => {
                  setIsStoryPaused(false);
                  if (touchStart !== null && touchEnd !== null) {
                    const diff = touchStart - touchEnd;
                    const minSwipeDistance = 50;
                    if (diff > minSwipeDistance) {
                      handleNextStory(); // swipe left -> next
                    } else if (diff < -minSwipeDistance) {
                      handlePrevStory(); // swipe right -> prev
                    }
                  }
                  setTouchStart(null);
                  setTouchEnd(null);
                }}
              >
                {/* Story Image */}
                <img
                  src={currentStory.mediaUrl}
                  alt={currentStory.caption || 'Boutique Story'}
                  className="absolute inset-0 w-full h-full object-cover opacity-95"
                  referrerPolicy="no-referrer"
                  onDragStart={(e) => e.preventDefault()}
                />
                
                {/* Visual Gradient Shading */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-black/70 pointer-events-none" />

                {/* Progress Indicators */}
                <div className="absolute top-4 left-4 right-4 z-20 flex gap-1.5 pointer-events-none">
                  {storyQueue.map((story, idx) => {
                    let fillWidth = 0;
                    if (idx < activeStoryIndex) {
                      fillWidth = 100;
                    } else if (idx === activeStoryIndex) {
                      fillWidth = storyProgress;
                    }
                    return (
                      <div key={story.id} className="flex-1 h-[3px] bg-white/20 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-white rounded-full transition-all duration-75" 
                          style={{ width: `${fillWidth}%` }} 
                        />
                      </div>
                    );
                  })}
                </div>

                {/* Story Header */}
                <div className="relative z-10 p-5 pt-8 flex items-center justify-between text-white pointer-events-auto">
                  <div className="flex items-center gap-3">
                    <Avatar 
                      src={currentStory.boutiqueLogo} 
                      name={currentStory.boutiqueName} 
                      size="sm" 
                      className="border-2 border-white/30" 
                    />
                    <div className="text-left leading-tight">
                      <div className="flex items-center gap-2">
                        <h4 className="text-xs font-bold text-white hover:underline cursor-pointer" onClick={() => {
                          setActiveStoryIndex(null);
                          viewBoutiqueProfile(currentStory.boutiqueId);
                        }}>
                          {currentStory.boutiqueName}
                        </h4>
                        <span className="text-[10px] text-white/50">•</span>
                        <span className="text-[10px] font-medium text-white/70">
                          {(() => {
                            const diffMs = Date.now() - new Date(currentStory.createdAt).getTime();
                            const diffMins = Math.floor(diffMs / 60000);
                            const diffHrs = Math.floor(diffMins / 60);
                            if (diffMins < 60) return `${Math.max(1, diffMins)}m ago`;
                            if (diffHrs < 24) return `${diffHrs}h ago`;
                            return 'Today';
                          })()}
                        </span>
                      </div>
                      <p className="text-[9px] font-extrabold text-amber-500 uppercase tracking-widest mt-0.5">EXCLUSIVE PREVIEW</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {/* Story Views Count */}
                    <div className="flex items-center gap-1 bg-black/40 backdrop-blur-sm px-2 py-1 rounded-full text-[10px] font-bold text-white/90">
                      <Eye className="w-3 h-3 text-white/80" />
                      <span>{currentStory.viewsCount || 0}</span>
                    </div>

                    <button 
                      onClick={() => setActiveStoryIndex(null)} 
                      className="p-1.5 rounded-full bg-black/35 backdrop-blur-sm hover:bg-white/10 text-white transition-colors cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Invisible Left/Right Tap Navigation Triggers */}
                <div className="absolute inset-0 z-0 flex pointer-events-auto">
                  <div 
                    className="w-[30%] h-full cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePrevStory();
                    }}
                  />
                  <div 
                    className="w-[40%] h-full cursor-pointer"
                    onMouseDown={() => setIsStoryPaused(true)}
                    onMouseUp={() => setIsStoryPaused(false)}
                    onMouseLeave={() => setIsStoryPaused(false)}
                  />
                  <div 
                    className="w-[30%] h-full cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleNextStory();
                    }}
                  />
                </div>

                {/* Story Footer / Caption */}
                <div className="relative z-10 p-6 pt-0 text-white text-left space-y-4 pointer-events-auto">
                  {currentStory.caption && (
                    <p className="text-xs font-semibold leading-relaxed text-zinc-150 max-w-sm drop-shadow-sm">
                      {currentStory.caption}
                    </p>
                  )}
                  <div className="flex gap-2">
                    <Button
                      fullWidth
                      size="sm"
                      onClick={() => {
                        setActiveStoryIndex(null);
                        viewBoutiqueProfile(currentStory.boutiqueId);
                      }}
                      className="text-xs font-bold uppercase tracking-widest bg-white text-zinc-950 hover:bg-zinc-150 py-3 rounded-2xl"
                    >
                      Visit Boutique
                    </Button>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Modal render triggers */}
        {renderFilterPanel()}
        {renderSharingModal()}
        {renderCommentsModal()}
      </div>
    );
  }

  // --- GLOBAL SEARCH SUB PAGE ---
  if (activePage === 'search') {
    const trimmedQuery = searchQuery.trim().toLowerCase();

    const matchingProducts = trimmedQuery
      ? getFilteredProductsList(products).filter(p =>
          p.name.toLowerCase().includes(trimmedQuery) ||
          p.description.toLowerCase().includes(trimmedQuery) ||
          (p.brand && p.brand.toLowerCase().includes(trimmedQuery)) ||
          p.tags.some(t => t.toLowerCase().includes(trimmedQuery))
        )
      : [];

    const matchingBoutiques = trimmedQuery
      ? boutiques.filter(b =>
          b.name.toLowerCase().includes(trimmedQuery) ||
          b.handle.toLowerCase().includes(trimmedQuery) ||
          (b.description && b.description.toLowerCase().includes(trimmedQuery))
        )
      : [];

    const matchingCollections = trimmedQuery
      ? collections.filter(c =>
          c.name.toLowerCase().includes(trimmedQuery) ||
          (c.description && c.description.toLowerCase().includes(trimmedQuery))
        )
      : [];

    const matchingCategories = trimmedQuery
      ? categories.filter(c => c.name.toLowerCase().includes(trimmedQuery))
      : [];

    const matchingBrands = trimmedQuery
      ? (Array.from(new Set(products.map(p => p.brand).filter(Boolean))) as string[]).filter(b =>
          b.toLowerCase().includes(trimmedQuery)
        )
      : [];

    const matchingTags = trimmedQuery
      ? (Array.from(new Set(products.flatMap(p => p.tags))) as string[]).filter(t =>
          t.toLowerCase().includes(trimmedQuery)
        )
      : [];

    const hasResults = matchingProducts.length > 0 || matchingBoutiques.length > 0 || matchingCollections.length > 0 || matchingCategories.length > 0 || matchingBrands.length > 0 || matchingTags.length > 0;

    const handleSearchSelect = (queryText: string) => {
      setSearchQuery(queryText);
      setRecentSearches((prev) => {
        const filtered = prev.filter((p) => p !== queryText);
        const updated = [queryText, ...filtered].slice(0, 8);
        try { localStorage.setItem('stor_recent_searches', JSON.stringify(updated)); } catch(e){}
        return updated;
      });
    };

    return (
      <div className="space-y-8 select-none text-left animate-fadeIn">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setActivePage('home');
              }}
              className="p-2 rounded-full bg-zinc-105 dark:bg-zinc-900 text-zinc-500 hover:text-zinc-950 dark:hover:text-white transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <h2 className="font-serif text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">Global Search</h2>
          </div>
          
          <SearchBar
            value={searchQuery}
            onChange={(v) => setSearchQuery(v)}
            placeholder="Type design name, boutique handle, fabric type, tag..."
          />
        </div>

        {!trimmedQuery ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-2">
            <div className="space-y-4 text-left">
              <h3 className="text-xs font-extrabold uppercase tracking-widest text-zinc-400">Recent Searches</h3>
              {recentSearches.length > 0 ? (
                <div className="flex flex-col gap-2">
                  {recentSearches.map((s) => (
                    <div key={s} className="flex items-center justify-between bg-zinc-50 dark:bg-zinc-900/60 p-3 rounded-xl">
                      <button
                        onClick={() => handleSearchSelect(s)}
                        className="flex items-center gap-2.5 text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:underline text-left cursor-pointer"
                      >
                        <Clock className="w-3.5 h-3.5 text-zinc-400" />
                        <span>{s}</span>
                      </button>
                      <button
                        onClick={() => {
                          setRecentSearches(prev => {
                            const updated = prev.filter(p => p !== s);
                            try { localStorage.setItem('stor_recent_searches', JSON.stringify(updated)); } catch(e){}
                            return updated;
                          });
                        }}
                        className="text-zinc-400 hover:text-zinc-650 dark:hover:text-zinc-250 text-xs"
                      >
                        &times;
                      </button>
                    </div>
                  ))}
                  <button
                    onClick={() => {
                      setRecentSearches([]);
                      try { localStorage.removeItem('stor_recent_searches'); } catch(e){}
                      showNotification('Search history cleared', 'info');
                    }}
                    className="text-4xs font-bold uppercase tracking-widest text-rose-500 hover:underline text-left mt-1.5 pl-1"
                  >
                    Clear All Search History
                  </button>
                </div>
              ) : (
                <p className="text-xs text-zinc-400 font-semibold pl-1">Your recent queries will appear here.</p>
              )}
            </div>

            <div className="space-y-4 text-left">
              <h3 className="text-xs font-extrabold uppercase tracking-widest text-zinc-400">Curated Search Suggestions</h3>
              <div className="flex flex-wrap gap-2.5">
                {[
                  { label: 'Atelier Noir', text: 'Atelier Noir' },
                  { label: 'Mulberry Silk', text: 'Mulberry Silk' },
                  { label: 'Cashmere Trench', text: 'Cashmere' },
                  { label: 'Streetwear', text: 'KINETIC' },
                  { label: 'Resort Wear', text: 'Maison de Sol' },
                  { label: 'Leather Slide', text: 'Leather Slide' },
                  { label: 'Minimalist Bags', text: 'Bag' },
                  { label: 'Mens T-Shirts', text: 'Shirts' }
                ].map((sug) => (
                  <button
                    key={sug.label}
                    onClick={() => handleSearchSelect(sug.text)}
                    className="px-4 py-2.5 bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-900 dark:hover:bg-zinc-850 border border-zinc-105 dark:border-zinc-800 rounded-2xl text-xs font-semibold text-zinc-600 dark:text-zinc-300 transition-all cursor-pointer"
                  >
                    ✦ {sug.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-8 select-none text-left">
            {hasResults ? (
              <div className="space-y-8 text-left">
                {matchingProducts.length > 0 && (
                  <div className="space-y-4">
                    <h3 className="text-xs font-extrabold uppercase tracking-widest text-zinc-400 border-b border-zinc-100 dark:border-zinc-900 pb-2">
                      Matching Boutique Designs ({matchingProducts.length})
                    </h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                      {matchingProducts.slice(0, 8).map((product) => {
                        const isWishlisted = wishlistedProductIds.includes(product.id);
                        return (
                          <div key={product.id} className="group relative text-left">
                            <div className="relative aspect-[3/4] bg-zinc-100 dark:bg-zinc-900 rounded-3xl overflow-hidden mb-2.5 border border-zinc-100 dark:border-zinc-850">
                              <img
                                src={product.images[0]}
                                alt={product.name}
                                onClick={() => viewProductDetails(product.id)}
                                className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500 cursor-pointer"
                                referrerPolicy="no-referrer"
                              />
                              <button
                                onClick={() => {
                                  toggleWishlist(product.id);
                                  showNotification(isWishlisted ? 'Removed from Wishlist' : 'Saved to Wishlist!', isWishlisted ? 'info' : 'success');
                                }}
                                className="absolute top-3.5 right-3.5 p-1.5 rounded-full bg-white/80 dark:bg-zinc-900/80 text-zinc-600 dark:text-zinc-300 transition-colors shadow-sm cursor-pointer"
                              >
                                <Heart className={`w-3 h-3 ${isWishlisted ? 'fill-rose-500 text-rose-500' : ''}`} />
                              </button>
                            </div>
                            <div onClick={() => viewProductDetails(product.id)} className="cursor-pointer space-y-0.5 pl-1 leading-normal text-left">
                              <span className="text-[9px] font-extrabold uppercase tracking-widest text-zinc-400">{product.boutiqueName}</span>
                              <h4 className="text-xs font-bold text-zinc-900 dark:text-white group-hover:underline truncate text-left">{product.name}</h4>
                              <span className="text-xs font-bold text-zinc-900 dark:text-white text-left">${product.price}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {matchingBoutiques.length > 0 && (
                  <div className="space-y-4">
                    <h3 className="text-xs font-extrabold uppercase tracking-widest text-zinc-400 border-b border-zinc-100 dark:border-zinc-900 pb-2">
                      Matching Independent Boutiques ({matchingBoutiques.length})
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {matchingBoutiques.map((btq) => {
                        const isFollowing = followedBoutiqueIds.includes(btq.id);
                        return (
                          <Card key={btq.id} className="p-4 flex items-center justify-between hover:shadow-md transition-shadow">
                            <div className="flex items-center gap-3 min-w-0" onClick={() => viewBoutiqueProfile(btq.id)}>
                              <Avatar src={btq.logo} name={btq.name} size="md" className="cursor-pointer" />
                              <div className="text-left leading-tight min-w-0">
                                <h4 className="text-xs font-bold text-zinc-900 dark:text-white hover:underline cursor-pointer truncate">{btq.name}</h4>
                                <p className="text-[10px] font-semibold text-zinc-400 truncate">{btq.handle}</p>
                              </div>
                            </div>
                            <Button
                              variant={isFollowing ? 'secondary' : 'outline'}
                              size="sm"
                              className="px-3.5 py-1.5 text-4xs uppercase tracking-widest font-black"
                              onClick={() => {
                                toggleFollowBoutique(btq.id);
                                showNotification(isFollowing ? `Left ${btq.name} circle` : `Joined ${btq.name} circle!`, 'info');
                              }}
                            >
                              {isFollowing ? 'Joined' : 'Join'}
                            </Button>
                          </Card>
                        );
                      })}
                    </div>
                  </div>
                )}

                {matchingCollections.length > 0 && (
                  <div className="space-y-4">
                    <h3 className="text-xs font-extrabold uppercase tracking-widest text-zinc-400 border-b border-zinc-100 dark:border-zinc-900 pb-2">
                      Matching Curated Collections ({matchingCollections.length})
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      {matchingCollections.map((col) => {
                        const btq = boutiques.find((b) => b.id === col.boutiqueId);
                        const isCollectionSaved = savedCollectionIds.includes(col.id);
                        return (
                          <div
                            key={col.id}
                            onClick={() => {
                              setCollectionBackPage('search');
                              setSelectedCollectionId(col.id);
                              setActivePage('collection_detail');
                            }}
                            className="group relative cursor-pointer overflow-hidden rounded-[24px] border border-zinc-100 dark:border-zinc-850 bg-white dark:bg-zinc-900 shadow-sm hover:shadow-md transition-all text-left"
                          >
                            <div className="relative aspect-video w-full overflow-hidden bg-zinc-100 dark:bg-zinc-950">
                              <img
                                src={col.coverImage}
                                alt={col.name}
                                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-103"
                                referrerPolicy="no-referrer"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent pointer-events-none" />

                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleSaveCollection(col.id);
                                  showNotification(isCollectionSaved ? 'Removed from Saved' : 'Saved Collection!', isCollectionSaved ? 'info' : 'success');
                                }}
                                className="absolute top-4 right-4 p-2 rounded-full bg-white/95 text-zinc-900 hover:bg-white transition-colors"
                              >
                                <Heart className={`w-3.5 h-3.5 ${isCollectionSaved ? 'fill-rose-500 text-rose-500' : ''}`} />
                              </button>

                              <div className="absolute bottom-4 left-4 text-white">
                                <span className="text-[9px] font-extrabold uppercase tracking-widest bg-black/40 backdrop-blur-sm px-2 py-0.5 rounded-full">
                                  {col.productIds.length} {col.productIds.length === 1 ? 'Design' : 'Designs'}
                                </span>
                              </div>
                            </div>

                            <div className="p-4 space-y-1">
                              <span className="text-[9px] font-extrabold uppercase tracking-widest text-zinc-400">
                                {btq?.name || 'Independent Boutique'}
                              </span>
                              <h4 className="text-sm font-bold text-zinc-900 dark:text-white truncate">
                                {col.name}
                              </h4>
                              <p className="text-xs text-zinc-400 line-clamp-2">
                                {col.description}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
                  {matchingCategories.length > 0 && (
                    <div className="space-y-3 text-left">
                      <h4 className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-400">Categories</h4>
                      <div className="flex flex-wrap gap-2">
                        {matchingCategories.map((cat) => (
                          <button
                            key={cat.id}
                            onClick={() => {
                              setSelectedCategory(cat.id);
                              setSelectedSubcategory(null);
                              setActivePage('category_detail');
                            }}
                            className="px-3 py-1.5 bg-zinc-100 dark:bg-zinc-900 rounded-full text-xs font-bold text-zinc-800 dark:text-zinc-200 hover:bg-zinc-205 transition-colors cursor-pointer"
                          >
                            {cat.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {matchingBrands.length > 0 && (
                    <div className="space-y-3 text-left">
                      <h4 className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-400">Brands</h4>
                      <div className="flex flex-wrap gap-2">
                        {matchingBrands.map((br) => (
                          <button
                            key={br as string}
                            onClick={() => {
                              setFilterBrands([br as string]);
                              setActivePage('category_detail');
                            }}
                            className="px-3 py-1.5 bg-zinc-100 dark:bg-zinc-900 rounded-full text-xs font-bold text-zinc-800 dark:text-zinc-200 hover:bg-zinc-205 transition-colors cursor-pointer"
                          >
                            {br as string}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {matchingTags.length > 0 && (
                    <div className="space-y-3 text-left">
                      <h4 className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-400">Hashtags</h4>
                      <div className="flex flex-wrap gap-2">
                        {matchingTags.map((tag) => (
                          <button
                            key={tag}
                            onClick={() => {
                              setSearchQuery(tag);
                              handleSearchSelect(tag);
                            }}
                            className="px-3 py-1.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-800 rounded-full text-xs font-bold text-zinc-500 hover:text-zinc-800 transition-colors cursor-pointer"
                          >
                            #{tag}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <EmptyState
                title="No luxury matches found"
                description={`We couldn't find any listings matching "${searchQuery}". Please verify spelling or search by other attributes.`}
                actionText="Back to Home Feed"
                onAction={() => {
                  setSearchQuery('');
                  setActivePage('home');
                }}
              />
            )}
          </div>
        )}
      </div>
    );
  }

  // --- CATEGORY DETAIL SUB PAGE ---
  if (activePage === 'category_detail') {
    const currentCategory = categories.find((c) => c.id === selectedCategory);
    if (!currentCategory) return <ErrorState title="Category Not Found" />;

    const subcats = categories.filter((c) => c.parentId === selectedCategory);

    const baseCategoryProducts = products.filter((p) => {
      const matchesMain = selectedCategory === 'cat_all' || p.categoryId === selectedCategory;
      const matchesSub = !selectedSubcategory || p.subcategoryId === selectedSubcategory;
      return matchesMain && matchesSub;
    });

    const filteredAndSortedList = getFilteredProductsList(baseCategoryProducts);
    const visibleCategoryProducts = filteredAndSortedList.slice(0, visibleProductCount);

    return (
      <div className="space-y-6 select-none text-left animate-fadeIn">
        <div className="flex items-center justify-between">
          <button
            onClick={() => {
              setSelectedSubcategory(null);
              setActivePage('home');
            }}
            className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Feed
          </button>
          <span className="text-[10px] font-mono font-bold text-zinc-400">
            storia.app/category/{currentCategory.slug}
          </span>
        </div>

        <div className="relative h-40 md:h-48 rounded-[32px] overflow-hidden bg-zinc-950">
          {currentCategory.image && (
            <img
              src={currentCategory.image}
              alt={currentCategory.name}
              className="absolute inset-0 w-full h-full object-cover opacity-40"
              referrerPolicy="no-referrer"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/20 to-transparent" />
          <div className="absolute bottom-6 left-6 text-white text-left">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-zinc-400">Department Overview</span>
            <h1 className="font-serif text-2xl md:text-3xl font-bold tracking-tight">{currentCategory.name}</h1>
          </div>
        </div>

        {subcats.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-zinc-400 pl-1">Browse Subcategories</h3>
            <div className="flex gap-2.5 overflow-x-auto pb-1 scrollbar-none">
              <button
                onClick={() => {
                  setSelectedSubcategory(null);
                  setVisibleProductCount(6);
                }}
                className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-colors whitespace-nowrap cursor-pointer ${
                  !selectedSubcategory
                    ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 shadow-sm'
                    : 'bg-zinc-100 text-zinc-500 hover:text-zinc-850 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
                }`}
              >
                All Subcategories
              </button>
              {subcats.map((sub) => (
                <button
                  key={sub.id}
                  onClick={() => {
                    setSelectedSubcategory(sub.id);
                    setVisibleProductCount(6);
                  }}
                  className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-colors whitespace-nowrap cursor-pointer ${
                    selectedSubcategory === sub.id
                      ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 shadow-sm'
                      : 'bg-zinc-100 text-zinc-500 hover:text-zinc-850 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
                  }`}
                >
                  {sub.name}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 pb-4 border-b border-zinc-150 dark:border-zinc-800">
          <div className="text-left">
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-zinc-400 pl-1">
              Designer Catalog ({filteredAndSortedList.length})
            </h3>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsFilterOpen(true)}
              className="gap-1.5 text-xs font-bold uppercase tracking-widest py-2 px-4"
            >
              <Filter className="w-3.5 h-3.5" />
              <span>Filters & Sorting</span>
            </Button>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider outline-none text-zinc-700 dark:text-zinc-300 cursor-pointer"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="popular">Most Popular</option>
            </select>
          </div>
        </div>

        {(filterPriceMin > 0 || filterPriceMax < 1200 || filterSizes.length > 0 || filterColors.length > 0 || filterBrands.length > 0) && (
          <div className="flex flex-wrap gap-2 items-center pl-1">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-400">Active filters:</span>
            {filterSizes.map(s => <Badge key={s} variant="neutral">Size: {s}</Badge>)}
            {filterColors.map(c => <Badge key={c} variant="neutral">Color: {c}</Badge>)}
            {filterBrands.map(b => <Badge key={b} variant="neutral">Brand: {b}</Badge>)}
            {(filterPriceMin > 0 || filterPriceMax < 1200) && <Badge variant="neutral">${filterPriceMin}-${filterPriceMax}</Badge>}
            <button
              onClick={() => {
                setFilterPriceMin(0);
                setFilterPriceMax(1200);
                setFilterSizes([]);
                setFilterColors([]);
                setFilterBrands([]);
                setFilterGenders([]);
                setFilterConditions([]);
                setFilterAvailability('all');
                showNotification('Filters cleared', 'info');
              }}
              className="text-4xs font-bold uppercase tracking-widest text-rose-500 hover:underline cursor-pointer ml-1"
            >
              Clear All
            </button>
          </div>
        )}

        {filteredAndSortedList.length > 0 ? (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
              {visibleCategoryProducts.map((product) => {
                const isWishlisted = wishlistedProductIds.includes(product.id);
                return (
                  <div key={product.id} className="group relative text-left">
                    <div className="relative aspect-[3/4] bg-zinc-100 dark:bg-zinc-900 rounded-3xl overflow-hidden mb-3 border border-zinc-100 dark:border-zinc-850">
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        onClick={() => viewProductDetails(product.id)}
                        className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500 cursor-pointer"
                        referrerPolicy="no-referrer"
                      />
                      <button
                        onClick={() => {
                          toggleWishlist(product.id);
                          showNotification(isWishlisted ? 'Removed from Wishlist' : 'Saved to Wishlist!', isWishlisted ? 'info' : 'success');
                        }}
                        className="absolute top-4 right-4 p-2 rounded-full bg-white/80 dark:bg-zinc-900/80 text-zinc-600 dark:text-zinc-300 shadow-sm cursor-pointer"
                      >
                        <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-rose-500 text-rose-500' : ''}`} />
                      </button>
                    </div>
                    <div onClick={() => viewProductDetails(product.id)} className="cursor-pointer space-y-0.5 pl-1 leading-normal text-left">
                      <span className="text-[9px] font-extrabold uppercase tracking-widest text-zinc-400">{product.boutiqueName}</span>
                      <h4 className="text-xs font-bold text-zinc-900 dark:text-white group-hover:underline truncate text-left">{product.name}</h4>
                      <span className="text-xs font-bold text-zinc-900 dark:text-white text-left">${product.price}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {visibleProductCount < filteredAndSortedList.length && (
              <div className="flex flex-col items-center justify-center pt-4">
                {isFeedLoadingMore ? (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-6 w-full">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className="space-y-3">
                        <SkeletonLoader className="aspect-[3/4] w-full" />
                        <SkeletonLoader className="h-3.5 w-1/2" />
                      </div>
                    ))}
                  </div>
                ) : (
                  <Button variant="outline" size="sm" onClick={loadMoreProducts} className="font-bold uppercase tracking-widest text-3xs py-3.5">
                    Load More Designs
                  </Button>
                )}
              </div>
            )}
          </div>
        ) : (
          <EmptyState
            title="Empty Category"
            description={`We couldn't find any listings matching your search filters in ${currentCategory.name}.`}
            actionText="Clear Active Filters"
            onAction={() => {
              setFilterPriceMin(0);
              setFilterPriceMax(1200);
              setFilterSizes([]);
              setFilterColors([]);
              setFilterBrands([]);
              setFilterGenders([]);
              setFilterConditions([]);
              setFilterAvailability('all');
            }}
          />
        )}

        {renderFilterPanel()}
      </div>
    );
  }

  // --- BOUTIQUE DISCOVERY SUB PAGE ---
  if (activePage === 'boutique_discovery') {
    const filteredBoutiques = boutiques.filter((b) => {
      if (boutiqueDiscoverTab === 'featured') return b.isVerified;
      if (boutiqueDiscoverTab === 'new') return b.followersCount < 10000;
      if (boutiqueDiscoverTab === 'popular') return b.rating >= 4.8;
      return true;
    });

    return (
      <div className="space-y-6 select-none text-left animate-fadeIn">
        <div className="flex items-center justify-between">
          <button
            onClick={() => setActivePage('home')}
            className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Feed
          </button>
          <span className="text-[10px] font-mono font-bold text-zinc-400">
            storia.app/boutiques
          </span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-150 dark:border-zinc-800 pb-4">
          <div className="text-left">
            <h1 className="font-serif text-2xl md:text-3xl font-bold tracking-tight text-zinc-900 dark:text-white">Boutique Directory</h1>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">Join design circles of independent fashion ateliers globally</p>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center bg-zinc-100 dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 p-1 rounded-full">
              <button
                onClick={() => setBoutiqueViewMode('grid')}
                className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                  boutiqueViewMode === 'grid'
                    ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 shadow-xs'
                    : 'text-zinc-400 hover:text-zinc-600'
                }`}
                title="Grid View"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setBoutiqueViewMode('list')}
                className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                  boutiqueViewMode === 'list'
                    ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 shadow-xs'
                    : 'text-zinc-400 hover:text-zinc-600'
                }`}
                title="List View"
              >
                <List className="w-4 h-4" />
              </button>
              <button
                onClick={() => setBoutiqueViewMode('map')}
                className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                  boutiqueViewMode === 'map'
                    ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 shadow-xs'
                    : 'text-zinc-400 hover:text-zinc-600'
                }`}
                title="Map Discovery"
              >
                <Compass className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="flex border-b border-zinc-150 dark:border-zinc-800 pb-px gap-6 overflow-x-auto scrollbar-none">
          {[
            { id: 'all', label: 'All Ateliers' },
            { id: 'featured', label: 'Featured & Verified' },
            { id: 'new', label: 'Newly Joined' },
            { id: 'popular', label: 'Highly Rated' }
          ].map((tab) => {
            const isActive = boutiqueDiscoverTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setBoutiqueDiscoverTab(tab.id as any)}
                className={`py-2 text-xs font-bold uppercase tracking-widest relative whitespace-nowrap cursor-pointer transition-colors ${
                  isActive ? 'text-zinc-900 dark:text-white' : 'text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200'
                }`}
              >
                {tab.label}
                {isActive && (
                  <motion.div
                    layoutId="activeBoutiqueDiscoverTabLine"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-zinc-900 dark:bg-white"
                  />
                )}
              </button>
            );
          })}
        </div>

        {filteredBoutiques.length > 0 ? (
          <div>
            {boutiqueViewMode === 'grid' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                {filteredBoutiques.map((btq) => {
                  const isFollowing = followedBoutiqueIds.includes(btq.id);
                  return (
                    <Card key={btq.id} className="overflow-hidden border border-zinc-150 dark:border-zinc-800 flex flex-col justify-between">
                      <div className="h-24 relative bg-zinc-950">
                        {btq.banner && (
                          <img src={btq.banner} alt={btq.name} className="w-full h-full object-cover opacity-45" referrerPolicy="no-referrer" />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-zinc-900/60 to-transparent" />
                        <div className="absolute -bottom-6 left-4 ring-2 ring-white dark:ring-zinc-900 rounded-full">
                          <Avatar src={btq.logo} name={btq.name} size="sm" />
                        </div>
                      </div>

                      <div className="p-4 pt-8 text-left space-y-3 flex-1 flex flex-col justify-between">
                        <div className="space-y-1 text-left">
                          <div className="flex items-center gap-1.5 justify-start">
                            <h4 className="text-sm font-bold text-zinc-900 dark:text-white hover:underline cursor-pointer" onClick={() => viewBoutiqueProfile(btq.id)}>{btq.name}</h4>
                            {btq.isVerified && <Badge variant="success">✓</Badge>}
                          </div>
                          <p className="text-[10px] font-semibold text-zinc-400 text-left">{btq.handle}</p>
                          <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium leading-relaxed line-clamp-2 pt-1 text-left">
                            {btq.description}
                          </p>
                          <div className="flex items-center gap-3 pt-2 text-[10px] text-zinc-400 font-semibold uppercase">
                            <span className="flex items-center gap-0.5 text-amber-500">★ {btq.rating}</span>
                            <span>•</span>
                            <span>{(btq.followersCount / 1000).toFixed(1)}k followers</span>
                          </div>
                        </div>

                        <div className="pt-2 flex gap-2">
                          <Button
                            variant="secondary"
                            size="sm"
                            fullWidth
                            onClick={() => viewBoutiqueProfile(btq.id)}
                            className="text-4xs uppercase tracking-widest font-black"
                          >
                            Enter House
                          </Button>
                          <Button
                            variant={isFollowing ? 'outline' : 'primary'}
                            size="sm"
                            fullWidth
                            onClick={() => {
                              toggleFollowBoutique(btq.id);
                              showNotification(isFollowing ? `Left ${btq.name} circle` : `Joined ${btq.name} circle!`, 'info');
                            }}
                            className="text-4xs uppercase tracking-widest font-black"
                          >
                            {isFollowing ? 'Joined' : 'Join'}
                          </Button>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            ) : boutiqueViewMode === 'list' ? (
              <div className="space-y-3">
                {filteredBoutiques.map((btq) => {
                  const isFollowing = followedBoutiqueIds.includes(btq.id);
                  return (
                    <Card key={btq.id} className="p-4 flex flex-col sm:flex-row items-center justify-between gap-4 border border-zinc-150 dark:border-zinc-800">
                      <div className="flex items-center gap-4 min-w-0 flex-1 cursor-pointer text-left" onClick={() => viewBoutiqueProfile(btq.id)}>
                        <Avatar src={btq.logo} name={btq.name} size="md" />
                        <div className="min-w-0 leading-tight space-y-0.5 text-left">
                          <div className="flex items-center gap-1.5 justify-start">
                            <h4 className="text-sm font-bold text-zinc-900 dark:text-white hover:underline">{btq.name}</h4>
                            {btq.isVerified && <Badge variant="success">Verified</Badge>}
                          </div>
                          <p className="text-[10px] font-semibold text-zinc-400 text-left">{btq.handle}</p>
                          <p className="text-xs text-zinc-450 dark:text-zinc-500 line-clamp-1 max-w-lg font-medium text-left">
                            {btq.description}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 shrink-0">
                        <div className="text-right hidden md:block leading-tight">
                          <p className="text-xs font-black text-amber-500">★ {btq.rating.toFixed(1)}</p>
                          <p className="text-[10px] font-semibold text-zinc-400">{(btq.followersCount / 1000).toFixed(1)}k followers</p>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => viewBoutiqueProfile(btq.id)}
                            className="text-4xs uppercase tracking-widest font-black px-4 py-2"
                          >
                            Enter
                          </Button>
                          <Button
                            variant={isFollowing ? 'outline' : 'primary'}
                            size="sm"
                            onClick={() => {
                              toggleFollowBoutique(btq.id);
                              showNotification(isFollowing ? `Left ${btq.name} circle` : `Joined ${btq.name} circle!`, 'info');
                            }}
                            className="text-4xs uppercase tracking-widest font-black px-4 py-2"
                          >
                            {isFollowing ? 'Joined' : 'Join'}
                          </Button>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <div className="h-[600px] w-full rounded-[32px] overflow-hidden border border-zinc-150 dark:border-zinc-850 shadow-lg relative animate-fadeIn">
                <BoutiqueMap 
                  mode="discovery"
                  boutiques={filteredBoutiques}
                  onSelectBoutique={(btq) => {
                    setSelectedBoutiqueId(btq.id);
                    setActivePage('boutique_profile');
                  }}
                />
              </div>
            )}
          </div>
        ) : (
          <EmptyState
            title="No Featured Ateliers Found"
            description="We couldn't find any design houses matches in this category segment."
            actionText="Clear Filter Tab"
            onAction={() => setBoutiqueDiscoverTab('all')}
          />
        )}
      </div>
    );
  }

  // 2. DISCOVER SCREEN (With Search, Categories & Radar Map)
  if (activePage === 'discover') {
    return (
      <div className="space-y-8 select-none text-left">
        {/* Header Search with parameters */}
        <div className="space-y-4">
          <h2 className="font-serif text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">Discover Design</h2>
          <SearchBar value={searchQuery} onChange={(v) => setSearchQuery(v)} placeholder="Search trench, cashmere, slides, Maison..." />
        </div>

        {/* Categories Horizontal scrolling pills */}
        <div>
          <h3 className="text-xs font-extrabold uppercase tracking-widest text-zinc-400 mb-3.5 pl-1">Shop Categories</h3>
          <div className="flex gap-2.5 overflow-x-auto pb-1 scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer ${
                  selectedCategory === cat.id
                    ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 shadow-sm'
                    : 'bg-zinc-100 text-zinc-500 hover:text-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Filtered Products listing */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-zinc-400 pl-1">
              Curated Results ({filteredProducts.length})
            </h3>
          </div>
          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
              {filteredProducts.map((product) => {
                const isWishlisted = wishlistedProductIds.includes(product.id);
                return (
                  <div key={product.id} className="group relative text-left">
                    <div className="relative aspect-[3/4] bg-zinc-100 dark:bg-zinc-900 rounded-3xl overflow-hidden mb-3">
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        onClick={() => viewProductDetails(product.id)}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 cursor-pointer"
                        referrerPolicy="no-referrer"
                      />
                      <button
                        onClick={() => toggleWishlist(product.id)}
                        className="absolute top-4 right-4 p-2 rounded-full bg-white/80 dark:bg-zinc-900/80 text-zinc-600 dark:text-zinc-300 cursor-pointer"
                      >
                        <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-rose-500 text-rose-500' : ''}`} />
                      </button>
                    </div>
                    <div onClick={() => viewProductDetails(product.id)} className="cursor-pointer space-y-0.5 pl-1">
                      <span className="text-[10px] font-extrabold uppercase tracking-widest text-zinc-400">
                        {product.boutiqueName}
                      </span>
                      <h4 className="text-xs font-bold text-zinc-900 dark:text-white group-hover:underline truncate">
                        {product.name}
                      </h4>
                      <span className="text-xs font-bold text-zinc-900 dark:text-white">${product.price}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyState title="No matching fashion found" description="Adjust your filters or query to find exclusive items." />
          )}
        </div>

        {/* Boutique Radar MAP Placeholder */}
        <Card className="p-6 overflow-hidden relative border border-zinc-100 dark:border-zinc-900/50 bg-zinc-50 dark:bg-zinc-900/30 rounded-[32px]">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="text-left max-w-sm space-y-2">
              <Badge variant="info">Geo-Discovery</Badge>
              <h3 className="font-serif text-xl font-semibold tracking-tight text-zinc-900 dark:text-white">Boutique Radar</h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium leading-relaxed">
                Discover tailored fashion houses and custom designers located in your direct vicinity.
              </p>
            </div>
            
            {/* Visual Mini Map Box mockup */}
            <div className="h-40 md:w-60 bg-zinc-200 dark:bg-zinc-850 rounded-2xl relative overflow-hidden flex flex-col items-center justify-center border border-zinc-100 dark:border-zinc-800 shrink-0">
              {/* Fake contour lines */}
              <div className="absolute inset-0 opacity-15 border-4 border-dashed border-zinc-500 rounded-full scale-150 animate-pulse" />
              <div className="absolute inset-0 opacity-15 border-4 border-dashed border-zinc-500 rounded-full scale-75 animate-pulse" />
              
              <MapPin className="w-8 h-8 text-zinc-900 dark:text-white z-10 animate-bounce" />
              <span className="text-[10px] font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mt-2 z-10">
                Maps integration coming soon
              </span>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  // 3. CHAT CONCIERGE SCREEN (Dynamic inbox + live assistant!)
  if (activePage === 'chat') {
    // Read and filter chats
    const recipientId = activeChatId
      ? chats.find((c) => c.id === activeChatId)?.participants.find((p) => p !== 'usr_self') || 'usr_seller_1'
      : 'usr_seller_1';
    
    const isRecipientBlocked = blockedUserIds.includes(recipientId);

    const filteredChats = chats
      .filter((chat) => {
        // Exclude deleted chats
        if (chat.isDeletedLocally) return false;
        
        // Search filter
        if (chatSearchQuery.trim()) {
          const query = chatSearchQuery.toLowerCase();
          const chatName = (chat.chatName || '').toLowerCase();
          const lastMsg = (chat.lastMessageText || '').toLowerCase();
          if (!chatName.includes(query) && !lastMsg.includes(query)) return false;
        }

        // Segment filter
        if (chatFilter === 'archived') {
          return chat.isArchived;
        } else {
          if (chat.isArchived) return false;
          if (chatFilter === 'unread') {
            return chat.unreadCount > 0;
          }
        }
        return true;
      })
      .sort((a, b) => {
        // Pinned chats at the top, then newest
        if (a.isPinned && !b.isPinned) return -1;
        if (!a.isPinned && b.isPinned) return 1;
        const timeA = a.lastMessageTime ? new Date(a.lastMessageTime).getTime() : 0;
        const timeB = b.lastMessageTime ? new Date(b.lastMessageTime).getTime() : 0;
        return timeB - timeA;
      });

    const selectedChat = chats.find((c) => c.id === activeChatId);
    const chatMessagesList = activeChatId ? messages[activeChatId] || [] : [];

    const handleSendMessage = (e: React.FormEvent) => {
      e.preventDefault();
      if (!activeChatId) return;
      if (!chatInput.trim() && draftImages.length === 0 && !draftProductCard) return;

      if (isRecipientBlocked) {
        showNotification('Cannot send message. This user is blocked.', 'error');
        return;
      }

      sendChatMessage(
        activeChatId,
        'usr_self',
        chatInput,
        draftImages.length > 0 ? draftImages : undefined,
        replyToId || undefined,
        draftProductCard || undefined
      );

      setChatInput('');
      setDraftImages([]);
      setReplyToId(null);
      setDraftProductCard(null);
    };

    // Simulated gallery options for attachment select
    const galleryMockImages = [
      'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=300&q=80', // shoes
      'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=300&q=80', // bag
      'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=300&q=80', // coat
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=300&q=80', // dress
    ];

    const handleSelectMockImage = (url: string) => {
      setDraftImages(prev => {
        if (prev.includes(url)) {
          return prev.filter(u => u !== url);
        } else {
          return [...prev, url];
        }
      });
    };

    const handleTriggerReport = (targetId: string, type: 'message' | 'conversation') => {
      setReportTargetId(targetId);
      setReportTargetType(type);
      setReportReason('Spam');
      setReportDetails('');
      setIsReportModalOpen(true);
    };

    const handleSubmitReport = () => {
      addReport({
        reporterId: 'usr_self',
        reportedId: reportTargetId,
        reportedType: reportTargetType,
        reason: reportReason,
        details: reportDetails,
      });
      setIsReportModalOpen(false);
      showNotification('Report submitted to admin auditing dashboard. Thank you.', 'success');
    };

    return (
      <div className="h-[75vh] grid grid-cols-1 md:grid-cols-3 gap-4 text-left select-none relative">
        
        {/* Conversation List / Inbox */}
        <Card className={`p-4 flex flex-col h-full overflow-hidden ${activeChatId ? 'hidden md:flex' : 'flex'}`}>
          <div className="flex items-center justify-between mb-3 shrink-0">
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-zinc-400 pl-1">Boutique Inbox</h3>
            <button
              onClick={() => setIsBlockedListOpen(!isBlockedListOpen)}
              className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 hover:text-zinc-900 dark:hover:text-white underline cursor-pointer"
            >
              {isBlockedListOpen ? 'Show Inbox' : 'Manage Blocks'}
            </button>
          </div>

          {!isBlockedListOpen ? (
            <>
              {/* Search & Filter */}
              <div className="space-y-2 mb-4 shrink-0">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
                  <input
                    type="text"
                    placeholder="Search conversations..."
                    value={chatSearchQuery}
                    onChange={(e) => setChatSearchQuery(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-850 rounded-full pl-9 pr-4 py-2.5 text-xs text-zinc-900 dark:text-zinc-100 outline-none focus:border-zinc-300 dark:focus:border-zinc-700"
                  />
                </div>

                {/* Filters Row */}
                <div className="flex gap-1.5 border-b border-zinc-100 dark:border-zinc-850 pb-2">
                  {(['all', 'unread', 'archived'] as const).map((filter) => (
                    <button
                      key={filter}
                      onClick={() => setChatFilter(filter)}
                      className={`px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                        chatFilter === filter
                          ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900'
                          : 'text-zinc-500 hover:bg-zinc-50 dark:hover:bg-zinc-850'
                      }`}
                    >
                      {filter}
                    </button>
                  ))}
                </div>
              </div>

              {/* Chat List Scrollarea */}
              <div className="flex-1 overflow-y-auto space-y-2 scrollbar-none">
                {filteredChats.length > 0 ? (
                  filteredChats.map((chat) => {
                    const isPinned = chat.isPinned;
                    const isArchived = chat.isArchived;
                    const otherParticipantId = chat.participants.find(p => p !== 'usr_self') || 'usr_seller_1';
                    const isOtherBlocked = blockedUserIds.includes(otherParticipantId);

                    return (
                      <div
                        key={chat.id}
                        onClick={() => {
                          setActiveChatId(chat.id);
                          // Clear unread counts locally
                          chat.unreadCount = 0;
                        }}
                        className={`p-3 rounded-2xl flex gap-3 cursor-pointer group transition-all relative border ${
                          activeChatId === chat.id
                            ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 border-zinc-900 dark:border-white shadow-sm'
                            : 'hover:bg-zinc-50 dark:hover:bg-zinc-850 border-zinc-50 dark:border-zinc-900'
                        }`}
                      >
                        <div className="relative">
                          <Avatar src={chat.chatAvatar} name={chat.chatName} size="sm" />
                          {/* Online status indicator */}
                          <span className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white dark:border-zinc-950 ${
                            isOtherBlocked ? 'bg-zinc-400' : 'bg-emerald-500'
                          }`} />
                        </div>
                        
                        <div className="flex-1 min-w-0 text-left leading-tight">
                          <div className="flex justify-between items-center mb-0.5">
                            <div className="flex items-center gap-1">
                              <h4 className="text-xs font-bold truncate max-w-[120px]">{chat.chatName}</h4>
                              {isPinned && <Pin className="w-2.5 h-2.5 text-zinc-400 rotate-45" />}
                              {isOtherBlocked && <Badge variant="neutral" className="text-[7px] py-0 px-1 font-mono">Blocked</Badge>}
                            </div>
                            <span className="text-[8px] opacity-60 font-mono shrink-0">
                              {chat.lastMessageTime
                                ? new Date(chat.lastMessageTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                                : ''}
                            </span>
                          </div>
                          
                          <p className={`text-[10px] truncate leading-normal font-medium ${
                            activeChatId === chat.id ? 'text-zinc-300 dark:text-zinc-600' : 'text-zinc-500 dark:text-zinc-400'
                          }`}>
                            {chat.lastMessageText || 'No messages yet'}
                          </p>
                        </div>

                        {/* Action buttons on group hover */}
                        <div className="absolute right-2 top-1/2 -translate-y-1/2 hidden group-hover:flex gap-1 bg-white/95 dark:bg-zinc-900/95 p-1 rounded-lg border border-zinc-100 dark:border-zinc-800 shadow-sm z-20">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              togglePinChat(chat.id);
                              showNotification(isPinned ? 'Chat Unpinned' : 'Chat Pinned to Top', 'success');
                            }}
                            title={isPinned ? 'Unpin' : 'Pin'}
                            className="p-1 rounded-md hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300"
                          >
                            <Pin className={`w-3.5 h-3.5 ${isPinned ? 'text-zinc-900 dark:text-white' : ''}`} />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleArchiveChat(chat.id);
                              showNotification(isArchived ? 'Restored from Archive' : 'Conversation Archived', 'success');
                            }}
                            title={isArchived ? 'Unarchive' : 'Archive'}
                            className="p-1 rounded-md hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300"
                          >
                            <Archive className={`w-3.5 h-3.5 ${isArchived ? 'text-zinc-900 dark:text-white' : ''}`} />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              if (window.confirm('Are you sure you want to delete this conversation locally?')) {
                                deleteChatLocally(chat.id);
                                if (activeChatId === chat.id) setActiveChatId(null);
                                showNotification('Chat thread deleted locally.', 'info');
                              }
                            }}
                            title="Delete"
                            className="p-1 rounded-md hover:bg-zinc-50 dark:hover:bg-zinc-800 text-rose-500"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {chat.unreadCount > 0 && activeChatId !== chat.id && (
                          <span className="absolute right-3 top-3 h-4 min-w-4 px-1 rounded-full bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 flex items-center justify-center text-[8px] font-extrabold font-mono">
                            {chat.unreadCount}
                          </span>
                        )}
                      </div>
                    );
                  })
                ) : (
                  <div className="py-8 text-center text-zinc-400">
                    <p className="text-xs font-semibold uppercase tracking-wider">No conversations found</p>
                    <p className="text-[10px] mt-1 font-medium">Try checking another filter or search term.</p>
                  </div>
                )}
              </div>
            </>
          ) : (
            /* Blocked Users Manager Screen */
            <div className="flex-1 flex flex-col overflow-hidden">
              <h4 className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-400 mb-2 pl-1">Blocked Accounts</h4>
              <div className="flex-1 overflow-y-auto space-y-2">
                {blockedUserIds.length > 0 ? (
                  blockedUserIds.map((blockId) => {
                    const blockName = blockId === 'usr_seller_1' ? 'Atelier Noir Concierge' : blockId === 'usr_seller_2' ? 'Maison de Sol Support' : 'Store Owner';
                    return (
                      <div key={blockId} className="p-3 bg-zinc-50 dark:bg-zinc-900 rounded-2xl flex items-center justify-between border border-zinc-100 dark:border-zinc-850">
                        <div className="flex items-center gap-3">
                          <Avatar name={blockName} size="sm" />
                          <div className="text-left">
                            <p className="text-xs font-bold text-zinc-900 dark:text-white">{blockName}</p>
                            <p className="text-[9px] text-zinc-400 font-mono">{blockId}</p>
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            toggleBlockUser(blockId);
                            showNotification('User profile unblocked successfully.', 'success');
                          }}
                          className="px-2.5 py-1.5 rounded-full bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 text-[9px] font-extrabold uppercase tracking-widest hover:scale-105 transition-transform cursor-pointer"
                        >
                          Unblock
                        </button>
                      </div>
                    );
                  })
                ) : (
                  <div className="py-12 text-center text-zinc-400">
                    <AlertTriangle className="w-8 h-8 text-zinc-300 mx-auto mb-2" />
                    <p className="text-xs font-bold uppercase tracking-wider">Clean Blocklist</p>
                    <p className="text-[10px] mt-1 font-medium">You haven't blocked any boutique accounts yet.</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </Card>

        {/* Chat Thread Container */}
        <Card className={`col-span-2 flex flex-col h-full overflow-hidden ${!activeChatId ? 'hidden md:flex items-center justify-center' : 'flex'}`}>
          {activeChatId && selectedChat ? (
            <>
              {/* Header */}
              <div className="p-4 border-b border-zinc-100 dark:border-zinc-850 flex items-center justify-between shrink-0 bg-white dark:bg-zinc-950">
                <div className="flex items-center gap-3">
                  <button onClick={() => setActiveChatId(null)} className="md:hidden p-1.5 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-850">
                    <ArrowLeft className="w-4 h-4 text-zinc-500" />
                  </button>
                  <div className="relative">
                    <Avatar src={selectedChat.chatAvatar} name={selectedChat.chatName} size="sm" />
                    <span className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white dark:border-zinc-950 ${
                      isRecipientBlocked ? 'bg-zinc-400' : 'bg-emerald-500'
                    }`} />
                  </div>
                  <div className="text-left leading-tight">
                    <h4 className="text-xs font-bold text-zinc-900 dark:text-white">{selectedChat.chatName}</h4>
                    <p className="text-[9px] font-semibold text-zinc-400 tracking-wider">
                      {isRecipientBlocked ? '● BLOCKED' : typingChats[activeChatId] ? 'typing...' : '● ONLINE'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button title="Voice Call (Future)" className="p-2 rounded-full hover:bg-zinc-50 dark:hover:bg-zinc-900 opacity-40 cursor-not-allowed">
                    <Phone className="w-3.5 h-3.5 text-zinc-600 dark:text-zinc-350" />
                  </button>
                  <button title="Video Call (Future)" className="p-2 rounded-full hover:bg-zinc-50 dark:hover:bg-zinc-900 opacity-40 cursor-not-allowed">
                    <Video className="w-3.5 h-3.5 text-zinc-600 dark:text-zinc-350" />
                  </button>
                  <button
                    onClick={() => {
                      toggleBlockUser(recipientId);
                      showNotification(
                        isRecipientBlocked ? 'Boutique owner has been UNBLOCKED.' : 'Boutique owner has been BLOCKED.',
                        isRecipientBlocked ? 'success' : 'info'
                      );
                    }}
                    title={isRecipientBlocked ? 'Unblock User' : 'Block User'}
                    className={`p-2 rounded-full hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-all ${
                      isRecipientBlocked ? 'text-emerald-500' : 'text-zinc-400 hover:text-zinc-900'
                    }`}
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleTriggerReport(activeChatId, 'conversation')}
                    title="Report Thread"
                    className="p-2 rounded-full hover:bg-zinc-50 dark:hover:bg-zinc-900 text-rose-500 hover:bg-rose-50/50"
                  >
                    <MoreVertical className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Message List Scrollarea */}
              <div className="flex-1 p-4 overflow-y-auto space-y-4 scrollbar-none select-text bg-zinc-50/40 dark:bg-zinc-900/10">
                {chatMessagesList.length > 0 ? (
                  chatMessagesList.map((msg) => {
                    const isSelf = msg.senderId === 'usr_self';
                    const hasReply = !!msg.replyToMessage;
                    
                    return (
                      <div key={msg.id} className={`flex ${isSelf ? 'justify-end' : 'justify-start'} group relative`}>
                        
                        {/* Hover emoji reactions & tools wrapper */}
                        <div className={`absolute -top-3 hidden group-hover:flex items-center gap-1 bg-white dark:bg-zinc-900 p-1 rounded-full border border-zinc-100 dark:border-zinc-800 shadow-sm z-10 ${
                          isSelf ? 'right-2' : 'left-2'
                        }`}>
                          {(['❤️', '👍', '🔥', '😮'].map(emo => (
                            <button
                              key={emo}
                              onClick={() => addMessageReaction(activeChatId, msg.id, emo)}
                              className="hover:scale-125 transition-transform text-xs p-1 cursor-pointer"
                            >
                              {emo}
                            </button>
                          )))}
                          <div className="w-px h-3 bg-zinc-100 dark:bg-zinc-800 mx-1" />
                          <button
                            onClick={() => setReplyToId(msg.id)}
                            className="p-1 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded text-[10px] font-bold text-zinc-500"
                            title="Reply"
                          >
                            <Reply className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => {
                              navigator.clipboard.writeText(msg.text);
                              showNotification('Message copied to clipboard!', 'success');
                            }}
                            className="p-1 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded text-[10px] font-bold text-zinc-500"
                            title="Copy"
                          >
                            <Copy className="w-3 h-3" />
                          </button>
                          {isSelf && (
                            <button
                              onClick={() => {
                                deleteMessage(activeChatId, msg.id);
                                showNotification('Message deleted.', 'info');
                              }}
                              className="p-1 hover:bg-rose-50 rounded text-[10px] font-bold text-rose-500"
                              title="Delete"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          )}
                          <button
                            onClick={() => handleTriggerReport(msg.id, 'message')}
                            className="p-1 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded text-[10px] font-bold text-zinc-500"
                            title="Report Message"
                          >
                            <AlertTriangle className="w-3 h-3" />
                          </button>
                        </div>

                        <div className={`max-w-[75%] rounded-3xl text-xs font-medium leading-relaxed shadow-3xs text-left overflow-hidden relative flex flex-col ${
                          isSelf
                            ? 'bg-zinc-900 text-white rounded-tr-none dark:bg-white dark:text-zinc-900'
                            : 'bg-white text-zinc-800 dark:bg-zinc-850 dark:text-zinc-200 rounded-tl-none border border-zinc-100 dark:border-zinc-800'
                        }`}>
                          
                          {/* Render Reply Header if replying to someone */}
                          {hasReply && (
                            <div className="px-3 py-1.5 bg-zinc-100 dark:bg-zinc-800 text-[10px] opacity-75 border-b border-zinc-200/50 dark:border-zinc-700/50 font-semibold truncate">
                              Replying to {msg.replyToMessage?.senderId === 'usr_self' ? 'yourself' : 'Boutique'}:
                              <p className="font-medium italic truncate mt-0.5">{msg.replyToMessage?.text}</p>
                            </div>
                          )}

                          {/* Render Attached Product Card inside message */}
                          {msg.productCard && (
                            <div className="p-2 bg-zinc-50 dark:bg-zinc-900 border-b border-zinc-100 dark:border-zinc-800 flex gap-2 items-center">
                              <img
                                src={msg.productCard.image}
                                alt={msg.productCard.name}
                                className="w-10 h-12 object-cover rounded-md border border-zinc-100 dark:border-zinc-800 shrink-0"
                                referrerPolicy="no-referrer"
                              />
                              <div className="min-w-0 text-left leading-normal">
                                <span className="text-[8px] uppercase font-black text-zinc-400 block">{msg.productCard.boutiqueName}</span>
                                <h5 className="text-[10px] font-bold text-zinc-900 dark:text-white truncate">{msg.productCard.name}</h5>
                                <span className="text-[9px] font-extrabold text-zinc-700 dark:text-zinc-300 font-mono">${msg.productCard.price}</span>
                              </div>
                            </div>
                          )}

                          {/* Multiple image attachments rendering */}
                          {msg.mediaUrls && msg.mediaUrls.length > 0 && (
                            <div className={`grid gap-1 p-1 ${msg.mediaUrls.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
                              {msg.mediaUrls.map((img, idx) => (
                                <img
                                  key={idx}
                                  src={img}
                                  alt="Attachment"
                                  className="w-full max-h-40 object-cover rounded-xl border border-zinc-100/10"
                                  referrerPolicy="no-referrer"
                                />
                              ))}
                            </div>
                          )}

                          {/* Text Body */}
                          <div className="px-4 py-3">
                            <p className="whitespace-pre-wrap">{msg.text}</p>
                            
                            {/* Message reactions representation */}
                            {msg.reactions && msg.reactions.length > 0 && (
                              <div className="flex gap-1 mt-1.5">
                                {msg.reactions.map((emo, idx) => (
                                  <span key={idx} className="bg-zinc-100 dark:bg-zinc-800 text-[10px] px-1.5 py-0.5 rounded-full border border-zinc-200/50 dark:border-zinc-700">
                                    {emo}
                                  </span>
                                ))}
                              </div>
                            )}

                            {/* Timestamp & read receipts block */}
                            <div className="flex items-center justify-end gap-1 mt-1 shrink-0 opacity-60">
                              <span className="text-[8px] font-mono">
                                {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                              {isSelf && (
                                <span className="text-[9px] font-mono leading-none">
                                  {msg.status === 'sending' && '⏳'}
                                  {msg.status === 'sent' && '✓'}
                                  {msg.status === 'delivered' && '✓✓'}
                                  {msg.status === 'read' && <span className="text-emerald-500 font-bold">✓✓</span>}
                                </span>
                              )}
                            </div>
                          </div>

                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-zinc-400 py-16">
                    <MessageSquare className="w-12 h-12 text-zinc-300 dark:text-zinc-800 mb-3" />
                    <p className="text-xs font-extrabold uppercase tracking-widest text-zinc-500">Concierge thread started</p>
                    <p className="text-[10px] mt-1 font-medium max-w-[240px] text-center leading-normal">
                      Ask about sizing fits, custom color restocks, fabric origin, or direct showroom deliveries.
                    </p>
                  </div>
                )}

                {/* Simulated Typing bubble */}
                {typingChats[activeChatId] && (
                  <div className="flex justify-start">
                    <div className="bg-white dark:bg-zinc-850 px-4 py-3 rounded-3xl rounded-tl-none border border-zinc-100 dark:border-zinc-800 flex items-center gap-1 shadow-3xs">
                      <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 dark:bg-zinc-600 animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 dark:bg-zinc-600 animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 dark:bg-zinc-600 animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                )}
              </div>

              {/* Message Composer Footer Panel */}
              <div className="shrink-0 bg-white dark:bg-zinc-950 border-t border-zinc-100 dark:border-zinc-850 p-3">
                
                {/* Draft Reply Banner */}
                {replyToId && (
                  <div className="px-3 py-1.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-850 rounded-xl mb-2 flex items-center justify-between text-[10px] font-semibold text-zinc-500 animate-fade">
                    <span className="truncate">
                      Replying to: "{chatMessagesList.find(m => m.id === replyToId)?.text}"
                    </span>
                    <button onClick={() => setReplyToId(null)} className="p-1 hover:scale-105">
                      <X className="w-3.5 h-3.5 text-zinc-400" />
                    </button>
                  </div>
                )}

                {/* Draft Product Reply Card Banner */}
                {draftProductCard && (
                  <div className="p-2 bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-850 rounded-xl mb-2 flex gap-3 items-center relative animate-fade">
                    <img
                      src={draftProductCard.image}
                      alt={draftProductCard.name}
                      className="w-10 h-12 object-cover rounded-md border"
                    />
                    <div className="min-w-0 text-left leading-tight">
                      <span className="text-[7px] uppercase font-black text-zinc-400 block">{draftProductCard.boutiqueName}</span>
                      <h6 className="text-[10px] font-bold text-zinc-900 dark:text-white truncate">{draftProductCard.name}</h6>
                      <span className="text-[9px] font-extrabold text-zinc-700 dark:text-zinc-300 font-mono">${draftProductCard.price}</span>
                    </div>
                    <button
                      onClick={() => setDraftProductCard(null)}
                      className="absolute top-2 right-2 p-1 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800"
                    >
                      <X className="w-3 h-3 text-zinc-400" />
                    </button>
                  </div>
                )}

                {/* Image upload selection previews */}
                {draftImages.length > 0 && (
                  <div className="flex gap-2 mb-2 p-1.5 bg-zinc-50 dark:bg-zinc-900 rounded-xl border border-zinc-100 dark:border-zinc-850 overflow-x-auto scrollbar-none animate-fade">
                    {draftImages.map((imgUrl, idx) => (
                      <div key={idx} className="relative h-16 w-14 rounded-lg overflow-hidden border border-zinc-200 bg-white shrink-0">
                        <img src={imgUrl} alt="Preview" className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                        <button
                          onClick={() => handleSelectMockImage(imgUrl)}
                          className="absolute top-0.5 right-0.5 bg-black/60 text-white rounded-full p-0.5 hover:scale-110"
                        >
                          <X className="w-2.5 h-2.5" />
                        </button>
                      </div>
                    ))}
                    <div className="h-16 w-14 rounded-lg border border-dashed border-zinc-300 flex items-center justify-center shrink-0">
                      <Plus className="w-4 h-4 text-zinc-400" />
                    </div>
                  </div>
                )}

                {/* Main Input Form */}
                <form onSubmit={handleSendMessage} className="flex gap-2 items-center relative">
                  
                  {/* Gallery/Attachment Slideover Selector Popover */}
                  <div className="relative group/att">
                    <button
                      type="button"
                      title="Attach Image"
                      className="p-3 rounded-full hover:bg-zinc-50 dark:hover:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 text-zinc-500 cursor-pointer"
                    >
                      <Camera className="w-3.5 h-3.5" />
                    </button>
                    {/* Hover Attachment Tray */}
                    <div className="absolute bottom-12 left-0 hidden group-hover/att:flex flex-col bg-white dark:bg-zinc-900 p-3 rounded-2xl border border-zinc-100 dark:border-zinc-800 shadow-lg z-50 w-52 text-left">
                      <p className="text-[9px] font-black uppercase tracking-wider text-zinc-400 mb-2">Simulated Showroom Gallery</p>
                      <div className="grid grid-cols-2 gap-1.5">
                        {galleryMockImages.map((imgUrl, idx) => {
                          const isSelected = draftImages.includes(imgUrl);
                          return (
                            <div
                              key={idx}
                              onClick={() => handleSelectMockImage(imgUrl)}
                              className={`h-14 rounded-lg overflow-hidden cursor-pointer border-2 relative ${
                                isSelected ? 'border-zinc-950 dark:border-white' : 'border-transparent'
                              }`}
                            >
                              <img src={imgUrl} alt="Select" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                              {isSelected && (
                                <div className="absolute inset-0 bg-black/35 flex items-center justify-center">
                                  <Check className="w-4 h-4 text-white font-black" />
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                      <span className="text-[7px] font-semibold text-zinc-400 mt-2 block leading-normal">
                        Click items above to attach up to 4 showroom product proofs.
                      </span>
                    </div>
                  </div>

                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    disabled={isRecipientBlocked}
                    placeholder={
                      isRecipientBlocked
                        ? 'User is blocked. Unblock them to chat.'
                        : 'Ask concierge about sizing, fits, shipping, fabrics...'
                    }
                    className="flex-1 bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-850 px-4 py-3 rounded-full text-xs text-zinc-900 dark:text-zinc-100 outline-none focus:border-zinc-300 dark:focus:border-zinc-700"
                  />

                  <button
                    type="submit"
                    disabled={isRecipientBlocked}
                    className="p-3 rounded-full bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 hover:scale-105 transition-transform cursor-pointer shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>

              </div>
            </>
          ) : (
            <EmptyState
              title="Concierge Chat Workspace"
              description="Select a boutique concierge conversation from the side inbox to request tailored measurements, custom material restocks, or dispatch proofs."
              icon={<MessageSquare className="w-10 h-10 text-zinc-300 dark:text-zinc-800" />}
            />
          )}
        </Card>

        {/* --- DYNAMIC TRANSITIONAL MODAL: REPORT CONVERSATION/MESSAGE --- */}
        {isReportModalOpen && (
          <div className="absolute inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            <Card className="max-w-md w-full p-6 text-left space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-lg font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-rose-500" /> Audit Report Request
                </h3>
                <button onClick={() => setIsReportModalOpen(false)} className="p-1.5 hover:scale-105">
                  <X className="w-4 h-4 text-zinc-400" />
                </button>
              </div>
              
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-400">Report Subject ID</label>
                  <p className="text-xs font-mono font-bold text-zinc-500 bg-zinc-50 dark:bg-zinc-900 p-2 rounded-lg truncate">
                    {reportTargetId} ({reportTargetType.toUpperCase()})
                  </p>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-400">Reason for audit</label>
                  <select
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 px-3 py-2 rounded-lg text-xs"
                  >
                    <option value="Spam">Spam/Unsolicited promos</option>
                    <option value="Fake products">Counterfeit/Fake products claim</option>
                    <option value="Harassment">Aggressive behavior/Harassment</option>
                    <option value="Offensive content">Inappropriate language/Media</option>
                    <option value="Scam">Scam/Phishing/Off-platform payment risk</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-400">Claims details</label>
                  <textarea
                    value={reportDetails}
                    onChange={(e) => setReportDetails(e.target.value)}
                    placeholder="Provide exact quotes, context, or transaction timestamps for administrative auditing..."
                    className="w-full h-24 bg-zinc-50 dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 px-3 py-2 rounded-lg text-xs outline-none focus:border-zinc-400"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <Button fullWidth variant="outline" onClick={() => setIsReportModalOpen(false)}>
                  Cancel
                </Button>
                <Button fullWidth onClick={handleSubmitReport} className="bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 font-bold">
                  File Report
                </Button>
              </div>
            </Card>
          </div>
        )}

      </div>
    );
  }

  // 4. NOTIFICATIONS CENTER
  if (activePage === 'notifications') {
    return (
      <div className="space-y-6 select-none text-left max-w-2xl mx-auto">
        <div className="flex justify-between items-center">
          <h2 className="font-serif text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">Alerts Hub</h2>
          {notifications.length > 0 && (
            <button
              onClick={() => {
                clearAllNotifications();
                showNotification('Cleared all notifications', 'info');
              }}
              className="text-xs font-bold text-rose-500 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" /> Clear All
            </button>
          )}
        </div>

        {notifications.length > 0 ? (
          <div className="space-y-3.5">
            {notifications.map((n) => (
              <Card
                key={n.id}
                onClick={() => markNotificationAsRead(n.id)}
                className={`p-4 flex gap-4 hover:shadow-md transition-shadow cursor-pointer border ${
                  n.isRead ? 'border-zinc-50 dark:border-zinc-900/40 bg-white/70 opacity-75' : 'border-zinc-150 dark:border-zinc-800 bg-white'
                }`}
              >
                <div className="shrink-0 mt-0.5">
                  <div className={`p-2.5 rounded-full ${
                    n.type === 'order' ? 'bg-amber-50 text-amber-600 dark:bg-amber-950/30' : 'bg-zinc-50 text-zinc-600 dark:bg-zinc-900'
                  }`}>
                    <Bell className="w-4 h-4" />
                  </div>
                </div>
                
                <div className="flex-1 text-left min-w-0 space-y-0.5">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-zinc-900 dark:text-white">{n.title}</h4>
                    <span className="text-[9px] font-mono text-zinc-400">
                      {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium leading-relaxed">
                    {n.message}
                  </p>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <EmptyState
            title="Sleek and quiet"
            description="You don't have any push alerts, sales reports, or system announcements."
          />
        )}
      </div>
    );
  }

  // 5. SHOPPER PROFILE (Wishlist, Saved, Following, Profile Edit)
  if (activePage === 'profile') {
    const wishlistedProducts = products.filter((p) => wishlistedProductIds.includes(p.id));
    const savedProducts = products.filter((p) => savedProductIds.includes(p.id));
    const followedBoutiques = boutiques.filter((b) => followedBoutiqueIds.includes(b.id));

    const handleProfileSave = (e: React.FormEvent) => {
      e.preventDefault();
      showNotification('Profile information saved!', 'success');
      setProfileTab('wishlist');
    };

    return (
      <div className="space-y-8 select-none text-left max-w-4xl mx-auto">
        {/* Profile Premium Card */}
        <Card className="p-6 md:p-8 rounded-[32px] bg-gradient-to-tr from-zinc-50 to-zinc-100/50 dark:from-zinc-900 dark:to-zinc-950">
          <div className="flex flex-col md:flex-row gap-6 items-center justify-between">
            <div className="flex flex-col md:flex-row items-center gap-4 text-center md:text-left">
              <div className="relative group">
                <Avatar src={user?.avatar} name={user?.name || 'Shopper'} size="xl" className="ring-4 ring-white dark:ring-zinc-800" />
                <button className="absolute bottom-0 right-0 p-2 rounded-full bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 shadow-md hover:scale-105 transition-transform cursor-pointer">
                  <Camera className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="space-y-1">
                <div className="flex items-center justify-center md:justify-start gap-2">
                  <h2 className="font-serif text-2xl font-bold text-zinc-900 dark:text-white">{user?.name || 'Alex Rivera'}</h2>
                  <Badge variant="neutral">Shopper</Badge>
                </div>
                <p className="text-xs font-semibold text-zinc-400">{user?.email || 'alex@example.com'}</p>
                <p className="text-3xs font-mono text-zinc-400 uppercase tracking-widest">{user?.phone || '+1 (555) 019-2834'}</p>
              </div>
            </div>

            <Button variant="outline" size="sm" onClick={() => setProfileTab('edit')}>
              Edit Details
            </Button>
          </div>
        </Card>

        {/* Tab Selection */}
        <div className="flex gap-2.5 border-b border-zinc-100 dark:border-zinc-900/60 pb-px">
          {(['wishlist', 'saved', 'collections', 'following', 'edit'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setProfileTab(tab)}
              className={`px-4 py-2.5 text-xs font-bold uppercase tracking-wider transition-all border-b-2 cursor-pointer ${
                profileTab === tab
                  ? 'border-zinc-900 text-zinc-900 dark:border-white dark:text-white font-extrabold'
                  : 'border-transparent text-zinc-400 hover:text-zinc-700 dark:text-zinc-500'
              }`}
            >
              {tab === 'wishlist' && `My Wishlist (${wishlistedProducts.length})`}
              {tab === 'saved' && `Saved Items (${savedProducts.length})`}
              {tab === 'collections' && `Saved Collections (${collections.filter(c => savedCollectionIds.includes(c.id)).length})`}
              {tab === 'following' && `Followed Boutiques (${followedBoutiques.length})`}
              {tab === 'edit' && 'Edit Profile'}
            </button>
          ))}
        </div>

        {/* Tab Contents */}
        <AnimatePresence mode="wait">
          {profileTab === 'wishlist' && (
            <motion.div
              key="wishlist"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              {wishlistedProducts.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                  {wishlistedProducts.map((product) => (
                    <div key={product.id} className="group relative text-left">
                      <div className="relative aspect-[3/4] bg-zinc-100 dark:bg-zinc-900 rounded-3xl overflow-hidden mb-3">
                        <img
                          src={product.images[0]}
                          alt={product.name}
                          onClick={() => viewProductDetails(product.id)}
                          className="w-full h-full object-cover cursor-pointer"
                          referrerPolicy="no-referrer"
                        />
                        <button
                          onClick={() => {
                            toggleWishlist(product.id);
                            showNotification('Removed from Wishlist', 'info');
                          }}
                          className="absolute top-4 right-4 p-2 rounded-full bg-white/85 text-zinc-600"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                        </button>
                      </div>
                      <div onClick={() => viewProductDetails(product.id)} className="cursor-pointer text-left pl-1">
                        <span className="text-[10px] font-extrabold text-zinc-400 uppercase tracking-widest">{product.boutiqueName}</span>
                        <h4 className="text-xs font-bold text-zinc-900 dark:text-white truncate">{product.name}</h4>
                        <span className="text-xs font-bold text-zinc-900 dark:text-white">${product.price}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState
                  title="Your Wishlist is empty"
                  description="Save articles of clothing or items of jewelry by hearting them on the design feed."
                  actionText="Explore Feed"
                  onAction={() => setActivePage('home')}
                />
              )}
            </motion.div>
          )}

          {profileTab === 'saved' && (
            <motion.div
              key="saved"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              {savedProducts.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                  {savedProducts.map((product) => (
                    <div key={product.id} className="group relative text-left">
                      <div className="relative aspect-[3/4] bg-zinc-100 dark:bg-zinc-900 rounded-3xl overflow-hidden mb-3">
                        <img
                          src={product.images[0]}
                          alt={product.name}
                          onClick={() => viewProductDetails(product.id)}
                          className="w-full h-full object-cover cursor-pointer"
                          referrerPolicy="no-referrer"
                        />
                        <button
                          onClick={() => {
                            toggleSaveProduct(product.id);
                            showNotification('Unsaved product', 'info');
                          }}
                          className="absolute top-4 right-4 p-2 rounded-full bg-white/85 text-zinc-600"
                        >
                          <Bookmark className="w-3.5 h-3.5 text-zinc-900 fill-zinc-900" />
                        </button>
                      </div>
                      <div onClick={() => viewProductDetails(product.id)} className="cursor-pointer text-left pl-1">
                        <span className="text-[10px] font-extrabold text-zinc-400 uppercase tracking-widest">{product.boutiqueName}</span>
                        <h4 className="text-xs font-bold text-zinc-900 dark:text-white truncate">{product.name}</h4>
                        <span className="text-xs font-bold text-zinc-900 dark:text-white">${product.price}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState
                  title="No saved items"
                  description="Keep products bookmarked for active reference and review."
                  actionText="Discover catalog"
                  onAction={() => setActivePage('discover')}
                />
              )}
            </motion.div>
          )}

          {profileTab === 'collections' && (
            <motion.div
              key="collections"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              {(() => {
                const savedCollections = collections.filter(c => savedCollectionIds.includes(c.id));
                if (savedCollections.length > 0) {
                  return (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      {savedCollections.map((col) => {
                        const boutique = boutiques.find(b => b.id === col.boutiqueId);
                        return (
                          <div 
                            key={col.id} 
                            onClick={() => {
                              setSelectedCollectionId(col.id);
                              setActivePage('collection_detail');
                            }}
                            className="group relative cursor-pointer overflow-hidden rounded-[24px] border border-zinc-100 dark:border-zinc-850 bg-white dark:bg-zinc-900 shadow-sm hover:shadow-md transition-all text-left"
                          >
                            <div className="relative aspect-video w-full overflow-hidden bg-zinc-100 dark:bg-zinc-950">
                              <img
                                src={col.coverImage}
                                alt={col.name}
                                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-103"
                                referrerPolicy="no-referrer"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent pointer-events-none" />
                              
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleSaveCollection(col.id);
                                  showNotification('Removed from Saved Collections', 'info');
                                }}
                                className="absolute top-4 right-4 p-2 rounded-full bg-white/90 text-zinc-900 hover:bg-white transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                              </button>
                              
                              <div className="absolute bottom-4 left-4 text-white">
                                <span className="text-[9px] font-extrabold uppercase tracking-widest bg-black/40 backdrop-blur-sm px-2 py-0.5 rounded-full">
                                  {col.productIds.length} {col.productIds.length === 1 ? 'Design' : 'Designs'}
                                </span>
                              </div>
                            </div>
                            
                            <div className="p-4 space-y-1">
                              <span className="text-[9px] font-extrabold uppercase tracking-widest text-zinc-400">
                                {boutique?.name || 'Independent Boutique'}
                              </span>
                              <h4 className="text-sm font-bold text-zinc-900 dark:text-white truncate">
                                {col.name}
                              </h4>
                              <p className="text-xs text-zinc-400 line-clamp-2">
                                {col.description}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                }
                return (
                  <EmptyState
                    title="No saved collections"
                    description="Save curated boutique design groupings to review them later."
                    actionText="Search Collections"
                    onAction={() => {
                      setSearchQuery('');
                      setActivePage('search');
                    }}
                  />
                );
              })()}
            </motion.div>
          )}

          {profileTab === 'following' && (
            <motion.div
              key="following"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              {followedBoutiques.length > 0 ? (
                followedBoutiques.map((btq) => (
                  <Card key={btq.id} className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3 min-w-0" onClick={() => viewBoutiqueProfile(btq.id)}>
                      <Avatar src={btq.logo} name={btq.name} size="md" className="cursor-pointer" />
                      <div className="text-left leading-tight min-w-0">
                        <h4 className="text-xs font-bold text-zinc-900 dark:text-white cursor-pointer truncate hover:underline">{btq.name}</h4>
                        <p className="text-[10px] font-semibold text-zinc-400">{btq.handle}</p>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        toggleFollowBoutique(btq.id);
                        showNotification(`Unfollowed ${btq.name}`, 'info');
                      }}
                    >
                      Leave
                    </Button>
                  </Card>
                ))
              ) : (
                <div className="col-span-full">
                  <EmptyState
                    title="You aren't following any boutiques"
                    description="Follow exclusive boutiques to keep updated with design catalog stories and drops."
                  />
                </div>
              )}
            </motion.div>
          )}

          {profileTab === 'edit' && (
            <motion.form
              key="edit"
              onSubmit={handleProfileSave}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="max-w-md space-y-4"
            >
              <Input
                label="Full Name"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                icon={<UserIcon className="w-4 h-4" />}
                required
              />
              <Input
                label="Email address"
                value={editEmail}
                onChange={(e) => setEditEmail(e.target.value)}
                icon={<Mail className="w-4 h-4" />}
                required
              />
              <Input
                label="Verified Phone number"
                value={editPhone}
                onChange={(e) => setEditPhone(e.target.value)}
                icon={<Smartphone className="w-4 h-4" />}
                required
                disabled
              />
              <div className="pt-2">
                <Button fullWidth type="submit">
                  Save Changes
                </Button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // 6. DETAILED SETTINGS SCREEN
  if (activePage === 'settings') {
    return (
      <div className="max-w-2xl mx-auto select-none text-left space-y-6">
        <h2 className="font-serif text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">Settings Portal</h2>

        {/* Settings options card */}
        <div className="space-y-4">
          <Card className="divide-y divide-zinc-50 dark:divide-zinc-800/60 overflow-hidden">
            {/* Theme Selector Toggle */}
            <div className="p-4 flex items-center justify-between">
              <div className="text-left space-y-0.5">
                <h4 className="text-xs font-bold text-zinc-900 dark:text-white">Visual appearance</h4>
                <p className="text-[10px] font-semibold text-zinc-400">Toggle between Light Theme and dark cosmetic shades.</p>
              </div>
              <div className="scale-110">
                <ThemeToggle />
              </div>
            </div>

            {/* Language Selector */}
            <div className="p-4 flex items-center justify-between">
              <div className="text-left space-y-0.5">
                <h4 className="text-xs font-bold text-zinc-900 dark:text-white">Market Language</h4>
                <p className="text-[10px] font-semibold text-zinc-400">Choose translation catalog language.</p>
              </div>
              <select
                value={settings.language}
                onChange={(e) => {
                  updateSettings({ language: e.target.value });
                  showNotification(`Language set to ${e.target.value}`, 'success');
                }}
                className="bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-xl text-xs font-bold px-3 py-1.5 outline-none cursor-pointer"
              >
                <option value="English">English</option>
                <option value="French">French</option>
                <option value="Italian">Italian</option>
                <option value="Spanish">Spanish</option>
              </select>
            </div>

            {/* Push Notifications Toggle */}
            <div className="p-4 flex items-center justify-between">
              <div className="text-left space-y-0.5">
                <h4 className="text-xs font-bold text-zinc-900 dark:text-white">Push Alert Dispatch</h4>
                <p className="text-[10px] font-semibold text-zinc-400">Receive order, story, and promo alert notifications.</p>
              </div>
              <input
                type="checkbox"
                checked={settings.notificationsEnabled}
                onChange={(e) => {
                  updateSettings({ notificationsEnabled: e.target.checked });
                  showNotification(
                    e.target.checked ? 'Push notifications enabled' : 'Push notifications silenced',
                    'info'
                  );
                }}
                className="w-4 h-4 accent-zinc-900 cursor-pointer"
              />
            </div>

            {/* Privacy Setting Account private */}
            <div className="p-4 flex items-center justify-between">
              <div className="text-left space-y-0.5">
                <h4 className="text-xs font-bold text-zinc-900 dark:text-white">Private Shopper Profile</h4>
                <p className="text-[10px] font-semibold text-zinc-400">Prevent other shoppers from viewing your wishlists.</p>
              </div>
              <input
                type="checkbox"
                checked={settings.privacyAccountPrivate}
                onChange={(e) => {
                  updateSettings({ privacyAccountPrivate: e.target.checked });
                  showNotification(
                    e.target.checked ? 'Your profile is now private' : 'Your profile is now public',
                    'success'
                  );
                }}
                className="w-4 h-4 accent-zinc-900 cursor-pointer"
              />
            </div>

            {/* Security two factor */}
            <div className="p-4 flex items-center justify-between">
              <div className="text-left space-y-0.5">
                <h4 className="text-xs font-bold text-zinc-900 dark:text-white">Two-Factor OTP Security</h4>
                <p className="text-[10px] font-semibold text-zinc-400">Request mobile OTP on every account login access.</p>
              </div>
              <input
                type="checkbox"
                checked={settings.securityTwoFactor}
                onChange={(e) => {
                  updateSettings({ securityTwoFactor: e.target.checked });
                  showNotification(
                    e.target.checked ? 'Two-Factor enabled!' : 'Two-Factor disabled',
                    'info'
                  );
                }}
                className="w-4 h-4 accent-zinc-900 cursor-pointer"
              />
            </div>
          </Card>

          {/* Help card */}
          <Card className="p-4 divide-y divide-zinc-50 dark:divide-zinc-800/60 overflow-hidden">
            <div className="pb-3 flex items-center gap-3">
              <HelpCircle className="w-5 h-5 text-zinc-400" />
              <div className="text-left leading-tight">
                <h4 className="text-xs font-bold text-zinc-900 dark:text-white">Shopper Support & Help Center</h4>
                <p className="text-[10px] font-semibold text-zinc-400">View safety FAQs or email store concierge.</p>
              </div>
            </div>
            <div className="pt-3 flex gap-2 justify-end">
              <Button variant="outline" size="sm" onClick={() => showNotification('Help ticket initialized.', 'success')}>
                Contact concierge
              </Button>
            </div>
          </Card>

          {/* Core Sandbox Exit Button */}
          <Button fullWidth variant="danger" size="md" onClick={logout} className="gap-2 font-bold font-sans uppercase tracking-widest text-xs">
            <span>Sign Out Session</span>
          </Button>
        </div>
      </div>
    );
  }

  // --- CURATED COLLECTION DETAIL SUB PAGE ---
  if (activePage === 'collection_detail' && selectedCollectionId) {
    const collection = collections.find((c) => c.id === selectedCollectionId);
    if (!collection) {
      return (
        <div className="p-8">
          <ErrorState 
            title="Collection Not Found" 
            description="The curation you are trying to view does not exist or has been archived."
            onAction={() => setActivePage('search')}
          />
        </div>
      );
    }

    const boutique = boutiques.find((b) => b.id === collection.boutiqueId);
    const colProducts = products.filter((p) => collection.productIds.includes(p.id));
    const isCollectionSaved = savedCollectionIds.includes(collection.id);

    return (
      <div className="space-y-8 select-none text-left animate-fadeIn max-w-4xl mx-auto">
        {/* Navigation Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setActivePage(collectionBackPage || 'search');
              }}
              className="p-2 rounded-full bg-zinc-105 dark:bg-zinc-900 text-zinc-500 hover:text-zinc-950 dark:hover:text-white transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="text-left leading-tight">
              <span className="text-[9px] font-extrabold uppercase tracking-widest text-zinc-400">Curated Curation</span>
              <h2 className="font-serif text-lg font-bold tracking-tight text-zinc-900 dark:text-white truncate max-w-[200px] sm:max-w-xs">{collection.name}</h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Save/Favorite button */}
            <button
              onClick={() => {
                toggleSaveCollection(collection.id);
                showNotification(isCollectionSaved ? 'Collection removed from saved' : 'Collection saved to favorites!', isCollectionSaved ? 'info' : 'success');
              }}
              className="p-2.5 rounded-full border border-zinc-105 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 hover:border-zinc-300 transition-all cursor-pointer"
            >
              <Heart className={`w-4 h-4 ${isCollectionSaved ? 'fill-rose-500 text-rose-500 border-none' : ''}`} />
            </button>

            {/* Share button */}
            <button
              onClick={() => {
                showNotification('Collection link copied to clipboard!', 'success');
              }}
              className="p-2.5 rounded-full border border-zinc-105 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 hover:border-zinc-300 transition-all cursor-pointer"
            >
              <Share2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Hero banner cover */}
        <div className="relative h-[220px] sm:h-[300px] w-full rounded-[32px] overflow-hidden bg-zinc-100 dark:bg-zinc-900 shadow-sm border border-zinc-100 dark:border-zinc-850">
          <img
            src={collection.coverImage}
            alt={collection.name}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />
          
          <div className="absolute bottom-6 left-6 right-6 text-white space-y-2">
            <div className="flex items-center gap-2" onClick={() => {
              if (boutique) {
                viewBoutiqueProfile(boutique.id);
              }
            }}>
              <Avatar src={boutique?.logo} name={boutique?.name} size="xs" className="border border-white/20 cursor-pointer" />
              <span className="text-xs font-bold text-white/90 hover:underline cursor-pointer">{boutique?.name}</span>
            </div>
            
            <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight">{collection.name}</h1>
            <p className="text-xs text-zinc-200 font-medium leading-relaxed max-w-xl">{collection.description}</p>
          </div>
        </div>

        {/* Curation products list */}
        <div className="space-y-4">
          <div className="flex justify-between items-baseline border-b border-zinc-100 dark:border-zinc-900 pb-2">
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-zinc-400">
              Curated Silhouette Designs ({colProducts.length})
            </h3>
            <span className="text-[10px] font-mono text-zinc-400">CURATED: {new Date(collection.createdAt).toLocaleDateString()}</span>
          </div>

          {colProducts.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {colProducts.map((product) => {
                const isProductWishlisted = wishlistedProductIds.includes(product.id);
                return (
                  <div key={product.id} className="group relative text-left">
                    <div className="relative aspect-[3/4] bg-zinc-100 dark:bg-zinc-900 rounded-3xl overflow-hidden mb-2.5 border border-zinc-100 dark:border-zinc-850">
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        onClick={() => viewProductDetails(product.id)}
                        className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500 cursor-pointer"
                        referrerPolicy="no-referrer"
                      />
                      <button
                        onClick={() => {
                          toggleWishlist(product.id);
                          showNotification(isProductWishlisted ? 'Removed from Wishlist' : 'Saved to Wishlist!', isProductWishlisted ? 'info' : 'success');
                        }}
                        className="absolute top-3.5 right-3.5 p-1.5 rounded-full bg-white/80 dark:bg-zinc-900/80 text-zinc-600 dark:text-zinc-300 transition-colors shadow-sm cursor-pointer"
                      >
                        <Heart className={`w-3 h-3 ${isProductWishlisted ? 'fill-rose-500 text-rose-500' : ''}`} />
                      </button>
                    </div>
                    <div onClick={() => viewProductDetails(product.id)} className="cursor-pointer space-y-0.5 pl-1 leading-normal text-left">
                      <span className="text-[9px] font-extrabold uppercase tracking-widest text-zinc-400">{product.boutiqueName}</span>
                      <h4 className="text-xs font-bold text-zinc-900 dark:text-white group-hover:underline truncate text-left">{product.name}</h4>
                      <span className="text-xs font-bold text-zinc-900 dark:text-white text-left">${product.price}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyState
              title="This collection is empty"
              description="No designs have been curated in this collection yet. Check back soon!"
              actionText="Back to Boutique"
              onAction={() => {
                if (boutique) {
                  viewBoutiqueProfile(boutique.id);
                } else {
                  setActivePage('home');
                }
              }}
            />
          )}
        </div>
      </div>
    );
  }

  // 7. DETAILED PRODUCT PAGE
  if (activePage === 'product_detail' && selectedProductId) {
    const product = products.find((p) => p.id === selectedProductId);
    const isWishlisted = wishlistedProductIds.includes(selectedProductId);
    const isSaved = savedProductIds.includes(selectedProductId);

    if (!product) return <ErrorState title="Product Not Found" />;

    return (
      <div className="text-left select-none space-y-8">
        {/* Back control */}
        <button
          onClick={() => setActivePage('home')}
          className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-all cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Feed
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          {/* Images Gallery Block */}
          <div className="space-y-3">
            <div className="aspect-[3/4] bg-zinc-100 dark:bg-zinc-900 rounded-[32px] overflow-hidden relative border border-zinc-100 dark:border-zinc-900">
              <img
                src={product.images[activeImageIndex]}
                alt={product.name}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <button
                onClick={() => {
                  toggleWishlist(product.id);
                  showNotification(
                    isWishlisted ? 'Removed from Wishlist' : 'Saved to Wishlist!',
                    isWishlisted ? 'info' : 'success'
                  );
                }}
                className="absolute top-6 right-6 p-2.5 rounded-full bg-white/80 dark:bg-zinc-900/80 text-zinc-600 dark:text-zinc-300 backdrop-blur-xs shadow-sm hover:scale-105 transition-transform cursor-pointer"
              >
                <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-rose-500 text-rose-500' : ''}`} />
              </button>
            </div>

            {/* Thumbnail dots row */}
            {product.images.length > 1 && (
              <div className="flex gap-3">
                {product.images.map((img, idx) => (
                  <div
                    key={idx}
                    onClick={() => setActiveImageIndex(idx)}
                    className={`h-16 w-12 rounded-xl overflow-hidden cursor-pointer border-2 transition-all ${
                      idx === activeImageIndex ? 'border-zinc-900 dark:border-white scale-102' : 'border-transparent opacity-60'
                    }`}
                  >
                    <img src={img} alt="Thumb" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Context details block */}
          <div className="space-y-6">
            <div className="space-y-2">
              <span
                onClick={() => viewBoutiqueProfile(product.boutiqueId)}
                className="text-xs font-extrabold uppercase tracking-widest text-zinc-400 hover:underline cursor-pointer"
              >
                {product.boutiqueName}
              </span>
              <h1 className="font-serif text-3xl font-bold tracking-tight text-zinc-900 dark:text-white leading-tight">
                {product.name}
              </h1>
              <div className="flex items-center gap-3">
                <span className="text-xl font-bold text-zinc-900 dark:text-white">${product.price}</span>
                {product.originalPrice && (
                  <span className="text-sm font-medium text-zinc-400 line-through">${product.originalPrice}</span>
                )}
                {product.originalPrice && (
                  <Badge variant="warning">
                    {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}% off
                  </Badge>
                )}
              </div>
            </div>

            {/* Description details */}
            <p className="text-xs text-zinc-600 dark:text-zinc-400 font-medium leading-relaxed">
              {product.description}
            </p>

            {/* Colors select mockup */}
            <div className="space-y-2">
              <h4 className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-400 pl-1">Selected Color</h4>
              <div className="flex gap-2">
                {product.colors.map((color) => (
                  <button
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className={`px-4 py-2 border rounded-full text-xs font-semibold cursor-pointer transition-all ${
                      selectedColor === color
                        ? 'bg-zinc-900 border-zinc-900 text-white dark:bg-white dark:border-white dark:text-zinc-900'
                        : 'border-zinc-200 text-zinc-500 hover:border-zinc-400 dark:border-zinc-800'
                    }`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>

            {/* Sizes selection */}
            <div className="space-y-2">
              <h4 className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-400 pl-1">Choose size</h4>
              <div className="flex gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`h-10 w-10 border rounded-full flex items-center justify-center text-xs font-bold cursor-pointer transition-all ${
                      selectedSize === size
                        ? 'bg-zinc-900 border-zinc-900 text-white dark:bg-white dark:border-white dark:text-zinc-900'
                        : 'border-zinc-200 text-zinc-500 hover:border-zinc-400 dark:border-zinc-800'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Order/Wishlist Button Actions */}
            <div className="flex gap-3 pt-4 border-t border-zinc-100 dark:border-zinc-850">
              <Button
                onClick={() => {
                  if (!selectedSize || !selectedColor) {
                    showNotification('Please select size and color preference first', 'error');
                    return;
                  }
                  showNotification(`Added ${product.name} (Size: ${selectedSize}) to Bag!`, 'success');
                }}
                className="font-bold uppercase tracking-widest text-xs py-4 flex-1"
              >
                Add to Cart
              </Button>

              <Button
                variant="outline"
                onClick={() => {
                  const chatName = product.boutiqueName + ' Concierge';
                  const chatAvatar = boutiques.find(b => b.id === product.boutiqueId)?.logo || 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=150&q=80';
                  const chatId = createChat(product.boutiqueId, chatName, chatAvatar);
                  
                  setActiveChatId(chatId);
                  setActivePage('chat');
                  
                  setDraftProductCard({
                    id: product.id,
                    name: product.name,
                    price: product.price,
                    image: product.images[0],
                    boutiqueName: product.boutiqueName
                  });
                  setChatInput(`Hi, is the ${product.name} available in size ${selectedSize || 'S'}?`);
                }}
                className="font-bold uppercase tracking-widest text-xs py-4 flex-1 border-zinc-200 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-900"
              >
                Chat with Seller
              </Button>

              <button
                onClick={() => {
                  toggleSaveProduct(product.id);
                  showNotification(
                    isSaved ? 'Removed bookmark' : 'Bookmarked product details!',
                    'success'
                  );
                }}
                className={`p-4 rounded-full border border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 flex items-center justify-center cursor-pointer shrink-0`}
              >
                <Bookmark className={`w-4 h-4 text-zinc-700 dark:text-zinc-350 ${isSaved ? 'fill-zinc-900 dark:fill-zinc-350' : ''}`} />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 8. DETAILED BOUTIQUE PROFILE
  if (activePage === 'boutique_profile' && selectedBoutiqueId) {
    const btq = boutiques.find((b) => b.id === selectedBoutiqueId);
    if (!btq) return <ErrorState title="Boutique Not Found" />;

    const btqProducts = products.filter((p) => p.boutiqueId === selectedBoutiqueId && p.visibility !== 'hidden' && p.status !== 'draft' && p.status !== 'archived');
    const isFollowing = followedBoutiqueIds.includes(selectedBoutiqueId);

    // Dynamic rating calculation from the live review state list
    const currentBtqReviews = reviewsList.filter(r => r.boutiqueId === btq.id);
    const averageRating = currentBtqReviews.length > 0
      ? (currentBtqReviews.reduce((sum, r) => sum + r.rating, 0) / currentBtqReviews.length).toFixed(1)
      : btq.rating.toFixed(1);

    const btqCollections = collections.filter(c => c.boutiqueId === selectedBoutiqueId);
    const btqStories = stories.filter(s => s.boutiqueId === selectedBoutiqueId);

    const tabsList = [
      { id: 'products', label: 'Products', count: btqProducts.length },
      { id: 'about', label: 'About Brand' },
      { id: 'collections', label: 'Collections', count: btqCollections.length },
      { id: 'stories', label: 'Stories', count: btqStories.length },
      { id: 'reviews', label: 'Reviews', count: currentBtqReviews.length }
    ] as const;

    return (
      <div className="text-left select-none space-y-8">
        {/* Back link */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => setActivePage('home')}
            className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-all cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Discover
          </button>
          
          <span className="text-[10px] font-mono font-bold text-zinc-400">
            storia.app/boutique/{btq.handle.replace(/^@/, '')}
          </span>
        </div>

        {/* Banner Card */}
        <Card className="relative overflow-hidden rounded-[40px] border border-transparent bg-zinc-900">
          <div className="h-48 md:h-64 relative">
            <img src={btq.banner} alt={btq.name} className="w-full h-full object-cover opacity-40" referrerPolicy="no-referrer" />
            <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/20 to-transparent" />
          </div>

          <div className="p-6 md:p-8 relative z-10 -mt-16 flex flex-col md:flex-row justify-between items-start md:items-end gap-6 text-white">
            <div className="flex flex-col md:flex-row items-start md:items-end gap-4 text-left">
              <Avatar src={btq.logo} name={btq.name} size="xl" className="ring-4 ring-zinc-950" />
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h1 className="font-serif text-2xl md:text-3xl font-bold tracking-tight">{btq.name}</h1>
                  {btq.isVerified && <Badge variant="success">Verified</Badge>}
                </div>
                <p className="text-xs text-zinc-300 font-semibold">{btq.handle}</p>
                <div className="flex items-center gap-4 text-xs font-semibold text-zinc-400 mt-2">
                  <span className="flex items-center gap-1 text-amber-500">
                    <Star className="w-3.5 h-3.5 fill-amber-500" /> {averageRating} rating
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" /> {(btq.followersCount / 1000).toFixed(1)}k Followers
                  </span>
                </div>
              </div>
            </div>

            <Button
              variant={isFollowing ? 'secondary' : 'primary'}
              size="sm"
              onClick={() => {
                toggleFollowBoutique(btq.id);
                showNotification(
                  isFollowing ? `Unfollowed ${btq.name}` : `Following ${btq.name}!`,
                  'success'
                );
              }}
              className="px-6 py-2.5 text-xs font-bold uppercase tracking-widest"
            >
              {isFollowing ? 'Joined Circle' : 'Join Circle'}
            </Button>
          </div>
        </Card>

        {/* Tab Selection */}
        <div className="flex border-b border-zinc-150 dark:border-zinc-800 pb-px gap-4 md:gap-8 overflow-x-auto scrollbar-none">
          {tabsList.map((tab) => {
            const isActive = boutiqueTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setBoutiqueTab(tab.id)}
                className={`py-3 relative text-xs md:text-sm font-bold uppercase tracking-widest whitespace-nowrap cursor-pointer transition-colors ${
                  isActive ? 'text-zinc-900 dark:text-white' : 'text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200'
                }`}
              >
                {tab.label}
                {'count' in tab && tab.count !== undefined && (
                  <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-[10px] text-zinc-500 font-bold">
                    {tab.count}
                  </span>
                )}
                {isActive && (
                  <motion.div
                    layoutId="activeBoutiqueTabLine"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-zinc-900 dark:bg-white"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Tab Content Display Area */}
        <AnimatePresence mode="wait">
          <motion.div
            key={boutiqueTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="space-y-6"
          >
            {/* 1. PRODUCTS TAB */}
            {boutiqueTab === 'products' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="text-xs font-extrabold uppercase tracking-widest text-zinc-400 pl-1">
                    Signature Collection ({btqProducts.length})
                  </h3>
                </div>
                {btqProducts.length > 0 ? (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                    {btqProducts.map((product) => {
                      const isWishlisted = wishlistedProductIds.includes(product.id);
                      return (
                        <div key={product.id} className="group relative text-left">
                          <div className="relative aspect-[3/4] bg-zinc-50 dark:bg-zinc-900 rounded-3xl overflow-hidden mb-3 border border-zinc-100 dark:border-zinc-800">
                            <img
                              src={product.images[0]}
                              alt={product.name}
                              onClick={() => viewProductDetails(product.id)}
                              className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500 cursor-pointer"
                              referrerPolicy="no-referrer"
                            />
                            <button
                              onClick={() => {
                                toggleWishlist(product.id);
                                showNotification(isWishlisted ? 'Removed from wishlist' : 'Added to wishlist!', 'success');
                              }}
                              className="absolute top-4 right-4 p-2.5 rounded-full bg-white/90 dark:bg-zinc-900/90 text-zinc-600 hover:text-rose-500 hover:scale-105 transition-all cursor-pointer shadow-xs"
                            >
                              <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-rose-500 text-rose-500' : ''}`} />
                            </button>
                            {product.stock <= 5 && (
                              <div className="absolute bottom-3 left-3 px-2 py-1 rounded-md bg-rose-500 text-white text-[8px] font-bold uppercase tracking-widest">
                                Low Stock
                              </div>
                            )}
                          </div>
                          <div 
                            onClick={() => viewProductDetails(product.id)} 
                            className="cursor-pointer text-left pl-1 space-y-0.5"
                          >
                            <span className="text-[10px] font-extrabold text-zinc-400 uppercase tracking-wider">{product.brand}</span>
                            <h4 className="text-xs font-bold text-zinc-900 dark:text-white group-hover:underline truncate">{product.name}</h4>
                            <span className="text-xs font-black text-zinc-900 dark:text-white">${product.price}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <EmptyState title="No designs listed" description="This boutique hasn't cataloged any items yet." />
                )}
              </div>
            )}

            {/* 2. ABOUT TAB */}
            {boutiqueTab === 'about' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Story/Dossier */}
                <div className="md:col-span-2 space-y-6">
                  <Card className="p-6 text-left space-y-4 rounded-3xl">
                    <h3 className="text-xs font-extrabold uppercase tracking-widest text-zinc-400">Brand Manifesto</h3>
                    <p className="font-serif text-sm md:text-base text-zinc-700 dark:text-zinc-300 leading-relaxed italic pl-3 border-l-2 border-zinc-900 dark:border-white">
                      "{btq.description}"
                    </p>
                    
                    <div className="space-y-2 pt-2 text-left">
                      <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-zinc-400">Atelier Heritage</h4>
                      <p className="text-xs text-zinc-500 leading-relaxed">
                        Founded on the principles of sustainability, structural alignment, and premium luxury. Every piece is designed to tell a narrative of craftsmanship, meticulously constructed using ethically-sourced textiles.
                      </p>
                    </div>
                  </Card>

                  {/* Boutique Location Map (Phase 6) */}
                  {btq.gpsCoordinates && (
                    <Card className="p-6 text-left space-y-4 rounded-3xl overflow-hidden flex flex-col border border-zinc-150 dark:border-zinc-800">
                      <div className="flex items-center justify-between">
                        <div className="text-left space-y-0.5">
                          <h3 className="text-xs font-extrabold uppercase tracking-widest text-zinc-400">Physical Store Location</h3>
                          <p className="text-[10px] font-semibold text-zinc-400">Visit our physical showroom to experience bespoke fittings and curation</p>
                        </div>
                        <Badge variant="success">✓ Live Showroom</Badge>
                      </div>

                      <div className="h-[280px] w-full rounded-2xl overflow-hidden relative border border-zinc-150 dark:border-zinc-850 shadow-inner">
                        <BoutiqueMap 
                          mode="single_boutique"
                          selectedBoutique={btq}
                          onViewNearbyAll={() => {
                            setActivePage('boutique_discovery');
                            setBoutiqueViewMode('map');
                            showNotification('Viewing nearby boutiques map', 'info');
                          }}
                        />
                      </div>
                    </Card>
                  )}
                </div>

                {/* Details */}
                <div className="space-y-6">
                  {/* Logistics Card */}
                  <Card className="p-5 text-left space-y-4 rounded-3xl">
                    <h3 className="text-xs font-extrabold uppercase tracking-widest text-zinc-400">Boutique Details</h3>
                    <div className="space-y-3.5 pt-1 text-xs">
                      <div className="space-y-1">
                        <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide">Physical Address</span>
                        <p className="font-semibold text-zinc-800 dark:text-zinc-200">{btq.address || '24 Rue du Faubourg Saint-Honoré, Paris'}</p>
                      </div>
                      <div className="space-y-1">
                        <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide">Business Hours</span>
                        <p className="font-semibold text-zinc-800 dark:text-zinc-200">{btq.businessHours || 'Mon - Sat: 10:00 - 19:00'}</p>
                      </div>
                      {btq.contactEmail && (
                        <div className="space-y-1">
                          <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide">Email Concierge</span>
                          <p className="font-semibold text-zinc-800 dark:text-zinc-200">{btq.contactEmail}</p>
                        </div>
                      )}
                      {btq.contactPhone && (
                        <div className="space-y-1">
                          <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide">Direct Line</span>
                          <p className="font-semibold text-zinc-800 dark:text-zinc-200">{btq.contactPhone}</p>
                        </div>
                      )}
                      {btq.gpsCoordinates && (
                        <div className="space-y-1">
                          <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide">GPS Coordinates</span>
                          <p className="font-mono text-[10px] font-semibold text-zinc-500">Lat: {btq.gpsCoordinates.lat}, Lng: {btq.gpsCoordinates.lng}</p>
                        </div>
                      )}
                    </div>
                  </Card>

                  {/* Social links card */}
                  <Card className="p-5 text-left space-y-4 rounded-3xl">
                    <h3 className="text-xs font-extrabold uppercase tracking-widest text-zinc-400">Official Channels</h3>
                    <div className="space-y-3 pt-1">
                      <div className="flex items-center justify-between text-xs font-bold text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white transition-colors">
                        <span className="flex items-center gap-2">
                          <Instagram className="w-4 h-4 text-zinc-400" /> Instagram
                        </span>
                        <span className="font-mono text-3xs font-semibold">@{btq.socialLinks?.instagram || 'atelier_noir_paris'}</span>
                      </div>
                      <div className="flex items-center justify-between text-xs font-bold text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white transition-colors">
                        <span className="flex items-center gap-2">
                          <Globe className="w-4 h-4 text-zinc-400" /> Web Flagship
                        </span>
                        <span className="font-mono text-3xs font-semibold">{btq.socialLinks?.website || 'atelier-noir.com'}</span>
                      </div>
                    </div>
                  </Card>
                </div>
              </div>
            )}

            {/* 3. COLLECTIONS TAB */}
            {boutiqueTab === 'collections' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-xs font-extrabold uppercase tracking-widest text-zinc-400 pl-1">Curated Lookbooks</h3>
                  <p className="text-xs text-zinc-400 mt-1 pl-1">Exclusively cataloged lookbooks and design series by {btq.name}</p>
                </div>

                {btqCollections.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {btqCollections.map((col) => {
                      const isCollectionSaved = savedCollectionIds.includes(col.id);
                      return (
                        <Card 
                          key={col.id} 
                          onClick={() => {
                            setCollectionBackPage('boutique_profile');
                            setSelectedCollectionId(col.id);
                            setActivePage('collection_detail');
                          }}
                          className="overflow-hidden group hoverEffect text-left rounded-3xl flex flex-col justify-between cursor-pointer"
                        >
                          <div>
                            <div className="aspect-video relative overflow-hidden bg-zinc-100 dark:bg-zinc-900">
                              <img src={col.coverImage} alt={col.name} className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500" referrerPolicy="no-referrer" />
                              
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleSaveCollection(col.id);
                                  showNotification(isCollectionSaved ? 'Collection removed from saved' : 'Collection saved to favorites!', isCollectionSaved ? 'info' : 'success');
                                }}
                                className="absolute top-3 right-3 p-2 rounded-full bg-white/90 text-zinc-900 hover:bg-white transition-colors"
                              >
                                <Heart className={`w-3 h-3 ${isCollectionSaved ? 'fill-rose-500 text-rose-500' : ''}`} />
                              </button>

                              <div className="absolute bottom-3 left-3 px-2 py-1 rounded-full bg-black/75 text-white text-[9px] font-extrabold uppercase tracking-widest pointer-events-none">
                                {col.productIds.length} {col.productIds.length === 1 ? 'Design' : 'Designs'}
                              </div>
                            </div>
                            <div className="p-5 space-y-2">
                              <h4 className="text-sm font-bold text-zinc-900 dark:text-white truncate">{col.name}</h4>
                              <p className="text-[11px] text-zinc-400 font-medium leading-relaxed line-clamp-3">{col.description}</p>
                            </div>
                          </div>
                          <div className="px-5 pb-5 pt-1 border-t border-zinc-50 dark:border-zinc-850/60 flex items-center justify-between">
                            <span className="text-[10px] font-extrabold uppercase text-zinc-400">View Lookbook</span>
                            <ChevronRight className="w-4 h-4 text-zinc-400 group-hover:translate-x-1 transition-transform" />
                          </div>
                        </Card>
                      );
                    })}
                  </div>
                ) : (
                  <EmptyState title="No Curations Yet" description={`${btq.name} hasn't compiled any curated design series yet.`} />
                )}
              </div>
            )}

            {/* 4. STORIES TAB */}
            {boutiqueTab === 'stories' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-xs font-extrabold uppercase tracking-widest text-zinc-400 pl-1">Boutique Stories</h3>
                  <p className="text-xs text-zinc-400 mt-1 pl-1">Behind-the-scenes insights, exclusive announcements, and temporary previews</p>
                </div>

                {btqStories.length > 0 ? (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    {btqStories.map((story) => (
                      <div
                        key={story.id}
                        onClick={() => {
                          const btqStoriesList = stories.filter(s => s.boutiqueId === selectedBoutiqueId);
                          const startingIndexInQueue = btqStoriesList.findIndex(s => s.id === story.id);
                          setStoryQueue(btqStoriesList);
                          setActiveStoryIndex(startingIndexInQueue !== -1 ? startingIndexInQueue : 0);
                          setStoryProgress(0);
                          viewStory(story.id);
                        }}
                        className="group aspect-[9/16] relative rounded-[28px] overflow-hidden bg-zinc-100 dark:bg-zinc-900 cursor-pointer hover:scale-[1.02] transition-all"
                      >
                        <img src={story.mediaUrl} alt={story.caption || 'Story'} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" referrerPolicy="no-referrer" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                        
                        <div className="absolute top-4 left-4">
                          <span className="px-2 py-0.5 bg-amber-500/80 backdrop-blur-md rounded-full text-white text-[8px] font-black uppercase tracking-widest">
                            {story.isViewed ? 'Viewed' : 'New Story'}
                          </span>
                        </div>

                        <div className="absolute bottom-4 left-4 right-4 text-left text-white space-y-1">
                          <p className="text-[10px] text-zinc-300 font-medium leading-relaxed truncate">{story.caption}</p>
                          <span className="text-[8px] font-mono text-white/50 block">
                            {(() => {
                              const diffMs = Date.now() - new Date(story.createdAt).getTime();
                              const diffMins = Math.floor(diffMs / 60000);
                              const diffHrs = Math.floor(diffMins / 60);
                              if (diffMins < 60) return `${Math.max(1, diffMins)}m ago`;
                              if (diffHrs < 24) return `${diffHrs}h ago`;
                              return 'Today';
                            })()}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <EmptyState title="No Active Stories" description={`${btq.name} does not have any active stories right now.`} />
                )}
              </div>
            )}

            {/* 5. REVIEWS TAB */}
            {boutiqueTab === 'reviews' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 text-left">
                {/* Score Summary Card */}
                <div className="space-y-6 text-left">
                  <Card className="p-6 text-left space-y-4 rounded-3xl">
                    <h3 className="text-xs font-extrabold uppercase tracking-widest text-zinc-400">Review Summary</h3>
                    <div className="flex items-center gap-4">
                      <h1 className="text-4xl md:text-5xl font-black font-sans text-zinc-900 dark:text-white">{averageRating}</h1>
                      <div>
                        <div className="flex text-amber-500 gap-0.5">
                          {Array.from({ length: 5 }).map((_, idx) => (
                            <Star
                              key={idx}
                              className={`w-4 h-4 ${
                                idx < Math.round(parseFloat(averageRating))
                                  ? 'fill-amber-500 text-amber-500'
                                  : 'text-zinc-200 dark:text-zinc-700'
                              }`}
                            />
                          ))}
                        </div>
                        <p className="text-xs text-zinc-400 font-semibold mt-1">Based on {currentBtqReviews.length} reviews</p>
                      </div>
                    </div>

                    {/* Dynamic star percentage meters */}
                    <div className="space-y-2 pt-2 text-xs">
                      {[
                        { stars: 5, pct: currentBtqReviews.filter(r => r.rating === 5).length / (currentBtqReviews.length || 1) * 100 },
                        { stars: 4, pct: currentBtqReviews.filter(r => r.rating === 4).length / (currentBtqReviews.length || 1) * 100 },
                        { stars: 3, pct: currentBtqReviews.filter(r => r.rating === 3).length / (currentBtqReviews.length || 1) * 100 },
                        { stars: 2, pct: currentBtqReviews.filter(r => r.rating === 2).length / (currentBtqReviews.length || 1) * 100 },
                        { stars: 1, pct: currentBtqReviews.filter(r => r.rating === 1).length / (currentBtqReviews.length || 1) * 100 }
                      ].map((meter) => (
                        <div key={meter.stars} className="flex items-center gap-3">
                          <span className="w-3 text-zinc-400 font-bold">{meter.stars}★</span>
                          <div className="flex-1 h-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                            <div className="h-full bg-zinc-900 dark:bg-white rounded-full" style={{ width: `${isNaN(meter.pct) ? 0 : meter.pct}%` }} />
                          </div>
                          <span className="w-8 text-right font-mono text-zinc-400 text-[10px]">{isNaN(meter.pct) ? 0 : Math.round(meter.pct)}%</span>
                        </div>
                      ))}
                    </div>
                  </Card>

                  {/* Create Review Form */}
                  <Card className="p-6 text-left space-y-4 rounded-3xl">
                    <h3 className="text-xs font-extrabold uppercase tracking-widest text-zinc-400">Share Your Experience</h3>
                    
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!newReviewAuthor.trim() || !newReviewText.trim()) {
                          showNotification('Please fill in both your name and review details.', 'error');
                          return;
                        }
                        const newId = `rev_${Date.now()}`;
                        setReviewsList(prev => [
                          ...prev,
                          {
                            id: newId,
                            boutiqueId: btq.id,
                            author: newReviewAuthor.trim(),
                            rating: newReviewRating,
                            text: newReviewText.trim(),
                            date: new Date().toISOString().split('T')[0]
                          }
                        ]);
                        setNewReviewAuthor('');
                        setNewReviewText('');
                        setNewReviewRating(5);
                        showNotification('Thank you! Your verified customer review is posted.', 'success');
                      }}
                      className="space-y-4"
                    >
                      <Input
                        label="Your Name"
                        placeholder="e.g. Marie Claire"
                        value={newReviewAuthor}
                        onChange={(e) => setNewReviewAuthor(e.target.value)}
                      />

                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 pl-1 uppercase tracking-wider">Rating</label>
                        <div className="flex gap-1.5 pl-1 text-amber-500">
                          {Array.from({ length: 5 }).map((_, idx) => (
                            <button
                              type="button"
                              key={idx}
                              onClick={() => setNewReviewRating(idx + 1)}
                              className="focus:outline-none hover:scale-110 transition-transform cursor-pointer"
                            >
                              <Star className={`w-6 h-6 ${idx < newReviewRating ? 'fill-amber-500 text-amber-500' : 'text-zinc-200 dark:text-zinc-700'}`} />
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 pl-1 uppercase tracking-wider">Review Comments</label>
                        <textarea
                          rows={3}
                          value={newReviewText}
                          onChange={(e) => setNewReviewText(e.target.value)}
                          placeholder="Tell us about the design quality, fit, and texture..."
                          className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 rounded-2xl text-xs outline-none focus:border-zinc-900 transition-all"
                        />
                      </div>

                      <Button type="submit" fullWidth>Submit Review</Button>
                    </form>
                  </Card>
                </div>

                {/* Review Feed list */}
                <div className="lg:col-span-2 space-y-4 text-left">
                  <h3 className="text-xs font-extrabold uppercase tracking-widest text-zinc-400 pl-1">
                    Customer Chronicles ({currentBtqReviews.length})
                  </h3>

                  {currentBtqReviews.length > 0 ? (
                    <div className="space-y-4">
                      {currentBtqReviews.map((rev) => (
                        <Card key={rev.id} className="p-6 text-left space-y-3 rounded-3xl hoverEffect">
                          <div className="flex justify-between items-start">
                            <div className="text-left">
                              <h4 className="text-xs font-bold text-zinc-900 dark:text-white">{rev.author}</h4>
                              <p className="text-[10px] text-zinc-400 font-semibold">{rev.date}</p>
                            </div>

                            <div className="flex text-amber-500">
                              {Array.from({ length: 5 }).map((_, idx) => (
                                <Star
                                  key={idx}
                                  className={`w-3.5 h-3.5 ${
                                    idx < rev.rating
                                      ? 'fill-amber-500 text-amber-500'
                                      : 'text-zinc-200 dark:text-zinc-700'
                                  }`}
                                />
                              ))}
                            </div>
                          </div>

                          <p className="text-xs text-zinc-600 dark:text-zinc-400 font-medium leading-relaxed pl-2 border-l border-zinc-100 dark:border-zinc-800 text-left">
                            {rev.text}
                          </p>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <EmptyState title="No customer reviews" description="Be the first verified customer to chronicle this boutique." />
                  )}
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    );
  }

  return null;
};
