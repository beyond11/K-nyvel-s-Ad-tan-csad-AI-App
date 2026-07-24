import { useState } from "react";
import SalaryCalculator from "./components/SalaryCalculator";
import VATCalculator from "./components/VATCalculator";
import TaxOptimizer from "./components/TaxOptimizer";
import AccountingCheatsheet from "./components/AccountingCheatsheet";
import TaxCalendar from "./components/TaxCalendar";
import ClientLogger from "./components/ClientLogger";
import AiConsultant from "./components/AiConsultant";
import DocumentJournals from "./components/DocumentJournals";
import { 
  Calculator, 
  Receipt, 
  Landmark, 
  BookOpen, 
  Calendar as CalendarIcon, 
  Users, 
  Bot, 
  HelpCircle, 
  Briefcase, 
  Sparkles, 
  FileText,
  BadgeAlert
} from "lucide-react";

type CategoryType = "ai" | "calculators" | "operations";
type SectionType = "ai" | "salary" | "vat" | "optimizer" | "bookkeep" | "calendar" | "clients" | "journals";

export default function App() {
  const [activeCategory, setActiveCategory] = useState<CategoryType>("ai");
  const [activeSection, setActiveSection] = useState<SectionType>("ai");

  const CATEGORY_SECTIONS: Record<CategoryType, SectionType[]> = {
    ai: ["ai"],
    calculators: ["salary", "vat", "optimizer", "journals"],
    operations: ["bookkeep", "calendar", "clients"],
  };

  const handleCategoryChange = (category: CategoryType) => {
    setActiveCategory(category);
    setActiveSection(CATEGORY_SECTIONS[category][0]);
  };

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-900 flex flex-col font-sans">
      
      {/* Felső Navigációs Banner / Fejléc */}
      <header className="bg-white border-b border-slate-100 shadow-xs py-4 px-6 md:px-12 flex flex-col md:flex-row md:items-center justify-between gap-4 sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-600 text-white rounded-xl shadow-md shadow-indigo-100 flex items-center justify-center">
            <Briefcase className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-black text-slate-800 tracking-tight font-sans">Könyvelő és Adótanácsadó</h1>
              <span className="text-[10px] font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full border border-amber-200">
                Szakmai Rendszer
              </span>
            </div>
            <p className="text-xs text-slate-400">Ügyfélkezelés, Magyar számviteli sablonok, bér- és áfakalkulátorok</p>
          </div>
        </div>

        {/* Gyors statisztika és szoftszezon jelzés */}
        <div className="flex items-center gap-6 text-xs text-slate-500">
          <div className="hidden lg:flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>NAV Szerver kapcsolat: <strong>Aktív</strong></span>
          </div>
          <div className="flex items-center gap-2">
            <span>Évfolyam / Jogszabály: <strong>2026</strong></span>
          </div>
        </div>
      </header>

      {/* Fő tartalom és Rendszer Panel */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-8 py-8 flex flex-col gap-6">
        
        {/* FŐMENÜ - Három fő kategória egymás mellett */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5" id="main-category-menu">
          {/* 1. Intelligens Asszisztens */}
          <button
            onClick={() => handleCategoryChange("ai")}
            className={`flex items-center gap-4 p-4 rounded-2xl border text-left transition-all cursor-pointer ${
              activeCategory === "ai"
                ? "border-indigo-600 bg-indigo-50/50 text-indigo-900 shadow-xs ring-1 ring-indigo-500"
                : "border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 shadow-xs"
            }`}
          >
            <div className={`p-3 rounded-xl transition-colors ${
              activeCategory === "ai" ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-500"
            }`}>
              <Bot className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <span className="block text-[10px] font-black text-indigo-500/80 uppercase tracking-widest leading-none">INTELLIGENS</span>
              <span className="block text-sm font-bold mt-1 truncate">AI Asszisztens</span>
            </div>
            {activeCategory === "ai" && (
              <span className="text-[10px] bg-indigo-600 text-white font-bold py-0.5 px-2 rounded-full hidden sm:inline-block">AI</span>
            )}
          </button>

          {/* 2. Könyvelői Kalkulátorok */}
          <button
            onClick={() => handleCategoryChange("calculators")}
            className={`flex items-center gap-4 p-4 rounded-2xl border text-left transition-all cursor-pointer ${
              activeCategory === "calculators"
                ? "border-indigo-600 bg-indigo-50/50 text-indigo-900 shadow-xs ring-1 ring-indigo-500"
                : "border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 shadow-xs"
            }`}
          >
            <div className={`p-3 rounded-xl transition-colors ${
              activeCategory === "calculators" ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-500"
            }`}>
              <Calculator className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <span className="block text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">BER, AFA, ADÓ</span>
              <span className="block text-sm font-bold mt-1 truncate">Könyvelői Kalkulátorok</span>
            </div>
            {activeCategory === "calculators" && (
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-600 animate-pulse shrink-0" />
            )}
          </button>

          {/* 3. Működési Nyilvántartás */}
          <button
            onClick={() => handleCategoryChange("operations")}
            className={`flex items-center gap-4 p-4 rounded-2xl border text-left transition-all cursor-pointer ${
              activeCategory === "operations"
                ? "border-indigo-600 bg-indigo-50/50 text-indigo-900 shadow-xs ring-1 ring-indigo-500"
                : "border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 shadow-xs"
            }`}
          >
            <div className={`p-3 rounded-xl transition-colors ${
              activeCategory === "operations" ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-500"
            }`}>
              <BookOpen className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <span className="block text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">REGISZTEREK</span>
              <span className="block text-sm font-bold mt-1 truncate">Működési Nyilvántartás</span>
            </div>
            {activeCategory === "operations" && (
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-600 animate-pulse shrink-0" />
            )}
          </button>
        </div>

        {/* ALOPCIÓK - Az aktuálisan kiválasztott főkategória opciói nyílnak meg itt */}
        <div className="bg-white border border-slate-100 p-2.5 rounded-2xl shadow-xs flex flex-nowrap overflow-x-auto gap-2 items-center scrollbar-none" id="submenu-options">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2 border-r border-slate-200 mr-1 hidden md:inline-block shrink-0">Opciók</span>
          
          {activeCategory === "ai" && (
            <button
              onClick={() => setActiveSection("ai")}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                activeSection === "ai"
                  ? "bg-slate-950 text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Bot className="w-4 h-4" />
              <span>Szakmai AI Tanácsadó Szoba</span>
            </button>
          )}

          {activeCategory === "calculators" && (
            <>
              <button
                onClick={() => setActiveSection("salary")}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                  activeSection === "salary"
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Calculator className="w-4 h-4" />
                <span>Bérkalkulátor 2026</span>
              </button>
              <button
                onClick={() => setActiveSection("vat")}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                  activeSection === "vat"
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Receipt className="w-4 h-4" />
                <span>ÁFA & Alapkalkulátor</span>
              </button>
              <button
                onClick={() => setActiveSection("optimizer")}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                  activeSection === "optimizer"
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Landmark className="w-4 h-4" />
                <span>Adózási Optimalizáló</span>
              </button>
              <button
                onClick={() => setActiveSection("journals")}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer bg-amber-500/10 text-amber-900 border border-amber-500/20 ${
                  activeSection === "journals"
                    ? "bg-indigo-600 text-white border-transparent shadow-sm"
                    : "hover:bg-amber-500/20"
                }`}
              >
                <FileText className="w-4 h-4 text-amber-500" />
                <span className="flex items-center gap-1">Okos Bizonylat-Feldolgozó & Kontíró <span className="text-[8px] uppercase bg-amber-600 text-white px-1 leading-none rounded-full">Új</span></span>
              </button>
            </>
          )}

          {activeCategory === "operations" && (
            <>
              <button
                onClick={() => setActiveSection("bookkeep")}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                  activeSection === "bookkeep"
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <BookOpen className="w-4 h-4" />
                <span>Kontírozási Kvíz & Tár</span>
              </button>
              <button
                onClick={() => setActiveSection("calendar")}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                  activeSection === "calendar"
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <CalendarIcon className="w-4 h-4" />
                <span>NAV Adónaptár 2026</span>
              </button>
              <button
                onClick={() => setActiveSection("clients")}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                  activeSection === "clients"
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Users className="w-4 h-4" />
                <span>Ügyfélnapló & Jegyzetek</span>
              </button>
            </>
          )}
        </div>

        {/* Aktív képernyő megjelenítése (Teljes szélességben) */}
        <main className="w-full mt-2">
          {activeSection === "ai" && <AiConsultant />}
          {activeSection === "salary" && <SalaryCalculator />}
          {activeSection === "vat" && <VATCalculator />}
          {activeSection === "optimizer" && <TaxOptimizer />}
          {activeSection === "journals" && <DocumentJournals />}
          {activeSection === "bookkeep" && <AccountingCheatsheet />}
          {activeSection === "calendar" && <TaxCalendar />}
          {activeSection === "clients" && <ClientLogger />}
        </main>
      </div>

      <footer className="mt-12 border-t border-slate-100 bg-white py-6 px-12 text-center text-[10px] text-slate-400">
        <span>&copy; {new Date().getFullYear()} Magyar Mérlegképes Könyvelő és Adótanácsadó Asszisztens. Minden jog fenntartva.</span>
      </footer>
    </div>
  );
}
