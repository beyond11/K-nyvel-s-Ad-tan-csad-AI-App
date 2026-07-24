import { useState, useMemo } from "react";
import { SalaryInputs, SalaryOutputs } from "../types";
import { DollarSign, Check, Info, Calculator, Sparkles, TrendingUp } from "lucide-react";

export default function SalaryCalculator() {
  const [inputs, setInputs] = useState<SalaryInputs>({
    grossWage: 450000,
    under25Discount: false,
    freshMarriedDiscount: false,
    familyDiscountCount: 0,
    familyDiscountChildren: 0,
    personalDiscount: false,
  });

  const calculation = useMemo<SalaryOutputs>(() => {
    const gross = Math.max(0, inputs.grossWage);
    const tbRate = 0.185; // 18.5% TB járulék
    const szjaRate = 0.15; // 15% SZJA

    // 1. TB Járulék számítása (nincs rá kedvezmény alapesetben)
    const baseTb = Math.round(gross * tbRate);

    // 2. Alap SZJA számolása
    let szjaBase = gross;

    // 25 év alattiak kedvezménye: max 600 000 Ft-ig SZJA mentesség (2026-os becsült határ)
    if (inputs.under25Discount) {
      const discountThreshold = 600000;
      szjaBase = Math.max(0, gross - discountThreshold);
    }

    const calculatedSzjaNoDiscounts = Math.round(szjaBase * szjaRate);

    // Kedvezmények nettó értékei (amik csökkentik az SZJA-t, majd ha elfogy, részben a TB-t a családi kedvezménynél)
    let szjaDiscount = 0;
    let tbDiscount = 0;

    // a) Friss házasok kedvezménye: havi nettó 5 000 Ft
    let freshMarriedAmount = inputs.freshMarriedDiscount ? 5000 : 0;

    // b) Személyi kedvezmény (egészségügyi/adókedvezmény): nettó ~13 300 Ft (minimálbér alapján)
    let personalAmount = inputs.personalDiscount ? 13300 : 0;

    // c) Családi adókedvezmény (eltartottak után)
    // 1 gyermek: 10 000 Ft
    // 2 gyermek: 40 000 Ft (20 000 / gyermek)
    // 3+ gyermek: gyermekek száma * 33 000 Ft
    let familyAmount = 0;
    const kids = inputs.familyDiscountCount;
    if (kids === 1) {
      familyAmount = 10000;
    } else if (kids === 2) {
      familyAmount = 40000;
    } else if (kids >= 3) {
      familyAmount = kids * 33000;
    }

    // Összes nettó kedvezménykeret
    const totalNetDiscountsPossible = freshMarriedAmount + personalAmount + familyAmount;

    // SZJA csökkentése (nem mehet 0 alá)
    let remainingSzja = calculatedSzjaNoDiscounts;
    let szjaSavings = 0;

    if (totalNetDiscountsPossible <= remainingSzja) {
      szjaSavings = totalNetDiscountsPossible;
      remainingSzja -= totalNetDiscountsPossible;
    } else {
      szjaSavings = remainingSzja;
      const leftOverDiscount = totalNetDiscountsPossible - remainingSzja;
      remainingSzja = 0;

      // Családi kedvezmény járulékkedvezményként is érvényesíthető a 18.5% TB-ből!
      // (Más kedvezmény pl. személyi/friss házas nem érvényesíthető TB-ből)
      if (familyAmount > 0) {
        // megnézzük mennyi a megmaradt családi kedvezmény rész
        const familySavingsInSzja = Math.min(familyAmount, szjaSavings);
        const familyLeftover = familyAmount - familySavingsInSzja;
        
        if (familyLeftover > 0) {
          tbDiscount = Math.min(baseTb, familyLeftover);
        }
      }
    }

    const finalSzja = Math.round(remainingSzja);
    const finalTb = Math.round(Math.max(0, baseTb - tbDiscount));
    const net = Math.round(gross - finalSzja - finalTb);

    // Munkáltatói terhek
    const szochoRate = 0.13; // 13% szocho
    const szocho = Math.round(gross * szochoRate);
    const employerTotalCost = gross + szocho;

    return {
      gross,
      szja: finalSzja,
      tb: finalTb,
      net,
      discountsTotal: totalNetDiscountsPossible,
      employerTotalCost,
      szocho,
    };
  }, [inputs]);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("hu-HU", { style: "currency", currency: "HUF", maximumFractionDigits: 0 }).format(val);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 max-w-4xl mx-auto" id="salary-calc-card">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
          <Calculator className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-900 leading-tight">Bruttó-Nettó Bérkalkulátor 2026</h2>
          <p className="text-sm text-slate-500">Számolja ki a nettó bért és a munkáltató teljes bérköltségét az összes kedvezménnyel.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Bal oldal: Beviteli mezők */}
        <div className="space-y-6">
          {/* Bruttó bér csúszka és beviteli mező */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label htmlFor="gross-wage-input" className="text-sm font-medium text-slate-700">Bruttó Alapbér</label>
              <div className="relative">
                <input
                  id="gross-wage-input"
                  type="number"
                  value={inputs.grossWage}
                  onChange={(e) => setInputs({ ...inputs, grossWage: parseInt(e.target.value) || 0 })}
                  className="w-36 text-right font-bold text-slate-900 border border-slate-200 rounded-lg py-1.5 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <span className="absolute right-3 top-2 text-xs text-slate-400">Ft</span>
              </div>
            </div>
            <input
              type="range"
              min="200000"
              max="2000000"
              step="10000"
              value={inputs.grossWage}
              onChange={(e) => setInputs({ ...inputs, grossWage: parseInt(e.target.value) || 0 })}
              className="w-full accent-indigo-600 h-2 bg-slate-100 rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-slate-400 mt-1 font-mono">
              <span>200 000 Ft (Min.)</span>
              <span>1 000 000 Ft</span>
              <span>2 000 000 Ft+</span>
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Kedvezmények szekció */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-500" /> Adókedvezmények és Mentességek
            </h3>

            {/* 25 év alattiak */}
            <label className="flex items-start gap-3 p-3 rounded-xl border border-slate-100 hover:bg-slate-50/50 cursor-pointer transition-colors">
              <input
                type="checkbox"
                checked={inputs.under25Discount}
                onChange={(e) => setInputs({ ...inputs, under25Discount: e.target.checked })}
                className="mt-1 w-4.5 h-4.5 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500"
              />
              <div>
                <span className="block text-sm font-medium text-slate-800">25 év alatti fiatalok kedvezménye</span>
                <span className="block text-xs text-slate-500">SZJA-mentesség havi 600 000 Ft-os bruttó fizetésig.</span>
              </div>
            </label>

            {/* Friss házasok */}
            <label className="flex items-start gap-3 p-3 rounded-xl border border-slate-100 hover:bg-slate-50/50 cursor-pointer transition-colors">
              <input
                type="checkbox"
                checked={inputs.freshMarriedDiscount}
                onChange={(e) => setInputs({ ...inputs, freshMarriedDiscount: e.target.checked })}
                className="mt-1 w-4.5 h-4.5 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500"
              />
              <div>
                <span className="block text-sm font-medium text-slate-800">Friss házasok kedvezménye</span>
                <span className="block text-xs text-slate-500">Nettó havi 5 000 Ft extra juttatás a házasságkötéstől számított 24 hónapig.</span>
              </div>
            </label>

            {/* Személyi kedvezmény */}
            <label className="flex items-start gap-3 p-3 rounded-xl border border-slate-100 hover:bg-slate-50/50 cursor-pointer transition-colors">
              <input
                type="checkbox"
                checked={inputs.personalDiscount}
                onChange={(e) => setInputs({ ...inputs, personalDiscount: e.target.checked })}
                className="mt-1 w-4.5 h-4.5 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500"
              />
              <div>
                <span className="block text-sm font-medium text-slate-800">Személyi adókedvezmény (betegségek után)</span>
                <span className="block text-xs text-slate-500">Súlyos fogyatékosságnak minősülő betegségek esetén járó nettó ~13 300 Ft kedvezmény.</span>
              </div>
            </label>

            {/* Családi adókedvezmény */}
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-3">
              <div>
                <span className="block text-sm font-medium text-slate-800">Családi adó- és járulékkedvezmény</span>
                <span className="block text-xs text-slate-500">Gyermekek (eltartottak) után járó havi nettó kedvezmény.</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="kids-select" className="block text-[11px] font-medium text-slate-500 mb-1">Gyermekek száma</label>
                  <select
                    id="kids-select"
                    value={inputs.familyDiscountCount}
                    onChange={(e) => setInputs({ ...inputs, familyDiscountCount: parseInt(e.target.value) || 0 })}
                    className="w-full bg-white text-sm border border-slate-200 rounded-lg p-1.5 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value={0}>0 gyermek</option>
                    <option value={1}>1 gyermek</option>
                    <option value={2}>2 gyermek</option>
                    <option value={3}>3+ gyermek</option>
                  </select>
                </div>
                <div className="flex items-end">
                  {inputs.familyDiscountCount > 0 && (
                    <div className="text-xs font-semibold text-emerald-600 flex items-center gap-1 bg-emerald-50 px-2 py-1.5 rounded-lg w-full justify-center">
                      <Check className="w-3.5 h-3.5" />
                      {inputs.familyDiscountCount === 1 ? "+10 000 Ft net" : inputs.familyDiscountCount === 2 ? "+40 000 Ft net" : `+${inputs.familyDiscountCount * 33} 000 Ft net`}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Jobb oldal: Eredmények és grafikus sáv bontás */}
        <div className="bg-slate-50/60 border border-slate-100 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">Bérszámfejtési Eredmények</h3>

            <div className="space-y-4">
              {/* Bruttó bér */}
              <div className="flex justify-between items-center text-sm py-1 border-b border-dashed border-slate-200">
                <span className="text-slate-600 flex items-center gap-1 text-xs">Bruttó Bér</span>
                <span className="font-semibold text-slate-800">{formatCurrency(calculation.gross)}</span>
              </div>

              {/* Személyi Jövedelemadó */}
              <div className="flex justify-between items-center text-sm py-1 border-b border-dashed border-slate-200">
                <span className="text-slate-600 flex items-center gap-1 text-xs">Személyi Jövedelemadó (15% SZJA)</span>
                <span className="font-semibold text-red-600">-{formatCurrency(calculation.szja)}</span>
              </div>

              {/* Társadalombiztosítás */}
              <div className="flex justify-between items-center text-sm py-1 border-b border-dashed border-slate-200">
                <span className="text-slate-600 flex items-center gap-1 text-xs">TB Járulék (18.5%)</span>
                <span className="font-semibold text-red-600">-{formatCurrency(calculation.tb)}</span>
              </div>

              {/* Igénybe vett nettó kedvezmény */}
              {calculation.discountsTotal > 0 && (
                <div className="flex justify-between items-center text-xs py-1 border-b border-dashed border-emerald-100 bg-emerald-50/30 px-2 rounded">
                  <span className="text-emerald-700 font-medium">Maximális Adókedvezmény Keret</span>
                  <span className="font-bold text-emerald-600">+{formatCurrency(calculation.discountsTotal)}</span>
                </div>
              )}

              {/* NETTÓ KÉZBE VEHETŐ BÉR */}
              <div className="bg-indigo-600 text-white rounded-xl p-4 shadow-sm mt-4">
                <div className="text-xs text-indigo-200 font-medium">Nettó Fizetés (Kézbe kapott összeg)</div>
                <div className="text-2xl font-black mt-1 font-mono">{formatCurrency(calculation.net)}</div>
                <div className="text-[10px] text-indigo-300 mt-1">Ez a bruttó bér {((calculation.net / calculation.gross) * 100).toFixed(1)}%-a.</div>
              </div>
            </div>

            {/* Munkáltatói terhek */}
            <div className="mt-6 pt-6 border-t border-slate-200 space-y-3">
              <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Munkáltatói Terhek (Bérköltség)</h4>
              
              <div className="flex justify-between items-center text-sm py-1">
                <span className="text-slate-600 text-xs">Szociális Hozzájárulási Adó (13% Szocho)</span>
                <span className="font-medium text-slate-800">+{formatCurrency(calculation.szocho)}</span>
              </div>

              <div className="flex justify-between items-center text-sm font-semibold bg-slate-200/50 p-3 rounded-xl">
                <span className="text-slate-700 flex items-center gap-1 text-xs">
                  <TrendingUp className="w-4 h-4 text-indigo-500" /> Teljes bérköltség a cégnek
                </span>
                <span className="text-slate-900 font-bold">{formatCurrency(calculation.employerTotalCost)}</span>
              </div>
            </div>
          </div>

          <div className="mt-6 flex items-start gap-2 text-[11px] text-slate-500 bg-indigo-50/50 p-2.5 rounded-lg border border-indigo-100/30">
            <Info className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
            <div>
              <strong>Könyvelési tipp:</strong> A munkáltatói járulékot (Szocho) a <strong>561-es és 463-as</strong> számlákon kell kontírozni minden hónapban a bérfeladással együtt.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
