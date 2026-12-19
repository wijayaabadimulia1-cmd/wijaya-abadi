import { fitSeoDescription, fitSeoTitle } from './seoMetadata';

export interface MotorSeoContent {
  title: string;
  description: string;
  guidanceTitle: string;
  guidanceText: string;
}

export function getMotorSeoContent(hostname: string, motorName: string, dealerName: string): MotorSeoContent {
  const host = hostname.toLocaleLowerCase('en-US').replace(/:\d+$/, '').replace(/^www\./, '');
  const isCreditSite = host === 'kreditmotorhonda.id' || host.endsWith('.kreditmotorhonda.id');
  const isSimulationSite = host === 'solusikreditmotor.cloud' || host.endsWith('.solusikreditmotor.cloud');
  const isWijayaSite = host === 'wijaya.kreditmotorhonda.tech';

  if (isSimulationSite) {
    return {
      title: fitSeoTitle(`${motorName} Bandung | Simulasi DP & Cicilan`),
      description: fitSeoDescription(`Bandingkan estimasi DP, cicilan, dan tenor ${motorName} melalui simulasi kredit Honda Bandung. Hasil hanya perkiraan; cek harga serta stok dengan sales.`),
      guidanceTitle: `Cara membandingkan simulasi ${motorName}`,
      guidanceText: `Gunakan simulator di beranda untuk membandingkan DP dan tenor. Hasil bukan penawaran final atau jaminan persetujuan; konfirmasi nilai akhir dengan ${dealerName}.`,
    };
  }

  if (isCreditSite) {
    return {
      title: fitSeoTitle(`${motorName} Bandung | Kredit & Promo Honda`),
      description: fitSeoDescription(`Cek ${motorName} di Bandung, lalu tanyakan estimasi DP, cicilan, tenor, dan promo. Syarat serta persetujuan mengikuti ketentuan pembiayaan.`),
      guidanceTitle: `Pilihan kredit ${motorName}`,
      guidanceText: `Estimasi DP dan cicilan dipengaruhi varian, program, tenor, serta hasil penilaian perusahaan pembiayaan. Konfirmasikan syarat terbaru kepada ${dealerName}.`,
    };
  }

  if (isWijayaSite) {
    return {
      title: fitSeoTitle(`${motorName} Bandung | Dealer Honda Wijaya Abadi`),
      description: fitSeoDescription(`Dapatkan informasi ${motorName} Bandung dari ${dealerName}. Tanyakan harga terbaru, pilihan warna, stok unit, serta konsultasi tunai atau kredit.`),
      guidanceTitle: `Konsultasi unit ${motorName}`,
      guidanceText: `Sebutkan varian, warna yang dicari, dan rencana pembelian saat menghubungi ${dealerName} agar tim dapat membantu mengonfirmasi informasi terkini.`,
    };
  }

  return {
    title: fitSeoTitle(`${motorName} Bandung | Harga & Spesifikasi Honda`),
    description: fitSeoDescription(`Lihat harga dan spesifikasi ${motorName} di Bandung. Konfirmasi harga OTR, varian, warna, stok, dan promo terbaru kepada ${dealerName}.`),
    guidanceTitle: `Informasi unit ${motorName}`,
    guidanceText: `Harga dan stok dapat berubah. Konfirmasi harga OTR, varian, warna, serta promo yang berlaku kepada ${dealerName} sebelum berkunjung.`,
  };
}
