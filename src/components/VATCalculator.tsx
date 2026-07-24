import { useState, useEffect } from "react";
import { Percent, Info, Receipt, HelpCircle, ArrowRight } from "lucide-react";

type CalculationMode = "net" | "gross" | "vat";

export default function VATCalculator() {
  const [mode, setMode] = useState<CalculationMode>("net");
  const [vatRate, setVatRate] = useState<number>(27); // standard 27% Hungarian VAT
  const [customRate, setCustomRate] = useState<string>("10");
  const [inputValue, setInputValue] = useState<number>(100000);

  const [netValue, setNetValue] = useState<number>(100000);
  const [vatValue, setVatValue] = useState<number>(27000);
  const [grossValue, setGrossValue] = useState<number>(127000);

  const activeRate = vatRate === -1 ? (parseFloat(customRate) || 0) : vatRate;

  useEffect(() => {
    const val = Math.max(0, inputValue);
    const rateFactor = activeRate / 100;

    if (mode === "net") {
      setNetValue(val);
      const computedVat = Math.round(val * rateFactor);
      setVatValue(computedVat);
      setGrossValue(val + computedVat);
    } else if (mode === "gross") {
      setGrossValue(val);
      const computedNet = Math.round(val / (1 + rateFactor));
      setNetValue(computedNet);
      setVatValue(val - computedNet);
    } else if (mode === "vat") {
      setVatValue(val);
      const computedNet = activeRate > 0 ? Math.round(val / rateFactor) : 0;
      setNetValue(computedNet);
      setGrossValue(computedNet + val);
    }
  }, [inputValue, mode, vatRate, customRate, activeRate]);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("hu-HU", { style: "currency", currency: "HUF", maximumFractionDigits: 0 }).format(val);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 max-w-4xl mx-auto animate-fade-in" id="vat-calc-card">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-teal-50 text-teal-600 rounded-xl">
          <Receipt className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-900 leading-tight">ÁFA és Alapérték Számológép</h2>
          <p className="text-sm text-slate-500">Magyar áfakulcsok (27%, 18%, 5%) gyors oda-vissza számítása belföldi számlákhoz.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Bal oldal - Beállítások (5 oszlop) */}
        <div className="md:col-span-5 space-y-5">
          {/* Számítási alap kiválasztása */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Számítás Alapja</label>
            <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => { setMode("net"); setInputValue(netValue); }}
                className={`py-2 text-xs font-semibold rounded-lg transition-all ${
                  mode === "net" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-900"
                }`}
              >
                Nettóból
              </button>
              <button
                type="button"
                onClick={() => { setMode("gross"); setInputValue(grossValue); }}
                className={`py-2 text-xs font-semibold rounded-lg transition-all ${
                  mode === "gross" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-900"
                }`}
              >
                Bruttóból
              </button>
              <button
                type="button"
                onClick={() => { setMode("vat"); setInputValue(vatValue); }}
                className={`py-2 text-xs font-semibold rounded-lg transition-all ${
                  mode === "vat" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-900"
                }`}
              >
                ÁFÁ-ból
              </button>
            </div>
          </div>

          {/* Érték bevitele */}
          <div>
            <label htmlFor="vat-input-val" className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              {mode === "net" ? "Beírandó Nettó Érték" : mode === "gross" ? "Beírandó Bruttó Érték" : "Beírandó ÁFA Érték"}
            </label>
            <div className="relative">
              <input
                id="vat-input-val"
                type="number"
                value={inputValue}
                onChange={(e) => setInputValue(parseInt(e.target.value) || 0)}
                className="w-full text-lg font-bold text-slate-900 border border-slate-200 rounded-xl py-3 px-4 pr-12 focus:outline-none focus:ring-2 focus:ring-teal-500 shadow-sm bg-white"
              />
              <span className="absolute right-4 top-3.5 text-slate-400 font-semibold">HUF</span>
            </div>
          </div>

          {/* ÁFÁ-kulcs választás */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">ÁFA Kulcs (Magyarország)</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setVatRate(27)}
                className={`py-2.5 px-3 rounded-xl border text-sm font-semibold flex items-center justify-between transition-all ${
                  vatRate === 27
                    ? "border-teal-600 bg-teal-50/40 text-teal-800"
                    : "border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                <span>27% (Standard)</span>
                <span className="text-xs bg-teal-100 text-teal-800 px-1.5 py-0.5 rounded">Fő</span>
              </button>
              <button
                type="button"
                onClick={() => setVatRate(18)}
                className={`py-2.5 px-3 rounded-xl border text-sm font-semibold flex items-center justify-between transition-all ${
                  vatRate === 18
                    ? "border-teal-600 bg-teal-50/40 text-teal-800"
                    : "border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                <span>18% (Szállás/Sütő)</span>
              </button>
              <button
                type="button"
                onClick={() => setVatRate(5)}
                className={`py-2.5 px-3 rounded-xl border text-sm font-semibold flex items-center justify-between transition-all ${
                  vatRate === 5
                    ? "border-teal-600 bg-teal-50/40 text-teal-800"
                    : "border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                <span>5% (Gyógyszer/Könyv)</span>
              </button>
              <button
                type="button"
                onClick={() => setVatRate(-1)}
                className={`py-2.5 px-3 rounded-xl border text-sm font-semibold flex items-center justify-between transition-all ${
                  vatRate === -1
                    ? "border-teal-600 bg-teal-50/40 text-teal-800"
                    : "border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                <span>Egyedi %</span>
              </button>
            </div>

            {vatRate === -1 && (
              <div className="mt-3 flex gap-2 items-center">
                <input
                  type="number"
                  placeholder="Pl. 10"
                  value={customRate}
                  onChange={(e) => setCustomRate(e.target.value)}
                  className="w-20 text-center font-bold text-slate-800 border border-slate-200 rounded-lg p-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-teal-500"
                />
                <span className="text-sm text-slate-500">% egyedi ÁFA kulcs</span>
              </div>
            )}
          </div>
        </div>

        {/* Jobb oldal - Eredmények és vizuális kártyák (7 oszlop) */}
        <div className="md:col-span-7 bg-slate-50/40 border border-slate-100/70 rounded-2xl p-6 flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">A Számítás Részletezése</h3>

            {/* Nettó */}
            <div className={`p-3.5 rounded-xl border transition-all ${
              mode === "net" ? "bg-white border-teal-200 shadow-sm" : "bg-white/50 border-slate-100"
            }`}>
              <div className="flex justify-between items-center">
                <div>
                  <span className="block text-xs font-medium text-slate-400 uppercase">Nettóérték (ÁFA nélküli alap)</span>
                  <span className="block text-xl font-bold text-slate-900 mt-1 font-mono">{formatCurrency(netValue)}</span>
                </div>
                {mode === "net" && <span className="text-[10px] font-bold bg-teal-100 text-teal-800 py-1 px-2 rounded-full uppercase">Kezdőérték</span>}
              </div>
            </div>

            {/* ÁFA összeg */}
            <div className={`p-3.5 rounded-xl border transition-all ${
              mode === "vat" ? "bg-white border-teal-200 shadow-sm" : "bg-white/50 border-slate-100"
            }`}>
              <div className="flex justify-between items-center">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="block text-xs font-medium text-slate-400 uppercase">Számított ÁFA Érték ({activeRate}%)</span>
                  </div>
                  <span className="block text-xl font-bold text-red-500 mt-1 font-mono">+{formatCurrency(vatValue)}</span>
                </div>
                {mode === "vat" && <span className="text-[10px] font-bold bg-teal-100 text-teal-800 py-1 px-2 rounded-full uppercase">Kezdőérték</span>}
              </div>
            </div>

            {/* Bruttó */}
            <div className={`p-3.5 rounded-xl border transition-all ${
              mode === "gross" ? "bg-white border-teal-200 shadow-sm" : "bg-white/50 border-slate-100"
            }`}>
              <div className="flex justify-between items-center">
                <div>
                  <span className="block text-xs font-medium text-slate-400 uppercase">Bruttóérték (Fizetendő összeg)</span>
                  <span className="block text-xl font-bold text-emerald-600 mt-1 font-mono">{formatCurrency(grossValue)}</span>
                </div>
                {mode === "gross" && <span className="text-[10px] font-bold bg-teal-100 text-teal-800 py-1 px-2 rounded-full uppercase">Kezdőérték</span>}
              </div>
            </div>
          </div>

          {/* További könyvelési infó szalag */}
          <div className="mt-6 pt-5 border-t border-slate-100 space-y-3">
            <h4 className="text-xs font-semibold text-slate-400 flex items-center gap-1">
              <Info className="w-4 h-4 text-slate-400" /> Könyvelési tételek ábrázolása:
            </h4>
            <div className="grid grid-cols-2 gap-3 text-xs font-mono bg-slate-100/60 p-3 rounded-lg border border-slate-100">
              <div>
                <span className="block font-medium text-slate-500">Beszállítói számla (vétel):</span>
                <span className="block text-slate-700 mt-1">T 211 / 511 (Nettó)</span>
                <span className="block text-red-600">T 466 (ÁFA)</span>
                <span className="block text-slate-700">K 454 (Bruttó)</span>
              </div>
              <div className="border-l border-slate-300 pl-3">
                <span className="block font-medium text-slate-500">Vevői számla (eladás):</span>
                <span className="block text-slate-700 mt-1">T 311 (Bruttó)</span>
                <span className="block text-slate-700">K 911 (Nettó)</span>
                <span className="block text-red-600">K 467 (ÁFA)</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
