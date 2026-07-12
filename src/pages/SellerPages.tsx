/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { Button, Card, Input, Avatar, Badge, Modal, EmptyState } from '../components/UI';
import BoutiqueMap from '../components/BoutiqueMap';
import { motion, AnimatePresence } from 'motion/react';
import {
  TrendingUp,
  ShoppingBag,
  Eye,
  Users,
  Plus,
  Trash2,
  Edit2,
  Calendar,
  Share2,
  BarChart3,
  CreditCard,
  CheckCircle,
  FileText,
  DollarSign,
  Tv,
  ExternalLink,
  ChevronRight,
  Sparkles,
  Award,
  Search,
  Filter,
  Copy,
  Archive,
  Check,
  ArrowRight,
  ArrowLeft,
  RefreshCw,
  Upload,
  Image as ImageIcon,
  Film,
  X,
  MoreVertical,
  ShieldAlert,
  Info,
  Camera,
  Reply,
  MessageSquare,
  Pin,
  Phone,
  Video,
  AlertTriangle,
  Smile,
  Send,
} from 'lucide-react';
import { Product, Category } from '../types/models';

interface SellerPagesProps {
  activePage: string;
  setActivePage: (page: string) => void;
  selectedProductId: string | null;
  setSelectedProductId: (id: string | null) => void;
}

const LUXURY_COLORS = [
  'Obsidian Black',
  'Alabaster Cream',
  'Warm Champagne',
  'Earthy Sage',
  'Espresso',
  'Stealth Graphite',
  'Bone Ivory',
  'Rose Dust',
  'Crimson Burgundy'
];

const APPAREL_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const SHOE_SIZES = ['36', '37', '38', '39', '40', '41', '42', '43', '44'];

const PHOTO_PRESETS = [
  {
    name: 'Cashmere Trench',
    url: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=800&q=80',
    category: 'cat_women',
  },
  {
    name: 'Silk Slip Dress',
    url: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=80',
    category: 'cat_women',
  },
  {
    name: 'Tailored Blazer',
    url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=80',
    category: 'cat_women',
  },
  {
    name: 'Linen Resort Coat',
    url: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=800&q=80',
    category: 'cat_women',
  },
  {
    name: 'Suede Loafers',
    url: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=80',
    category: 'cat_shoes',
  },
  {
    name: 'Streetwear Utility',
    url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=800&q=80',
    category: 'cat_sportswear',
  }
];

export const SellerPages: React.FC<SellerPagesProps> = ({
  activePage,
  setActivePage,
  selectedProductId,
  setSelectedProductId,
}) => {
  const { user } = useAuth();
  const { 
    products, 
    categories, 
    addProduct, 
    updateProduct, 
    deleteProduct, 
    boutiques, 
    updateBoutique,
    stories,
    addStory,
    deleteStory,
    collections,
    addCollection,
    updateCollection,
    deleteCollection,
    chats,
    messages,
    sendChatMessage,
    blockedUserIds,
    toggleBlockUser,
    deleteMessage,
    addMessageReaction,
    typingChats,
    invoices,
    promotions,
    renewSubscription,
    addInvoice,
    addPromotion
  } = useApp();
  const { showNotification } = useNotification();
  const myBoutique = boutiques.find((b) => b.id === user?.boutiqueId) || boutiques.find((b) => b.id === 'btq_1') || boutiques[0];

  // Chat/Messaging Seller-side States
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [chatInput, setChatInput] = useState('');
  const [chatSearchQuery, setChatSearchQuery] = useState('');
  const [chatFilter, setChatFilter] = useState<'all' | 'unread' | 'archived'>('all');
  const [draftImages, setDraftImages] = useState<string[]>([]);
  const [replyToId, setReplyToId] = useState<string | null>(null);

  // Curated collections management states
  const [isCollectionModalOpen, setIsCollectionModalOpen] = useState(false);
  const [editingCollectionId, setEditingCollectionId] = useState<string | null>(null);
  const [colFormName, setColFormName] = useState('');
  const [colFormDesc, setColFormDesc] = useState('');
  const [colFormCover, setColFormCover] = useState('');
  const [colFormProductIds, setColFormProductIds] = useState<string[]>([]);

  // Stories management states
  const [isStoryModalOpen, setIsStoryModalOpen] = useState(false);
  const [storyFormMediaUrl, setStoryFormMediaUrl] = useState('');
  const [storyFormMediaType, setStoryFormMediaType] = useState<'image' | 'video'>('image');
  const [storyFormCaption, setStoryFormCaption] = useState('');

  // Filter & Search state for catalog
  const [activeTab, setActiveTab] = useState<'all' | 'available' | 'out_of_stock' | 'draft' | 'archived'>('all');
  const [productSearch, setProductSearch] = useState('');
  const [productCategoryFilter, setProductCategoryFilter] = useState('all');

  // Deletion Confirmation Modal State
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);

  // View Details Modal State
  const [viewingProduct, setViewingProduct] = useState<Product | null>(null);

  // Multi-step Upload Wizard State
  const [isUploadWizardOpen, setIsUploadWizardOpen] = useState(false);
  const [uploadStep, setUploadStep] = useState(1);
  const [imageInputUrl, setImageInputUrl] = useState('');
  
  const initialFormState = {
    name: '',
    description: '',
    caption: '',
    categoryId: 'cat_women',
    subcategoryId: '',
    brand: 'Atelier Noir',
    condition: 'new' as 'new' | 'used',
    gender: 'women' as 'men' | 'women' | 'kids' | 'unisex',
    ageGroup: 'adult' as 'adult' | 'teen' | 'kids' | 'infant',
    price: '',
    originalPrice: '',
    currency: 'USD',
    stock: '25',
    sku: '',
    images: [] as string[],
    videoUrl: '',
    colors: [] as string[],
    sizes: [] as string[],
    material: '',
    tags: [] as string[],
    visibility: 'public' as 'public' | 'hidden',
    status: 'available' as 'available' | 'out_of_stock' | 'draft' | 'archived',
  };

  const [formData, setFormData] = useState(initialFormState);
  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});

  // Billing and Promotion local UI states
  const [subTab, setSubTab] = useState<'billing' | 'promotions'>('billing');
  const [renewProvider, setRenewProvider] = useState<'mtn' | 'airtel' | 'card'>('mtn');
  const [renewPhone, setRenewPhone] = useState('');
  const [promoType, setPromoType] = useState<'boost_product' | 'featured_boutique'>('boost_product');
  const [promoProductId, setPromoProductId] = useState('');
  const [promoDurationDays, setPromoDurationDays] = useState<3 | 7 | 30>(3);
  const [promoProvider, setPromoProvider] = useState<'mtn' | 'airtel' | 'card'>('mtn');
  const [promoPhone, setPromoPhone] = useState('');

  // Edit Modal State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editFormData, setEditFormData] = useState(initialFormState);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [editImageInputUrl, setEditImageInputUrl] = useState('');

  // Compute products owned by Atelier Noir (btq_1)
  const sellerProducts = products.filter((p) => p.boutiqueId === 'btq_1');

  // Edit Boutique Profile State
  const [isEditBoutiqueModalOpen, setIsEditBoutiqueModalOpen] = useState(false);
  const [isMapEditorOpen, setIsMapEditorOpen] = useState(false);
  const [boutiqueFormData, setBoutiqueFormData] = useState({
    name: '',
    handle: '',
    logo: '',
    banner: '',
    description: '',
    address: '',
    contactEmail: '',
    contactPhone: '',
    businessHours: '',
    instagram: '',
    website: '',
    tiktok: '',
    lat: '',
    lng: '',
    city: '',
    district: '',
    country: '',
    postalCode: ''
  });
  const [boutiqueFormErrors, setBoutiqueFormErrors] = useState<{ [key: string]: string }>({});

  const handleOpenEditBoutique = (btq: typeof myBoutique) => {
    if (!btq) return;
    setBoutiqueFormData({
      name: btq.name || '',
      handle: btq.handle || '',
      logo: btq.logo || '',
      banner: btq.banner || '',
      description: btq.description || '',
      address: btq.address || '',
      contactEmail: btq.contactEmail || '',
      contactPhone: btq.contactPhone || '',
      businessHours: btq.businessHours || '',
      instagram: btq.socialLinks?.instagram || '',
      website: btq.socialLinks?.website || '',
      tiktok: btq.socialLinks?.tiktok || '',
      lat: btq.gpsCoordinates?.lat?.toString() || '48.8668',
      lng: btq.gpsCoordinates?.lng?.toString() || '2.3292',
      city: btq.city || '',
      district: btq.district || '',
      country: btq.country || '',
      postalCode: btq.postalCode || ''
    });
    setBoutiqueFormErrors({});
    setIsMapEditorOpen(false);
    setIsEditBoutiqueModalOpen(true);
  };

  const handleSaveBoutique = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: { [key: string]: string } = {};
    if (!boutiqueFormData.name.trim()) errors.name = 'Boutique name is required';
    if (!boutiqueFormData.handle.trim()) {
      errors.handle = 'Handle/Username is required';
    } else if (/\s/.test(boutiqueFormData.handle)) {
      errors.handle = 'Handle cannot contain spaces';
    } else {
      const handleExists = boutiques.some(b => b.id !== myBoutique.id && b.handle.toLowerCase() === boutiqueFormData.handle.trim().toLowerCase());
      if (handleExists) {
        errors.handle = 'This username handle is already claimed';
      }
    }

    if (boutiqueFormData.logo && !/^https?:\/\//.test(boutiqueFormData.logo)) {
      errors.logo = 'Please enter a valid HTTP/HTTPS image URL';
    }
    if (boutiqueFormData.banner && !/^https?:\/\//.test(boutiqueFormData.banner)) {
      errors.banner = 'Please enter a valid HTTP/HTTPS image URL';
    }

    if (Object.keys(errors).length > 0) {
      setBoutiqueFormErrors(errors);
      showNotification('Boutique form contains errors. Please correct them.', 'error');
      return;
    }

    updateBoutique(myBoutique.id, {
      name: boutiqueFormData.name.trim(),
      handle: boutiqueFormData.handle.trim(),
      logo: boutiqueFormData.logo.trim(),
      banner: boutiqueFormData.banner.trim(),
      description: boutiqueFormData.description.trim(),
      address: boutiqueFormData.address.trim(),
      contactEmail: boutiqueFormData.contactEmail.trim(),
      contactPhone: boutiqueFormData.contactPhone.trim(),
      businessHours: boutiqueFormData.businessHours.trim(),
      city: boutiqueFormData.city || 'Paris',
      district: boutiqueFormData.district || 'Center',
      country: boutiqueFormData.country || 'France',
      postalCode: boutiqueFormData.postalCode || '75001',
      location: {
        id: `loc_${myBoutique.id}`,
        address: boutiqueFormData.address.trim(),
        city: boutiqueFormData.city || 'Paris',
        district: boutiqueFormData.district || 'Center',
        country: boutiqueFormData.country || 'France',
        postalCode: boutiqueFormData.postalCode || '75001',
        latitude: parseFloat(boutiqueFormData.lat) || 48.8668,
        longitude: parseFloat(boutiqueFormData.lng) || 2.3292
      },
      gpsCoordinates: {
        lat: parseFloat(boutiqueFormData.lat) || 48.8668,
        lng: parseFloat(boutiqueFormData.lng) || 2.3292
      },
      socialLinks: {
        instagram: boutiqueFormData.instagram.trim(),
        website: boutiqueFormData.website.trim(),
        tiktok: boutiqueFormData.tiktok.trim()
      }
    });

    showNotification('Boutique profile updated successfully!', 'success');
    setIsEditBoutiqueModalOpen(false);
  };

  // Filtered Atelier Noir catalog for products page
  const filteredSellerProducts = sellerProducts.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
                          p.brand.toLowerCase().includes(productSearch.toLowerCase()) ||
                          (p.sku && p.sku.toLowerCase().includes(productSearch.toLowerCase()));
    
    const matchesCategory = productCategoryFilter === 'all' || p.categoryId === productCategoryFilter;
    
    const matchesTab = 
      activeTab === 'all' ? p.status !== 'archived' : 
      activeTab === 'available' ? p.status === 'available' :
      activeTab === 'out_of_stock' ? p.status === 'out_of_stock' :
      activeTab === 'draft' ? p.status === 'draft' :
      activeTab === 'archived' ? p.status === 'archived' : true;
      
    return matchesSearch && matchesCategory && matchesTab;
  });

  // Watch for outside triggers on product details view from App context
  useEffect(() => {
    if (selectedProductId && activePage === 'seller_products') {
      const prd = products.find((p) => p.id === selectedProductId);
      if (prd && prd.boutiqueId === 'btq_1') {
        setViewingProduct(prd);
      }
    }
  }, [selectedProductId, activePage, products]);

  // Dynamic Sizes based on category selection
  const getAvailableSizesForCategory = (catId: string) => {
    if (catId === 'cat_shoes') {
      return SHOE_SIZES;
    }
    return APPAREL_SIZES;
  };

  // Validation logic for each wizard step
  const validateStep = (step: number, data = formData): boolean => {
    const errors: { [key: string]: string } = {};
    
    if (step === 1) {
      if (data.images.length === 0) {
        errors.images = 'Please select at least one high-resolution design image URL.';
      }
    } else if (step === 2) {
      if (!data.name || data.name.trim().length < 3) {
        errors.name = 'Product name is required (minimum 3 characters).';
      }
      if (!data.description || data.description.trim().length < 10) {
        errors.description = 'Product story/description is required (minimum 10 characters).';
      }
      const priceNum = parseFloat(data.price);
      if (isNaN(priceNum) || priceNum <= 0) {
        errors.price = 'Please enter a valid luxury listing price greater than $0.';
      }
      if (data.originalPrice) {
        const origPriceNum = parseFloat(data.originalPrice);
        if (isNaN(origPriceNum) || origPriceNum <= priceNum) {
          errors.originalPrice = 'Original price must exceed active listing price.';
        }
      }
      const stockNum = parseInt(data.stock, 10);
      if (isNaN(stockNum) || stockNum < 0) {
        errors.stock = 'Available stock capacity cannot be negative.';
      }
    } else if (step === 3) {
      if (!data.categoryId) {
        errors.categoryId = 'Primary category classification is required.';
      }
      if (data.colors.length === 0) {
        errors.colors = 'Please select at least one luxury color variant.';
      }
      if (data.sizes.length === 0) {
        errors.sizes = 'Please select at least one size variant.';
      }
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleOpenUploadWizard = () => {
    setFormData(initialFormState);
    setUploadStep(1);
    setFormErrors({});
    setImageInputUrl('');
    setIsUploadWizardOpen(true);
  };

  const handleAddImage = (isEdit = false) => {
    const url = isEdit ? editImageInputUrl : imageInputUrl;
    if (!url) return;
    
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      showNotification('Please provide a valid HTTP/HTTPS image address.', 'error');
      return;
    }

    if (isEdit) {
      setEditFormData(prev => ({
        ...prev,
        images: [...prev.images, url]
      }));
      setEditImageInputUrl('');
    } else {
      setFormData(prev => ({
        ...prev,
        images: [...prev.images, url]
      }));
      setImageInputUrl('');
    }
    showNotification('Image added to gallery slot', 'success');
  };

  const handleRemoveImage = (index: number, isEdit = false) => {
    if (isEdit) {
      setEditFormData(prev => ({
        ...prev,
        images: prev.images.filter((_, idx) => idx !== index)
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        images: prev.images.filter((_, idx) => idx !== index)
      }));
    }
  };

  const handleApplyPreset = (url: string, category: string, isEdit = false) => {
    if (isEdit) {
      setEditFormData(prev => {
        const alreadyExists = prev.images.includes(url);
        return {
          ...prev,
          categoryId: category,
          images: alreadyExists ? prev.images : [...prev.images, url]
        };
      });
    } else {
      setFormData(prev => {
        const alreadyExists = prev.images.includes(url);
        return {
          ...prev,
          categoryId: category,
          images: alreadyExists ? prev.images : [...prev.images, url]
        };
      });
    }
    showNotification('Visual preset configured', 'success');
  };

  const handleToggleColor = (color: string, isEdit = false) => {
    const setter = isEdit ? setEditFormData : setFormData;
    setter((prev) => {
      const alreadySelected = prev.colors.includes(color);
      return {
        ...prev,
        colors: alreadySelected 
          ? prev.colors.filter((c) => c !== color)
          : [...prev.colors, color]
      };
    });
  };

  const handleToggleSize = (size: string, isEdit = false) => {
    const setter = isEdit ? setEditFormData : setFormData;
    setter((prev) => {
      const alreadySelected = prev.sizes.includes(size);
      return {
        ...prev,
        sizes: alreadySelected
          ? prev.sizes.filter((s) => s !== size)
          : [...prev.sizes, size]
      };
    });
  };

  const handleAddTag = (tagStr: string, isEdit = false) => {
    const tag = tagStr.trim().toLowerCase();
    if (!tag) return;
    const setter = isEdit ? setEditFormData : setFormData;
    setter((prev) => {
      if (prev.tags.includes(tag)) return prev;
      return {
        ...prev,
        tags: [...prev.tags, tag]
      };
    });
  };

  const handleRemoveTag = (tag: string, isEdit = false) => {
    const setter = isEdit ? setEditFormData : setFormData;
    setter((prev) => ({
      ...prev,
      tags: prev.tags.filter((t) => t !== tag)
    }));
  };

  const handleWizardSubmit = (finalStatus?: 'available' | 'draft') => {
    const targetStatus = finalStatus || formData.status;
    const priceNum = parseFloat(formData.price);
    const originalPriceNum = formData.originalPrice ? parseFloat(formData.originalPrice) : undefined;
    const stockNum = parseInt(formData.stock, 10);

    const generatedSku = formData.sku || `AN-${formData.categoryId.substring(4).toUpperCase()}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`;

    const newProduct: Product = {
      id: `prd_${Math.random().toString(36).substr(2, 9)}`,
      sellerId: 'usr_seller_1',
      boutiqueId: 'btq_1',
      boutiqueName: 'Atelier Noir',
      name: formData.name,
      description: formData.description,
      caption: formData.caption || undefined,
      categoryId: formData.categoryId,
      subcategoryId: formData.subcategoryId || undefined,
      brand: formData.brand,
      condition: formData.condition,
      gender: formData.gender,
      ageGroup: formData.ageGroup,
      price: priceNum,
      originalPrice: originalPriceNum,
      currency: formData.currency,
      stock: stockNum,
      sku: generatedSku,
      images: formData.images,
      videoUrl: formData.videoUrl || undefined,
      colors: formData.colors,
      sizes: formData.sizes,
      material: formData.material || undefined,
      tags: formData.tags,
      visibility: formData.visibility,
      status: targetStatus,
      ratingsCount: 0,
      averageRating: 5.0,
      isAvailable: targetStatus === 'available' && stockNum > 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    addProduct(newProduct);
    showNotification(`Successfully listed "${formData.name}" design to catalog!`, 'success');
    setIsUploadWizardOpen(false);
  };

  // Duplicate a design with copying all visual facets
  const handleDuplicateProduct = (prd: Product) => {
    const duplicate: Product = {
      ...prd,
      id: `prd_${Math.random().toString(36).substr(2, 9)}`,
      name: `${prd.name} (Copy)`,
      sku: prd.sku ? `${prd.sku}-COPY` : `COPY-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
      status: 'draft',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ratingsCount: 0,
      averageRating: 5.0,
    };
    addProduct(duplicate);
    showNotification(`Duplicated "${prd.name}" as draft!`, 'success');
  };

  // Toggle Archive status
  const handleToggleArchive = (prd: Product) => {
    const isArchived = prd.status === 'archived';
    const nextStatus = isArchived ? 'available' : 'archived';
    updateProduct(prd.id, { status: nextStatus, isAvailable: nextStatus === 'available' && prd.stock > 0 });
    showNotification(
      isArchived ? `Restored "${prd.name}" to boutique catalog.` : `Archived "${prd.name}" design file.`,
      'success'
    );
    // Refresh modal states if opened
    if (viewingProduct?.id === prd.id) {
      setViewingProduct(prev => prev ? { ...prev, status: nextStatus } : null);
    }
  };

  // Open Edit Modal with full dataset preloaded
  const handleOpenEditModal = (prd: Product) => {
    setEditingProductId(prd.id);
    setEditFormData({
      name: prd.name,
      description: prd.description,
      caption: prd.caption || '',
      categoryId: prd.categoryId,
      subcategoryId: prd.subcategoryId || '',
      brand: prd.brand || 'Atelier Noir',
      condition: prd.condition || 'new',
      gender: prd.gender || 'women',
      ageGroup: prd.ageGroup || 'adult',
      price: prd.price.toString(),
      originalPrice: prd.originalPrice ? prd.originalPrice.toString() : '',
      currency: prd.currency || 'USD',
      stock: prd.stock.toString(),
      sku: prd.sku || '',
      images: prd.images,
      videoUrl: prd.videoUrl || '',
      colors: prd.colors,
      sizes: prd.sizes,
      material: prd.material || '',
      tags: prd.tags,
      visibility: prd.visibility || 'public',
      status: prd.status || 'available',
    });
    setFormErrors({});
    setEditImageInputUrl('');
    setIsEditModalOpen(true);
  };

  // Submit edits
  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProductId) return;

    const valid = validateStep(1, editFormData) && validateStep(2, editFormData) && validateStep(3, editFormData);
    if (!valid) {
      showNotification('Form validation failed. Review detailed specifications.', 'error');
      return;
    }

    const priceNum = parseFloat(editFormData.price);
    const originalPriceNum = editFormData.originalPrice ? parseFloat(editFormData.originalPrice) : undefined;
    const stockNum = parseInt(editFormData.stock, 10);

    const updatedData: Partial<Product> = {
      name: editFormData.name,
      description: editFormData.description,
      caption: editFormData.caption || undefined,
      categoryId: editFormData.categoryId,
      subcategoryId: editFormData.subcategoryId || undefined,
      brand: editFormData.brand,
      condition: editFormData.condition,
      gender: editFormData.gender,
      ageGroup: editFormData.ageGroup,
      price: priceNum,
      originalPrice: originalPriceNum,
      stock: stockNum,
      sku: editFormData.sku,
      images: editFormData.images,
      videoUrl: editFormData.videoUrl || undefined,
      colors: editFormData.colors,
      sizes: editFormData.sizes,
      material: editFormData.material || undefined,
      tags: editFormData.tags,
      visibility: editFormData.visibility,
      status: editFormData.status,
      isAvailable: editFormData.status === 'available' && stockNum > 0,
      updatedAt: new Date().toISOString()
    };

    updateProduct(editingProductId, updatedData);
    showNotification('Catalog specs updated successfully!', 'success');
    setIsEditModalOpen(false);

    // Sync details view if open
    if (viewingProduct?.id === editingProductId) {
      setViewingProduct(prev => prev ? { ...prev, ...updatedData } : null);
    }
  };

  const handleConfirmDelete = () => {
    if (!productToDelete) return;
    deleteProduct(productToDelete.id);
    showNotification(`Deleted design "${productToDelete.name}" from catalog.`, 'info');
    setProductToDelete(null);
    if (viewingProduct?.id === productToDelete.id) {
      setViewingProduct(null);
    }
  };

  // --- SUB PAGE RENDERS ---

  // 1. SELLER DASHBOARD
  const renderDashboard = () => {
    return (
      <div className="space-y-8 select-none text-left">
        {/* Slogan */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">{(myBoutique?.name) || 'Atelier Noir'} Suite</h2>
            <p className="text-xs text-zinc-400 font-medium">Boutique Management, Analytics & Curation</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => handleOpenEditBoutique(myBoutique)} className="gap-1.5 font-bold border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900/60">
              <Edit2 className="w-3.5 h-3.5 text-zinc-500" /> Edit Boutique Profile
            </Button>
            <Button size="sm" onClick={handleOpenUploadWizard} className="gap-1.5 font-bold">
              <Plus className="w-4 h-4" /> Add Product Design
            </Button>
          </div>
        </div>

        {/* Big Metrics Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-5 flex items-center gap-4 border-l-4 border-l-zinc-900 dark:border-l-white">
            <div className="p-3 bg-zinc-50 dark:bg-zinc-850 rounded-2xl text-zinc-900 dark:text-white">
              <DollarSign className="w-5 h-5" />
            </div>
            <div className="leading-tight">
              <span className="text-4xs font-extrabold uppercase tracking-widest text-zinc-400">Total Sales</span>
              <h3 className="text-lg font-extrabold text-zinc-900 dark:text-white mt-1">$14,840</h3>
              <p className="text-[10px] font-semibold text-emerald-500 mt-0.5">+12.4% MoM</p>
            </div>
          </Card>

          <Card className="p-5 flex items-center gap-4">
            <div className="p-3 bg-zinc-50 dark:bg-zinc-850 rounded-2xl text-zinc-900 dark:text-white">
              <Eye className="w-5 h-5" />
            </div>
            <div className="leading-tight">
              <span className="text-4xs font-extrabold uppercase tracking-widest text-zinc-400">Catalog Views</span>
              <h3 className="text-lg font-extrabold text-zinc-900 dark:text-white mt-1">48,200</h3>
              <p className="text-[10px] font-semibold text-emerald-500 mt-0.5">+8.2% MoM</p>
            </div>
          </Card>

          <Card className="p-5 flex items-center gap-4">
            <div className="p-3 bg-zinc-50 dark:bg-zinc-850 rounded-2xl text-zinc-900 dark:text-white">
              <Users className="w-5 h-5" />
            </div>
            <div className="leading-tight">
              <span className="text-4xs font-extrabold uppercase tracking-widest text-zinc-400">Followers</span>
              <h3 className="text-lg font-extrabold text-zinc-900 dark:text-white mt-1">14,800</h3>
              <p className="text-[10px] font-semibold text-emerald-500 mt-0.5">+24.5% MoM</p>
            </div>
          </Card>

          <Card className="p-5 flex items-center gap-4">
            <div className="p-3 bg-zinc-50 dark:bg-zinc-850 rounded-2xl text-zinc-900 dark:text-white">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div className="leading-tight">
              <span className="text-4xs font-extrabold uppercase tracking-widest text-zinc-400">Active designs</span>
              <h3 className="text-lg font-extrabold text-zinc-900 dark:text-white mt-1">{sellerProducts.length}</h3>
              <p className="text-[10px] font-semibold text-zinc-400 mt-0.5">Capacity: unlimited</p>
            </div>
          </Card>
        </div>

        {/* Dashboard Visual Analytics chart mockup */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="p-6 lg:col-span-2 text-left space-y-4">
            <div className="flex justify-between items-center border-b border-zinc-50 dark:border-zinc-850 pb-3">
              <div className="space-y-0.5">
                <h3 className="text-xs font-extrabold uppercase tracking-widest text-zinc-400">Engagement analytics</h3>
                <h4 className="text-sm font-bold text-zinc-900 dark:text-white">Monthly Store Views</h4>
              </div>
              <Badge variant="success">Pro Plan</Badge>
            </div>

            <div className="h-56 relative w-full flex items-end">
              <svg className="w-full h-full select-none" viewBox="0 0 400 150">
                <defs>
                  <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#18181b" stopOpacity="0.1" />
                    <stop offset="100%" stopColor="#18181b" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                <line x1="0" y1="30" x2="400" y2="30" stroke="#f4f4f5" strokeWidth="1" strokeDasharray="5,5" className="dark:stroke-zinc-800" />
                <line x1="0" y1="80" x2="400" y2="80" stroke="#f4f4f5" strokeWidth="1" strokeDasharray="5,5" className="dark:stroke-zinc-800" />
                <line x1="0" y1="130" x2="400" y2="130" stroke="#f4f4f5" strokeWidth="1" strokeDasharray="5,5" className="dark:stroke-zinc-800" />

                <path
                  d="M 10,130 Q 80,100 150,50 T 290,90 T 390,20 L 390,140 L 10,140 Z"
                  fill="url(#chartGradient)"
                  className="dark:fill-white/5"
                />

                <path
                  d="M 10,130 Q 80,100 150,50 T 290,90 T 390,20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3.5"
                  className="text-zinc-900 dark:text-white"
                />

                <circle cx="390" cy="20" r="4.5" fill="currentColor" className="text-zinc-900 dark:text-white" />
              </svg>
              <div className="absolute bottom-[-16px] left-0 right-0 flex justify-between px-2 text-[9px] font-bold font-mono text-zinc-400">
                <span>Jan</span>
                <span>Feb</span>
                <span>Mar</span>
                <span>Apr</span>
                <span>May</span>
                <span>Jun</span>
                <span>Jul</span>
              </div>
            </div>
          </Card>

          {/* Quick Tasks & Alerts */}
          <Card className="p-6 text-left space-y-4">
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-zinc-400 border-b border-zinc-50 dark:border-zinc-850 pb-3">
              Boutique Checklist
            </h3>
            <div className="space-y-3.5">
              <div className="flex gap-3 items-start">
                <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <div className="text-left leading-normal">
                  <h5 className="text-xs font-bold text-zinc-900 dark:text-white">Complete Pro verification</h5>
                  <p className="text-[10px] font-semibold text-zinc-400">ID and Boutique address submitted.</p>
                </div>
              </div>
              <div className="flex gap-3 items-start">
                <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <div className="text-left leading-normal">
                  <h5 className="text-xs font-bold text-zinc-900 dark:text-white">Active Stripe merchant links</h5>
                  <p className="text-[10px] font-semibold text-zinc-400">Accepting global card payments.</p>
                </div>
              </div>
              <div className="flex gap-3 items-start">
                <div className="w-4 h-4 rounded-full border-2 border-zinc-200 dark:border-zinc-700 shrink-0 mt-0.5" />
                <div className="text-left leading-normal">
                  <h5 className="text-xs font-bold text-zinc-900 dark:text-white">Post curated weekly story</h5>
                  <p className="text-[10px] font-semibold text-zinc-400">Post stories of cashmere weaving.</p>
                </div>
              </div>
            </div>
            
            <div className="pt-2 border-t border-zinc-50 dark:border-zinc-850">
              <Button variant="outline" size="sm" fullWidth onClick={() => setActivePage('seller_stories')}>
                Go to Stories
              </Button>
            </div>
          </Card>
        </div>

        {/* Recent Design list preview with short metrics */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-zinc-400 pl-1">Recent Catalog Drafts</h3>
            <button onClick={() => setActivePage('seller_products')} className="text-xs font-bold text-zinc-900 dark:text-white flex items-center gap-1 hover:underline">
              View Catalog <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {sellerProducts.slice(0, 3).length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {sellerProducts.slice(0, 3).map((p) => (
                <Card key={p.id} className="p-4 flex gap-4 items-center">
                  <div className="w-16 h-20 bg-zinc-50 dark:bg-zinc-850 rounded-xl overflow-hidden shrink-0">
                    <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </div>
                  <div className="text-left min-w-0 space-y-1">
                    <h4 className="text-xs font-bold text-zinc-900 dark:text-white truncate">{p.name}</h4>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold">${p.price}</span>
                      <Badge variant={p.status === 'available' ? 'success' : p.status === 'draft' ? 'neutral' : 'warning'}>
                        {p.status}
                      </Badge>
                    </div>
                    <p className="text-5xs font-semibold text-zinc-400 font-mono tracking-wider">SKU: {p.sku || 'NONE'}</p>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <EmptyState title="No active designs" description="Listing styles places them here." actionText="Create listing" onAction={handleOpenUploadWizard} />
          )}
        </div>
      </div>
    );
  };

  // 2. SELLER PRODUCTS PAGE (Interactive catalogue)
  const renderProducts = () => {
    return (
      <div className="space-y-6 select-none text-left">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">Active Designs</h2>
            <p className="text-xs text-zinc-400 font-semibold">Your boutique's currently running collection catalog</p>
          </div>
          <Button size="sm" onClick={handleOpenUploadWizard} className="gap-1.5 font-bold">
            <Plus className="w-4 h-4" /> Add Product Design
          </Button>
        </div>

        {/* Toolbar: Tabs & Search / Filter */}
        <div className="flex flex-col lg:flex-row gap-4 justify-between border-b border-zinc-100 dark:border-zinc-800/60 pb-2">
          {/* Status Tabs */}
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
            {([
              { id: 'all', label: 'All Active' },
              { id: 'available', label: 'Available' },
              { id: 'out_of_stock', label: 'Out of Stock' },
              { id: 'draft', label: 'Drafts' },
              { id: 'archived', label: 'Archived' }
            ] as const).map((tab) => {
              const count = tab.id === 'all' 
                ? sellerProducts.filter(p => p.status !== 'archived').length
                : sellerProducts.filter(p => p.status === tab.id).length;
              
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 shadow-sm'
                      : 'bg-zinc-100 text-zinc-500 hover:text-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
                  }`}
                >
                  {tab.label} ({count})
                </button>
              );
            })}
          </div>

          {/* Filtering controllers */}
          <div className="flex gap-2 shrink-0">
            {/* Local Search input */}
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
              <input
                type="text"
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                placeholder="Search SKU, name, brand..."
                className="pl-10 pr-4 py-2 w-48 bg-zinc-100 focus:bg-white dark:bg-zinc-900 text-xs font-bold uppercase tracking-wider border border-transparent focus:border-zinc-300 dark:focus:border-zinc-800 rounded-full outline-none transition-all"
              />
              {productSearch && (
                <button onClick={() => setProductSearch('')} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700">
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            {/* Category selection */}
            <select
              value={productCategoryFilter}
              onChange={(e) => setProductCategoryFilter(e.target.value)}
              className="px-4 py-2 bg-zinc-100 dark:bg-zinc-900 text-xs font-bold uppercase tracking-wider border border-transparent rounded-full outline-none cursor-pointer text-zinc-600 dark:text-zinc-300"
            >
              <option value="all">All Categories</option>
              {categories.filter(c => c.id !== 'cat_all' && !c.parentId).map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Product Grid */}
        {filteredSellerProducts.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
            {filteredSellerProducts.map((p) => {
              const displayCategory = categories.find((c) => c.id === p.categoryId)?.name || 'Fashion';
              
              return (
                <Card key={p.id} className="overflow-hidden group flex flex-col justify-between hoverEffect">
                  {/* Image & Quick Action Overlay */}
                  <div className="aspect-[3/4] bg-zinc-100 dark:bg-zinc-900 relative overflow-hidden">
                    <img
                      src={p.images[0]}
                      alt={p.name}
                      onClick={() => setViewingProduct(p)}
                      className="w-full h-full object-cover cursor-pointer group-hover:scale-103 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                    
                    {/* Floating top right action bar */}
                    <div className="absolute top-3 right-3 flex gap-2">
                      <button
                        onClick={() => handleOpenEditModal(p)}
                        title="Edit specifications"
                        className="p-2.5 rounded-full bg-white/95 dark:bg-zinc-900/95 text-zinc-700 dark:text-zinc-300 shadow-xs hover:scale-105 hover:bg-white transition-all cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      
                      <button
                        onClick={() => setProductToDelete(p)}
                        title="Permanently Delete"
                        className="p-2.5 rounded-full bg-white/95 dark:bg-zinc-900/95 text-rose-600 shadow-xs hover:scale-105 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-all cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Floating bottom badges */}
                    <div className="absolute bottom-3 left-3 flex flex-wrap gap-1.5">
                      <Badge variant={p.stock > 10 ? 'success' : p.stock > 0 ? 'warning' : 'danger'}>
                        {p.stock > 0 ? `${p.stock} In Stock` : 'Out of Stock'}
                      </Badge>
                      <Badge variant={p.status === 'available' ? 'info' : p.status === 'draft' ? 'neutral' : 'warning'}>
                        {p.status}
                      </Badge>
                    </div>
                  </div>

                  {/* Body Info */}
                  <div className="p-5 space-y-2 text-left">
                    <div className="flex justify-between items-start">
                      <span className="text-[9px] font-extrabold uppercase tracking-widest text-zinc-400">
                        {displayCategory}
                      </span>
                      <span className="text-[9px] font-mono font-bold text-zinc-400 uppercase">
                        {p.sku || 'NO-SKU'}
                      </span>
                    </div>

                    <h4
                      onClick={() => setViewingProduct(p)}
                      className="text-xs font-bold text-zinc-900 dark:text-white cursor-pointer hover:underline truncate"
                    >
                      {p.name}
                    </h4>

                    {/* Price and Action Button Row */}
                    <div className="flex justify-between items-center pt-2 border-t border-zinc-50 dark:border-zinc-850/60">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-sm font-black text-zinc-900 dark:text-white">
                          ${p.price}
                        </span>
                        {p.originalPrice && (
                          <span className="text-[10px] font-medium text-zinc-400 line-through">
                            ${p.originalPrice}
                          </span>
                        )}
                      </div>

                      {/* Dropdown Action menu button */}
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleDuplicateProduct(p)}
                          title="Duplicate listing"
                          className="p-1.5 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleToggleArchive(p)}
                          title={p.status === 'archived' ? 'Restore to Catalog' : 'Archive Product'}
                          className="p-1.5 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors cursor-pointer"
                        >
                          <Archive className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        ) : (
          <EmptyState
            title="No matching designs found"
            description="Adjust your search query or select a different tab filter to view products."
            actionText="Clear Filters"
            onAction={() => {
              setProductSearch('');
              setProductCategoryFilter('all');
              setActiveTab('all');
            }}
          />
        )}
      </div>
    );
  };

  // 3. SELLER COLLECTIONS
  const renderCollections = () => {
    const myCollections = collections.filter((c) => c.boutiqueId === 'btq_1');

    const handleOpenCreateCollection = () => {
      setEditingCollectionId(null);
      setColFormName('');
      setColFormDesc('');
      setColFormCover('https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?auto=format&fit=crop&w=800&q=80');
      setColFormProductIds([]);
      setIsCollectionModalOpen(true);
    };

    const handleOpenEditCollection = (col: any) => {
      setEditingCollectionId(col.id);
      setColFormName(col.name);
      setColFormDesc(col.description || '');
      setColFormCover(col.coverImage);
      setColFormProductIds(col.productIds || []);
      setIsCollectionModalOpen(true);
    };

    return (
      <div className="space-y-6 select-none text-left max-w-4xl mx-auto">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="font-serif text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">Curated Collections</h2>
            <p className="text-xs text-zinc-400 font-semibold">Group designs into themed luxury catalog capsules</p>
          </div>
          <Button size="sm" onClick={handleOpenCreateCollection} className="gap-1.5 font-bold bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100">
            <Plus className="w-4 h-4" /> Create Capsule
          </Button>
        </div>

        {myCollections.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {myCollections.map((col) => (
              <Card key={col.id} className="overflow-hidden relative group h-64 rounded-[32px] border border-transparent bg-zinc-900 shadow-md">
                <img
                  src={col.coverImage}
                  alt={col.name}
                  className="absolute inset-0 w-full h-full object-cover opacity-45 group-hover:scale-102 transition-all duration-500"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent pointer-events-none" />
                
                {/* Management Actions */}
                <div className="absolute top-4 right-4 flex gap-2 z-10 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <button
                    onClick={() => handleOpenEditCollection(col)}
                    className="p-2 rounded-full bg-white/95 text-zinc-800 hover:bg-white hover:scale-105 transition-all shadow-sm cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => {
                      deleteCollection(col.id);
                      showNotification('Collection deleted successfully', 'success');
                    }}
                    className="p-2 rounded-full bg-white/95 text-rose-600 hover:bg-white hover:scale-105 transition-all shadow-sm cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="absolute bottom-6 left-6 right-6 text-white space-y-1 select-none pointer-events-none">
                  <span className="text-[9px] font-extrabold uppercase tracking-widest bg-black/40 backdrop-blur-xs px-2 py-0.5 rounded-full">
                    {col.productIds.length} {col.productIds.length === 1 ? 'Design' : 'Designs'}
                  </span>
                  <h3 className="font-serif text-xl font-bold mt-2">{col.name}</h3>
                  <p className="text-[10px] text-zinc-350 font-semibold line-clamp-2 max-w-sm">{col.description || 'No description provided.'}</p>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <EmptyState
            title="No collections created yet"
            description="Create catalog curations to group your boutique designs into seasonal collections or editorial style files."
            actionText="Create Capsule"
            onAction={handleOpenCreateCollection}
          />
        )}
      </div>
    );
  };

  // 4. SELLER STORIES
  const renderStories = () => {
    const myStories = stories.filter((s) => s.boutiqueId === 'btq_1');

    return (
      <div className="space-y-6 select-none text-left max-w-4xl mx-auto">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="font-serif text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">Boutique Stories</h2>
            <p className="text-xs text-zinc-400 font-semibold">Post behind-the-scenes designs, active clips, and fitting tutorials (expires in 24h)</p>
          </div>
          <Button size="sm" onClick={() => setIsStoryModalOpen(true)} className="gap-1.5 font-bold bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100">
            <Plus className="w-4 h-4" /> Upload Story Clip
          </Button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {/* Create Button Card */}
          <Card 
            className="aspect-[9/16] border-2 border-dashed border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600 transition-all flex flex-col items-center justify-center text-center p-4 rounded-[24px] cursor-pointer" 
            onClick={() => setIsStoryModalOpen(true)}
          >
            <Plus className="w-6 h-6 text-zinc-400 mb-2" />
            <h5 className="text-xs font-bold text-zinc-900 dark:text-white">Add New Story</h5>
            <p className="text-4xs text-zinc-400 font-semibold max-w-[120px] mt-1">Accepts portrait images or videos</p>
          </Card>

          {/* Stories List */}
          {myStories.map((story) => (
            <Card key={story.id} className="aspect-[9/16] overflow-hidden relative bg-zinc-950 flex flex-col justify-between p-4 text-white border border-transparent rounded-[24px] group">
              <img
                src={story.mediaUrl}
                alt="Story Thumbnail"
                className="absolute inset-0 w-full h-full object-cover opacity-60 pointer-events-none"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent pointer-events-none" />
              
              <div className="z-10 flex justify-between items-start w-full">
                <Badge variant="neutral" className="bg-black/50 text-white border-0 text-[8px] font-mono">
                  {(() => {
                    const timeLeft = new Date(story.expiresAt).getTime() - Date.now();
                    const hrsLeft = Math.max(0, Math.floor(timeLeft / 3600000));
                    return hrsLeft > 0 ? `${hrsLeft}h left` : 'expiring soon';
                  })()}
                </Badge>
                
                <button
                  onClick={() => {
                    deleteStory(story.id);
                    showNotification('Story removed successfully', 'success');
                  }}
                  className="p-1.5 rounded-full bg-black/60 hover:bg-rose-600 text-white transition-all cursor-pointer"
                  title="Delete Story"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>

              <div className="z-10 leading-tight pointer-events-none">
                <p className="text-xs font-bold truncate">{story.caption || 'Active story clip'}</p>
                <p className="text-4xs text-zinc-300 font-mono mt-0.5">{story.viewsCount} {story.viewsCount === 1 ? 'view' : 'views'}</p>
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  };

  // 5. SELLER ANALYTICS
  const renderAnalytics = () => {
    return (
      <div className="space-y-6 select-none text-left">
        <div>
          <h2 className="font-serif text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">Advanced Analytics</h2>
          <p className="text-xs text-zinc-400 font-semibold">Deep data reports on boutique performance and shoppers</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="p-6 text-left space-y-4">
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-zinc-400">Traffic Demographics</h3>
            <div className="space-y-3.5">
              <div>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span>Paris, France</span>
                  <span>45%</span>
                </div>
                <div className="h-2 w-full bg-zinc-100 dark:bg-zinc-880 rounded-full overflow-hidden">
                  <div className="h-full bg-zinc-900 dark:bg-white rounded-full" style={{ width: '45%' }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span>London, United Kingdom</span>
                  <span>30%</span>
                </div>
                <div className="h-2 w-full bg-zinc-100 dark:bg-zinc-880 rounded-full overflow-hidden">
                  <div className="h-full bg-zinc-900 dark:bg-white rounded-full" style={{ width: '30%' }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span>New York, United States</span>
                  <span>15%</span>
                </div>
                <div className="h-2 w-full bg-zinc-100 dark:bg-zinc-880 rounded-full overflow-hidden">
                  <div className="h-full bg-zinc-900 dark:bg-white rounded-full" style={{ width: '15%' }} />
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-6 text-left space-y-4">
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-zinc-400">Conversion Funnel</h3>
            <div className="space-y-3.5">
              <div className="flex justify-between items-center text-xs font-bold border-b border-zinc-50 dark:border-zinc-850 pb-2">
                <span>Total Catalog Views</span>
                <span className="font-mono text-zinc-400">48.2k</span>
              </div>
              <div className="flex justify-between items-center text-xs font-bold border-b border-zinc-50 dark:border-zinc-850 pb-2">
                <span>Items added to wishlist</span>
                <span className="font-mono text-zinc-400">12.8k (26.5%)</span>
              </div>
              <div className="flex justify-between items-center text-xs font-bold pb-2">
                <span>Completed Checkout Sales</span>
                <span className="font-mono text-emerald-500">1.4k (2.9%)</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    );
  };

  // 6. SELLER SUBSCRIPTION (Pro boutique billing, invoicing and premium promotion manager)
  const renderSubscription = () => {
    const expiryDate = myBoutique?.subscriptionExpiry ? new Date(myBoutique.subscriptionExpiry) : null;
    const isExpired = expiryDate ? expiryDate.getTime() < Date.now() : true;
    const daysLeft = expiryDate ? Math.ceil((expiryDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24)) : 0;

    // Filter relevant invoices
    const myInvoices = invoices.filter(inv => inv.targetId === myBoutique?.id || inv.name === myBoutique?.name);
    const myPromotions = promotions.filter(p => p.boutiqueId === myBoutique?.id);

    const handleSubscriptionPayment = (e: React.FormEvent) => {
      e.preventDefault();
      if (renewProvider !== 'card' && !renewPhone) {
        showNotification('Please enter your Mobile Money number', 'error');
        return;
      }
      const paymentLabel = renewProvider === 'card' ? 'Visa Card' : renewProvider === 'mtn' ? 'MTN Mobile Money' : 'Airtel Money';
      
      // Call renew subscription inside context
      renewSubscription(myBoutique.id, paymentLabel, 10000);
      showNotification('UGX 10,000 subscription payment completed successfully! Plan extended.', 'success');
      setRenewPhone('');
    };

    const handlePromotionPayment = (e: React.FormEvent) => {
      e.preventDefault();
      if (promoType === 'boost_product' && !promoProductId) {
        showNotification('Please select a product design to boost', 'error');
        return;
      }
      if (promoProvider !== 'card' && !promoPhone) {
        showNotification('Please enter your Mobile Money phone number', 'error');
        return;
      }

      const cost = promoType === 'boost_product'
        ? (promoDurationDays === 3 ? 5000 : promoDurationDays === 7 ? 10000 : 30000)
        : (promoDurationDays === 7 ? 20000 : 50000);

      const purposeLabel = promoType === 'boost_product' ? 'Boost Product' : 'Featured Boutique';
      const paymentLabel = promoProvider === 'card' ? 'Visa Card' : promoProvider === 'mtn' ? 'MTN Mobile Money' : 'Airtel Money';

      // Submit promotion
      addPromotion({
        boutiqueId: myBoutique.id,
        boutiqueName: myBoutique.name,
        type: promoType,
        productId: promoType === 'boost_product' ? promoProductId : undefined,
        durationDays: promoDurationDays,
        cost,
      });

      // Submit corresponding invoice
      addInvoice({
        transactionId: `TXN${Math.floor(10000000 + Math.random() * 90000000)}`,
        name: myBoutique.name,
        phone: promoPhone,
        email: myBoutique.contactEmail || user?.email || 'seller@stor.ug',
        amount: cost,
        currency: 'UGX',
        paymentMethod: paymentLabel,
        purpose: purposeLabel,
        targetId: promoType === 'boost_product' ? promoProductId : myBoutique.id
      });

      showNotification(`${purposeLabel} campaign submitted and is under admin priority review!`, 'success');
      
      // Reset promotion states
      setPromoPhone('');
      setPromoProductId('');
    };

    return (
      <div className="space-y-6 select-none text-left max-w-5xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">Flagship Operations</h2>
            <p className="text-xs text-zinc-400 font-semibold">Manage your billing account, subscription renewals, and campaign promotions</p>
          </div>

          {/* Sub Navigation Tabs */}
          <div className="flex bg-zinc-100 dark:bg-zinc-900 p-1 rounded-2xl border border-zinc-200/50 dark:border-zinc-800/50 self-start">
            <button
              onClick={() => setSubTab('billing')}
              className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                subTab === 'billing'
                  ? 'bg-white text-zinc-900 shadow-xs dark:bg-zinc-850 dark:text-white'
                  : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300'
              }`}
            >
              Billing & Invoices
            </button>
            <button
              onClick={() => setSubTab('promotions')}
              className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                subTab === 'promotions'
                  ? 'bg-white text-zinc-900 shadow-xs dark:bg-zinc-850 dark:text-white'
                  : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300'
              }`}
            >
              Promotions & Marketing
            </button>
          </div>
        </div>

        {subTab === 'billing' ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-2">
            {/* Subscription Status Card */}
            <div className="lg:col-span-2 space-y-6">
              <Card className="p-6 relative overflow-hidden rounded-[24px]">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[9px] font-extrabold uppercase tracking-widest text-zinc-400">Current Plan Tier</span>
                    <h3 className="font-serif text-xl font-bold mt-1 text-zinc-900 dark:text-white">Stor Boutique Pro</h3>
                    <p className="text-[10px] text-zinc-400 font-semibold mt-1">
                      Professional showcase dashboard, high-definition stories, direct messaging channel, lookbooks & capsules.
                    </p>
                  </div>
                  <Badge variant={myBoutique?.approvalStatus === 'pending' ? 'warning' : isExpired ? 'danger' : 'success'}>
                    {myBoutique?.approvalStatus === 'pending'
                      ? 'Pending Approval'
                      : isExpired
                      ? 'Expired'
                      : 'Active'}
                  </Badge>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-4 border-t border-zinc-100 dark:border-zinc-800/80 pt-4">
                  <div>
                    <span className="text-4xs font-bold uppercase tracking-wider text-zinc-400">Subscription Cost</span>
                    <p className="text-sm font-black text-zinc-900 dark:text-white mt-1">10,000 UGX / Month</p>
                  </div>
                  <div>
                    <span className="text-4xs font-bold uppercase tracking-wider text-zinc-400">Expiry Timeline</span>
                    <p className="text-sm font-black text-zinc-900 dark:text-white mt-1">
                      {isExpired ? 'Expired ' : ''}
                      {expiryDate ? expiryDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Never'}
                      <span className="text-4xs font-semibold text-zinc-400 block mt-0.5">
                        ({isExpired ? `${Math.abs(daysLeft)} days ago` : `${daysLeft} days remaining`})
                      </span>
                    </p>
                  </div>
                </div>
              </Card>

              {/* Invoice History Section */}
              <div className="space-y-3">
                <h4 className="text-xs font-extrabold uppercase tracking-widest text-zinc-400 pl-1">Payment & Invoice History</h4>
                {myInvoices.length > 0 ? (
                  <Card className="overflow-hidden rounded-[20px] divide-y divide-zinc-100 dark:divide-zinc-900">
                    {myInvoices.map((inv) => (
                      <div key={inv.id} className="p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                        <div className="text-left space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-zinc-900 dark:text-white">{inv.purpose}</span>
                            <Badge variant="success">Paid</Badge>
                          </div>
                          <p className="text-[10px] text-zinc-400 font-semibold">
                            Ref: {inv.transactionId} • {inv.paymentMethod} • {new Date(inv.date).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="text-xs font-black text-zinc-900 dark:text-white">
                            {inv.amount.toLocaleString()} {inv.currency}
                          </span>
                        </div>
                      </div>
                    ))}
                  </Card>
                ) : (
                  <Card className="p-8 text-center rounded-[20px] border border-dashed text-zinc-400 text-xs">
                    No billing invoices recorded yet. Complete a plan renewal to register invoices.
                  </Card>
                )}
              </div>
            </div>

            {/* Quick Renewal Pay Form */}
            <div>
              <Card className="p-6 rounded-[24px] space-y-4">
                <div>
                  <h4 className="text-xs font-extrabold uppercase tracking-widest text-zinc-900 dark:text-white">Quick Renewal Portal</h4>
                  <p className="text-[10px] text-zinc-400 font-semibold mt-0.5">Renew your monthly Stor subscription safely via Mobile Money or Visa Card.</p>
                </div>

                <form onSubmit={handleSubscriptionPayment} className="space-y-4">
                  {/* Provider Selection */}
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'mtn', label: 'MTN MoMo' },
                      { id: 'airtel', label: 'Airtel Pay' },
                      { id: 'card', label: 'Visa/Card' }
                    ].map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setRenewProvider(p.id as any)}
                        className={`py-2 rounded-xl border text-[9px] font-bold text-center uppercase tracking-wider transition-all cursor-pointer ${
                          renewProvider === p.id
                            ? 'border-zinc-900 bg-zinc-50 text-zinc-900 dark:border-white dark:bg-zinc-800 dark:text-white'
                            : 'border-zinc-100 text-zinc-400 dark:border-zinc-850'
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>

                  {renewProvider !== 'card' ? (
                    <Input
                      label="Mobile Money Number"
                      placeholder="e.g. 0771234567"
                      value={renewPhone}
                      onChange={(e) => setRenewPhone(e.target.value)}
                      required
                    />
                  ) : (
                    <div className="space-y-3 text-left">
                      <Input label="Card Number" placeholder="**** **** **** 1234" value="4111 1111 1111 1111" disabled />
                      <div className="grid grid-cols-2 gap-3">
                        <Input label="Expiry" placeholder="MM/YY" value="12/28" disabled />
                        <Input label="CVC" placeholder="***" value="***" disabled />
                      </div>
                    </div>
                  )}

                  <div className="pt-2">
                    <Button type="submit" fullWidth className="bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100 py-3 font-bold">
                      Pay 10,000 UGX
                    </Button>
                  </div>
                </form>
              </Card>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-2">
            {/* Active Marketing Campaigns */}
            <div className="lg:col-span-2 space-y-6">
              <div className="space-y-3">
                <h4 className="text-xs font-extrabold uppercase tracking-widest text-zinc-400 pl-1">Active Promotion & Boost Campaigns</h4>
                {myPromotions.length > 0 ? (
                  <Card className="overflow-hidden rounded-[20px] divide-y divide-zinc-100 dark:divide-zinc-900">
                    {myPromotions.map((p) => (
                      <div key={p.id} className="p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                        <div className="text-left space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-zinc-900 dark:text-white">
                              {p.type === 'boost_product' ? 'Product Boost Card' : 'Featured Boutique Banner'}
                            </span>
                            <Badge variant={p.status === 'active' ? 'success' : p.status === 'pending' ? 'warning' : 'danger'}>
                              {p.status}
                            </Badge>
                          </div>
                          <p className="text-[10px] text-zinc-400 font-semibold">
                            Duration: {p.durationDays} Days • Cost: {p.cost.toLocaleString()} UGX
                          </p>
                          {p.expiresAt && (
                            <p className="text-4xs text-zinc-400 font-bold uppercase tracking-wider">
                              Expires: {new Date(p.expiresAt).toLocaleDateString()}
                            </p>
                          )}
                        </div>
                        <div className="text-right">
                          <span className="text-xs font-black text-zinc-900 dark:text-white">
                            {p.cost.toLocaleString()} UGX
                          </span>
                        </div>
                      </div>
                    ))}
                  </Card>
                ) : (
                  <Card className="p-8 text-center rounded-[20px] border border-dashed text-zinc-400 text-xs leading-normal">
                    <Sparkles className="w-8 h-8 text-zinc-300 mx-auto mb-2" />
                    No marketing campaigns are currently running. Initiate a boost to highlight your products on the customer discover tab.
                  </Card>
                )}
              </div>
            </div>

            {/* Campaign Config Form */}
            <div>
              <Card className="p-6 rounded-[24px] space-y-4">
                <div>
                  <h4 className="text-xs font-extrabold uppercase tracking-widest text-zinc-900 dark:text-white">Configure Promotion</h4>
                  <p className="text-[10px] text-zinc-400 font-semibold mt-0.5">Acquire priority visibility in lookbook searches and boutique listings.</p>
                </div>

                <form onSubmit={handlePromotionPayment} className="space-y-4">
                  {/* Promo Type Selector */}
                  <div className="space-y-1 text-left">
                    <label className="block text-4xs font-bold uppercase text-zinc-400">Promotion Goal</label>
                    <div className="grid grid-cols-2 gap-2 mt-1">
                      <button
                        type="button"
                        onClick={() => { setPromoType('boost_product'); setPromoDurationDays(3); }}
                        className={`py-2 rounded-xl border text-[9px] font-bold text-center uppercase tracking-wider transition-all cursor-pointer ${
                          promoType === 'boost_product'
                            ? 'border-zinc-900 bg-zinc-50 text-zinc-900 dark:border-white dark:bg-zinc-800'
                            : 'border-zinc-100 text-zinc-400 dark:border-zinc-850'
                        }`}
                      >
                        Boost Design
                      </button>
                      <button
                        type="button"
                        onClick={() => { setPromoType('featured_boutique'); setPromoDurationDays(7); }}
                        className={`py-2 rounded-xl border text-[9px] font-bold text-center uppercase tracking-wider transition-all cursor-pointer ${
                          promoType === 'featured_boutique'
                            ? 'border-zinc-900 bg-zinc-50 text-zinc-900 dark:border-white dark:bg-zinc-800'
                            : 'border-zinc-100 text-zinc-400 dark:border-zinc-850'
                        }`}
                      >
                        Feature Brand
                      </button>
                    </div>
                  </div>

                  {/* Target Product (If Boost Product) */}
                  {promoType === 'boost_product' && (
                    <div className="space-y-1.5 text-left">
                      <label className="block text-4xs font-bold uppercase text-zinc-400 pl-0.5">Select Design Target</label>
                      <select
                        value={promoProductId}
                        onChange={(e) => setPromoProductId(e.target.value)}
                        className="w-full px-3 py-3 bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 rounded-xl text-[10px] font-bold outline-none uppercase focus:border-zinc-900"
                        required
                      >
                        <option value="">-- Choose active style --</option>
                        {sellerProducts.map(p => (
                          <option key={p.id} value={p.id}>{p.name} (${p.price})</option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Duration Selector */}
                  <div className="space-y-1 text-left">
                    <label className="block text-4xs font-bold uppercase text-zinc-400">Campaign Duration</label>
                    <div className="flex gap-2 mt-1">
                      {promoType === 'boost_product' ? (
                        <>
                          {[
                            { days: 3, cost: '5k UGX', val: 3 },
                            { days: 7, cost: '10k UGX', val: 7 },
                            { days: 30, cost: '30k UGX', val: 30 }
                          ].map(d => (
                            <button
                              key={d.days}
                              type="button"
                              onClick={() => setPromoDurationDays(d.val as any)}
                              className={`flex-1 py-2 rounded-xl border text-[9px] font-extrabold text-center uppercase transition-all cursor-pointer ${
                                promoDurationDays === d.val
                                  ? 'border-zinc-900 bg-zinc-900 text-white dark:border-white dark:bg-zinc-800'
                                  : 'border-zinc-100 text-zinc-400 dark:border-zinc-850'
                              }`}
                            >
                              {d.days}d ({d.cost})
                            </button>
                          ))}
                        </>
                      ) : (
                        <>
                          {[
                            { days: 7, cost: '20k UGX', val: 7 },
                            { days: 30, cost: '50k UGX', val: 30 }
                          ].map(d => (
                            <button
                              key={d.days}
                              type="button"
                              onClick={() => setPromoDurationDays(d.val as any)}
                              className={`flex-1 py-2 rounded-xl border text-[9px] font-extrabold text-center uppercase transition-all cursor-pointer ${
                                promoDurationDays === d.val
                                  ? 'border-zinc-900 bg-zinc-900 text-white dark:border-white dark:bg-zinc-800'
                                  : 'border-zinc-100 text-zinc-400 dark:border-zinc-850'
                              }`}
                            >
                              {d.days}d ({d.cost})
                            </button>
                          ))}
                        </>
                      )}
                    </div>
                  </div>

                  {/* Provider Selector */}
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'mtn', label: 'MTN MoMo' },
                      { id: 'airtel', label: 'Airtel Pay' },
                      { id: 'card', label: 'Visa/Card' }
                    ].map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setPromoProvider(p.id as any)}
                        className={`py-2 rounded-xl border text-[9px] font-bold text-center uppercase tracking-wider transition-all cursor-pointer ${
                          promoProvider === p.id
                            ? 'border-zinc-900 bg-zinc-50 text-zinc-900 dark:border-white dark:bg-zinc-800 dark:text-white'
                            : 'border-zinc-100 text-zinc-400 dark:border-zinc-850'
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>

                  {promoProvider !== 'card' ? (
                    <Input
                      label="Momo Authorization Phone"
                      placeholder="e.g. 0771234567"
                      value={promoPhone}
                      onChange={(e) => setPromoPhone(e.target.value)}
                      required
                    />
                  ) : (
                    <div className="space-y-3 text-left">
                      <Input label="Card Number" placeholder="**** **** **** 1234" value="4111 1111 1111 1111" disabled />
                    </div>
                  )}

                  <div className="pt-2">
                    <Button type="submit" fullWidth className="bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100 py-3 font-bold gap-1">
                      <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" /> Launch Promotion
                    </Button>
                  </div>
                </form>
              </Card>
            </div>
          </div>
        )}
      </div>
    );
  };

  // 7. SELLER REPORTS
  const renderReports = () => {
    return (
      <div className="space-y-6 select-none text-left max-w-4xl mx-auto">
        <div>
          <h2 className="font-serif text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">Disputes & Reports</h2>
          <p className="text-xs text-zinc-400 font-semibold">Boutique compliance, safety, and brand trademark claims</p>
        </div>

        <Card className="p-6 text-left divide-y divide-zinc-50 dark:divide-zinc-850 overflow-hidden">
          <div className="pb-4 flex items-center justify-between">
            <div className="text-left space-y-0.5">
              <span className="text-[8px] font-mono text-zinc-400">FILE #STR-8192-FR</span>
              <h4 className="text-xs font-bold text-zinc-900 dark:text-white">Trademark Intellectual Curation Claim</h4>
              <p className="text-[10px] font-semibold text-zinc-400">Submitted by Chanel IP Legal Dept. Status: Resolved (Approved license details).</p>
            </div>
            <Badge variant="success">Resolved</Badge>
          </div>
          <div className="pt-4 flex items-center justify-between">
            <div className="text-left space-y-0.5">
              <span className="text-[8px] font-mono text-zinc-400">FILE #STR-1904-FR</span>
              <h4 className="text-xs font-bold text-zinc-900 dark:text-white">Customer Size Variance Dispute</h4>
              <p className="text-[10px] font-semibold text-zinc-400">Shopper requested return regarding shoulder alignment. Status: Pending boutique review.</p>
            </div>
            <Badge variant="warning">Under Review</Badge>
          </div>
        </Card>
      </div>
    );
  };

  const renderMessages = () => {
    const sellerId = myBoutique?.sellerId || 'usr_seller_1';
    
    // Filter chats relevant to this seller
    const sellerChats = chats.filter(c => c.participants.includes(sellerId) && !c.isDeletedLocally);

    const filteredChats = sellerChats
      .filter((chat) => {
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
    const customerParticipantId = selectedChat?.participants.find(p => p !== sellerId) || 'usr_self';
    const isCustomerBlocked = blockedUserIds.includes(customerParticipantId);

    const handleSendMessage = (e: React.FormEvent) => {
      e.preventDefault();
      if (!activeChatId) return;
      if (!chatInput.trim() && draftImages.length === 0) return;

      if (isCustomerBlocked) {
        showNotification('Cannot send message. This user is blocked.', 'error');
        return;
      }

      sendChatMessage(
        activeChatId,
        sellerId,
        chatInput,
        draftImages.length > 0 ? draftImages : undefined,
        replyToId || undefined
      );

      setChatInput('');
      setDraftImages([]);
      setReplyToId(null);
    };

    // Curated mock attachments (shipment labels, measure tapes, textile fabrics)
    const sellerMockAttachments = [
      'https://images.unsplash.com/photo-1558191053-c03db2757e3d?auto=format&fit=crop&w=300&q=80', // measuring tape
      'https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?auto=format&fit=crop&w=300&q=80', // fabric swatches
      'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=300&q=80', // parcel parcel
      'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=300&q=80', // designer sketchbook
    ];

    const handleSelectSellerAttachment = (url: string) => {
      setDraftImages(prev => {
        if (prev.includes(url)) {
          return prev.filter(u => u !== url);
        } else {
          return [...prev, url];
        }
      });
    };

    return (
      <div className="space-y-6">
        <div className="text-left">
          <h2 className="font-serif text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">Customer Concierge Inbox</h2>
          <p className="text-xs text-zinc-400 font-semibold">Communicate with buyers, answer sizing questions, negotiate pricing, and finalize orders</p>
        </div>

        <div className="h-[70vh] grid grid-cols-1 md:grid-cols-3 gap-4 text-left select-none relative">
          
          {/* Left panel: Conversation List */}
          <Card className={`p-4 flex flex-col h-full overflow-hidden ${activeChatId ? 'hidden md:flex' : 'flex'}`}>
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-zinc-400 mb-3 pl-1">Inquiries</h3>
            
            {/* Search & Filter */}
            <div className="space-y-2 mb-4 shrink-0">
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
                <input
                  type="text"
                  placeholder="Search inquiries..."
                  value={chatSearchQuery}
                  onChange={(e) => setChatSearchQuery(e.target.value)}
                  className="w-full bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-850 rounded-full pl-9 pr-4 py-2.5 text-xs text-zinc-900 dark:text-zinc-100 outline-none focus:border-zinc-300 dark:focus:border-zinc-700"
                />
              </div>

              {/* Filters */}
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

            {/* Inquiries Scroll List */}
            <div className="flex-1 overflow-y-auto space-y-2 scrollbar-none">
              {filteredChats.length > 0 ? (
                filteredChats.map((chat) => {
                  const isPinned = chat.isPinned;
                  const isArchived = chat.isArchived;
                  const otherId = chat.participants.find(p => p !== sellerId) || 'usr_self';
                  const isOtherBlocked = blockedUserIds.includes(otherId);

                  return (
                    <div
                      key={chat.id}
                      onClick={() => {
                        setActiveChatId(chat.id);
                        chat.unreadCount = 0;
                      }}
                      className={`p-3 rounded-2xl flex gap-3 cursor-pointer group transition-all relative border ${
                        activeChatId === chat.id
                          ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 border-zinc-900 dark:border-white shadow-sm'
                          : 'hover:bg-zinc-50 dark:hover:bg-zinc-850 border-zinc-50 dark:border-zinc-900'
                      }`}
                    >
                      <div className="relative">
                        <Avatar name={otherId === 'usr_self' ? 'Private Buyer' : 'Concierge Shopper'} size="sm" />
                        <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white dark:border-zinc-950 bg-emerald-500" />
                      </div>

                      <div className="flex-1 min-w-0 text-left leading-tight">
                        <div className="flex justify-between items-center mb-0.5">
                          <div className="flex items-center gap-1">
                            <h4 className="text-xs font-bold truncate max-w-[120px]">
                              {otherId === 'usr_self' ? 'Private Buyer' : 'Customer Account'}
                            </h4>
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
                          {chat.lastMessageText || 'No messages'}
                        </p>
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
                <div className="py-12 text-center text-zinc-400">
                  <p className="text-xs font-semibold uppercase tracking-wider">No customer inquiries found</p>
                </div>
              )}
            </div>
          </Card>

          {/* Right panel: Chat thread workspace */}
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
                      <Avatar name={customerParticipantId === 'usr_self' ? 'Private Buyer' : 'Customer Account'} size="sm" />
                      <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white dark:border-zinc-950 bg-emerald-500" />
                    </div>
                    <div className="text-left leading-tight">
                      <h4 className="text-xs font-bold text-zinc-900 dark:text-white">
                        {customerParticipantId === 'usr_self' ? 'Private Buyer' : 'Customer Account'}
                      </h4>
                      <p className="text-[9px] font-semibold text-emerald-500 tracking-wider">
                        {isCustomerBlocked ? '● BLOCKED' : '● ACTIVE'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        toggleBlockUser(customerParticipantId);
                        showNotification(
                          isCustomerBlocked ? 'Customer unblocked successfully' : 'Customer blocked from messaging.',
                          isCustomerBlocked ? 'success' : 'info'
                        );
                      }}
                      className={`px-3 py-1.5 rounded-full border text-[10px] font-extrabold uppercase tracking-wider transition-all ${
                        isCustomerBlocked
                          ? 'border-emerald-500 text-emerald-500 hover:bg-emerald-50'
                          : 'border-zinc-200 text-zinc-600 hover:bg-zinc-50'
                      }`}
                    >
                      {isCustomerBlocked ? 'Unblock Account' : 'Block Customer'}
                    </button>
                  </div>
                </div>

                {/* Messages scrollarea */}
                <div className="flex-1 p-4 overflow-y-auto space-y-4 scrollbar-none select-text bg-zinc-50/40 dark:bg-zinc-900/10">
                  {chatMessagesList.map((msg) => {
                    const isSelf = msg.senderId === sellerId;
                    const hasReply = !!msg.replyToMessage;

                    return (
                      <div key={msg.id} className={`flex ${isSelf ? 'justify-end' : 'justify-start'} group relative`}>
                        
                        {/* Actions Hover tools */}
                        <div className={`absolute -top-3 hidden group-hover:flex items-center gap-1 bg-white dark:bg-zinc-900 p-1 rounded-full border border-zinc-100 dark:border-zinc-800 shadow-sm z-10 ${
                          isSelf ? 'right-2' : 'left-2'
                        }`}>
                          {(['❤️', '👍', '🔥'].map(emo => (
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
                            className="p-1 hover:bg-zinc-50 rounded text-[10px] font-bold text-zinc-500"
                            title="Reply"
                          >
                            <Reply className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => {
                              navigator.clipboard.writeText(msg.text);
                              showNotification('Message copied to clipboard!', 'success');
                            }}
                            className="p-1 hover:bg-zinc-50 rounded text-[10px] font-bold text-zinc-500"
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
                        </div>

                        <div className={`max-w-[75%] rounded-3xl text-xs font-medium leading-relaxed shadow-3xs text-left overflow-hidden relative flex flex-col ${
                          isSelf
                            ? 'bg-zinc-900 text-white rounded-tr-none dark:bg-white dark:text-zinc-900'
                            : 'bg-white text-zinc-800 dark:bg-zinc-850 dark:text-zinc-200 rounded-tl-none border border-zinc-100 dark:border-zinc-800'
                        }`}>
                          
                          {/* Reply preview */}
                          {hasReply && (
                            <div className="px-3 py-1.5 bg-zinc-100 dark:bg-zinc-800 text-[10px] opacity-75 border-b border-zinc-200/50 dark:border-zinc-700/50 font-semibold truncate">
                              Replying to {msg.replyToMessage?.senderId === sellerId ? 'yourself' : 'Shopper'}:
                              <p className="font-medium italic truncate mt-0.5">{msg.replyToMessage?.text}</p>
                            </div>
                          )}

                          {/* Product Enquiry card attached by customer */}
                          {msg.productCard && (
                            <div className="p-2.5 bg-zinc-50 dark:bg-zinc-900 border-b border-zinc-100 dark:border-zinc-800 flex gap-2.5 items-center">
                              <img
                                src={msg.productCard.image}
                                alt={msg.productCard.name}
                                className="w-10 h-12 object-cover rounded-md border"
                              />
                              <div className="min-w-0 text-left leading-normal">
                                <span className="text-[7px] uppercase font-black text-zinc-400 block">Negotiating Item</span>
                                <h5 className="text-[10px] font-bold text-zinc-900 dark:text-white truncate">{msg.productCard.name}</h5>
                                <span className="text-[9px] font-extrabold text-zinc-700 dark:text-zinc-300 font-mono">${msg.productCard.price}</span>
                              </div>
                            </div>
                          )}

                          {/* Attached image proofs (e.g. tape measurement, shipment details) */}
                          {msg.mediaUrls && msg.mediaUrls.length > 0 && (
                            <div className={`grid gap-1 p-1 ${msg.mediaUrls.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
                              {msg.mediaUrls.map((img, idx) => (
                                <img
                                  key={idx}
                                  src={img}
                                  alt="Attachment Proof"
                                  className="w-full max-h-40 object-cover rounded-xl"
                                  referrerPolicy="no-referrer"
                                />
                              ))}
                            </div>
                          )}

                          {/* Message Text */}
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

                            {/* Timestamp */}
                            <div className="flex items-center justify-end gap-1 mt-1 opacity-60">
                              <span className="text-[8px] font-mono">
                                {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                          </div>

                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Message composer panel */}
                <div className="shrink-0 bg-white dark:bg-zinc-950 border-t border-zinc-100 dark:border-zinc-850 p-3">
                  
                  {/* Reply draft banner */}
                  {replyToId && (
                    <div className="px-3 py-1.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-850 rounded-xl mb-2 flex items-center justify-between text-[10px] font-semibold text-zinc-500 animate-fade">
                      <span className="truncate">
                        Replying: "{chatMessagesList.find(m => m.id === replyToId)?.text}"
                      </span>
                      <button onClick={() => setReplyToId(null)} className="p-1 hover:scale-105">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  {/* Attached drafts previews */}
                  {draftImages.length > 0 && (
                    <div className="flex gap-2 mb-2 p-1.5 bg-zinc-50 dark:bg-zinc-900 rounded-xl border border-zinc-100 dark:border-zinc-850 overflow-x-auto scrollbar-none animate-fade">
                      {draftImages.map((imgUrl, idx) => (
                        <div key={idx} className="relative h-16 w-14 rounded-lg overflow-hidden border border-zinc-200 bg-white shrink-0">
                          <img src={imgUrl} alt="Preview" className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                          <button
                            onClick={() => handleSelectSellerAttachment(imgUrl)}
                            className="absolute top-0.5 right-0.5 bg-black/60 text-white rounded-full p-0.5 hover:scale-110"
                          >
                            <X className="w-2.5 h-2.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Composer form */}
                  <form onSubmit={handleSendMessage} className="flex gap-2 items-center relative">
                    
                    {/* Seller Attachments Popover */}
                    <div className="relative group/att">
                      <button
                        type="button"
                        title="Send Proof / Image"
                        className="p-3 rounded-full hover:bg-zinc-50 dark:hover:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 text-zinc-500 cursor-pointer"
                      >
                        <Camera className="w-3.5 h-3.5" />
                      </button>
                      <div className="absolute bottom-12 left-0 hidden group-hover/att:flex flex-col bg-white dark:bg-zinc-900 p-3 rounded-2xl border border-zinc-100 dark:border-zinc-800 shadow-lg z-50 w-52 text-left">
                        <p className="text-[9px] font-black uppercase tracking-wider text-zinc-400 mb-2">Showroom Dispatch Proofs</p>
                        <div className="grid grid-cols-2 gap-1.5">
                          {sellerMockAttachments.map((imgUrl, idx) => {
                            const isSelected = draftImages.includes(imgUrl);
                            return (
                              <div
                                key={idx}
                                onClick={() => handleSelectSellerAttachment(imgUrl)}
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
                          Attach tailor measures, swatch materials or logistics dispatch receipts.
                        </span>
                      </div>
                    </div>

                    <input
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      disabled={isCustomerBlocked}
                      placeholder={
                        isCustomerBlocked
                          ? 'Customer account is blocked.'
                          : 'Type your concierge reply or customize a proposal...'
                      }
                      className="flex-1 bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-850 px-4 py-3 rounded-full text-xs text-zinc-900 dark:text-zinc-100 outline-none focus:border-zinc-300 dark:focus:border-zinc-700"
                    />

                    <button
                      type="submit"
                      disabled={isCustomerBlocked}
                      className="p-3 rounded-full bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 hover:scale-105 transition-transform cursor-pointer shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </form>
                </div>
              </>
            ) : (
              <EmptyState
                title="Boutique Inbox"
                description="Select an active customer thread on the left to review custom measurement adjustments, material proposals, or answer specific lookbook questions."
                icon={<MessageSquare className="w-10 h-10 text-zinc-300 dark:text-zinc-800 animate-pulse" />}
              />
            )}
          </Card>

        </div>
      </div>
    );
  };

  // Switch display viewport content
  const renderViewportContent = () => {
    switch (activePage) {
      case 'seller_dashboard':
        return renderDashboard();
      case 'seller_messages':
        return renderMessages();
      case 'seller_products':
        return renderProducts();
      case 'seller_collections':
        return renderCollections();
      case 'seller_stories':
        return renderStories();
      case 'seller_analytics':
        return renderAnalytics();
      case 'seller_subscription':
        return renderSubscription();
      case 'seller_reports':
        return renderReports();
      default:
        return null;
    }
  };

  return (
    <>
      <div className="relative">
        {renderViewportContent()}
      </div>

      {/* --- MODAL: MULTI-STEP PRODUCT UPLOAD WIZARD --- */}
      <Modal 
        isOpen={isUploadWizardOpen} 
        onClose={() => {
          if (window.confirm('Discard current listing progress?')) {
            setIsUploadWizardOpen(false);
          }
        }} 
        title="Boutique Design Listing Wizard"
      >
        <div className="space-y-6 select-none">
          {/* Step circles tracking bar */}
          <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800/60 pb-4">
            {[
              { num: 1, label: 'Media' },
              { num: 2, label: 'Dossier' },
              { num: 3, label: 'Taxonomy' },
              { num: 4, label: 'Release' }
            ].map((step) => {
              const isActive = uploadStep === step.num;
              const isCompleted = uploadStep > step.num;
              
              return (
                <div key={step.num} className="flex items-center gap-1.5">
                  <div 
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold border transition-colors ${
                      isActive 
                        ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-white dark:text-zinc-900' 
                        : isCompleted 
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-700' 
                        : 'border-zinc-200 text-zinc-400'
                    }`}
                  >
                    {isCompleted ? <Check className="w-3 h-3 stroke-[3px]" /> : step.num}
                  </div>
                  <span 
                    className={`text-[10px] font-bold uppercase tracking-wider hidden sm:inline ${
                      isActive ? 'text-zinc-900 dark:text-white' : 'text-zinc-400'
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Form Content Steps switch */}
          <div className="min-h-[250px]">
            {uploadStep === 1 && (
              <div className="space-y-4 text-left">
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-zinc-900 dark:text-white uppercase tracking-wider">Step 1: Visual Asset Curation</h4>
                  <p className="text-[10px] text-zinc-400 font-semibold leading-relaxed">
                    Visual fidelity defines fashion storytelling. Paste high-definition imagery URLs, or choose a curated aesthetic style preset below.
                  </p>
                </div>

                {/* Input with gallery add button */}
                <div className="flex gap-2">
                  <Input
                    placeholder="https://images.unsplash.com/photo-..."
                    value={imageInputUrl}
                    onChange={(e) => setImageInputUrl(e.target.value)}
                    icon={<ImageIcon className="w-4 h-4" />}
                    className="flex-1"
                    error={formErrors.images}
                  />
                  <Button 
                    type="button" 
                    variant="secondary" 
                    onClick={() => handleAddImage(false)}
                    className="mt-5 self-start px-4 h-11"
                  >
                    Add Slot
                  </Button>
                </div>

                {/* Aesthetic Visual Presets list */}
                <div className="space-y-2">
                  <span className="text-[9px] font-extrabold uppercase tracking-widest text-zinc-400 pl-0.5">Quick Visual Presets (1-Click Fill)</span>
                  <div className="grid grid-cols-3 gap-2">
                    {PHOTO_PRESETS.map((preset) => {
                      const isAdded = formData.images.includes(preset.url);
                      return (
                        <button
                          key={preset.name}
                          type="button"
                          onClick={() => handleApplyPreset(preset.url, preset.category, false)}
                          className={`p-2 rounded-xl border text-[9px] font-bold text-left flex flex-col justify-between transition-all aspect-video relative overflow-hidden group cursor-pointer ${
                            isAdded ? 'border-zinc-900 ring-2 ring-zinc-900 dark:border-white dark:ring-white' : 'border-zinc-100 dark:border-zinc-800'
                          }`}
                        >
                          <img src={preset.url} alt={preset.name} className="absolute inset-0 w-full h-full object-cover opacity-30 group-hover:opacity-40 transition-opacity" referrerPolicy="no-referrer" />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                          <span className="z-10 text-white mt-auto truncate w-full">{preset.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Currently uploaded images thumbnails row */}
                <div className="space-y-2 pt-2">
                  <span className="text-[9px] font-extrabold uppercase tracking-widest text-zinc-400 pl-0.5">
                    Gallery Slot Assets ({formData.images.length}/4)
                  </span>
                  
                  {formData.images.length > 0 ? (
                    <div className="flex gap-3">
                      {formData.images.map((img, idx) => (
                        <div key={idx} className="relative w-16 h-20 bg-zinc-50 dark:bg-zinc-800 rounded-xl overflow-hidden border border-zinc-150 shrink-0">
                          <img src={img} alt="Boutique display" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          <button
                            type="button"
                            onClick={() => handleRemoveImage(idx, false)}
                            className="absolute top-1 right-1 p-1 rounded-full bg-black/75 text-white hover:text-rose-400 transition-colors cursor-pointer"
                          >
                            <X className="w-2.5 h-2.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-6 border-2 border-dashed border-zinc-100 dark:border-zinc-800 rounded-2xl flex flex-col items-center text-center text-zinc-400">
                      <Upload className="w-5 h-5 mb-2" />
                      <span className="text-[10px] font-bold uppercase tracking-wider">No media added</span>
                    </div>
                  )}
                </div>

                {/* Optional Video URL */}
                <Input
                  label="Product Video Reel URL (Optional MP4 or Runway feed)"
                  placeholder="https://flagship.video/channel/runway-01.mp4"
                  value={formData.videoUrl}
                  onChange={(e) => setFormData(prev => ({ ...prev, videoUrl: e.target.value }))}
                  icon={<Film className="w-4 h-4" />}
                />
              </div>
            )}

            {uploadStep === 2 && (
              <div className="space-y-4 text-left">
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-zinc-900 dark:text-white uppercase tracking-wider">Step 2: Core Design Dossier</h4>
                  <p className="text-[10px] text-zinc-400 font-semibold leading-relaxed">
                    Craft the designer story, price points, luxury SKU markers, material weaves, and condition specs.
                  </p>
                </div>

                <Input
                  label="Design Catalog Name"
                  placeholder="Asymmetric Linen Trench Coat"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  required
                  error={formErrors.name}
                />

                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Luxury Price (USD)"
                    placeholder="480"
                    type="number"
                    value={formData.price}
                    onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
                    required
                    error={formErrors.price}
                  />
                  <Input
                    label="Original Price / MSRP (Optional)"
                    placeholder="650"
                    type="number"
                    value={formData.originalPrice}
                    onChange={(e) => setFormData(prev => ({ ...prev, originalPrice: e.target.value }))}
                    error={formErrors.originalPrice}
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <Input
                    label="Available Stock"
                    placeholder="15"
                    type="number"
                    value={formData.stock}
                    onChange={(e) => setFormData(prev => ({ ...prev, stock: e.target.value }))}
                    required
                    error={formErrors.stock}
                  />
                  <Input
                    label="Bespoke SKU (Optional)"
                    placeholder="AN-TRN-LN-09"
                    value={formData.sku}
                    onChange={(e) => setFormData(prev => ({ ...prev, sku: e.target.value }))}
                  />
                  <Input
                    label="Material Weave (Optional)"
                    placeholder="100% Belgian Linen"
                    value={formData.material}
                    onChange={(e) => setFormData(prev => ({ ...prev, material: e.target.value }))}
                  />
                </div>

                {/* Multi-toggle choices Condition, Gender, Age */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-zinc-50 dark:border-zinc-850 pt-4">
                  {/* Condition radio chips */}
                  <div className="space-y-1.5 text-left">
                    <span className="block text-4xs font-extrabold uppercase tracking-widest text-zinc-400 pl-0.5">Condition Class</span>
                    <div className="flex gap-2">
                      {['new', 'used'].map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setFormData(prev => ({ ...prev, condition: c as 'new' | 'used' }))}
                          className={`flex-1 py-1.5 border rounded-xl text-[10px] font-bold uppercase transition-all cursor-pointer ${
                            formData.condition === c
                              ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-white dark:text-zinc-900'
                              : 'border-zinc-150 text-zinc-400 hover:text-zinc-700'
                          }`}
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Gender chips */}
                  <div className="space-y-1.5 text-left col-span-2">
                    <span className="block text-4xs font-extrabold uppercase tracking-widest text-zinc-400 pl-0.5">Gender Audience</span>
                    <div className="flex gap-2">
                      {['women', 'men', 'kids', 'unisex'].map((g) => (
                        <button
                          key={g}
                          type="button"
                          onClick={() => setFormData(prev => ({ ...prev, gender: g as 'men' | 'women' | 'kids' | 'unisex' }))}
                          className={`flex-1 py-1.5 border rounded-xl text-[10px] font-bold uppercase transition-all cursor-pointer ${
                            formData.gender === g
                              ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-white dark:text-zinc-900'
                              : 'border-zinc-150 text-zinc-400 hover:text-zinc-700'
                          }`}
                        >
                          {g}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 pl-1 uppercase tracking-wider">
                    Creative Narrative & Story
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Describe tailoring details, design motivations, fabric sources, and structural aesthetics..."
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 rounded-2xl text-xs outline-none focus:border-zinc-900 focus:bg-white"
                  />
                  {formErrors.description && (
                    <p className="text-4xs font-bold text-rose-500 mt-1 ml-1">{formErrors.description}</p>
                  )}
                </div>

                <Input
                  label="Editorial Header Caption (Optional summary)"
                  placeholder="Fluid structures for high-noon solar comfort"
                  value={formData.caption}
                  onChange={(e) => setFormData(prev => ({ ...prev, caption: e.target.value }))}
                />
              </div>
            )}

            {uploadStep === 3 && (
              <div className="space-y-4 text-left">
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-zinc-900 dark:text-white uppercase tracking-wider">Step 3: Taxonomy & Variant Mapping</h4>
                  <p className="text-[10px] text-zinc-400 font-semibold leading-relaxed">
                    Associate primary taxonomy, subcategories, luxury colorways, sizing blocks, search tags, and visibility permissions.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* Category select */}
                  <div>
                    <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1.5 ml-1 uppercase tracking-wider">
                      Primary Taxonomy
                    </label>
                    <select
                      value={formData.categoryId}
                      onChange={(e) => {
                        const nextCat = e.target.value;
                        setFormData(prev => ({
                          ...prev,
                          categoryId: nextCat,
                          // Reset sizes if we swap between apparel and shoes!
                          sizes: []
                        }));
                      }}
                      className="w-full px-4 py-3.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 rounded-2xl text-xs outline-none focus:border-zinc-900"
                    >
                      {categories.filter(c => c.id !== 'cat_all' && !c.parentId).map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Subcategory select dynamically queried from Category */}
                  <div>
                    <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1.5 ml-1 uppercase tracking-wider">
                      Specialized Subcategory
                    </label>
                    <select
                      value={formData.subcategoryId}
                      onChange={(e) => setFormData(prev => ({ ...prev, subcategoryId: e.target.value }))}
                      className="w-full px-4 py-3.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 rounded-2xl text-xs outline-none focus:border-zinc-900"
                    >
                      <option value="">No special category subdivision</option>
                      {categories.filter(c => c.parentId === formData.categoryId).map((sub) => (
                        <option key={sub.id} value={sub.id}>
                          {sub.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Luxury Colors Multi select */}
                <div className="space-y-1.5">
                  <span className="block text-4xs font-extrabold uppercase tracking-widest text-zinc-400 pl-0.5">
                    Curated Luxury Color Palette (Select multiple)
                  </span>
                  <div className="flex flex-wrap gap-2 pt-0.5">
                    {LUXURY_COLORS.map((color) => {
                      const isSelected = formData.colors.includes(color);
                      return (
                        <button
                          key={color}
                          type="button"
                          onClick={() => handleToggleColor(color, false)}
                          className={`px-3 py-1.5 border rounded-full text-[10px] font-bold transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-zinc-900 border-zinc-900 text-white dark:bg-white dark:text-zinc-900 dark:border-white'
                              : 'border-zinc-150 text-zinc-500 hover:border-zinc-350 hover:text-zinc-850'
                          }`}
                        >
                          {color}
                        </button>
                      );
                    })}
                  </div>
                  {formErrors.colors && (
                    <p className="text-4xs font-bold text-rose-500 ml-1">{formErrors.colors}</p>
                  )}
                </div>

                {/* Sizes selection - switches shoe sizes vs apparel based on category */}
                <div className="space-y-1.5 pt-2">
                  <span className="block text-4xs font-extrabold uppercase tracking-widest text-zinc-400 pl-0.5">
                    Size Variant Grid (Based on {formData.categoryId === 'cat_shoes' ? 'Shoes' : 'Apparel'} taxonomy)
                  </span>
                  <div className="flex flex-wrap gap-2 pt-0.5">
                    {getAvailableSizesForCategory(formData.categoryId).map((size) => {
                      const isSelected = formData.sizes.includes(size);
                      return (
                        <button
                          key={size}
                          type="button"
                          onClick={() => handleToggleSize(size, false)}
                          className={`h-8 w-8 border rounded-full flex items-center justify-center text-[10px] font-bold transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-zinc-900 border-zinc-900 text-white dark:bg-white dark:text-zinc-900 dark:border-white'
                              : 'border-zinc-150 text-zinc-500 hover:border-zinc-350'
                          }`}
                        >
                          {size}
                        </button>
                      );
                    })}
                  </div>
                  {formErrors.sizes && (
                    <p className="text-4xs font-bold text-rose-500 ml-1">{formErrors.sizes}</p>
                  )}
                </div>

                {/* Search tags input */}
                <div className="space-y-2 pt-2 text-left">
                  <span className="block text-4xs font-extrabold uppercase tracking-widest text-zinc-400 pl-0.5">Search tags / metadata (Press tags below or input custom)</span>
                  <div className="flex flex-wrap gap-1.5">
                    {formData.tags.map((tag) => (
                      <span key={tag} className="inline-flex items-center gap-1 bg-zinc-50 dark:bg-zinc-850 text-zinc-600 dark:text-zinc-350 px-2 py-0.5 rounded-full text-4xs font-bold uppercase">
                        #{tag}
                        <button type="button" onClick={() => handleRemoveTag(tag, false)} className="text-zinc-400 hover:text-zinc-700">
                          &times;
                        </button>
                      </span>
                    ))}
                  </div>

                  <div className="flex gap-2">
                    {['minimalist', 'luxury', 'summer', 'cashmere', 'outerwear', 'silk', 'handcrafted'].map((presetTag) => {
                      const active = formData.tags.includes(presetTag);
                      return (
                        <button
                          key={presetTag}
                          type="button"
                          onClick={() => active ? handleRemoveTag(presetTag, false) : handleAddTag(presetTag, false)}
                          className={`px-2 py-1 border rounded-lg text-4xs font-extrabold uppercase cursor-pointer ${
                            active ? 'bg-zinc-200 border-zinc-300 text-zinc-800' : 'border-zinc-100 text-zinc-400 hover:text-zinc-600'
                          }`}
                        >
                          +{presetTag}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Visibility permissions */}
                <div className="space-y-1.5 pt-2">
                  <span className="block text-4xs font-extrabold uppercase tracking-widest text-zinc-400 pl-0.5">Public Discoverability</span>
                  <div className="grid grid-cols-2 gap-4">
                    {[
                      { val: 'public', title: 'Public listing', desc: 'Discoverable in main shoppers feed' },
                      { val: 'hidden', title: 'Hidden design', desc: 'Accessible only via boutique catalog' }
                    ].map((item) => (
                      <button
                        key={item.val}
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, visibility: item.val as 'public' | 'hidden' }))}
                        className={`p-3 border rounded-2xl text-left transition-all cursor-pointer ${
                          formData.visibility === item.val
                            ? 'bg-zinc-50 border-zinc-900 ring-1 ring-zinc-900 dark:bg-zinc-900/40 dark:border-white dark:ring-white'
                            : 'border-zinc-100 dark:border-zinc-800 hover:border-zinc-200'
                        }`}
                      >
                        <h5 className="text-[11px] font-bold text-zinc-900 dark:text-white uppercase">{item.title}</h5>
                        <p className="text-[9px] text-zinc-400 font-semibold mt-0.5 leading-tight">{item.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {uploadStep === 4 && (
              <div className="space-y-4 text-left">
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-zinc-900 dark:text-white uppercase tracking-wider">Step 4: Market Presentation Review</h4>
                  <p className="text-[10px] text-zinc-400 font-semibold leading-relaxed">
                    Verify how this design appears inside the client-side marketplace feed before compiling the release.
                  </p>
                </div>

                {/* Visual mock of customer detail page card */}
                <div className="border border-zinc-100 dark:border-zinc-800 rounded-3xl overflow-hidden p-4 bg-zinc-50 dark:bg-zinc-950 flex flex-col md:flex-row gap-5">
                  <div className="w-full md:w-44 aspect-[3/4] bg-zinc-100 dark:bg-zinc-900 rounded-2xl overflow-hidden relative shrink-0">
                    <img src={formData.images[0]} alt="Catalog display mockup" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    <div className="absolute top-2 left-2">
                      <Badge variant="warning">{formData.condition}</Badge>
                    </div>
                  </div>

                  <div className="flex-1 text-left space-y-2.5">
                    <div className="space-y-0.5">
                      <span className="text-[9px] font-extrabold uppercase tracking-widest text-zinc-400">Atelier Noir paris</span>
                      <h3 className="font-serif text-lg font-bold text-zinc-900 dark:text-white leading-tight">{formData.name || 'Untitled Design'}</h3>
                    </div>

                    <div className="flex items-baseline gap-2">
                      <span className="text-base font-black text-zinc-900 dark:text-white">${formData.price || '0.00'}</span>
                      {formData.originalPrice && (
                        <span className="text-xs font-medium text-zinc-400 line-through">${formData.originalPrice}</span>
                      )}
                    </div>

                    <p className="text-[10px] text-zinc-500 dark:text-zinc-400 font-medium leading-relaxed max-w-sm line-clamp-3">
                      {formData.description || 'No descriptive story added yet.'}
                    </p>

                    <div className="space-y-1.5 pt-1.5 border-t border-zinc-100 dark:border-zinc-900">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[9px] font-bold text-zinc-400 uppercase">Colors:</span>
                        <div className="flex gap-1">
                          {formData.colors.map(c => (
                            <span key={c} className="text-[9px] font-extrabold text-zinc-800 dark:text-zinc-250 bg-zinc-150 dark:bg-zinc-850 px-2 py-0.5 rounded-full">{c}</span>
                          ))}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[9px] font-bold text-zinc-400 uppercase">Sizes:</span>
                        <div className="flex gap-1">
                          {formData.sizes.map(s => (
                            <span key={s} className="text-[9px] font-extrabold text-zinc-800 dark:text-zinc-250 bg-zinc-150 dark:bg-zinc-850 px-2 py-0.5 rounded-full">{s}</span>
                          ))}
                        </div>
                      </div>
                      {formData.material && (
                        <p className="text-[9px] font-bold text-zinc-500">
                          <span className="text-zinc-400 uppercase">Composition:</span> {formData.material}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-zinc-100 dark:bg-zinc-900/50 rounded-2xl flex items-start gap-3">
                  <Info className="w-4 h-4 text-zinc-500 shrink-0 mt-0.5" />
                  <p className="text-[10px] font-semibold text-zinc-500 leading-normal">
                    Releasing this design is instant. Followers will receive catalog notifications in their personal feed. You can archive, restore, or edit this design at any time.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Navigation Controls buttons */}
          <div className="flex justify-between pt-4 border-t border-zinc-50 dark:border-zinc-800/60">
            {uploadStep > 1 ? (
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setUploadStep(prev => prev - 1)}
                className="gap-1.5 px-5 py-2.5 text-xs font-bold"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Dossier Back
              </Button>
            ) : (
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setIsUploadWizardOpen(false)}
                className="px-5 py-2.5 text-xs font-bold"
              >
                Discard Listing
              </Button>
            )}

            {uploadStep < 4 ? (
              <Button 
                type="button" 
                onClick={() => {
                  if (validateStep(uploadStep)) {
                    setUploadStep(prev => prev + 1);
                  } else {
                    showNotification('Please correct specifications before advancing steps.', 'error');
                  }
                }}
                className="gap-1.5 px-6 py-2.5 text-xs font-bold"
              >
                Configure Next <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            ) : (
              <div className="flex gap-2">
                <Button 
                  type="button" 
                  variant="secondary" 
                  onClick={() => handleWizardSubmit('draft')}
                  className="px-5 py-2.5 text-xs font-bold"
                >
                  Save Draft Capsule
                </Button>
                <Button 
                  type="button" 
                  onClick={() => handleWizardSubmit('available')}
                  className="gap-1.5 px-6 py-2.5 text-xs font-bold"
                >
                  Publish Active <CheckCircle className="w-4 h-4" />
                </Button>
              </div>
            )}
          </div>
        </div>
      </Modal>

      {/* --- MODAL: EDIT PRODUCT SPECIFICATIONS --- */}
      <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title="Update Design Specifications">
        <form onSubmit={handleEditSubmit} className="space-y-4 text-left">
          <Input
            label="Product Title"
            value={editFormData.name}
            onChange={(e) => setEditFormData(prev => ({ ...prev, name: e.target.value }))}
            required
            error={formErrors.name}
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Boutique Price (USD)"
              type="number"
              value={editFormData.price}
              onChange={(e) => setEditFormData(prev => ({ ...prev, price: e.target.value }))}
              required
              error={formErrors.price}
            />
            <Input
              label="Original MSRP"
              type="number"
              value={editFormData.originalPrice}
              onChange={(e) => setEditFormData(prev => ({ ...prev, originalPrice: e.target.value }))}
              error={formErrors.originalPrice}
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <Input
              label="In Stock Units"
              type="number"
              value={editFormData.stock}
              onChange={(e) => setEditFormData(prev => ({ ...prev, stock: e.target.value }))}
              required
              error={formErrors.stock}
            />
            <Input
              label="SKU Code"
              value={editFormData.sku}
              onChange={(e) => setEditFormData(prev => ({ ...prev, sku: e.target.value }))}
            />
            <Input
              label="Material weave"
              value={editFormData.material}
              onChange={(e) => setEditFormData(prev => ({ ...prev, material: e.target.value }))}
            />
          </div>

          {/* Dropdown Taxonomy categories inside edit */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1.5 ml-1 uppercase tracking-wider">
                Category taxonomy
              </label>
              <select
                value={editFormData.categoryId}
                onChange={(e) => setEditFormData(prev => ({ ...prev, categoryId: e.target.value, sizes: [] }))}
                className="w-full px-4 py-3.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 rounded-2xl text-xs outline-none focus:border-zinc-900"
              >
                {categories.filter(c => c.id !== 'cat_all' && !c.parentId).map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1.5 ml-1 uppercase tracking-wider">
                Status
              </label>
              <select
                value={editFormData.status}
                onChange={(e) => setEditFormData(prev => ({ ...prev, status: e.target.value as any }))}
                className="w-full px-4 py-3.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 rounded-2xl text-xs outline-none focus:border-zinc-900"
              >
                <option value="available">Available (Public catalog)</option>
                <option value="out_of_stock">Out of Stock</option>
                <option value="draft">Draft (Private draft)</option>
                <option value="archived">Archived (Archived specs)</option>
              </select>
            </div>
          </div>

          {/* Color list inside edit */}
          <div className="space-y-1">
            <span className="block text-4xs font-extrabold uppercase tracking-widest text-zinc-400 pl-0.5">Colors</span>
            <div className="flex flex-wrap gap-2">
              {LUXURY_COLORS.map((color) => {
                const active = editFormData.colors.includes(color);
                return (
                  <button
                    key={color}
                    type="button"
                    onClick={() => handleToggleColor(color, true)}
                    className={`px-3 py-1.5 border rounded-full text-[10px] font-bold transition-all cursor-pointer ${
                      active ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-white dark:text-zinc-900' : 'border-zinc-150 text-zinc-400'
                    }`}
                  >
                    {color}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Size list inside edit */}
          <div className="space-y-1">
            <span className="block text-4xs font-extrabold uppercase tracking-widest text-zinc-400 pl-0.5">Sizes</span>
            <div className="flex flex-wrap gap-2">
              {getAvailableSizesForCategory(editFormData.categoryId).map((size) => {
                const active = editFormData.sizes.includes(size);
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => handleToggleSize(size, true)}
                    className={`h-8 w-8 border rounded-full flex items-center justify-center text-[10px] font-bold transition-all cursor-pointer ${
                      active ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-white dark:text-zinc-900' : 'border-zinc-150 text-zinc-400'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Image links inside edit */}
          <div className="space-y-2">
            <span className="block text-4xs font-extrabold uppercase tracking-widest text-zinc-400 pl-0.5">Gallery URLs</span>
            <div className="flex gap-2">
              <Input
                placeholder="https://images.unsplash.com/..."
                value={editImageInputUrl}
                onChange={(e) => setEditImageInputUrl(e.target.value)}
                className="flex-1"
              />
              <Button type="button" variant="secondary" onClick={() => handleAddImage(true)} className="px-4 h-11 self-end mt-4">
                Add
              </Button>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-1">
              {editFormData.images.map((img, idx) => (
                <div key={idx} className="relative w-12 h-16 bg-zinc-100 rounded-lg overflow-hidden border shrink-0">
                  <img src={img} alt="Thumbnail" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(idx, true)}
                    className="absolute top-1 right-1 p-0.5 bg-black/75 text-white rounded-full cursor-pointer"
                  >
                    <X className="w-2.5 h-2.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 pl-1 uppercase tracking-wider">
              Story narrative
            </label>
            <textarea
              rows={3}
              value={editFormData.description}
              onChange={(e) => setEditFormData(prev => ({ ...prev, description: e.target.value }))}
              className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 rounded-2xl text-xs outline-none focus:border-zinc-900"
            />
          </div>

          <div className="pt-2 flex gap-3">
            <Button type="button" variant="outline" fullWidth onClick={() => setIsEditModalOpen(false)}>
              Cancel Specs
            </Button>
            <Button type="submit" fullWidth>
              Save Specifications
            </Button>
          </div>
        </form>
      </Modal>

      {/* --- MODAL: CONFIRM DELETION --- */}
      <Modal isOpen={!!productToDelete} onClose={() => setProductToDelete(null)} title="Confirm Catalog Removal">
        {productToDelete && (
          <div className="space-y-4 text-left">
            <div className="p-4 bg-rose-50 dark:bg-rose-950/20 text-rose-700 dark:text-rose-400 rounded-2xl flex gap-3 items-start">
              <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
              <div className="text-left leading-normal">
                <h5 className="text-xs font-bold uppercase tracking-wider">Irreversible removal</h5>
                <p className="text-[10px] font-semibold mt-0.5">
                  Are you sure you want to permanently delete "{productToDelete.name}"? This will dissolve all buyer wishlist saves, bookmarked history metrics, and stock references immediately.
                </p>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <Button type="button" variant="outline" fullWidth onClick={() => setProductToDelete(null)}>
                Cancel Retention
              </Button>
              <Button type="button" variant="danger" fullWidth onClick={handleConfirmDelete}>
                Delete Design File
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* --- MODAL: DETAILED PRODUCT VIEWER (SELLER SHORTCUTS) --- */}
      <Modal isOpen={!!viewingProduct} onClose={() => { setViewingProduct(null); setSelectedProductId(null); }} title="Design Dossier Review">
        {viewingProduct && (
          <div className="space-y-6 text-left select-none">
            {/* Split layout */}
            <div className="flex flex-col md:flex-row gap-6">
              <div className="w-full md:w-48 aspect-[3/4] rounded-3xl overflow-hidden bg-zinc-50 border shrink-0">
                <img src={viewingProduct.images[0]} alt={viewingProduct.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </div>

              <div className="flex-1 space-y-3">
                <div className="space-y-0.5">
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-zinc-400">Atelier Noir Flagship</span>
                  <h3 className="font-serif text-xl font-bold text-zinc-900 dark:text-white leading-tight">{viewingProduct.name}</h3>
                </div>

                <div className="flex items-center gap-2">
                  <Badge variant={viewingProduct.status === 'available' ? 'success' : viewingProduct.status === 'draft' ? 'neutral' : 'warning'}>
                    {viewingProduct.status}
                  </Badge>
                  <Badge variant="neutral">SKU: {viewingProduct.sku || 'NONE'}</Badge>
                </div>

                <div className="flex items-baseline gap-2">
                  <span className="text-base font-black text-zinc-900 dark:text-white">${viewingProduct.price}</span>
                  {viewingProduct.originalPrice && (
                    <span className="text-xs font-medium text-zinc-400 line-through">${viewingProduct.originalPrice}</span>
                  )}
                </div>

                {/* Simulated boutique interaction details stats */}
                <div className="p-3 bg-zinc-50 dark:bg-zinc-900 border rounded-2xl grid grid-cols-2 gap-3">
                  <div className="text-left leading-tight">
                    <span className="text-[8px] font-extrabold text-zinc-400 uppercase tracking-widest">Views (7d)</span>
                    <h5 className="text-xs font-extrabold text-zinc-900 dark:text-white mt-1">1,482 visits</h5>
                  </div>
                  <div className="text-left leading-tight">
                    <span className="text-[8px] font-extrabold text-zinc-400 uppercase tracking-widest">Saves / Hearts</span>
                    <h5 className="text-xs font-extrabold text-zinc-900 dark:text-white mt-1">428 bookmarks</h5>
                  </div>
                </div>
              </div>
            </div>

            {/* Narrative */}
            <div className="space-y-1.5 pt-2 border-t border-zinc-100 dark:border-zinc-800">
              <span className="block text-4xs font-extrabold uppercase tracking-widest text-zinc-400 pl-0.5">Designer Narrative</span>
              <p className="text-[11px] text-zinc-600 dark:text-zinc-400 font-medium leading-relaxed">
                {viewingProduct.description}
              </p>
            </div>

            {/* Quick specifications */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="p-2.5 bg-zinc-50 dark:bg-zinc-950 border rounded-xl text-left">
                <span className="text-[8px] font-bold uppercase text-zinc-400">Gender</span>
                <p className="text-[10px] font-extrabold uppercase mt-0.5">{viewingProduct.gender}</p>
              </div>
              <div className="p-2.5 bg-zinc-50 dark:bg-zinc-950 border rounded-xl text-left">
                <span className="text-[8px] font-bold uppercase text-zinc-400">Condition</span>
                <p className="text-[10px] font-extrabold uppercase mt-0.5">{viewingProduct.condition}</p>
              </div>
              <div className="p-2.5 bg-zinc-50 dark:bg-zinc-950 border rounded-xl text-left">
                <span className="text-[8px] font-bold uppercase text-zinc-400">Material</span>
                <p className="text-[10px] font-extrabold uppercase mt-0.5 truncate">{viewingProduct.material || 'Merino Blend'}</p>
              </div>
              <div className="p-2.5 bg-zinc-50 dark:bg-zinc-950 border rounded-xl text-left">
                <span className="text-[8px] font-bold uppercase text-zinc-400">Stock Capacity</span>
                <p className="text-[10px] font-extrabold uppercase mt-0.5">{viewingProduct.stock} units</p>
              </div>
            </div>

            {/* Action Bar inside review */}
            <div className="flex gap-2 pt-4 border-t border-zinc-100 dark:border-zinc-800">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => handleDuplicateProduct(viewingProduct)} 
                className="flex-1 text-xs py-2.5 font-bold gap-1"
              >
                <Copy className="w-3.5 h-3.5" /> Clone
              </Button>
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => handleToggleArchive(viewingProduct)} 
                className="flex-1 text-xs py-2.5 font-bold gap-1"
              >
                <Archive className="w-3.5 h-3.5" /> {viewingProduct.status === 'archived' ? 'Restore' : 'Archive'}
              </Button>
              <Button 
                type="button" 
                onClick={() => { setViewingProduct(null); setSelectedProductId(null); handleOpenEditModal(viewingProduct); }} 
                className="flex-1 text-xs py-2.5 font-bold gap-1"
              >
                <Edit2 className="w-3.5 h-3.5" /> Edit Specs
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* --- MODAL: EDIT BOUTIQUE PROFILE (SELLER SIDE) --- */}
      <Modal isOpen={isEditBoutiqueModalOpen} onClose={() => setIsEditBoutiqueModalOpen(false)} title={isMapEditorOpen ? "Set Physical Location Pin" : "Edit Boutique Profile"}>
        {isMapEditorOpen ? (
          <div className="h-[550px] w-full rounded-2xl overflow-hidden relative">
            <BoutiqueMap
              mode="seller_edit"
              initialCoords={{
                lat: parseFloat(boutiqueFormData.lat) || 48.8668,
                lng: parseFloat(boutiqueFormData.lng) || 2.3292
              }}
              initialAddress={boutiqueFormData.address}
              onConfirmLocation={(coords, address, details) => {
                setBoutiqueFormData(prev => ({
                  ...prev,
                  address,
                  lat: coords.lat.toString(),
                  lng: coords.lng.toString(),
                  city: details.city,
                  district: details.district,
                  country: details.country,
                  postalCode: details.postalCode
                }));
                setIsMapEditorOpen(false);
                showNotification('Boutique physical location pin updated!', 'success');
              }}
              onBack={() => setIsMapEditorOpen(false)}
            />
          </div>
        ) : (
          <form onSubmit={handleSaveBoutique} className="space-y-6 text-left select-none max-h-[80vh] overflow-y-auto pr-2 scrollbar-none">
          <p className="text-[10px] text-zinc-400 font-semibold leading-relaxed">
            Update your storefront identity, verified contact details, business hours, and social media channels.
          </p>

          {/* Profile & Cover Preview Card */}
          <div className="relative rounded-2xl overflow-hidden border border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 p-4">
            <span className="absolute top-2 right-2 text-[8px] font-extrabold uppercase tracking-widest text-zinc-400">Live Preview</span>
            <div className="flex gap-4 items-center">
              <div className="w-12 h-12 rounded-full border border-zinc-200 dark:border-zinc-700 overflow-hidden shrink-0 bg-white flex items-center justify-center">
                {boutiqueFormData.logo ? (
                  <img src={boutiqueFormData.logo} alt="Preview logo" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  <span className="font-serif text-sm font-bold text-zinc-400">B</span>
                )}
              </div>
              <div className="text-left leading-tight">
                <h4 className="text-xs font-bold text-zinc-900 dark:text-white flex items-center gap-1">
                  {boutiqueFormData.name || 'Boutique Name'}
                  {myBoutique?.isVerified && <CheckCircle className="w-3.5 h-3.5 text-zinc-900 fill-white dark:text-white dark:fill-zinc-900 shrink-0" />}
                </h4>
                <p className="text-4xs font-mono font-bold text-zinc-400 tracking-wider">
                  @{boutiqueFormData.handle || 'username'}
                </p>
              </div>
            </div>
          </div>

          {/* Section: Identity & Branding */}
          <div className="space-y-4 border-t border-zinc-100 dark:border-zinc-800/60 pt-4">
            <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-zinc-400 pl-0.5">Identity & Branding</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Boutique Name"
                placeholder="Atelier Noir"
                value={boutiqueFormData.name}
                onChange={(e) => setBoutiqueFormData(prev => ({ ...prev, name: e.target.value }))}
                error={boutiqueFormErrors.name}
              />
              <Input
                label="Boutique Handle / Username"
                placeholder="atelier_noir"
                value={boutiqueFormData.handle}
                onChange={(e) => setBoutiqueFormData(prev => ({ ...prev, handle: e.target.value }))}
                error={boutiqueFormErrors.handle}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Logo Image URL"
                placeholder="https://images.unsplash.com/..."
                value={boutiqueFormData.logo}
                onChange={(e) => setBoutiqueFormData(prev => ({ ...prev, logo: e.target.value }))}
                error={boutiqueFormErrors.logo}
              />
              <Input
                label="Cover Image URL"
                placeholder="https://images.unsplash.com/..."
                value={boutiqueFormData.banner}
                onChange={(e) => setBoutiqueFormData(prev => ({ ...prev, banner: e.target.value }))}
                error={boutiqueFormErrors.banner}
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 pl-1 uppercase tracking-wider">
                Boutique Bio / Description
              </label>
              <textarea
                rows={3}
                value={boutiqueFormData.description}
                onChange={(e) => setBoutiqueFormData(prev => ({ ...prev, description: e.target.value }))}
                className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 rounded-2xl text-xs outline-none focus:border-zinc-900 transition-all"
                placeholder="Describe your boutique story and brand identity..."
              />
            </div>
          </div>

          {/* Section: Contact & Logistics */}
          <div className="space-y-4 border-t border-zinc-100 dark:border-zinc-800/60 pt-4">
            <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-zinc-400 pl-0.5">Contact & Logistics</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Official Email"
                placeholder="concierge@atelier-noir.com"
                value={boutiqueFormData.contactEmail}
                onChange={(e) => setBoutiqueFormData(prev => ({ ...prev, contactEmail: e.target.value }))}
              />
              <Input
                label="Official Phone"
                placeholder="+33 1 42 68 53 00"
                value={boutiqueFormData.contactPhone}
                onChange={(e) => setBoutiqueFormData(prev => ({ ...prev, contactPhone: e.target.value }))}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Physical Address / Location"
                placeholder="24 Rue du Faubourg Saint-Honoré, Paris"
                value={boutiqueFormData.address}
                onChange={(e) => setBoutiqueFormData(prev => ({ ...prev, address: e.target.value }))}
              />
              <Input
                label="Business Hours"
                placeholder="Mon - Sat: 10:00 - 19:00"
                value={boutiqueFormData.businessHours}
                onChange={(e) => setBoutiqueFormData(prev => ({ ...prev, businessHours: e.target.value }))}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Latitude Coords (GPS)"
                placeholder="48.8668"
                value={boutiqueFormData.lat}
                onChange={(e) => setBoutiqueFormData(prev => ({ ...prev, lat: e.target.value }))}
              />
              <Input
                label="Longitude Coords (GPS)"
                placeholder="2.3292"
                value={boutiqueFormData.lng}
                onChange={(e) => setBoutiqueFormData(prev => ({ ...prev, lng: e.target.value }))}
              />
            </div>

            <div className="space-y-2.5 pt-1 text-left">
              <label className="text-[10px] font-extrabold uppercase tracking-widest text-zinc-400">Interactive Location Mapping</label>
              <Button
                type="button"
                variant="outline"
                fullWidth
                onClick={() => setIsMapEditorOpen(true)}
                className="py-3.5 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 border-dashed border-zinc-250 hover:border-zinc-950 dark:hover:border-white transition-all rounded-2xl"
              >
                📍 Launch Live Map, Geocoder, and Pin Editor
              </Button>
            </div>
          </div>

          {/* Section: Social Channels */}
          <div className="space-y-4 border-t border-zinc-100 dark:border-zinc-800/60 pt-4">
            <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-zinc-400 pl-0.5">Social Channels</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input
                label="Instagram Handle"
                placeholder="atelier_noir_paris"
                value={boutiqueFormData.instagram}
                onChange={(e) => setBoutiqueFormData(prev => ({ ...prev, instagram: e.target.value }))}
              />
              <Input
                label="TikTok Username"
                placeholder="atelier_noir"
                value={boutiqueFormData.tiktok}
                onChange={(e) => setBoutiqueFormData(prev => ({ ...prev, tiktok: e.target.value }))}
              />
              <Input
                label="Flagship Website"
                placeholder="atelier-noir.com"
                value={boutiqueFormData.website}
                onChange={(e) => setBoutiqueFormData(prev => ({ ...prev, website: e.target.value }))}
              />
            </div>
          </div>

          {/* Form Actions */}
          <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800 flex gap-3">
            <Button type="button" variant="outline" fullWidth onClick={() => setIsEditBoutiqueModalOpen(false)}>
              Discard Changes
            </Button>
            <Button type="submit" fullWidth>
              Save Profile Details
            </Button>
          </div>
        </form>
        )}
      </Modal>

      {/* --- MODAL: CREATE OR EDIT CURATED LOOKBOOK COLLECTION (SELLER SIDE) --- */}
      <Modal 
        isOpen={isCollectionModalOpen} 
        onClose={() => setIsCollectionModalOpen(false)} 
        title={editingCollectionId ? "Refine Lookbook Specification" : "Create New Lookbook Capsule"}
      >
        <form 
          onSubmit={(e) => {
            e.preventDefault();
            if (!colFormName.trim()) {
              showNotification('Capsule name is required', 'error');
              return;
            }
            if (!colFormCover.trim()) {
              showNotification('Cover image URL is required', 'error');
              return;
            }
            if (colFormProductIds.length === 0) {
              showNotification('Select at least 1 design to curate inside this capsule', 'error');
              return;
            }

            if (editingCollectionId) {
              updateCollection(editingCollectionId, {
                name: colFormName.trim(),
                description: colFormDesc.trim(),
                coverImage: colFormCover.trim(),
                productIds: colFormProductIds,
              });
              showNotification('Lookbook capsule refined successfully!', 'success');
            } else {
              addCollection({
                name: colFormName.trim(),
                description: colFormDesc.trim(),
                coverImage: colFormCover.trim(),
                productIds: colFormProductIds,
                boutiqueId: 'btq_1',
              });
              showNotification('Lookbook capsule published successfully!', 'success');
            }
            setIsCollectionModalOpen(false);
          }} 
          className="space-y-5 text-left select-none max-h-[80vh] overflow-y-auto pr-2 scrollbar-none"
        >
          <p className="text-[10px] text-zinc-400 font-semibold leading-relaxed">
            Configure lookbook attributes, specify a cover media illustration, and associate active designer items in your boutique to establish a themed collection.
          </p>

          <Input
            label="Capsule Collection Name"
            placeholder="e.g., Autumnal Solstice Edit"
            value={colFormName}
            onChange={(e) => setColFormName(e.target.value)}
          />

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 pl-1 uppercase tracking-wider">
              Capsule Narrative / Description
            </label>
            <textarea
              rows={3}
              value={colFormDesc}
              onChange={(e) => setColFormDesc(e.target.value)}
              className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 rounded-2xl text-xs outline-none focus:border-zinc-900 transition-all"
              placeholder="Provide a narrative on materials, creative direction, and aesthetics..."
            />
          </div>

          <div className="space-y-3">
            <Input
              label="Cover Media Illustration URL"
              placeholder="https://images.unsplash.com/..."
              value={colFormCover}
              onChange={(e) => setColFormCover(e.target.value)}
            />
            {colFormCover && (
              <div className="aspect-video w-full rounded-2xl overflow-hidden bg-zinc-100 dark:bg-zinc-850">
                <img src={colFormCover} alt="Cover preview" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </div>
            )}
          </div>

          <div className="space-y-3 border-t border-zinc-100 dark:border-zinc-800/60 pt-4">
            <div className="flex justify-between items-center mb-1">
              <label className="block text-xs font-bold text-zinc-800 dark:text-zinc-200 uppercase tracking-wider">
                Select Curator Items
              </label>
              <span className="text-[10px] font-mono font-bold text-zinc-400">
                {colFormProductIds.length} Selected
              </span>
            </div>
            <p className="text-[9px] text-zinc-400 font-semibold mb-2">
              Select which active boutique designs are cataloged in this lookbook.
            </p>

            <div className="grid grid-cols-2 gap-3 max-h-48 overflow-y-auto pr-1">
              {sellerProducts.map((p) => {
                const isSelected = colFormProductIds.includes(p.id);
                return (
                  <div
                    key={p.id}
                    onClick={() => {
                      if (isSelected) {
                        setColFormProductIds(colFormProductIds.filter(id => id !== p.id));
                      } else {
                        setColFormProductIds([...colFormProductIds, p.id]);
                      }
                    }}
                    className={`p-3 rounded-2xl border text-left cursor-pointer flex items-center gap-3 transition-all ${
                      isSelected 
                        ? 'border-zinc-900 bg-zinc-50 dark:border-white dark:bg-zinc-900' 
                        : 'border-zinc-100 bg-white hover:border-zinc-300 dark:border-zinc-850 dark:bg-zinc-950/60'
                    }`}
                  >
                    <img src={p.images[0]} alt={p.name} className="w-8 h-8 rounded-lg object-cover shrink-0" referrerPolicy="no-referrer" />
                    <div className="leading-tight min-w-0 flex-1">
                      <p className="text-2xs font-bold text-zinc-900 dark:text-white truncate">{p.name}</p>
                      <p className="text-[9px] text-zinc-400 font-mono font-bold">${p.price}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800 flex gap-3">
            <Button type="button" variant="outline" fullWidth onClick={() => setIsCollectionModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" fullWidth className="bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100">
              {editingCollectionId ? 'Save lookbook edits' : 'Publish capsule'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* --- MODAL: UPLOAD NEW STORIES (SELLER SIDE) --- */}
      <Modal 
        isOpen={isStoryModalOpen} 
        onClose={() => setIsStoryModalOpen(false)} 
        title="Publish Boutique Story Clip"
      >
        <form 
          onSubmit={(e) => {
            e.preventDefault();
            if (!storyFormMediaUrl.trim()) {
              showNotification('Media link URL is required', 'error');
              return;
            }

            addStory({
              mediaUrl: storyFormMediaUrl.trim(),
              mediaType: storyFormMediaType,
              caption: storyFormCaption.trim(),
              boutiqueId: 'btq_1',
              boutiqueName: myBoutique?.name || 'Atelier Noir',
              boutiqueLogo: myBoutique?.logo || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&h=400&q=80',
              duration: storyFormMediaType === 'video' ? 15 : 8,
              viewsCount: 0,
            });

            showNotification('Story published successfully! Expires in 24 hours.', 'success');
            setIsStoryModalOpen(false);
            
            // reset story forms
            setStoryFormMediaUrl('');
            setStoryFormMediaType('image');
            setStoryFormCaption('');
          }} 
          className="space-y-5 text-left select-none max-h-[80vh] overflow-y-auto pr-2 scrollbar-none"
        >
          <p className="text-[10px] text-zinc-400 font-semibold leading-relaxed">
            Broadcast daily artisan insights, backstage weaving, or active styling loops. Stories are dynamic and are automatically cleared after 24 hours.
          </p>

          <div className="grid grid-cols-2 gap-3">
            <div
              onClick={() => setStoryFormMediaType('image')}
              className={`p-4 rounded-2xl border text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-2 ${
                storyFormMediaType === 'image' 
                  ? 'border-zinc-900 bg-zinc-50 dark:border-white dark:bg-zinc-900' 
                  : 'border-zinc-100 bg-white hover:border-zinc-300 dark:border-zinc-850 dark:bg-zinc-950/60'
              }`}
            >
              <ImageIcon className="w-5 h-5 text-zinc-500" />
              <span className="text-2xs font-bold text-zinc-800 dark:text-zinc-200">Static Portrait Image</span>
            </div>
            <div
              onClick={() => setStoryFormMediaType('video')}
              className={`p-4 rounded-2xl border text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-2 ${
                storyFormMediaType === 'video' 
                  ? 'border-zinc-900 bg-zinc-50 dark:border-white dark:bg-zinc-900' 
                  : 'border-zinc-100 bg-white hover:border-zinc-300 dark:border-zinc-850 dark:bg-zinc-950/60'
              }`}
            >
              <Film className="w-5 h-5 text-zinc-500" />
              <span className="text-2xs font-bold text-zinc-800 dark:text-zinc-200">Video Reel Clip</span>
            </div>
          </div>

          <Input
            label="Story Media URL"
            placeholder="https://images.unsplash.com/..."
            value={storyFormMediaUrl}
            onChange={(e) => setStoryFormMediaUrl(e.target.value)}
          />

          {storyFormMediaUrl && (
            <div className="aspect-[9/16] w-36 mx-auto rounded-3xl overflow-hidden bg-zinc-900 relative shadow-md">
              <img src={storyFormMediaUrl} alt="Story Preview" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />
              <div className="absolute bottom-2 left-2 right-2 text-white pointer-events-none">
                <p className="text-[9px] font-medium leading-normal truncate">{storyFormCaption || 'Active clip'}</p>
              </div>
            </div>
          )}

          <Input
            label="Story Caption / Overlay text"
            placeholder="e.g., Drafting the pure silk Summer Resort..."
            value={storyFormCaption}
            onChange={(e) => setStoryFormCaption(e.target.value)}
          />

          <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800 flex gap-3">
            <Button type="button" variant="outline" fullWidth onClick={() => setIsStoryModalOpen(false)}>
              Discard
            </Button>
            <Button type="submit" fullWidth className="bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100">
              Publish Story
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
};
