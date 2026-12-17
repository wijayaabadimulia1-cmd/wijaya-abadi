import React from 'react';
import type { DealerSettings } from '../types';
import { createWhatsAppUrl } from '../utils/whatsapp';
import { privacyPolicySections } from '../utils/privacyPolicy';

export function PrivacyPolicyPage({ settings }: { settings: DealerSettings }) {
  const whatsappUrl = createWhatsAppUrl(
    settings.phone,
    'Halo, saya ingin bertanya atau mengajukan permintaan terkait data pribadi saya.',
  );

  return (
    <article className="mx-auto max-w-4xl px-4 py-12 text-zinc-100 sm:px-6 lg:px-8">
      <header className="mb-10 border-b border-white/10 pb-6">
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-red-300">Informasi pelanggan</p>
        <h1 className="mt-3 text-3xl font-black sm:text-4xl">Kebijakan Privasi</h1>
        <p className="mt-3 text-sm text-zinc-400">Pengelola: PT WIJAYA ABADI MULIA</p>
      </header>

      <div className="space-y-8 text-sm leading-7 text-zinc-300">
        {privacyPolicySections.map((section) => (
          <section key={section.heading}>
            <h2 className="text-lg font-bold text-white">{section.heading}</h2>
            {section.paragraphs.map((paragraph, index) => (
              <p key={index} className="mt-2">
                {paragraph.map((segment, segmentIndex) => segment.href ? (
                  <a
                    key={segmentIndex}
                    href={segment.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline hover:text-white"
                  >
                    {segment.text}
                  </a>
                ) : (
                  <React.Fragment key={segmentIndex}>{segment.text}</React.Fragment>
                ))}
              </p>
            ))}
          </section>
        ))}

        <section>
          <h2 className="text-lg font-bold text-white">Hubungi kami</h2>
          <p className="mt-2">
            Gunakan WhatsApp di bawah untuk bertanya atau mengajukan permintaan terkait data pribadi Anda.
          </p>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex rounded-full bg-emerald-700 px-5 py-2.5 font-bold text-white hover:bg-emerald-800"
          >
            Hubungi tim melalui WhatsApp
          </a>
        </section>
      </div>
    </article>
  );
}
