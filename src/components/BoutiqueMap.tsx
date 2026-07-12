/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { APIProvider, Map, AdvancedMarker, Pin } from '@vis.gl/react-google-maps';
import { MapPin, Navigation, Locate, Search, Star, ArrowRight, Compass, ShieldAlert, Check, X, Layers, AlertCircle } from 'lucide-react';
import { Button, Card, Badge, LoadingIndicator } from './UI';
import { Boutique } from '../types/models';

const API_KEY =
  process.env.GOOGLE_MAPS_PLATFORM_KEY ||
  (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY ||
  (globalThis as any).GOOGLE_MAPS_PLATFORM_KEY ||
  '';

const hasValidKey = Boolean(API_KEY) && API_KEY !== 'YOUR_API_KEY' && API_KEY.length > 10;

// Haversine formula to compute distance in km
export function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return parseFloat((R * c).toFixed(1));
}

// Pre-defined default coordinates
export const PARIS_COORDS = { lat: 48.8675, lng: 2.3294 };
export const NEWYORK_COORDS = { lat: 40.7230, lng: -74.0030 };
export const MADRID_COORDS = { lat: 40.4285, lng: -3.6876 };

interface BoutiqueMapProps {
  mode: 'discovery' | 'single_boutique' | 'seller_edit';
  boutiques?: Boutique[];
  selectedBoutique?: Boutique | null;
  onSelectBoutique?: (boutique: Boutique) => void;
  // Seller/Admin edit props
  initialCoords?: { lat: number; lng: number };
  initialAddress?: string;
  onConfirmLocation?: (coords: { lat: number; lng: number }, address: string, details: { city: string; district: string; country: string; postalCode: string }) => void;
  onBack?: () => void;
  onViewNearbyAll?: () => void;
}

export default function BoutiqueMap({
  mode,
  boutiques = [],
  selectedBoutique: initialSelectedBoutique = null,
  onSelectBoutique,
  initialCoords,
  initialAddress = '',
  onConfirmLocation,
  onBack,
  onViewNearbyAll,
}: BoutiqueMapProps) {
  // User Geolocation Coordinates
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [gpsLoading, setGpsLoading] = useState(false);

  // Active Map state
  const [mapCenter, setMapCenter] = useState<{ lat: number; lng: number }>(PARIS_COORDS);
  const [mapZoom, setMapZoom] = useState<number>(mode === 'seller_edit' ? 14 : 12);
  const [selectedBoutique, setSelectedBoutique] = useState<Boutique | null>(initialSelectedBoutique);
  
  // Seller / Admin editor states
  const [editCoords, setEditCoords] = useState<{ lat: number; lng: number }>(initialCoords || PARIS_COORDS);
  const [searchQuery, setSearchQuery] = useState('');
  const [editAddress, setEditAddress] = useState(initialAddress);
  const [editCity, setEditCity] = useState('');
  const [editDistrict, setEditDistrict] = useState('');
  const [editCountry, setEditCountry] = useState('');
  const [editPostalCode, setEditPostalCode] = useState('');
  const [isConfirming, setIsConfirming] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);

  // Load User Location (if permission allowed)
  const requestUserLocation = () => {
    if (!navigator.geolocation) {
      setGpsError('Geolocation is not supported by your browser.');
      return;
    }
    setGpsLoading(true);
    setGpsError(null);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        setUserCoords(coords);
        setGpsLoading(false);
        // Automatically focus map on user location if in discovery mode
        if (mode === 'discovery' || mode === 'seller_edit') {
          setMapCenter(coords);
        }
      },
      (error) => {
        setGpsLoading(false);
        if (error.code === error.PERMISSION_DENIED) {
          setGpsError('Location permission was denied. You can still browse boutiques manually.');
        } else {
          setGpsError('Unable to retrieve your location.');
        }
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  useEffect(() => {
    // Attempt to silently request location
    navigator.permissions?.query({ name: 'geolocation' }).then((status) => {
      if (status.state === 'granted') {
        requestUserLocation();
      }
    });

    // Handle initial state sizing/centering
    if (mode === 'single_boutique' && initialSelectedBoutique?.gpsCoordinates) {
      setMapCenter(initialSelectedBoutique.gpsCoordinates);
      setMapZoom(15);
      setSelectedBoutique(initialSelectedBoutique);
    } else if (mode === 'seller_edit' && initialCoords) {
      setMapCenter(initialCoords);
      setEditCoords(initialCoords);
      setMapZoom(14);
    } else if (boutiques.length > 0) {
      // Set center to first boutique coordinates
      const firstWithGps = boutiques.find(b => b.gpsCoordinates);
      if (firstWithGps?.gpsCoordinates) {
        setMapCenter(firstWithGps.gpsCoordinates);
      }
    }
  }, [mode, initialSelectedBoutique, initialCoords, boutiques]);

  // Handle opening external navigation
  const startJourney = (btq: Boutique) => {
    if (!btq.address) return;
    const url = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(btq.address)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  // Perform a mock location search
  const handleSearchLocation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setSearchLoading(true);
    // Simulate lookup of common cities or addresses
    setTimeout(() => {
      const queryLower = searchQuery.toLowerCase();
      let coords = PARIS_COORDS;
      let address = searchQuery;
      let city = 'Paris';
      let district = '1er Arrondissement';
      let country = 'France';
      let postalCode = '75001';

      if (queryLower.includes('new york') || queryLower.includes('ny') || queryLower.includes('broadway')) {
        coords = NEWYORK_COORDS;
        city = 'New York';
        district = 'SoHo';
        country = 'USA';
        postalCode = '10013';
      } else if (queryLower.includes('madrid') || queryLower.includes('spain') || queryLower.includes('serrano')) {
        coords = MADRID_COORDS;
        city = 'Madrid';
        district = 'Salamanca';
        country = 'Spain';
        postalCode = '28001';
      } else {
        // Paris fallback or random variations around Paris
        coords = {
          lat: PARIS_COORDS.lat + (Math.random() - 0.5) * 0.05,
          lng: PARIS_COORDS.lng + (Math.random() - 0.5) * 0.05,
        };
        city = 'Paris';
        district = 'Marais District';
        country = 'France';
        postalCode = '75004';
      }

      setEditCoords(coords);
      setMapCenter(coords);
      setMapZoom(15);
      setEditAddress(address);
      setEditCity(city);
      setEditDistrict(district);
      setEditCountry(country);
      setEditPostalCode(postalCode);
      setSearchLoading(false);
    }, 800);
  };

  const handleUseCurrentGps = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        setEditCoords(coords);
        setMapCenter(coords);
        setMapZoom(15);
        
        // Reverse geocoding simulation
        setEditAddress(`${parseFloat(coords.lat.toFixed(5))}, ${parseFloat(coords.lng.toFixed(5))}`);
        setEditCity('Local City');
        setEditDistrict('Current Neighborhood');
        setEditCountry('Local Country');
        setEditPostalCode('99999');
        setGpsLoading(false);
      },
      () => {
        setGpsLoading(false);
        alert('Could not retrieve current GPS coordinates. Please ensure location services are enabled.');
      }
    );
  };

  // Drag map marker handler (simulation / real)
  const handleMarkerDragEnd = (e: google.maps.MapMouseEvent) => {
    if (e.latLng) {
      const coords = {
        lat: e.latLng.lat(),
        lng: e.latLng.lng(),
      };
      setEditCoords(coords);
      // Update address to reflect coordinates for transparency
      setEditAddress(`Seam Alignment, Lat: ${coords.lat.toFixed(5)}, Lng: ${coords.lng.toFixed(5)}`);
    }
  };

  // Render Live Google Map using react-google-maps SDK
  const renderLiveGoogleMap = () => {
    return (
      <APIProvider apiKey={API_KEY} version="weekly">
        <Map
          center={mapCenter}
          zoom={mapZoom}
          mapId="DEMO_MAP_ID"
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          style={{ width: '100%', height: '100%' }}
          onCenterChanged={(ev) => setMapCenter(ev.detail.center)}
          onZoomChanged={(ev) => setMapZoom(ev.detail.zoom)}
        >
          {/* User Location Pulse Marker */}
          {userCoords && (
            <AdvancedMarker position={userCoords} title="Your Location">
              <div className="relative flex items-center justify-center">
                <div className="absolute w-6 h-6 rounded-full bg-blue-500/20 animate-ping" />
                <div className="w-3.5 h-3.5 rounded-full bg-blue-600 border-2 border-white shadow-md" />
              </div>
            </AdvancedMarker>
          )}

          {/* MODE: Single Boutique Profile Map */}
          {mode === 'single_boutique' && selectedBoutique?.gpsCoordinates && (
            <AdvancedMarker position={selectedBoutique.gpsCoordinates} title={selectedBoutique.name}>
              <div className="p-1 rounded-full bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 border-2 border-white dark:border-zinc-900 shadow-md">
                <MapPin className="w-5 h-5 fill-current" />
              </div>
            </AdvancedMarker>
          )}

          {/* MODE: Discovery Nearby Map */}
          {mode === 'discovery' && boutiques.map((btq) => {
            if (!btq.gpsCoordinates) return null;
            const isSelected = selectedBoutique?.id === btq.id;
            return (
              <AdvancedMarker
                key={btq.id}
                position={btq.gpsCoordinates}
                title={btq.name}
                onClick={() => {
                  setSelectedBoutique(btq);
                  if (onSelectBoutique) onSelectBoutique(btq);
                }}
              >
                <div className={`p-2 rounded-full cursor-pointer transition-all duration-300 transform hover:scale-110 shadow-lg ${
                  isSelected 
                    ? 'bg-amber-500 text-white scale-115 ring-4 ring-amber-500/30' 
                    : 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900'
                }`}>
                  <MapPin className="w-5 h-5 fill-current" />
                </div>
              </AdvancedMarker>
            );
          })}

          {/* MODE: Seller/Admin Location Edit Map */}
          {mode === 'seller_edit' && (
            <AdvancedMarker
              position={editCoords}
              gmpDraggable={true}
              title="Drag to position boutique"
              onDragEnd={(e) => {
                if (e.latLng) {
                  const c = { lat: e.latLng.lat(), lng: e.latLng.lng() };
                  setEditCoords(c);
                }
              }}
            >
              <div className="p-2.5 rounded-full bg-rose-500 text-white border-2 border-white shadow-xl animate-bounce">
                <MapPin className="w-6 h-6 fill-current animate-pulse" />
              </div>
            </AdvancedMarker>
          )}
        </Map>
      </APIProvider>
    );
  };

  // Render vector mock map simulation
  const renderMockSimulationMap = () => {
    // Generate styling elements based on coordinates to move the mock background
    // This allows dragging/centering simulation to visually react to selections!
    const offsetX = ((mapCenter.lng - PARIS_COORDS.lng) * 400) % 200;
    const offsetY = ((mapCenter.lat - PARIS_COORDS.lat) * -400) % 200;

    return (
      <div className="w-full h-full bg-zinc-100 dark:bg-zinc-950 relative overflow-hidden flex items-center justify-center select-none">
        {/* Stylized Grid and City Roads (SVG Overlay) */}
        <div 
          className="absolute inset-0 transition-transform duration-700 ease-out"
          style={{
            backgroundImage: `radial-gradient(circle, rgba(0,0,0,0.03) 1.5px, transparent 1.5px)`,
            backgroundSize: '24px 24px',
            transform: `translate(${offsetX}px, ${offsetY}px)`,
          }}
        >
          {/* Simulated Roads/Sectors */}
          <svg className="w-full h-full opacity-35 dark:opacity-20 text-zinc-400 dark:text-zinc-700">
            {/* Horizontal highways */}
            <line x1="0%" y1="30%" x2="100%" y2="30%" stroke="currentColor" strokeWidth="12" />
            <line x1="0%" y1="70%" x2="100%" y2="70%" stroke="currentColor" strokeWidth="8" />
            <line x1="0%" y1="50%" x2="100%" y2="52%" stroke="currentColor" strokeWidth="4" strokeDasharray="6 6" />

            {/* Vertical boulevards */}
            <line x1="25%" y1="0%" x2="25%" y2="100%" stroke="currentColor" strokeWidth="10" />
            <line x1="65%" y1="0%" x2="65%" y2="100%" stroke="currentColor" strokeWidth="12" />
            <line x1="85%" y1="0%" x2="85%" y2="100%" stroke="currentColor" strokeWidth="6" />

            {/* Seine River / Park area */}
            <path d="M -100,200 C 300,100 500,400 1200,300" fill="none" stroke="#2563eb" strokeWidth="32" className="opacity-15" />
            <rect x="40%" y="15%" width="120" height="180" rx="16" fill="#15803d" className="opacity-15" />
          </svg>
        </div>

        {/* Live status HUD */}
        <div className="absolute top-3 left-3 z-10 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md px-2.5 py-1 rounded-full border border-zinc-150 dark:border-zinc-850 shadow-sm flex items-center gap-1.5 text-[9px] font-bold text-zinc-500 uppercase tracking-wider">
          <Layers className="w-3 h-3 text-emerald-500" />
          <span>Interactive Vector Map (No API Key Required)</span>
        </div>

        {/* User Location Pulse Indicator (centered for mock demo) */}
        {userCoords && (
          <div 
            className="absolute transition-all duration-700 ease-out"
            style={{
              transform: `translate(
                ${((userCoords.lng - mapCenter.lng) * 1200) + offsetX}px,
                ${((userCoords.lat - mapCenter.lat) * -1200) + offsetY}px
              )`
            }}
          >
            <div className="relative flex items-center justify-center">
              <div className="absolute w-8 h-8 rounded-full bg-blue-500/20 animate-ping" />
              <div className="w-4 h-4 rounded-full bg-blue-600 border-2 border-white shadow-md flex items-center justify-center text-white font-mono text-[8px] font-bold">
                U
              </div>
            </div>
          </div>
        )}

        {/* MODE: Single Boutique Pin on Map */}
        {mode === 'single_boutique' && selectedBoutique?.gpsCoordinates && (
          <div className="relative flex flex-col items-center animate-fadeIn">
            <div className="p-3 rounded-full bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 border-2 border-white dark:border-zinc-900 shadow-xl scale-110">
              <MapPin className="w-6 h-6 fill-current animate-bounce" />
            </div>
            <div className="absolute top-14 bg-zinc-950 text-white text-[9px] font-bold py-1 px-2.5 rounded-full shadow-md whitespace-nowrap">
              {selectedBoutique.name}
            </div>
          </div>
        )}

        {/* MODE: Discovery Boutique Pins */}
        {mode === 'discovery' && boutiques.map((btq) => {
          if (!btq.gpsCoordinates) return null;
          const isSelected = selectedBoutique?.id === btq.id;
          
          // Calculate relative coordinate placement in pixels on our canvas
          const topPercent = 50 + (PARIS_COORDS.lat - btq.gpsCoordinates.lat) * 2000;
          const leftPercent = 50 + (btq.gpsCoordinates.lng - PARIS_COORDS.lng) * 2500;

          return (
            <button
              key={btq.id}
              onClick={() => {
                setSelectedBoutique(btq);
                if (onSelectBoutique) onSelectBoutique(btq);
              }}
              style={{
                position: 'absolute',
                top: `${Math.max(10, Math.min(90, topPercent))}%`,
                left: `${Math.max(10, Math.min(90, leftPercent))}%`,
              }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-300 flex flex-col items-center cursor-pointer z-10 ${
                isSelected ? 'scale-115 z-20' : 'hover:scale-105'
              }`}
            >
              <div className={`p-2 rounded-full shadow-lg border-2 border-white transition-colors duration-300 ${
                isSelected ? 'bg-amber-500 text-white ring-4 ring-amber-500/20' : 'bg-zinc-900 dark:bg-zinc-800 text-white'
              }`}>
                <MapPin className="w-5 h-5 fill-current" />
              </div>
              <span className={`text-[9px] font-extrabold mt-1 px-2 py-0.5 rounded-md shadow-xs bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white transition-all ${
                isSelected ? 'ring-1 ring-amber-500 font-black' : 'opacity-70'
              }`}>
                {btq.name}
              </span>
            </button>
          );
        })}

        {/* MODE: Seller / Admin Location Edit Drag Simulation */}
        {mode === 'seller_edit' && (
          <div className="flex flex-col items-center z-10 animate-fadeIn relative">
            <div 
              className="p-3 rounded-full bg-rose-500 text-white border-2 border-white shadow-xl cursor-move animate-bounce scale-110 flex items-center justify-center"
              style={{ cursor: 'grab' }}
            >
              <MapPin className="w-7 h-7 fill-current" />
            </div>
            <p className="absolute -top-8 bg-black/80 backdrop-blur-xs text-white text-[8px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider whitespace-nowrap">
              📍 Drag Marker Position
            </p>
            <div className="absolute top-16 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-2 rounded-2xl shadow-md text-center max-w-[150px]">
              <p className="text-[9px] font-bold text-zinc-500 leading-normal">
                Lat: {editCoords.lat.toFixed(5)}<br/>
                Lng: {editCoords.lng.toFixed(5)}
              </p>
              <p className="text-[8px] font-semibold text-zinc-400 mt-1">
                Pin simulates boutique coordinate lock.
              </p>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="relative w-full h-full rounded-[32px] overflow-hidden bg-zinc-100 dark:bg-zinc-950 flex flex-col justify-end border border-zinc-150 dark:border-zinc-850 shadow-inner">
      
      {/* Top Search Overlay for Edit/Search Mode */}
      {mode === 'seller_edit' && (
        <form 
          onSubmit={handleSearchLocation}
          className="absolute top-4 left-4 right-4 z-20 flex gap-2"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search city, district, or address (e.g. Paris Marais)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-full bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md text-xs font-medium border border-zinc-100 dark:border-zinc-800 outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 transition-all text-zinc-900 dark:text-white"
            />
            {searchLoading && (
              <div className="absolute right-3.5 top-1/2 -translate-y-1/2">
                <LoadingIndicator size="sm" />
              </div>
            )}
          </div>
          <Button type="submit" size="xs" className="rounded-full shadow-md shrink-0 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900">
            Search
          </Button>
        </form>
      )}

      {/* Floating GPS Permission & Control Buttons */}
      <div className="absolute top-16 right-4 z-20 flex flex-col gap-2">
        <button
          onClick={requestUserLocation}
          disabled={gpsLoading}
          className="p-3.5 rounded-full bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md text-zinc-800 dark:text-white border border-zinc-150 dark:border-zinc-850 shadow-md hover:scale-105 active:scale-95 transition-all cursor-pointer"
          title="Detect Current Location"
        >
          {gpsLoading ? (
            <LoadingIndicator size="sm" />
          ) : (
            <Locate className="w-4 h-4" />
          )}
        </button>

        {mode === 'seller_edit' && (
          <button
            onClick={handleUseCurrentGps}
            className="p-3.5 rounded-full bg-rose-50/95 dark:bg-rose-950/95 backdrop-blur-md text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-900 shadow-md hover:scale-105 active:scale-95 transition-all cursor-pointer flex items-center justify-center"
            title="Use Current Coordinates"
          >
            <Compass className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Warning Alert if Permission Denied */}
      {gpsError && (
        <div className="absolute top-16 left-4 right-16 z-20 bg-amber-500/90 text-white backdrop-blur-md p-3 rounded-2xl flex items-start gap-2.5 text-3xs font-semibold shadow-md animate-fadeIn select-none">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
          <div className="leading-normal">
            <p className="font-extrabold uppercase tracking-wider mb-0.5">Location Access Disabled</p>
            <p>{gpsError}</p>
          </div>
          <button onClick={() => setGpsError(null)} className="ml-auto p-1 text-white hover:text-zinc-200 cursor-pointer">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Map Rendering Container */}
      <div className="absolute inset-0 w-full h-full z-0">
        {hasValidKey ? renderLiveGoogleMap() : renderMockSimulationMap()}
      </div>

      {/* --- RENDER INTERACTIVE INTERFACE CARD BY MODE --- */}

      {/* MODE: SINGLE BOUTIQUE HUD */}
      {mode === 'single_boutique' && selectedBoutique && (
        <Card className="m-4 p-4 z-10 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md border border-zinc-150 dark:border-zinc-850 shadow-2xl rounded-[28px] text-left animate-slideUp">
          <div className="flex items-start justify-between gap-3 min-w-0">
            <div className="flex items-center gap-3 min-w-0">
              <img src={selectedBoutique.logo} alt={selectedBoutique.name} className="w-10 h-10 rounded-full object-cover ring-2 ring-white shadow-sm shrink-0" referrerPolicy="no-referrer" />
              <div className="leading-tight min-w-0">
                <div className="flex items-center gap-1">
                  <h4 className="text-xs font-black text-zinc-900 dark:text-white truncate">{selectedBoutique.name}</h4>
                  {selectedBoutique.isVerified && <Badge variant="success">✓</Badge>}
                </div>
                <p className="text-[10px] text-zinc-500 font-semibold line-clamp-1 mt-0.5">{selectedBoutique.address}</p>
              </div>
            </div>
            <div className="flex items-center gap-0.5 text-amber-500 text-3xs font-black bg-amber-500/10 px-2 py-0.5 rounded-full shrink-0">
              ★ {selectedBoutique.rating}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 mt-4">
            <Button 
              size="xs" 
              variant="outline" 
              onClick={onViewNearbyAll}
              className="font-bold text-[10px] tracking-wider uppercase rounded-full"
            >
              View Nearby Boutiques
            </Button>
            <Button 
              size="xs" 
              onClick={() => startJourney(selectedBoutique)}
              className="font-bold text-[10px] tracking-wider uppercase rounded-full bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100 flex items-center justify-center gap-1"
            >
              <Navigation className="w-3 h-3 fill-current" /> Open GPS Navigation
            </Button>
          </div>
        </Card>
      )}

      {/* MODE: DISCOVERY PREVIEW DRAWER (SLIDE UP) */}
      {mode === 'discovery' && selectedBoutique && (
        <div className="z-10 w-full px-4 pb-4 animate-slideUp">
          <Card className="p-4 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md border border-zinc-150 dark:border-zinc-850 shadow-2xl rounded-[32px] text-left">
            <div className="flex justify-between items-start mb-3">
              <span className="text-[8px] font-black uppercase tracking-widest text-amber-500 font-mono">
                📍 Distance: {userCoords 
                  ? `${calculateDistance(userCoords.lat, userCoords.lng, selectedBoutique.gpsCoordinates?.lat || PARIS_COORDS.lat, selectedBoutique.gpsCoordinates?.lng || PARIS_COORDS.lng)} km` 
                  : 'Enable GPS for distance'}
              </span>
              <button 
                onClick={() => setSelectedBoutique(null)} 
                className="p-1 rounded-full text-zinc-400 hover:text-zinc-700 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-start gap-4 min-w-0">
              <img src={selectedBoutique.logo} alt={selectedBoutique.name} className="w-11 h-11 rounded-full object-cover ring-2 ring-white dark:ring-zinc-800 shadow-sm shrink-0 animate-pulse" referrerPolicy="no-referrer" />
              <div className="leading-tight min-w-0 flex-1 space-y-1">
                <div className="flex items-center gap-1.5 justify-start">
                  <h4 className="text-sm font-extrabold text-zinc-900 dark:text-white truncate">{selectedBoutique.name}</h4>
                  {selectedBoutique.isVerified && <Badge variant="success">✓</Badge>}
                </div>
                <p className="text-[10px] text-zinc-400 font-semibold line-clamp-1">{selectedBoutique.address}</p>
                <p className="text-3xs text-zinc-500 leading-normal line-clamp-2 italic pt-0.5">"{selectedBoutique.description}"</p>
              </div>

              <div className="flex flex-col items-end gap-1 shrink-0">
                <div className="flex items-center gap-0.5 text-amber-500 text-xs font-black bg-amber-500/10 px-2 py-0.5 rounded-full">
                  ★ {selectedBoutique.rating}
                </div>
                <span className="text-[8px] font-mono font-bold text-zinc-400">{(selectedBoutique.followersCount / 1000).toFixed(1)}k followers</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mt-4">
              {onSelectBoutique && (
                <Button 
                  size="xs" 
                  variant="outline" 
                  onClick={() => onSelectBoutique(selectedBoutique)}
                  className="font-bold text-[10px] tracking-wider uppercase rounded-full"
                >
                  View Brand Dossier
                </Button>
              )}
              <Button 
                size="xs" 
                onClick={() => startJourney(selectedBoutique)}
                className="font-bold text-[10px] tracking-wider uppercase rounded-full bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100 flex items-center justify-center gap-1"
              >
                <Navigation className="w-3 h-3 fill-current animate-bounce" /> Start Journey
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* MODE: SELLER EDIT HUD / ACTION PANEL */}
      {mode === 'seller_edit' && (
        <Card className="m-4 p-4 z-10 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md border border-zinc-150 dark:border-zinc-850 shadow-2xl rounded-[28px] text-left animate-slideUp space-y-4">
          <div className="space-y-1">
            <h4 className="text-xs font-black text-zinc-900 dark:text-white uppercase tracking-wider">Confirm Atelier Position</h4>
            <p className="text-[10px] font-semibold text-zinc-400">
              Review coordinates and type the physical mailing address before confirming boutique registration.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 text-2xs font-mono font-bold text-zinc-500 bg-zinc-50 dark:bg-zinc-950 p-2 rounded-xl border border-zinc-100 dark:border-zinc-850">
            <div>Lat: {parseFloat(editCoords.lat.toFixed(6))}</div>
            <div>Lng: {parseFloat(editCoords.lng.toFixed(6))}</div>
          </div>

          <div className="space-y-1">
            <label className="text-4xs font-extrabold uppercase tracking-widest text-zinc-400 pl-0.5">Physical Address Location</label>
            <input
              type="text"
              placeholder="e.g., 22 Place Vendôme, 75001 Paris, France"
              value={editAddress}
              onChange={(e) => setEditAddress(e.target.value)}
              className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-850 rounded-xl text-xs outline-none focus:border-zinc-900 transition-all text-zinc-900 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-2 text-3xs">
            <div className="space-y-0.5">
              <label className="text-[8px] font-bold text-zinc-400 uppercase">City</label>
              <input type="text" value={editCity} placeholder="e.g. Paris" onChange={(e) => setEditCity(e.target.value)} className="w-full p-1.5 border border-zinc-150 dark:border-zinc-850 rounded-lg bg-zinc-50 dark:bg-zinc-950" />
            </div>
            <div className="space-y-0.5">
              <label className="text-[8px] font-bold text-zinc-400 uppercase">District</label>
              <input type="text" value={editDistrict} placeholder="e.g. 1er Arr" onChange={(e) => setEditDistrict(e.target.value)} className="w-full p-1.5 border border-zinc-150 dark:border-zinc-850 rounded-lg bg-zinc-50 dark:bg-zinc-950" strokeWidth="1"/>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-3xs">
            <div className="space-y-0.5">
              <label className="text-[8px] font-bold text-zinc-400 uppercase">Country</label>
              <input type="text" value={editCountry} placeholder="e.g. France" onChange={(e) => setEditCountry(e.target.value)} className="w-full p-1.5 border border-zinc-150 dark:border-zinc-850 rounded-lg bg-zinc-50 dark:bg-zinc-950" />
            </div>
            <div className="space-y-0.5">
              <label className="text-[8px] font-bold text-zinc-400 uppercase">Postal Code</label>
              <input type="text" value={editPostalCode} placeholder="e.g. 75001" onChange={(e) => setEditPostalCode(e.target.value)} className="w-full p-1.5 border border-zinc-150 dark:border-zinc-850 rounded-lg bg-zinc-50 dark:bg-zinc-950" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 border-t border-zinc-100 dark:border-zinc-800 pt-3">
            <Button size="xs" variant="outline" onClick={onBack} className="font-bold text-[10px] uppercase rounded-full">
              Discard Changes
            </Button>
            <Button 
              size="xs" 
              onClick={() => {
                if (!editAddress.trim()) {
                  alert('Address is required');
                  return;
                }
                setIsConfirming(true);
              }}
              className="font-bold text-[10px] uppercase rounded-full bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100 flex items-center justify-center gap-1"
            >
              <Check className="w-3.5 h-3.5" /> Confirm Location
            </Button>
          </div>
        </Card>
      )}

      {/* MODAL: Save Confirmation Screen (Seller/Admin Edit Mode) */}
      {isConfirming && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-fadeIn select-none">
          <Card className="w-full max-w-sm p-6 bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-850 rounded-[32px] text-left space-y-5 shadow-2xl">
            <div className="w-10 h-10 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
              <AlertCircle className="w-5 h-5" />
            </div>

            <div className="space-y-1.5">
              <h4 className="font-serif text-lg font-bold text-zinc-900 dark:text-white">Verify Boutique Coordinates</h4>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                Confirm locking in the geographical coordinates for your physical boutique. This enables customers to discover you on local maps and calculate exact distances.
              </p>
            </div>

            <div className="space-y-3.5 bg-zinc-50 dark:bg-zinc-950 p-4 rounded-2xl border border-zinc-100 dark:border-zinc-850 text-xs leading-relaxed">
              <div className="space-y-0.5">
                <span className="text-[9px] font-extrabold uppercase text-zinc-400">Mapped Physical Location</span>
                <p className="font-bold text-zinc-800 dark:text-zinc-200">{editAddress}</p>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-zinc-150 dark:border-zinc-850 text-3xs font-mono">
                <div><span className="text-[9px] font-sans font-bold text-zinc-400 block">Latitude</span> {editCoords.lat.toFixed(5)}</div>
                <div><span className="text-[9px] font-sans font-bold text-zinc-400 block">Longitude</span> {editCoords.lng.toFixed(5)}</div>
              </div>
              <div className="grid grid-cols-2 gap-3 text-3xs pt-1">
                <div><span className="text-[9px] font-sans font-bold text-zinc-400 block">City</span> {editCity || 'Paris'}</div>
                <div><span className="text-[9px] font-sans font-bold text-zinc-400 block">Country</span> {editCountry || 'France'}</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <Button variant="outline" size="sm" onClick={() => setIsConfirming(false)} className="font-bold rounded-full">
                Back to Map
              </Button>
              <Button 
                size="sm" 
                onClick={() => {
                  if (onConfirmLocation) {
                    onConfirmLocation(
                      editCoords,
                      editAddress,
                      {
                        city: editCity || 'Paris',
                        district: editDistrict || 'Center',
                        country: editCountry || 'France',
                        postalCode: editPostalCode || '75001'
                      }
                    );
                  }
                  setIsConfirming(false);
                }}
                className="font-bold rounded-full bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100"
              >
                Save Location
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
