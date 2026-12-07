import { ArrowRight, Calculator, ClipboardList, ShieldCheck } from 'lucide-react';

interface WijayaSportCreditGuideProps {
  whatsappUrl: string;
}

const consultationSteps = [
  {
    number: '01',
    title: 'Pilih unit',
    description: 'Temukan model yang sesuai dari katalog motor.',
    icon: ClipboardList,
  },
  {
    number: '02',
    title: 'Atur simulasi',
    description: 'Bandingkan estimasi uang muka dan pilihan tenor.',
    icon: Calculator,
  },
  {
    number: '03',
    title: 'Konfirmasi detail',
    description: 'Tanyakan dokumen dan ketentuan terbaru kepada sales.',
    icon: ShieldCheck,
  },
];

export function WijayaSportCreditGuide({ whatsappUrl }: WijayaSportCreditGuideProps) {
  return (
    <section id="syarat-kredit" className="wijaya-sport-guide" aria-labelledby="wijaya-sport-guide-title">
      <div className="wijaya-sport-guide__inner">
        <header className="wijaya-sport-guide__heading">
          <span>Tahapan pengajuan</span>
          <h2 id="wijaya-sport-guide-title">Kredit motor, langkah demi langkah</h2>
          <p>Persyaratan dan keputusan pembiayaan mengikuti kebijakan perusahaan pembiayaan serta profil pemohon.</p>
        </header>

        <div className="wijaya-sport-guide__grid">
          <article className="wijaya-sport-guide__requirements">
            <div className="wijaya-sport-guide__icon"><ShieldCheck aria-hidden="true" /></div>
            <p className="wijaya-sport-guide__eyebrow">Sebelum mengajukan</p>
            <h3>Siapkan informasi pilihan Anda</h3>
            <p className="wijaya-sport-guide__copy">
              Bawa detail motor dan rencana kredit saat berkonsultasi. Sales akan membantu mengonfirmasi dokumen yang diminta oleh pihak pembiayaan.
            </p>
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
              Tanyakan persyaratan <ArrowRight aria-hidden="true" />
            </a>
          </article>

          <div className="wijaya-sport-guide__steps">
            <h3>Alur konsultasi</h3>
            <ol>
              {consultationSteps.map(({ number, title, description, icon: Icon }) => (
                <li key={number}>
                  <span className="wijaya-sport-guide__step-icon"><Icon aria-hidden="true" /></span>
                  <span className="wijaya-sport-guide__step-number">{number}</span>
                  <span className="wijaya-sport-guide__step-copy">
                    <strong>{title}</strong>
                    <small>{description}</small>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
