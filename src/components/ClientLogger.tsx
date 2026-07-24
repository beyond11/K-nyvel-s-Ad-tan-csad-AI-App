import { useState, useEffect } from "react";
import { ClientProfile } from "../types";
import { Users, UserPlus, Trash, Edit, Check, Eye, Notebook, ShieldAlert, Sparkles, Building2 } from "lucide-react";

const STARTING_CLIENTS: ClientProfile[] = [
  {
    id: "c1",
    name: "Kovács Péter EV",
    companyName: "Péter Design & Tech",
    taxNumber: "55487912-1-42",
    taxForm: "Átalányadó (40% költséghányad)",
    notes: "Webdesigner egyéni vállalkozó. Figyelni kell az alanyi adómentesség 12M Ft-os határára, júliustól valószínűleg átlépi. Negyedéves bevalló.",
    updatedAt: "2026.06.18."
  },
  {
    id: "c2",
    name: "Tóth Júlia Katalin",
    companyName: "Julcsi Kozmetika Bt.",
    taxNumber: "28456123-2-13",
    taxForm: "KIVA (Bt.) adómód",
    notes: "Garantált bérminimumos dolgozó bérszámfejtése minden hónapban. KIVA alap számítása a személyi jellegű kifizetések alapján történik.",
    updatedAt: "2026.06.15."
  }
];

export default function ClientLogger() {
  const [clients, setClients] = useState<ClientProfile[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);

  // Form Fields
  const [name, setName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [taxNumber, setTaxNumber] = useState("");
  const [taxForm, setTaxForm] = useState("Átalányadó");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("konyvelo_clients");
    if (saved) {
      try {
        setClients(JSON.parse(saved));
      } catch (e) {
        setClients(STARTING_CLIENTS);
      }
    } else {
      setClients(STARTING_CLIENTS);
      localStorage.setItem("konyvelo_clients", JSON.stringify(STARTING_CLIENTS));
    }
  }, []);

  const saveToStorage = (updatedClients: ClientProfile[]) => {
    setClients(updatedClients);
    localStorage.setItem("konyvelo_clients", JSON.stringify(updatedClients));
  };

  const handleAddClient = (e: any) => {
    e.preventDefault();
    if (!name || !companyName) return;

    const newClient: ClientProfile = {
      id: "c-" + Date.now(),
      name,
      companyName,
      taxNumber: taxNumber || "Nincs megadva",
      taxForm,
      notes,
      updatedAt: new Date().toLocaleDateString("hu-HU")
    };

    const updated = [newClient, ...clients];
    saveToStorage(updated);

    // Reset Form
    setName("");
    setCompanyName("");
    setTaxNumber("");
    setTaxForm("Átalányadó");
    setNotes("");
    setShowAddForm(false);
  };

  const handleDeleteClient = (id: string) => {
    if (window.confirm("Biztosan törölni szeretné ezt az ügyfelet a nyilvántartásból?")) {
      const updated = clients.filter((c) => c.id !== id);
      saveToStorage(updated);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 max-w-4xl mx-auto" id="client-logger-card">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900 leading-tight font-sans">Könyvelői Ügyfélnapló & Jegyzetek</h2>
            <p className="text-sm text-slate-500">Kísérje figyelemmel ügyfelei adózási paramétereit és könyvelési feladatait.</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs py-2 px-4 rounded-xl transition-all shadow-sm flex items-center gap-1.5 self-end sm:self-center cursor-pointer"
        >
          <UserPlus className="w-4 h-4" />
          <span>Új ügyfél rögzítése</span>
        </button>
      </div>

      {/* Rögzítési Form */}
      {showAddForm && (
        <form onSubmit={handleAddClient} className="mb-8 p-5 rounded-2xl bg-indigo-50/40 border border-indigo-100/30 space-y-4 animate-fade-in relative">
          <span className="absolute right-4 top-4 text-xs font-bold text-indigo-500 flex items-center gap-1">
            <Sparkles className="w-4 h-4" /> Új Ügyfél Adatlap
          </span>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="client-name" className="block text-xs font-semibold text-slate-500 mb-1">Ügyfél neve (vagy Kapcsolattartó)</label>
              <input
                id="client-name"
                type="text"
                placeholder="Pl. Kovács Erika Magdolna"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full text-xs border border-slate-200 bg-white rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label htmlFor="company-name" className="block text-xs font-semibold text-slate-500 mb-1">Cégnév / Vállalkozás hivatalos megnevezése</label>
              <input
                id="company-name"
                type="text"
                placeholder="Pl. Erika Virágboltja Egyéni Cég"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full text-xs border border-slate-200 bg-white rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label htmlFor="tax-number" className="block text-xs font-semibold text-slate-500 mb-1">Adószám (Helyi vagy uniós)</label>
              <input
                id="tax-number"
                type="text"
                placeholder="Pl. 12345678-2-41"
                value={taxNumber}
                onChange={(e) => setTaxNumber(e.target.value)}
                className="w-full text-xs border border-slate-200 bg-white rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label htmlFor="tax-form-select" className="block text-xs font-semibold text-slate-500 mb-1">Adózási Forma / Adómód</label>
              <select
                id="tax-form-select"
                value={taxForm}
                onChange={(e) => setTaxForm(e.target.value)}
                className="w-full text-xs border border-slate-200 rounded-xl p-2.5 focus:ring-1 focus:ring-indigo-500 bg-white text-slate-700 font-medium"
              >
                <option value="Átalányadó (40% költséghányad)">Átalányadó (40% költséghányad)</option>
                <option value="Átalányadó (80% költséghányad)">Átalányadó (80% költséghányad)</option>
                <option value="Új KATA (Tételes 150e Ft)">Új KATA (Tételes 150e Ft)</option>
                <option value="TAO (Kft., Rt. - 9% társasági adó)">TAO (Kft., Rt. - 9% társasági adó)</option>
                <option value="KIVA (Bt., Kft. - 10% kisvállalati adó)">KIVA (Bt., Kft. - 10% kisvállalati adó)</option>
                <option value="SZJA (Egyéni vállalkozó - tételes)">SZJA (Egyéni vállalkozó - tételes)</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="client-notes" className="block text-xs font-semibold text-slate-500 mb-1">Könyvelési Megjegyzések / Teendők</label>
            <textarea
              id="client-notes"
              rows={3}
              placeholder="Figyelni való bizonylatok, egyedi adómentességek, bérjegyzékek, számlaértesítők lejáratai..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full text-xs border border-slate-200 bg-white rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div className="flex gap-2.5 justify-end">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs py-2 px-4 rounded-xl cursor-pointer"
            >
              Mégse
            </button>
            <button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs py-2 px-4 rounded-xl cursor-pointer"
            >
              Ügyfél Mentése
            </button>
          </div>
        </form>
      )}

      {/* Ügyfelek listája */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {clients.length > 0 ? (
          clients.map((client) => (
            <div key={client.id} className="p-5 border border-slate-100 hover:border-slate-200 bg-slate-50/40 rounded-2xl flex flex-col justify-between hover:shadow-sm hover:scale-[1.01] transition-all">
              <div>
                <div className="flex justify-between items-start mb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg">
                      <Building2 className="w-4 h-4" />
                    </span>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 leading-tight">{client.companyName}</h3>
                      <p className="text-[11px] text-slate-400 font-medium">Kapcsolattartó: {client.name}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteClient(client.id)}
                    className="p-1.5 text-slate-300 hover:text-rose-500 rounded-lg shrink-0 transition-colors cursor-pointer"
                    title="Ügyfél törlése"
                  >
                    <Trash className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[10px] font-mono mb-4 pt-1.5 border-t border-slate-200">
                  <div>
                    <span className="block text-slate-400">Adószám</span>
                    <span className="block text-slate-800 font-semibold">{client.taxNumber}</span>
                  </div>
                  <div>
                    <span className="block text-slate-400">Adózási Forma</span>
                    <span className="block text-indigo-700 font-bold">{client.taxForm}</span>
                  </div>
                </div>

                <div className="p-3 bg-white border border-slate-100 rounded-xl flex gap-2">
                  <Notebook className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                  <p className="text-[11px] text-slate-500 leading-relaxed italic">{client.notes || "Nincs kiegészítő jegyzet ehhez az ügyfélhez."}</p>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-dashed border-slate-200 flex justify-between items-center text-[10px] text-slate-400">
                <span>Naplózva: {client.updatedAt}</span>
                <span className="text-indigo-600 font-semibold flex items-center gap-1 bg-indigo-50/50 px-2 py-0.5 rounded">
                  <Check className="w-3 h-3" /> Havi adategyeztetve
                </span>
              </div>
            </div>
          ))
        ) : (
          <div className="md:col-span-2 py-16 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-2xl">
            Nincs még rögzített könyvelési ügyfél. Használja a fenti gombot újak hozzáadásához!
          </div>
        )}
      </div>
    </div>
  );
}
