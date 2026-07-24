import { TaxDeadline, JournalTemplate } from "./types";

export const TAX_DEADLINES: TaxDeadline[] = [
  {
    id: "1",
    title: "Minden hó 12. - Járulékok és SZJA gyorstájékoztató",
    dueDate: "Minden hónap 12.",
    period: "Havi",
    description: "A munkáltatói és kifizetői adó- és járulékbevallás (pl. '08-as bevallás) benyújtása és az adók, járulékok (TB járulék, SZJA előleg, Szocho) befizetésének határideje.",
    category: "járulékok",
    urgency: "high"
  },
  {
    id: "2",
    title: "Minden hó 20. - Havi ÁFA bevallás",
    dueDate: "Minden hónap 20.",
    period: "Havi",
    description: "A havi ÁFA bevallásra kötelezett adóalanyok ÁFA bevallásának ('65-ös nyomtatvány) elektronikus benyújtása és az adó megfizetése.",
    category: "áfa",
    urgency: "high"
  },
  {
    id: "3",
    title: "Negyedévet követő hó 20. - Negyedéves ÁFA és Átalányadó",
    dueDate: "Ápr 20, Júl 20, Okt 20, Jan 20.",
    period: "Negyedéves",
    description: "Negyedéves ÁFA bevallók határideje, valamint az egyéni vállalkozók átalányadó- és járulékbevallása ('58-as bevallás) és fizetése.",
    category: "járulékok",
    urgency: "high"
  },
  {
    id: "4",
    title: "Május 20. - Éves SZJA bevallás",
    dueDate: "Május 20.",
    period: "Éves",
    description: "Magánszemélyek és egyéni vállalkozók éves személyi jövedelemadó bevallásának (SZJA) határideje, az adó megfizetése vagy visszaigénylése.",
    category: "szja",
    urgency: "high"
  },
  {
    id: "5",
    title: "Május 31. - Éves beszámoló és TAO / KIVA",
    dueDate: "Május 31.",
    period: "Éves",
    description: "Cégek számviteli beszámolójának (Mérleg, Eredménykimutatás) letétbe helyezése és közzététele, valamint az éves Társasági Adó (TAO) vagy KIVA bevallás határideje.",
    category: "társasági",
    urgency: "high"
  },
  {
    id: "6",
    title: "Május 31. - Helyi Iparűzési Adó (HIPA) bevallás",
    dueDate: "Május 31.",
    period: "Éves",
    description: "A helyi iparűzési adó éves bevallásának benyújtása az önkormányzatoknak, az éves adó elszámolása és az előlegek bejelentése.",
    category: "társasági",
    urgency: "medium"
  },
  {
    id: "7",
    title: "Március 15. és Szeptember 15. - Gépjárműadó",
    dueDate: "Március 15. / Szeptember 15.",
    period: "Féléves",
    description: "A NAV által kivetett gépjárműadó féléves részleteinek befizetési határideje.",
    category: "egyéb",
    urgency: "medium"
  },
  {
    id: "8",
    title: "KATA negyedéves vagy éves bevallások",
    dueDate: "Év végén vagy megszüntetéskor",
    period: "Rugalmas",
    description: "Az új KATA szerinti tételes adófizetés havonta esedékes (minden hó 12.), míg az éves elszámoló bevallást a következő év február 25-ig kell leadni.",
    category: "egyéb",
    urgency: "medium"
  }
];

export const JOURNAL_TEMPLATES: JournalTemplate[] = [
  {
    id: "j1",
    title: "Készpénzes anyagvásárlás",
    businessEvent: "Vásárolt anyagok kifizetése azonnal, készpénzzel a házipénztárból.",
    debit: "211. Anyagok (Növekszik az eszköz)",
    credit: "381. Pénztár (Csökken az eszköz)",
    explanation: "Anyagbeszerzés számla alapján, közvetlenül készpénzzel egyenlítve ki.",
    classCategory: "Eszközök & Készletek"
  },
  {
    id: "j2",
    title: "Anyagbeszerzés szállítói számlára",
    businessEvent: "Alapanyag vásárlása halasztott fizetéssel, szállítói tartozással.",
    debit: "211. Anyagok (Növekszik az eszköz)",
    credit: "454. Szállítók (Növekszik a kötelezettség)",
    explanation: "Az anyagok bekerülnek a raktárba, míg a szállító felé fennálló tartozásunk megnő.",
    classCategory: "Eszközök & Készletek"
  },
  {
    id: "j3",
    title: "Levonható ÁFA elszámolása",
    businessEvent: "A bejövő szállítói számla ÁFA-tartalmának elkülönítése.",
    debit: "466. Előzetesen felszámított ÁFA (Követelés)",
    credit: "454. Szállítók (Növekszik a kötelezettség)",
    explanation: "A bejövő számlák után visszaigényelhető vagy szembeállítható ÁFA elszámolása.",
    classCategory: "Adózás & ÁFA"
  },
  {
    id: "j4",
    title: "Értékesítés belföldi vevőnek (Nettó)",
    businessEvent: "Saját termék vagy szolgáltatás értékesítése szállítói hitelre (vevői számla).",
    debit: "311. Vevők (Növekszik a követelés)",
    credit: "911. Belföldi értékesítés nettó árbevétele",
    explanation: "Az árbevétel realizálása és a vevővel szembeni követelés könyvelése.",
    classCategory: "Értékesítés & Árbevétel"
  },
  {
    id: "j5",
    title: "Áruértékesítés fizetendő ÁFA-ja",
    businessEvent: "A kimenő vevői számla után számított fizetendő ÁFA elszámolása.",
    debit: "311. Vevők (Növekszik a követelés)",
    credit: "467. Fizetendő ÁFA (Kötelezettség)",
    explanation: "A saját számlázásunk után keletkező ÁFA-fizetési kötelezettség rögzítése.",
    classCategory: "Adózás & ÁFA"
  },
  {
    id: "j6",
    title: "Készpénzfelvét bankból a pénztárba",
    businessEvent: "Készpénz felvétele a bankszámláról a házipénztár feltöltésére.",
    debit: "381. Pénztár / 389. Átvezetési számla",
    credit: "389. Átvezetési számla / 384. Elszámolási betétszámla",
    explanation: "Az átvezetési számla (389) megelőzi a kettős könyvelésben az időbeli eltérésből adódó hibákat.",
    classCategory: "Pénzforgalom"
  },
  {
    id: "j7",
    title: "Bruttó bérköltség elszámolása",
    businessEvent: "A dolgozók havi járandóságának kiterhelése költségként.",
    debit: "541. Bérköltség (Költségnövekedés)",
    credit: "471. Jövedelem-elszámolási számla (Bértartozás)",
    explanation: "A bruttó bér mint személyi jellegű ráfordítás könyvelése a mérleg fordulónap előtt.",
    classCategory: "Bérköltségek"
  },
  {
    id: "j8",
    title: "Szociális hozzájárulási adó (Szocho)",
    businessEvent: "Állami bérterhek (jelenleg 13%) elszámolása a bruttó bér után.",
    debit: "561. Szociális hozzájárulási adó (Költség)",
    credit: "463. Költségvetési befizetés (Kötelezettség)",
    explanation: "A munkáltatót terhelő társadalombiztosítási jellegű adó kiszabása.",
    classCategory: "Bérköltségek"
  }
];
