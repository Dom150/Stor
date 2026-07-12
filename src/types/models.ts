/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'customer' | 'seller' | 'admin';

export interface Location {
  id: string;
  address: string;
  city: string;
  district?: string;
  country: string;
  postalCode: string;
  latitude?: number;
  longitude?: number;
}

export interface User {
  id: string;
  email: string;
  phone: string;
  name: string;
  avatar?: string;
  role: UserRole;
  createdAt: string;
  status: 'active' | 'suspended' | 'pending';
  boutiqueId?: string; // Links to a boutique if role is seller
  location?: Location;
}

export interface Seller {
  id: string;
  userId: string;
  boutiqueName: string;
  boutiqueId: string;
  bio?: string;
  rating: number;
  followersCount: number;
  isVerified: boolean;
  subscriptionType: 'free' | 'boutique_pro' | 'boutique_enterprise';
  stripeCustomerId?: string;
  joinedAt: string;
}

export interface Boutique {
  id: string;
  sellerId: string;
  name: string;
  handle: string; // unique, e.g., @chanel_boutique or username
  logo?: string;
  banner?: string;
  description?: string;
  address?: string;
  city?: string;
  district?: string;
  country?: string;
  postalCode?: string;
  location?: Location;
  rating: number;
  followersCount: number;
  followingCount: number;
  productsCount?: number;
  collectionsCount?: number;
  storyCount?: number;
  totalReviews: number;
  contactEmail?: string;
  contactPhone?: string;
  businessHours?: string;
  gpsCoordinates?: { lat: number; lng: number };
  socialLinks?: {
    instagram?: string;
    website?: string;
    tiktok?: string;
  };
  isVerified?: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
  approvalStatus?: 'pending' | 'approved' | 'rejected' | 'suspended';
  rejectionReason?: string;
  verificationPriority?: boolean;
  subscriptionExpiry?: string;
  nationalIdPhoto?: string;
  storefrontPhoto?: string;
  surroundingsPhoto?: string;
}

export interface Product {
  id: string;
  sellerId: string;
  boutiqueId: string;
  boutiqueName: string;
  name: string;
  description: string;
  caption?: string;
  categoryId: string;
  subcategoryId?: string;
  brand?: string;
  condition: 'new' | 'used';
  gender: 'men' | 'women' | 'kids' | 'unisex';
  ageGroup: 'adult' | 'teen' | 'kids' | 'infant';
  price: number;
  originalPrice?: number; // For discounts
  currency: string;
  stock: number;
  sku?: string;
  images: string[];
  videoUrl?: string;
  colors: string[]; // e.g., ['Black', 'Cream']
  sizes: string[]; // e.g., ['S', 'M', 'L']
  material?: string;
  tags: string[];
  visibility: 'public' | 'hidden';
  status: 'available' | 'out_of_stock' | 'draft' | 'archived';
  ratingsCount: number;
  averageRating: number;
  isAvailable: boolean; // For backward compatibility
  isFeatured?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  parentId?: string; // For subcategories
  name: string;
  slug: string;
  image?: string;
  isActive: boolean;
}

export interface Collection {
  id: string;
  boutiqueId: string;
  name: string;
  description?: string;
  coverImage: string;
  productIds: string[];
  isActive: boolean;
  createdAt: string;
}

export interface Story {
  id: string;
  boutiqueId: string;
  boutiqueName: string;
  boutiqueLogo?: string;
  mediaUrl: string;
  mediaType: 'image' | 'video';
  caption?: string;
  duration: number; // in seconds, e.g., 15
  viewsCount: number;
  isViewed?: boolean;
  createdAt: string;
  expiresAt: string;
}

export interface Chat {
  id: string;
  participants: string[]; // User IDs
  lastMessageId?: string;
  lastMessageText?: string;
  lastMessageTime?: string;
  unreadCount: number;
  chatName?: string; // Optional custom name
  chatAvatar?: string;
  isPinned?: boolean;
  isArchived?: boolean;
  isDeletedLocally?: boolean;
  blockedBy?: string[];
}

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  text: string;
  mediaUrl?: string;
  mediaUrls?: string[];
  mediaType?: 'image' | 'file';
  isRead: boolean;
  createdAt: string;
  replyToId?: string;
  replyToMessage?: {
    id: string;
    text: string;
    senderId: string;
  };
  productCard?: {
    id: string;
    name: string;
    price: number;
    image: string;
    boutiqueName: string;
  };
  status?: 'sending' | 'sent' | 'delivered' | 'read';
  reactions?: string[];
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'order' | 'social' | 'promo' | 'system';
  isRead: boolean;
  link?: string;
  createdAt: string;
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  rating: number;
  title?: string;
  comment: string;
  images?: string[];
  createdAt: string;
}

export interface Rating {
  id: string;
  rateableId: string; // Product or Boutique ID
  rateableType: 'product' | 'boutique';
  userId: string;
  value: number; // 1-5
  createdAt: string;
}

export interface Comment {
  id: string;
  storyId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  text: string;
  createdAt: string;
}

export interface Report {
  id: string;
  reporterId: string;
  reportedId: string;
  reportedType: 'user' | 'product' | 'boutique' | 'comment' | 'message' | 'conversation';
  reason: string;
  details?: string;
  status: 'pending' | 'resolved' | 'dismissed';
  createdAt: string;
}

export interface Subscription {
  id: string;
  sellerId: string;
  planId: 'boutique_pro' | 'boutique_enterprise';
  status: 'active' | 'cancelled' | 'expired';
  currentPeriodStart: string;
  currentPeriodEnd: string;
  amount: number;
  currency: string;
}

export interface Admin {
  id: string;
  userId: string;
  permissions: string[]; // e.g. ['users.read', 'sellers.verify', 'reports.resolve']
  auditLogsCount: number;
}

export interface Settings {
  userId: string;
  theme: 'light' | 'dark';
  language: string; // e.g. 'en'
  notificationsEnabled: boolean;
  emailNotifications: boolean;
  pushNotifications: boolean;
  privacyAccountPrivate: boolean;
  securityTwoFactor: boolean;
  currency: string; // e.g. 'USD', 'EUR', 'GBP'
}

export interface Invoice {
  id: string;
  transactionId: string;
  name: string;
  phone: string;
  email: string;
  amount: number;
  currency: string;
  paymentMethod: string;
  date: string;
  purpose: 'Subscription' | 'Priority Verification' | 'Boost Product' | 'Featured Boutique';
  targetId?: string; // Product ID or Boutique ID
}

export interface Promotion {
  id: string;
  sellerId: string;
  boutiqueId: string;
  type: 'boost_product' | 'featured_boutique';
  targetId: string; // Product ID or Boutique ID
  targetName: string; // Product or Boutique Name
  durationDays: number;
  amount: number;
  status: 'pending' | 'active' | 'rejected' | 'stopped';
  paymentMethod: string;
  createdAt: string;
  approvedAt?: string;
  expiresAt?: string;
}

