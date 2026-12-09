import React, { useEffect, useState, useRef } from 'react';
import { Upload, X, Eye, Trash2, ZoomIn, ZoomOut } from 'lucide-react';
import type { DealerSettings, MotorCategory, SiteFont, ThemeBackgroundPosition, ThemeColorPalette, ThemeMode } from '../types';
import { api } from '../services/api';
import { MAX_HERO_IMAGES } from '../constants';
import {
  DEFAULT_CATALOG_ANIMATION,
  DEFAULT_CATALOG_ANIMATION_SPEED,
  HERO_ANIMATION_OPTIONS,
  MAX_CATALOG_ANIMATION_SPEED,
  MIN_CATALOG_ANIMATION_SPEED,
  normalizeCatalogAnimationSpeed,
} from '../catalogAnimation';
import { getHeroFontStack, HERO_FONT_OPTIONS, loadHeroFont, resolveHeroFont } from '../heroFonts';

interface CustomizationPanelProps {
  settings: DealerSettings;
  onSettingsChange: (settings: DealerSettings) => void;
}

const clampBackgroundPosition = (value: number) => Math.round(Math.max(0, Math.min(100, value)));
const clampBackgroundZoom = (value: number) => Math.round(Math.max(50, Math.min(200, value)));

const getDefaultThemeBackgroundPosition = (template: string | undefined): ThemeBackgroundPosition => {
  if (template === 'wijaya-meriah') return { x: 50, y: 58 };
  if (template === 'showcase-wijaya-2') return { x: 50, y: 53 };
  return { x: 52, y: 48 };
};

export function CustomizationPanel({ settings, onSettingsChange }: CustomizationPanelProps) {
  const [previewMode, setPreviewMode] = useState<'logo' | 'banner' | 'fonts' | 'colors' | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState('');
  const [editingThemeMode, setEditingThemeMode] = useState<ThemeMode>('dark');
  const selectedHeroFont = resolveHeroFont(settings.customization?.heroTextFont || settings.customization?.font);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);
  const wijayaSportBackgroundInputRef = useRef<HTMLInputElement>(null);
  const backgroundInputRef = useRef<HTMLInputElement>(null);
  const categoryInputRef = useRef<HTMLInputElement>(null);
  const [categoryUploadId, setCategoryUploadId] = useState('');

  const customization = settings.customization || {};
  const defaultBackgroundPosition = getDefaultThemeBackgroundPosition(settings.websiteTemplate);
  const [backgroundPosition, setBackgroundPosition] = useState<ThemeBackgroundPosition>(
    () => customization.themeBackgroundPosition || defaultBackgroundPosition,
  );
  const [backgroundZoom, setBackgroundZoom] = useState(
    () => clampBackgroundZoom(customization.themeBackgroundZoom ?? 100),
  );
  const backgroundDragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    startPosition: ThemeBackgroundPosition;
    position: ThemeBackgroundPosition;
  } | null>(null);
  const basePalette: ThemeColorPalette = {
    primaryColor: customization.primaryColor || '#dc2626',
    secondaryColor: customization.secondaryColor || '#38bdf8',
    accentColor: customization.accentColor || '#f97316',
    backgroundColor: customization.backgroundColor || '#000000',
    panelColor: customization.panelColor || '#111827',
    cardColor: customization.cardColor || '#1d2a3d',
    elevatedColor: customization.elevatedColor || '#24354b',
    borderColor: customization.borderColor || '#334155',
    textColor: customization.textColor || '#f4f4f5',
    mutedColor: customization.mutedColor || '#a1a1aa',
    font: customization.font || 'jakarta',
    heroTextColor: customization.heroTextColor || '#f4f4f5',
    heroTitleHighlightColor: customization.heroTitleHighlightColor || '#f97316',
  };
  const activePalette: ThemeColorPalette = {
    ...basePalette,
    ...customization.colorPalettes?.[editingThemeMode],
  };
  const themeColorFields: Array<{ key: Exclude<keyof ThemeColorPalette, 'font'>; label: string; fallback: string }> = [
    { key: 'primaryColor', label: 'Warna utama', fallback: '#dc2626' },
    { key: 'secondaryColor', label: 'Warna sekunder', fallback: '#38bdf8' },
    { key: 'accentColor', label: 'Warna aksen', fallback: '#f97316' },
    { key: 'backgroundColor', label: 'Warna latar', fallback: '#000000' },
    { key: 'panelColor', label: 'Warna panel', fallback: '#111827' },
    { key: 'cardColor', label: 'Warna kartu', fallback: '#1d2a3d' },
    { key: 'elevatedColor', label: 'Warna surface tinggi', fallback: '#24354b' },
    { key: 'borderColor', label: 'Warna border', fallback: '#334155' },
    { key: 'textColor', label: 'Warna teks', fallback: '#f4f4f5' },
    { key: 'mutedColor', label: 'Warna teks sekunder', fallback: '#a1a1aa' },
    { key: 'heroTextColor', label: 'Warna teks hero', fallback: '#f4f4f5' },
    { key: 'heroTitleHighlightColor', label: 'Warna sorotan hero', fallback: '#f97316' },
  ];
  const heroTextSizeFields = [
    { key: 'heroBadgeFontSize', label: 'Ukuran label kecil', min: 10, max: 24, fallback: 12 },
    { key: 'heroTitleFontSize', label: 'Ukuran judul utama', min: 28, max: 76, fallback: 58 },
    { key: 'heroHighlightFontSize', label: 'Ukuran sorotan judul', min: 24, max: 58, fallback: 42 },
    { key: 'heroHeadlineGap', label: 'Jarak antarbaris headline', min: 0, max: 32, fallback: 4 },
    { key: 'heroHeadlineGap', label: 'Jarak antarbaris headline', min: 0, max: 32, fallback: 4 },
    { key: 'heroSubtitleFontSize', label: 'Ukuran deskripsi', min: 12, max: 30, fallback: 18 },
    { key: 'heroCaptionFontSize', label: 'Ukuran caption foto', min: 10, max: 24, fallback: 12 },
  ] as const;

  useEffect(() => {
    loadHeroFont(selectedHeroFont);
  }, [selectedHeroFont]);

  useEffect(() => {
    setBackgroundPosition(customization.themeBackgroundPosition || defaultBackgroundPosition);
  }, [
    customization.themeBackgroundPosition?.x,
    customization.themeBackgroundPosition?.y,
    settings.websiteTemplate,
  ]);

  useEffect(() => {
    setBackgroundZoom(clampBackgroundZoom(customization.themeBackgroundZoom ?? 100));
  }, [customization.themeBackgroundZoom]);

  const handleImageUpload = async (
    file: File,
    type: 'logo' | 'banner'
  ) => {
    if (!file) return;

    const currentImages = (settings.heroImages ?? (settings.heroImage ? [settings.heroImage] : [])).filter(Boolean);
    if (type === 'banner' && currentImages.length >= MAX_HERO_IMAGES) {
      alert(`Maksimal ${MAX_HERO_IMAGES} foto untuk Banner Hero`);
      return;
    }

    setIsUploading(true);
    try {
      const extension = file.name.split('.').pop() || 'jpg';
      const uploadFile = new File([file], `${type}-${Date.now()}.${extension}`, { type: file.type });
      const url = await api.uploadImage(uploadFile);
      if (type === 'logo') {
        onSettingsChange({ ...settings, logo: url });
      } else {
        const nextImages = [...currentImages, url];
        onSettingsChange({ ...settings, heroImage: nextImages[0], heroImages: nextImages });
      }
    } catch (error) {
      console.error('Upload error:', error);
      alert('Gagal upload gambar');
    } finally {
      setIsUploading(false);
    }
  };

  const storedHeroImages: unknown[] = Array.isArray(settings.heroImages)
    ? settings.heroImages
    : settings.heroImage ? [settings.heroImage] : [];
  const heroImages = storedHeroImages
    .filter((image): image is string => typeof image === 'string' && image.trim().length > 0)
    .slice(0, MAX_HERO_IMAGES);

  const handleRemoveHeroImage = (imageIndex: number) => {
    const nextImages = heroImages.filter((_, index) => index !== imageIndex);
    onSettingsChange({ ...settings, heroImage: nextImages[0] || '', heroImages: nextImages });
  };

  const handleHeroImagesUpload = async (files: FileList | null) => {
    if (!files?.length) return;
    const availableSlots = MAX_HERO_IMAGES - heroImages.length;
    const filesToUpload = Array.from(files).slice(0, availableSlots);
    if (files.length > availableSlots) {
      alert(`Hanya ${availableSlots} foto yang dapat ditambahkan. Maksimal ${MAX_HERO_IMAGES} foto.`);
    }
    if (!filesToUpload.length) return;

    setIsUploading(true);
    const uploadedImages: string[] = [];
    try {
      for (const [index, file] of filesToUpload.entries()) {
        setUploadStatus(`Mengunggah foto ${index + 1}/${filesToUpload.length}...`);
        const extension = file.name.split('.').pop() || 'jpg';
        const uploadFile = new File([file], `hero-${Date.now()}-${index}.${extension}`, { type: file.type });
        uploadedImages.push(await api.uploadImage(uploadFile));
      }
      const nextImages = [...heroImages, ...uploadedImages];
      onSettingsChange({ ...settings, heroImage: nextImages[0] || '', heroImages: nextImages });
    } catch (error) {
      console.error('Hero upload error:', error);
      if (uploadedImages.length) {
        const nextImages = [...heroImages, ...uploadedImages];
        onSettingsChange({ ...settings, heroImage: nextImages[0] || '', heroImages: nextImages });
      }
      alert(error instanceof Error ? `Gagal upload foto Banner Hero: ${error.message}` : 'Gagal upload foto Banner Hero');
    } finally {
      setIsUploading(false);
      setUploadStatus('');
    }
  };

  const handleThemeBackgroundUpload = async (file?: File) => {
    if (!file) return;
    setIsUploading(true);
    setUploadStatus('Mengunggah background...');
    try {
      const extension = file.name.split('.').pop() || 'jpg';
      const uploadFile = new File([file], `theme-background-${Date.now()}.${extension}`, { type: file.type });
      const imageUrl = await api.uploadImage(uploadFile);
      onSettingsChange({
        ...settings,
        customization: { ...customization, themeBackgroundImage: imageUrl },
      });
    } catch (error) {
      console.error('Theme background upload error:', error);
      alert(error instanceof Error ? `Gagal upload background: ${error.message}` : 'Gagal upload background');
    } finally {
      setIsUploading(false);
      setUploadStatus('');
    }
  };

  const handleWijayaSportBackgroundUpload = async (file?: File) => {
    if (!file) return;
    setIsUploading(true);
    setUploadStatus('Mengunggah background Wijaya Sport...');
    try {
      const extension = file.name.split('.').pop() || 'jpg';
      const uploadFile = new File([file], `wijaya-sport-background-${Date.now()}.${extension}`, { type: file.type });
      const imageUrl = await api.uploadImage(uploadFile);
      onSettingsChange({ ...settings, wijayaSportBackgroundImage: imageUrl });
    } catch (error) {
      console.error('Wijaya Sport background upload error:', error);
      alert(error instanceof Error ? `Gagal upload background Wijaya Sport: ${error.message}` : 'Gagal upload background Wijaya Sport');
    } finally {
      setIsUploading(false);
      setUploadStatus('');
    }
  };

  const defaultMotorCategories: MotorCategory[] = [
    { id: 'matic', name: 'Matic' },
    { id: 'matic-premium', name: 'Matic Premium' },
    { id: 'sport', name: 'Sport' },
    { id: 'adventure', name: 'Adventure' },
    { id: 'cub-bebek', name: 'Cub/Bebek' },
    { id: 'ev', name: 'EV (Listrik)' },
  ];
  const motorCategories: MotorCategory[] = Array.isArray(settings.motorCategories)
    ? settings.motorCategories
    : defaultMotorCategories;

  const updateMotorCategories = (categories: MotorCategory[]) => {
    onSettingsChange({ ...settings, motorCategories: categories });
  };

  const handleAddMotorCategory = () => {
    const id = `category-${Date.now()}`;
    updateMotorCategories([...motorCategories, { id, name: 'Kategori Baru' }]);
  };

  const handleMotorCategoryImageUpload = async (categoryId: string, file?: File) => {
    if (!file) return;
    setIsUploading(true);
    setUploadStatus('Mengunggah gambar kategori...');
    try {
      const extension = file.name.split('.').pop() || 'jpg';
      const uploadFile = new File([file], `category-${Date.now()}.${extension}`, { type: file.type });
      const imageUrl = await api.uploadImage(uploadFile);
      updateMotorCategories(motorCategories.map((category) =>
        category.id === categoryId ? { ...category, image: imageUrl } : category
      ));
    } catch (error) {
      console.error('Category image upload error:', error);
      alert(error instanceof Error ? `Gagal upload gambar kategori: ${error.message}` : 'Gagal upload gambar kategori');
    } finally {
      setIsUploading(false);
      setUploadStatus('');
      setCategoryUploadId('');
    }
  };

  const updateThemeBackgroundPosition = (position: ThemeBackgroundPosition) => {
    const nextPosition = {
      x: clampBackgroundPosition(position.x),
      y: clampBackgroundPosition(position.y),
    };
    setBackgroundPosition(nextPosition);
    onSettingsChange({
      ...settings,
      customization: { ...customization, themeBackgroundPosition: nextPosition },
    });
  };

  const updateThemeBackgroundZoom = (zoom: number) => {
    const nextZoom = clampBackgroundZoom(zoom);
    setBackgroundZoom(nextZoom);
    onSettingsChange({
      ...settings,
      customization: { ...customization, themeBackgroundZoom: nextZoom },
    });
  };

  const handleBackgroundPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || !customization.themeBackgroundImage) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    backgroundDragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startPosition: backgroundPosition,
      position: backgroundPosition,
    };
  };

  const handleBackgroundPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = backgroundDragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    const bounds = event.currentTarget.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const nextPosition = {
      x: clampBackgroundPosition(drag.startPosition.x - ((event.clientX - drag.startX) / bounds.width) * 100),
      y: clampBackgroundPosition(drag.startPosition.y - ((event.clientY - drag.startY) / bounds.height) * 100),
    };
    drag.position = nextPosition;
    setBackgroundPosition(nextPosition);
  };

  const handleBackgroundPointerEnd = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = backgroundDragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    backgroundDragRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    updateThemeBackgroundPosition(drag.position);
  };

  const handleColorChange = (key: Exclude<keyof ThemeColorPalette, 'font'>, value: string) => {
    const nextPalette = { ...activePalette, [key]: value };
    onSettingsChange({
      ...settings,
      customization: {
        ...customization,
        colorPalettes: {
          ...customization.colorPalettes,
          [editingThemeMode]: nextPalette,
        },
      },
    });
  };

  const handleColorPreset = (preset: (typeof colorPresets)[number]) => {
    onSettingsChange({
      ...settings,
      customization: {
        ...customization,
        colorPalettes: {
          ...customization.colorPalettes,
          [editingThemeMode]: { ...activePalette, primaryColor: preset.primary, accentColor: preset.accent },
        },
      },
    });
  };

  const handleFontChange = (fontName: SiteFont) => {
    onSettingsChange({
      ...settings,
      customization: {
        ...customization,
        font: fontName,
      },
    });
  };

  const fontOptions: Array<{ name: SiteFont; label: string }> = [
    { name: 'jakarta', label: 'Plus Jakarta Sans' },
    { name: 'outfit', label: 'Outfit' },
    { name: 'inter', label: 'Inter' },
    { name: 'montserrat', label: 'Montserrat' },
  ];

  const colorPresets = [
    { name: 'Red', primary: '#dc2626', accent: '#f97316' },
    { name: 'Blue', primary: '#2563eb', accent: '#3b82f6' },
    { name: 'Green', primary: '#059669', accent: '#10b981' },
    { name: 'Purple', primary: '#9333ea', accent: '#a855f7' },
  ];

  return (
    <div className="space-y-8">
      {/* Logo Upload */}
      <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Logo & Banner</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Logo */}
          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-700">
              Logo Dealer
            </label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-red-500 transition cursor-pointer"
              onClick={() => logoInputRef.current?.click()}>
              {settings.logo ? (
                <div className="flex flex-col items-center gap-2">
                  <img src={settings.logo} alt="Logo" className="h-20 w-auto rounded" />
                  <button
                    type="button"
                    aria-label="Hapus logo dealer"
                    title="Hapus logo dealer"
                    className="inline-flex items-center justify-center rounded-md p-1 text-red-600 hover:bg-red-50 hover:text-red-700"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSettingsChange({ ...settings, logo: '' });
                    }}>
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2 text-gray-500">
                  <Upload className="w-6 h-6" />
                  <p className="text-sm">Klik untuk upload logo</p>
                </div>
              )}
              <input
                ref={logoInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => e.target.files && handleImageUpload(e.target.files[0], 'logo')}
              />
            </div>
          </div>

          {/* Banner/Hero Image */}
          <div className="space-y-3 rounded-lg border border-zinc-700 bg-zinc-950 p-4 text-zinc-100">
            <div className="flex items-center justify-between gap-3">
              <div>
                <label className="block text-sm font-semibold">Foto Banner Hero</label>
                <span className="text-xs text-zinc-400">{heroImages.length} / {MAX_HERO_IMAGES} foto</span>
              </div>
              <button
                type="button"
                disabled={isUploading || heroImages.length >= MAX_HERO_IMAGES}
                onClick={() => bannerInputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-md bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Upload className="h-4 w-4" />
                {isUploading ? uploadStatus || 'Mengunggah...' : 'Tambah foto'}
              </button>
              <input
                ref={bannerInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(event) => {
                  void handleHeroImagesUpload(event.currentTarget.files);
                  event.currentTarget.value = '';
                }}
              />
            </div>
            {heroImages.length > 0 ? (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {heroImages.map((image, index) => (
                  <div key={`${image}-${index}`} className="relative aspect-[4/3] overflow-hidden rounded-md border border-white/10 bg-black">
                    <img src={image} alt={`Foto Banner Hero ${index + 1}`} className="h-full w-full object-cover" />
                    <span className="absolute bottom-1 left-1 rounded bg-black/70 px-1.5 py-0.5 text-[10px] text-white">{index + 1}</span>
                    <button
                      type="button"
                      disabled={isUploading}
                      onClick={() => handleRemoveHeroImage(index)}
                      aria-label={`Hapus foto hero ${index + 1}`}
                      className="absolute right-1 top-1 rounded bg-black/70 p-1.5 text-white hover:bg-red-600 disabled:opacity-40"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-md border border-dashed border-zinc-700 px-3 py-8 text-center text-xs text-zinc-400">
                Belum ada foto. Banner hanya menampilkan foto yang diunggah di sini.
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="space-y-4 rounded-lg border border-zinc-700 bg-zinc-950 p-4 text-zinc-100">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold">Kategori Motor Website</h3>
            <p className="mt-1 text-xs text-zinc-400">Tambah, ubah nama, hapus, atau pasang gambar kategori yang tampil di halaman utama.</p>
          </div>
          <button
            type="button"
            onClick={handleAddMotorCategory}
            className="inline-flex items-center gap-2 rounded-md bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-500"
          >
            Tambah kategori
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {motorCategories.map((category) => (
            <div key={category.id} className="rounded-lg border border-white/10 bg-zinc-900 p-3">
              <div className="grid grid-cols-[72px_minmax(0,1fr)_auto] items-center gap-3">
                <button
                  type="button"
                  disabled={isUploading}
                  onClick={() => {
                    setCategoryUploadId(category.id);
                    categoryInputRef.current?.click();
                  }}
                  className="h-16 w-[72px] overflow-hidden rounded-md border border-white/10 bg-black text-[10px] text-zinc-400 hover:border-red-500"
                  title="Upload gambar kategori"
                >
                  {category.image
                    ? <img src={category.image} alt={`Gambar kategori ${category.name}`} className="h-full w-full object-cover" />
                    : 'Upload'}
                </button>
                <input
                  value={category.name}
                  onChange={(event) => updateMotorCategories(motorCategories.map((item) =>
                    item.id === category.id ? { ...item, name: event.target.value } : item
                  ))}
                  className="min-w-0 rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-white"
                  aria-label={`Nama kategori ${category.name}`}
                />
                <button
                  type="button"
                  onClick={() => updateMotorCategories(motorCategories.filter((item) => item.id !== category.id))}
                  className="rounded-md p-2 text-zinc-400 hover:bg-red-600/20 hover:text-red-400"
                  aria-label={`Hapus kategori ${category.name}`}
                  title="Hapus kategori"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
        <input
          ref={categoryInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(event) => {
            void handleMotorCategoryImageUpload(categoryUploadId, event.currentTarget.files?.[0]);
            event.currentTarget.value = '';
          }}
        />
        <label className="block space-y-2 text-xs text-zinc-300">
          <span className="flex items-center justify-between">
            <span>Ukuran kartu kategori</span>
            <output className="font-mono tabular-nums text-white">{Math.max(80, Math.min(180, Number(settings.motorCategorySize) || 112))} px</output>
          </span>
          <input
            type="range"
            min="80"
            max="180"
            step="4"
            value={Math.max(80, Math.min(180, Number(settings.motorCategorySize) || 112))}
            onChange={(event) => onSettingsChange({ ...settings, motorCategorySize: Number(event.target.value) })}
            className="w-full accent-red-500"
          />
        </label>
      </div>

      {settings.websiteTemplate === 'wijaya-sport' && (
        <div className="space-y-3 rounded-lg border border-zinc-700 bg-zinc-950 p-4 text-zinc-100">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold">Background Hero Wijaya Sport</h3>
              <p className="mt-1 text-xs text-zinc-400">Ganti gambar latar hero tanpa mengubah foto motor atau foto banner.</p>
            </div>
            <div className="flex items-center gap-2">
              {settings.wijayaSportBackgroundImage && (
                <button
                  type="button"
                  disabled={isUploading}
                  onClick={() => onSettingsChange({ ...settings, wijayaSportBackgroundImage: '' })}
                  className="inline-flex items-center gap-1.5 rounded-md border border-white/10 px-3 py-2 text-xs font-semibold text-zinc-300 hover:bg-white/5 disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Gunakan bawaan
                </button>
              )}
              <button
                type="button"
                disabled={isUploading}
                onClick={() => wijayaSportBackgroundInputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-md bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-500 disabled:opacity-50"
              >
                <Upload className="h-4 w-4" />
                {isUploading ? uploadStatus || 'Mengunggah...' : 'Pilih background'}
              </button>
              <input
                ref={wijayaSportBackgroundInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(event) => {
                  void handleWijayaSportBackgroundUpload(event.currentTarget.files?.[0]);
                  event.currentTarget.value = '';
                }}
              />
            </div>
          </div>
          {settings.wijayaSportBackgroundImage || settings.heroImage ? (
            <img
              src={settings.wijayaSportBackgroundImage || settings.heroImage}
              alt="Pratinjau background hero Wijaya Sport"
              className="h-36 w-full rounded-md border border-white/10 object-cover"
            />
          ) : (
            <div className="flex h-24 items-center justify-center rounded-md border border-dashed border-zinc-700 text-xs text-zinc-400">
              Background visual bawaan tema sedang digunakan.
            </div>
          )}
        </div>
      )}

      <div className="space-y-3 rounded-lg border border-zinc-700 bg-zinc-950 p-4 text-zinc-100">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold">Background Tema</h3>
            <p className="mt-1 text-xs text-zinc-400">
              Ganti gambar latar Wijaya Cool, Wijaya Meriah, atau Showcase Wijaya 2. Seret pratinjau untuk mengatur posisinya.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {customization.themeBackgroundImage && (
              <button
                type="button"
                onClick={() => {
                  setBackgroundPosition(defaultBackgroundPosition);
                  onSettingsChange({
                    ...settings,
                    customization: {
                      ...customization,
                      themeBackgroundImage: '',
                      themeBackgroundPosition: undefined,
                      themeBackgroundZoom: undefined,
                    },
                  });
                }}
                className="inline-flex items-center gap-1.5 rounded-md border border-white/10 px-3 py-2 text-xs font-semibold text-zinc-300 hover:bg-white/5"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Hapus
              </button>
            )}
            <button
              type="button"
              disabled={isUploading}
              onClick={() => backgroundInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-md bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-500 disabled:opacity-50"
            >
              <Upload className="h-4 w-4" />
              {isUploading ? uploadStatus || 'Mengunggah...' : 'Pilih background'}
            </button>
            <input
              ref={backgroundInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(event) => {
                void handleThemeBackgroundUpload(event.currentTarget.files?.[0]);
                event.currentTarget.value = '';
              }}
            />
          </div>
        </div>
        {customization.themeBackgroundImage ? (
          <div
            role="group"
            aria-label="Atur posisi gambar background"
            tabIndex={0}
            onPointerDown={handleBackgroundPointerDown}
            onPointerMove={handleBackgroundPointerMove}
            onPointerUp={handleBackgroundPointerEnd}
            onPointerCancel={handleBackgroundPointerEnd}
            className="h-36 w-full touch-none cursor-grab overflow-hidden rounded-md border border-white/10 active:cursor-grabbing"
          >
            <img
              src={customization.themeBackgroundImage}
              alt="Pratinjau background tema. Seret gambar untuk mengatur posisi dan gunakan kontrol zoom."
              draggable={false}
              onDragStart={(event) => event.preventDefault()}
              style={{
                objectPosition: `${backgroundPosition.x}% ${backgroundPosition.y}%`,
                transform: `scale(${backgroundZoom / 100})`,
                transition: 'transform 120ms ease-out',
              }}
              className="pointer-events-none h-full w-full select-none object-cover"
            />
          </div>
        ) : (
          <div className="flex h-24 items-center justify-center rounded-md border border-dashed border-zinc-700 text-xs text-zinc-400">
            Background bawaan tema sedang digunakan.
          </div>
        )}
        {customization.themeBackgroundImage && (
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="space-y-1 text-xs text-zinc-300">
              Posisi horizontal
              <input
                type="range"
                min="0"
                max="100"
                value={backgroundPosition.x}
                aria-label="Posisi horizontal background"
                onChange={(event) => updateThemeBackgroundPosition({ ...backgroundPosition, x: Number(event.target.value) })}
                className="w-full accent-red-500"
              />
            </label>
            <label className="space-y-1 text-xs text-zinc-300">
              Posisi vertikal
              <input
                type="range"
                min="0"
                max="100"
                value={backgroundPosition.y}
                aria-label="Posisi vertikal background"
                onChange={(event) => updateThemeBackgroundPosition({ ...backgroundPosition, y: Number(event.target.value) })}
                className="w-full accent-red-500"
              />
            </label>
            <div className="space-y-1 text-xs text-zinc-300 sm:col-span-2">
              <div className="flex items-center justify-between">
                <span>Zoom background</span>
                <span className="font-semibold tabular-nums">{backgroundZoom}%</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Perkecil background"
                  title="Zoom out"
                  disabled={backgroundZoom <= 50}
                  onClick={() => updateThemeBackgroundZoom(backgroundZoom - 10)}
                  className="rounded-md border border-white/10 p-2 text-zinc-300 hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
                <input
                  type="range"
                  min="50"
                  max="200"
                  step="5"
                  value={backgroundZoom}
                  aria-label="Zoom background tema"
                  onChange={(event) => updateThemeBackgroundZoom(Number(event.target.value))}
                  className="w-full accent-red-500"
                />
                <button
                  type="button"
                  aria-label="Perbesar background"
                  title="Zoom in"
                  disabled={backgroundZoom >= 200}
                  onClick={() => updateThemeBackgroundZoom(backgroundZoom + 10)}
                  className="rounded-md border border-white/10 p-2 text-zinc-300 hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="space-y-5 rounded-lg border border-zinc-700 bg-zinc-950 p-5 text-zinc-100">
        <div>
          <h3 className="text-base font-semibold">Konten Banner Hero</h3>
          <p className="mt-1 text-xs text-zinc-400">Edit teks utama dan gaya teks yang tampil di banner.</p>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <label className="space-y-1 text-xs font-medium text-zinc-300">
            Label kecil
            <input
              value={settings.heroTitle || ''}
              onChange={(event) => onSettingsChange({ ...settings, heroTitle: event.target.value })}
              className="w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white"
              placeholder="Dealer resmi Honda Bandung"
            />
          </label>
          <label className="space-y-1 text-xs font-medium text-zinc-300">
            Judul utama
            <input
              value={settings.heroMainTitle || ''}
              onChange={(event) => onSettingsChange({ ...settings, heroMainTitle: event.target.value })}
              className="w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white"
              placeholder="Partner Terpercaya"
            />
          </label>
          <label className="space-y-1 text-xs font-medium text-zinc-300">
            Teks sorotan judul
            <input
              value={settings.heroTitleHighlight || ''}
              onChange={(event) => onSettingsChange({ ...settings, heroTitleHighlight: event.target.value })}
              className="w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white"
              placeholder="Berkendara Anda"
            />
          </label>
          <label className="space-y-1 text-xs font-medium text-zinc-300">
            Label pada foto hero
            <input
              value={settings.heroBadge ?? 'Showroom Resmi Bandung'}
              onChange={(event) => onSettingsChange({ ...settings, heroBadge: event.target.value })}
              className="w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white"
              placeholder="Showroom Resmi Bandung"
            />
          </label>
          <label className="space-y-1 text-xs font-medium text-zinc-300 md:col-span-2">
            Deskripsi
            <textarea
              rows={3}
              value={settings.heroSubtitle || ''}
              onChange={(event) => onSettingsChange({ ...settings, heroSubtitle: event.target.value })}
              className="w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white"
              placeholder="Tulis deskripsi singkat untuk banner..."
            />
          </label>
          <label className="space-y-1 text-xs font-medium text-zinc-300 md:col-span-2">
            Caption foto
            <input
              value={settings.heroCaption || ''}
              onChange={(event) => onSettingsChange({ ...settings, heroCaption: event.target.value })}
              className="w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white"
              placeholder="One Heart. Satu Hati."
            />
          </label>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:col-span-2">
            {heroTextSizeFields.map(({ key, label, min, max, fallback }) => {
              const fontSize = Number(customization[key]) || fallback;
              return (
                <label key={key} className="space-y-2 text-xs font-medium text-zinc-300">
                  <span className="flex items-center justify-between gap-3">
                    {label}
                    <output className="font-mono tabular-nums text-white">{fontSize} px</output>
                  </span>
                  <input
                    type="range"
                    min={min}
                    max={max}
                    step="1"
                    value={fontSize}
                    onChange={(event) => onSettingsChange({
                      ...settings,
                      customization: { ...customization, [key]: Number(event.target.value) },
                    })}
                    className="w-full accent-red-500"
                  />
                </label>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 border-t border-zinc-800 pt-4 md:grid-cols-2">
          <label className="space-y-1 text-xs font-medium text-zinc-300 md:col-span-2">
            Font teks hero (100 pilihan)
            <select
              value={selectedHeroFont}
              onChange={(event) => onSettingsChange({ ...settings, customization: { ...customization, heroTextFont: event.target.value } })}
              style={{ fontFamily: getHeroFontStack(selectedHeroFont) }}
              className="w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white"
            >
              {HERO_FONT_OPTIONS.map((font) => (
                <option key={font} value={font} style={{ fontFamily: getHeroFontStack(font) }}>{font}</option>
              ))}
            </select>
          </label>
          <label className="space-y-1 text-xs font-medium text-zinc-300">
            Animasi foto
            <select
              value={settings.heroAnimation || DEFAULT_CATALOG_ANIMATION}
              onChange={(event) => onSettingsChange({ ...settings, heroAnimation: event.target.value as DealerSettings['heroAnimation'] })}
              className="w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white"
            >
              {HERO_ANIMATION_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </label>
          <label className="space-y-2 text-xs font-medium text-zinc-300 md:col-span-2">
            Kecepatan pergantian foto
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={MIN_CATALOG_ANIMATION_SPEED}
                max={MAX_CATALOG_ANIMATION_SPEED}
                step="1"
                value={normalizeCatalogAnimationSpeed(settings.heroAnimationSpeed ?? DEFAULT_CATALOG_ANIMATION_SPEED)}
                onChange={(event) => onSettingsChange({ ...settings, heroAnimationSpeed: Number(event.target.value) })}
                className="w-full accent-red-500"
              />
              <span className="w-16 text-right text-sm tabular-nums text-white">{normalizeCatalogAnimationSpeed(settings.heroAnimationSpeed ?? DEFAULT_CATALOG_ANIMATION_SPEED)} dtk</span>
            </div>
          </label>
          <label className="flex items-center gap-3 text-xs font-medium text-zinc-300">
            Warna teks
            <input
              type="color"
              value={customization.heroTextColor || '#ffffff'}
              onChange={(event) => onSettingsChange({ ...settings, customization: { ...customization, heroTextColor: event.target.value } })}
              className="h-9 w-12 cursor-pointer rounded border border-zinc-700 bg-zinc-900"
            />
            <span className="font-mono">{customization.heroTextColor || '#ffffff'}</span>
          </label>
          <label className="flex items-center gap-3 text-xs font-medium text-zinc-300">
            Warna teks sorotan
            <input
              type="color"
              value={customization.heroTitleHighlightColor || '#f97316'}
              onChange={(event) => onSettingsChange({ ...settings, customization: { ...customization, heroTitleHighlightColor: event.target.value } })}
              className="h-9 w-12 cursor-pointer rounded border border-zinc-700 bg-zinc-900"
            />
            <span className="font-mono">{customization.heroTitleHighlightColor || '#f97316'}</span>
          </label>
        </div>
      </div>

      {/* Font Selection */}
      <div className="rounded-lg border border-zinc-700 bg-zinc-950 p-6 text-zinc-100">
        <h3 className="mb-4 text-lg font-semibold">Pilih Font</h3>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          {fontOptions.map((font) => (
            <button
              key={font.name}
              type="button"
              onClick={() => handleFontChange(font.name)}
              className={`p-4 rounded-lg border-2 transition text-center font-semibold ${
                customization.font === font.name
                  ? 'border-red-500 bg-red-500/10'
                  : 'border-zinc-700 bg-zinc-900 hover:border-zinc-500'
              }`}
              style={{ fontFamily: font.label }}>
              {font.label}
            </button>
          ))}
        </div>
      </div>

      {/* Color Customization */}
      <div className="rounded-lg border border-zinc-700 bg-zinc-950 p-6 text-zinc-100">
        <h3 className="mb-4 text-lg font-semibold">Warna Tema</h3>

        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm font-medium text-zinc-300">Mode tampilan yang diatur</span>
            <div className="inline-flex rounded-md border border-zinc-700 bg-zinc-900 p-1" role="group" aria-label="Pilih mode warna">
              {(['dark', 'light'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={editingThemeMode === mode}
                  onClick={() => setEditingThemeMode(mode)}
                  className={`rounded px-3 py-2 text-xs font-semibold transition-colors ${editingThemeMode === mode ? 'bg-red-600 text-white' : 'text-zinc-300 hover:bg-zinc-800'}`}
                >
                  {mode === 'dark' ? 'Gelap' : 'Terang'}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <label className="space-y-1 text-xs font-medium text-zinc-300 sm:col-span-1">
              Font mode {editingThemeMode === 'dark' ? 'gelap' : 'terang'}
              <select
                value={activePalette.font || 'jakarta'}
                onChange={(event) => onSettingsChange({
                  ...settings,
                  customization: {
                    ...customization,
                    colorPalettes: {
                      ...customization.colorPalettes,
                      [editingThemeMode]: { ...activePalette, font: event.target.value as ThemeColorPalette['font'] },
                    },
                  },
                })}
                className="w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white"
              >
                <option value="jakarta">Plus Jakarta Sans</option>
                <option value="serif">Serif</option>
                <option value="mono">Monospace</option>
                <option value="system">System</option>
                <option value="outfit">Outfit</option>
                <option value="inter">Inter</option>
                <option value="montserrat">Montserrat</option>
              </select>
            </label>
          </div>

          {/* Color Presets */}
          <div>
            <label className="mb-3 block text-sm font-medium text-zinc-300">Preset warna cepat</label>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              {colorPresets.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => handleColorPreset(preset)}
                  className={`p-4 rounded-lg border-2 transition ${
                    activePalette.primaryColor === preset.primary
                      ? 'border-red-500 bg-red-500/10 shadow-lg'
                      : 'border-zinc-700 bg-zinc-900 hover:border-zinc-500'
                  }`}>
                  <div className="flex gap-2 mb-2">
                    <div
                      className="w-8 h-8 rounded"
                      style={{ backgroundColor: preset.primary }}
                    />
                    <div
                      className="w-8 h-8 rounded"
                      style={{ backgroundColor: preset.accent }}
                    />
                  </div>
                  <p className="text-sm font-medium text-zinc-300">{preset.name}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Custom Colors */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {themeColorFields.map(({ key, label, fallback }) => (
              <div key={key} className="space-y-2">
                <label className="block text-xs font-medium text-zinc-300">{label}</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={activePalette[key] || fallback}
                    onChange={(event) => handleColorChange(key, event.target.value)}
                    aria-label={`Pilih ${label.toLowerCase()}`}
                    className="h-10 w-12 cursor-pointer rounded border border-zinc-700 bg-zinc-900 p-1"
                  />
                  <input
                    type="text"
                    value={activePalette[key] || fallback}
                    onChange={(event) => handleColorChange(key, event.target.value)}
                    aria-label={`Kode hex ${label.toLowerCase()}`}
                    className="min-w-0 flex-1 rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm font-mono text-white"
                    placeholder={fallback}
                  />
                </div>
                <div className="h-2 w-full rounded-full" style={{ backgroundColor: activePalette[key] || fallback }} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Preview */}
      <div className="rounded-lg border border-zinc-700 p-6" style={{ backgroundColor: activePalette.backgroundColor, color: activePalette.textColor }}>
        <h3 className="mb-4 text-lg font-semibold">Preview mode {editingThemeMode === 'dark' ? 'gelap' : 'terang'}</h3>
        <div
          className="w-full rounded-lg border p-8 text-center"
          style={{
            backgroundColor: activePalette.panelColor,
            borderColor: activePalette.mutedColor,
            fontFamily: activePalette.font === 'serif' ? 'Georgia, serif' : activePalette.font === 'mono' ? 'monospace' : activePalette.font === 'system' ? 'system-ui, sans-serif' : activePalette.font === 'outfit' ? 'Outfit, sans-serif' : activePalette.font === 'inter' ? 'Inter, sans-serif' : activePalette.font === 'montserrat' ? 'Montserrat, sans-serif' : '"Plus Jakarta Sans", sans-serif',
          }}>
          <div
            className="mb-4 inline-block rounded-lg px-6 py-3 text-lg font-bold"
            style={{
              backgroundColor: activePalette.primaryColor,
              color: activePalette.textColor,
            }}>
            Tombol Utama
          </div>
          <div
            className="ml-2 inline-block rounded-lg px-6 py-3 text-lg font-bold"
            style={{
              backgroundColor: activePalette.accentColor,
              color: activePalette.textColor,
            }}>
            Tombol Aksen
          </div>
          <p
            className="mt-6 text-base"
            style={{
              color: activePalette.mutedColor,
            }}>
            Ini adalah contoh teks dengan warna yang Anda pilih
          </p>
        </div>
      </div>
    </div>
  );
}
