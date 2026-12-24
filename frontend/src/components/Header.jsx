import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Menu, X, ChevronRight, ChevronDown, User, LogOut, ShieldAlert } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext'; // Import the Auth Context

const Header = () => {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  
  // Extract user state and logout function from Context
  const { user, logout } = useAuth(); 

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeMobileDropdown, setActiveMobileDropdown] = useState(null);
  const [activeDesktopDropdown, setActiveDesktopDropdown] = useState(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const menuButtonRef = useRef(null);

  const closeMobileMenu = useCallback(() => {
    menuButtonRef.current?.focus();
    setMobileMenuOpen(false);
  }, []);

  useEffect(() => {
    setActiveDesktopDropdown(null);
    setActiveMobileDropdown(null);
    setMobileMenuOpen(false);
    setProfileOpen(false);
  }, [location.pathname]);

  // Scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Safely lock body scroll when mobile menu is open
  useEffect(() => {
    document.body.classList.toggle('mobile-menu-open', mobileMenuOpen);
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
    }
    return () => {
      document.body.classList.remove('mobile-menu-open');
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (!mobileMenuOpen) return undefined;
    const onKeyDown = (event) => { if (event.key === 'Escape') closeMobileMenu(); };
    const onResize = () => { if (window.innerWidth >= 1280) setMobileMenuOpen(false); };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [mobileMenuOpen, closeMobileMenu]);

  const changeLanguage = (lang) => {
    i18n.changeLanguage(lang);
    localStorage.setItem('language', lang);
    if (mobileMenuOpen) closeMobileMenu();
  };

  const currentLanguage = i18n.language || 'en';
  const getFont = () => ({
    fontFamily: currentLanguage === 'hi' ? 'Noto Sans Devanagari, sans-serif' : 'Poppins, sans-serif'
  });

  const toggleMobileDropdown = (label) => {
    setActiveMobileDropdown((current) => current === label ? null : label);
  };

  const navLinks = [
    { path: '/', label: t('nav.home') },
    {
      label: t('nav.about'),
      dropdown: true,
      items: [
        { path: '/about', label: t('nav.about') },
        { path: '/mahamana', label: t('nav.mahamana') },
        { path: '/objectives', label: t('nav.objectives') }
      ]
    },
    { path: '/activities', label: t('nav.activities') },
    {
      label: t('ui.media'),
      dropdown: true,
      items: [
        { path: '/news', label: t('ui.news') },
        { path: '/events', label: t('ui.events') },
        { path: '/blog', label: t('ui.blog') },
        { path: '/video-tour', label: t('ui.videoTour') },
        { path: '/gallery', label: t('nav.gallery') }
      ]
    },
    { path: '/store', label: t('ui.store') },
    { path: '/contact', label: t('nav.contact') }
  ];

  return (
    <>
      <header 
        className={`fixed inset-x-0 top-0 z-50 h-[68px] md:h-[76px] xl:h-auto transition-all duration-300 ${
          scrolled 
            ? 'bg-[#111111] shadow-2xl xl:py-1.5 border-b border-white/5' 
            : 'bg-[#111111] xl:py-4'
        }`}
      >
        <div className="container mx-auto h-full px-4 xl:h-auto xl:px-2">
          <div className="flex h-full items-center justify-between gap-1 xl:h-auto">
            
            {/* --- LEFT: Logo & Brand --- */}
            <Link to="/" className="flex items-center gap-2 group z-50 shrink-0" onClick={() => setMobileMenuOpen(false)}>
              <div className={`shrink-0 bg-gradient-to-br from-[#F4C430] to-[#ffd700] rounded-full flex items-center justify-center overflow-hidden shadow-lg border-2 border-[#111111] group-hover:scale-105 transition-transform duration-300 ${scrolled ? 'w-9 h-9 md:w-11 md:h-11' : 'w-11 h-11 md:w-14 md:h-14'}`}>
                <img src="/malviyamissionbiharlogo.png" alt="Logo" className="w-[85%] h-[85%] object-contain" />
              </div>
              <div className="hidden 2xl:block min-w-max">
                <h1 
                  className={`text-white font-extrabold tracking-tight transition-all duration-300 group-hover:text-[#F4C430] leading-none whitespace-nowrap ${scrolled ? 'text-sm md:text-lg' : 'text-base md:text-xl'}`} 
                  style={getFont()}
                >
                  {t('header.title')}
                </h1>
              </div>
            </Link>

            {/* --- CENTER: Desktop Navigation --- */}
            <nav className="hidden xl:flex items-center gap-0.5 min-w-0">
              {navLinks.map((link) => {
                if (link.dropdown) {
                  const isAnyChildActive = link.items.some(item => location.pathname === item.path);
                  return (
                    <div className="relative" key={link.label} onMouseEnter={() => setActiveDesktopDropdown(link.label)} onMouseLeave={() => setActiveDesktopDropdown(null)}>
                      <button 
                        type="button"
                        aria-expanded={activeDesktopDropdown === link.label}
                        onClick={() => setActiveDesktopDropdown(activeDesktopDropdown === link.label ? null : link.label)}
                        className={`flex items-center gap-1 relative whitespace-nowrap px-2.5 xl:px-3.5 py-2 rounded-full text-sm font-bold tracking-wide transition-all duration-300 ${
                          isAnyChildActive ? 'text-[#F4C430]' : 'text-gray-300 hover:text-white hover:bg-white/10'
                        }`}
                        style={getFont()}
                      >
                        {link.label}
                        <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${activeDesktopDropdown === link.label ? 'rotate-180' : ''}`} />
                      </button>
                      <div className={`absolute top-full left-0 pt-2 w-48 transition-all duration-150 z-50 ${activeDesktopDropdown === link.label ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'}`}>
                        <div className="bg-[#1a1a1a] border border-white/10 rounded-xl shadow-2xl p-2 overflow-hidden backdrop-blur-xl">
                          {link.items.map(subItem => {
                            const isSubActive = location.pathname === subItem.path;
                            return (
                              <Link 
                                key={subItem.path} 
                                to={subItem.path} 
                                onClick={() => setActiveDesktopDropdown(null)}
                                className={`block px-4 py-2.5 mb-1 last:mb-0 rounded-lg text-sm font-semibold transition-all ${
                                  isSubActive ? 'bg-[#F4C430] text-[#111111]' : 'text-gray-300 hover:bg-white/10 hover:text-white hover:translate-x-1'
                                }`}
                              >
                                {subItem.label}
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                }

                const isActive = location.pathname === link.path;
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={`relative whitespace-nowrap px-2.5 xl:px-3.5 py-2 rounded-full text-sm font-bold tracking-wide transition-all duration-300 ${
                      isActive ? 'text-[#111111] bg-[#F4C430] shadow-[0_0_15px_rgba(244,196,48,0.3)]' : 'text-gray-300 hover:text-white hover:bg-white/10'
                    }`}
                    style={getFont()}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            {/* --- RIGHT: Actions --- */}
            <div className="flex items-center gap-1.5 md:gap-2 z-50 shrink-0">
              
              {/* Language Switcher */}
              <div className="hidden xl:flex items-center p-0.5 bg-black/40 border border-white/10 rounded-full shadow-inner">
                <button
                  onClick={() => changeLanguage('hi')}
                  className={`px-2.5 py-1 rounded-full text-xs font-bold transition-all duration-300 whitespace-nowrap ${
                    currentLanguage === 'hi' ? 'bg-[#F4C430] text-[#111111] shadow-md' : 'text-gray-400 hover:text-white'
                  }`}
                  style={{ fontFamily: 'Noto Sans Devanagari, sans-serif' }}
                >
                  हिंदी
                </button>
                <button
                  onClick={() => changeLanguage('en')}
                  className={`px-2.5 py-1 rounded-full text-xs font-bold transition-all duration-300 whitespace-nowrap ${
                    currentLanguage === 'en' ? 'bg-[#F4C430] text-[#111111] shadow-md' : 'text-gray-400 hover:text-white'
                  }`}
                  style={{ fontFamily: 'Poppins, sans-serif' }}
                >
                  ENG
                </button>
              </div>

              {/* Authentication Section (Desktop Only) */}
              <div className="hidden xl:flex items-center ml-1 border-l border-white/10 pl-2 relative">
                {user ? (
                  <div onMouseEnter={() => setProfileOpen(true)} onMouseLeave={() => setProfileOpen(false)}>
                    <button type="button" onClick={() => setProfileOpen(!profileOpen)} aria-expanded={profileOpen} aria-label={t('ui.profileMenu')} className="flex items-center gap-1 rounded-full border border-white/15 bg-white/5 p-2 text-[#F4C430] hover:bg-white/10">
                      <User className="w-5 h-5" /><ChevronDown className="w-3 h-3" />
                    </button>
                    {profileOpen && <div className="absolute right-0 top-full pt-2 w-48 z-50">
                      <div className="rounded-xl border border-white/10 bg-[#1a1a1a] p-2 shadow-2xl text-sm">
                        <p className="px-3 py-2 text-white font-semibold truncate">{user.name}</p>
                        {user.role === 'admin' && <Link to="/admin" onClick={() => setProfileOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-[#F4C430] hover:bg-white/10"><ShieldAlert className="w-4 h-4" />{t('ui.admin')}</Link>}
                        <button type="button" onClick={() => { logout(); setProfileOpen(false); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-gray-200 hover:bg-white/10"><LogOut className="w-4 h-4" />{t('ui.logout')}</button>
                      </div>
                    </div>}
                  </div>
                ) : (
                  <Link
                    to="/auth"
                    className="flex items-center gap-1.5 text-gray-300 hover:text-[#F4C430] px-3 py-2 text-sm font-bold transition-all"
                  >
                    <User className="w-4 h-4" />
                    {t('ui.login')}
                  </Link>
                )}
              </div>

              {/* Prominent "Join Us" Button (Desktop Only) */}
              <Link
                to="/donation"
                className="hidden xl:flex items-center gap-1.5 bg-gradient-to-r from-[#F4C430] to-[#ffd700] text-[#111111] px-4 py-2 rounded-full font-extrabold text-sm hover:shadow-[0_0_20px_rgba(244,196,48,0.4)] transform hover:-translate-y-0.5 transition-all duration-300 whitespace-nowrap ml-1"
                style={getFont()}
              >
                {t('nav.donation')}
                <ChevronRight className="w-4 h-4" />
              </Link>

              {/* Mobile Hamburger Toggle */}
              <button
                ref={menuButtonRef}
                type="button"
                className="flex h-11 w-11 items-center justify-center rounded-full text-[#F4C430] transition-colors hover:bg-white/10 xl:hidden"
                onClick={() => setMobileMenuOpen((open) => !open)}
                aria-label={t('ui.toggleMenu')}
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-navigation"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

      </header>

        {/* --- MOBILE NAVIGATION OVERLAY --- */}
        <div 
          id="mobile-navigation"
          aria-hidden={!mobileMenuOpen}
          className={`fixed inset-x-0 bottom-0 top-[68px] z-[45] border-t border-white/10 bg-[#111111] transition-all duration-300 ease-in-out md:top-[76px] xl:hidden ${
            mobileMenuOpen ? 'opacity-100 visible translate-x-0 pointer-events-auto' : 'opacity-0 invisible translate-x-full pointer-events-none'
          }`}
        >
          <div className="flex flex-col h-full p-4 sm:p-6 pb-24 overflow-y-auto overscroll-contain">
            <nav className="flex flex-col gap-2">
              {navLinks.map((link) => {
                
                // If it's a Dropdown on Mobile (Accordion logic)
                if (link.dropdown) {
                  const isExpanded = activeMobileDropdown === link.label;
                  return (
                    <div key={link.label} className="flex flex-col gap-1">
                      <button
                        type="button"
                        className="flex items-center justify-between p-4 rounded-xl font-bold text-lg transition-all text-white border border-white/5 hover:bg-white/10"
                        onClick={() => toggleMobileDropdown(link.label)}
                        aria-expanded={isExpanded}
                        style={getFont()}
                      >
                        {link.label}
                        <ChevronDown className={`w-5 h-5 transition-transform duration-300 ${isExpanded ? '-rotate-180 text-[#F4C430]' : 'text-gray-400'}`} />
                      </button>
                      
                      <div className={`overflow-hidden transition-all duration-300 ${isExpanded ? 'max-h-96 opacity-100 mt-1' : 'max-h-0 opacity-0'}`}>
                        <div className="flex flex-col gap-2 pl-4 border-l-2 border-white/10 ml-4 py-2">
                          {link.items.map((subItem) => {
                            const isSubActive = location.pathname === subItem.path;
                            return (
                              <Link
                                key={subItem.path}
                                to={subItem.path}
                                className={`p-2 rounded-lg font-semibold text-base transition-all ${
                                  isSubActive ? 'text-[#F4C430]' : 'text-gray-400 hover:text-white hover:translate-x-1'
                                }`}
                                onClick={closeMobileMenu}
                              >
                                {subItem.label}
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                }

                // Standard Mobile Link
                const isActive = location.pathname === link.path;
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={`flex items-center justify-between p-4 rounded-xl font-bold text-lg transition-all ${
                      isActive ? 'bg-[#F4C430] text-[#111111]' : 'text-white border border-white/5 hover:bg-white/10'
                    }`}
                    style={getFont()}
                    onClick={closeMobileMenu}
                  >
                    {link.label}
                    {isActive && <ChevronRight className="w-5 h-5" />}
                  </Link>
                );
              })}
            </nav>
            
            {/* Mobile Auth & CTA Section */}
            <div className="mt-8 pt-8 border-t border-white/10 space-y-4">
              <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/5 p-3">
                <span className="text-sm font-semibold text-white" style={getFont()}>{t('ui.language', 'Language')}</span>
                <div className="flex items-center rounded-full border border-white/10 bg-black/40 p-0.5">
                  <button type="button" onClick={() => changeLanguage('hi')} className={`rounded-full px-3 py-1.5 text-sm font-bold ${currentLanguage === 'hi' ? 'bg-[#F4C430] text-[#111111]' : 'text-gray-300'}`} style={{ fontFamily: 'Noto Sans Devanagari, sans-serif' }}>हिं</button>
                  <button type="button" onClick={() => changeLanguage('en')} className={`rounded-full px-3 py-1.5 text-sm font-bold ${currentLanguage === 'en' ? 'bg-[#F4C430] text-[#111111]' : 'text-gray-300'}`}>ENG</button>
                </div>
              </div>
              
              {/* Mobile Auth Profile */}
              {user ? (
                <div className="bg-white/5 p-4 rounded-xl border border-white/10">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <div className="w-10 h-10 bg-[#F4C430] rounded-full flex items-center justify-center text-[#111111] font-bold">
                        {user.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-white font-bold leading-tight">{user.name}</p>
                        <p className="text-gray-400 text-xs">{user.email}</p>
                      </div>
                    </div>
                    {user.role === 'admin' && (
                      <Link to="/admin" onClick={closeMobileMenu} className="text-[#F4C430] text-xs font-bold uppercase tracking-wide bg-[#F4C430]/10 px-2 py-1 rounded">
                        {t('ui.admin')}
                      </Link>
                    )}
                  </div>
                  <button
                    onClick={() => { logout(); closeMobileMenu(); }}
                    className="flex items-center justify-center gap-2 w-full bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white border border-red-500/30 p-3 rounded-lg font-bold transition-colors"
                  >
                    <LogOut className="w-5 h-5" /> {t('ui.logout')}
                  </button>
                </div>
              ) : (
                <Link
                  to="/auth"
                  className="flex items-center justify-center gap-2 w-full bg-white/10 text-white border border-white/20 p-4 rounded-xl font-bold text-lg hover:bg-white/20 transition-all"
                  onClick={closeMobileMenu}
                >
                  <User className="w-5 h-5" /> {t('ui.loginRegister')}
                </Link>
              )}

              <Link
                to="/donation"
                className="flex items-center justify-center gap-2 w-full bg-[#F4C430] text-[#111111] p-4 rounded-xl font-extrabold text-lg"
                style={getFont()}
                onClick={closeMobileMenu}
              >
                {t('nav.donation')}
                <ChevronRight className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </div>
      {/* --- INVISIBLE SPACER --- */}
      <div className="h-[68px] w-full shrink-0 md:h-[76px] xl:h-[88px]"></div>
    </>
  );
};

export default Header;
