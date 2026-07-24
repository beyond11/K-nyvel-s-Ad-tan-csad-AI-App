import { useState } from "react";
import { TAX_DEADLINES } from "../data";
import { Calendar, Search, Filter, AlertTriangle, Clock, Check, Bell } from "lucide-react";

export default function TaxCalendar() {
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("Összes");
  const [completedList, setCompletedList] = useState<string[]>([]);

  // Toggle completion mark (helpful for client check-offs)
  const toggleCompleted = (id: string) => {
    if (completedList.includes(id)) {
      setCompletedList(completedList.filter((item) => item !== id));
    } else {
      setCompletedList([...completedList, id]);
    }
  };

  const filteredDeadlines = TAX_DEADLINES.filter((dl) => {
    const matchesSearch =
      dl.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      dl.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      dl.dueDate.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory = categoryFilter === "Összes" || dl.category === categoryFilter.toLowerCase();

    return matchesSearch && matchesCategory;
  });

  const getCategoryBadgeColor = (category: string) => {
    switch (category) {
      case "áfa":
        return "bg-teal-50 text-teal-700 border-teal-100";
      case "járulékok":
        return "bg-indigo-50 text-indigo-700 border-indigo-100";
      case "szja":
        return "bg-amber-50 text-amber-700 border-amber-100";
      case "társasági":
        return "bg-purple-50 text-purple-700 border-purple-100";
      default:
        return "bg-slate-50 text-slate-700 border-slate-100";
    }
  };

  const getUrgencyBadgeColor = (urgency: string) => {
    switch (urgency) {
      case "high":
        return "bg-rose-50 border-rose-100 text-rose-700 font-bold animate-pulse";
      case "medium":
        return "bg-amber-50 border-amber-100 text-amber-700 font-semibold";
      default:
        return "bg-slate-50 border-slate-100 text-slate-600";
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 max-w-4xl mx-auto" id="tax-calendar-card">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-rose-50 text-rose-600 rounded-xl">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900 leading-tight">Magyar Hivatalos Adónaptár 2026</h2>
            <p className="text-sm text-slate-500">Kísérje figyelemmel a kritikus NAV adóbevallási és befizetési határidőket.</p>
          </div>
        </div>
        <div className="flex items-center gap-2 bg-emerald-50 text-emerald-800 text-xs py-1.5 px-3 rounded-lg border border-emerald-100">
          <Clock className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Aktuális szoftszezon: <strong>2026. Június</strong></span>
        </div>
      </div>

      {/* Kereső és szűrősáv */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 mb-6">
        <div className="md:col-span-8 relative">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Keresés határidő, kategória vagy adónem alapján..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full text-xs border border-slate-200 rounded-xl py-2 px-4 pl-9 focus:ring-1 focus:ring-indigo-500 bg-slate-50/40"
          />
        </div>
        <div className="md:col-span-4">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full text-xs border border-slate-200 rounded-xl py-2 px-3 focus:ring-1 bg-white focus:ring-indigo-500 text-slate-600 font-medium"
          >
            <option value="Összes">Minden Kategória</option>
            <option value="járulékok">Járulékok & TB</option>
            <option value="áfa">ÁFA Bevallások</option>
            <option value="szja">SZJA & Egyéniek</option>
            <option value="társasági">Mérlegek, Beszámolók, TAO</option>
            <option value="Egyéb">Egyéb határidők</option>
          </select>
        </div>
      </div>

      {/* Lista */}
      <div className="space-y-3.5">
        {filteredDeadlines.length > 0 ? (
          filteredDeadlines.map((dl) => {
            const isCompleted = completedList.includes(dl.id);
            return (
              <div
                key={dl.id}
                className={`p-4 border rounded-2xl transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                  isCompleted 
                    ? "bg-emerald-50/20 border-emerald-100 opacity-65" 
                    : dl.urgency === "high" 
                      ? "bg-white border-rose-100 hover:border-rose-200" 
                      : "bg-white border-slate-100 hover:border-slate-200"
                }`}
              >
                <div className="space-y-1.5 flex-1 pr-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border uppercase ${getCategoryBadgeColor(dl.category)}`}>
                      {dl.category}
                    </span>
                    <span className={`text-[10px] font-medium px-2 py-0.5 rounded border uppercase ${getUrgencyBadgeColor(dl.urgency)}`}>
                      {dl.urgency === "high" ? "Halaszthatatlan" : dl.urgency === "medium" ? "Közepes" : "Időszerű"}
                    </span>
                    <span className="text-xs font-semibold text-slate-400 text-right">{dl.period} ciklus</span>
                  </div>

                  <h3 className={`text-sm font-bold leading-tight ${
                    isCompleted ? "line-through text-slate-400" : "text-slate-800"
                  }`}>
                    {dl.title}
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">{dl.description}</p>
                  
                  <div className="flex items-center gap-1.5 text-xs text-indigo-600 font-semibold bg-indigo-50/40 py-1 px-2.5 rounded-lg w-fit">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Határidő: <strong>{dl.dueDate}</strong></span>
                  </div>
                </div>

                {/* Ellenőrzés gomb */}
                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  <button
                    type="button"
                    onClick={() => toggleCompleted(dl.id)}
                    className={`flex items-center gap-1 text-xs font-bold py-1.5 px-3 rounded-lg border transition-all cursor-pointer ${
                      isCompleted 
                        ? "bg-emerald-100 border-emerald-200 text-emerald-800" 
                        : "bg-white border-slate-200 hover:border-indigo-200 text-slate-600 hover:text-indigo-600"
                    }`}
                  >
                    {isCompleted ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Bevallva</span>
                      </>
                    ) : (
                      <>
                        <Bell className="w-4 h-4 text-rose-400" />
                        <span>Elintézve</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })
        ) : (
          <div className="py-16 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-2xl">
            Nincs a keresési feltételeknek vagy szűrésnek megfelelő bevallási határidő.
          </div>
        )}
      </div>

      <div className="mt-6 flex gap-2 p-3 bg-indigo-50/50 border border-indigo-100/30 rounded-xl text-xs text-indigo-700 font-mono">
        <AlertTriangle className="w-5 h-5 text-indigo-600 shrink-0" />
        <div>
          <strong>Mérlegképes könyvelői jegyzet:</strong> Ha a határidő hétvégére vagy munkaszüneti napra esik (pl. március 15. vagy augusztus 20.), a benyújtási határidő automatikusan a következő munkanapig meghosszabbodik.
        </div>
      </div>
    </div>
  );
}
