import type { ThemeColorPalette, ThemeMode } from './types';

export const MAX_MOTOR_IMAGES = 15;
export const MAX_HERO_IMAGES = 15;
export const MAX_PROMO_IMAGES = 5;
export const MAX_IMAGE_UPLOAD_BYTES = 100 * 1024 * 1024;
export const MAX_TESTIMONIAL_MEDIA = 5;
export const MAX_TESTIMONIAL_IMAGE_BYTES = 10 * 1024 * 1024;
export const MAX_TESTIMONIAL_VIDEO_BYTES = 50 * 1024 * 1024;
export const DEFAULT_FEATURED_MOTOR_ROTATION_INTERVAL = 20;
export const MIN_FEATURED_MOTOR_ROTATION_INTERVAL = 5;
export const MAX_FEATURED_MOTOR_ROTATION_INTERVAL = 60;

export function normalizeFeaturedMotorRotationInterval(value: unknown): number {
	const interval = Number(value);
	if (!Number.isFinite(interval)) return DEFAULT_FEATURED_MOTOR_ROTATION_INTERVAL;
	return Math.min(MAX_FEATURED_MOTOR_ROTATION_INTERVAL, Math.max(MIN_FEATURED_MOTOR_ROTATION_INTERVAL, Math.round(interval)));
}

export const DEFAULT_SEO_TITLE = 'Dealer Motor Honda Bandung | Promo, Harga & Kredit';
export const DEFAULT_SEO_DESCRIPTION = 'Dealer Honda Bandung menyediakan informasi harga motor Honda terbaru, promo menarik, DP ringan, cicilan terjangkau, simulasi kredit, dan konsultasi cepat melalui WhatsApp.';
export interface SeoDomainHomeProfile {
	title: string;
	description: string;
	keywords: string;
	focusKeyword: string;
	promoTitle?: string;
	promoDescription?: string;
	promoKeywords?: string;
	heading: string;
	heroMainTitle: string;
	heroTitleHighlight: string;
	heroSubtitle: string;
	focusTitle: string;
	focusDescription: string;
	focusLinkLabel: string;
	focusLinkHref: string;
}

export const SEO_DOMAIN_HOME_PROFILES: Record<string, SeoDomainHomeProfile> = {
	'kreditmotorhonda.tech': {
		title: 'Dealer Motor Honda Bandung | Harga, Promo & Kredit',
		description: 'Temukan dealer motor Honda di Bandung. Lihat katalog, harga OTR, promo Honda Bandung, dan pilihan kredit motor Honda; konfirmasi stok serta ketentuan terbaru dengan tim sales.',
		keywords: 'dealer motor Honda Bandung, harga motor Honda Bandung, promo Honda Bandung, kredit motor Honda, katalog motor Honda Bandung',
		focusKeyword: 'dealer motor Honda Bandung',
		heading: 'Dealer Motor Honda Bandung',
		heroMainTitle: 'Dealer Motor Honda',
		heroTitleHighlight: 'Bandung',
		heroSubtitle: 'Jelajahi katalog motor Honda, cek harga OTR dan promo yang tersedia, lalu konsultasikan pilihan unit dengan Honda Wijaya Abadi Mulia di Bandung.',
		focusTitle: 'Temukan motor Honda sesuai kebutuhan Anda',
		focusDescription: 'Lihat pilihan tipe dan kategori motor Honda, bandingkan informasi harga yang tersedia, lalu hubungi dealer untuk memastikan stok, warna, dan promo terbaru.',
		focusLinkLabel: 'Jelajahi katalog motor',
		focusLinkHref: '#katalog',
	},
	'kreditmotorhonda.id': {
		title: 'Kredit Motor Honda Bandung 2026 | DP Ringan & Promo Resmi',
		description: 'Kredit motor Honda Bandung dari dealer resmi Wijaya Abadi Mulia. Cek harga OTR, simulasi DP dan cicilan, stok unit, serta promo Honda Bandung; konsultasikan syarat kredit terbaru via WhatsApp.',
		keywords: 'kredit motor Honda Bandung, dealer resmi Honda Bandung, harga motor Honda Bandung 2026, promo kredit motor Honda Bandung, simulasi kredit Vario 160 Bandung, harga PCX 160 OTR Bandung, DP Scoopy Bandung',
		focusKeyword: 'kredit motor Honda Bandung',
		promoTitle: 'Promo Kredit Motor Honda Bandung | Penawaran Terbaru',
		promoDescription: 'Lihat promo motor Honda di Bandung yang tersedia. Cek ketentuan program, pilihan unit, estimasi DP dan cicilan, lalu konsultasikan detailnya melalui WhatsApp.',
		promoKeywords: 'promo motor Honda Bandung, promo kredit Honda Bandung, promo motor Honda terbaru, DP motor Honda Bandung',
		heading: 'Kredit Motor Honda Bandung',
		heroMainTitle: 'Kredit Motor Honda',
		heroTitleHighlight: 'Bandung',
		heroSubtitle: 'Bandingkan motor Honda dan konsultasikan pilihan DP, tenor, serta angsuran. Nilai simulasi mengikuti tipe, program yang berlaku, dan persetujuan pembiayaan.',
		focusTitle: 'Rencanakan pembelian motor dengan informasi kredit',
		focusDescription: 'Pahami pilihan unit dan tanyakan skema DP maupun tenor yang sedang berlaku. Angka angsuran merupakan estimasi awal dan perlu dikonfirmasi berdasarkan program serta persetujuan pembiayaan.',
		focusLinkLabel: 'Buka simulasi kredit',
		focusLinkHref: '#simulasi',
	},
	'solusikreditmotor.cloud': {
		title: 'Simulasi Kredit Motor Honda Bandung | DP & Cicilan',
		description: 'Gunakan simulasi kredit motor Honda Bandung untuk membandingkan estimasi DP, cicilan, dan tenor. Pilih tipe motor, tinjau perhitungan, lalu konfirmasikan harga serta ketersediaan unit dengan sales.',
		keywords: 'simulasi kredit motor Honda Bandung, hitung cicilan motor, estimasi DP Honda, tenor kredit motor',
		focusKeyword: 'simulasi kredit motor Honda Bandung',
		heading: 'Simulasi Kredit Motor Honda Bandung',
		heroMainTitle: 'Simulasi Kredit Motor Honda',
		heroTitleHighlight: 'Bandung',
		heroSubtitle: 'Gunakan simulator untuk membandingkan estimasi DP dan angsuran berdasarkan tipe motor serta tenor. Hasil simulasi bukan persetujuan kredit.',
		focusTitle: 'Bandingkan estimasi DP dan angsuran',
		focusDescription: 'Pilih tipe motor dan tenor untuk melihat perkiraan biaya sebelum berkonsultasi. Hasil kalkulasi hanya simulasi, bukan penawaran final ataupun jaminan persetujuan kredit.',
		focusLinkLabel: 'Hitung estimasi kredit',
		focusLinkHref: '#simulasi',
	},
};

export function getSeoDomainHomeProfile(hostname: string): SeoDomainHomeProfile | undefined {
	const normalizedHostname = String(hostname || '')
		.toLocaleLowerCase('en-US')
		.replace(/:\d+$/, '')
		.replace(/^www\./, '');
	return SEO_DOMAIN_HOME_PROFILES[normalizedHostname];
}
export const DEFAULT_SEO_FOCUS_KEYWORD = 'kredit motor Honda Bandung';
export const DEFAULT_SEO_KEYWORDS = 'dealer motor Honda Bandung, harga motor Honda Bandung, kredit motor Honda Bandung, simulasi kredit Honda, promo motor Honda Bandung, DP motor Honda, tenor motor Honda, Honda Beat Bandung, Honda Scoopy Bandung, Honda Vario Bandung, Honda PCX Bandung, Honda ADV Bandung, dealer Honda Bandung, Honda Wijaya Abadi Mulia Motor';
export const DEFAULT_SEO_CANONICAL_URL = 'https://kreditmotorhonda.tech/';
export const DEFAULT_SEO_ROBOTS = 'index, follow';

export const HONDA_WIJAYA_COLOR_PALETTES: Record<ThemeMode, ThemeColorPalette> = {
	light: {
		primaryColor: '#e60012',
		secondaryColor: '#38bdf8',
		accentColor: '#ff2638',
		backgroundColor: '#f7f7f8',
		panelColor: '#ffffff',
		cardColor: '#ffffff',
		elevatedColor: '#ffffff',
		borderColor: '#e4e4e7',
		textColor: '#171717',
		mutedColor: '#52525b',
		heroTextColor: '#171717',
		heroTitleHighlightColor: '#e60012',
	},
	dark: {
		primaryColor: '#ff2638',
		secondaryColor: '#38bdf8',
		accentColor: '#ff3548',
		backgroundColor: '#25282d',
		panelColor: '#34383f',
		cardColor: '#3d424a',
		elevatedColor: '#474d56',
		borderColor: '#59616b',
		textColor: '#ffffff',
		mutedColor: '#e0e3e8',
		heroTextColor: '#ffffff',
		heroTitleHighlightColor: '#ff3548',
	},
};

export const WIJAYA_ENERJIK_COLOR_PALETTES: Record<ThemeMode, ThemeColorPalette> = {
	light: {
		primaryColor: '#d71920',
		secondaryColor: '#15191f',
		accentColor: '#ed2939',
		backgroundColor: '#f3f5f7',
		panelColor: '#ffffff',
		cardColor: '#ffffff',
		elevatedColor: '#ffffff',
		borderColor: '#dfe3e8',
		textColor: '#181c21',
		mutedColor: '#5b6570',
		heroTextColor: '#15191f',
		heroTitleHighlightColor: '#d71920',
	},
	dark: {
		primaryColor: '#ff3445',
		secondaryColor: '#f4f6f8',
		accentColor: '#ff5966',
		backgroundColor: '#111418',
		panelColor: '#191d23',
		cardColor: '#20252d',
		elevatedColor: '#292f38',
		borderColor: '#3a424c',
		textColor: '#f5f6f8',
		mutedColor: '#bec5cd',
		heroTextColor: '#ffffff',
		heroTitleHighlightColor: '#ff4656',
	},
};

export const WIJAYA_SPORT_COLOR_PALETTES: Record<ThemeMode, ThemeColorPalette> = {
	light: {
		primaryColor: '#e40521',
		secondaryColor: '#15191f',
		accentColor: '#c4e84a',
		backgroundColor: '#f3f5f7',
		panelColor: '#ffffff',
		cardColor: '#ffffff',
		elevatedColor: '#ffffff',
		borderColor: '#dce1e7',
		textColor: '#15191f',
		mutedColor: '#59616b',
		heroTextColor: '#15191f',
		heroTitleHighlightColor: '#e40521',
	},
	dark: {
		primaryColor: '#ff3048',
		secondaryColor: '#f3f5f7',
		accentColor: '#c4e84a',
		backgroundColor: '#11151a',
		panelColor: '#1a2027',
		cardColor: '#202831',
		elevatedColor: '#2a333e',
		borderColor: '#39434f',
		textColor: '#f3f5f7',
		mutedColor: '#b8c1cc',
		heroTextColor: '#f3f5f7',
		heroTitleHighlightColor: '#ff3048',
	},
};
