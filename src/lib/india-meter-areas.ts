/**
 * Representative cities & villages across India for meter-group selection (demo / hackathon).
 * Extend with your census / DISCOM master data as needed.
 */

export type MeterAreaKind = "city" | "village";

export interface MeterAreaOption {
  id: string;
  label: string;
  kind: MeterAreaKind;
  state: string;
}

export const INDIA_METER_AREAS: MeterAreaOption[] = [
  // Andhra Pradesh
  { id: "in-ap-visakhapatnam", label: "Visakhapatnam", kind: "city", state: "Andhra Pradesh" },
  { id: "in-ap-vijayawada", label: "Vijayawada", kind: "city", state: "Andhra Pradesh" },
  { id: "in-ap-guntur", label: "Guntur", kind: "city", state: "Andhra Pradesh" },
  { id: "in-ap-tirupati", label: "Tirupati", kind: "city", state: "Andhra Pradesh" },
  { id: "in-ap-pochampally", label: "Pochampally", kind: "village", state: "Andhra Pradesh" },
  { id: "in-ap-amalapuram", label: "Amalapuram (rural)", kind: "village", state: "Andhra Pradesh" },
  // Arunachal Pradesh
  { id: "in-ar-itanagar", label: "Itanagar", kind: "city", state: "Arunachal Pradesh" },
  { id: "in-ar-naharlagun", label: "Naharlagun", kind: "city", state: "Arunachal Pradesh" },
  { id: "in-ar-ziro", label: "Ziro Valley", kind: "village", state: "Arunachal Pradesh" },
  { id: "in-ar-bomdila", label: "Bomdila", kind: "village", state: "Arunachal Pradesh" },
  // Assam
  { id: "in-as-guwahati", label: "Guwahati", kind: "city", state: "Assam" },
  { id: "in-as-dibrugarh", label: "Dibrugarh", kind: "city", state: "Assam" },
  { id: "in-as-silchar", label: "Silchar", kind: "city", state: "Assam" },
  { id: "in-as-majuli", label: "Majuli", kind: "village", state: "Assam" },
  { id: "in-as-sualkuchi", label: "Sualkuchi", kind: "village", state: "Assam" },
  // Bihar
  { id: "in-br-patna", label: "Patna", kind: "city", state: "Bihar" },
  { id: "in-br-gaya", label: "Gaya", kind: "city", state: "Bihar" },
  { id: "in-br-muzaffarpur", label: "Muzaffarpur", kind: "city", state: "Bihar" },
  { id: "in-br-dharnai", label: "Dharnai", kind: "village", state: "Bihar" },
  { id: "in-br-phulwari", label: "Phulwari Sharif (rural belt)", kind: "village", state: "Bihar" },
  // Chhattisgarh
  { id: "in-cg-raipur", label: "Raipur", kind: "city", state: "Chhattisgarh" },
  { id: "in-cg-bhilai", label: "Bhilai", kind: "city", state: "Chhattisgarh" },
  { id: "in-cg-korba", label: "Korba", kind: "city", state: "Chhattisgarh" },
  { id: "in-cg-dantewada", label: "Dantewada (tribal belt)", kind: "village", state: "Chhattisgarh" },
  // Goa
  { id: "in-ga-panaji", label: "Panaji", kind: "city", state: "Goa" },
  { id: "in-ga-margao", label: "Margao", kind: "city", state: "Goa" },
  { id: "in-ga-ponda", label: "Ponda", kind: "village", state: "Goa" },
  // Gujarat
  { id: "in-gj-ahmedabad", label: "Ahmedabad", kind: "city", state: "Gujarat" },
  { id: "in-gj-surat", label: "Surat", kind: "city", state: "Gujarat" },
  { id: "in-gj-vadodara", label: "Vadodara", kind: "city", state: "Gujarat" },
  { id: "in-gj-punsari", label: "Punsari", kind: "village", state: "Gujarat" },
  { id: "in-gj-madhapar", label: "Madhapar", kind: "village", state: "Gujarat" },
  // Haryana
  { id: "in-hr-gurgaon", label: "Gurugram", kind: "city", state: "Haryana" },
  { id: "in-hr-faridabad", label: "Faridabad", kind: "city", state: "Haryana" },
  { id: "in-hr-karnal", label: "Karnal", kind: "city", state: "Haryana" },
  { id: "in-hr-chilkana", label: "Chilkana (rural)", kind: "village", state: "Haryana" },
  // Himachal Pradesh
  { id: "in-hp-shimla", label: "Shimla", kind: "city", state: "Himachal Pradesh" },
  { id: "in-hp-dharamshala", label: "Dharamshala", kind: "city", state: "Himachal Pradesh" },
  { id: "in-hp-malana", label: "Malana", kind: "village", state: "Himachal Pradesh" },
  { id: "in-hp-nako", label: "Nako", kind: "village", state: "Himachal Pradesh" },
  // Jharkhand
  { id: "in-jh-ranchi", label: "Ranchi", kind: "city", state: "Jharkhand" },
  { id: "in-jh-jamshedpur", label: "Jamshedpur", kind: "city", state: "Jharkhand" },
  { id: "in-jh-dhanbad", label: "Dhanbad", kind: "city", state: "Jharkhand" },
  { id: "in-jh-khunti", label: "Khunti (rural)", kind: "village", state: "Jharkhand" },
  // Karnataka
  { id: "in-ka-bengaluru", label: "Bengaluru", kind: "city", state: "Karnataka" },
  { id: "in-ka-mysuru", label: "Mysuru", kind: "city", state: "Karnataka" },
  { id: "in-ka-mangaluru", label: "Mangaluru", kind: "city", state: "Karnataka" },
  { id: "in-ka-hampi", label: "Hampi", kind: "village", state: "Karnataka" },
  { id: "in-ka-gokarna", label: "Gokarna", kind: "village", state: "Karnataka" },
  // Kerala
  { id: "in-kl-kochi", label: "Kochi", kind: "city", state: "Kerala" },
  { id: "in-kl-thiruvananthapuram", label: "Thiruvananthapuram", kind: "city", state: "Kerala" },
  { id: "in-kl-kozhikode", label: "Kozhikode", kind: "city", state: "Kerala" },
  { id: "in-kl-kodinji", label: "Kodinji", kind: "village", state: "Kerala" },
  { id: "in-kl-kumarakom", label: "Kumarakom", kind: "village", state: "Kerala" },
  // Madhya Pradesh
  { id: "in-mp-bhopal", label: "Bhopal", kind: "city", state: "Madhya Pradesh" },
  { id: "in-mp-indore", label: "Indore", kind: "city", state: "Madhya Pradesh" },
  { id: "in-mp-jabalpur", label: "Jabalpur", kind: "city", state: "Madhya Pradesh" },
  { id: "in-mp-orchha", label: "Orchha", kind: "village", state: "Madhya Pradesh" },
  // Maharashtra
  { id: "in-mh-mumbai", label: "Mumbai", kind: "city", state: "Maharashtra" },
  { id: "in-mh-pune", label: "Pune", kind: "city", state: "Maharashtra" },
  { id: "in-mh-nagpur", label: "Nagpur", kind: "city", state: "Maharashtra" },
  { id: "in-mh-hiware-bazar", label: "Hiware Bazar", kind: "village", state: "Maharashtra" },
  { id: "in-mh-ralegan-siddhi", label: "Ralegan Siddhi", kind: "village", state: "Maharashtra" },
  // Manipur
  { id: "in-mn-imphal", label: "Imphal", kind: "city", state: "Manipur" },
  { id: "in-mn-thoubal", label: "Thoubal", kind: "city", state: "Manipur" },
  { id: "in-mn-ukhrul", label: "Ukhrul (rural)", kind: "village", state: "Manipur" },
  // Meghalaya
  { id: "in-ml-shillong", label: "Shillong", kind: "city", state: "Meghalaya" },
  { id: "in-ml-mawlynnong", label: "Mawlynnong", kind: "village", state: "Meghalaya" },
  { id: "in-ml-cherrapunji", label: "Cherrapunji", kind: "village", state: "Meghalaya" },
  // Mizoram
  { id: "in-mz-aizawl", label: "Aizawl", kind: "city", state: "Mizoram" },
  { id: "in-mz-champhai", label: "Champhai (rural)", kind: "village", state: "Mizoram" },
  // Nagaland
  { id: "in-nl-kohima", label: "Kohima", kind: "city", state: "Nagaland" },
  { id: "in-nl-dimapur", label: "Dimapur", kind: "city", state: "Nagaland" },
  { id: "in-nl-khonoma", label: "Khonoma", kind: "village", state: "Nagaland" },
  // Odisha
  { id: "in-or-bhubaneswar", label: "Bhubaneswar", kind: "city", state: "Odisha" },
  { id: "in-or-cuttack", label: "Cuttack", kind: "city", state: "Odisha" },
  { id: "in-or-rourkela", label: "Rourkela", kind: "city", state: "Odisha" },
  { id: "in-or-pipli", label: "Pipli (craft village)", kind: "village", state: "Odisha" },
  // Punjab
  { id: "in-pb-ludhiana", label: "Ludhiana", kind: "city", state: "Punjab" },
  { id: "in-pb-amritsar", label: "Amritsar", kind: "city", state: "Punjab" },
  { id: "in-pb-jalandhar", label: "Jalandhar", kind: "city", state: "Punjab" },
  { id: "in-pb-talwandi", label: "Talwandi Sabo (rural)", kind: "village", state: "Punjab" },
  // Rajasthan
  { id: "in-rj-jaipur", label: "Jaipur", kind: "city", state: "Rajasthan" },
  { id: "in-rj-jodhpur", label: "Jodhpur", kind: "city", state: "Rajasthan" },
  { id: "in-rj-udaipur", label: "Udaipur", kind: "city", state: "Rajasthan" },
  { id: "in-rj-khimsar", label: "Khimsar", kind: "village", state: "Rajasthan" },
  { id: "in-rj-mandawa", label: "Mandawa", kind: "village", state: "Rajasthan" },
  // Sikkim
  { id: "in-sk-gangtok", label: "Gangtok", kind: "city", state: "Sikkim" },
  { id: "in-sk-lachen", label: "Lachen", kind: "village", state: "Sikkim" },
  { id: "in-sk-namchi", label: "Namchi", kind: "city", state: "Sikkim" },
  // Tamil Nadu
  { id: "in-tn-chennai", label: "Chennai", kind: "city", state: "Tamil Nadu" },
  { id: "in-tn-coimbatore", label: "Coimbatore", kind: "city", state: "Tamil Nadu" },
  { id: "in-tn-madurai", label: "Madurai", kind: "city", state: "Tamil Nadu" },
  { id: "in-tn-odanthurai", label: "Odanthurai", kind: "village", state: "Tamil Nadu" },
  // Telangana
  { id: "in-tg-hyderabad", label: "Hyderabad", kind: "city", state: "Telangana" },
  { id: "in-tg-warangal", label: "Warangal", kind: "city", state: "Telangana" },
  { id: "in-tg-nizamabad", label: "Nizamabad", kind: "city", state: "Telangana" },
  { id: "in-tg-pochampally", label: "Pochampally", kind: "village", state: "Telangana" },
  // Tripura
  { id: "in-tr-agartala", label: "Agartala", kind: "city", state: "Tripura" },
  { id: "in-tr-udaipur-tr", label: "Udaipur (Tripura)", kind: "village", state: "Tripura" },
  // Uttar Pradesh
  { id: "in-up-lucknow", label: "Lucknow", kind: "city", state: "Uttar Pradesh" },
  { id: "in-up-kanpur", label: "Kanpur", kind: "city", state: "Uttar Pradesh" },
  { id: "in-up-varanasi", label: "Varanasi", kind: "city", state: "Uttar Pradesh" },
  { id: "in-up-noida", label: "Noida", kind: "city", state: "Uttar Pradesh" },
  { id: "in-up-chilkana", label: "Chilkana (rural)", kind: "village", state: "Uttar Pradesh" },
  // Uttarakhand
  { id: "in-uk-dehradun", label: "Dehradun", kind: "city", state: "Uttarakhand" },
  { id: "in-uk-haridwar", label: "Haridwar", kind: "city", state: "Uttarakhand" },
  { id: "in-uk-chopta", label: "Chopta (rural)", kind: "village", state: "Uttarakhand" },
  // West Bengal
  { id: "in-wb-kolkata", label: "Kolkata", kind: "city", state: "West Bengal" },
  { id: "in-wb-durgapur", label: "Durgapur", kind: "city", state: "West Bengal" },
  { id: "in-wb-siliguri", label: "Siliguri", kind: "city", state: "West Bengal" },
  { id: "in-wb-sunderbans", label: "Sundarbans (island village)", kind: "village", state: "West Bengal" },
  // Union Territories
  { id: "in-an-port-blair", label: "Port Blair", kind: "city", state: "Andaman & Nicobar Islands" },
  { id: "in-an-havelock", label: "Havelock (rural)", kind: "village", state: "Andaman & Nicobar Islands" },
  { id: "in-ch-chandigarh", label: "Chandigarh", kind: "city", state: "Chandigarh" },
  { id: "in-dn-daman", label: "Daman", kind: "city", state: "Dadra & Nagar Haveli and Daman & Diu" },
  { id: "in-dn-silvassa", label: "Silvassa", kind: "city", state: "Dadra & Nagar Haveli and Daman & Diu" },
  { id: "in-dl-new-delhi", label: "New Delhi", kind: "city", state: "Delhi" },
  { id: "in-dl-dwarka", label: "Dwarka (locality)", kind: "city", state: "Delhi" },
  { id: "in-jk-srinagar", label: "Srinagar", kind: "city", state: "Jammu & Kashmir" },
  { id: "in-jk-jammu", label: "Jammu", kind: "city", state: "Jammu & Kashmir" },
  { id: "in-jk-pahalgam", label: "Pahalgam (rural)", kind: "village", state: "Jammu & Kashmir" },
  { id: "in-la-leh", label: "Leh", kind: "city", state: "Ladakh" },
  { id: "in-la-kargil", label: "Kargil", kind: "city", state: "Ladakh" },
  { id: "in-ld-kavaratti", label: "Kavaratti", kind: "village", state: "Lakshadweep" },
  { id: "in-py-puducherry", label: "Puducherry", kind: "city", state: "Puducherry" },
  { id: "in-py-karaikal", label: "Karaikal", kind: "city", state: "Puducherry" },
];

function sortAreasInState(a: MeterAreaOption, b: MeterAreaOption) {
  if (a.kind !== b.kind) return a.kind === "city" ? -1 : 1;
  return a.label.localeCompare(b.label);
}

/** Grouped by state for `<optgroup>` — cities before villages within each state. */
export function getMeterAreasByState(): { state: string; areas: MeterAreaOption[] }[] {
  const byState = new Map<string, MeterAreaOption[]>();
  for (const a of INDIA_METER_AREAS) {
    const list = byState.get(a.state) ?? [];
    list.push(a);
    byState.set(a.state, list);
  }
  return [...byState.entries()]
    .sort(([sa], [sb]) => sa.localeCompare(sb))
    .map(([state, areas]) => ({
      state,
      areas: [...areas].sort(sortAreasInState),
    }));
}

export function findMeterAreaById(id: string): MeterAreaOption | undefined {
  return INDIA_METER_AREAS.find((a) => a.id === id);
}
