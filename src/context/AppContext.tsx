/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product, Category, Collection, Story, Chat, Message, Boutique, Settings, Notification, Report, Invoice, Promotion } from '../types/models';

interface AppContextType {
  products: Product[];
  categories: Category[];
  collections: Collection[];
  stories: Story[];
  boutiques: Boutique[];
  chats: Chat[];
  messages: { [chatId: string]: Message[] };
  wishlistedProductIds: string[];
  savedProductIds: string[];
  followedBoutiqueIds: string[];
  savedCollectionIds: string[];
  settings: Settings;
  notifications: Notification[];
  reports: Report[];
  blockedUserIds: string[];
  typingChats: { [chatId: string]: boolean };
  invoices: Invoice[];
  promotions: Promotion[];
  
  // State methods
  toggleWishlist: (productId: string) => void;
  toggleSaveProduct: (productId: string) => void;
  toggleFollowBoutique: (boutiqueId: string) => void;
  toggleSaveCollection: (collectionId: string) => void;
  sendChatMessage: (
    chatId: string,
    senderId: string,
    text: string,
    mediaUrls?: string[],
    replyToId?: string,
    productCard?: any
  ) => void;
  updateSettings: (updated: Partial<Settings>) => void;
  markNotificationAsRead: (id: string) => void;
  clearAllNotifications: () => void;
  addReport: (report: Omit<Report, 'id' | 'createdAt' | 'status'>) => void;
  resolveReport: (reportId: string) => void;
  toggleBlockUser: (userId: string) => void;
  isUserBlocked: (userId: string) => boolean;
  deleteMessage: (chatId: string, messageId: string) => void;
  addMessageReaction: (chatId: string, messageId: string, reaction: string) => void;
  togglePinChat: (chatId: string) => void;
  toggleArchiveChat: (chatId: string) => void;
  deleteChatLocally: (chatId: string) => void;
  createChat: (boutiqueId: string, chatName: string, chatAvatar: string) => string;
  addInvoice: (invoice: Omit<Invoice, 'id' | 'date'>) => void;
  addPromotion: (promotion: Omit<Promotion, 'id' | 'createdAt' | 'status'>) => void;
  updatePromotionStatus: (id: string, status: Promotion['status']) => void;
  renewSubscription: (boutiqueId: string, paymentMethod: string, amount: number) => void;
  
  // Product & Category mutations
  addProduct: (product: Product) => void;
  updateProduct: (id: string, updated: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  addCategory: (category: Category) => void;
  updateBoutique: (id: string, updated: Partial<Boutique>) => void;

  // Collection mutations
  addCollection: (collection: Collection) => void;
  updateCollection: (id: string, updated: Partial<Collection>) => void;
  deleteCollection: (id: string) => void;

  // Story mutations
  addStory: (story: Story) => void;
  deleteStory: (storyId: string) => void;
  viewStory: (storyId: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// High-quality mock data for fashion products, boutiques, stories, and chats
const MOCK_BOUTIQUES: Boutique[] = [
  {
    id: 'btq_1',
    sellerId: 'usr_seller_1',
    name: 'Atelier Noir',
    handle: 'atelier_noir',
    logo: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=150&q=80',
    banner: 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?auto=format&fit=crop&w=1200&q=80',
    description: 'High-end avant-garde minimalism, tailored wools, and structural luxury silhouettes designed in Paris.',
    rating: 4.9,
    followersCount: 14800,
    followingCount: 124,
    totalReviews: 184,
    contactEmail: 'concierge@ateliernoir.com',
    contactPhone: '+33 1 42 68 53 00',
    businessHours: 'Mon - Sat: 10:00 AM - 7:00 PM, Sun: Closed',
    address: '22 Place Vendôme, 75001 Paris, France',
    gpsCoordinates: { lat: 48.8675, lng: 2.3294 },
    location: {
      id: 'loc_1',
      address: '22 Place Vendôme',
      city: 'Paris',
      district: '1er Arrondissement',
      country: 'France',
      postalCode: '75001',
      latitude: 48.8675,
      longitude: 2.3294
    },
    collectionsCount: 2,
    storyCount: 1,
    isVerified: true,
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'btq_2',
    sellerId: 'usr_seller_2',
    name: 'Maison de Sol',
    handle: 'maison_sol',
    logo: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=150&q=80',
    banner: 'https://images.unsplash.com/photo-1509319117193-57bab727e09d?auto=format&fit=crop&w=1200&q=80',
    description: 'Effortless silk slips, organic linen, resort wear, and warm neutral accessories for solar living.',
    rating: 4.7,
    followersCount: 8200,
    followingCount: 98,
    totalReviews: 92,
    contactEmail: 'contact@maisondesol.com',
    contactPhone: '+34 915 21 44 11',
    businessHours: 'Mon - Fri: 10:00 AM - 8:00 PM, Sat: 11:00 AM - 6:00 PM',
    address: 'Calle de Serrano 45, 28001 Madrid, Spain',
    gpsCoordinates: { lat: 40.4285, lng: -3.6876 },
    location: {
      id: 'loc_2',
      address: 'Calle de Serrano 45',
      city: 'Madrid',
      district: 'Salamanca',
      country: 'Spain',
      postalCode: '28001',
      latitude: 40.4285,
      longitude: -3.6876
    },
    collectionsCount: 1,
    storyCount: 1,
    isVerified: true,
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'btq_3',
    sellerId: 'usr_seller_3',
    name: 'KINETIC Studio',
    handle: 'kinetic_active',
    logo: 'https://images.unsplash.com/photo-1518481612222-68bbe828ecd1?auto=format&fit=crop&w=150&q=80',
    banner: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=1200&q=80',
    description: 'Technical streetwear, recycled nylon outerwear, and modular accessories designed for urban movement.',
    rating: 4.8,
    followersCount: 11500,
    followingCount: 156,
    totalReviews: 210,
    contactEmail: 'support@kineticstudio.co',
    contactPhone: '+1 (212) 555-0199',
    businessHours: 'Everyday: 11:00 AM - 9:00 PM',
    address: '350 West Broadway, New York, NY 10013, USA',
    gpsCoordinates: { lat: 40.7230, lng: -74.0030 },
    location: {
      id: 'loc_3',
      address: '350 West Broadway',
      city: 'New York',
      district: 'SoHo',
      country: 'USA',
      postalCode: '10013',
      latitude: 40.7230,
      longitude: -74.0030
    },
    collectionsCount: 0,
    storyCount: 1,
    isVerified: false,
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'btq_4',
    sellerId: 'usr_seller_4',
    name: "L'Aura Couture",
    handle: 'laura_couture',
    logo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
    banner: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=80',
    description: 'Graceful silk drapings and high transitional resortwear made from organic fibers.',
    rating: 4.8,
    followersCount: 5200,
    followingCount: 45,
    totalReviews: 34,
    contactEmail: 'contact@lauracouture.com',
    contactPhone: '+33 1 45 22 99 00',
    businessHours: 'Mon - Sat: 11:00 AM - 7:30 PM',
    address: '15 Rue du Faubourg Saint-Honoré, 75008 Paris, France',
    gpsCoordinates: { lat: 48.8692, lng: 2.3214 },
    location: {
      id: 'loc_4',
      address: '15 Rue du Faubourg Saint-Honoré',
      city: 'Paris',
      district: '8ème Arrondissement',
      country: 'France',
      postalCode: '75008',
      latitude: 48.8692,
      longitude: 2.3214
    },
    collectionsCount: 0,
    storyCount: 0,
    isVerified: true,
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'btq_5',
    sellerId: 'usr_seller_5',
    name: 'Atelier Marais',
    handle: 'atelier_marais',
    logo: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80',
    banner: 'https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?auto=format&fit=crop&w=1200&q=80',
    description: 'Edgy street styles, experimental materials, and custom-tailored leather accessories.',
    rating: 4.6,
    followersCount: 3100,
    followingCount: 88,
    totalReviews: 12,
    contactEmail: 'info@ateliermarais.com',
    contactPhone: '+33 1 40 29 11 22',
    businessHours: 'Tue - Sun: 12:00 PM - 8:00 PM',
    address: '38 Rue des Francs Bourgeois, 75003 Paris, France',
    gpsCoordinates: { lat: 48.8578, lng: 2.3611 },
    location: {
      id: 'loc_5',
      address: '38 Rue des Francs Bourgeois',
      city: 'Paris',
      district: '3ème Arrondissement',
      country: 'France',
      postalCode: '75003',
      latitude: 48.8578,
      longitude: 2.3611
    },
    collectionsCount: 0,
    storyCount: 0,
    isVerified: false,
    isActive: true,
    createdAt: new Date().toISOString(),
  }
];

const MOCK_CATEGORIES: Category[] = [
  { id: 'cat_all', name: 'All Items', slug: 'all', isActive: true },
  
  // Main Categories
  { id: 'cat_men', name: "Men's Fashion", slug: 'men', image: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=300&q=80', isActive: true },
  { id: 'cat_women', name: "Women's Fashion", slug: 'women', image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=300&q=80', isActive: true },
  { id: 'cat_kids', name: 'Kids', slug: 'kids', image: 'https://images.unsplash.com/photo-1503919545889-aef636e10ad4?auto=format&fit=crop&w=300&q=80', isActive: true },
  { id: 'cat_shoes', name: 'Shoes', slug: 'shoes', image: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=300&q=80', isActive: true },
  { id: 'cat_bags', name: 'Bags', slug: 'bags', image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=300&q=80', isActive: true },
  { id: 'cat_watches', name: 'Watches', slug: 'watches', image: 'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?auto=format&fit=crop&w=300&q=80', isActive: true },
  { id: 'cat_jewelry', name: 'Jewelry', slug: 'jewelry', image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=300&q=80', isActive: true },
  { id: 'cat_sportswear', name: 'Sportswear', slug: 'sportswear', image: 'https://images.unsplash.com/photo-1483721310020-03333e577078?auto=format&fit=crop&w=300&q=80', isActive: true },
  { id: 'cat_accessories', name: 'Accessories', slug: 'accessories', image: 'https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&w=300&q=80', isActive: true },
  { id: 'cat_beauty', name: 'Beauty', slug: 'beauty', image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=300&q=80', isActive: true },
  { id: 'cat_new', name: 'New Arrivals', slug: 'new-arrivals', image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=300&q=80', isActive: true },
  { id: 'cat_trending', name: 'Trending', slug: 'trending', image: 'https://images.unsplash.com/photo-1479064555552-3ef4979f8908?auto=format&fit=crop&w=300&q=80', isActive: true },

  // Subcategories - Men's Fashion
  { id: 'sub_men_shirts', parentId: 'cat_men', name: 'Shirts', slug: 'men-shirts', isActive: true },
  { id: 'sub_men_tshirts', parentId: 'cat_men', name: 'T-Shirts', slug: 'men-tshirts', isActive: true },
  { id: 'sub_men_hoodies', parentId: 'cat_men', name: 'Hoodies', slug: 'men-hoodies', isActive: true },
  { id: 'sub_men_jackets', parentId: 'cat_men', name: 'Jackets', slug: 'men-jackets', isActive: true },
  { id: 'sub_men_jeans', parentId: 'cat_men', name: 'Jeans', slug: 'men-jeans', isActive: true },
  { id: 'sub_men_shorts', parentId: 'cat_men', name: 'Shorts', slug: 'men-shorts', isActive: true },
  { id: 'sub_men_suits', parentId: 'cat_men', name: 'Suits', slug: 'men-suits', isActive: true },

  // Subcategories - Women's Fashion
  { id: 'sub_women_dresses', parentId: 'cat_women', name: 'Dresses', slug: 'women-dresses', isActive: true },
  { id: 'sub_women_tops', parentId: 'cat_women', name: 'Tops', slug: 'women-tops', isActive: true },
  { id: 'sub_women_skirts', parentId: 'cat_women', name: 'Skirts', slug: 'women-skirts', isActive: true },
  { id: 'sub_women_jeans', parentId: 'cat_women', name: 'Jeans', slug: 'women-jeans', isActive: true },
  { id: 'sub_women_blazers', parentId: 'cat_women', name: 'Blazers', slug: 'women-blazers', isActive: true },
  { id: 'sub_women_hoodies', parentId: 'cat_women', name: 'Hoodies', slug: 'women-hoodies', isActive: true },

  // Subcategories - Shoes
  { id: 'sub_shoes_sneakers', parentId: 'cat_shoes', name: 'Sneakers', slug: 'shoes-sneakers', isActive: true },
  { id: 'sub_shoes_boots', parentId: 'cat_shoes', name: 'Boots', slug: 'shoes-boots', isActive: true },
  { id: 'sub_shoes_loafers', parentId: 'cat_shoes', name: 'Loafers', slug: 'shoes-loafers', isActive: true },
  { id: 'sub_shoes_sandals', parentId: 'cat_shoes', name: 'Sandals', slug: 'shoes-sandals', isActive: true },
  { id: 'sub_shoes_heels', parentId: 'cat_shoes', name: 'Heels', slug: 'shoes-heels', isActive: true },
  { id: 'sub_shoes_flats', parentId: 'cat_shoes', name: 'Flats', slug: 'shoes-flats', isActive: true },
];

const MOCK_PRODUCTS: Product[] = [
  {
    id: 'prd_1',
    sellerId: 'usr_seller_1',
    boutiqueId: 'btq_1',
    boutiqueName: 'Atelier Noir',
    name: 'Over-collared Cashmere Trench',
    description: 'Tailored oversized coat made from ultra-soft heavyweight Italian cashmere. Features raw shoulder seams, deep double-welt pockets, and a dramatic high-gorge collar for sub-zero styling.',
    caption: 'Pure minimalist winter luxury',
    categoryId: 'cat_women',
    subcategoryId: 'sub_women_blazers',
    brand: 'Atelier Noir',
    condition: 'new',
    gender: 'women',
    ageGroup: 'adult',
    price: 840,
    originalPrice: 1100,
    currency: 'USD',
    stock: 12,
    sku: 'AN-COT-CSH-01',
    images: [
      'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=80'
    ],
    videoUrl: '',
    colors: ['Obsidian Black', 'Chalk White'],
    sizes: ['XS', 'S', 'M', 'L'],
    material: '100% Cashmere',
    tags: ['trench', 'luxury', 'cashmere', 'outerwear', 'winter'],
    visibility: 'public',
    status: 'available',
    ratingsCount: 24,
    averageRating: 4.9,
    isAvailable: true,
    isFeatured: true,
    createdAt: new Date(Date.now() - 15 * 24 * 3600 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 14 * 24 * 3600 * 1000).toISOString(),
  },
  {
    id: 'prd_2',
    sellerId: 'usr_seller_1',
    boutiqueId: 'btq_1',
    boutiqueName: 'Atelier Noir',
    name: 'Asymmetric Ribbed Wool Tank',
    description: 'Crafted from fine merino wool, this tank features an architectural off-shoulder cut and micro-ribbing. Ideal for building high-contrast summer layered styles.',
    caption: 'Architectural ribbing',
    categoryId: 'cat_women',
    subcategoryId: 'sub_women_tops',
    brand: 'Atelier Noir',
    condition: 'new',
    gender: 'women',
    ageGroup: 'adult',
    price: 195,
    currency: 'USD',
    stock: 25,
    sku: 'AN-TNK-RIB-02',
    images: [
      'https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?auto=format&fit=crop&w=800&q=80'
    ],
    videoUrl: '',
    colors: ['Alabaster Cream', 'Slate Charcoal'],
    sizes: ['S', 'M', 'L'],
    material: 'Merino Wool',
    tags: ['wool', 'tank', 'minimalist', 'summer'],
    visibility: 'public',
    status: 'available',
    ratingsCount: 15,
    averageRating: 4.8,
    isAvailable: true,
    createdAt: new Date(Date.now() - 10 * 24 * 3600 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 10 * 24 * 3600 * 1000).toISOString(),
  },
  {
    id: 'prd_3',
    sellerId: 'usr_seller_2',
    boutiqueId: 'btq_2',
    boutiqueName: 'Maison de Sol',
    name: 'Bias-Cut Liquid Silk Slip Dress',
    description: 'Glossy, heavyweight mulberry silk slip dress with delicate adjustable tie straps. Fluid, double-lined fit hugs curves naturally and moves like liquid light.',
    caption: 'Fluid liquid gold',
    categoryId: 'cat_women',
    subcategoryId: 'sub_women_dresses',
    brand: 'Maison de Sol',
    condition: 'new',
    gender: 'women',
    ageGroup: 'adult',
    price: 360,
    currency: 'USD',
    stock: 8,
    sku: 'MDS-DRS-SLK-03',
    images: [
      'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=800&q=80'
    ],
    videoUrl: '',
    colors: ['Warm Champagne', 'Earthy Sage', 'Espresso'],
    sizes: ['XXS', 'XS', 'S', 'M', 'L'],
    material: '100% Mulberry Silk',
    tags: ['silk', 'slip', 'dress', 'resort', 'elegant'],
    visibility: 'public',
    status: 'available',
    ratingsCount: 38,
    averageRating: 4.7,
    isAvailable: true,
    isFeatured: true,
    createdAt: new Date(Date.now() - 20 * 24 * 3600 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 18 * 24 * 3600 * 1000).toISOString(),
  },
  {
    id: 'prd_4',
    sellerId: 'usr_seller_3',
    boutiqueId: 'btq_3',
    boutiqueName: 'KINETIC Studio',
    name: 'Tactical Shell Belt Bag',
    description: 'Waterproof ripstop nylon body with metal Cobra-style release buckle. Features modular exterior utility hooks, laser-cut compression rails, and velvet-lined optical shield compartment.',
    caption: 'Cyberpunk modular utility',
    categoryId: 'cat_accessories',
    brand: 'KINETIC Studio',
    condition: 'new',
    gender: 'unisex',
    ageGroup: 'adult',
    price: 145,
    currency: 'USD',
    stock: 45,
    sku: 'KN-BAG-TAC-04',
    images: [
      'https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&w=800&q=80'
    ],
    videoUrl: '',
    colors: ['Neon Acid', 'Stealth Graphite'],
    sizes: ['O/S'],
    material: 'Waterproof Ripstop Nylon',
    tags: ['tactical', 'bag', 'streetwear', 'utility'],
    visibility: 'public',
    status: 'available',
    ratingsCount: 82,
    averageRating: 4.8,
    isAvailable: true,
    createdAt: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString(),
  },
  {
    id: 'prd_5',
    sellerId: 'usr_seller_2',
    boutiqueId: 'btq_2',
    boutiqueName: 'Maison de Sol',
    name: 'Sandalwood Criss-Cross Leather Slide',
    description: 'Hand-braided vegetable-tanned calfskin leather upper. Cushioned memory foam footbed upholstered in soft split suede, set on a durable light crepe sole.',
    caption: 'Artisanal tanned slides',
    categoryId: 'cat_shoes',
    subcategoryId: 'sub_shoes_sandals',
    brand: 'Maison de Sol',
    condition: 'new',
    gender: 'women',
    ageGroup: 'adult',
    price: 210,
    originalPrice: 280,
    currency: 'USD',
    stock: 14,
    sku: 'MDS-SLD-SND-05',
    images: [
      'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=80'
    ],
    videoUrl: '',
    colors: ['Raw Tan', 'Bone Ivory'],
    sizes: ['36', '37', '38', '39', '40', '41'],
    material: 'Vegetable-Tanned Calfskin',
    tags: ['sandals', 'leather', 'slides', 'summer'],
    visibility: 'public',
    status: 'available',
    ratingsCount: 11,
    averageRating: 4.5,
    isAvailable: true,
    createdAt: new Date(Date.now() - 8 * 24 * 3600 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 8 * 24 * 3600 * 1000).toISOString(),
  },
  
  // Extra boutique items for Atelier Noir to demonstrate filters (Draft, Archived, Out of Stock)
  {
    id: 'prd_6',
    sellerId: 'usr_seller_1',
    boutiqueId: 'btq_1',
    boutiqueName: 'Atelier Noir',
    name: 'Raw Edge Linen Trousers',
    description: 'Premium heavyweight French linen trousers featuring a relaxed straight leg silhouette and raw, double-stitched frayed hem detailing. Exquisite relaxed luxury.',
    caption: 'Frayed French linen',
    categoryId: 'cat_women',
    subcategoryId: 'sub_women_jeans',
    brand: 'Atelier Noir',
    condition: 'new',
    gender: 'unisex',
    ageGroup: 'adult',
    price: 260,
    currency: 'USD',
    stock: 0, // Out of Stock!
    sku: 'AN-PAN-LIN-06',
    images: [
      'https://images.unsplash.com/photo-1509551388413-e18d0ac5d495?auto=format&fit=crop&w=800&q=80'
    ],
    videoUrl: '',
    colors: ['Natural Flax', 'Slate Black'],
    sizes: ['28', '30', '32', '34'],
    material: '100% French Linen',
    tags: ['linen', 'pants', 'trousers', 'minimalist'],
    visibility: 'public',
    status: 'out_of_stock',
    ratingsCount: 4,
    averageRating: 4.6,
    isAvailable: false,
    createdAt: new Date(Date.now() - 12 * 24 * 3600 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 12 * 24 * 3600 * 1000).toISOString(),
  },
  {
    id: 'prd_7',
    sellerId: 'usr_seller_1',
    boutiqueId: 'btq_1',
    boutiqueName: 'Atelier Noir',
    name: 'Unreleased Organza Blouse',
    description: 'A delicate sheer organza high-collar blouse with statement bishop sleeves. Hand-gathered neck details and premium mother-of-pearl button fasteners.',
    caption: 'Delicate sheer layering',
    categoryId: 'cat_women',
    subcategoryId: 'sub_women_tops',
    brand: 'Atelier Noir',
    condition: 'new',
    gender: 'women',
    ageGroup: 'adult',
    price: 310,
    currency: 'USD',
    stock: 15,
    sku: 'AN-BLS-ORG-07',
    images: [
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80'
    ],
    videoUrl: '',
    colors: ['Cloud Pink', 'Mist Grey'],
    sizes: ['S', 'M', 'L'],
    material: 'Silk Organza',
    tags: ['organza', 'blouse', 'sheer', 'unreleased'],
    visibility: 'hidden',
    status: 'draft', // Draft!
    ratingsCount: 0,
    averageRating: 5.0,
    isAvailable: true,
    createdAt: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString(),
  },
  {
    id: 'prd_8',
    sellerId: 'usr_seller_1',
    boutiqueId: 'btq_1',
    boutiqueName: 'Atelier Noir',
    name: 'Vintage Distressed Denim Jacket',
    description: 'Heavily stonewashed, natural indigo dyed cotton denim jacket featuring customized hand-distressed collar trim and back panels. Single-run collection.',
    caption: 'Stonewashed custom indigo',
    categoryId: 'cat_men',
    subcategoryId: 'sub_men_jackets',
    brand: 'Atelier Noir',
    condition: 'used', // Used!
    gender: 'men',
    ageGroup: 'adult',
    price: 450,
    currency: 'USD',
    stock: 1,
    sku: 'AN-JKT-IND-08',
    images: [
      'https://images.unsplash.com/photo-1495105787522-5334e3ffa0ef?auto=format&fit=crop&w=800&q=80'
    ],
    videoUrl: '',
    colors: ['Indigo Indigo'],
    sizes: ['L'],
    material: 'Distressed Cotton Indigo Denim',
    tags: ['denim', 'jacket', 'vintage', 'distressed'],
    visibility: 'hidden',
    status: 'archived', // Archived!
    ratingsCount: 9,
    averageRating: 4.8,
    isAvailable: false,
    createdAt: new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 25 * 24 * 3600 * 1000).toISOString(),
  }
];

const MOCK_STORIES: Story[] = [
  {
    id: 'st_1',
    boutiqueId: 'btq_1',
    boutiqueName: 'Atelier Noir',
    boutiqueLogo: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=150&q=80',
    mediaUrl: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=600&q=1000',
    mediaType: 'image',
    caption: 'Behind the scenes at Paris FW. Raw seams, pure luxury wools.',
    duration: 10,
    viewsCount: 1420,
    createdAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 86400000).toISOString(),
  },
  {
    id: 'st_2',
    boutiqueId: 'btq_2',
    boutiqueName: 'Maison de Sol',
    boutiqueLogo: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=150&q=80',
    mediaUrl: 'https://images.unsplash.com/photo-1509319117193-57bab727e09d?auto=format&fit=crop&w=600&q=1000',
    mediaType: 'image',
    caption: 'Linen restock is live. Fluid neutral pieces for resort living.',
    duration: 12,
    viewsCount: 890,
    createdAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 86400000).toISOString(),
  },
  {
    id: 'st_3',
    boutiqueId: 'btq_3',
    boutiqueName: 'KINETIC Studio',
    boutiqueLogo: 'https://images.unsplash.com/photo-1518481612222-68bbe828ecd1?auto=format&fit=crop&w=150&q=80',
    mediaUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=600&q=1000',
    mediaType: 'image',
    caption: 'Stealth outerwear drop arriving next Monday.',
    duration: 15,
    viewsCount: 2011,
    createdAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 86400000).toISOString(),
  }
];

const MOCK_COLLECTIONS: Collection[] = [
  {
    id: 'col_1',
    boutiqueId: 'btq_1',
    name: 'The Obsidian Series',
    description: 'A curated ensemble of structural outerwear, heavyweight cashmeres, and tailored wool silhouettes designed for high-contrast seasonal styling.',
    coverImage: 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?auto=format&fit=crop&w=800&q=80',
    productIds: ['prd_1', 'prd_2'],
    isActive: true,
    createdAt: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString(),
  },
  {
    id: 'col_2',
    boutiqueId: 'btq_2',
    name: 'Warm Champagne Slips',
    description: 'Effortless bias-cut mulberry silk slips and organic washed linen trousers designed for fluid movement and high-noon elegance.',
    coverImage: 'https://images.unsplash.com/photo-1509319117193-57bab727e09d?auto=format&fit=crop&w=800&q=80',
    productIds: ['prd_3'],
    isActive: true,
    createdAt: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString(),
  }
];

const MOCK_CHATS: Chat[] = [
  {
    id: 'chat_1',
    participants: ['usr_self', 'usr_seller_1'],
    lastMessageId: 'msg_2',
    lastMessageText: 'Your trench is shipping out tomorrow. Thank you for your support!',
    lastMessageTime: new Date(Date.now() - 3600000).toISOString(),
    unreadCount: 1,
    chatName: 'Atelier Noir Concierge',
    chatAvatar: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=150&q=80',
  },
  {
    id: 'chat_2',
    participants: ['usr_self', 'usr_seller_2'],
    lastMessageId: 'msg_10',
    lastMessageText: 'The liquid silk dress in Warm Champagne is now restocked in your size S!',
    lastMessageTime: new Date(Date.now() - 7200000 * 2).toISOString(),
    unreadCount: 0,
    chatName: 'Maison de Sol Support',
    chatAvatar: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=150&q=80',
  }
];

const MOCK_MESSAGES: { [chatId: string]: Message[] } = {
  chat_1: [
    {
      id: 'msg_1',
      chatId: 'chat_1',
      senderId: 'usr_self',
      text: 'Hello, is the cashmere trench true to size or should I size down?',
      isRead: true,
      createdAt: new Date(Date.now() - 7200000).toISOString(),
    },
    {
      id: 'msg_2',
      chatId: 'chat_1',
      senderId: 'usr_seller_1',
      text: 'It is intentionally oversized! If you prefer a tailored fit, we recommend sizing down. Otherwise, stick with your normal size for the slouchy editorial look.',
      isRead: true,
      createdAt: new Date(Date.now() - 6000000).toISOString(),
    },
    {
      id: 'msg_3',
      chatId: 'chat_1',
      senderId: 'usr_self',
      text: 'Thank you! Just ordered the size S.',
      isRead: true,
      createdAt: new Date(Date.now() - 5000000).toISOString(),
    },
    {
      id: 'msg_4',
      chatId: 'chat_1',
      senderId: 'usr_seller_1',
      text: 'Your trench is shipping out tomorrow. Thank you for your support!',
      isRead: false,
      createdAt: new Date(Date.now() - 3600000).toISOString(),
    }
  ],
  chat_2: [
    {
      id: 'msg_9',
      chatId: 'chat_2',
      senderId: 'usr_self',
      text: 'Hi, will you be restocking the champagne silk dress soon?',
      isRead: true,
      createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: 'msg_10',
      chatId: 'chat_2',
      senderId: 'usr_seller_2',
      text: 'The liquid silk dress in Warm Champagne is now restocked in your size S!',
      isRead: true,
      createdAt: new Date(Date.now() - 7200000 * 2).toISOString(),
    }
  ]
};

const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: 'nt_1',
    userId: 'usr_self',
    title: 'Order Dispatched',
    message: 'Your order with Atelier Noir has been shipped! Tracking code: STR-88192-FR.',
    type: 'order',
    isRead: false,
    createdAt: new Date(Date.now() - 1800000).toISOString(),
  },
  {
    id: 'nt_2',
    userId: 'usr_self',
    title: 'New Story Alert',
    message: 'Atelier Noir posted a behind-the-scenes video from Milan FW.',
    type: 'social',
    isRead: false,
    createdAt: new Date(Date.now() - 7200000).toISOString(),
  },
  {
    id: 'nt_3',
    userId: 'usr_self',
    title: 'New Follower',
    message: 'Sarah and 14 others followed your curated wishlist collection.',
    type: 'social',
    isRead: true,
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  }
];

const DEFAULT_SETTINGS: Settings = {
  userId: 'usr_self',
  theme: 'light',
  language: 'English',
  notificationsEnabled: true,
  emailNotifications: true,
  pushNotifications: true,
  privacyAccountPrivate: false,
  securityTwoFactor: false,
  currency: 'USD',
};

const INITIAL_REPORTS_DB: Report[] = [
  { id: 'rep_1', reporterId: 'usr_self', reportedId: 'prd_3', reportedType: 'product', reason: 'Trademark violation', details: 'Using copyrighted prints without active brand license.', status: 'pending', createdAt: '2026-07-09T11:00:00Z' },
  { id: 'rep_2', reporterId: 'usr_2', reportedId: 'usr_seller_3', reportedType: 'user', reason: 'Spam advertising', details: 'Spamming story comment rails with suspicious external crypto urls.', status: 'resolved', createdAt: '2026-07-10T15:20:00Z' }
];

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('stor-products');
      if (stored) return JSON.parse(stored);
    }
    return MOCK_PRODUCTS;
  });

  const [categories, setCategories] = useState<Category[]>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('stor-categories');
      if (stored) return JSON.parse(stored);
    }
    return MOCK_CATEGORIES;
  });

  const [wishlistedProductIds, setWishlistedProductIds] = useState<string[]>([]);
  const [savedProductIds, setSavedProductIds] = useState<string[]>([]);
  const [followedBoutiqueIds, setFollowedBoutiqueIds] = useState<string[]>(['btq_1']); // default follow
  const [savedCollectionIds, setSavedCollectionIds] = useState<string[]>([]);
  
  const [chats, setChats] = useState<Chat[]>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('stor-chats');
      if (stored) return JSON.parse(stored);
    }
    return MOCK_CHATS;
  });

  const [messages, setMessages] = useState<{ [chatId: string]: Message[] }>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('stor-messages');
      if (stored) return JSON.parse(stored);
    }
    return MOCK_MESSAGES;
  });

  const [reports, setReports] = useState<Report[]>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('stor-reports');
      if (stored) return JSON.parse(stored);
    }
    return INITIAL_REPORTS_DB;
  });

  const [blockedUserIds, setBlockedUserIds] = useState<string[]>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('stor-blocked-user-ids');
      if (stored) return JSON.parse(stored);
    }
    return [];
  });

  const [invoices, setInvoices] = useState<Invoice[]>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('stor-invoices');
      if (stored) return JSON.parse(stored);
    }
    return [
      {
        id: 'inv_1001',
        transactionId: 'TXN82749102',
        name: 'Atelier Noir Boutique',
        phone: '+256711111111',
        email: 'boutique@chanel.com',
        amount: 10000,
        currency: 'UGX',
        paymentMethod: 'Visa Card',
        date: '2026-07-01T10:00:00Z',
        purpose: 'Subscription',
        targetId: 'btq_1'
      },
      {
        id: 'inv_1002',
        transactionId: 'TXN82749103',
        name: 'Maison de Rose',
        phone: '+256740111111',
        email: 'rose@maison.com',
        amount: 20000,
        currency: 'UGX',
        paymentMethod: 'MTN Mobile Money',
        date: '2026-07-05T14:30:00Z',
        purpose: 'Priority Verification',
        targetId: 'btq_verify_1'
      },
      {
        id: 'inv_1003',
        transactionId: 'TXN82749104',
        name: 'Atelier Noir Boutique',
        phone: '+256711111111',
        email: 'boutique@chanel.com',
        amount: 10000,
        currency: 'UGX',
        paymentMethod: 'Airtel Money',
        date: '2026-07-10T12:00:00Z',
        purpose: 'Boost Product',
        targetId: 'prd_3'
      }
    ];
  });

  const [promotions, setPromotions] = useState<Promotion[]>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('stor-promotions');
      if (stored) return JSON.parse(stored);
    }
    return [
      {
        id: 'prm_1',
        sellerId: 'usr_seller_1',
        boutiqueId: 'btq_1',
        type: 'boost_product',
        targetId: 'prd_1',
        targetName: 'Silk Slip Dress',
        durationDays: 7,
        amount: 10000,
        status: 'active',
        paymentMethod: 'Airtel Money',
        createdAt: '2026-07-08T09:00:00Z',
        approvedAt: '2026-07-08T10:00:00Z',
        expiresAt: '2026-07-15T09:00:00Z'
      },
      {
        id: 'prm_2',
        sellerId: 'usr_seller_1',
        boutiqueId: 'btq_1',
        type: 'featured_boutique',
        targetId: 'btq_1',
        targetName: 'Atelier Noir',
        durationDays: 30,
        amount: 50000,
        status: 'pending',
        paymentMethod: 'MTN Mobile Money',
        createdAt: '2026-07-12T08:00:00Z'
      }
    ];
  });

  const [typingChats, setTypingChats] = useState<{ [chatId: string]: boolean }>({});

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('stor-chats', JSON.stringify(chats));
    }
  }, [chats]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('stor-messages', JSON.stringify(messages));
    }
  }, [messages]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('stor-reports', JSON.stringify(reports));
    }
  }, [reports]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('stor-blocked-user-ids', JSON.stringify(blockedUserIds));
    }
  }, [blockedUserIds]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('stor-invoices', JSON.stringify(invoices));
    }
  }, [invoices]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('stor-promotions', JSON.stringify(promotions));
    }
  }, [promotions]);

  const [settings, setSettingsState] = useState<Settings>(DEFAULT_SETTINGS);
  const [notifications, setNotifications] = useState<Notification[]>(MOCK_NOTIFICATIONS);
  const [boutiques, setBoutiques] = useState<Boutique[]>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('stor-boutiques');
      if (stored) return JSON.parse(stored);
    }
    return MOCK_BOUTIQUES;
  });

  const [collections, setCollections] = useState<Collection[]>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('stor-collections');
      if (stored) return JSON.parse(stored);
    }
    return MOCK_COLLECTIONS;
  });

  const [stories, setStories] = useState<Story[]>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('stor-stories');
      if (stored) {
        const parsed = JSON.parse(stored) as Story[];
        return parsed.filter(s => new Date(s.expiresAt).getTime() > Date.now());
      }
    }
    return MOCK_STORIES.filter(s => new Date(s.expiresAt).getTime() > Date.now());
  });

  // Load state from localstorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const wish = localStorage.getItem('stor-wishlist');
      const save = localStorage.getItem('stor-saved');
      const follow = localStorage.getItem('stor-followed');
      const sett = localStorage.getItem('stor-settings');
      const btqs = localStorage.getItem('stor-boutiques');
      const cols = localStorage.getItem('stor-collections');
      const strs = localStorage.getItem('stor-stories');
      const savedCols = localStorage.getItem('stor-saved-collections');
      
      if (wish) setWishlistedProductIds(JSON.parse(wish));
      if (save) setSavedProductIds(JSON.parse(save));
      if (follow) setFollowedBoutiqueIds(JSON.parse(follow));
      if (sett) setSettingsState(JSON.parse(sett));
      if (btqs) setBoutiques(JSON.parse(btqs));
      if (cols) setCollections(JSON.parse(cols));
      if (strs) {
        const parsed = JSON.parse(strs) as Story[];
        setStories(parsed.filter(s => new Date(s.expiresAt).getTime() > Date.now()));
      }
      if (savedCols) setSavedCollectionIds(JSON.parse(savedCols));
    }
  }, []);

  const addProduct = (p: Product) => {
    setProducts((prev) => {
      const next = [p, ...prev];
      localStorage.setItem('stor-products', JSON.stringify(next));
      return next;
    });
  };

  const updateProduct = (id: string, updated: Partial<Product>) => {
    setProducts((prev) => {
      const next = prev.map((p) => p.id === id ? { ...p, ...updated, updatedAt: new Date().toISOString() } : p);
      localStorage.setItem('stor-products', JSON.stringify(next));
      return next;
    });
  };

  const deleteProduct = (id: string) => {
    setProducts((prev) => {
      const next = prev.filter((p) => p.id !== id);
      localStorage.setItem('stor-products', JSON.stringify(next));
      return next;
    });
  };

  const addCategory = (c: Category) => {
    setCategories((prev) => {
      const next = [...prev, c];
      localStorage.setItem('stor-categories', JSON.stringify(next));
      return next;
    });
  };

  const toggleWishlist = (productId: string) => {
    setWishlistedProductIds((prev) => {
      const updated = prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId];
      localStorage.setItem('stor-wishlist', JSON.stringify(updated));
      return updated;
    });
  };

  const toggleSaveProduct = (productId: string) => {
    setSavedProductIds((prev) => {
      const updated = prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId];
      localStorage.setItem('stor-saved', JSON.stringify(updated));
      return updated;
    });
  };

  const toggleFollowBoutique = (boutiqueId: string) => {
    setFollowedBoutiqueIds((prev) => {
      const isFollowing = prev.includes(boutiqueId);
      const updated = isFollowing
        ? prev.filter((id) => id !== boutiqueId)
        : [...prev, boutiqueId];
      localStorage.setItem('stor-followed', JSON.stringify(updated));

      // Real-time update to boutique followers count
      setBoutiques((prevBtq) => {
        const next = prevBtq.map((b) => {
          if (b.id === boutiqueId) {
            const cur = b.followersCount || 0;
            return {
              ...b,
              followersCount: isFollowing ? Math.max(0, cur - 1) : cur + 1,
            };
          }
          return b;
        });
        localStorage.setItem('stor-boutiques', JSON.stringify(next));
        return next;
      });

      return updated;
    });
  };

  const updateBoutique = (id: string, updated: Partial<Boutique>) => {
    setBoutiques((prev) => {
      const next = prev.map((b) => b.id === id ? { ...b, ...updated, updatedAt: new Date().toISOString() } : b);
      localStorage.setItem('stor-boutiques', JSON.stringify(next));
      return next;
    });
  };

  const sendChatMessage = (
    chatId: string,
    senderId: string,
    text: string,
    mediaUrls?: string[],
    replyToId?: string,
    productCard?: any
  ) => {
    let replyToMessage = undefined;
    if (replyToId) {
      const chatMsgs = messages[chatId] || [];
      const replyMsg = chatMsgs.find(m => m.id === replyToId);
      if (replyMsg) {
        replyToMessage = {
          id: replyMsg.id,
          text: replyMsg.text,
          senderId: replyMsg.senderId
        };
      }
    }

    const newMessageId = `msg_${Math.random().toString(36).substr(2, 9)}`;
    const newMessage: Message = {
      id: newMessageId,
      chatId,
      senderId,
      text,
      mediaUrls,
      mediaUrl: mediaUrls && mediaUrls.length > 0 ? mediaUrls[0] : undefined,
      mediaType: mediaUrls && mediaUrls.length > 0 ? 'image' : undefined,
      replyToId,
      replyToMessage,
      productCard,
      isRead: senderId !== 'usr_self',
      createdAt: new Date().toISOString(),
      status: senderId === 'usr_self' ? 'sending' : 'read',
      reactions: []
    };

    setMessages((prev) => ({
      ...prev,
      [chatId]: [...(prev[chatId] || []), newMessage],
    }));

    setChats((prevChats) =>
      prevChats.map((c) =>
        c.id === chatId
          ? {
              ...c,
              lastMessageId: newMessage.id,
              lastMessageText: text || (mediaUrls && mediaUrls.length > 0 ? '📷 Sent an image' : ''),
              lastMessageTime: newMessage.createdAt,
              unreadCount: senderId === 'usr_self' ? 0 : (c.unreadCount + 1),
            }
          : c
      )
    );

    if (senderId === 'usr_self') {
      setTimeout(() => {
        setMessages((prev) => {
          const chatMsgs = prev[chatId] || [];
          return {
            ...prev,
            [chatId]: chatMsgs.map(m => m.id === newMessageId ? { ...m, status: 'sent' } : m)
          };
        });
      }, 300);

      setTimeout(() => {
        setMessages((prev) => {
          const chatMsgs = prev[chatId] || [];
          return {
            ...prev,
            [chatId]: chatMsgs.map(m => m.id === newMessageId ? { ...m, status: 'delivered' } : m)
          };
        });
      }, 700);

      setTimeout(() => {
        setMessages((prev) => {
          const chatMsgs = prev[chatId] || [];
          return {
            ...prev,
            [chatId]: chatMsgs.map(m => m.id === newMessageId ? { ...m, status: 'read' } : m)
          };
        });
      }, 1500);

      const chat = chats.find(c => c.id === chatId);
      const recipientId = chat?.participants.find(p => p !== 'usr_self') || 'usr_seller_1';
      
      if (blockedUserIds.includes(recipientId)) return;

      setTimeout(() => {
        setTypingChats(prev => ({ ...prev, [chatId]: true }));

        setTimeout(() => {
          setTypingChats(prev => ({ ...prev, [chatId]: false }));

          const lowerText = text.toLowerCase();
          let replyText = "Hello! Thank you for contacting our boutique concierge. A representative will review your message and reply shortly.";
          
          if (lowerText.includes('size') || lowerText.includes('fit') || lowerText.includes('sizing')) {
            replyText = "Our boutique items generally fit true to standard European sizing. If you prefer a tailored fit, stick to your typical size, or size up for a more relaxed, modern silhouette. Let us know if you need specific measurements!";
          } else if (lowerText.includes('price') || lowerText.includes('discount') || lowerText.includes('cost')) {
            replyText = "We create exclusive, small-batch luxury items. We don't run wide sales, but we do offer boutique promotions on curated lookbook collections occasionally! Let me know if you'd like a lookbook link.";
          } else if (lowerText.includes('ship') || lowerText.includes('deliver') || lowerText.includes('shipping') || lowerText.includes('track')) {
            replyText = "All orders are processed and shipped securely via premium express courier (DHL/FedEx) within 24-48 business hours, fully insured. You'll receive real-time tracking links as soon as it leaves our showroom!";
          } else if (lowerText.includes('material') || lowerText.includes('fabric') || lowerText.includes('cashmere') || lowerText.includes('silk') || lowerText.includes('wool')) {
            replyText = "This piece is crafted from premium, sustainably-sourced organic materials (100% fine wool/silk/cashmere). It features structural interlinings to preserve its pristine shape across multiple seasons.";
          } else if (productCard) {
            replyText = `Thank you for asking about the ${productCard.name}! It is one of our signature styles and currently in stock in limited quantities. Would you like us to reserve your size?`;
          }

          const replyMsgId = `msg_${Math.random().toString(36).substr(2, 9)}`;
          const replyMessage: Message = {
            id: replyMsgId,
            chatId,
            senderId: recipientId,
            text: replyText,
            isRead: false,
            createdAt: new Date().toISOString(),
            status: 'read',
            reactions: []
          };

          setMessages((prev) => ({
            ...prev,
            [chatId]: [...(prev[chatId] || []), replyMessage],
          }));

          setChats((prevChats) =>
            prevChats.map((c) =>
              c.id === chatId
                ? {
                    ...c,
                    lastMessageId: replyMessage.id,
                    lastMessageText: replyText,
                    lastMessageTime: replyMessage.createdAt,
                    unreadCount: c.unreadCount + 1,
                  }
                : c
            )
          );

          const newNotification: Notification = {
            id: `nt_${Math.random().toString(36).substr(2, 9)}`,
            userId: 'usr_self',
            title: chat?.chatName || 'Storefront Concierge',
            message: replyText,
            type: 'social',
            isRead: false,
            createdAt: new Date().toISOString()
          };
          setNotifications(prev => [newNotification, ...prev]);

        }, 1500);
      }, 1200);
    }
  };

  const deleteMessage = (chatId: string, messageId: string) => {
    setMessages((prev) => {
      const chatMsgs = prev[chatId] || [];
      const updatedMsgs = chatMsgs.filter(m => m.id !== messageId);
      return {
        ...prev,
        [chatId]: updatedMsgs
      };
    });

    setChats((prevChats) => {
      return prevChats.map((c) => {
        if (c.id === chatId) {
          return {
            ...c,
            lastMessageText: c.lastMessageId === messageId ? '🚫 Message deleted' : c.lastMessageText
          };
        }
        return c;
      });
    });
  };

  const addMessageReaction = (chatId: string, messageId: string, reaction: string) => {
    setMessages((prev) => {
      const chatMsgs = prev[chatId] || [];
      const updatedMsgs = chatMsgs.map(m => {
        if (m.id === messageId) {
          const reactions = m.reactions || [];
          const nextReactions = reactions.includes(reaction)
            ? reactions.filter(r => r !== reaction)
            : [...reactions, reaction];
          return { ...m, reactions: nextReactions };
        }
        return m;
      });
      return {
        ...prev,
        [chatId]: updatedMsgs
      };
    });
  };

  const togglePinChat = (chatId: string) => {
    setChats(prev => prev.map(c => c.id === chatId ? { ...c, isPinned: !c.isPinned } : c));
  };

  const toggleArchiveChat = (chatId: string) => {
    setChats(prev => prev.map(c => c.id === chatId ? { ...c, isArchived: !c.isArchived } : c));
  };

  const deleteChatLocally = (chatId: string) => {
    setChats(prev => prev.map(c => c.id === chatId ? { ...c, isDeletedLocally: true } : c));
  };

  const toggleBlockUser = (userId: string) => {
    setBlockedUserIds(prev => {
      const isBlocked = prev.includes(userId);
      return isBlocked ? prev.filter(id => id !== userId) : [...prev, userId];
    });
  };

  const isUserBlocked = (userId: string) => {
    return blockedUserIds.includes(userId);
  };

  const addReport = (report: Omit<Report, 'id' | 'createdAt' | 'status'>) => {
    const newReport: Report = {
      ...report,
      id: `rep_${Math.random().toString(36).substr(2, 9)}`,
      status: 'pending',
      createdAt: new Date().toISOString()
    };
    setReports(prev => [newReport, ...prev]);
  };

  const resolveReport = (reportId: string) => {
    setReports(prev => prev.map(r => r.id === reportId ? { ...r, status: 'resolved' } : r));
  };

  const createChat = (boutiqueId: string, chatName: string, chatAvatar: string) => {
    const boutique = boutiques.find(b => b.id === boutiqueId);
    const sellerId = boutique?.sellerId || 'usr_seller_1';
    
    const existing = chats.find(c => c.participants.includes('usr_self') && c.participants.includes(sellerId));
    if (existing) {
      if (existing.isDeletedLocally) {
        setChats(prev => prev.map(c => c.id === existing.id ? { ...c, isDeletedLocally: false } : c));
      }
      return existing.id;
    }

    const newChatId = `chat_${Math.random().toString(36).substr(2, 9)}`;
    const newChat: Chat = {
      id: newChatId,
      participants: ['usr_self', sellerId],
      lastMessageText: 'Chat started',
      lastMessageTime: new Date().toISOString(),
      unreadCount: 0,
      chatName,
      chatAvatar
    };

    setChats(prev => [newChat, ...prev]);
    setMessages(prev => ({
      ...prev,
      [newChatId]: []
    }));

    return newChatId;
  };

  const updateSettings = (updated: Partial<Settings>) => {
    setSettingsState((prev) => {
      const next = { ...prev, ...updated };
      localStorage.setItem('stor-settings', JSON.stringify(next));
      return next;
    });
  };

  const markNotificationAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
  };

  const clearAllNotifications = () => {
    setNotifications([]);
  };

  const addCollection = (c: Collection) => {
    setCollections((prev) => {
      const next = [c, ...prev];
      localStorage.setItem('stor-collections', JSON.stringify(next));
      return next;
    });
  };

  const updateCollection = (id: string, updated: Partial<Collection>) => {
    setCollections((prev) => {
      const next = prev.map((c) => c.id === id ? { ...c, ...updated } : c);
      localStorage.setItem('stor-collections', JSON.stringify(next));
      return next;
    });
  };

  const deleteCollection = (id: string) => {
    setCollections((prev) => {
      const next = prev.filter((c) => c.id !== id);
      localStorage.setItem('stor-collections', JSON.stringify(next));
      return next;
    });
  };

  const toggleSaveCollection = (collectionId: string) => {
    setSavedCollectionIds((prev) => {
      const isSaved = prev.includes(collectionId);
      const updated = isSaved
        ? prev.filter((id) => id !== collectionId)
        : [...prev, collectionId];
      localStorage.setItem('stor-saved-collections', JSON.stringify(updated));
      return updated;
    });
  };

  const addStory = (s: Story) => {
    setStories((prev) => {
      const next = [s, ...prev];
      localStorage.setItem('stor-stories', JSON.stringify(next));
      return next;
    });
  };

  const deleteStory = (storyId: string) => {
    setStories((prev) => {
      const next = prev.filter((s) => s.id !== storyId);
      localStorage.setItem('stor-stories', JSON.stringify(next));
      return next;
    });
  };

  const viewStory = (storyId: string) => {
    setStories((prev) => {
      const next = prev.map((s) => s.id === storyId ? { ...s, viewsCount: (s.viewsCount || 0) + 1, isViewed: true } : s);
      localStorage.setItem('stor-stories', JSON.stringify(next));
      return next;
    });
  };

  const addInvoice = (inv: Omit<Invoice, 'id' | 'date'>) => {
    const newInv: Invoice = {
      ...inv,
      id: `inv_${Math.floor(1000 + Math.random() * 9000)}`,
      date: new Date().toISOString()
    };
    setInvoices(prev => {
      const next = [newInv, ...prev];
      localStorage.setItem('stor-invoices', JSON.stringify(next));
      return next;
    });
  };

  const addPromotion = (prm: Omit<Promotion, 'id' | 'createdAt' | 'status'>) => {
    const newPrm: Promotion = {
      ...prm,
      id: `prm_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString(),
      status: 'pending'
    };
    setPromotions(prev => {
      const next = [newPrm, ...prev];
      localStorage.setItem('stor-promotions', JSON.stringify(next));
      return next;
    });
  };

  const updatePromotionStatus = (id: string, status: Promotion['status']) => {
    setPromotions(prev => {
      const next = prev.map(p => {
        if (p.id === id) {
          const approvedAt = status === 'active' ? new Date().toISOString() : p.approvedAt;
          let expiresAt = p.expiresAt;
          if (status === 'active') {
            const date = new Date();
            date.setDate(date.getDate() + p.durationDays);
            expiresAt = date.toISOString();
          }
          return { ...p, status, approvedAt, expiresAt };
        }
        return p;
      });
      localStorage.setItem('stor-promotions', JSON.stringify(next));
      return next;
    });
  };

  const renewSubscription = (boutiqueId: string, paymentMethod: string, amount: number) => {
    const nextExpiry = new Date();
    nextExpiry.setDate(nextExpiry.getDate() + 30);
    
    updateBoutique(boutiqueId, {
      subscriptionExpiry: nextExpiry.toISOString(),
      isActive: true,
      approvalStatus: 'approved'
    });

    const btq = boutiques.find(b => b.id === boutiqueId);
    addInvoice({
      transactionId: `TXN${Math.floor(10000000 + Math.random() * 90000000)}`,
      name: btq ? btq.name : 'Unknown Boutique',
      phone: btq?.contactPhone || '+256740796527',
      email: btq?.contactEmail || 'dom2005144@gmail.com',
      amount,
      currency: 'UGX',
      paymentMethod,
      purpose: 'Subscription',
      targetId: boutiqueId
    });
  };

  return (
    <AppContext.Provider
      value={{
        products,
        categories,
        collections,
        stories,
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
        invoices,
        promotions,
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
        addInvoice,
        addPromotion,
        updatePromotionStatus,
        renewSubscription,
        addProduct,
        updateProduct,
        deleteProduct,
        addCategory,
        updateBoutique,
        addCollection,
        updateCollection,
        deleteCollection,
        addStory,
        deleteStory,
        viewStory,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
