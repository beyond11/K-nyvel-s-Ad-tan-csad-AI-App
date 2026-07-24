import { useState } from "react";
import { JOURNAL_TEMPLATES } from "../data";
import { BookOpen, Search, HelpCircle, Check, X, ShieldAlert, Sparkles, Award } from "lucide-react";

interface Question {
  event: string;
  debitCorrect: string;
  creditCorrect: string;
  optionsDebit: string[];
  optionsCredit: string[];
  explanation: string;
}

const SIMULATOR_QUESTIONS: Question[] = [
  {
    event: "Alapanyag készpénzes vásárlása házipénztárból",
    debitCorrect: "211. Anyagok",
    creditCorrect: "381. Pénztár",
    optionsDebit: ["211. Anyagok", "311. Vevők", "511. Anyagköltség", "454. Szállítók"],
    optionsCredit: ["381. Pénztár", "384. Bankszámla", "454. Szállítók", "467. Fizetendő ÁFA"],
    explanation: "Anyagvételkor növekszik a 2-es osztályú eszközünk (Tartozik 211), és csökken a készpénzünk, ami szintén aktív eszköz (Követel 381)."
  },
  {
    event: "Belföldi vevő felé áruértékesítés nettó árbevételének elszámolása",
    debitCorrect: "311. Vevők",
    creditCorrect: "911. Belföldi értékesítés nettó árbevétele",
    optionsDebit: ["311. Vevők", "381. Pénztár", "454. Szállítók", "911. Belföldi értékesítés"],
    optionsCredit: ["911. Belföldi értékesítés nettó árbevétele", "467. Fizetendő ÁFA", "311. Vevők", "511. Anyagköltség"],
    explanation: "Értékesítéskor vevői követelésünk keletkezik, ami aktív számla (Tartozik 311), míg az árbevétel hozam, ami Követel (911) növekedést mutat."
  },
  {
    event: "Bejövő szállítói számla levonható (előzetesen felszámított) ÁFA összege",
    debitCorrect: "466. Előzetesen felszámított ÁFA",
    creditCorrect: "454. Szállítók",
    optionsDebit: ["466. Előzetesen felszámított ÁFA", "467. Fizetendő ÁFA", "311. Vevők", "511. Anyagköltség"],
    optionsCredit: ["454. Szállítók", "381. Pénztár", "466. Előzetesen felszámított ÁFA", "384. Bankszámla"],
    explanation: "A beszállítói ÁFA egy követelés az állammal szemben (Tartozik 466), ami növeli a beszállító felé fizetendő bruttó tartozásunkat (Követel 454)."
  },
  {
    event: "Dolgozói bruttó bérköltség havi elszámolása (bérfeladás)",
    debitCorrect: "541. Bérköltség",
    creditCorrect: "471. Jövedelem-elszámolási számla",
    optionsDebit: ["541. Bérköltség", "561. Szociális hozzájárulási adó", "471. Jövedelem-elszámolási", "384. Bankszámla"],
    optionsCredit: ["471. Jövedelem-elszámolási számla", "384. Bankszámla", "463. Költségvetési befizetések", "541. Bérköltség"],
    explanation: "A bruttó bér személyi jellegű költség (Tartozik 541), amivel szemben bértartozás lép fel a dolgozók irányába (Követel 471)."
  },
  {
    event: "Készpénz felvétele bankszámláról a házipénztárba",
    debitCorrect: "389. Átvezetési számla",
    creditCorrect: "384. Elszámolási betétszámla",
    optionsDebit: ["389. Átvezetési számla", "381. Pénztár", "211. Anyagok", "384. Bankszámla"],
    optionsCredit: ["384. Elszámolási betétszámla", "381. Pénztár", "389. Átvezetési számla", "454. Szállítók"],
    explanation: "A bankszámla csökken (Követel 384). Az időbeli eltérés miatt a pénztár közvetlen terhelése helyett átmenetileg a 389-es átvezetési számlát használjuk (Tartozik 389)."
  }
];

export default function AccountingCheatsheet() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Összes");

  // Game state
  const [gameIndex, setGameIndex] = useState(0);
  const [selectedDebit, setSelectedDebit] = useState("");
  const [selectedCredit, setSelectedCredit] = useState("");
  const [quizChecked, setQuizChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [score, setScore] = useState(0);

  const categories = ["Összes", "Eszközök & Készletek", "Adózás & ÁFA", "Értékesítés & Árbevétel", "Bérköltségek", "Pénzforgalom"];

  const filteredTemplates = JOURNAL_TEMPLATES.filter((template) => {
    const matchesSearch =
      template.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      template.businessEvent.toLowerCase().includes(searchTerm.toLowerCase()) ||
      template.debit.toLowerCase().includes(searchTerm.toLowerCase()) ||
      template.credit.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory = selectedCategory === "Összes" || template.classCategory === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const currentQuestion = SIMULATOR_QUESTIONS[gameIndex];

  const handleCheckQuiz = () => {
    const isDebCorrect = selectedDebit === currentQuestion.debitCorrect;
    const isCredCorrect = selectedCredit === currentQuestion.creditCorrect;
    const win = isDebCorrect && isCredCorrect;
    setIsCorrect(win);
    if (win) setScore(score + 1);
    setQuizChecked(true);
  };

  const handleNextQuestion = () => {
    setSelectedDebit("");
    setSelectedCredit("");
    setQuizChecked(false);
    setGameIndex((gameIndex + 1) % SIMULATOR_QUESTIONS.length);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8" id="accounting-cheatsheet-root">
      
      {/* Kétoszlopos elrendezés: Balra a szimulátor játék, jobbra a kereshető számlatükör */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Kontírozási Kvíz / Játék panel (5 oszlop) */}
        <div className="lg:col-span-6 bg-slate-900 text-white rounded-2xl p-6 border border-slate-800 shadow-xl flex flex-col justify-between" id="journaling-game">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <span className="p-1.5 bg-yellow-500/20 text-yellow-400 rounded-lg">
                <Award className="w-5 h-5 animate-bounce" />
              </span>
              <div>
                <h3 className="text-base font-bold text-white leading-tight">Mérlegképes Kontírozó Szimulátor</h3>
                <p className="text-xs text-slate-400">Könyvelési kettős-könyvelés T-számla gyakorló.</p>
              </div>
            </div>

            <div className="bg-slate-800/60 rounded-xl p-4 border border-slate-800 mb-5">
              <span className="text-[10px] font-black tracking-wider text-yellow-400 uppercase">Gazdasági Esemény</span>
              <p className="text-sm font-semibold text-slate-100 mt-1">{currentQuestion.event}</p>
            </div>

            {/* T-számla leképezés */}
            <div className="border border-slate-700/60 rounded-xl overflow-hidden mb-5">
              <div className="bg-slate-800 px-4 py-2 border-b border-slate-700 text-center text-xs font-semibold text-slate-300">
                FŐKÖNYVI T-SZÁMLA KAPCSOLAT
              </div>
              <div className="grid grid-cols-2 divide-x divide-slate-700">
                {/* Tartozik (T) */}
                <div className="p-4 space-y-2">
                  <span className="block text-[10px] font-bold text-indigo-400 uppercase tracking-widest text-center">Tartozik oldal (T)</span>
                  <select
                    value={selectedDebit}
                    disabled={quizChecked}
                    onChange={(e) => setSelectedDebit(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 text-xs rounded-lg p-2 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-200"
                  >
                    <option value="">-- Válasszon főkönyvet --</option>
                    {currentQuestion.optionsDebit.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>
                {/* Követel (K) */}
                <div className="p-4 space-y-2">
                  <span className="block text-[10px] font-bold text-rose-400 uppercase tracking-widest text-center">Követel oldal (K)</span>
                  <select
                    value={selectedCredit}
                    disabled={quizChecked}
                    onChange={(e) => setSelectedCredit(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 text-xs rounded-lg p-2 focus:outline-none focus:ring-1 focus:ring-rose-500' text-slate-200"
                  >
                    <option value="">-- Válasszon főkönyvet --</option>
                    {currentQuestion.optionsCredit.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Eredmény kiértékelés */}
            {quizChecked && (
              <div className={`p-4 rounded-xl mb-5 space-y-2 border text-xs leading-relaxed ${
                isCorrect 
                  ? "bg-emerald-950/40 border-emerald-900 text-emerald-300" 
                  : "bg-rose-950/40 border-rose-900 text-rose-300"
              }`}>
                <div className="flex items-center gap-2 font-bold mb-1">
                  {isCorrect ? (
                    <>
                      <Check className="w-5 h-5 text-emerald-400" />
                      <span>Kiváló! Helyes Kontírozás!</span>
                    </>
                  ) : (
                    <>
                      <X className="w-5 h-5 text-rose-400" />
                      <span>Hibás kontírozás, próbálja újra!</span>
                    </>
                  )}
                </div>
                <p>{currentQuestion.explanation}</p>
                <div className="pt-2 font-mono text-[10px] text-slate-400">
                  Helyes válasz: <strong>T {currentQuestion.debitCorrect}</strong> és <strong>K {currentQuestion.creditCorrect}</strong>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between gap-4 mt-2">
            <div className="text-xs text-slate-400 font-medium">
              Eredmény: <span className="text-white font-bold">{score} / {SIMULATOR_QUESTIONS.length} pont</span>
            </div>
            {!quizChecked ? (
              <button
                type="button"
                onClick={handleCheckQuiz}
                disabled={!selectedDebit || !selectedCredit}
                className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:hover:bg-indigo-600 text-white font-bold text-xs py-2 px-4 rounded-lg transition-colors cursor-pointer"
              >
                Könyvelés Ellenőrzése
              </button>
            ) : (
              <button
                type="button"
                onClick={handleNextQuestion}
                className="bg-slate-700 hover:bg-slate-600 text-white font-bold text-xs py-2 px-4 rounded-lg transition-colors cursor-pointer flex items-center gap-1"
              >
                Következő esemény <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
              </button>
            )}
          </div>
        </div>

        {/* Kereshető Könyvelési Sablonok (7 oszlop) */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-5">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 leading-tight">Számlaosztályok és Kontírozási Segédlet</h3>
                <p className="text-xs text-slate-500">Kettős könyvelési mintatár az eszközök, források és bérszámfejtések főkönyvi tételeihez.</p>
              </div>
            </div>

            {/* Szűrés és Keresés */}
            <div className="space-y-3">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Keresés esemény, főkönyv vagy kategória alapján..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full text-xs border border-slate-200 rounded-xl py-2 px-4 pl-9 focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-slate-50/50"
                />
              </div>

              {/* Kategória gombok csúsztatható eleme */}
              <div className="flex gap-1 overflow-x-auto pb-1.5 scrollbar-thin">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`whitespace-nowrap px-3 py-1.5 rounded-lg text-xs font-semibold select-none transition-all ${
                      selectedCategory === cat
                        ? "bg-slate-900 text-white shadow-sm"
                        : "bg-slate-50 hover:bg-slate-100 text-slate-600"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Minták listája */}
            <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1">
              {filteredTemplates.length > 0 ? (
                filteredTemplates.map((template) => (
                  <div key={template.id} className="p-3.5 bg-slate-50/40 rounded-xl border border-slate-100 space-y-2 hover:bg-slate-50 hover:scale-[1.01] transition-all">
                    <div className="flex justify-between items-start">
                      <span className="text-[10px] font-bold text-indigo-600 tracking-wider font-mono">{template.classCategory}</span>
                      <h4 className="text-xs font-bold text-slate-900 leading-snug">{template.title}</h4>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-relaxed font-sans">{template.businessEvent}</p>
                    
                    {/* T/K Képlet */}
                    <div className="grid grid-cols-2 divide-x divide-slate-200 bg-white border border-slate-100 rounded-lg py-1.5 px-2.5 text-[10px] font-mono shadow-inner">
                      <div>
                        <span className="text-indigo-600 font-bold block mb-0.5">T (Tartozik)</span>
                        <span className="text-slate-700 font-semibold">{template.debit}</span>
                      </div>
                      <div className="pl-3">
                        <span className="text-rose-500 font-bold block mb-0.5">K (Követel)</span>
                        <span className="text-slate-700 font-semibold">{template.credit}</span>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-12 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl">
                  Nem található a keresési feltételeknek megfelelő könyvelési sablon.
                </div>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
