import { estimateTransformers } from "@/lib/coverage-estimate";

export type SettlementKind = "city" | "village";

export interface CoverageSettlement {
  id: string;
  name: string;
  kind: SettlementKind;
  state: string;
  lat: number;
  lng: number;
  /** Approximate population for transformer heuristic */
  population: number;
}

/** Representative India grid — extend with your DISCOM / census feed */
export const COVERAGE_SETTLEMENTS: CoverageSettlement[] = [
  { id: "del", name: "New Delhi", kind: "city", state: "Delhi", lat: 28.6139, lng: 77.209, population: 11_000_000 },
  { id: "mum", name: "Mumbai", kind: "city", state: "Maharashtra", lat: 19.076, lng: 72.8777, population: 12_500_000 },
  { id: "blr", name: "Bengaluru", kind: "city", state: "Karnataka", lat: 12.9716, lng: 77.5946, population: 8_400_000 },
  { id: "chn", name: "Chennai", kind: "city", state: "Tamil Nadu", lat: 13.0827, lng: 80.2707, population: 7_100_000 },
  { id: "kol", name: "Kolkata", kind: "city", state: "West Bengal", lat: 22.5726, lng: 88.3639, population: 4_500_000 },
  { id: "hyd", name: "Hyderabad", kind: "city", state: "Telangana", lat: 17.385, lng: 78.4867, population: 6_800_000 },
  { id: "pune", name: "Pune", kind: "city", state: "Maharashtra", lat: 18.5204, lng: 73.8567, population: 3_100_000 },
  { id: "ahm", name: "Ahmedabad", kind: "city", state: "Gujarat", lat: 23.0225, lng: 72.5714, population: 5_600_000 },
  { id: "jpr", name: "Jaipur", kind: "city", state: "Rajasthan", lat: 26.9124, lng: 75.7873, population: 3_000_000 },
  { id: "lko", name: "Lucknow", kind: "city", state: "Uttar Pradesh", lat: 26.8467, lng: 80.9462, population: 2_900_000 },
  { id: "koch", name: "Kochi", kind: "city", state: "Kerala", lat: 9.9312, lng: 76.2673, population: 600_000 },
  { id: "bhub", name: "Bhubaneswar", kind: "city", state: "Odisha", lat: 20.2961, lng: 85.8245, population: 840_000 },
  { id: "ind", name: "Indore", kind: "city", state: "Madhya Pradesh", lat: 22.7196, lng: 75.8577, population: 2_000_000 },
  { id: "nag", name: "Nagpur", kind: "city", state: "Maharashtra", lat: 21.1458, lng: 79.0882, population: 2_400_000 },
  { id: "cbe", name: "Coimbatore", kind: "city", state: "Tamil Nadu", lat: 11.0168, lng: 76.9558, population: 1_600_000 },
  { id: "guw", name: "Guwahati", kind: "city", state: "Assam", lat: 26.1445, lng: 91.7362, population: 960_000 },
  { id: "pat", name: "Patna", kind: "city", state: "Bihar", lat: 25.5941, lng: 85.1376, population: 2_000_000 },
  { id: "ranchi", name: "Ranchi", kind: "city", state: "Jharkhand", lat: 23.3441, lng: 85.3096, population: 1_100_000 },
  { id: "bpl", name: "Bhopal", kind: "city", state: "Madhya Pradesh", lat: 23.2599, lng: 77.4126, population: 1_800_000 },
  { id: "srin", name: "Srinagar", kind: "city", state: "J&K", lat: 34.0837, lng: 74.7973, population: 1_200_000 },
  { id: "chand", name: "Chandigarh", kind: "city", state: "Chandigarh", lat: 30.7333, lng: 76.7794, population: 1_000_000 },
  { id: "dehr", name: "Dehradun", kind: "city", state: "Uttarakhand", lat: 30.3165, lng: 78.0322, population: 600_000 },
  { id: "vzg", name: "Visakhapatnam", kind: "city", state: "Andhra Pradesh", lat: 17.6868, lng: 83.2185, population: 1_700_000 },
  { id: "sur", name: "Surat", kind: "city", state: "Gujarat", lat: 21.1702, lng: 72.8311, population: 4_500_000 },
  { id: "vad", name: "Vadodara", kind: "city", state: "Gujarat", lat: 22.3072, lng: 73.1812, population: 1_700_000 },
  { id: "noida", name: "Noida", kind: "city", state: "Uttar Pradesh", lat: 28.5355, lng: 77.391, population: 640_000 },
  { id: "gur", name: "Gurugram", kind: "city", state: "Haryana", lat: 28.4595, lng: 77.0266, population: 900_000 },
  { id: "tri", name: "Thiruvananthapuram", kind: "city", state: "Kerala", lat: 8.5241, lng: 76.9366, population: 960_000 },
  { id: "mys", name: "Mysuru", kind: "city", state: "Karnataka", lat: 12.2958, lng: 76.6394, population: 920_000 },
  { id: "vill1", name: "Pochampally", kind: "village", state: "Telangana", lat: 17.384, lng: 78.835, population: 18_000 },
  { id: "vill2", name: "Madhopur", kind: "village", state: "Rajasthan", lat: 27.35, lng: 76.72, population: 8_500 },
  { id: "vill3", name: "Chilkana", kind: "village", state: "Uttar Pradesh", lat: 29.95, lng: 77.55, population: 12_000 },
  { id: "vill4", name: "Kodinji", kind: "village", state: "Kerala", lat: 11.22, lng: 75.92, population: 22_000 },
  { id: "vill5", name: "Hiware Bazar", kind: "village", state: "Maharashtra", lat: 19.62, lng: 74.98, population: 1_250 },
  { id: "vill6", name: "Punsari", kind: "village", state: "Gujarat", lat: 23.18, lng: 72.78, population: 6_000 },
  { id: "vill7", name: "Dharnai", kind: "village", state: "Bihar", lat: 25.05, lng: 85.58, population: 3_200 },
  { id: "vill8", name: "Odanthurai", kind: "village", state: "Tamil Nadu", lat: 11.42, lng: 76.95, population: 8_800 },
  { id: "vill9", name: "Mawlynnong", kind: "village", state: "Meghalaya", lat: 25.19, lng: 91.89, population: 600 },
  { id: "vill10", name: "Khonoma", kind: "village", state: "Nagaland", lat: 25.65, lng: 94.28, population: 3_000 },
  { id: "vill11", name: "Malana", kind: "village", state: "Himachal Pradesh", lat: 32.06, lng: 77.26, population: 2_400 },
  { id: "vill12", name: "Nako", kind: "village", state: "Himachal Pradesh", lat: 31.88, lng: 78.62, population: 400 },
  { id: "vill13", name: "Gokarna", kind: "village", state: "Karnataka", lat: 14.55, lng: 74.32, population: 5_000 },
  { id: "vill14", name: "Hampi", kind: "village", state: "Karnataka", lat: 15.33, lng: 76.46, population: 2_800 },
  { id: "vill15", name: "Khimsar", kind: "village", state: "Rajasthan", lat: 26.52, lng: 73.02, population: 4_100 },
  { id: "vill16", name: "Chitkul", kind: "village", state: "Himachal Pradesh", lat: 31.35, lng: 78.44, population: 800 },
  { id: "vill17", name: "Mandawa", kind: "village", state: "Rajasthan", lat: 28.05, lng: 75.15, population: 9_000 },
  { id: "vill18", name: "Lachen", kind: "village", state: "Sikkim", lat: 27.72, lng: 88.55, population: 1_200 },
  { id: "vill19", name: "Ziro", kind: "village", state: "Arunachal Pradesh", lat: 27.55, lng: 93.82, population: 12_000 },
  { id: "vill20", name: "Majuli", kind: "village", state: "Assam", lat: 27.0, lng: 94.22, population: 160_000 },
  { id: "vill21", name: "Cherrapunji", kind: "village", state: "Meghalaya", lat: 25.28, lng: 91.73, population: 10_000 },
  { id: "vill22", name: "Mawphanlur", kind: "village", state: "Meghalaya", lat: 25.52, lng: 91.12, population: 450 },
];

export function settlementWithEstimate(s: CoverageSettlement) {
  return {
    ...s,
    transformersEstimated: estimateTransformers(s.population, s.kind),
  };
}

export const COVERAGE_WITH_ESTIMATES = COVERAGE_SETTLEMENTS.map(settlementWithEstimate);
