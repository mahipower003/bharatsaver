export type LicPlan = {
  value: string;
  label: string;
};

export type LicPlanGroup = {
  label: string;
  plans: LicPlan[];
};

export const licPlans: LicPlanGroup[] = [
  {
    label: "Active LIC Savings & Annuity Plans (2024 IRDAI 1-Yr Surrender Norms)",
    plans: [
      { value: "715", label: "LIC's New Jeevan Anand (Plan 715)" },
      { value: "lic-jeevan-labh-calculator", label: "LIC's Jeevan Labh (Plan 736)" },
      { value: "new_endowment_plan", label: "LIC's New Endowment Plan (Plan 714)" },
      { value: "lic-single-premium-endowment-calculator", label: "LIC's Single Premium Endowment (Plan 717)" },
      { value: "jeevan_lakshya", label: "LIC's Jeevan Lakshya (Plan 733)" },
      { value: "lic-jeevan-umang-calculator", label: "LIC's Jeevan Umang (Plan 745)" },
      { value: "jeevan-utsav-calculator", label: "LIC's Jeevan Utsav (Plan 771 & Single 883)" },
      { value: "amritbaal", label: "LIC's Amritbaal (Plan 774)" },
      { value: "new_money_back_20", label: "LIC's New Money Back Plan – 20 Years (Plan 720)" },
      { value: "new_money_back_25", label: "LIC's New Money Back Plan – 25 Years (Plan 721)" },
      { value: "new_childrens_money_back", label: "LIC's New Children's Money Back Plan (Plan 732)" },
      { value: "jeevan_tarun", label: "LIC's Jeevan Tarun (Plan 734)" },
      { value: "bima_shree", label: "LIC's Bima Shree (Plan 748)" },
      { value: "bima_platinum", label: "LIC's Bima Platinum (Plan 770)" },
      { value: "bima_lakshmi", label: "LIC's Bima Lakshmi (Plan 881)" },
      { value: "new_jeevan_sathi_sp", label: "LIC's New Jeevan Sathi Single Pay (Plan 888)" },
      { value: "new_jeevan_sathi_lp", label: "LIC's New Jeevan Sathi Limited Pay (Plan 889)" },
      { value: "new_bima_jyoti", label: "LIC's New Bima Jyoti (Plan 890)" },
      { value: "nav_jeevan_shree", label: "LIC's Nav Jeevan Shree (Plan 912)" },
      { value: "micro_bachat", label: "LIC's Micro Bachat (Plan 751)" },
      { value: "jan_suraksha", label: "LIC's Jan Suraksha (Plan 880)" },
      { value: "nivesh_plus", label: "LIC's Nivesh Plus ULIP (Plan 749)" },
      { value: "siip", label: "LIC's SIIP ULIP (Plan 752)" },
      { value: "protection_plus", label: "LIC's Protection Plus ULIP (Plan 886)" },
      { value: "new_jeevan_shanti", label: "LIC's New Jeevan Shanti (Plan 758 — UIN 512N338V08)" },
      { value: "saral_pension", label: "LIC's Saral Pension (Plan 862 — Critical Illness Exit)" },
      { value: "smart_pension", label: "LIC's Smart Pension (Plan 879 — ROP Options)" },
      { value: "new_jeevan_dhara_ii", label: "LIC's New Jeevan Dhara-II (Plan 892 — ROP Options)" },
    ],
  },
  {
    label: "Legacy / Withdrawn LIC Plans (Existing Policyholder Servicing)",
    plans: [
      { value: "lic-jeevan-anand-calculator", label: "Legacy New Jeevan Anand (Plan 915 / 815)" },
      { value: "legacy_936", label: "Legacy Jeevan Labh (Plan 936 / 836)" },
      { value: "legacy_914", label: "Legacy New Endowment (Plan 914 / 814)" },
      { value: "legacy_945", label: "Legacy Jeevan Umang (Plan 945 / 845)" },
      { value: "bima_ratna", label: "Withdrawn Bima Ratna (Plan 764 / 864)" },
      { value: "jeevan_azad", label: "Withdrawn Jeevan Azad (Plan 768 / 868)" },
      { value: "jeevan_akshay_857", label: "Withdrawn Jeevan Akshay-VII (Plan 857 — Options F/J)" },
      { value: "bima_jyoti", label: "Withdrawn Bima Jyoti (Plan 760 / 860)" },
      { value: "dhan_rekha", label: "Withdrawn Dhan Rekha (Plan 863)" },
      { value: "jeevan_saral_165", label: "Withdrawn Jeevan Saral (Plan 165)" },
      { value: "index_plus", label: "LIC's Index Plus ULIP (Plan 873 — Check Status)" },
      { value: "new_pension_plus", label: "LIC's New Pension Plus ULIP (Plan 867 — Check Status)" },
    ],
  },
];
