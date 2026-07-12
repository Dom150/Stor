/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useAuth, AuthState } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { Button, Input, OtpInput, Card, LoadingIndicator } from '../components/UI';
import { motion, AnimatePresence } from 'motion/react';
import { Smartphone, Mail, Lock, User as UserIcon, ArrowRight, ArrowLeft, ShieldCheck, DollarSign, ShoppingBag, Store, MapPin, Upload, Compass, Sparkles, CreditCard, Clock } from 'lucide-react';

export const AuthPages: React.FC = () => {
  const { authState, setAuthState, login, register, verifyOtp, forgotPassword, resetPassword, completeOnboarding } = useAuth();
  const { showNotification } = useNotification();

  // Component local states
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [selectedRole, setSelectedRole] = useState<'customer' | 'seller'>('customer');
  
  // Seller registration wizard step states
  const [registerStep, setRegisterStep] = useState(1);
  const [momoNumber, setMomoNumber] = useState('');
  const [paymentProvider, setPaymentProvider] = useState<'mtn' | 'airtel' | 'card'>('mtn');
  const [cardHolder, setCardHolder] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  
  // Boutique profiles details
  const [boutiqueName, setBoutiqueName] = useState('');
  const [boutiqueUsername, setBoutiqueUsername] = useState('');
  const [boutiqueBio, setBoutiqueBio] = useState('');
  const [boutiqueCategory, setBoutiqueCategory] = useState('cat_1');
  const [boutiqueContactEmail, setBoutiqueContactEmail] = useState('');
  const [boutiqueContactPhone, setBoutiqueContactPhone] = useState('');
  const [boutiqueHours, setBoutiqueHours] = useState('Mon - Sat: 9:00 AM - 6:00 PM, Sun: Closed');
  
  // Location variables
  const [physAddress, setPhysAddress] = useState('');
  const [physCity, setPhysCity] = useState('Kampala');
  const [physDistrict, setPhysDistrict] = useState('Central');
  const [gpsLat, setGpsLat] = useState(0.3476);
  const [gpsLng, setGpsLng] = useState(32.5825);
  
  // Verification uploads
  const [nationalIdPhoto, setNationalIdPhoto] = useState('https://images.unsplash.com/photo-1554774853-aae0a22c8aa4?auto=format&fit=crop&w=150&q=80');
  const [storefrontPhoto, setStorefrontPhoto] = useState('https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=400&q=80');
  const [surroundingPhoto, setSurroundingPhoto] = useState('https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=400&q=80');
  
  const [otpCode, setOtpCode] = useState('');
  const [otpError, setOtpError] = useState(false);
  const [otpCountdown, setOtpCountdown] = useState(59);

  const [loading, setLoading] = useState(false);

  // OTP Countdown timer
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (authState === 'otp' && otpCountdown > 0) {
      interval = setInterval(() => {
        setOtpCountdown((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [authState, otpCountdown]);

  // Splash Screen timeout
  useEffect(() => {
    if (authState === 'splash') {
      const timer = setTimeout(() => {
        setAuthState('onboarding');
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [authState, setAuthState]);

  // --- ACTIONS ---
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone || !password) {
      showNotification('Please enter your phone number and password', 'error');
      return;
    }
    setLoading(true);
    try {
      const success = await login(phone, password);
      if (success) {
        showNotification('Verification code sent to your mobile', 'success');
        setOtpCountdown(59);
      }
    } catch (err) {
      showNotification('Login failed. Please check credentials.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !phone || !password) {
      showNotification('Please fill in all registration fields', 'error');
      return;
    }

    if (selectedRole === 'customer') {
      setLoading(true);
      try {
        const success = await register(name, email, phone, password, 'customer');
        if (success) {
          showNotification('Verification code sent to your mobile', 'success');
          setOtpCountdown(59);
        }
      } catch (err: any) {
        showNotification(err.message || 'Registration failed. Try again.', 'error');
      } finally {
        setLoading(false);
      }
    } else {
      // Seller Multi-step Wizard
      if (registerStep < 5) {
        if (registerStep === 1) {
          if (password !== confirmPassword) {
            showNotification('Passwords do not match', 'error');
            return;
          }
          if (password.length < 6) {
            showNotification('Password must be at least 6 characters', 'error');
            return;
          }
        }
        if (registerStep === 2) {
          if (paymentProvider !== 'card' && !momoNumber) {
            showNotification('Please enter your Mobile Money number', 'error');
            return;
          }
          if (paymentProvider === 'card' && (!cardNumber || !cardExpiry || !cardCvv)) {
            showNotification('Please fill in card payment details', 'error');
            return;
          }
          // Simulate dynamic payment animation
          setLoading(true);
          await new Promise((resolve) => setTimeout(resolve, 1500));
          setLoading(false);
          showNotification('UGX 10,000 subscription authorized successfully!', 'success');
        }
        if (registerStep === 3) {
          if (!boutiqueName || !boutiqueUsername) {
            showNotification('Please enter boutique name and handle', 'error');
            return;
          }
        }
        if (registerStep === 4) {
          if (!physAddress) {
            showNotification('Please enter physical showroom address', 'error');
            return;
          }
        }
        setRegisterStep((prev) => prev + 1);
      } else {
        // Final Submission (Step 5)
        setLoading(true);
        try {
          const success = await register(name, email, phone, password, 'seller');
          if (success) {
            showNotification('Verification code sent to your mobile', 'success');
            setOtpCountdown(59);
          }
        } catch (err: any) {
          showNotification(err.message || 'Registration failed. Try again.', 'error');
        } finally {
          setLoading(false);
        }
      }
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode.length < 4) {
      showNotification('Please enter the full 4-digit code', 'error');
      setOtpError(true);
      return;
    }
    setLoading(true);
    try {
      const success = await verifyOtp(otpCode);
      if (success) {
        showNotification('Phone verified. Welcome to Stor!', 'success');
        
        // Retrieve newly registered user object from localStorage to read their correct ID and generated boutique ID
        const storedUserStr = localStorage.getItem('stor-user');
        if (selectedRole === 'seller' && storedUserStr) {
          const parsedUser = JSON.parse(storedUserStr);
          const boutiqueId = parsedUser.boutiqueId || `btq_${Math.random().toString(36).substr(2, 9)}`;
          const userId = parsedUser.id;
          
          // Construct boutique record
          const newBoutique = {
            id: boutiqueId,
            sellerId: userId,
            name: boutiqueName || `${name}'s Boutique`,
            handle: boutiqueUsername || name.toLowerCase().replace(/\s+/g, '_'),
            logo: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=150&q=80',
            banner: 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?auto=format&fit=crop&w=1200&q=80',
            description: boutiqueBio || 'Premium design and curated style.',
            address: physAddress || 'Plot 15, Kampala Road',
            city: physCity || 'Kampala',
            district: physDistrict || 'Central',
            country: 'Uganda',
            gpsCoordinates: { lat: gpsLat, lng: gpsLng },
            rating: 4.8,
            followersCount: 0,
            followingCount: 0,
            totalReviews: 0,
            isActive: false, // Requires admin approval!
            approvalStatus: 'pending',
            subscriptionExpiry: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
            createdAt: new Date().toISOString(),
            contactEmail: boutiqueContactEmail || email,
            contactPhone: boutiqueContactPhone || phone,
            businessHours: boutiqueHours,
            nationalIdPhoto,
            storefrontPhoto,
            surroundingsPhoto: surroundingPhoto
          };
          
          // Store boutique in localStorage
          const storedBtqsStr = localStorage.getItem('stor-boutiques');
          const btqsList = storedBtqsStr ? JSON.parse(storedBtqsStr) : [];
          btqsList.push(newBoutique);
          localStorage.setItem('stor-boutiques', JSON.stringify(btqsList));
          
          // Construct subscription invoice
          const newInvoice = {
            id: `inv_${Math.floor(1000 + Math.random() * 9000)}`,
            transactionId: `TXN${Math.floor(10000000 + Math.random() * 90000000)}`,
            name: boutiqueName || name,
            phone: momoNumber || phone,
            email: email,
            amount: 10000,
            currency: 'UGX',
            paymentMethod: paymentProvider === 'card' ? 'Visa Card' : paymentProvider === 'mtn' ? 'MTN Mobile Money' : 'Airtel Money',
            date: new Date().toISOString(),
            purpose: 'Subscription',
            targetId: boutiqueId
          };
          
          const storedInvsStr = localStorage.getItem('stor-invoices');
          const invsList = storedInvsStr ? JSON.parse(storedInvsStr) : [];
          invsList.push(newInvoice);
          localStorage.setItem('stor-invoices', JSON.stringify(invsList));
          
          // Re-trigger App context load and navigate
          window.location.reload();
        }
      } else {
        setOtpError(true);
        showNotification('Invalid code. Please try again.', 'error');
      }
    } catch (err) {
      setOtpError(true);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone) {
      showNotification('Please enter your phone number', 'error');
      return;
    }
    setLoading(true);
    try {
      await forgotPassword(phone);
      showNotification('A reset authorization has been prepared.', 'success');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      showNotification('Passwords do not match', 'error');
      return;
    }
    if (password.length < 6) {
      showNotification('Password must be at least 6 characters', 'error');
      return;
    }
    setLoading(true);
    try {
      await resetPassword(password);
      showNotification('Password reset successfully. Please log in.', 'success');
    } finally {
      setLoading(false);
    }
  };

  const triggerResendOtp = () => {
    if (otpCountdown === 0) {
      setOtpCountdown(59);
      showNotification('Verification code resent to your phone', 'info');
    }
  };

  // --- RENDERING VIEWS ---

  // 1. SPLASH SCREEN
  if (authState === 'splash') {
    return (
      <div className="fixed inset-0 bg-zinc-950 flex flex-col items-center justify-center text-white select-none z-50">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
          className="text-center flex flex-col items-center"
        >
          <h1 className="font-serif text-6xl md:text-8xl font-bold tracking-tight">Stor</h1>
          <p className="font-mono text-xs uppercase tracking-widest text-zinc-400 mt-3 animate-pulse">
            Premium Fashion Hub
          </p>
        </motion.div>
        
        <div className="absolute bottom-16">
          <LoadingIndicator size="sm" />
        </div>
      </div>
    );
  }

  // 2. ONBOARDING
  if (authState === 'onboarding') {
    const slides = [
      {
        image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=600&q=80',
        title: 'Discover Luxury Curations',
        desc: 'Explore collections crafted by elite designers and handpicked global boutiques, tailored entirely for your aesthetic.',
      },
      {
        image: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=600&q=80',
        title: 'Connect with Boutique Culture',
        desc: 'Follow boutique profiles, read their design stories, check real-time stock lists, and engage through direct chat.',
      },
      {
        image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=600&q=80',
        title: 'A Sustainable Fashion Ecosystem',
        desc: 'Support local artisanal sellers and boutiques with verified production records and secure global delivery.',
      }
    ];

    return <OnboardingScreen slides={slides} onComplete={completeOnboarding} />;
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex items-center justify-center p-4 select-none relative overflow-hidden font-sans">
      {/* Absolute Decorative Circles */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-zinc-100 dark:bg-zinc-900/30 blur-3xl pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-zinc-200/50 dark:bg-zinc-900/10 blur-3xl pointer-events-none" />

      <Card className="w-full max-w-md p-8 shadow-2xl relative z-10 border border-zinc-100 dark:border-zinc-900/40 bg-white/95 dark:bg-zinc-900/90 backdrop-blur-md rounded-[32px]">
        {/* Back navigation button */}
        {authState !== 'welcome' && (
          <button
            onClick={() => {
              if (authState === 'login' || authState === 'register') setAuthState('welcome');
              else if (authState === 'otp') setAuthState('login');
              else if (authState === 'forgot') setAuthState('login');
              else if (authState === 'reset') setAuthState('forgot');
            }}
            className="absolute top-6 left-6 p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
        )}

        <div className="text-center mb-8">
          <h2 className="font-serif text-3xl font-bold tracking-tight text-zinc-900 dark:text-white">
            Stor
          </h2>
          <div className="w-1.5 h-1.5 rounded-full bg-zinc-900 dark:bg-white mx-auto mt-1" />
        </div>

        <AnimatePresence mode="wait">
          {/* 3. WELCOME SCREEN */}
          {authState === 'welcome' && (
            <motion.div
              key="welcome"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6 text-center"
            >
              <div className="py-2">
                <h3 className="text-xl font-bold text-zinc-950 dark:text-white tracking-tight">The Boutique Marketplace</h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-2 font-medium leading-relaxed">
                  Join exclusive global fashion, direct boutique stories, and bespoke curation.
                </p>
              </div>

              <div className="space-y-3 pt-4">
                <Button fullWidth onClick={() => setAuthState('login')}>
                  Sign In with Mobile
                </Button>
                <Button fullWidth variant="outline" onClick={() => setAuthState('register')}>
                  Create Account
                </Button>
                <button
                  onClick={() => setAuthState('authenticated')}
                  className="block w-full text-center text-xs font-bold text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 mt-2 transition-colors cursor-pointer"
                >
                  Explore as Guest
                </button>
              </div>
            </motion.div>
          )}

          {/* 4. LOGIN SCREEN */}
          {authState === 'login' && (
            <motion.form
              key="login"
              onSubmit={handleLogin}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-5"
            >
              <div>
                <h3 className="text-lg font-bold text-zinc-950 dark:text-white text-left tracking-tight">Welcome Back</h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 text-left font-medium">
                  Enter your mobile number to restore your shopping bag.
                </p>
              </div>

              <div className="space-y-4">
                <Input
                  label="Phone Number"
                  placeholder="+1 (555) 019-2834"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  icon={<Smartphone className="w-4 h-4" />}
                  required
                />
                
                <div className="relative">
                  <Input
                    label="Password"
                    placeholder="••••••••"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    icon={<Lock className="w-4 h-4" />}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setAuthState('forgot')}
                    className="absolute top-1 right-1 text-3xs font-bold text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 uppercase tracking-wider"
                  >
                    Forgot?
                  </button>
                </div>
              </div>

              <div className="pt-2">
                <Button fullWidth type="submit" disabled={loading}>
                  {loading ? <LoadingIndicator size="sm" /> : 'Request OTP Code'}
                </Button>
              </div>

              <p className="text-xs text-center text-zinc-500 dark:text-zinc-400 font-medium">
                Don't have an account?{' '}
                <button
                  type="button"
                  onClick={() => setAuthState('register')}
                  className="font-bold text-zinc-900 dark:text-white underline cursor-pointer"
                >
                  Sign Up
                </button>
              </p>
            </motion.form>
          )}

          {/* 5. REGISTER SCREEN */}
          {authState === 'register' && (
            <motion.div
              key="register"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4 text-left"
            >
              <div>
                <h3 className="text-lg font-bold text-zinc-950 dark:text-white tracking-tight">
                  {selectedRole === 'customer' ? 'Create Shopper Account' : `Seller Onboarding: Step ${registerStep} of 5`}
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
                  {selectedRole === 'customer' 
                    ? 'Join as an elite design enthusiast to explore and shop premium curations.' 
                    : registerStep === 1 ? 'Configure your seller log-in credentials.'
                    : registerStep === 2 ? 'Pay the standard monthly store subscription (10,000 UGX).'
                    : registerStep === 3 ? 'Describe your fashion boutique brand and aesthetic.'
                    : registerStep === 4 ? 'Set your physical boutique location and GPS map anchor.'
                    : 'Submit government identity and storefront photos for verification.'}
                </p>
              </div>

              {/* Custom Role Pill Switcher (Only visible in step 1 of registration) */}
              {registerStep === 1 && (
                <div className="bg-zinc-100 dark:bg-zinc-950 p-1 rounded-2xl flex gap-1 border border-zinc-50 dark:border-zinc-800">
                  {(['customer', 'seller'] as const).map((roleOption) => (
                    <button
                      key={roleOption}
                      type="button"
                      onClick={() => {
                        setSelectedRole(roleOption);
                        setRegisterStep(1);
                      }}
                      className={`flex-1 py-2 rounded-xl text-4xs font-extrabold uppercase tracking-widest transition-all cursor-pointer ${
                        selectedRole === roleOption
                          ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 shadow-sm'
                          : 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400'
                      }`}
                    >
                      {roleOption}
                    </button>
                  ))}
                </div>
              )}

              {/* Progress indicator for seller */}
              {selectedRole === 'seller' && (
                <div className="flex gap-1.5 h-1 bg-zinc-100 dark:bg-zinc-800/80 rounded-full overflow-hidden my-3">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <div 
                      key={s} 
                      className={`flex-1 h-full rounded-full transition-all duration-300 ${
                        s <= registerStep ? 'bg-zinc-900 dark:bg-white' : 'bg-transparent'
                      }`}
                    />
                  ))}
                </div>
              )}

              <form onSubmit={handleRegister} className="space-y-4">
                {/* ROLE = CUSTOMER OR SELLER STEP 1: Basic Account Info */}
                {(selectedRole === 'customer' || registerStep === 1) && (
                  <div className="space-y-3.5">
                    <Input
                      label="Full Name"
                      placeholder="Alex Rivera"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      icon={<UserIcon className="w-4 h-4" />}
                      required
                    />
                    <Input
                      label="Email Address"
                      placeholder="alex@example.com"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      icon={<Mail className="w-4 h-4" />}
                      required
                    />
                    <Input
                      label="Phone Number"
                      placeholder="+256 740 796527"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      icon={<Smartphone className="w-4 h-4" />}
                      required
                    />
                    <Input
                      label="Password"
                      placeholder="••••••••"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      icon={<Lock className="w-4 h-4" />}
                      required
                    />
                    {selectedRole === 'seller' && (
                      <Input
                        label="Confirm Password"
                        placeholder="••••••••"
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        icon={<Lock className="w-4 h-4" />}
                        required
                      />
                    )}
                  </div>
                )}

                {/* SELLER STEP 2: Subscription Payment */}
                {selectedRole === 'seller' && registerStep === 2 && (
                  <div className="space-y-4 border border-zinc-100 dark:border-zinc-800/80 rounded-2xl p-4 bg-zinc-50/50 dark:bg-zinc-900/30">
                    <div className="flex justify-between items-center pb-3 border-b border-zinc-100 dark:border-zinc-800/50">
                      <span className="text-xs font-bold text-zinc-400 uppercase tracking-wide">Monthly Subscription</span>
                      <span className="text-sm font-black text-zinc-900 dark:text-white">10,000 UGX</span>
                    </div>

                    <div className="grid grid-cols-3 gap-1.5">
                      {(['mtn', 'airtel', 'card'] as const).map((prov) => (
                        <button
                          key={prov}
                          type="button"
                          onClick={() => setPaymentProvider(prov)}
                          className={`py-2 px-1.5 rounded-xl border text-center transition-all flex flex-col items-center justify-center gap-1 cursor-pointer ${
                            paymentProvider === prov
                              ? 'border-zinc-900 bg-zinc-900/5 dark:border-white text-zinc-900 dark:text-white font-extrabold'
                              : 'border-zinc-100 dark:border-zinc-800 text-zinc-500 hover:bg-zinc-50 dark:hover:bg-zinc-800/30'
                          }`}
                        >
                          {prov === 'mtn' ? (
                            <>
                              <div className="w-5 h-5 rounded-full bg-yellow-400 text-black font-black text-[9px] flex items-center justify-center">MTN</div>
                              <span className="text-[10px]">MTN MoMo</span>
                            </>
                          ) : prov === 'airtel' ? (
                            <>
                              <div className="w-5 h-5 rounded-full bg-red-600 text-white font-extrabold text-[9px] flex items-center justify-center">Airtel</div>
                              <span className="text-[10px]">Airtel Money</span>
                            </>
                          ) : (
                            <>
                              <CreditCard className="w-5 h-5" />
                              <span className="text-[10px]">Credit Card</span>
                            </>
                          )}
                        </button>
                      ))}
                    </div>

                    {paymentProvider !== 'card' ? (
                      <Input
                        label="Mobile Money Number (Uganda)"
                        placeholder="+256 740 796527"
                        type="tel"
                        value={momoNumber || phone}
                        onChange={(e) => setMomoNumber(e.target.value)}
                        icon={<Smartphone className="w-4 h-4" />}
                        required
                      />
                    ) : (
                      <div className="space-y-3">
                        <Input
                          label="Cardholder Name"
                          placeholder="Alex Rivera"
                          type="text"
                          value={cardHolder}
                          onChange={(e) => setCardHolder(e.target.value)}
                          required
                        />
                        <Input
                          label="Card Number"
                          placeholder="4000 1234 5678 9010"
                          type="text"
                          value={cardNumber}
                          onChange={(e) => setCardNumber(e.target.value)}
                          icon={<CreditCard className="w-4 h-4" />}
                          required
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <Input
                            label="Expiry"
                            placeholder="MM/YY"
                            type="text"
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(e.target.value)}
                            required
                          />
                          <Input
                            label="CVV"
                            placeholder="123"
                            type="password"
                            value={cardCvv}
                            onChange={(e) => setCardCvv(e.target.value)}
                            required
                          />
                        </div>
                      </div>
                    )}
                    
                    <p className="text-[11px] text-zinc-400 font-medium leading-relaxed">
                      You will be charged 10,000 UGX monthly. Subscription can be cancelled anytime. Stor secures transaction channels using institutional SSL encryptions.
                    </p>
                  </div>
                )}

                {/* SELLER STEP 3: Boutique Details */}
                {selectedRole === 'seller' && registerStep === 3 && (
                  <div className="space-y-3.5">
                    <Input
                      label="Boutique Name"
                      placeholder="Atelier Noir Boutique"
                      type="text"
                      value={boutiqueName}
                      onChange={(e) => setBoutiqueName(e.target.value)}
                      icon={<Store className="w-4 h-4" />}
                      required
                    />
                    <Input
                      label="Boutique Handle/Username"
                      placeholder="atelier_noir"
                      type="text"
                      value={boutiqueUsername}
                      onChange={(e) => setBoutiqueUsername(e.target.value)}
                      icon={<Sparkles className="w-4 h-4" />}
                      required
                    />
                    <Input
                      label="Boutique Bio / Brand Philosophy"
                      placeholder="Curator of fine Parisian silks, organic cotton garments, and sustainable, artisanal fashion."
                      type="text"
                      value={boutiqueBio}
                      onChange={(e) => setBoutiqueBio(e.target.value)}
                      required
                    />
                    
                    <div>
                      <label className="block text-3xs font-extrabold uppercase tracking-wider text-zinc-400 mb-1.5">Primary Fashion Category</label>
                      <select
                        value={boutiqueCategory}
                        onChange={(e) => setBoutiqueCategory(e.target.value)}
                        className="w-full px-4 py-3 rounded-2xl border border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950 text-xs font-semibold text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-1 focus:ring-zinc-900"
                      >
                        <option value="cat_1">Designer Luxury & Evening Wear</option>
                        <option value="cat_2">Artisanal Accessories & Jewelry</option>
                        <option value="cat_3">Avant-Garde Streetwear</option>
                        <option value="cat_4">Premium Footwear</option>
                      </select>
                    </div>

                    <Input
                      label="Business Hours"
                      placeholder="Mon - Sat: 9:00 AM - 6:00 PM, Sun: Closed"
                      type="text"
                      value={boutiqueHours}
                      onChange={(e) => setBoutiqueHours(e.target.value)}
                      icon={<Clock className="w-4 h-4" />}
                      required
                    />
                  </div>
                )}

                {/* SELLER STEP 4: Boutique Location & GPS anchor */}
                {selectedRole === 'seller' && registerStep === 4 && (
                  <div className="space-y-3.5">
                    <Input
                      label="Physical Showroom Address"
                      placeholder="Plot 15, Kampala Road, Ground Floor"
                      type="text"
                      value={physAddress}
                      onChange={(e) => setPhysAddress(e.target.value)}
                      icon={<MapPin className="w-4 h-4" />}
                      required
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <Input
                        label="City"
                        placeholder="Kampala"
                        type="text"
                        value={physCity}
                        onChange={(e) => setPhysCity(e.target.value)}
                        required
                      />
                      <Input
                        label="District / Division"
                        placeholder="Central Division"
                        type="text"
                        value={physDistrict}
                        onChange={(e) => setPhysDistrict(e.target.value)}
                        required
                      />
                    </div>

                    <div className="border border-zinc-100 dark:border-zinc-800/80 rounded-2xl p-4 bg-zinc-50/50 dark:bg-zinc-900/30">
                      <span className="text-3xs font-bold uppercase tracking-wider text-zinc-400 block mb-1">GPS Location Coordinates</span>
                      <div className="flex justify-between items-center gap-4">
                        <span className="text-xs font-mono text-zinc-500">
                          Lat: {gpsLat.toFixed(4)}, Lng: {gpsLng.toFixed(4)}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            // Generate random Kampala coordinate around core
                            setGpsLat(0.3 + Math.random() * 0.1);
                            setGpsLng(32.55 + Math.random() * 0.08);
                            showNotification('GPS Coordinates updated from virtual showroom locator!', 'success');
                          }}
                          className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-100 text-white dark:text-zinc-900 text-3xs font-bold rounded-lg uppercase tracking-wider transition-all cursor-pointer"
                        >
                          Locate Pin
                        </button>
                      </div>
                      <p className="text-[10px] text-zinc-400 mt-2 font-medium">
                        Stor anchors your showroom precisely onto our interactive customer discovery map to drive local walk-in boutique shoppers.
                      </p>
                    </div>
                  </div>
                )}

                {/* SELLER STEP 5: Verification Uploads */}
                {selectedRole === 'seller' && registerStep === 5 && (
                  <div className="space-y-4">
                    <div className="border border-dashed border-zinc-200 dark:border-zinc-800 p-3.5 rounded-2xl flex items-center justify-between bg-zinc-50/50 dark:bg-zinc-900/10">
                      <div className="flex gap-3 items-center">
                        <div className="w-10 h-10 bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-100 dark:border-zinc-700/50 rounded-xl flex items-center justify-center text-zinc-500 dark:text-zinc-300">
                          <Upload className="w-5 h-5" />
                        </div>
                        <div>
                          <span className="text-xs font-bold text-zinc-800 dark:text-zinc-100 block">National ID / Passport</span>
                          <span className="text-[10px] text-zinc-400 block">Identity verification file</span>
                        </div>
                      </div>
                      <span className="text-[11px] font-black uppercase text-green-500 tracking-wider">Loaded.jpg</span>
                    </div>

                    <div className="border border-dashed border-zinc-200 dark:border-zinc-800 p-3.5 rounded-2xl flex items-center justify-between bg-zinc-50/50 dark:bg-zinc-900/10">
                      <div className="flex gap-3 items-center">
                        <div className="w-10 h-10 bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-100 dark:border-zinc-700/50 rounded-xl flex items-center justify-center text-zinc-500 dark:text-zinc-300">
                          <Store className="w-5 h-5" />
                        </div>
                        <div>
                          <span className="text-xs font-bold text-zinc-800 dark:text-zinc-100 block">Storefront Showroom Photo</span>
                          <span className="text-[10px] text-zinc-400 block">Establishment facade and stock</span>
                        </div>
                      </div>
                      <span className="text-[11px] font-black uppercase text-green-500 tracking-wider">Attached.png</span>
                    </div>

                    <div className="border border-dashed border-zinc-200 dark:border-zinc-800 p-3.5 rounded-2xl flex items-center justify-between bg-zinc-50/50 dark:bg-zinc-900/10">
                      <div className="flex gap-3 items-center">
                        <div className="w-10 h-10 bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-100 dark:border-zinc-700/50 rounded-xl flex items-center justify-center text-zinc-500 dark:text-zinc-300">
                          <Compass className="w-5 h-5" />
                        </div>
                        <div>
                          <span className="text-xs font-bold text-zinc-800 dark:text-zinc-100 block">Surroundings / Street Photo</span>
                          <span className="text-[10px] text-zinc-400 block">Street presence and block context</span>
                        </div>
                      </div>
                      <span className="text-[11px] font-black uppercase text-green-500 tracking-wider">Attached.png</span>
                    </div>

                    <div className="p-3.5 bg-zinc-900/5 border border-zinc-100 dark:border-zinc-800 rounded-2xl">
                      <p className="text-[11px] text-zinc-400 dark:text-zinc-300 font-medium leading-relaxed">
                        To maintain boutique authenticity, Stor verifies identity cards and storefront physical existence before final approval. Verification review takes up to 24 hours.
                      </p>
                    </div>
                  </div>
                )}

                <div className="pt-2 flex gap-2">
                  {selectedRole === 'seller' && registerStep > 1 && (
                    <Button 
                      variant="outline" 
                      onClick={() => setRegisterStep(prev => prev - 1)}
                      className="cursor-pointer"
                    >
                      Back
                    </Button>
                  )}
                  <Button fullWidth type="submit" disabled={loading}>
                    {loading ? (
                      <LoadingIndicator size="sm" />
                    ) : selectedRole === 'customer' ? (
                      'Create Account'
                    ) : registerStep < 5 ? (
                      <span className="flex items-center gap-1.5 justify-center">
                        Continue Onboarding <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    ) : (
                      'Authorize & Verify Store'
                    )}
                  </Button>
                </div>
              </form>

              {registerStep === 1 && (
                <p className="text-xs text-center text-zinc-500 dark:text-zinc-400 font-medium">
                  Already registered?{' '}
                  <button
                    type="button"
                    onClick={() => setAuthState('login')}
                    className="font-bold text-zinc-900 dark:text-white underline cursor-pointer"
                  >
                    Log In
                  </button>
                </p>
              )}
            </motion.div>
          )}

          {/* 6. OTP PHONE VERIFICATION SCREEN */}
          {authState === 'otp' && (
            <motion.form
              key="otp"
              onSubmit={handleVerifyOtp}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6 text-center"
            >
              <div>
                <div className="w-12 h-12 rounded-full bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-100 dark:border-zinc-800 flex items-center justify-center mx-auto mb-4 text-zinc-900 dark:text-white">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-zinc-950 dark:text-white tracking-tight">Security Check</h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 font-medium max-w-xs mx-auto">
                  A verification code was sent to <span className="font-bold text-zinc-700 dark:text-zinc-300">{phone || 'your phone'}</span>. Enter code below.
                </p>
              </div>

              <div className="py-2">
                <OtpInput length={4} onChange={(code) => { setOtpCode(code); setOtpError(false); }} error={otpError} />
              </div>

              <div className="space-y-3">
                <Button fullWidth type="submit" disabled={loading}>
                  {loading ? <LoadingIndicator size="sm" /> : 'Confirm Verification'}
                </Button>

                <div className="flex justify-between text-xs px-2 pt-1 font-medium text-zinc-500 dark:text-zinc-400">
                  <span>Didn't get code?</span>
                  <button
                    type="button"
                    onClick={triggerResendOtp}
                    disabled={otpCountdown > 0}
                    className={`font-bold transition-all cursor-pointer ${
                      otpCountdown > 0 ? 'text-zinc-400' : 'text-zinc-900 dark:text-white underline'
                    }`}
                  >
                    {otpCountdown > 0 ? `Resend in ${otpCountdown}s` : 'Resend Code'}
                  </button>
                </div>
              </div>
            </motion.form>
          )}

          {/* 7. FORGOT PASSWORD */}
          {authState === 'forgot' && (
            <motion.form
              key="forgot"
              onSubmit={handleForgotPassword}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-5 text-left"
            >
              <div>
                <h3 className="text-lg font-bold text-zinc-950 dark:text-white tracking-tight">Reset Password</h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
                  No worries. Enter your registered mobile number to receive password authorized recovery.
                </p>
              </div>

              <Input
                label="Phone Number"
                placeholder="+1 (555) 019-2834"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                icon={<Smartphone className="w-4 h-4" />}
                required
              />

              <div className="pt-2">
                <Button fullWidth type="submit" disabled={loading}>
                  {loading ? <LoadingIndicator size="sm" /> : 'Receive Reset Link'}
                </Button>
              </div>
            </motion.form>
          )}

          {/* 8. RESET PASSWORD */}
          {authState === 'reset' && (
            <motion.form
              key="reset"
              onSubmit={handleResetPassword}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-5 text-left"
            >
              <div>
                <h3 className="text-lg font-bold text-zinc-950 dark:text-white tracking-tight">Create New Password</h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
                  Ensure your new password uses mixed character types for durability.
                </p>
              </div>

              <div className="space-y-3.5">
                <Input
                  label="New Password"
                  placeholder="••••••••"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  icon={<Lock className="w-4 h-4" />}
                  required
                />
                <Input
                  label="Confirm Password"
                  placeholder="••••••••"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  icon={<Lock className="w-4 h-4" />}
                  required
                />
              </div>

              <div className="pt-2">
                <Button fullWidth type="submit" disabled={loading}>
                  {loading ? <LoadingIndicator size="sm" /> : 'Confirm Reset'}
                </Button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </Card>
    </div>
  );
};

// --- ONBOARDING SLIDES SCREEN ---
const OnboardingScreen: React.FC<{
  slides: Array<{ image: string; title: string; desc: string }>;
  onComplete: () => void;
}> = ({ slides, onComplete }) => {
  const [currentSlide, setCurrentSlide] = useState(0);

  const handleNext = () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide((prev) => prev + 1);
    } else {
      onComplete();
    }
  };

  const handlePrev = () => {
    if (currentSlide > 0) {
      setCurrentSlide((prev) => prev - 1);
    }
  };

  return (
    <div className="fixed inset-0 bg-zinc-950 z-50 flex flex-col md:flex-row font-sans text-left">
      {/* Visual Image Section */}
      <div className="h-[45vh] md:h-full md:w-1/2 relative overflow-hidden shrink-0">
        <AnimatePresence mode="wait">
          <motion.img
            key={currentSlide}
            src={slides[currentSlide].image}
            alt={slides[currentSlide].title}
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.8 }}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </AnimatePresence>
        <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-zinc-950 via-zinc-950/20 to-transparent" />
        
        {/* Brand Header */}
        <div className="absolute top-6 left-6 flex items-center gap-1">
          <span className="font-serif text-3xl font-bold tracking-tight text-white">Stor</span>
          <div className="w-1.5 h-1.5 rounded-full bg-white" />
        </div>
      </div>

      {/* Content & Action Section */}
      <div className="flex-1 bg-zinc-950 flex flex-col justify-between p-8 md:p-16 text-white select-none">
        <div className="md:my-auto max-w-sm space-y-6">
          {/* Progress Indicators */}
          <div className="flex gap-2">
            {slides.map((_, i) => (
              <div
                key={i}
                className={`h-1 rounded-full transition-all duration-300 ${
                  i === currentSlide ? 'w-8 bg-white' : 'w-2 bg-zinc-700'
                }`}
              />
            ))}
          </div>

          {/* Slogans */}
          <div className="space-y-3">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentSlide}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.4 }}
              >
                <h2 className="font-serif text-3xl md:text-4xl font-semibold tracking-tight leading-tight">
                  {slides[currentSlide].title}
                </h2>
                <p className="text-zinc-400 text-xs md:text-sm font-medium mt-3 leading-relaxed">
                  {slides[currentSlide].desc}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Action controls */}
        <div className="flex items-center justify-between pt-8 border-t border-zinc-900/60 mt-auto md:mt-0">
          <button
            onClick={handlePrev}
            className={`flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-500 hover:text-white transition-all cursor-pointer ${
              currentSlide === 0 ? 'invisible pointer-events-none' : ''
            }`}
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back
          </button>

          <Button onClick={handleNext} className="gap-2 shrink-0">
            <span>{currentSlide === slides.length - 1 ? "Let's Begin" : 'Next'}</span>
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};
