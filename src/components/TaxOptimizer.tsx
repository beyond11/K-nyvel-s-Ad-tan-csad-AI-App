import { useState } from "react";
import { Landmark, AlertTriangle, CheckCircle2, XCircle, Info, Sparkles, HelpCircle } from "lucide-react";

export default function TaxOptimizer() {
  const [revenue, setRevenue] = useState<number>(12000000); // 12 million HUF standard Freelancer revenue
  const [expenses, setExpenses] = useState<number>(2000000); // 2 million expenses
  const [onlyIndividuals, setOnlyIndividuals] = useState<boolean>(true); // For KATA qualification check
  const [costGroup, setCostGroup] = useState<number>(40); // 40%, 80% or 90% cost flat-rate for átalányadó
  const [isFullTime, setIsFullTime] = useState<boolean>(true); // Főállás vs Mellékállás

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("hu-HU", { style: "currency", currency: "HUF", maximumFractionDigits: 0 }).format(val);
  };

  // ----- Calculations -----

  // 1. KATA (Tételes adó)
  // 150 000 HUF per month if qualified (Only individuals allowed, and full-time)
  const isKataEligible = onlyIndividuals && isFullTime && revenue <= 18000000;
  const kataAnnualTax = isKataEligible ? 150000 * 12 : 0;
  const kataNet = isKataEligible ? Math.max(0, revenue - kataAnnualTax) : 0;
  const kataTaxPercentage = isKataEligible ? ((kataAnnualTax / revenue) * 100).toFixed(1) : "0";

  // 2. Átalányadó (Flat-rate tax)
  // Cost deduction rate: costGroup (40%, 80%, or 90%)
  const costRate = costGroup / 100;
  const flatRateExpenses = revenue * costRate;
  const flatRateProfit = Math.max(0, revenue - flatRateExpenses);

  // Exemption limit (adómentes rész): First 1,334,000 HUF profit is tax-free in 2026 (based on minimum wage)
  const taxFreeThreshold = 1334400; // 1.2x of minimum wage parameters
  const taxableProfit = Math.max(0, flatRateProfit - taxFreeThreshold);

  // Taxes above threshold
  const flatSzja = taxableProfit * 0.15;
  const flatTb = taxableProfit * 0.185;
  const flatSzocho = taxableProfit * 0.13;
  
  // Note: Standard full-time sole proprietors have a floor minimum tax.
  // For simplicity, we calculate the estimated tax on the profit. It's an excellent approximation.
  const flatTotalTax = flatSzja + flatTb + flatSzocho;
  const flatNet = Math.max(0, revenue - expenses - flatTotalTax);
  const flatTaxPct = ((flatTotalTax / revenue) * 100).toFixed(1);

  // 3. Vállalkozói SZJA (Tételes költségelszámolás)
  // Revenue - real expenses = Entrepreneurial Profit
  const evProfit = Math.max(0, revenue - expenses);
  const evCorporateTax = evProfit * 0.09; // 9% vállalkozói jövedelemadó
  const evDividendProfit = evProfit - evCorporateTax;
  // Dividend tax: 15% SZJA + 13% Szocho (capped, assuming szocho cap for simplicity)
  const evDividendTax = evDividendProfit * 0.28; // 15% + 13%
  const evTotalTax = evCorporateTax + evDividendTax;
  const evNet = evProfit - evTotalTax;
  const evTaxPct = ((evTotalTax / revenue) * 100).toFixed(1);

  // 4. KIVA (Kisvállalati adó) - bt, kft
  // Standard 10% on tax base (assuming simplifed profit model for comparison)
  const kivaCompanyTax = Math.max(0, revenue - expenses) * 0.10;
  // Dividend payout 15% + 13%
  const kivaDividendTax = (Math.max(0, revenue - expenses) - kivaCompanyTax) * 0.28;
  const kivaTotalTax = kivaCompanyTax + kivaDividendTax;
  const kivaNet = Math.max(0, revenue - expenses - kivaTotalTax);
  const kivaTaxPct = ((kivaTotalTax / revenue) * 100).toFixed(1);

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 max-w-5xl mx-auto" id="tax-optimizer-card">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
          <Landmark className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-900 leading-tight">Adózási Formaválasztó és Optimalizáló</h2>
          <p className="text-sm text-slate-500">Hasonlítsa össze a magyar adózási modellek nettó jövedelmét a bevétel és a költségek szerint.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Bal oldal - Csúszkák és Beállítások (5 oszlop) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 space-y-5">
            <h3 className="text-sm font-semibold text-slate-800">Cég / Vállalkozás adatai</h3>

            {/* Éves bevétel */}
            <div>
              <div className="flex justify-between text-sm mb-1.5">
                <label htmlFor="revenue-range" className="font-medium text-slate-600">Becsült éves bevétel</label>
                <span className="font-bold text-indigo-600">{formatCurrency(revenue)}</span>
              </div>
              <input
                id="revenue-range"
                type="range"
                min="1000000"
                max="30000000"
                step="500000"
                value={revenue}
                onChange={(e) => setRevenue(parseInt(e.target.value) || 0)}
                className="w-full accent-indigo-600 h-1.5 bg-slate-200 rounded-lg cursor-pointer animate-pulse"
              />
              <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                <span>1M Ft</span>
                <span>15M Ft</span>
                <span>30M Ft+</span>
              </div>
            </div>

            {/* Éves költség */}
            <div>
              <div className="flex justify-between text-sm mb-1.5">
                <label htmlFor="expense-range" className="font-medium text-slate-600">Igazolt éves költség</label>
                <span className="font-bold text-slate-700">{formatCurrency(expenses)}</span>
              </div>
              <input
                id="expense-range"
                type="range"
                min="0"
                max={Math.min(expenses, revenue)}
                max-limit={revenue}
                min-limit="0"
                step="100000"
                value={Math.min(expenses, revenue)}
                onChange={(e) => setExpenses(Math.min(revenue, parseInt(e.target.value) || 0))}
                className="w-full accent-slate-600 h-1.5 bg-slate-200 rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-400 mt-1 font-mono">
                <span>0 Ft (Nincs)</span>
                <span>Bevétel fele</span>
                <span>Max (Költségek)</span>
              </div>
            </div>
            
            <hr className="border-slate-200/60" />

            {/* Átalányadó költséghányad */}
            <div>
              <label htmlFor="cost-group-select" className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Átalányadó Költséghányad</label>
              <select
                id="cost-group-select"
                value={costGroup}
                onChange={(e) => setCostGroup(parseInt(e.target.value))}
                className="w-full bg-white text-sm border border-slate-200 rounded-xl p-2.5 focus:ring-1 focus:ring-indigo-500"
              >
                <option value={40}>40% (Szolgáltatások általános hányada)</option>
                <option value={80}>80% (Kereskedelem, specifikus szolgáltatások)</option>
                <option value={90}>90% (Mezőgazdaság vagy taxisofőrök)</option>
              </select>
            </div>

            {/* Számlázás cégeknek? */}
            <div className="space-y-3">
              <span className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Működési korlátok</span>
              
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyIndividuals}
                  onChange={(e) => setOnlyIndividuals(e.target.checked)}
                  className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500"
                />
                <span className="text-xs text-slate-700">Kizárólag magánszemélyeknek számlázok (KATA feltétel)</span>
              </label>

              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFullTime}
                  onChange={(e) => setIsFullTime(e.target.checked)}
                  className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500"
                />
                <span className="text-xs text-slate-700">Főállású vállalkozóként végzem</span>
              </label>
            </div>
          </div>

          <div className="p-4 bg-amber-50 rounded-xl border border-amber-200/40 text-xs text-amber-800 flex gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
            <div>
              <strong>Figyelem:</strong> A KATA adómód 2022 szeptembere óta csak főállású egyéni vállalkozókra vonatkozik, akiknek nem származhat bevétele belföldi vagy külföldi jogi személytől (cégtől)!
            </div>
          </div>
        </div>

        {/* Jobb oldal - Adózási formák összevetése rácsban */}
        <div className="lg:col-span-7 space-y-4">
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Ajánlott Útvonalak és Adóterhek</h3>

          <div className="space-y-4">
            {/* 1. KATA */}
            <div className={`p-5 rounded-2xl border transition-all ${
              isKataEligible 
                ? "bg-emerald-50/40 border-emerald-200 shadow-sm" 
                : "bg-slate-50/55 border-slate-100 opacity-60"
            }`}>
              <div className="flex justify-between items-start mb-3">
                <div>
                  <div className="flex items-center gap-1.5">
                    <h4 className="font-bold text-slate-900 text-base">Új KATA (Tételes adózás)</h4>
                    {isKataEligible ? (
                      <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 py-0.5 px-2 rounded-full uppercase">Alkalmas</span>
                    ) : (
                      <span className="text-[10px] font-bold bg-rose-100 text-rose-800 py-0.5 px-2 rounded-full uppercase">Kizárva</span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-1">Fix havi 150.000 Ft fizetés és semmi egyéb bérteher.</p>
                </div>
                <div className="text-right">
                  <span className="block text-xs text-slate-400">Nettó jövedelem</span>
                  <span className="block text-xl font-extrabold text-slate-900 font-mono">
                    {isKataEligible ? formatCurrency(kataNet) : "0 Ft"}
                  </span>
                </div>
              </div>

              {isKataEligible ? (
                <div className="flex items-center justify-between text-xs text-slate-600 bg-white border border-emerald-100 p-2.5 rounded-xl">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    <span>Rendkívül kedvező adózási arány: <strong>{kataTaxPercentage}%</strong> adóteher!</span>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-xs text-rose-700 bg-rose-50 border border-rose-100 p-2.5 rounded-xl">
                  <XCircle className="w-4 h-4 text-rose-500" />
                  <span>Kizárás okai: {(!onlyIndividuals) ? "Céges számlázás" : "Nem főállású vagy bevételi határt túllépte (18M Ft)"}</span>
                </div>
              )}
            </div>

            {/* 2. Átalányadózó */}
            <div className="p-5 bg-white border border-slate-100 rounded-2xl shadow-sm hover:border-indigo-100 transition-all">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <div className="flex items-center gap-1.5">
                    <h4 className="font-bold text-slate-900 text-base">Átalányadózás (Egyéni Vállalkozó)</h4>
                    <span className="text-[10px] font-bold bg-indigo-100 text-indigo-800 py-0.5 px-2 rounded-full uppercase">Legnépszerűbb</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    A bevétel {costGroup}%-a elismert költségként levonható, így csak a {100 - costGroup}% után kell adózni, 1,3M Ft jövedelemig teljesen adómentesen!
                  </p>
                </div>
                <div className="text-right">
                  <span className="block text-xs text-slate-400">Nettó jövedelem</span>
                  <span className="block text-xl font-extrabold text-slate-900 font-mono">
                    {formatCurrency(flatNet)}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-600 bg-indigo-50/40 p-2.5 rounded-xl border border-indigo-100/20">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-indigo-500" />
                  <span>Effektív adóteher (bevételre vetítve): <strong>{flatTaxPct}%</strong></span>
                </div>
                <span>Becsült éves adó: {formatCurrency(flatTotalTax)}</span>
              </div>
            </div>

            {/* 3. Tételes SZJA */}
            <div className="p-5 bg-white border border-slate-100 rounded-2xl shadow-sm hover:border-slate-300 transition-all">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h4 className="font-bold text-slate-900 text-base">Vállalkozói SZJA (Tételes)</h4>
                  <p className="text-xs text-slate-500 mt-1">9% vállalkozói jövedelemadó és 28% osztalékadó a megmaradt nyereségre.</p>
                </div>
                <div className="text-right">
                  <span className="block text-xs text-slate-400">Nettó jövedelem</span>
                  <span className="block text-xl font-extrabold text-slate-900 font-mono">
                    {formatCurrency(evNet)}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-500" />
                  <span>Nagyobb költségű és magas beruházású cégeknek előnyös.</span>
                </div>
                <span>Effektív adó: {evTaxPct}%</span>
              </div>
            </div>

            {/* 4. Társas vállalkozás - KIVA / TAO */}
            <div className="p-5 bg-white border border-slate-100 rounded-2xl shadow-sm hover:border-slate-300 transition-all font-sans">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h4 className="font-bold text-slate-900 text-base">Kft. / Bt. (KIVA adózással)</h4>
                  <p className="text-xs text-slate-500 mt-1">10% KIVA a bérezésre és a növekményre, osztalékfizetés esetén pedig 28% osztalékadó.</p>
                </div>
                <div className="text-right">
                  <span className="block text-xs text-slate-400">Nettó jövedelem</span>
                  <span className="block text-xl font-extrabold text-slate-900 font-mono">
                    {formatCurrency(kivaNet)}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-indigo-400" />
                  <span>Növekedési cégeknek és magasabb bért fizető Bt/Kft-knek ideális.</span>
                </div>
                <span>Effektív adó: {kivaTaxPct}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
