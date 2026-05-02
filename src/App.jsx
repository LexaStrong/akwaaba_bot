import React, { useState, useRef, useEffect } from 'react';
import { 
  Send, MapPin, Clock, DollarSign, Bell, ChevronDown, 
  Search, Home, Compass, User, MessageCircle, Star, 
  Heart, Menu, ArrowLeft, Coffee, Trees, Building, Map as MapIcon,
  Waves, Moon, Sun, MapPinned, Car, Users, Shield
} from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet-routing-machine';
import 'leaflet-routing-machine/dist/leaflet-routing-machine.css';
import { matchQuery, getFallbackMessage } from './matcher';
import attractionsData from '../kb/attractions.json';
import foodData from '../kb/food.json';
import hotelData from '../kb/hotels.json';
import transportData from '../kb/transport.json';
import cultureData from '../kb/culture.json';
import safetyData from '../kb/safety.json';
import splashImg from './assets/splash.png';

// Fix for default Leaflet marker icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// High-quality Ghana attraction image map
const imageMap = {
  // Attractions
  'attr_kakum_001':            'https://images.unsplash.com/photo-1547471080-7cb2ac6470b1?w=800&q=80',
  'attr_nkrumah_002':          'https://images.unsplash.com/photo-1568322445389-f64ac2515020?w=800&q=80',
  'attr_cape_coast_003':       'https://images.unsplash.com/photo-1580710852967-0bd571a58d96?w=800&q=80',
  'attr_elmina_004':           'https://images.unsplash.com/photo-1600320844755-e461b17b2b80?w=800&q=80',
  'attr_mole_005':             'https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?w=800&q=80',
  'attr_labadi_006':           'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80',
  'attr_dubois_007':           'https://images.unsplash.com/photo-1531206715517-5c0ba140b2b8?w=800&q=80',
  'attr_national_museum_008':  'https://images.unsplash.com/photo-1518998053401-a4149019b8ea?w=800&q=80',
  'attr_bosumtwi_009':         'https://images.unsplash.com/photo-1433086966358-54859d0ed716?w=800&q=80',
  'attr_boti_010':             'https://images.unsplash.com/photo-1682695796497-31a44224d6d6?w=800&q=80',
  'attr_manhyia_011':          'https://images.unsplash.com/photo-1528181304800-259b08848526?w=800&q=80',
  'attr_aburi_012':            'https://images.unsplash.com/photo-1588614959060-4d144f28b207?w=800&q=80',
  // Hotels
  'hotel_001_kempinsk':        'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&q=80',
  'hotel_002_mövenpick':       'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80',
  'hotel_003_labadi_be':       'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80',
  'hotel_004_accra_ma':        'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800&q=80',
  'hotel_005_tang_pal':        'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=800&q=80',
  'hotel_006_la_palm_':        'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&q=80',
  'hotel_007_alisa_ho':        'https://images.unsplash.com/photo-1455587734955-081b22074882?w=800&q=80',
  'hotel_008_the_afri':        'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800&q=80',
  // Food
  'food_001_jollof_ri':        'https://images.unsplash.com/photo-1633945274405-b6c8069047b0?w=800&q=80',
  'food_002_waakye':           'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=800&q=80',
  'food_003_fufu_wit':         'https://images.unsplash.com/photo-1567364695616-c1a6a1dcc1ac?w=800&q=80',
  'food_004_banku_wi':         'https://images.unsplash.com/photo-1544025162-d76538147ade?w=800&q=80',
  'food_005_kelewele':         'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=800&q=80',
  'food_006_red_red_(':        'https://images.unsplash.com/photo-1604329760661-e71dc83f8f26?w=800&q=80',
};

// Gallery images per place (for the photos strip on details)
const galleryMap = {
  'attr_kakum_001':  ['https://images.unsplash.com/photo-1547471080-7cb2ac6470b1?w=300&q=70','https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=300&q=70','https://images.unsplash.com/photo-1504376379689-8d54347b26c6?w=300&q=70','https://images.unsplash.com/photo-1518173946687-a4c8892bbd9f?w=300&q=70'],
  'attr_mole_005':   ['https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?w=300&q=70','https://images.unsplash.com/photo-1534177616072-ef7dc120449d?w=300&q=70','https://images.unsplash.com/photo-1549366021-9f761d450615?w=300&q=70','https://images.unsplash.com/photo-1504016798967-59a258e07bbf?w=300&q=70'],
  'attr_labadi_006': ['https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=300&q=70','https://images.unsplash.com/photo-1519046904884-53103b34b206?w=300&q=70','https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?w=300&q=70','https://images.unsplash.com/photo-1473186578172-c141e6798cf4?w=300&q=70'],
  'attr_bosumtwi_009':['https://images.unsplash.com/photo-1433086966358-54859d0ed716?w=300&q=70','https://images.unsplash.com/photo-1508739773434-c26b3d09e071?w=300&q=70','https://images.unsplash.com/photo-1501854140801-50d01698950b?w=300&q=70','https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=300&q=70'],
};

const RoutingMachine = ({ userLocation, destination }) => {
  const map = useMap();

  useEffect(() => {
    if (!map || !userLocation || !destination) return;

    const routingControl = L.Routing.control({
      waypoints: [
        L.latLng(userLocation.lat, userLocation.lng),
        L.latLng(destination.lat, destination.lng)
      ],
      routeWhileDragging: false,
      lineOptions: {
        styles: [{ color: '#065F5C', weight: 5 }]
      },
      addWaypoints: false,
      fitSelectedRoutes: true,
      showAlternatives: false,
      show: true
    }).addTo(map);

    return () => {
      try {
        map.removeControl(routingControl);
      } catch (e) {
        console.error(e);
      }
    };
  }, [map, userLocation, destination]);

  return null;
};

const MapFlyTo = ({ location, zoom }) => {
  const map = useMap();
  useEffect(() => {
    if (location && location.lat && location.lng) {
      map.flyTo([location.lat, location.lng], zoom, { animate: true, duration: 1.5 });
    }
  }, [map, location, zoom]);
  return null;
};

const navItems = [
  { id: 'home', icon: Home, label: 'Explore' },
  { id: 'map', icon: Compass, label: 'Map' },
  { id: 'chat', icon: MessageCircle, label: 'Chat' },
  { id: 'profile', icon: User, label: 'Profile' }
];

const BottomNav = ({ currentScreen, setCurrentScreen }) => (
  <div className="bottom-nav-container">
    <div className="bottom-nav-floating">
      {navItems.map(item => (
        <div 
          key={item.id}
          className={`nav-item ${currentScreen === item.id ? 'active' : ''}`} 
          onClick={() => setCurrentScreen(item.id)}
        >
          <div className="nav-icon-wrapper">
            <item.icon size={20} fill={currentScreen === item.id ? "white" : "none"} color={currentScreen === item.id ? "white" : "currentColor"} />
          </div>
        </div>
      ))}
    </div>
  </div>
);

const App = () => {
  const [currentScreen, setCurrentScreen] = useState('home'); // home, map, chat, details
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [visibleCount, setVisibleCount] = useState(8);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authScreen, setAuthScreen] = useState('landing'); // landing | signup | signin
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [userLocation, setUserLocation] = useState(null);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({ lat: position.coords.latitude, lng: position.coords.longitude });
        },
        (error) => {
          console.error("Location error:", error);
          setUserLocation({ lat: 5.6037, lng: -0.1870 }); // Default Accra
        }
      );
    } else {
      setUserLocation({ lat: 5.6037, lng: -0.1870 });
    }
  }, []);
  
  const [activeCategory, setActiveCategory] = useState('Guide');
  const [mapSearchQuery, setMapSearchQuery] = useState('');
  const [mapSearchResults, setMapSearchResults] = useState([]);
  const [mapPinnedPlace, setMapPinnedPlace] = useState(null);
  const [detailsTab, setDetailsTab] = useState('Overview');
  const [favorites, setFavorites] = useState(new Set());

  const toggleFavorite = (e, itemId) => {
    e.stopPropagation();
    setFavorites(prev => {
      const next = new Set(prev);
      if (next.has(itemId)) next.delete(itemId);
      else next.add(itemId);
      return next;
    });
  };

  // All searchable KB data combined — app's own data comes first
  const allKbData = [...attractionsData, ...hotelData, ...foodData, ...transportData];

  const searchMapPlaces = (query) => {
    if (!query.trim()) { setMapSearchResults([]); return; }
    const q = query.toLowerCase();
    const results = allKbData.filter(item => {
      const haystack = [
        item.title,
        item.body,
        ...(item.tags || []),
        ...(item.keywords || []),
        ...(item.region || [])
      ].join(' ').toLowerCase();
      return haystack.includes(q);
    });
    setMapSearchResults(results.slice(0, 10));
  };

  // Get active data based on category
  const displayData = activeCategory === 'Food' ? foodData : 
                     (activeCategory === 'Hotel' ? hotelData : 
                     (activeCategory === 'Transport' ? transportData : 
                     (activeCategory === 'Culture' ? cultureData : 
                     (activeCategory === 'Safety' ? safetyData : attractionsData))));

  // Chat State
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  // Handle Splash Screen Timer
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  // Scroll chat to bottom
  useEffect(() => {
    if (currentScreen === 'chat') {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isTyping, currentScreen]);

  // Init chat
  useEffect(() => {
    setMessages([{
      id: 1,
      sender: 'bot',
      text: "Akwaaba! I'm your local guide assistant. Need help finding a place or figuring out local transport? Ask me anything!"
    }]);
  }, []);

  const handleSendChat = () => {
    if (!inputValue.trim()) return;

    const userMsg = { id: Date.now(), sender: 'user', text: inputValue.trim() };
    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);

    setTimeout(() => {
      const results = matchQuery(userMsg.text);
      setIsTyping(false);
      
      if (results.length > 0) {
        const botMessages = results.map((result, index) => ({
          id: Date.now() + index + 1,
          sender: 'bot',
          type: 'card',
          data: result
        }));
        setMessages(prev => [...prev, ...botMessages]);
      } else {
        setMessages(prev => [...prev, { 
          id: Date.now() + 1, sender: 'bot', text: getFallbackMessage().body 
        }]);
      }
    }, 800);
  };

  const openDetails = (place) => {
    setSelectedPlace(place);
    setCurrentScreen('details');
  };

  const locateOnMap = (place) => {
    setSelectedPlace(place);
    setMapPinnedPlace(null);      // clear any prior routing
    setMapSearchQuery('');
    setMapSearchResults([]);
    setCurrentScreen('map');
  };

  const handleBottomNavClick = (id) => setCurrentScreen(id);

  return (
    <div className={`app-container ${isDarkMode ? 'dark-theme' : ''}`}>
      
      {/* SPLASH SCREEN */}
      {showSplash && (
        <div className="splash-screen" style={{ backgroundImage: `url(${splashImg})` }}
          onAnimationEnd={() => setShowSplash(false)}
        >
          <div className="splash-overlay"></div>
          <div className="splash-content">
            <h1 className="splash-title">akwaaba</h1>
          </div>
        </div>
      )}

      {/* --- AUTH SCREENS --- */}
      {!showSplash && !isAuthenticated && (
        <div className="auth-screen">
          {/* Top scenic illustration */}
          <div className="auth-hero">
            <img src={splashImg} alt="Ghana scenery" className="auth-hero-img" />
            <div className="auth-hero-overlay" />
            {authScreen === 'landing' && (
              <div className="auth-hero-text">
                <span>Enjoy the trip</span>
                <span>with Akwaaba</span>
              </div>
            )}
            {authScreen === 'signup' && (
              <div className="auth-hero-text">New Account</div>
            )}
            {authScreen === 'signin' && (
              <div className="auth-hero-text">Welcome back 👋</div>
            )}
          </div>

          {/* Bottom card */}
          <div className="auth-card">
            {authScreen === 'landing' && (
              <div className="auth-form">
                <button className="auth-btn-primary" onClick={() => setAuthScreen('signup')}>Sign up</button>
                <button className="auth-btn-outline" onClick={() => setAuthScreen('signin')}>Sign in</button>
              </div>
            )}

            {authScreen === 'signup' && (
              <>
                <div className="auth-form-header">
                  <h2 className="auth-form-title">New Account</h2>
                  <div className="auth-avatar-upload">
                    <User size={28} color="var(--color-text-muted)" />
                    <span>Upload picture</span>
                  </div>
                </div>
                {authError && <p style={{color:'#CE1126',fontSize:13,marginBottom:8}}>{authError}</p>}
                <div className="auth-form">
                  <div className="auth-input-group">
                    <label>Email</label>
                    <div className="auth-input-row">
                      <User size={16} color="var(--color-text-muted)" />
                      <input type="email" placeholder="your@email.com" value={authEmail} onChange={e=>setAuthEmail(e.target.value)} />
                    </div>
                  </div>
                  <div className="auth-input-group">
                    <label>Username</label>
                    <div className="auth-input-row">
                      <User size={16} color="var(--color-text-muted)" />
                      <input type="text" placeholder="Your name" value={authName} onChange={e=>setAuthName(e.target.value)} />
                    </div>
                  </div>
                  <div className="auth-input-group">
                    <label>Password</label>
                    <div className="auth-input-row">
                      <DollarSign size={16} color="var(--color-text-muted)" />
                      <input type="password" placeholder="••••••" value={authPassword} onChange={e=>setAuthPassword(e.target.value)} />
                    </div>
                  </div>
                  <button className="auth-btn-primary" onClick={() => {
                    if (!authEmail || !authName || !authPassword) { setAuthError('All fields required.'); return; }
                    setIsAuthenticated(true);
                  }}>Sign up</button>
                  <button className="auth-btn-text" onClick={() => { setAuthError(''); setAuthScreen('landing'); }}>← Back</button>
                </div>
              </>
            )}

            {authScreen === 'signin' && (
              <>
                <div className="auth-form-header">
                  <h2 className="auth-form-title">Welcome back{authName ? `, ${authName}` : ''}</h2>
                  <div className="auth-avatar-circle">
                    <User size={28} color="var(--color-text-muted)" />
                  </div>
                </div>
                {authError && <p style={{color:'#CE1126',fontSize:13,marginBottom:8}}>{authError}</p>}
                <div className="auth-form">
                  <div className="auth-input-group">
                    <label>Password</label>
                    <div className="auth-input-row">
                      <DollarSign size={16} color="var(--color-text-muted)" />
                      <input type="password" placeholder="••••••" value={authPassword} onChange={e=>setAuthPassword(e.target.value)} />
                    </div>
                    <span className="auth-forgot" onClick={() => {}}>Forgot Password?</span>
                  </div>
                  <button className="auth-btn-primary" onClick={() => {
                    if (!authPassword) { setAuthError('Enter your password.'); return; }
                    setIsAuthenticated(true);
                  }}>Sign in</button>
                  <div className="auth-divider"><span>or sign in with</span></div>
                  <button className="auth-google-btn">
                    <svg viewBox="0 0 24 24" width="20" height="20"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
                    Google
                  </button>
                  <button className="auth-btn-text" onClick={() => { setAuthError(''); setAuthScreen('landing'); }}>← Back</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* --- SCREEN: Home --- */}
      {currentScreen === 'home' && !showSplash && isAuthenticated && (
        <>
          <div className="home-screen">
            <div className="status-bar">
              <span>09:41</span>
              <div style={{display: 'flex', gap: '4px'}}>
                <span>LTE</span>
                <span>100%</span>
              </div>
            </div>
            
            {/* 1. Header: Avatar + Welcome */}
            <div className="home-header">
              <div className="home-header-user">
                <div className="home-avatar">
                  <User size={24} color="var(--color-text-muted)" />
                </div>
                <div className="home-greeting">
                  <span className="home-greeting-sub">Welcome back,</span>
                  <span className="home-greeting-name">{authName || 'Budiarti Man'}</span>
                </div>
              </div>
              <button className="icon-btn-round" style={{border: '1px solid var(--color-border)', background: 'transparent'}}>
                <Bell size={20} color="var(--color-text-main)" />
              </button>
            </div>

            {/* 2. Search Bar */}
            <div className="home-search-pill" onClick={() => setCurrentScreen('chat')}>
              <Search size={18} color="var(--color-text-main)" />
              <span>Where do you want to go?</span>
            </div>

            {/* 3. Categories (Pill Tabs) */}
            <div className="home-categories-scroll">
              {[
                { name: 'Guide' },
                { name: 'Transport' },
                { name: 'Culture' },
                { name: 'Safety' },
                { name: 'Food' },
                { name: 'Hotel' }
              ].map(cat => (
                <button 
                  key={cat.name} 
                  className={`home-cat-pill ${activeCategory === cat.name ? 'active' : ''}`}
                  onClick={() => { setActiveCategory(cat.name); setVisibleCount(5); }}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            {/* 4. Active Category Title */}
            <h2 className="home-section-title">{activeCategory}</h2>

            {/* 5. Large Cards Carousel */}
            <div className="home-cards-carousel">
              {displayData.slice(0, visibleCount).map((item, idx) => (
                <div key={item.id} className="home-large-card" onClick={() => openDetails(item)}>
                  <div className="home-large-card-img-wrapper">
                    <img src={imageMap[item.id] || `https://picsum.photos/400/300?random=${idx + (activeCategory==='Food'?100:0)}`} alt={item.title} />
                    <button 
                      className="home-large-card-fav"
                      onClick={(e) => toggleFavorite(e, item.id)}
                    >
                      <Heart 
                        size={20} 
                        color={favorites.has(item.id) ? "var(--color-primary)" : "var(--color-text-main)"} 
                        fill={favorites.has(item.id) ? "var(--color-primary)" : "none"} 
                      />
                    </button>
                  </div>
                  <div className="home-large-card-content">
                    <h3 className="home-large-card-title">{item.title}</h3>
                    <p className="home-large-card-subtitle">
                      {item.region[0]?.replace(/_/g, ' ') || 'Ghana'}
                    </p>
                    <div className="home-large-card-rating">
                      <Star size={14} fill="var(--color-text-main)" color="var(--color-text-main)" />
                      <span>{item.rating || 4.5} (13k reviews)</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {visibleCount < displayData.length && (
              <div style={{ textAlign: 'center', margin: '24px 0 48px' }}>
                <button 
                  onClick={() => setVisibleCount(prev => Math.min(prev + 5, displayData.length))}
                  className="auth-btn-outline"
                  style={{ width: 'auto', padding: '12px 32px' }}
                >
                  Show More
                </button>
              </div>
            )}
          </div>
          <BottomNav currentScreen={currentScreen} setCurrentScreen={setCurrentScreen} />
        </>
      )}

      {/* --- SCREEN: Details (Dedicated Page) --- */}
      {currentScreen === 'details' && selectedPlace && (
        <div className="details-screen">
          <div className="details-hero-section">
            <img
              src={imageMap[selectedPlace.id] || `https://picsum.photos/800/500?random=${selectedPlace.id}`}
              alt={selectedPlace.title}
              className="details-hero-img"
            />
            <div className="details-hero-overlay"></div>
            
            <div className="details-top-bar">
              <button className="icon-btn-round" onClick={() => setCurrentScreen('home')}>
                <ArrowLeft size={20} color="var(--color-text-main)" />
              </button>
            </div>
            
            <div className="details-hero-content">
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start'}}>
                <div>
                  <h1 className="details-title">{selectedPlace.title}</h1>
                  <div className="details-rating">
                    <Star size={16} fill="var(--color-surface)" color="var(--color-surface)" />
                    <span>{selectedPlace.rating || 4.5} (13k reviews)</span>
                  </div>
                </div>
                <button className="icon-btn-round" style={{background: 'var(--color-surface)'}}>
                  <Heart size={20} color="var(--color-text-main)" />
                </button>
              </div>

              {!['safety','transport','culture'].includes(selectedPlace.category) && (
                <div className="details-social-avatars">
                  {[1,2,3,4].map(i => (
                    <img key={i} src={`https://i.pravatar.cc/100?img=${i+10}`} alt="user" className="details-avatar" />
                  ))}
                  <div className="details-avatar-badge">+4</div>
                </div>
              )}
            </div>
          </div>

          <div className="details-card">
            <div className="details-drag-handle"></div>

            <div className="details-card-header">
              <span className="details-section-title">Description</span>
              <div style={{textAlign: 'right'}}>
                <div style={{fontSize: 12, color: 'var(--color-text-muted)', marginBottom: 2}}>Price</div>
                <div className="details-price">{selectedPlace.price_range?.split(' ')[0] || '$800'}</div>
              </div>
            </div>

            <p className="details-body-text">{selectedPlace.body}</p>

            {!['safety','transport','culture'].includes(selectedPlace.category) && (
              <>
                <h3 className="details-section-title" style={{marginTop: 24, marginBottom: 12}}>Map</h3>
                <div className="details-map-placeholder" onClick={() => locateOnMap(selectedPlace)}>
                  <div className="details-map-bg"></div>
                  <MapPin size={32} color="var(--color-text-main)" style={{position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)'}} />
                </div>
              </>
            )}
            
            <div style={{height: 100}}></div>
          </div>

          {!['safety','transport','culture'].includes(selectedPlace.category) && (
            <div className="details-bottom-bar">
              <button className="details-book-btn" onClick={() => locateOnMap(selectedPlace)}>
                Book a tour
              </button>
            </div>
          )}
        </div>
      )}


      {/* --- SCREEN: Map --- */}
      {currentScreen === 'map' && (
        <>
          <div className="map-screen">
            <div className="map-container">
              <MapContainer 
                center={userLocation ? [userLocation.lat, userLocation.lng] : [5.556, -0.196]}
                zoom={15} 
                zoomControl={false}
                style={{ height: '100%', width: '100%' }}
              >
                <TileLayer url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png" />
                
                {/* Fly to selected search result */}
                {selectedPlace && <MapFlyTo location={selectedPlace.location} zoom={15} />}

                {/* User Location Marker (always shown) */}
                {userLocation && (
                  <Marker position={[userLocation.lat, userLocation.lng]}>
                    <Popup>📍 You are here</Popup>
                  </Marker>
                )}

                {/* Show destination pin from search result */}
                {selectedPlace && (
                  <Marker position={[selectedPlace.location.lat, selectedPlace.location.lng]}>
                    <Popup>{selectedPlace.title}</Popup>
                  </Marker>
                )}

                {/* Routing — only when user taps Get Directions */}
                {mapPinnedPlace && userLocation && (
                  <RoutingMachine userLocation={userLocation} destination={mapPinnedPlace.location} />
                )}
              </MapContainer>
            </div>

            <div className="map-header-controls">
              <button className="map-btn" onClick={() => {
                if (selectedPlace) {
                  // Return to details if we came from there
                  setCurrentScreen('details');
                } else {
                  setMapSearchQuery('');
                  setMapSearchResults([]);
                  setMapPinnedPlace(null);
                  setCurrentScreen('home');
                }
              }}><ArrowLeft size={20} /></button>
              {selectedPlace && (
                <button className="map-btn" onClick={() => {
                  setSelectedPlace(null);
                  setMapPinnedPlace(null);
                  setMapSearchQuery('');
                  setMapSearchResults([]);
                }}><Search size={20} /></button>
              )}
            </div>

            {selectedPlace ? (
              <div className="bottom-sheet" style={{paddingBottom: 100}}>
                <div className="section-title" style={{marginBottom: 16}}>{selectedPlace.title}</div>
                <div style={{color: 'var(--color-text-muted)', fontSize: 14, marginBottom: 16}}>
                  <MapPin size={14} style={{display:'inline', marginRight: 4}}/> 
                  {selectedPlace.region[0]?.replace('_', ' ')}
                </div>
                <div style={{display:'flex', gap: 8}}>
                  <button 
                    style={{flex: 1, padding: 14, background: 'var(--color-primary)', color: 'white', border: 'none', borderRadius: 24, fontWeight: 600, cursor: 'pointer'}}
                    onClick={() => { setMapPinnedPlace(selectedPlace); }}
                  >
                    <MapPinned size={16} style={{display:'inline', marginRight:6}} /> Get Directions
                  </button>
                  <button 
                    style={{flex: 1, padding: 14, background: 'var(--color-surface)', color: 'var(--color-primary)', border: '1px solid var(--color-primary)', borderRadius: 24, fontWeight: 600, cursor: 'pointer'}}
                    onClick={() => setCurrentScreen('details')}
                  >
                    View Details
                  </button>
                </div>
              </div>
            ) : (
              <div className="bottom-sheet" style={{ paddingBottom: 24, maxHeight: '55%', overflowY: 'auto' }}>
                {/* Map Search Bar */}
                <div className="search-bar" style={{ marginBottom: mapSearchResults.length ? 16 : 0 }}>
                  <Search size={20} color="var(--color-text-muted)" />
                  <input 
                    type="text" 
                    placeholder="Search restaurants, hotels, places…" 
                    value={mapSearchQuery}
                    onChange={(e) => { setMapSearchQuery(e.target.value); searchMapPlaces(e.target.value); }}
                    style={{ flex: 1, border: 'none', background: 'transparent', outline: 'none', color: 'var(--color-text-main)', fontSize: 15 }}
                  />
                  {mapSearchQuery && (
                    <span 
                      onClick={() => { setMapSearchQuery(''); setMapSearchResults([]); }}
                      style={{ cursor: 'pointer', color: 'var(--color-text-muted)', fontSize: 18, lineHeight: 1 }}
                    >✕</span>
                  )}
                </div>

                {/* Results List */}
                {mapSearchResults.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {mapSearchResults.map((place) => (
                      <div 
                        key={place.id} 
                        style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', background: 'var(--color-bg)', borderRadius: 14, cursor: 'pointer' }}
                        onClick={() => {
                          setSelectedPlace(place);
                          setMapPinnedPlace(place);
                          setMapSearchResults([]);
                          setMapSearchQuery(place.title);
                        }}
                      >
                        <div style={{ width: 40, height: 40, background: 'var(--color-surface)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <MapPin size={18} color="var(--color-primary)" />
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 2 }}>{place.title}</div>
                          <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
                            {place.region?.[0]?.replace('_', ' ')} • {place.category}
                          </div>
                        </div>
                        <Star size={14} fill="currentColor" style={{ color: '#F59E0B', flexShrink: 0 }} />
                        <span style={{ fontSize: 13, fontWeight: 600, color: '#F59E0B' }}>{place.rating || 4.5}</span>
                      </div>
                    ))}
                  </div>
                )}

                {mapSearchQuery && mapSearchResults.length === 0 && (
                  <div style={{ textAlign: 'center', color: 'var(--color-text-muted)', padding: '16px 0', fontSize: 14 }}>No places found for "{mapSearchQuery}"</div>
                )}
              </div>
            )}
          </div>
          <BottomNav currentScreen={currentScreen} setCurrentScreen={setCurrentScreen} />
        </>
      )}

      {/* --- SCREEN: Chat --- */}
      {currentScreen === 'chat' && (
        <>
          <div className="chat-screen">
            <div className="chat-header">
              <button onClick={() => setCurrentScreen('home')} style={{background:'none', border:'none', cursor:'pointer', color:'var(--color-text-main)'}}>
                <ArrowLeft size={24} />
              </button>
              <div style={{fontWeight: 600, fontSize: 18}}>Akwaaba AI Guide</div>
            </div>

            <div className="chat-area">
              {messages.map((msg) => (
                <div key={msg.id} className={`message-wrapper ${msg.sender}`}>
                  {msg.sender === 'user' ? (
                    <div className="bubble-user">{msg.text}</div>
                  ) : (
                    <div className="bubble-bot">
                      {msg.type === 'card' ? (
                        <div>
                          <div style={{fontWeight: 700, marginBottom: 8}}>{msg.data.title}</div>
                          <div style={{fontSize: 14, color: 'var(--color-text-muted)', marginBottom: 12}}>{msg.data.body}</div>
                          <button 
                            style={{marginTop: 8, padding: '8px 16px', background: 'var(--color-primary)', color: 'white', border: 'none', borderRadius: 16, cursor: 'pointer', fontSize: 12, fontWeight: 600}}
                            onClick={() => openDetails(msg.data)}
                          >
                            View Guide Page
                          </button>
                        </div>
                      ) : (
                        msg.text
                      )}
                    </div>
                  )}
                </div>
              ))}
              {isTyping && (
                <div className="message-wrapper bot">
                  <div className="bubble-bot" style={{display: 'flex', gap: 4, padding: '16px 20px'}}>
                    <div style={{width: 6, height: 6, borderRadius: '50%', background: '#ccc', animation: 'typingBounce 1.4s infinite ease-in-out both', animationDelay: '-0.32s'}} />
                    <div style={{width: 6, height: 6, borderRadius: '50%', background: '#ccc', animation: 'typingBounce 1.4s infinite ease-in-out both', animationDelay: '-0.16s'}} />
                    <div style={{width: 6, height: 6, borderRadius: '50%', background: '#ccc', animation: 'typingBounce 1.4s infinite ease-in-out both'}} />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="chat-input-area">
              <div className="search-bar" style={{boxShadow: '0 4px 24px rgba(0,0,0,0.1)'}}>
                <input 
                  type="text" 
                  placeholder="Ask me anything..." 
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleSendChat(); }}
                  autoFocus
                />
                <button 
                  onClick={handleSendChat}
                  style={{
                    background: inputValue.trim() ? 'var(--color-primary)' : 'var(--color-border)',
                    color: inputValue.trim() ? 'white' : 'var(--color-text-muted)',
                    border: 'none',
                    borderRadius: '50%',
                    width: 36,
                    height: 36,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    transition: 'background 0.2s'
                  }}
                >
                  <Send size={16} style={{marginLeft: 2}} />
                </button>
              </div>
            </div>
          </div>
        </>
      )}

    </div>
  );
};

export default App;
