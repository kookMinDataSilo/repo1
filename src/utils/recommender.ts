import type { TenderRecord } from '../data/sampleData';
import { sampleData } from '../data/sampleData';

export interface TenderInput {
  ntceInsttNm: string;
  dminsttNm: string;
  낙찰자선정기준: string;
  progrsDivCdNm: string;
  예정가격: number;
  기초금액: number;
  prtcptCnum: number;
  openg_month: number;
  openg_dow: number;
}

export interface RecommendParams {
  top_n: number;
  top_k_tenders: number;
  price_ratio: number | null;
  sim_threshold: number;
}

export interface CompanyRec {
  rank: number;
  낙찰업체명: string;
  유사도합: number;
  낙찰횟수: number;
  평균유사도: number;
  평균투찰율: number;
  주요발주기관: string;
  주요수요기관: string;
}

export interface SimilarTender {
  rank: number;
  유사도: number;
  bidNtceNo: string;
  bidNtceNm: string;
  opengDt: string;
  ntceInsttNm: string;
  dminsttNm: string;
  예정가격: number;
  prtcptCnum: number;
  낙찰업체명: string;
  투찰율: number;
}

export interface CorpStats {
  rank: number;
  낙찰업체명: string;
  낙찰횟수: number;
  평균투찰율: number;
  평균예정가격: number;
}

// ── 유니크 값 인코딩 ──────────────────────────────────────
function buildLabelEncoder(values: (string | null | undefined)[]): Map<string, number> {
  const unique = Array.from(new Set(values.map(v => v ?? '__missing__'))).sort();
  const map = new Map<string, number>();
  unique.forEach((v, i) => map.set(v, i));
  return map;
}

// ── StandardScaler ────────────────────────────────────────
function computeScaler(matrix: number[][]): { mean: number[]; std: number[] } {
  const n = matrix.length;
  const d = matrix[0].length;
  const mean = Array(d).fill(0);
  for (const row of matrix) row.forEach((v, j) => { mean[j] += v / n; });
  const variance = Array(d).fill(0);
  for (const row of matrix) row.forEach((v, j) => { variance[j] += (v - mean[j]) ** 2 / n; });
  const std = variance.map(v => Math.sqrt(v) || 1);
  return { mean, std };
}

function scale(vec: number[], mean: number[], std: number[]): number[] {
  return vec.map((v, i) => (v - mean[i]) / std[i]);
}

// ── 코사인 유사도 ─────────────────────────────────────────
function cosineSim(a: number[], b: number[]): number {
  let dot = 0, normA = 0, normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

// ── mode (최빈값) ─────────────────────────────────────────
function mode(arr: string[]): string {
  const count = new Map<string, number>();
  for (const v of arr) count.set(v, (count.get(v) ?? 0) + 1);
  let best = arr[0], bestCnt = 0;
  count.forEach((cnt, val) => { if (cnt > bestCnt) { bestCnt = cnt; best = val; } });
  return best;
}

// ── 전처리 + 피처 행렬 구성 ──────────────────────────────
const CAT_COLS: (keyof TenderRecord)[] = ['ntceInsttNm', 'dminsttNm', '낙찰자선정기준', 'progrsDivCdNm'];

const encoders = new Map<string, Map<string, number>>();
CAT_COLS.forEach(col => {
  encoders.set(col, buildLabelEncoder(sampleData.map(r => String(r[col] ?? '__missing__'))));
});

function getOpengFeats(opengDt: string): { month: number; dow: number } {
  if (!opengDt) return { month: 0, dow: 0 };
  const d = new Date(opengDt);
  return { month: isNaN(d.getTime()) ? 0 : d.getMonth() + 1, dow: isNaN(d.getTime()) ? 0 : d.getDay() };
}

function buildRowVector(r: TenderRecord): number[] {
  const catVec = CAT_COLS.map(col => {
    const enc = encoders.get(col)!;
    const val = String(r[col] ?? '__missing__');
    return enc.get(val) ?? -1;
  });
  const { month, dow } = getOpengFeats(r.opengDt);
  const numVec = [
    Math.log1p(r.예정가격 ?? 0),
    Math.log1p(r.기초금액 ?? 0),
    Math.log1p(r.prtcptCnum ?? 0),
    month,
    dow,
  ];
  return [...catVec, ...numVec];
}

// Pre-build feature matrix
const rawMatrix = sampleData.map(buildRowVector);
const { mean, std } = computeScaler(rawMatrix);
const scaledMatrix = rawMatrix.map(row => scale(row, mean, std));

// ── 입력 벡터 구성 ────────────────────────────────────────
function buildInputVector(input: TenderInput): number[] {
  const catVec = CAT_COLS.map(col => {
    const enc = encoders.get(col)!;
    const val = String((input as unknown as Record<string, string>)[col] ?? '__missing__');
    return enc.get(val) ?? -1;
  });
  const numVec = [
    Math.log1p(input.예정가격 ?? 0),
    Math.log1p(input.기초금액 ?? 0),
    Math.log1p(input.prtcptCnum ?? 0),
    input.openg_month ?? 0,
    input.openg_dow ?? 0,
  ];
  return scale([...catVec, ...numVec], mean, std);
}

// ── 업체 통계 ─────────────────────────────────────────────
export function getCorpStats(): CorpStats[] {
  const map = new Map<string, { cnt: number; ratioSum: number; priceSum: number; priceCount: number }>();
  for (const r of sampleData) {
    const name = r.낙찰업체명?.trim();
    if (!name) continue;
    const prev = map.get(name) ?? { cnt: 0, ratioSum: 0, priceSum: 0, priceCount: 0 };
    prev.cnt++;
    prev.ratioSum += r.투찰율 ?? 0;
    if (r.예정가격) { prev.priceSum += r.예정가격; prev.priceCount++; }
    map.set(name, prev);
  }
  const result: CorpStats[] = [];
  map.forEach((v, k) => {
    result.push({
      rank: 0,
      낙찰업체명: k,
      낙찰횟수: v.cnt,
      평균투찰율: v.cnt > 0 ? Math.round(v.ratioSum / v.cnt) : 0,
      평균예정가격: v.priceCount > 0 ? v.priceSum / v.priceCount : 0,
    });
  });
  result.sort((a, b) => b.낙찰횟수 - a.낙찰횟수 || a.낙찰업체명.localeCompare(b.낙찰업체명));
  return result.map((r, i) => ({ ...r, rank: i + 1 }));
}

// ── 추천 함수 ─────────────────────────────────────────────
export interface RecommendResult {
  companies: CompanyRec[];
  similarTenders: SimilarTender[];
  poolSize: number;
  simRange: [number, number] | null;
  thresholdRelaxed: boolean;
  priceFilterRange: [number, number] | null;
}

export function recommend(input: TenderInput, params: RecommendParams): RecommendResult {
  const { top_n, top_k_tenders, price_ratio, sim_threshold } = params;

  // 1) 가격 필터
  let pool: TenderRecord[];
  let poolIdx: number[];
  let priceFilterRange: [number, number] | null = null;

  if (input.예정가격 && price_ratio !== null) {
    const lo = input.예정가격 * (1 - price_ratio);
    const hi = input.예정가격 * (1 + price_ratio);
    priceFilterRange = [lo, hi];
    const filtered = sampleData
      .map((r, i) => ({ r, i }))
      .filter(({ r }) => (r.예정가격 ?? 0) >= lo && (r.예정가격 ?? 0) <= hi);
    pool = filtered.map(x => x.r);
    poolIdx = filtered.map(x => x.i);
  } else {
    pool = sampleData;
    poolIdx = sampleData.map((_, i) => i);
  }

  if (pool.length === 0) {
    return { companies: [], similarTenders: [], poolSize: 0, simRange: null, thresholdRelaxed: false, priceFilterRange };
  }

  // 2) 입력 벡터
  const inputVec = buildInputVector(input);

  // 3) 유사도 계산
  const sims = poolIdx.map(i => cosineSim(inputVec, scaledMatrix[i]));

  // 4) top-k 인덱스 (pool 내)
  const ranked = sims
    .map((sim, idx) => ({ sim, localIdx: idx }))
    .sort((a, b) => b.sim - a.sim);

  let topLocal = ranked.filter(x => x.sim >= sim_threshold).slice(0, top_k_tenders);
  let thresholdRelaxed = false;

  if (topLocal.length < 10) {
    topLocal = ranked.slice(0, Math.min(top_k_tenders, ranked.length));
    thresholdRelaxed = true;
  }

  const simRange: [number, number] | null = topLocal.length > 0
    ? [topLocal[0].sim, topLocal[topLocal.length - 1].sim]
    : null;

  // 5) 유사 공고 구성
  const similarTenders: SimilarTender[] = topLocal.slice(0, 10).map((x, rank) => {
    const r = pool[x.localIdx];
    return {
      rank: rank + 1,
      유사도: Math.round(x.sim * 10000) / 10000,
      bidNtceNo: r.bidNtceNo,
      bidNtceNm: r.bidNtceNm,
      opengDt: r.opengDt,
      ntceInsttNm: r.ntceInsttNm,
      dminsttNm: r.dminsttNm,
      예정가격: r.예정가격,
      prtcptCnum: r.prtcptCnum,
      낙찰업체명: r.낙찰업체명,
      투찰율: r.투찰율,
    };
  });

  // 6) 업체 점수 집계
  const corpMap = new Map<string, {
    simSum: number; cnt: number; ratioSum: number; ratioCount: number;
    ntceInsttList: string[]; dminsttList: string[];
  }>();

  for (const { sim, localIdx } of topLocal) {
    const r = pool[localIdx];
    const name = r.낙찰업체명?.trim();
    if (!name) continue;
    const prev = corpMap.get(name) ?? { simSum: 0, cnt: 0, ratioSum: 0, ratioCount: 0, ntceInsttList: [], dminsttList: [] };
    prev.simSum += sim;
    prev.cnt++;
    if (r.투찰율 != null) { prev.ratioSum += r.투찰율; prev.ratioCount++; }
    prev.ntceInsttList.push(r.ntceInsttNm ?? '');
    prev.dminsttList.push(r.dminsttNm ?? '');
    corpMap.set(name, prev);
  }

  const companies: CompanyRec[] = [];
  corpMap.forEach((v, name) => {
    companies.push({
      rank: 0,
      낙찰업체명: name,
      유사도합: Math.round(v.simSum * 10000) / 10000,
      낙찰횟수: v.cnt,
      평균유사도: Math.round((v.simSum / v.cnt) * 10000) / 10000,
      평균투찰율: v.ratioCount > 0 ? Math.round(v.ratioSum / v.ratioCount) : 0,
      주요발주기관: mode(v.ntceInsttList),
      주요수요기관: mode(v.dminsttList),
    });
  });

  companies.sort((a, b) => b.유사도합 - a.유사도합 || b.낙찰횟수 - a.낙찰횟수);
  const topCompanies = companies.slice(0, top_n).map((c, i) => ({ ...c, rank: i + 1 }));

  return {
    companies: topCompanies,
    similarTenders,
    poolSize: pool.length,
    simRange,
    thresholdRelaxed,
    priceFilterRange,
  };
}
