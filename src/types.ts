export interface TaxDeadline {
  id: string;
  title: string;
  dueDate: string;
  period: string; // e.g. "Havi", "Éves", "Negyedéves"
  description: string;
  category: "járulékok" | "áfa" | "szja" | "társasági" | "egyéb";
  urgency: "high" | "medium" | "low";
}

export interface JournalTemplate {
  id: string;
  title: string;
  businessEvent: string;
  debit: string; // Tartozik (T) pl. "211. Anyagok"
  credit: string; // Követel (K) pl. "381. Pénztár"
  explanation: string;
  classCategory: string; // pl. "Anyagiak", "Értékesítés", "Bérköltségek"
}

export interface ClientProfile {
  id: string;
  name: string;
  companyName: string;
  taxNumber: string;
  taxForm: string; // pl. "Átalányadó", "KATA", "KIVA", "TAO"
  notes: string;
  updatedAt: string;
}

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export interface SalaryInputs {
  grossWage: number;
  under25Discount: boolean; // 25 év alattiak SZJA mentessége
  freshMarriedDiscount: boolean; // Friss házasok kedvezménye
  familyDiscountCount: number; // Kedvezményezett eltartottak száma (0, 1, 2, 3+)
  familyDiscountChildren: number; // Eltartottak száma összesen
  personalDiscount: boolean; // Súlyos fogyatékosság miatti személyi kedvezmény
}

export interface SalaryOutputs {
  gross: number;
  szja: number;
  tb: number;
  net: number;
  discountsTotal: number;
  employerTotalCost: number; // Szocho + Szakképzési (though Szakképzési is integrated into Szocho since 2022)
  szocho: number;
}
