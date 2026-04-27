import type { TenderRecord } from '../data/sampleData';
import { sampleData } from '../data/sampleData';

export interface CompanyProfile {
  name: string;
  totalBids: number;
  avgBidRate: number;
  avgPrice: number;
  minPrice: number;
  maxPrice: number;
  topInstt: string;      // 주요 발주기관
  topDminstt: string;    // 주요 수요기관
  topCriteria: string;   // 주요 낙찰자선정기준
  bidHistory: BidHistory[];
  priceDistribution: PriceBucket[];
  regionMap: RegionCount[];
  criteriaMap: CriteriaCount[];
}

export interface BidHistory {
  bidNtceNo: string;
  bidNtceNm: string;
  opengDt: string;
  ntceInsttNm: string;
  dminsttNm: string;
  낙찰자선정기준: string;
  예정가격: number;
  투찰금액: number;
  투찰율: number;
}

export interface PriceBucket {
  label: string;
  count: number;
  pct: number;
}

export interface RegionCount {
  name: string;
  count: number;
}

export interface CriteriaCount {
  name: string;
  count: number;
}

export interface Competitor {
  rank: number;
  name: string;
  similarity: number;       // 코사인 유사도
  priceOverlap: number;     // 가격대 겹침 점수 0~1
  sharedInstt: number;      // 공통 발주기관 수
  totalBids: number;
  avgPrice: number;
  avgBidRate: number;
  topCriteria: string;
  competitionScore: number; // 종합 경쟁 점수
}

// ── 발주기관 지역 추출 ─────────────────────────────────────
function extractRegion(insttNm: string): string {
  const prefixes = ['서울', '부산', '대구', '인천', '광주', '대전', '울산', '세종',
    '경기', '강원', '충북', '충남', '전북', '전남', '경북', '경남', '제주'];
  for (const p of prefixes) {
    if (insttNm.includes(p)) return p;
  }
  return insttNm.slice(0, 4);
}

// ── 회사별 낙찰 데이터 모음 ───────────────────────────────
function getCompanyRecords(name: string): TenderRecord[] {
  return sampleData.filter(r => r.낙찰업체명?.trim() === name);
}

// ── 가격 분포 버킷 ────────────────────────────────────────
function buildPriceDistribution(records: TenderRecord[]): PriceBucket[] {
  const buckets = [
    { label: '1억 미만', min: 0, max: 1e8 },
    { label: '1~5억', min: 1e8, max: 5e8 },
    { label: '5~10억', min: 5e8, max: 1e9 },
    { label: '10~50억', min: 1e9, max: 5e9 },
    { label: '50~100억', min: 5e9, max: 1e10 },
    { label: '100~500억', min: 1e10, max: 5e10 },
    { label: '500억 이상', min: 5e10, max: Infinity },
  ];
  const counts = buckets.map(b => ({
    label: b.label,
    count: records.filter(r => (r.예정가격 ?? 0) >= b.min && (r.예정가격 ?? 0) < b.max).length,
    pct: 0,
  }));
  const total = records.length || 1;
  counts.forEach(c => { c.pct = Math.round((c.count / total) * 100); });
  return counts.filter(c => c.count > 0);
}

// ── 빈도 맵 빌더 ──────────────────────────────────────────
function topN<T extends string>(arr: T[], n = 5): RegionCount[] {
  const map = new Map<string, number>();
  for (const v of arr) map.set(v, (map.get(v) ?? 0) + 1);
  return Array.from(map.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([name, count]) => ({ name, count }));
}

function mode(arr: string[]): string {
  if (!arr.length) return '-';
  const map = new Map<string, number>();
  for (const v of arr) map.set(v, (map.get(v) ?? 0) + 1);
  let best = arr[0], bestCnt = 0;
  map.forEach((cnt, val) => { if (cnt > bestCnt) { bestCnt = cnt; best = val; } });
  return best;
}

// ── 회사 프로필 생성 ──────────────────────────────────────
export function buildProfile(name: string): CompanyProfile | null {
  const records = getCompanyRecords(name);
  if (!records.length) return null;

  const prices = records.map(r => r.예정가격 ?? 0).filter(Boolean);
  const avgPrice = prices.length ? prices.reduce((a, b) => a + b, 0) / prices.length : 0;
  const rates = records.map(r => r.투찰율 ?? 0).filter(r => r > 0);
  const avgBidRate = rates.length ? rates.reduce((a, b) => a + b, 0) / rates.length : 0;

  return {
    name,
    totalBids: records.length,
    avgBidRate: Math.round(avgBidRate * 10) / 10,
    avgPrice,
    minPrice: prices.length ? Math.min(...prices) : 0,
    maxPrice: prices.length ? Math.max(...prices) : 0,
    topInstt: mode(records.map(r => r.ntceInsttNm)),
    topDminstt: mode(records.map(r => r.dminsttNm)),
    topCriteria: mode(records.map(r => r.낙찰자선정기준)),
    bidHistory: records.map(r => ({
      bidNtceNo: r.bidNtceNo,
      bidNtceNm: r.bidNtceNm,
      opengDt: r.opengDt,
      ntceInsttNm: r.ntceInsttNm,
      dminsttNm: r.dminsttNm,
      낙찰자선정기준: r.낙찰자선정기준,
      예정가격: r.예정가격,
      투찰금액: r.투찰금액,
      투찰율: r.투찰율,
    })).sort((a, b) => b.opengDt.localeCompare(a.opengDt)),
    priceDistribution: buildPriceDistribution(records),
    regionMap: topN(records.map(r => extractRegion(r.dminsttNm))),
    criteriaMap: topN(records.map(r => r.낙찰자선정기준), 3) as CriteriaCount[],
  };
}

// ── 코사인 유사도 ──────────────────────────────────────────
function cosineSim(a: number[], b: number[]): number {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i]; na += a[i] ** 2; nb += b[i] ** 2;
  }
  return na && nb ? dot / (Math.sqrt(na) * Math.sqrt(nb)) : 0;
}

// ── 가격대 겹침 ─────────────────────────────────────────────
function priceOverlap(minA: number, maxA: number, minB: number, maxB: number): number {
  if (!minA || !maxA || !minB || !maxB) return 0;
  const interMin = Math.max(minA, minB);
  const interMax = Math.min(maxA, maxB);
  if (interMin >= interMax) return 0;
  const inter = interMax - interMin;
  const union = Math.max(maxA, maxB) - Math.min(minA, minB);
  return union > 0 ? inter / union : 0;
}

// ── 업체 집계 벡터 구성 ────────────────────────────────────
interface CompanyVec {
  name: string;
  vec: number[];       // [avgLogPrice, avgLogBase, avgPrtcpt, criteriaCode, avgMonth]
  minPrice: number;
  maxPrice: number;
  insttSet: Set<string>;
  totalBids: number;
  avgPrice: number;
  avgBidRate: number;
  topCriteria: string;
}

function criteriaCode(c: string): number {
  if (c === '행자부') return 0;
  if (c === '조달청') return 1;
  return 2;
}

function buildCompanyVecs(): CompanyVec[] {
  const map = new Map<string, TenderRecord[]>();
  for (const r of sampleData) {
    const name = r.낙찰업체명?.trim();
    if (!name) continue;
    if (!map.has(name)) map.set(name, []);
    map.get(name)!.push(r);
  }

  const vecs: CompanyVec[] = [];
  map.forEach((records, name) => {
    const prices = records.map(r => r.예정가격 ?? 0).filter(Boolean);
    const avgLogPrice = prices.length ? Math.log1p(prices.reduce((a, b) => a + b, 0) / prices.length) : 0;
    const bases = records.map(r => r.기초금액 ?? 0).filter(Boolean);
    const avgLogBase = bases.length ? Math.log1p(bases.reduce((a, b) => a + b, 0) / bases.length) : 0;
    const prtcpts = records.map(r => r.prtcptCnum ?? 0).filter(Boolean);
    const avgPrtcpt = prtcpts.length ? Math.log1p(prtcpts.reduce((a, b) => a + b, 0) / prtcpts.length) : 0;
    const crit = criteriaCode(mode(records.map(r => r.낙찰자선정기준)));
    const months = records.map(r => {
      const d = new Date(r.opengDt); return isNaN(d.getTime()) ? 0 : d.getMonth() + 1;
    });
    const avgMonth = months.length ? months.reduce((a, b) => a + b, 0) / months.length : 0;

    const rates = records.map(r => r.투찰율 ?? 0).filter(r => r > 0);
    const avgBidRate = rates.length ? rates.reduce((a, b) => a + b, 0) / rates.length : 0;
    const avgPrice = prices.length ? prices.reduce((a, b) => a + b, 0) / prices.length : 0;

    vecs.push({
      name,
      vec: [avgLogPrice, avgLogBase, avgPrtcpt, crit, avgMonth],
      minPrice: prices.length ? Math.min(...prices) : 0,
      maxPrice: prices.length ? Math.max(...prices) : 0,
      insttSet: new Set(records.map(r => r.ntceInsttNm)),
      totalBids: records.length,
      avgPrice,
      avgBidRate: Math.round(avgBidRate * 10) / 10,
      topCriteria: mode(records.map(r => r.낙찰자선정기준)),
    });
  });
  return vecs;
}

const companyVecs = buildCompanyVecs();

// ── 경쟁사 분석 ────────────────────────────────────────────
export function findCompetitors(name: string, topN = 15): Competitor[] {
  const target = companyVecs.find(v => v.name === name);
  if (!target) return [];

  const results: Competitor[] = [];

  for (const cv of companyVecs) {
    if (cv.name === name) continue;

    const sim = cosineSim(target.vec, cv.vec);
    const po = priceOverlap(target.minPrice, target.maxPrice, cv.minPrice, cv.maxPrice);

    // 공통 발주기관 수
    let sharedInstt = 0;
    target.insttSet.forEach(ins => { if (cv.insttSet.has(ins)) sharedInstt++; });

    // 종합 경쟁 점수: 유사도 60% + 가격 겹침 30% + 공통기관 10%
    const maxShared = Math.max(target.insttSet.size, cv.insttSet.size) || 1;
    const competitionScore = sim * 0.6 + po * 0.3 + (sharedInstt / maxShared) * 0.1;

    results.push({
      rank: 0,
      name: cv.name,
      similarity: Math.round(sim * 10000) / 10000,
      priceOverlap: Math.round(po * 100),
      sharedInstt,
      totalBids: cv.totalBids,
      avgPrice: cv.avgPrice,
      avgBidRate: cv.avgBidRate,
      topCriteria: cv.topCriteria,
      competitionScore: Math.round(competitionScore * 10000) / 10000,
    });
  }

  results.sort((a, b) => b.competitionScore - a.competitionScore);
  return results.slice(0, topN).map((r, i) => ({ ...r, rank: i + 1 }));
}

// ── 전체 업체 목록 ─────────────────────────────────────────
export function getAllCompanyNames(): string[] {
  return Array.from(new Set(sampleData.map(r => r.낙찰업체명?.trim()).filter(Boolean) as string[])).sort();
}
