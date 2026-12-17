import React, { useState, useEffect, Suspense, lazy } from 'react';
import { ArrowRight, Bike, Calculator, MapPin, MessageSquare, Phone, Scale, Search, Shield, Sparkles } from 'lucide-react';
import { Motor, Promo, Article, Testimonial, DealerSettings, ManifestoItem, FIFPriceList, SeoLandingPage } from './types';
import { api } from './services/api';
import { DEFAULT_FIF_PRICE_LIST, normalizeMotorOtrPrice } from './services/fifPriceList';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { AstraHondaHero, AstraHondaTopBar } from './components/AstraHondaHero';
import { CatalogSection } from './components/CatalogSection';
import { CreditSimulator } from './components/CreditSimulator';
import { CompareModal } from './components/CompareModal';
import { PromoDetailPage, PromoSection } from './components/PromoSection';
import { ManifestoSection } from './components/ManifestoSection';
import { TestimonialsSection } from './components/TestimonialsSection';
import { ArticleSection } from './components/ArticleSection';
import { FooterSection } from './components/FooterSection';
import { InterestModal } from './components/InterestModal';
import { PrivacyPolicyPage } from './components/PrivacyPolicyPage';
import { WijayaSportCreditGuide } from './components/WijayaSportCreditGuide';
import { DEFAULT_CATALOG_ANIMATION, DEFAULT_CATALOG_ANIMATION_SPEED } from './catalogAnimation';
import { DEFAULT_FEATURED_MOTOR_ROTATION_INTERVAL, DEFAULT_SEO_CANONICAL_URL, DEFAULT_SEO_DESCRIPTION, DEFAULT_SEO_KEYWORDS, DEFAULT_SEO_ROBOTS, DEFAULT_SEO_TITLE, getSeoDomainHomeProfile, HONDA_WIJAYA_COLOR_PALETTES, WIJAYA_ENERJIK_COLOR_PALETTES, WIJAYA_SPORT_COLOR_PALETTES } from './constants';
import { createWhatsAppUrl, trackWhatsAppClick } from './utils/whatsapp';
import { responsiveUploadImageSrcSet, responsiveUploadImageUrl } from './utils/images';
import { findSeoLandingPost, getSeoLandingPosts, getSeoLandingPostPath } from './utils/seoPosts';
import { generatePromoSeoMetadata, getPromoSlug } from './utils/promoSeo';
import { fitSeoDescription, fitSeoTitle } from './utils/seoMetadata';

const AdminPanel = lazy(() => import('./components/AdminPanel').then(({ AdminPanel: panel }) => ({ default: panel })));

export default function App() {
  const normalizedPathname = window.location.pathname.replace(/\/+$/, '') || '/';
  const isAdminRoute = ['/admin', '/login', '/masuk'].includes(normalizedPathname)
    || normalizedPathname.endsWith('/admin')
    || normalizedPathname.endsWith('/login')
    || normalizedPathname.endsWith('/masuk');
  const websitePath = isAdminRoute
    ? window.location.pathname.replace(/\/(?:admin|login|masuk)\/?$/, '') || '/'
    : '/';
  const initialSettings = (window as Window & {
    __HWA_INITIAL_SETTINGS__?: Partial<DealerSettings>;
  }).__HWA_INITIAL_SETTINGS__;
  const initialData = (window as Window & {
    __HWA_INITIAL_DATA__?: {
      motors: Motor[];
      promos: Promo[];
      testimonials: Testimonial[];
      articles?: Article[];
      manifesto: ManifestoItem[];
      fifPriceList: FIFPriceList;
    };
  }).__HWA_INITIAL_DATA__;
  const initialPriceList = initialData?.fifPriceList || DEFAULT_FIF_PRICE_LIST;
  const [settings, setSettings] = useState<DealerSettings>({
    id: 'hwa-settings-01',
    name: 'Honda Wijaya Abadi Mulia Motor',
    tagline: 'Partner Terpercaya Berkendara Anda',
    phone: '6282129358899',
    address: 'Jl. Gegerkalong Hilir No.68, Gegerkalong, Kec. Sukasari, Kota Bandung, Jawa Barat 40152',
    email: '',
    workingHours: 'Senin - Sabtu: 08.00 - 17.00 WIB',
    logo: '/uploads/logo.jpeg',
    heroImage: '/uploads/hero.jpeg',
    heroTitle: 'Dealer Resmi Sepeda Motor Honda Bandung',
    heroMainTitle: 'Saatnya Punya',
    heroTitleHighlight: 'Motor Honda Impian Anda',
    heroSubtitle:
      'Proses mudah, cepat dan aman. Dapatkan motor Honda favorit Anda dengan harga terbaik, promo menarik, dan proses kredit tanpa ribet.',
    footerText:
      'Dealer resmi Honda terpercaya yang siap melayani kebutuhan kendaraan Anda dengan profesional, transparan, dan amanah.',
    seoTitle: DEFAULT_SEO_TITLE,
    seoDescription: DEFAULT_SEO_DESCRIPTION,
    seoKeywords: DEFAULT_SEO_KEYWORDS,
    seoCanonicalUrl: DEFAULT_SEO_CANONICAL_URL,
    seoRobots: DEFAULT_SEO_ROBOTS,
    catalogAnimation: DEFAULT_CATALOG_ANIMATION,
    catalogAnimationSpeed: DEFAULT_CATALOG_ANIMATION_SPEED,
    featuredMotorRotationInterval: DEFAULT_FEATURED_MOTOR_ROTATION_INTERVAL,
    ...initialSettings,
    websiteTemplate: initialSettings?.websiteTemplate || 'wijaya-abadi-modern',
    customization: {
      primaryColor: '#e60012',
      accentColor: '#ff2638',
      backgroundColor: '#f7f7f8',
      panelColor: '#ffffff',
      textColor: '#171717',
      mutedColor: '#52525b',
      font: 'jakarta',
      heroAlignment: 'left',
      cardRadius: 'round',
      ...initialSettings?.customization,
    },
  });

  const [motors, setMotors] = useState<Motor[]>(() => (initialData?.motors || []).map((motor) => normalizeMotorOtrPrice(motor, initialPriceList)));
  const [fifPriceList, setFifPriceList] = useState<FIFPriceList>(initialPriceList);
  const [promos, setPromos] = useState<Promo[]>(initialData?.promos || []);
  const [testimonials, setTestimonials] = useState<Testimonial[]>(initialData?.testimonials || []);
  const [articles, setArticles] = useState<Article[]>(initialData?.articles || []);
  const [manifesto, setManifesto] = useState<ManifestoItem[]>(initialData?.manifesto || []);
  const [loading, setLoading] = useState<boolean>(!initialData);

  useEffect(() => {
    let active = true;

    const refreshTestimonials = async () => {
      try {
        const latest = await api.getTestimonials();
        if (active) setTestimonials(latest);
      } catch (error) {
        console.warn('Gagal memperbarui ulasan pelanggan:', error);
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') void refreshTestimonials();
    };

    const intervalId = window.setInterval(refreshTestimonials, 60_000);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    void refreshTestimonials();

    return () => {
      active = false;
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  // Compare list state
  const [compareList, setCompareList] = useState<Motor[]>([]);
  const [isCompareOpen, setIsCompareOpen] = useState<boolean>(false);

  // Interest Modal state
  const [isInterestOpen, setIsInterestOpen] = useState<boolean>(false);
  const [selectedMotorForInterest, setSelectedMotorForInterest] = useState<Motor | null>(null);
  const [dpSummary, setDpSummary] = useState<string>('');
  const [installmentSummary, setInstallmentSummary] = useState<string>('');

  // Simulator chosen motor state
  const [simulatorMotor, setSimulatorMotor] = useState<Motor | null>(null);

  // Admin CMS toggle state
  const [isAdminOpen, setIsAdminOpen] = useState<boolean>(isAdminRoute);
  const [colorMode, setColorMode] = useState<'light' | 'dark'>(() => {
    const savedMode = localStorage.getItem('hwa-color-mode');
    if (savedMode === 'light' || savedMode === 'dark') return savedMode;
    return 'light';
  });
  const currentPath = window.location.pathname.replace(/\/+$/, '') || '/';
  const directArticleSlug = currentPath.match(/^\/artikel\/([^/]+)$/)?.[1];
  const directArticle = articles.find((article) => article.slug === directArticleSlug && article.published);
  const directPromoSlug = currentPath.match(/^\/promo\/([^/]+)$/)?.[1];
  const directPromo = promos.find((promo) => getPromoSlug(promo, promos) === directPromoSlug);
  const hostname = window.location.hostname.toLocaleLowerCase('en-US').replace(/^www\./, '');
  const seoRootDomains = ['kreditmotorhonda.tech', 'kreditmotorhonda.id', 'solusikreditmotor.cloud'];
  const seoRootDomain = seoRootDomains.find((domain) => hostname === domain || hostname.endsWith(`.${domain}`));
  const subdomain = seoRootDomain && hostname !== seoRootDomain
    ? hostname.slice(0, -(seoRootDomain.length + 1))
    : '';
  const currentSeoOrigin = seoRootDomain ? `https://${hostname}` : window.location.origin;
  const rootSeoProfile = getSeoDomainHomeProfile(hostname);
  const homepageHeroSettings = currentPath === '/' && rootSeoProfile
    ? {
        ...settings,
        heroMainTitle: rootSeoProfile.heroMainTitle,
        heroTitleHighlight: rootSeoProfile.heroTitleHighlight,
        heroSubtitle: rootSeoProfile.heroSubtitle,
      }
    : settings;
  const hostSeoPage: SeoLandingPage | undefined = subdomain && !['www', 'wijaya'].includes(subdomain)
    ? settings.seoPages?.find((page) => page.subdomain === subdomain && (page.domainSuffix || 'kreditmotorhonda.tech') === seoRootDomain)
    : undefined;
  const isSalesCounterSite = Boolean(settings.seoPostHost && settings.seoPages?.some((page) => page.siteType === 'sales-counter'));
  const hostSeoPost = hostSeoPage ? findSeoLandingPost(hostSeoPage, currentPath) : undefined;
  const isNotFoundPage = !isAdminRoute
    && !directArticle
    && !directPromo
    && !hostSeoPage
    && ![
      '/',
      '/dealer-honda-bandung',
      '/kredit-motor-honda-bandung',
      '/simulasi-kredit-honda',
      '/harga-motor-honda-bandung',
      '/honda-beat-bandung',
      '/honda-scoopy-bandung',
      '/honda-vario-bandung',
      '/honda-pcx-bandung',
      '/honda-adv-bandung',
      '/honda-stylo-bandung',
      '/promo',
      '/kebijakan-privasi',
      '/dashboard',
    ].includes(currentPath);
  useEffect(() => {
    let hideTimeout: number | undefined;
    const showScrollbar = () => {
      document.documentElement.classList.add('scrollbar-visible');
      if (hideTimeout !== undefined) window.clearTimeout(hideTimeout);
      hideTimeout = window.setTimeout(() => {
        document.documentElement.classList.remove('scrollbar-visible');
      }, 1000);
    };

    window.addEventListener('scroll', showScrollbar, { passive: true });
    return () => {
      window.removeEventListener('scroll', showScrollbar);
      if (hideTimeout !== undefined) window.clearTimeout(hideTimeout);
      document.documentElement.classList.remove('scrollbar-visible');
    };
  }, []);

  useEffect(() => {
    if (isAdminRoute || currentPath.startsWith('/admin')) return;

    try {
      const sessionKey = 'hwa-visitor-session';
      let sessionId = sessionStorage.getItem(sessionKey);
      if (!sessionId) {
        sessionId = typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `visit_${Date.now()}_${Math.random().toString(36).slice(2)}`;
        sessionStorage.setItem(sessionKey, sessionId);
      }

      let source = 'Direct';
      if (document.referrer) {
        const referrerHost = new URL(document.referrer).hostname.toLowerCase();
        if (/google\.|bing\.|yahoo\.|duckduckgo\./.test(referrerHost)) source = 'Organik Search';
        else if (/facebook\.|instagram\.|tiktok\.|youtube\.|x\.com$|twitter\.|linkedin\./.test(referrerHost)) source = 'Social Media';
        else if (referrerHost !== window.location.hostname.toLowerCase()) source = 'Referral';
      }

      void api.trackVisitor(sessionId, currentPath, source).catch(() => undefined);
    } catch {
      // Analytics should never interrupt page navigation.
    }
  }, [currentPath, isAdminRoute]);

  useEffect(() => {
    if (isAdminRoute) return;
    const handleSettingsUpdated = (event: StorageEvent) => {
      if (event.key === 'hwa-settings-updated-at') void loadData();
    };
    window.addEventListener('storage', handleSettingsUpdated);
    return () => window.removeEventListener('storage', handleSettingsUpdated);
  }, [isAdminRoute]);

  // Fetch initial data from dynamic database
  const loadData = async () => {
    try {
      const [settingsData, motorsData, promosData, articlesData, testiData, manifestoData, priceListData] = await Promise.all([
        api.getSettings().catch(() => null),
        api.getMotors().catch(() => null),
        api.getPromos().catch(() => []),
        api.getArticles().catch(() => []),
        api.getTestimonials().catch(() => []),
        api.getManifesto().catch(() => []),
        api.getFifPriceList().catch(() => DEFAULT_FIF_PRICE_LIST),
      ]);

      setFifPriceList(priceListData);
      if (settingsData && settingsData.name) {
        setSettings(settingsData);
      }
      if (motorsData) {
        setMotors(motorsData.map((motor) => normalizeMotorOtrPrice(motor, priceListData)));
      }
      if (promosData && promosData.length > 0) {
        setPromos(promosData);
      }
      setArticles(articlesData);
      if (testiData && testiData.length > 0) {
        setTestimonials(testiData.filter((item) => item.approved !== false));
      }
      if (manifestoData && manifestoData.length > 0) {
        setManifesto(manifestoData);
      }
    } catch (err) {
      console.error('Error fetching data from API:', err);
    } finally {
      setLoading(false);
    }
  };

  // SSR data can be cached or berasal dari database katalog lama. Always
  // refresh settings from the API so a newly selected website template wins
  // over the fallback/default template after navigation or deployment.
  useEffect(() => {
    if (isAdminRoute) return;
    let active = true;
    void api.getSettings().then((settingsData) => {
      if (active && settingsData?.name) setSettings(settingsData);
    }).catch(() => undefined);
    return () => {
      active = false;
    };
  }, [isAdminRoute]);

  useEffect(() => {
    if (isAdminRoute) {
      void loadData();
      return;
    }
    if (initialData) return;

    let isCurrent = true;
    let idleCallbackId: number | undefined;
    let timeoutId: number | undefined;
    const idleWindow = window as Window & {
      requestIdleCallback?: (callback: () => void, options?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    const loadSecondaryData = async () => {
      try {
        const [motorsData, promosData, articlesData, testiData, manifestoData, priceListData] = await Promise.all([
          api.getMotors().catch(() => null),
          api.getPromos().catch(() => []),
          api.getArticles().catch(() => []),
          api.getTestimonials().catch(() => []),
          api.getManifesto().catch(() => []),
          api.getFifPriceList().catch(() => DEFAULT_FIF_PRICE_LIST),
        ]);
        if (!isCurrent) return;

        setFifPriceList(priceListData);
        if (motorsData) {
          setMotors(motorsData.map((motor) => normalizeMotorOtrPrice(motor, priceListData)));
        }
        if (promosData.length > 0) setPromos(promosData);
        setArticles(articlesData);
        if (testiData.length > 0) setTestimonials(testiData.filter((item) => item.approved !== false));
        if (manifestoData.length > 0) setManifesto(manifestoData);
      } catch (err) {
        console.error('Error fetching secondary data from API:', err);
      }
    };

    const loadInitialSettings = async () => {
      try {
        if (!initialSettings?.name) {
          const settingsData = await api.getSettings().catch(() => null);
          if (isCurrent && settingsData?.name) setSettings(settingsData);
        }
      } catch (err) {
        console.error('Error fetching initial settings from API:', err);
      } finally {
        if (isCurrent) setLoading(false);
      }

      if (!isCurrent) return;
      if (idleWindow.requestIdleCallback) {
        idleCallbackId = idleWindow.requestIdleCallback(() => void loadSecondaryData(), { timeout: 1500 });
      } else {
        timeoutId = window.setTimeout(() => void loadSecondaryData(), 800);
      }
    };

    void loadInitialSettings();
    return () => {
      isCurrent = false;
      if (idleCallbackId !== undefined) idleWindow.cancelIdleCallback?.(idleCallbackId);
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
    };
  }, []);

  useEffect(() => {
    if (isAdminOpen) return;

    let isCurrent = true;
    const refreshCatalog = async () => {
      try {
        const [motorsData, priceListData] = await Promise.all([
          api.getMotors(),
          api.getFifPriceList().catch(() => DEFAULT_FIF_PRICE_LIST),
        ]);
        if (!isCurrent) return;

        setFifPriceList(priceListData);
        setMotors(motorsData.map((motor) => normalizeMotorOtrPrice(motor, priceListData)));
      } catch (err) {
        console.error('Failed to refresh shared catalog:', err);
      }
    };
    const refreshWhenVisible = () => {
      if (document.visibilityState === 'visible') void refreshCatalog();
    };

    const intervalId = window.setInterval(refreshWhenVisible, 30_000);
    document.addEventListener('visibilitychange', refreshWhenVisible);
    refreshWhenVisible();

    return () => {
      isCurrent = false;
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', refreshWhenVisible);
    };
  }, [isAdminOpen]);

  useEffect(() => {
    const handleAdminSettingsUpdate = (event: Event) => {
      const detail = (event as CustomEvent<DealerSettings>).detail;
      if (!detail) return;

      setSettings((currentSettings) => {
        const mergedCustomization = detail.customization && currentSettings.customization
          ? { ...currentSettings.customization, ...detail.customization }
          : detail.customization || currentSettings.customization;

        return {
          ...currentSettings,
          ...detail,
          customization: mergedCustomization,
        };
      });
    };

    window.addEventListener('hwa-admin-settings-update', handleAdminSettingsUpdate);
    return () => window.removeEventListener('hwa-admin-settings-update', handleAdminSettingsUpdate);
  }, []);


  useEffect(() => {
    if (isAdminRoute || /bot|crawler|spider|slurp/i.test(navigator.userAgent)) return;

    const articlePath = currentPath.match(/^\/artikel\/([^/]+)\/?$/i);
    const sessionKey = 'hwa-visitor-session';
    let sessionId = sessionStorage.getItem(sessionKey);
    if (!sessionId) {
      sessionId = typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `visit_${Date.now()}_${Math.random().toString(36).slice(2)}`;
      sessionStorage.setItem(sessionKey, sessionId);
    }

    const articleSlug = articlePath?.[1].toLocaleLowerCase('id-ID');
    const trackedKey = articleSlug
      ? `hwa-article-read-tracked:${sessionId}:${articleSlug}`
      : `hwa-visitor-tracked:${sessionId}`;
    if (sessionStorage.getItem(trackedKey)) return;

    let timeoutId: number | undefined;
    const track = () => {
      sessionStorage.setItem(trackedKey, 'pending');
      const request = articleSlug
        ? api.trackArticleRead(sessionId, currentPath)
        : api.trackVisitor(sessionId, window.location.pathname);
      void request
        .then(() => sessionStorage.setItem(trackedKey, 'done'))
        .catch(() => sessionStorage.removeItem(trackedKey));
    };
    const scheduleTracking = () => {
      timeoutId = window.setTimeout(track, 5000);
    };

    if (document.readyState === 'complete') scheduleTracking();
    else window.addEventListener('load', scheduleTracking, { once: true });
    return () => {
      window.removeEventListener('load', scheduleTracking);
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
    };
  }, [currentPath, isAdminRoute]);

  useEffect(() => {
    if (isAdminRoute) return;

    const handleWhatsAppClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const link = target.closest<HTMLAnchorElement>('a[href]');
      if (!link) return;

      let destination: URL;
      try {
        destination = new URL(link.href);
      } catch {
        return;
      }
      if (!['wa.me', 'api.whatsapp.com'].includes(destination.hostname.toLowerCase())) return;

      const section = link.closest<HTMLElement>('nav, header, footer, section, [role="region"]');
      const heading = section?.querySelector<HTMLElement>('h1, h2, h3')?.innerText.trim();
      const area = section?.getAttribute('aria-label') || heading || section?.tagName;
      const label = link.getAttribute('aria-label') || link.title || link.innerText.trim() || 'WhatsApp';
      trackWhatsAppClick(area ? `${area} / ${label}` : label, isSalesCounterSite);
    };

    document.addEventListener('click', handleWhatsAppClick, true);
    return () => document.removeEventListener('click', handleWhatsAppClick, true);
  }, [isAdminRoute, isSalesCounterSite]);

  useEffect(() => {
    localStorage.setItem('hwa-color-mode', colorMode);
    document.documentElement.dataset.colorMode = colorMode;
    document.documentElement.style.colorScheme = colorMode;
    const themeColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (themeColor) themeColor.content = colorMode === 'light' ? '#F7FAFF' : '#07111F';
  }, [colorMode]);

  useEffect(() => {
    if (isAdminOpen) return;

    const landingSeo = {
      '/promo': {
        title: 'Promo Motor Honda Bandung | Kredit & Penawaran',
        description: 'Jelajahi promo motor Honda di Bandung, baca rincian penawaran dan syaratnya, lalu konsultasikan pilihan kredit dengan tim dealer.',
        keywords: 'promo motor Honda Bandung, promo kredit motor Honda Bandung, penawaran motor Honda',
      },
      '/kebijakan-privasi': {
        title: 'Kebijakan Privasi | PT Wijaya Abadi Mulia',
        description: 'Informasi tentang data yang dikumpulkan, penggunaan, penyimpanan, dan permintaan penghapusan data pelanggan.',
        keywords: 'kebijakan privasi, privasi pelanggan, PT Wijaya Abadi Mulia',
      },
      '/dealer-honda-bandung': {
        title: 'Dealer Honda Bandung | Promo & Kredit Terbaik',
        description:
          'Temukan dealer Honda Bandung resmi dengan katalog terbaru, simulasi kredit, dan promo motor Honda paling menarik untuk kebutuhan harian maupun keluarga.',
        keywords:
          'dealer Honda Bandung, dealer motor Honda Bandung, dealer Honda resmi Bandung, kredit motor Honda Bandung',
      },
      '/kredit-motor-honda-bandung': {
        title: 'Kredit Motor Honda Bandung | DP Ringan & Tenor Fleksibel',
        description:
          'Cek simulasi kredit motor Honda Bandung dengan tenor fleksibel, DP ringan, dan estimasi angsuran yang sesuai kebutuhan Anda.',
        keywords:
          'kredit motor Honda Bandung, cicilan motor Honda, DP motor Honda, tenor motor Honda Bandung',
      },
      '/simulasi-kredit-honda': {
        title: 'Simulasi Kredit Honda | Hitung DP & Cicilan Anda',
        description:
          'Hitung simulasi kredit Honda dengan cepat. Cek estimasi DP, tenor, dan angsuran motor pilihan Anda sebelum datang ke dealer.',
        keywords:
          'simulasi kredit Honda, hitung cicilan motor Honda, kredit Honda Bandung, simulasi DP motor',
      },
      '/harga-motor-honda-bandung': {
        title: 'Harga Motor Honda Bandung | Promo & OTR Terbaru',
        description:
          'Lihat harga motor Honda Bandung terbaru untuk Beat, Scoopy, Vario, PCX, dan ADV. Cek promo, harga OTR, dan pilihan terbaik sesuai kebutuhan Anda.',
        keywords:
          'harga motor Honda Bandung, harga OTR Honda Bandung, promo motor Honda, daftar harga motor Honda',
      },
      '/honda-vario-bandung': {
        title: 'Honda Vario Bandung | Spesifikasi & Promo Terbaru',
        description:
          'Cek Honda Vario Bandung dengan spesifikasi, harga, dan simulasi kredit terbaru. Pilihan motor matik yang praktis dan stylish untuk aktivitas harian.',
        keywords:
          'Honda Vario Bandung, harga Honda Vario, kredit Honda Vario, spesifikasi Vario Bandung',
      },
      '/honda-beat-bandung': {
        title: 'Honda Beat Bandung | Harga & Simulasi Kredit',
        description:
          'Cari Honda Beat di Bandung? Lihat pilihan unit, cek harga terbaru, dan konsultasikan simulasi kredit dengan sales Honda Wijaya Abadi.',
        keywords: 'Honda Beat Bandung, harga Honda Beat, kredit Honda Beat Bandung, cicilan Honda Beat',
      },
      '/honda-scoopy-bandung': {
        title: 'Honda Scoopy Bandung | Harga & Simulasi Kredit',
        description:
          'Temukan Honda Scoopy di Bandung. Konsultasikan pilihan varian, harga terbaru, promo, dan simulasi kredit melalui WhatsApp.',
        keywords: 'Honda Scoopy Bandung, harga Honda Scoopy, kredit Honda Scoopy Bandung, cicilan Scoopy',
      },
      '/honda-pcx-bandung': {
        title: 'Honda PCX Bandung | Harga & Simulasi Kredit',
        description:
          'Lihat pilihan Honda PCX di Bandung dan konsultasikan harga, ketersediaan unit, promo, serta simulasi kredit terbaru.',
        keywords: 'Honda PCX Bandung, harga Honda PCX, kredit Honda PCX Bandung, cicilan Honda PCX',
      },
      '/honda-adv-bandung': {
        title: 'Honda ADV Bandung | Harga & Simulasi Kredit',
        description:
          'Cari Honda ADV di Bandung? Tanyakan ketersediaan unit, harga terbaru, promo, dan pilihan simulasi kredit kepada sales kami.',
        keywords: 'Honda ADV Bandung, harga Honda ADV, kredit Honda ADV Bandung, cicilan Honda ADV',
      },
      '/honda-stylo-bandung': {
        title: 'Honda Stylo Bandung | Harga & Simulasi Kredit',
        description:
          'Cari Honda Stylo di Bandung? Cek harga, pilihan varian, promo, DP, dan simulasi kredit bersama dealer Honda Wijaya Abadi.',
        keywords: 'Honda Stylo Bandung, harga Honda Stylo, kredit Honda Stylo Bandung, cicilan Honda Stylo',
      },
    } as const;

    const activeLandingSeo = landingSeo[currentPath as keyof typeof landingSeo];
    const articleSlug = currentPath.match(/^\/artikel\/([^/]+)$/)?.[1];
    const activeArticle = articles.find((article) => article.slug === articleSlug && article.published);
    const activePromoSlug = currentPath.match(/^\/promo\/([^/]+)$/)?.[1];
    const activePromo = promos.find((promo) => getPromoSlug(promo, promos) === activePromoSlug);
    const activePromoSeo = activePromo ? generatePromoSeoMetadata(activePromo, settings.name) : undefined;
    const configuredSeoTitle = settings.seoTitle?.trim();
    const configuredSeoDescription = settings.seoDescription?.trim();
    const configuredSeoKeywords = settings.seoKeywords?.trim();
    const isKreditMotorIdHomepage = currentPath === '/' && hostname === 'kreditmotorhonda.id';
    const homepageSeoTitle = isKreditMotorIdHomepage
      ? rootSeoProfile?.title
      : currentPath === '/' && rootSeoProfile && configuredSeoTitle === DEFAULT_SEO_TITLE
        ? undefined
        : configuredSeoTitle;
    const homepageSeoDescription = isKreditMotorIdHomepage
      ? rootSeoProfile?.description
      : currentPath === '/' && rootSeoProfile && configuredSeoDescription === DEFAULT_SEO_DESCRIPTION
        ? undefined
        : configuredSeoDescription;
    const homepageSeoKeywords = isKreditMotorIdHomepage
      ? rootSeoProfile?.keywords
      : currentPath === '/' && rootSeoProfile && configuredSeoKeywords === DEFAULT_SEO_KEYWORDS
        ? undefined
        : configuredSeoKeywords;
    const promoSeo = currentPath === '/promo' && hostname === 'kreditmotorhonda.id'
      ? rootSeoProfile
      : undefined;
    const rawTitle = activePromoSeo
      ? activePromoSeo.title
      : currentPath === '/kebijakan-privasi'
        ? activeLandingSeo?.title || 'Kebijakan Privasi | PT Wijaya Abadi Mulia'
      : hostSeoPost && hostSeoPost.id !== hostSeoPage?.id
      ? hostSeoPost.title
      : activeArticle
        ? `${activeArticle.title} | ${settings.name || 'Honda Wijaya Abadi'}`
        : promoSeo?.promoTitle || hostSeoPage?.seoTitle?.trim() || activeLandingSeo?.title || homepageSeoTitle
          || (currentPath === '/' ? rootSeoProfile?.title : undefined) || DEFAULT_SEO_TITLE;
    const title = fitSeoTitle(rawTitle);
    const rawDescription = isNotFoundPage
      ? 'Halaman yang Anda cari tidak tersedia. Kembali ke beranda Honda Wijaya Abadi Mulia Motor.'
      : currentPath === '/kebijakan-privasi'
        ? activeLandingSeo?.description || 'Informasi privasi pelanggan PT Wijaya Abadi Mulia.'
      : activePromoSeo?.description
        || promoSeo?.promoDescription
        || (hostSeoPost && hostSeoPost.id !== hostSeoPage?.id
          ? hostSeoPost.content.trim().slice(0, 160)
          : activeArticle
            ? activeArticle.excerpt || activeArticle.content.trim().slice(0, 160)
            : hostSeoPage?.seoDescription?.trim() || activeLandingSeo?.description || homepageSeoDescription
              || (currentPath === '/' ? rootSeoProfile?.description : undefined) || DEFAULT_SEO_DESCRIPTION);
    const description = fitSeoDescription(rawDescription);
    const keywords = activePromoSeo?.keywords || (activeArticle
      ? [activeArticle.title, activeArticle.category, settings.seoKeywords].filter(Boolean).join(', ')
      : currentPath === '/kebijakan-privasi'
        ? activeLandingSeo?.keywords || DEFAULT_SEO_KEYWORDS
      : promoSeo?.promoKeywords || hostSeoPage?.seoKeywords?.trim() || activeLandingSeo?.keywords || homepageSeoKeywords
        || (currentPath === '/' ? rootSeoProfile?.keywords : undefined) || DEFAULT_SEO_KEYWORDS);
    const canonicalPath = currentPath === '/' ? '/' : `${currentPath}/`;
    const canonicalUrl = activePromo
        ? `${currentSeoOrigin}/promo/${encodeURIComponent(getPromoSlug(activePromo, promos))}/`
      : currentPath === '/promo'
        ? `${currentSeoOrigin}/promo/`
      : currentPath === '/kebijakan-privasi'
        ? `${currentSeoOrigin}/kebijakan-privasi/`
      : hostSeoPage
        ? `${currentSeoOrigin}${hostSeoPost ? getSeoLandingPostPath(hostSeoPage, hostSeoPost) : '/'}`
      : seoRootDomain
        ? `${currentSeoOrigin}${canonicalPath}`
        : settings.seoCanonicalUrl?.trim() || DEFAULT_SEO_CANONICAL_URL;
    const pageTitle = isNotFoundPage ? 'Halaman Tidak Ditemukan | Honda Wijaya Abadi' : title;
    const robots = isNotFoundPage
      ? 'noindex, follow'
      : hostSeoPage?.seoRobots?.trim() || settings.seoRobots?.trim() || DEFAULT_SEO_ROBOTS;
    document.title = pageTitle;

    const setMeta = (attribute: 'name' | 'property', key: string, content: string) => {
      let meta = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute(attribute, key);
        document.head.appendChild(meta);
      }
      meta.content = content;
    };

    setMeta('name', 'description', description);
    setMeta('name', 'keywords', keywords);
    setMeta('name', 'robots', robots);
    setMeta('property', 'og:title', pageTitle);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:type', activeArticle ? 'article' : 'website');
    setMeta('property', 'og:url', canonicalUrl);
    setMeta('name', 'twitter:title', pageTitle);
    setMeta('name', 'twitter:description', description);
    const pageImage = activeArticle
      ? activeArticle.images?.[0] || activeArticle.image
      : activePromo?.images?.[0];
    const socialImageUrl = pageImage
      ? /^https?:\/\//i.test(pageImage)
        ? pageImage
        : new URL(pageImage, `${currentSeoOrigin}/`).href
      : new URL('/uploads/og-image.jpg', `${currentSeoOrigin}/`).href;
    setMeta('property', 'og:image', socialImageUrl);
    setMeta('name', 'twitter:image', socialImageUrl);

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;
  }, [isAdminOpen, articles, promos, settings.name, settings.seoCanonicalUrl, settings.seoDescription, settings.seoKeywords, settings.seoRobots, settings.seoTitle, currentPath, currentSeoOrigin, seoRootDomain, hostSeoPage, hostSeoPost, isNotFoundPage]);

  // Comparison toggle handler
  const handleToggleCompare = (motor: Motor) => {
    setCompareList((prev) => {
      const exists = prev.some((m) => m.id === motor.id);
      if (exists) {
        return prev.filter((m) => m.id !== motor.id);
      } else {
        if (prev.length >= 4) {
          alert('Maksimal membandingkan 4 motor sekaligus.');
          return prev;
        }
        return [...prev, motor];
      }
    });
  };

  const handleOpenSimulator = (motor?: Motor) => {
    if (motor) {
      setSimulatorMotor(motor);
    }
    const elem = document.getElementById('simulasi');
    if (elem) {
      elem.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleOpenInterest = (motor?: Motor) => {
    setSelectedMotorForInterest(motor || motors[0] || null);
    setDpSummary('');
    setInstallmentSummary('');
    setIsInterestOpen(true);
  };

  const handleApplyFromSimulator = (
    motor: Motor,
    dpText: string,
    installmentText: string
  ) => {
    setSelectedMotorForInterest(motor);
    setDpSummary(dpText);
    setInstallmentSummary(installmentText);
    setIsInterestOpen(true);
  };

  const handleAddTestimonial = async (data: Partial<Testimonial>, files: File[]) => {
    const media: NonNullable<Testimonial['media']> = [];
    for (const file of files) {
      media.push(await api.uploadTestimonialMedia(file));
    }
    const created = await api.createTestimonial({ ...data, media });
    setTestimonials((previous) => [created, ...previous].filter((item) => item.approved !== false));
  };

  const templateClass = `website-template-${settings.websiteTemplate || 'classic'}`;
  const isWijayaEnerjik = settings.websiteTemplate === 'wijaya-enerjik';
  const isWijayaAbadiModern = settings.websiteTemplate === 'wijaya-abadi-modern';
  const isWijayaSport = settings.websiteTemplate === 'wijaya-sport';
  const isTokyoRacingEdition = settings.websiteTemplate === 'honda-tokyo-racing-edition';
  const isNovemberEdition = settings.websiteTemplate === 'astra-honda-november-edition';
  const isElectricFlameEdition = settings.websiteTemplate === 'astra-honda-electric-flame-edition';
  const usesAstraHondaHero = settings.websiteTemplate === 'astra-honda-red-white' || isWijayaEnerjik || isWijayaSport || isWijayaAbadiModern || isTokyoRacingEdition || isNovemberEdition || isElectricFlameEdition;
  const campaignHeroContent = isWijayaSport ? {
    badge: settings.heroBadge || 'KREDIT MOTOR HONDA • BANDUNG',
    headline: settings.heroMainTitle || 'Kredit Motor Honda',
    highlight: settings.heroTitleHighlight || 'Bandung',
    subtitle: settings.heroSubtitle || 'Jelajahi katalog motor, cek harga OTR dan estimasi kredit, lalu konfirmasikan ketersediaan unit serta ketentuan terbaru dengan tim sales.',
  } : isWijayaEnerjik ? {
    badge: settings.heroBadge || 'HONDA MOTORCYCLE',
    headline: settings.heroMainTitle || 'Satu Klik Dapat',
    highlight: settings.heroTitleHighlight || 'Sepeda Motor Impian!',
    subtitle: settings.heroSubtitle || 'Bersama Honda Wijaya Abadi, wujudkan impian Anda memiliki motor Honda dengan mudah dan cepat.',
  } : isWijayaAbadiModern ? {
    badge: settings.heroBadge || 'DEALER HONDA RESMI • BANDUNG',
    headline: settings.heroMainTitle || 'Temukan Motor Honda',
    highlight: settings.heroTitleHighlight || 'Pilihan Anda',
    subtitle: settings.heroSubtitle || 'Katalog lengkap, harga transparan, promo terkini, dan simulasi kredit mudah untuk pembelian motor Honda di Bandung dan sekitarnya.',
  } : isTokyoRacingEdition ? {
    badge: settings.heroBadge || 'TOKYO RACING & STREETWEAR CREDIT 2026',
    headline: settings.heroMainTitle || 'STREET RIDE.',
    highlight: settings.heroTitleHighlight || 'LOW DP. NO DRAMA.',
    subtitle: settings.heroSubtitle,
  } : isNovemberEdition ? {
    badge: settings.heroBadge || 'PROMO NOVEMBER WARM RIDE EDITION 2026',
    headline: settings.heroMainTitle || 'Nikmati Perjalanan Musim Hujan',
    highlight: settings.heroTitleHighlight || 'Dengan Kredit Motor Honda',
    subtitle: settings.heroSubtitle,
  } : isElectricFlameEdition ? {
    badge: settings.heroBadge || 'PROMO SPESIAL HUJAN NOVEMBER 2026',
    headline: settings.heroMainTitle || 'KREDIT MOTOR',
    highlight: settings.heroTitleHighlight || 'HONDA DP MURAH',
    subtitle: settings.heroSubtitle,
  } : undefined;
  const customization = settings.customization || {};
  const templatePalette = settings.websiteTemplate === 'honda-wijaya'
    ? HONDA_WIJAYA_COLOR_PALETTES[colorMode]
    : isWijayaEnerjik
      ? WIJAYA_ENERJIK_COLOR_PALETTES[colorMode]
      : isWijayaSport
        ? WIJAYA_SPORT_COLOR_PALETTES[colorMode]
        : {};
  const activePalette = { ...customization, ...templatePalette, ...customization.colorPalettes?.[colorMode] };
  const landingPages = {
    '/dealer-honda-bandung': {
      label: 'Dealer Honda Bandung',
      eyeBrow: 'Dealer Honda Bandung',
      headline: 'Dealer Honda Bandung Resmi',
      subHeadline:
        'Dapatkan motor Honda terbaru, promo menarik, dan konsultasi kredit yang transparan dari showroom yang sudah dipercaya di Bandung.',
      bullets: [
        'Stok motor Honda terbaru dan lengkap',
        'Promo kendaraan, DP ringan, dan tenor fleksibel',
        'Tim sales responsif untuk kebutuhan harian Anda',
      ],
      stats: [
        { value: '500+', label: 'Unit siap jual' },
        { value: '24/7', label: 'Konsultasi WhatsApp' },
        { value: '100%', label: 'Transparan' },
      ],
      faq: [
        'Apakah bisa konsultasi tanpa datang showroom?',
        'Bagaimana cara menghitung simulasi kredit?',
        'Apakah tersedia promo khusus untuk pembelian cash dan kredit?',
      ],
    },
    '/kredit-motor-honda-bandung': {
      label: 'Kredit Motor Honda Bandung',
      eyeBrow: 'Kredit Motor Honda',
      headline: 'Kredit Motor Honda Bandung',
      subHeadline:
        'Pilih motor impian Anda, sesuaikan tenor, dan dapatkan estimasi cicilan yang realistis untuk kebutuhan keluarga dan aktivitas harian.',
      bullets: [
        'Cicilan ringan sesuai budget Anda',
        'Pilihan tenor mulai dari 11 sampai 35 bulan',
        'Estimasi transparan tanpa biaya tersembunyi',
      ],
      stats: [
        { value: 'DP mulai', label: '10%' },
        { value: 'Tenor', label: '11–35 Bulan' },
        { value: 'Siap', label: 'Konsultasi' },
      ],
      faq: [
        'Bagaimana cara menghitung angsuran motor?',
        'Apakah ada biaya tambahan di luar DP dan angsuran?',
        'Bisakah saya memilih motor sesuai budget?',
      ],
    },
    '/simulasi-kredit-honda': {
      label: 'Simulasi Kredit Honda',
      eyeBrow: 'Simulasi Kredit',
      headline: 'Simulasi Kredit Motor Honda',
      subHeadline:
        'Gunakan kalkulator kredit untuk membandingkan angsuran pada beberapa tenor dan keputusan pembelian menjadi lebih cepat, tepat, dan aman.',
      bullets: [
        'Estimasi DP dan angsuran real-time',
        'Tersedia pilihan tenor sesuai budget',
        'Cocok untuk motor Beat, Scoopy, Vario, PCX, dan ADV',
      ],
      stats: [
        { value: '1 menit', label: 'Estimasi cepat' },
        { value: 'Multi', label: 'Pilihan tenor' },
        { value: '0 ribet', label: 'Tanpa daftar panjang' },
      ],
      faq: [
        'Apakah hasil simulasi ini final?',
        'Bisakah saya membandingkan beberapa motor?',
        'Apakah saya tetap bisa minta bantuan sales?',
      ],
    },
    '/harga-motor-honda-bandung': {
      label: 'Harga Motor Honda Bandung',
      eyeBrow: 'Harga Motor Honda',
      headline: 'Harga Motor Honda Bandung',
      subHeadline:
        'Bandingkan model motor Honda yang paling sesuai untuk kebutuhan sehari-hari, perjalanan jauh, hingga gaya hidup modern Anda.',
      bullets: [
        'Daftar harga terbaru dan akurat',
        'Pilihan model sesuai kebutuhan',
        'Cek promo sebelum keputusan pembelian',
      ],
      stats: [
        { value: 'Smart', label: 'Pilih model' },
        { value: 'Ter-update', label: 'Harga terbaru' },
        { value: 'Fleksibel', label: 'Pilihan kredit' },
      ],
      faq: [
        'Apakah harga sudah termasuk biaya administrasi?',
        'Apakah harga bisa berubah tergantung promo?',
        'Bagaimana jika saya ingin bandingkan model?',
      ],
    },
    '/honda-vario-bandung': {
      label: 'Honda Vario Bandung',
      eyeBrow: 'Honda Vario',
      headline: 'Honda Vario Bandung',
      subHeadline:
        'Nikmati teknologi canggih, fitur modern, dan proses kredit yang mudah untuk memulai pengalaman berkendara baru bersama Honda Vario.',
      bullets: [
        'Ramah untuk kebutuhan harian',
        'Desain sporty dan modern',
        'Tersedia simulasi kredit yang jelas',
      ],
      stats: [
        { value: 'Vario', label: 'Pilihan terbaik' },
        { value: 'Cocok', label: 'Harian' },
        { value: 'Promo', label: 'Terbaru' },
      ],
      faq: [
        'Jenis Vario apa yang paling cocok untuk harian?',
        'Apakah tersedia dp ringan untuk Vario?',
        'Bisakah saya mendapatkan bantuan kredit?',
      ],
    },
    '/honda-beat-bandung': {
      label: 'Honda Beat Bandung',
      eyeBrow: 'Honda Beat',
      headline: 'Honda Beat Bandung',
      subHeadline:
        'Konsultasikan varian, ketersediaan, harga terbaru, dan simulasi kredit Honda Beat langsung dengan tim sales.',
      bullets: ['Tanyakan ketersediaan varian', 'Minta rincian harga terbaru', 'Bandingkan pilihan kredit'],
      stats: [
        { value: 'Honda Beat', label: 'Pilihan motor matik' },
        { value: 'Harga', label: 'Konfirmasi terbaru' },
        { value: 'Kredit', label: 'Simulasi tersedia' },
      ],
      faq: [
        'Bagaimana cara mengetahui varian Honda Beat yang tersedia?',
        'Apakah harga Honda Beat bisa berbeda menurut tipe?',
        'Bagaimana cara meminta simulasi kredit Honda Beat?',
      ],
    },
    '/honda-scoopy-bandung': {
      label: 'Honda Scoopy Bandung',
      eyeBrow: 'Honda Scoopy',
      headline: 'Honda Scoopy Bandung',
      subHeadline:
        'Tanyakan pilihan warna dan varian, harga terbaru, ketersediaan unit, serta opsi kredit sebelum berkunjung ke dealer.',
      bullets: ['Konfirmasi varian dan warna', 'Tanyakan stok unit terbaru', 'Konsultasi harga dan kredit'],
      stats: [
        { value: 'Honda Scoopy', label: 'Pilihan bergaya' },
        { value: 'Unit', label: 'Cek ketersediaan' },
        { value: 'Kredit', label: 'Simulasi tersedia' },
      ],
      faq: [
        'Bagaimana mengecek warna Scoopy yang tersedia?',
        'Apakah harga Scoopy berbeda untuk setiap varian?',
        'Bisakah saya meminta simulasi kredit sebelum datang?',
      ],
    },
    '/honda-pcx-bandung': {
      label: 'Honda PCX Bandung',
      eyeBrow: 'Honda PCX',
      headline: 'Honda PCX Bandung',
      subHeadline:
        'Hubungi sales untuk memeriksa pilihan varian, harga terbaru, ketersediaan unit, dan simulasi pembiayaan Honda PCX.',
      bullets: ['Tanyakan pilihan varian', 'Konfirmasi harga dan ketersediaan', 'Bandingkan simulasi pembiayaan'],
      stats: [
        { value: 'Honda PCX', label: 'Pilihan skutik' },
        { value: 'Harga', label: 'Konfirmasi terbaru' },
        { value: 'Kredit', label: 'Simulasi tersedia' },
      ],
      faq: [
        'Varian Honda PCX apa yang tersedia?',
        'Bagaimana cara mengecek harga Honda PCX terbaru?',
        'Apakah tersedia simulasi kredit Honda PCX?',
      ],
    },
    '/honda-adv-bandung': {
      label: 'Honda ADV Bandung',
      eyeBrow: 'Honda ADV',
      headline: 'Honda ADV Bandung',
      subHeadline:
        'Tanyakan harga terbaru, ketersediaan Honda ADV, promo yang sedang berlaku, dan simulasi kredit yang sesuai rencana Anda.',
      bullets: ['Konfirmasi tipe dan stok', 'Tanyakan promo yang berlaku', 'Konsultasi simulasi kredit'],
      stats: [
        { value: 'Honda ADV', label: 'Pilihan skutik petualang' },
        { value: 'Unit', label: 'Cek ketersediaan' },
        { value: 'Kredit', label: 'Simulasi tersedia' },
      ],
      faq: [
        'Bagaimana cara mengecek ketersediaan Honda ADV?',
        'Apakah promo Honda ADV selalu sama?',
        'Bagaimana mendapatkan simulasi kredit Honda ADV?',
      ],
    },
  } as const;
  const activeLandingPage = landingPages[currentPath as keyof typeof landingPages] || (hostSeoPage ? {
    label: hostSeoPost?.title || hostSeoPage.seoTitle || hostSeoPage.title,
    eyeBrow: hostSeoPost?.title || hostSeoPage.seoTitle || hostSeoPage.title,
    headline: hostSeoPost?.title || hostSeoPage.seoTitle || hostSeoPage.title,
    subHeadline: hostSeoPost?.content.slice(0, 180) || hostSeoPage.seoDescription || hostSeoPage.content.slice(0, 180),
    bullets: [],
    stats: [],
    faq: [],
  } : undefined);
  const parsedThemeBackgroundZoom = Number(customization.themeBackgroundZoom ?? 100);
  const themeBackgroundZoom = Number.isFinite(parsedThemeBackgroundZoom)
    ? Math.max(50, Math.min(200, parsedThemeBackgroundZoom))
    : 100;
  const customizationStyle = {
    '--custom-primary': activePalette.primaryColor || undefined,
    '--custom-secondary': activePalette.secondaryColor || undefined,
    '--custom-accent': activePalette.accentColor || undefined,
    '--custom-bg': activePalette.backgroundColor || undefined,
    '--custom-panel': activePalette.panelColor || undefined,
    '--custom-card': activePalette.cardColor || undefined,
    '--custom-elevated': activePalette.elevatedColor || undefined,
    '--custom-border': activePalette.borderColor || undefined,
    '--custom-text': activePalette.textColor || undefined,
    '--custom-muted': activePalette.mutedColor || undefined,
    '--theme-background-image': customization.themeBackgroundImage
      ? `url("${responsiveUploadImageUrl(customization.themeBackgroundImage, 1280).replace(/"/g, '\\"')}")`
      : undefined,
    '--theme-background-position': customization.themeBackgroundPosition
      ? `${Math.max(0, Math.min(100, customization.themeBackgroundPosition.x))}% ${Math.max(0, Math.min(100, customization.themeBackgroundPosition.y))}%`
      : undefined,
    '--theme-background-size': themeBackgroundZoom === 100 ? 'cover' : `${themeBackgroundZoom}% auto`,
    '--category-card-height': `${Math.max(80, Math.min(180, Number(settings.motorCategorySize) || 112))}px`,
  } as React.CSSProperties;
  const customizationClass = `site-font-${activePalette.font || 'jakarta'} hero-align-${customization.heroAlignment || 'left'} card-radius-${customization.cardRadius || 'round'} site-mode-${colorMode}`;
  const gradientMotionClass = settings.websiteTemplate === 'mulia-cerah' && customization.themeBackgroundAnimation !== false
    ? 'mulia-gradient-motion'
    : '';
  const floatingWaUrl = createWhatsAppUrl(settings.phone,
    'Halo Sales Honda Wijaya Abadi, saya ingin bertanya tentang stok motor dan promo terbaru.'
  );
  const configuredCategories = Array.isArray(settings.motorCategories)
    ? settings.motorCategories
    : [
        { id: 'matic', name: 'Matic' },
        { id: 'matic-premium', name: 'Matic Premium' },
        { id: 'sport', name: 'Sport' },
        { id: 'adventure', name: 'Adventure' },
        { id: 'cub-bebek', name: 'Cub/Bebek' },
        { id: 'ev', name: 'EV (Listrik)' },
      ];
  const motorByCategory = new Map(
    motors
      .filter((motor) => motor.category && motor.image)
      .map((motor) => [motor.category.trim().toLocaleLowerCase('id-ID'), motor]),
  );
  const meriahCategoryPreviews = configuredCategories
    .filter((category) => category.name.trim())
    .map((category) => {
      const motor = motorByCategory.get(category.name.trim().toLocaleLowerCase('id-ID'));
      return {
        id: category.id,
        name: category.name,
        image: category.image || motor?.image || '',
      };
    })
    .slice(0, 10);

  // If Admin panel is open, show full CMS interface
  if (isAdminOpen) {
    return (
      <Suspense fallback={<div className="min-h-screen bg-zinc-950" aria-label="Memuat panel admin" />}>
        <AdminPanel
          onBackToWebsite={() => {
            window.history.pushState({}, '', websitePath);
            setIsAdminOpen(false);
          }}
          onRefreshData={loadData}
        />
      </Suspense>
    );
  }

  if (directArticle) {
    return (
      <div style={customizationStyle} className={`website-shell ${templateClass} ${customizationClass} min-h-screen bg-[#fffefa] text-stone-900`}>
        <main className="min-h-screen">
          <ArticleSection articles={[directArticle]} whatsappNumber={settings.phone} />
        </main>
      </div>
    );
  }

  if (directPromo) {
    return (
      <div style={customizationStyle} className={`website-shell ${templateClass} ${customizationClass} ${gradientMotionClass} min-h-screen bg-black text-zinc-100 flex flex-col font-sans selection:bg-red-600 selection:text-white`}>
        {usesAstraHondaHero && <AstraHondaTopBar settings={settings} />}
        <Navbar
          settings={settings}
          compareList={compareList}
          onOpenCompare={() => setIsCompareOpen(true)}
          onOpenInterest={handleOpenInterest}
          colorMode={colorMode}
          onToggleColorMode={() => setColorMode((current) => current === 'dark' ? 'light' : 'dark')}
        />
        <main className="flex-1">
          <PromoDetailPage promo={directPromo} settings={settings} />
        </main>
        <FooterSection settings={settings} />
      </div>
    );
  }

  if (currentPath === '/kebijakan-privasi') {
    return (
      <div style={customizationStyle} className={`website-shell ${templateClass} ${customizationClass} min-h-screen bg-black text-zinc-100 flex flex-col font-sans`}>
        {usesAstraHondaHero && <AstraHondaTopBar settings={settings} />}
        <Navbar
          settings={settings}
          compareList={compareList}
          onOpenCompare={() => setIsCompareOpen(true)}
          onOpenInterest={handleOpenInterest}
          colorMode={colorMode}
          onToggleColorMode={() => setColorMode((current) => current === 'dark' ? 'light' : 'dark')}
        />
        <main className="flex-1">
          <PrivacyPolicyPage settings={settings} />
        </main>
        <FooterSection settings={settings} />
      </div>
    );
  }

  if (activeLandingPage) {
    return (
      <div style={customizationStyle} className={`website-shell ${templateClass} ${customizationClass} ${gradientMotionClass} min-h-screen bg-black text-zinc-100 flex flex-col font-sans selection:bg-red-600 selection:text-white`}>
        {usesAstraHondaHero && <AstraHondaTopBar settings={settings} />}
        <Navbar
          settings={settings}
          compareList={compareList}
          onOpenCompare={() => setIsCompareOpen(true)}
          onOpenInterest={handleOpenInterest}
          colorMode={colorMode}
          onToggleColorMode={() => setColorMode((current) => current === 'dark' ? 'light' : 'dark')}
        />

        <main className="flex-1">
          {usesAstraHondaHero ? (
            <AstraHondaHero
              settings={{ ...homepageHeroSettings, customization: activePalette }}
              motors={motors}
              promos={promos}
              priceList={fifPriceList}
              contentOverride={{
                badge: activeLandingPage.eyeBrow,
                headline: activeLandingPage.headline,
                subtitle: activeLandingPage.subHeadline,
              }}
              onOpenSimulator={() => handleOpenSimulator()}
              onOpenInterest={handleOpenInterest}
            />
          ) : (
            <Hero
              settings={{ ...homepageHeroSettings, customization: activePalette }}
              contentOverride={{
                badge: activeLandingPage.eyeBrow,
                headline: activeLandingPage.headline,
                subtitle: activeLandingPage.subHeadline,
              }}
              onOpenSimulator={() => handleOpenSimulator()}
              onOpenInterest={() => handleOpenInterest()}
            />
          )}

          {hostSeoPost && (
            <section className="px-4 pb-12 sm:px-6 lg:px-8">
              <article className="mx-auto max-w-4xl rounded-2xl border border-white/10 bg-zinc-900/60 p-6 text-zinc-200 sm:p-8">
                <h2 className="mb-4 text-xl font-black text-white">{hostSeoPost.title}</h2>
                <div className="whitespace-pre-line text-sm leading-7 text-zinc-300">{hostSeoPost.content}</div>
              </article>
            </section>
          )}

          {hostSeoPage && currentPath === '/' && getSeoLandingPosts(hostSeoPage).some((post) => post.id !== hostSeoPage.id) && (
            <section className="px-4 pb-12 sm:px-6 lg:px-8">
              <div className="mx-auto max-w-4xl border-t border-white/10 pt-6">
                <h2 className="text-lg font-bold text-white">Artikel lainnya</h2>
                <nav className="mt-3 grid gap-2 sm:grid-cols-2" aria-label="Post subdomain">
                  {getSeoLandingPosts(hostSeoPage).filter((post) => post.id !== hostSeoPage.id).map((post) => (
                    <a key={post.id} href={getSeoLandingPostPath(hostSeoPage, post)} className="rounded-lg border border-white/10 bg-zinc-900/60 px-4 py-3 text-sm font-semibold text-sky-300 hover:border-sky-400/40 hover:text-sky-200">
                      {post.title}
                    </a>
                  ))}
                </nav>
              </div>
            </section>
          )}

          {activeLandingPage.bullets.length > 0 && <section className="px-4 pb-16 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl rounded-3xl border border-zinc-800 bg-zinc-900/60 p-6 sm:p-8">
              <div className="grid gap-6 md:grid-cols-3">
                {activeLandingPage.bullets.map((item) => (
                  <div key={item} className="rounded-2xl border border-zinc-700 bg-zinc-950/50 p-5">
                    <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-red-500/15 text-lg text-red-300">✓</div>
                    <p className="text-base font-bold text-white">{item}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>}

          <CatalogSection
            motors={motors}
            priceList={fifPriceList}
            catalogOrder={settings.catalogMotorOrder}
            animation={settings.catalogAnimation}
            animationSpeed={settings.catalogAnimationSpeed}
            compareList={compareList}
            onToggleCompare={handleToggleCompare}
            onOpenSimulator={handleOpenSimulator}
            onOpenInterest={handleOpenInterest}
          />

          {isWijayaSport && <WijayaSportCreditGuide whatsappUrl={floatingWaUrl} />}

          <CreditSimulator
            motors={motors}
            priceList={fifPriceList}
            selectedMotor={simulatorMotor}
            settings={settings}
            onApplyCredit={handleApplyFromSimulator}
          />

          <ArticleSection articles={articles} whatsappNumber={settings.phone} />

          {promos.length > 0 && (
            <PromoSection promos={promos.slice(0, 4)} settings={settings} showMore={promos.length > 4} />
          )}
          <ManifestoSection items={manifesto} />
          <TestimonialsSection
            testimonials={testimonials}
            onAddTestimonial={handleAddTestimonial}
          />

          {activeLandingPage.faq.length > 0 && <section className="px-4 pb-20 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl">
              <div className="mb-8 text-center">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-red-300">FAQ</p>
                <h2 className="mt-3 text-3xl font-black text-white">Pertanyaan umum yang sering ditanyakan</h2>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                {activeLandingPage.faq.map((item) => (
                  <div key={item} className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 text-zinc-200">
                    <p className="font-semibold text-white">{item}</p>
                    <p className="mt-3 text-sm text-zinc-300">
                      Tim sales kami siap menjelaskan detailnya dengan jelas agar keputusan Anda lebih cepat dan aman.
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>}
        </main>

        <FooterSection settings={settings} />

        <CompareModal
          isOpen={isCompareOpen}
          onClose={() => setIsCompareOpen(false)}
          compareList={compareList}
          onRemoveMotor={(id) => setCompareList((previous) => previous.filter((motor) => motor.id !== id))}
          onClearAll={() => setCompareList([])}
          onSelectMotor={(motor) => handleOpenInterest(motor)}
        />

        <InterestModal
          isOpen={isInterestOpen}
          onClose={() => setIsInterestOpen(false)}
          selectedMotor={selectedMotorForInterest}
          motors={motors}
          settings={settings}
          initialDpSummary={dpSummary}
          initialInstallmentSummary={installmentSummary}
        />

        <aside aria-label="Floating Actions" className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-3">
          <a
            href={floatingWaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-2.5 px-4 py-3 bg-emerald-800 hover:bg-emerald-900 text-white rounded-full shadow-2xl shadow-emerald-950/60 transition-all hover:scale-105 active:scale-95"
            title="Chat WhatsApp Sales"
          >
            <MessageSquare className="w-5 h-5 fill-current" />
            <span className="text-xs font-bold hidden sm:inline">Hubungi Sales</span>
          </a>
        </aside>
        {isWijayaSport && (
          <div className="wijaya-sport-mobile-cta" aria-label="Aksi cepat">
            <button type="button" onClick={() => handleOpenSimulator()}>
              <Calculator aria-hidden="true" /> Simulasi Kredit
            </button>
            <a href={floatingWaUrl} target="_blank" rel="noopener noreferrer">
              <MessageSquare aria-hidden="true" /> Chat WhatsApp
            </a>
          </div>
        )}
      </div>
    );
  }

  if (currentPath === '/promo') {
    return (
      <div style={customizationStyle} className={`website-shell ${templateClass} ${customizationClass} ${gradientMotionClass} min-h-screen bg-black text-zinc-100 flex flex-col font-sans selection:bg-red-600 selection:text-white`}>
        {usesAstraHondaHero && <AstraHondaTopBar settings={settings} />}
        <Navbar
          settings={settings}
          compareList={compareList}
          onOpenCompare={() => setIsCompareOpen(true)}
          onOpenInterest={handleOpenInterest}
          colorMode={colorMode}
          onToggleColorMode={() => setColorMode((current) => current === 'dark' ? 'light' : 'dark')}
        />
        <main className="flex-1 pt-4">
          {promos.length > 0 ? (
            <PromoSection promos={promos} settings={settings} />
          ) : (
            <section className="mx-auto max-w-7xl px-4 py-24 text-center sm:px-6 lg:px-8">
              <h1 className="text-2xl font-black text-white">Belum ada promo aktif</h1>
              <p className="mt-2 text-sm text-zinc-400">Silakan kembali lagi untuk melihat penawaran terbaru.</p>
              <a href="/#home" className="mt-6 inline-flex rounded-full bg-red-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-red-500">
                Kembali ke Beranda
              </a>
            </section>
          )}
        </main>
        <FooterSection settings={settings} />
        {isWijayaSport && (
          <div className="wijaya-sport-mobile-cta" aria-label="Aksi cepat">
            <a href="/#simulasi">
              <Calculator aria-hidden="true" /> Simulasi Kredit
            </a>
            <a href={floatingWaUrl} target="_blank" rel="noopener noreferrer">
              <MessageSquare aria-hidden="true" /> Chat WhatsApp
            </a>
          </div>
        )}
        <CompareModal
          isOpen={isCompareOpen}
          onClose={() => setIsCompareOpen(false)}
          compareList={compareList}
          onRemoveMotor={(id) => setCompareList((previous) => previous.filter((motor) => motor.id !== id))}
          onClearAll={() => setCompareList([])}
          onSelectMotor={(motor) => handleOpenInterest(motor)}
        />
        <InterestModal
          isOpen={isInterestOpen}
          onClose={() => setIsInterestOpen(false)}
          selectedMotor={selectedMotorForInterest}
          motors={motors}
          settings={settings}
          initialDpSummary={dpSummary}
          initialInstallmentSummary={installmentSummary}
        />
      </div>
    );
  }

  if (isNotFoundPage) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#f7f7f8] px-6 py-12 text-center text-zinc-900">
        <section className="w-full max-w-xl rounded-[28px] border border-zinc-200 bg-white px-7 py-12 shadow-2xl shadow-zinc-900/5 sm:px-12 sm:py-16">
          <p aria-hidden="true" className="text-8xl font-black leading-none tracking-[-0.08em] text-red-600 sm:text-9xl">404</p>
          <h1 className="mt-6 text-2xl font-black tracking-tight sm:text-3xl">Halaman tidak ditemukan</h1>
          <p className="mx-auto mt-3 max-w-sm leading-7 text-zinc-600">
            Maaf, halaman yang Anda cari mungkin sudah dipindahkan atau alamatnya tidak tersedia.
          </p>
          <a
            href="/"
            className="mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-red-600 px-6 font-bold text-white transition hover:bg-red-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-zinc-900"
          >
            Kembali ke Beranda <ArrowRight size={18} aria-hidden="true" />
          </a>
        </section>
      </main>
    );
  }

  return (
    <div style={customizationStyle} className={`website-shell ${templateClass} ${customizationClass} ${gradientMotionClass} min-h-screen bg-black text-zinc-100 flex flex-col font-sans selection:bg-red-600 selection:text-white`}>
      {usesAstraHondaHero && <AstraHondaTopBar settings={settings} />}
      {/* Navbar */}
      <Navbar
        settings={settings}
        compareList={compareList}
        onOpenCompare={() => setIsCompareOpen(true)}
        onOpenInterest={handleOpenInterest}
        colorMode={colorMode}
        onToggleColorMode={() => setColorMode((current) => current === 'dark' ? 'light' : 'dark')}
      />

      {/* Main Content */}
      <main className="flex-1">
        {/* Hero Section */}
        {usesAstraHondaHero ? (
          <AstraHondaHero
            settings={{ ...homepageHeroSettings, customization: activePalette }}
            motors={motors}
            promos={promos}
            priceList={fifPriceList}
            contentOverride={campaignHeroContent}
            onOpenSimulator={() => handleOpenSimulator()}
            onOpenInterest={handleOpenInterest}
          />
        ) : (
          <Hero
            settings={{ ...homepageHeroSettings, customization: activePalette }}
            onOpenSimulator={() => handleOpenSimulator()}
            onOpenInterest={() => handleOpenInterest()}
          />
        )}

        {currentPath === '/' && rootSeoProfile && (
          <section
            className={`relative isolate overflow-hidden px-4 py-12 sm:px-6 sm:py-14 lg:px-8 ${isWijayaSport ? 'wijaya-sport-seo-focus' : ''} ${colorMode === 'light' ? 'bg-gradient-to-b from-stone-50 to-white' : 'bg-gradient-to-b from-zinc-950 to-zinc-900'}`}
            aria-labelledby="domain-focus-title"
          >
            <div
              className={`seo-domain-focus group relative mx-auto grid max-w-6xl gap-8 overflow-hidden rounded-[2rem] border p-6 shadow-[0_20px_60px_rgba(24,24,27,0.08)] transition-shadow hover:shadow-[0_26px_70px_rgba(24,24,27,0.12)] sm:p-8 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-center lg:gap-12 lg:p-10 ${colorMode === 'light' ? 'border-stone-200/80 bg-gradient-to-br from-white via-white to-red-50/80 text-stone-950' : 'border-white/10 bg-gradient-to-br from-zinc-900 via-zinc-900 to-red-950/30 text-white'}`}
            >
              <div className="pointer-events-none absolute -right-20 -top-28 h-72 w-72 rounded-full bg-red-500/10 blur-3xl" aria-hidden="true" />
              <div className="relative min-w-0">
                <div className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-[10px] font-bold uppercase tracking-[0.18em] ${colorMode === 'light' ? 'border-red-100 bg-red-50/80 text-red-700' : 'border-red-400/20 bg-red-500/10 text-red-300'}`}>
                  <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
                  Panduan Honda
                </div>
                <h2 id="domain-focus-title" className={`mt-4 text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl ${colorMode === 'light' ? 'text-stone-950' : 'text-white'}`}>
                  {rootSeoProfile.focusTitle}
                </h2>
                <p className={`mt-4 max-w-2xl text-sm leading-7 sm:text-base ${colorMode === 'light' ? 'text-stone-600' : 'text-zinc-300'}`}>
                  {rootSeoProfile.focusDescription}
                </p>
              </div>
              <div className={`relative rounded-2xl border p-5 sm:p-6 ${colorMode === 'light' ? 'border-red-100 bg-white/80 shadow-sm' : 'border-white/10 bg-zinc-950/50'}`}>
                <div className={`mb-4 grid h-11 w-11 place-items-center rounded-xl ${colorMode === 'light' ? 'bg-red-50 text-red-700' : 'bg-red-500/15 text-red-300'}`}>
                  <Calculator className="h-5 w-5" aria-hidden="true" />
                </div>
                <p className={`text-sm font-bold ${colorMode === 'light' ? 'text-stone-900' : 'text-white'}`}>Langkah berikutnya</p>
                <p className={`mt-1 text-xs leading-5 ${colorMode === 'light' ? 'text-stone-500' : 'text-zinc-400'}`}>
                  Lanjutkan untuk melihat pilihan yang sesuai kebutuhan Anda.
                </p>
                <a
                  className="mt-5 inline-flex min-h-12 w-full items-center justify-between gap-3 rounded-xl bg-gradient-to-r from-red-700 to-red-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-red-900/20 transition hover:-translate-y-0.5 hover:from-red-800 hover:to-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2"
                  href={rootSeoProfile.focusLinkHref}
                >
                  <span>{rootSeoProfile.focusLinkLabel}</span>
                  <ArrowRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </section>
        )}

        {settings.websiteTemplate === 'wijaya-enerjik' && (
          <>
            <section className="wijaya-enerjik-showcase" aria-label="Pilihan motor Honda">
              <div className="wijaya-enerjik-showcase__inner">
                <div className="wijaya-enerjik-showcase__intro">
                  <span>Katalog Motor Honda</span>
                  <h2>Pilihan Motor Honda <strong>Untuk Anda</strong></h2>
                  <p>Dapatkan berbagai pilihan motor Honda dengan desain modern dan performa unggul.</p>
                  <a href="#katalog">Lihat Semua Motor <ArrowRight aria-hidden="true" /></a>
                </div>
                {motors.slice(0, 5).map((motor) => (
                  <a key={motor.id} href="#katalog" className="wijaya-enerjik-showcase__motor">
                    <span className="wijaya-enerjik-showcase__image">
                      {motor.image && (
                        <img
                          src={responsiveUploadImageUrl(motor.image, 320)}
                          srcSet={responsiveUploadImageSrcSet(motor.image, [160, 320, 480])}
                          sizes="(max-width: 680px) 40vw, 220px"
                          alt={motor.name}
                          loading="lazy"
                          decoding="async"
                        />
                      )}
                    </span>
                    <strong>{motor.name}</strong>
                    <small>{motor.category}</small>
                    <span className="wijaya-enerjik-showcase__detail">Lihat Detail <ArrowRight aria-hidden="true" /></span>
                  </a>
                ))}
              </div>
            </section>

            {promos[0] && (
              <a
                href="#promo"
                className="wijaya-enerjik-promo-banner"
                style={promos[0].images?.[0] ? { '--enerjik-promo-image': `url("${responsiveUploadImageUrl(promos[0].images[0], 960).replace(/"/g, '')}")` } as React.CSSProperties : undefined}
              >
                <span className="wijaya-enerjik-promo-banner__copy">
                  <small>{promos[0].badge || 'PROMO HONDA'}</small>
                  <strong>{promos[0].discountValue || promos[0].title}</strong>
                  <span>{promos[0].title} · Periode promo berlangsung terbatas</span>
                </span>
                <span className="wijaya-enerjik-promo-banner__button">Lihat Promo <ArrowRight aria-hidden="true" /></span>
              </a>
            )}

            <nav className="wijaya-enerjik-quick-links" aria-label="Layanan Honda Wijaya Abadi">
              <a href="#simulasi"><Calculator aria-hidden="true" /><span><strong>Simulasi Kredit Honda</strong><small>Hitung angsuran sesuai kebutuhan</small><em>Coba Sekarang <ArrowRight aria-hidden="true" /></em></span></a>
              <a href="#artikel"><Sparkles aria-hidden="true" /><span><strong>Artikel</strong><small>Tips perawatan dan promo terbaru</small><em>Baca Artikel <ArrowRight aria-hidden="true" /></em></span></a>
              <a href="#kontak"><MapPin aria-hidden="true" /><span><strong>Lokasi Dealer</strong><small>Temukan dealer terdekat di Bandung</small><em>Lihat Lokasi <ArrowRight aria-hidden="true" /></em></span></a>
              <a className="wijaya-enerjik-quick-links__contact" href={floatingWaUrl} target="_blank" rel="noopener noreferrer"><Phone aria-hidden="true" /><span><strong>Butuh Bantuan?</strong><small>Chat Sales Kami Sekarang</small><em>{settings.phone} <ArrowRight aria-hidden="true" /></em></span></a>
            </nav>
          </>
        )}

        {settings.websiteTemplate === 'wijaya-meriah' && (
          <section className="wijaya-meriah-discovery" aria-label="Jelajahi motor dan layanan Honda">
            <div className="wijaya-meriah-discovery-inner">
              <nav className="wijaya-meriah-quick-links" aria-label="Akses cepat">
                <a href="#katalog" className="wijaya-meriah-quick-link wijaya-meriah-quick-link-primary">
                  <Bike className="h-6 w-6" />
                  <span><strong>Cari Motor Impian Anda</strong><small>Temukan pilihan sesuai kebutuhan</small></span>
                </a>
                <a href="#katalog" className="wijaya-meriah-quick-link">
                  <Search className="h-5 w-5" />
                  <span><strong>Lihat Katalog Motor</strong><small>Semua tipe Honda</small></span>
                </a>
                <a href="#simulasi" className="wijaya-meriah-quick-link">
                  <Calculator className="h-5 w-5" />
                  <span><strong>Simulasi Kredit</strong><small>Hitung cicilan motor</small></span>
                </a>
                <a href={floatingWaUrl} target="_blank" rel="noopener noreferrer" className="wijaya-meriah-quick-link">
                  <MessageSquare className="h-5 w-5" />
                  <span><strong>Chat WhatsApp</strong><small>Konsultasi langsung</small></span>
                </a>
                <a href="#kontak" className="wijaya-meriah-quick-link">
                  <MapPin className="h-5 w-5" />
                  <span><strong>Lokasi Dealer</strong><small>Temukan dealer terdekat</small></span>
                </a>
              </nav>

              <div className={`wijaya-meriah-discovery-content ${promos[0] ? 'has-featured-promo' : ''}`}>
                <div>
                  <div className="wijaya-meriah-discovery-title-row">
                    <h2 className="wijaya-meriah-discovery-heading">Kategori Motor Honda</h2>
                    <a href="#katalog" className="wijaya-meriah-all-motors">Lihat semua motor <ArrowRight className="h-4 w-4" /></a>
                  </div>
                  <div className="wijaya-meriah-category-grid">
                    {meriahCategoryPreviews.map((category) => (
                      <a key={category.id} href="#katalog" className="wijaya-meriah-category">
                        {category.image && (
                          <img
                            src={responsiveUploadImageUrl(category.image, 320)}
                            srcSet={responsiveUploadImageSrcSet(category.image, [160, 320, 480])}
                            sizes="(max-width: 680px) 40vw, 220px"
                            alt={`Kategori Motor Honda ${category.name}`}
                            loading="lazy"
                            decoding="async"
                          />
                        )}
                        <span>{category.name}</span>
                      </a>
                    ))}
                  </div>
                </div>
                {promos[0] && (
                  <a href="#promo" className="wijaya-meriah-featured-promo">
                    {promos[0].images?.[0] && (
                      <img
                        src={responsiveUploadImageUrl(promos[0].images[0], 640)}
                        srcSet={responsiveUploadImageSrcSet(promos[0].images[0], [320, 480, 640])}
                        sizes="(max-width: 680px) 90vw, 320px"
                        alt={`Promo motor Honda: ${promos[0].title || 'penawaran terbaru'}`}
                        loading="lazy"
                        decoding="async"
                      />
                    )}
                    <span>{promos[0].title}</span>
                  </a>
                )}
              </div>
            </div>
          </section>
        )}

        {settings.websiteTemplate === 'showcase-wijaya-2' && (
          <nav className="showcase-quick-links" aria-label="Akses cepat">
            <a href="#katalog" className="showcase-quick-link showcase-quick-link-primary">
              <Bike className="h-6 w-6" />
              <span><strong>Cari Motor Impian Anda</strong><small>Temukan pilihan sesuai kebutuhan</small></span>
            </a>
            <a href="#katalog" className="showcase-quick-link">
              <Search className="h-5 w-5" />
              <span><strong>Lihat Katalog Motor</strong><small>Semua tipe Honda</small></span>
            </a>
            <a href="#simulasi" className="showcase-quick-link">
              <Calculator className="h-5 w-5" />
              <span><strong>Simulasi Kredit</strong><small>Hitung cicilan motor</small></span>
            </a>
            <a href={floatingWaUrl} target="_blank" rel="noopener noreferrer" className="showcase-quick-link">
              <MessageSquare className="h-5 w-5" />
              <span><strong>Chat WhatsApp</strong><small>Konsultasi langsung</small></span>
            </a>
            <a href="#kontak" className="showcase-quick-link">
              <MapPin className="h-5 w-5" />
              <span><strong>Lokasi Dealer</strong><small>Temukan dealer terdekat</small></span>
            </a>
          </nav>
        )}

        {settings.websiteTemplate === 'showroom' && (
          <section className="showroom-stats px-4 py-6 sm:py-8" aria-label="Keunggulan dealer">
            <div className="mx-auto grid max-w-7xl grid-cols-2 gap-y-5 sm:grid-cols-4">
              {[
                { value: '500+', label: 'Unit' },
                { value: '10+', label: 'Tahun' },
                { value: '100%', label: 'AHASS' },
                { value: '24/7', label: 'WhatsApp' },
              ].map((stat) => (
                <div key={stat.label} className="flex flex-col items-center justify-center text-center">
                  <span className="text-2xl font-black sm:text-3xl">{stat.value}</span>
                  <span className="mt-1 text-xs font-semibold uppercase">{stat.label}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {isWijayaAbadiModern && (
          <section className="wijaya-modern-stats" aria-label="Statistik layanan Honda Wijaya Abadi">
            <div className="wijaya-modern-stats__grid">
              {[
                { value: '500+', label: 'Pilihan Unit & Stok' },
                { value: '10+', label: 'Tahun Pengalaman' },
                { value: '100%', label: 'Layanan AHASS' },
                { value: '24/7', label: 'Respons WhatsApp' },
              ].map((stat) => (
                <div key={stat.label} className="wijaya-modern-stat">
                  <strong>{stat.value}</strong>
                  <span>{stat.label}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Motorcycle Catalog */}
        <CatalogSection
          motors={motors}
          priceList={fifPriceList}
          catalogOrder={settings.catalogMotorOrder}
          animation={settings.catalogAnimation}
          animationSpeed={settings.catalogAnimationSpeed}
          compareList={compareList}
          onToggleCompare={handleToggleCompare}
          onOpenSimulator={handleOpenSimulator}
          onOpenInterest={handleOpenInterest}
        />

        {isWijayaSport && <WijayaSportCreditGuide whatsappUrl={floatingWaUrl} />}

        {/* Interactive Credit Simulator */}
        <CreditSimulator
          motors={motors}
          priceList={fifPriceList}
          selectedMotor={simulatorMotor}
          settings={settings}
          onApplyCredit={handleApplyFromSimulator}
        />

        <ArticleSection articles={articles} whatsappNumber={settings.phone} />

        {/* Promo Campaigns */}
        {promos.length > 0 && (
          <PromoSection promos={promos.slice(0, 4)} settings={settings} showMore={promos.length > 4} />
        )}

        {/* 4 Pillars Manifesto / Nilai Kami */}
        <ManifestoSection items={manifesto} />

        {/* Testimonials */}
        <TestimonialsSection
          testimonials={testimonials}
          onAddTestimonial={handleAddTestimonial}
        />
      </main>

      {/* Footer & Contact */}
      <FooterSection settings={settings} />

      {/* Comparison Modal */}
      <CompareModal
        isOpen={isCompareOpen}
        onClose={() => setIsCompareOpen(false)}
        compareList={compareList}
        onRemoveMotor={(id) => setCompareList((prev) => prev.filter((m) => m.id !== id))}
        onClearAll={() => setCompareList([])}
        onSelectMotor={(motor) => handleOpenInterest(motor)}
      />

      {/* Interest & Lead Form Modal */}
      <InterestModal
        isOpen={isInterestOpen}
        onClose={() => setIsInterestOpen(false)}
        selectedMotor={selectedMotorForInterest}
        motors={motors}
        settings={settings}
        initialDpSummary={dpSummary}
        initialInstallmentSummary={installmentSummary}
      />

      {/* Floating WhatsApp CTA on Mobile & Desktop */}
      <aside aria-label="Floating Actions" className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-3">
        {/* Floating compare notification if items selected */}
        {compareList.length > 0 && !isCompareOpen && (
          <button
            onClick={() => setIsCompareOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-zinc-900 text-white rounded-full border border-red-500/50 shadow-2xl text-xs font-bold hover:bg-zinc-800 transition-all hover:scale-105"
          >
            <Scale className="w-4 h-4 text-red-400" />
            <span>Bandingkan ({compareList.length})</span>
          </button>
        )}

        <a
          href={floatingWaUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center gap-2.5 px-4 py-3 bg-emerald-800 hover:bg-emerald-900 text-white rounded-full shadow-2xl shadow-emerald-950/60 transition-all hover:scale-105 active:scale-95"
          title="Chat WhatsApp Sales"
        >
          <MessageSquare className="w-5 h-5 fill-current" />
          <span className="text-xs font-bold hidden sm:inline">Hubungi Sales</span>
        </a>
      </aside>
      {isWijayaSport && (
        <div className="wijaya-sport-mobile-cta" aria-label="Aksi cepat">
          <button type="button" onClick={() => handleOpenSimulator()}>
            <Calculator aria-hidden="true" /> Simulasi Kredit
          </button>
          <a href={floatingWaUrl} target="_blank" rel="noopener noreferrer">
            <MessageSquare aria-hidden="true" /> Chat WhatsApp
          </a>
        </div>
      )}
    </div>
  );
}
