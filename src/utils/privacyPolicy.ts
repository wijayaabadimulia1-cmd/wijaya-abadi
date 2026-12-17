export interface PrivacyPolicyTextSegment {
  text: string;
  href?: string;
}

export interface PrivacyPolicySection {
  heading: string;
  paragraphs: PrivacyPolicyTextSegment[][];
}

export const privacyPolicySections: PrivacyPolicySection[] = [
  {
    heading: 'Informasi yang kami kumpulkan',
    paragraphs: [[
      { text: 'Saat Anda mengirim formulir minat, kami menyimpan nama, nomor WhatsApp, pilihan motor, metode pembayaran, estimasi DP, dan catatan yang Anda tulis. Formulir ulasan dapat menyimpan nama, motor, rating, komentar, lampiran, serta email dan nomor telepon jika Anda mengisinya.' },
    ]],
  },
  {
    heading: 'Tujuan dan penyimpanan',
    paragraphs: [[
      { text: 'Data formulir minat digunakan untuk menindaklanjuti pertanyaan dan konsultasi pembelian. Lead disimpan di sistem situs sampai dihapus oleh admin. Ulasan menunggu persetujuan admin; ulasan yang disetujui dapat menampilkan nama, motor, rating, komentar, dan lampiran. Email dan nomor telepon ulasan tidak ditampilkan pada daftar ulasan publik.' },
    ]],
  },
  {
    heading: 'Akses data',
    paragraphs: [[
      { text: 'Data formulir yang disimpan di sistem situs hanya dapat diakses oleh admin yang mengelola permintaan dan ulasan. Kami tidak membagikan data formulir tersebut kepada pihak lain.' },
    ]],
  },
  {
    heading: 'WhatsApp dan layanan pihak ketiga',
    paragraphs: [[
      { text: 'Setelah formulir minat disimpan, situs membuka WhatsApp dengan pesan yang telah diisi menggunakan detail permintaan Anda. Pesan tersebut baru dikirim ke WhatsApp jika Anda menekan tombol Kirim. Penggunaan WhatsApp mengikuti ' },
      { text: 'kebijakan privasi WhatsApp', href: 'https://www.whatsapp.com/legal/privacy-policy' },
      { text: '. Situs ini juga menggunakan tag Google untuk pengukuran kunjungan dan iklan; data penggunaan browser dapat diproses sesuai ' },
      { text: 'kebijakan privasi Google', href: 'https://policies.google.com/privacy?hl=id' },
      { text: '. Situs juga mencatat klik tombol WhatsApp berupa ID sesi acak, alamat halaman, dan label tombol untuk mengukur penggunaan; catatan klik ini tidak memuat nama, nomor telepon, atau isi formulir Anda.' },
    ]],
  },
  {
    heading: 'Ulasan dan informasi sensitif',
    paragraphs: [[
      { text: 'Ulasan hanya ditampilkan setelah disetujui admin. Jangan masukkan kata sandi, kode OTP, nomor kartu, CVV, atau informasi keuangan sensitif ke kolom pesan maupun ulasan. Situs ini tidak meminta informasi tersebut untuk konsultasi motor.' },
    ]],
  },
  {
    heading: 'Permintaan terkait data',
    paragraphs: [[
      { text: 'Untuk bertanya, memperbarui, atau meminta penghapusan data, hubungi tim melalui WhatsApp. Admin akan meninjau permintaan dan mengelola data pada sistem situs.' },
    ]],
  },
];
