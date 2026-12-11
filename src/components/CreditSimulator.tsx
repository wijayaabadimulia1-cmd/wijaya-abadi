import React, { useState, useEffect, useMemo } from 'react';
import { ArrowRight, CalendarDays, Check, CheckCircle2, Handshake, Info, Percent, Search, ShieldCheck, X, Zap } from 'lucide-react';
import { Motor, DealerSettings, FIFPriceList } from '../types';
import { formatRupiah } from '../services/api';
import { getFIFPriceListModel, getMotorOtrPrice } from '../services/fifPriceList';
import { responsiveUploadImageUrl } from '../utils/images';

export function filterSimulatorMotors(motors: Motor[], searchQuery: string): Motor[] {
  const searchTerms = searchQuery.trim().toLocaleLowerCase('id-ID').split(/\s+/).filter(Boolean);
  if (!searchTerms.length) return motors;

  return motors.filter((motor) => {
    const searchableText = [motor.name, motor.category, ...(motor.specs || [])]
      .filter(Boolean)
      .join(' ')
      .toLocaleLowerCase('id-ID');
    return searchTerms.every((term) => searchableText.includes(term));
  });
}

export function getDefaultSimulatorMotorId(motors: Motor[], preferredMotorId?: string): string {
  return preferredMotorId
    || motors.find((motor) => /\bicon\s*e\b/i.test(motor.name))?.id
    || motors[0]?.id
    || '';
}

function formatCompactInstallment(amount: number) {
  if (amount >= 1_000_000) {
    return `${(amount / 1_000_000).toLocaleString('id-ID', { maximumFractionDigits: 1 })} Jt/bln`;
  }
  return `${Math.round(amount / 1_000)} Rb/bln`;
}

interface CreditSimulatorProps {
  motors: Motor[];
  priceList: FIFPriceList;
  selectedMotor?: Motor | null;
  settings: DealerSettings;
  onApplyCredit: (motor: Motor, dpSummary: string, installmentSummary: string) => void;
}

export const CreditSimulator: React.FC<CreditSimulatorProps> = ({
  motors,
  priceList,
  selectedMotor,
  settings,
  onApplyCredit,
}) => {
  const [currentMotorId, setCurrentMotorId] = useState<string>(
    getDefaultSimulatorMotorId(motors, selectedMotor?.id)
  );
  const [motorSearch, setMotorSearch] = useState('');

  useEffect(() => {
    const section = document.getElementById('simulasi');
    if (!section || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver(([entry]) => {
      document.documentElement.classList.toggle('credit-simulator-visible', Boolean(entry?.isIntersecting));
    });
    observer.observe(section);

    return () => {
      observer.disconnect();
      document.documentElement.classList.remove('credit-simulator-visible');
    };
  }, []);

  // Sync when selectedMotor changes from outside
  useEffect(() => {
    if (selectedMotor) {
      setCurrentMotorId(selectedMotor.id);
    } else if (motors.length > 0 && !currentMotorId) {
      setCurrentMotorId(getDefaultSimulatorMotorId(motors));
    }
  }, [selectedMotor, motors]);

  const activeMotor = useMemo(() => {
    return motors.find((m) => m.id === currentMotorId) || motors[0];
  }, [motors, currentMotorId]);
  const filteredMotors = useMemo(
    () => filterSimulatorMotors(motors, motorSearch),
    [motors, motorSearch],
  );
  const selectableMotors = useMemo(() => {
    const selected = motors.find((motor) => motor.id === currentMotorId);
    if (!selected || filteredMotors.some((motor) => motor.id === selected.id)) return filteredMotors;
    return [selected, ...filteredMotors];
  }, [motors, currentMotorId, filteredMotors]);
  const priceListModel = activeMotor ? getFIFPriceListModel(activeMotor.name, priceList) : undefined;

  const motorPrice = useMemo(() => {
    if (!activeMotor) return 20000000;
    return getMotorOtrPrice(activeMotor, priceList) || 20000000;
  }, [activeMotor, priceList]);

  // Match the featured example while keeping all presets selectable.
  const [dpPercent, setDpPercent] = useState<number>(25);
  const dpPresetOptions = [10, 13, 15, 20, 25];
  const tenorOptions = priceList.tenors.length ? priceList.tenors : [11, 17, 23, 29, 35];
  const [tenorMonths, setTenorMonths] = useState<number>(35);
  // Flat annual interest rate estimate (typical 8.5% - 11%)
  const [annualRate, setAnnualRate] = useState<number>(9.5);

  // Computed values
  const rawDpAmount = (motorPrice * dpPercent) / 100;
  const priceListOption = priceListModel?.options[String(dpPercent)];
  const tenorIndex = priceList.tenors.indexOf(tenorMonths) + 1;
  const listedInstallment = tenorIndex > 0 ? priceListOption?.[tenorIndex] : undefined;
  const hasListedInstallment = Boolean(priceListOption?.[0] && listedInstallment);
  const dpAmount = hasListedInstallment
    ? Math.min(motorPrice, priceListOption![0])
    : Math.min(motorPrice, Math.ceil(rawDpAmount / 100_000) * 100_000);
  const loanPrincipal = Math.max(0, motorPrice - dpAmount);
  const years = tenorMonths / 12;
  const totalInterest = loanPrincipal * (annualRate / 100) * years;
  const estimatedTotalLoanRepay = loanPrincipal + totalInterest;
  const monthlyInstallment = hasListedInstallment
    ? listedInstallment!
    : Math.round(estimatedTotalLoanRepay / tenorMonths);
  const totalLoanRepay = hasListedInstallment
    ? listedInstallment! * tenorMonths
    : estimatedTotalLoanRepay;
  const totalCustomerSpend = dpAmount + totalLoanRepay;
  const installmentForTenor = (months: number) => {
    const index = priceList.tenors.indexOf(months) + 1;
    const listedAmount = index > 0 ? priceListOption?.[index] : undefined;
    if (listedAmount) return listedAmount;
    const fallbackDp = Math.min(motorPrice, Math.ceil((motorPrice * dpPercent / 100) / 100_000) * 100_000);
    const principal = Math.max(0, motorPrice - fallbackDp);
    return Math.round((principal * (1 + annualRate / 100 * months / 12)) / months);
  };

  const handleApply = () => {
    if (!activeMotor) return;
    const dpSummary = `${formatRupiah(dpAmount)} (${dpPercent}%)`;
    const installmentSummary = `${formatRupiah(monthlyInstallment)} / bln (${tenorMonths} bulan)`;
    onApplyCredit(activeMotor, dpSummary, installmentSummary);
  };

  return (
    <section id="simulasi" className="simulator-section relative overflow-hidden">
      <h2 className="sr-only">Simulasi Kredit Motor Honda</h2>
      <div className="simulator-page-frame relative z-10">

        {/* Simulator Container */}
        <div className="simulator-container bg-zinc-900/60 backdrop-blur-md border border-white/10 rounded-3xl shadow-2xl max-w-7xl mx-auto">
          <div className="simulator-layout grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
            
            {/* Left Column: Form Controls */}
            <div className="simulator-controls lg:col-span-7">
              <div className="simulator-unit-heading">
                <span className="simulator-honda-logo"><img src="/favicon-honda.png" alt="" aria-hidden="true" /></span>
                <span>Pilih Unit Motor <strong>Honda</strong></span>
              </div>
              {/* Select Motor */}
              <div className="simulator-motor-picker">
                <div className="relative mb-2">
                  <Search aria-hidden="true" className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                  <input
                    type="text"
                    aria-label="Cari unit berdasarkan nama, jenis, atau spesifikasi"
                    value={motorSearch}
                    onChange={(event) => setMotorSearch(event.target.value)}
                    placeholder="Cari nama atau jenis motor..."
                    className="w-full rounded-xl border border-white/15 bg-zinc-950 py-3 pl-10 pr-10 text-sm text-white placeholder:text-zinc-500 focus:border-red-500 focus:outline-none"
                  />
                  {motorSearch && (
                    <button
                      type="button"
                      onClick={() => setMotorSearch('')}
                      aria-label="Hapus pencarian unit"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
                    >
                      <X aria-hidden="true" className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <p aria-live="polite" className="mb-2 text-xs text-zinc-500">
                  {!motors.length
                    ? 'Belum ada unit motor.'
                    : motorSearch.trim()
                      ? filteredMotors.length
                        ? `${filteredMotors.length} unit ditemukan.`
                        : 'Tidak ada unit yang cocok.'
                      : `${motors.length} unit tersedia.`}
                </p>
                {motorSearch.trim() && filteredMotors.length > 0 && (
                  <div className="mb-2 grid max-h-52 grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-2" role="group" aria-label="Pilih hasil pencarian unit motor">
                    {filteredMotors.map((motor) => (
                      <button
                        key={motor.id}
                        type="button"
                        aria-pressed={currentMotorId === motor.id}
                        onClick={() => setCurrentMotorId(motor.id)}
                        className={`rounded-xl border px-3 py-2 text-left transition ${
                          currentMotorId === motor.id
                            ? 'border-red-500 bg-red-500/10'
                            : 'border-white/10 bg-zinc-950/70 hover:border-red-500/50'
                        }`}
                      >
                        <span className="block text-xs font-bold text-white">{motor.name}</span>
                        <span className="mt-1 flex justify-between gap-2 text-[11px] text-zinc-400">
                          <span>{motor.category}</span>
                          <span>{formatRupiah(getMotorOtrPrice(motor))}</span>
                        </span>
                      </button>
                    ))}
                  </div>
                )}
                <select
                  id="simulator-motor"
                  value={currentMotorId}
                  onChange={(e) => setCurrentMotorId(e.target.value)}
                  className="w-full bg-zinc-950 border border-white/15 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-red-500 font-medium"
                >
                  {!selectableMotors.length && <option value="" disabled>Tidak ada unit tersedia</option>}
                  {selectableMotors.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} — ({formatRupiah(getMotorOtrPrice(m))})
                    </option>
                  ))}
                </select>
              </div>

              {/* Price Indicator */}
              <div className="simulator-price flex items-center justify-between p-3.5 bg-zinc-950/80 rounded-xl border border-white/5">
                <span className="text-xs text-zinc-400 font-medium">Harga OTR Bandung</span>
                <span className="text-base font-bold text-white">{formatRupiah(motorPrice)}</span>
              </div>

              {/* Down Payment (DP) */}
              <div className="simulator-dp-controls">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                    Uang Muka (DP)
                  </label>
                  <span className="text-sm font-bold text-red-400">
                    {formatRupiah(dpAmount)} ({dpPercent}%)
                  </span>
                </div>

                <div className="simulator-option-grid grid grid-cols-5 gap-2 mt-3" role="group" aria-label="Pilih persentase uang muka">
                  {dpPresetOptions.map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      aria-pressed={dpPercent === pct}
                      onClick={() => setDpPercent(pct)}
                      className={`py-1.5 text-xs font-semibold rounded-lg border transition-all ${
                        dpPercent === pct
                          ? 'bg-red-600 text-white border-red-500 shadow-md shadow-red-900/40'
                          : 'bg-zinc-950 text-zinc-400 border-white/10 hover:text-white hover:border-white/20'
                      }`}
                    >
                      {dpPercent === pct && <Check aria-hidden="true" />}
                      {pct}%
                      {dpPercent === pct && <Check aria-hidden="true" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tenor (Bulan) */}
              <div className="simulator-tenor-controls">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                    Tenor (Jangka Waktu)
                  </label>
                  <span className="text-sm font-bold text-zinc-200">{tenorMonths} Bulan</span>
                </div>

                <div className="simulator-tenor-options grid grid-cols-5 gap-2">
                  {tenorOptions.map((months) => (
                    <button
                      key={months}
                      type="button"
                      aria-pressed={tenorMonths === months}
                      onClick={() => setTenorMonths(months)}
                      className={`py-3 px-2 rounded-xl text-center border transition-all ${
                        tenorMonths === months
                          ? 'bg-red-600 text-white border-red-500 font-bold shadow-lg shadow-red-900/30'
                          : 'bg-zinc-950 text-zinc-300 border-white/10 hover:border-white/20 font-medium'
                      }`}
                    >
                      <div className="text-sm">{months} bln</div>
                      <div className={`text-[10px] font-normal ${tenorMonths === months ? 'text-white' : 'text-zinc-500'}`}>
                        {formatCompactInstallment(installmentForTenor(months))}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Legal disclaimer */}
              <div className="simulator-disclaimer flex items-start gap-2 text-[11px] text-zinc-500 bg-zinc-950/40 p-3 rounded-xl border border-white/5">
                <Info className="w-4 h-4 shrink-0 mt-0.5 text-zinc-400" />
                <span>
                  Simulasi ini bersifat estimasi. Bunga dan cicilan resmi disesuaikan dengan ketentuan leasing tertentu. (FIFGROUP, OTO, ADIRA Finance, dll).
                </span>
              </div>
            </div>

            {/* Right Column: Calculation Result Card */}
            <div className="simulator-result lg:col-span-5 flex flex-col justify-between bg-gradient-to-b from-zinc-950 to-zinc-900/90 rounded-2xl border border-red-500/20 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-red-600/10 rounded-full blur-2xl pointer-events-none" />

              <div>
                <div className="simulator-result-heading">
                  <CheckCircle2 aria-hidden="true" />
                  Hasil Perhitungan Cicilan
                </div>
                
                {/* Active Motor Preview */}
                {activeMotor && (
                  <div className="simulator-motor-preview">
                    <div className="simulator-motor-image">
                      <img
                        src={responsiveUploadImageUrl(activeMotor.images?.[0] || activeMotor.image, 96)}
                        alt={activeMotor.name}
                        width={96}
                        height={96}
                        loading="lazy"
                        decoding="async"
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>
                    <div>
                      <h3>{activeMotor.name}</h3>
                      <p>{activeMotor.category}</p>
                    </div>
                  </div>
                )}

                {/* Big Monthly Estimate */}
                <div className="simulator-monthly-estimate">
                  <span>Estimasi Cicilan per Bulan</span>
                  <div>
                    {formatRupiah(monthlyInstallment)}
                    <span>/Bulan</span>
                  </div>
                </div>

                {/* Breakdown details */}
                <div className="simulator-breakdown">
                  <div>
                    <span><Percent aria-hidden="true" /> Uang Muka (DP) ({dpPercent}%)</span>
                    <strong>{formatRupiah(dpAmount)}</strong>
                  </div>
                  <div>
                    <span><CalendarDays aria-hidden="true" /> Tenor Cicilan</span>
                    <strong>{tenorMonths} Bulan</strong>
                  </div>
                </div>
                <div className="simulator-benefits" aria-label="Keunggulan layanan">
                  <div><ShieldCheck aria-hidden="true" /><span>Proses<br />Mudah</span></div>
                  <div><Zap aria-hidden="true" /><span>DP Fleksibel</span></div>
                  <div><Handshake aria-hidden="true" /><span>Banyak<br />Pilihan Leasing</span></div>
                </div>
              </div>

              {/* Action Button */}
              <div className="mt-8 pt-4">
                <svg className="simulator-cta-rays" viewBox="0 0 60 60" aria-hidden="true" focusable="false">
                  <path d="M12 38l10-18 M28 20l6-17 M40 38l12-18" />
                </svg>
                <button
                  onClick={handleApply}
                  disabled={!activeMotor}
                  className="simulator-apply-button w-full py-3.5 px-4 bg-red-600 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-bold text-sm rounded-xl shadow-lg shadow-red-900/40 flex items-center justify-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98]"
                >
                  <span>Lanjutkan Ambil Motor Ini</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

            </div>

          </div>
          <div className="simulator-cta-annotation" aria-hidden="true">
            <svg className="simulator-annotation-rays" viewBox="0 0 28 24" focusable="false">
              <path d="m3 20 5-9m5 5 2-11m5 14 6-9" />
            </svg>
            <svg className="simulator-annotation-arrow" viewBox="0 0 190 90" focusable="false">
              <path d="M5 40C38 45 42 71 91 75c27 1 52 0 73-29" />
              <path d="m145 28 19 18-15 13" />
            </svg>
            <span>Klik untuk<br />melanjutkan</span>
          </div>
          <div className="simulator-click-indicator" aria-hidden="true">
            <span />
            <svg viewBox="0 0 76 80" focusable="false">
              <path d="M22 52V-20a8 8 0 0 1 16 0v61l2-10a6 6 0 0 1 12 2l-2 11 3-8a6 6 0 0 1 11 4l-3 11 3-5a6 6 0 0 1 10 5l-7 17a14 14 0 0 1-13 9H31a15 15 0 0 1-12-6L6 54a6 6 0 0 1 10-8l6 6Z" />
              <path className="simulator-hand-detail" d="m37 42-2 12m15-11-4 12m15-7-5 11" />
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
};
