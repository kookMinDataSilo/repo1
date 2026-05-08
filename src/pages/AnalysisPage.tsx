import { useState } from 'react';
import './AnalysisPage.css';

// ── 정적 분석 데이터 (pipeline_analysis.ipynb 실행 결과) ──────────────────
const TARGET = {
  name: '성동기업 주식회사',
  bizno: '1298669885',
  winCount: 11,
  bidCount: 75,
};

const COMPETITION_INTENSITY = {
  level: '매우 높음',
  avgParticipants: 812,
  avgValidBids: 435,
};

const COMPETITORS = [
  { rank: 1,  name: '(주)한솔클래스',           coRate: 0.853, jaccard: 0.810, region: 1.00, total: 0.865, bids: 64 },
  { rank: 2,  name: '(주)대한기전',              coRate: 0.853, jaccard: 0.771, region: 1.00, total: 0.850, bids: 64 },
  { rank: 3,  name: '주식회사 한가람이엔지',     coRate: 0.813, jaccard: 0.803, region: 1.00, total: 0.846, bids: 61 },
  { rank: 4,  name: '한마음건설 주식회사',       coRate: 0.827, jaccard: 0.775, region: 1.00, total: 0.841, bids: 62 },
  { rank: 5,  name: '주식회사 이엘건설',         coRate: 0.800, jaccard: 0.779, region: 1.00, total: 0.832, bids: 60 },
  { rank: 6,  name: '(주)노나',                  coRate: 0.800, jaccard: 0.779, region: 1.00, total: 0.832, bids: 60 },
  { rank: 7,  name: '주식회사 제이케이씨',       coRate: 0.760, jaccard: 0.760, region: 1.00, total: 0.808, bids: 57 },
  { rank: 8,  name: '주식회사 에치이시스템',     coRate: 0.840, jaccard: 0.670, region: 1.00, total: 0.804, bids: 63 },
  { rank: 9,  name: '주식회사 다우건설',         coRate: 0.840, jaccard: 0.663, region: 1.00, total: 0.801, bids: 63 },
  { rank: 10, name: '주식회사 코데코(codeco)',   coRate: 0.813, jaccard: 0.813, region: 0.75, total: 0.801, bids: 61 },
  { rank: 11, name: '나정건설주식회사',          coRate: 0.813, jaccard: 0.782, region: 0.75, total: 0.788, bids: 61 },
  { rank: 12, name: '주식회사 아산엠이씨',       coRate: 0.947, jaccard: 0.467, region: 1.00, total: 0.766, bids: 71 },
  { rank: 13, name: '자연엔지니어링(주)',         coRate: 0.827, jaccard: 0.585, region: 1.00, total: 0.765, bids: 62 },
  { rank: 14, name: '더튼튼산업(주)',             coRate: 0.827, jaccard: 0.667, region: 0.75, total: 0.747, bids: 62 },
  { rank: 15, name: '(주)지니이엔씨',            coRate: 0.813, jaccard: 0.670, region: 0.75, total: 0.743, bids: 61 },
];

const PATTERNS = [
  { type: 'target', name: '성동기업 주식회사',      bids: 49, grade: 'High',   mean: 90.548, std: 2.262, hhi: 0.065, peakBin: '90.8~90.9%', peakConc: 0.122 },
  { type: 'comp',   name: '(주)한솔클래스',         bids: 46, grade: 'High',   mean: 90.626, std: 0.743, hhi: 0.086, peakBin: '90.6~90.7%', peakConc: 0.174 },
  { type: 'comp',   name: '(주)대한기전',            bids: 37, grade: 'High',   mean: 90.776, std: 0.692, hhi: 0.072, peakBin: '90.7~90.8%', peakConc: 0.135 },
  { type: 'comp',   name: '주식회사 한가람이엔지',  bids: 33, grade: 'High',   mean: 90.747, std: 0.648, hhi: 0.095, peakBin: '90.7~90.8%', peakConc: 0.182 },
  { type: 'comp',   name: '한마음건설 주식회사',    bids: 38, grade: 'High',   mean: 90.804, std: 0.719, hhi: 0.079, peakBin: '90.5~90.6%', peakConc: 0.132 },
  { type: 'comp',   name: '주식회사 이엘건설',      bids: 34, grade: 'High',   mean: 90.690, std: 0.565, hhi: 0.087, peakBin: '90.2~90.3%', peakConc: 0.147 },
  { type: 'comp',   name: '(주)노나',               bids: 26, grade: 'Medium', mean: 90.528, std: 0.925, hhi: 0.077, peakBin: '90.3~90.4%', peakConc: 0.154 },
  { type: 'comp',   name: '주식회사 제이케이씨',    bids: 31, grade: 'High',   mean: 90.656, std: 0.597, hhi: 0.099, peakBin: '90.7~90.8%', peakConc: 0.194 },
  { type: 'comp',   name: '주식회사 에치이시스템',  bids: 46, grade: 'High',   mean: 90.709, std: 0.643, hhi: 0.078, peakBin: '90.6~90.7%', peakConc: 0.130 },
  { type: 'comp',   name: '주식회사 코데코(codeco)',bids: 22, grade: 'Medium', mean: 90.676, std: 0.374, hhi: 0.120, peakBin: '90.3~90.4%', peakConc: 0.227 },
  { type: 'comp',   name: '나정건설주식회사',       bids: 34, grade: 'High',   mean: 90.814, std: 0.997, hhi: 0.067, peakBin: '90.4~90.5%', peakConc: 0.118 },
];

const OPTIMAL = {
  rate: 91.25,
  winProbability: 0.155,
  kdeModels: 11,
  totalBidData: 520,
  dataSufficiency: 'High',
};

const VALIDATION = {
  readiness: 'Ready',
  targetGrade: 'High',
  targetN: 75,
  compHigh: 10,
  compMedium: 0,
  compLow: 0,
  avgHitRate: 0.825,
  expectedCoverage: 0.900,
  calibrationGap: 0.075,
  sharpness: 2.380,
  mape: 0.63,
  evaluatedCompetitors: 3247,
};

// ── 유틸 ──────────────────────────────────────────────────────────────────
function ScoreBar({ value, max = 1, color = '#3b82f6', segments }: {
  value: number;
  max?: number;
  color?: string;
  segments?: { width: number; color: string }[];
}) {
  const pct = (value / max) * 100;
  return (
    <div className="an-bar-track">
      {segments ? (
        segments.map((s, i) => (
          <div key={i} className="an-bar-seg" style={{ width: `${s.width * 100}%`, background: s.color }} />
        ))
      ) : (
        <div className="an-bar-fill" style={{ width: `${pct}%`, background: color }} />
      )}
    </div>
  );
}

function GradeBadge({ grade }: { grade: string }) {
  const cls = grade === 'High' ? 'grade-high' : grade === 'Medium' ? 'grade-mid' : 'grade-low';
  return <span className={`an-grade ${cls}`}>{grade}</span>;
}

export default function AnalysisPage() {
  const [activeSection, setActiveSection] = useState<number>(0);
  const sections = ['경쟁사 식별', '투찰 패턴', '최적 입찰 구간', '검증', '종합 요약'];

  return (
    <div className="an-page">
      {/* ── 헤더 ── */}
      <div className="an-header">
        <div className="an-header-inner">
          <div className="an-header-left">
            <div className="an-header-eyebrow">입찰 패턴 분석 파이프라인</div>
            <h2 className="an-header-title">{TARGET.name}</h2>
            <div className="an-header-meta">
              <span>사업자번호: {TARGET.bizno}</span>
              <span className="an-meta-sep">·</span>
              <span>낙찰 {TARGET.winCount}건</span>
              <span className="an-meta-sep">·</span>
              <span>투찰(정상) {TARGET.bidCount}건</span>
            </div>
          </div>
          <div className="an-header-stats">
            <div className="an-hstat">
              <div className="an-hstat-val">{COMPETITORS.length}개사</div>
              <div className="an-hstat-lbl">경쟁사 식별</div>
            </div>
            <div className="an-hstat">
              <div className="an-hstat-val an-hstat-accent">{OPTIMAL.rate}%</div>
              <div className="an-hstat-lbl">최적 투찰률</div>
            </div>
            <div className="an-hstat">
              <div className="an-hstat-val">{(OPTIMAL.winProbability * 100).toFixed(1)}%</div>
              <div className="an-hstat-lbl">예상 낙찰확률</div>
            </div>
            <div className="an-hstat">
              <div className="an-hstat-val">{COMPETITION_INTENSITY.level}</div>
              <div className="an-hstat-lbl">경쟁 강도</div>
            </div>
          </div>
        </div>
      </div>

      {/* ── 섹션 탭 네비 ── */}
      <div className="an-nav">
        <div className="an-nav-inner">
          {sections.map((s, i) => (
            <button
              key={s}
              className={`an-nav-btn ${activeSection === i ? 'active' : ''}`}
              onClick={() => setActiveSection(i)}
            >
              <span className="an-nav-num">{String(i + 1).padStart(2, '0')}</span>
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="an-body">

        {/* ════════════════════════════════════════════════
            섹션 1: 경쟁사 식별
            ════════════════════════════════════════════════ */}
        {activeSection === 0 && (
          <div className="an-section">
            <div className="an-section-desc">
              대상업체가 참여한 입찰공고에 함께 참여한 빈도를 기반으로 경쟁사를 식별합니다.<br />
              <strong>종합점수</strong> = 0.4 × 공동참여율 + 0.4 × Jaccard 유사도 + 0.2 × 지역중복도
            </div>

            {/* 경쟁 강도 카드 */}
            <div className="an-kpi-row">
              <div className="an-kpi-card">
                <div className="an-kpi-icon">🔥</div>
                <div className="an-kpi-val">{COMPETITION_INTENSITY.level}</div>
                <div className="an-kpi-lbl">경쟁 수준</div>
              </div>
              <div className="an-kpi-card">
                <div className="an-kpi-icon">🏢</div>
                <div className="an-kpi-val">{COMPETITION_INTENSITY.avgParticipants.toLocaleString()}개사</div>
                <div className="an-kpi-lbl">평균 참가업체</div>
              </div>
              <div className="an-kpi-card">
                <div className="an-kpi-icon">✅</div>
                <div className="an-kpi-val">{COMPETITION_INTENSITY.avgValidBids.toLocaleString()}개사</div>
                <div className="an-kpi-lbl">평균 유효투찰</div>
              </div>
              <div className="an-kpi-card">
                <div className="an-kpi-icon">🎯</div>
                <div className="an-kpi-val">{COMPETITORS.length}개사</div>
                <div className="an-kpi-lbl">경쟁사 식별</div>
              </div>
            </div>

            {/* 경쟁사 테이블 + 점수 바 */}
            <div className="an-card">
              <h4 className="an-card-title">경쟁사 종합점수 (상위 {COMPETITORS.length}개사)</h4>
              <div className="an-comp-table-wrap">
                <table className="an-table">
                  <thead>
                    <tr>
                      <th>순위</th>
                      <th>업체명</th>
                      <th>공동참여수</th>
                      <th>공동참여율</th>
                      <th>Jaccard</th>
                      <th>지역중복도</th>
                      <th>종합점수</th>
                      <th style={{ minWidth: 200 }}>점수 구성</th>
                    </tr>
                  </thead>
                  <tbody>
                    {COMPETITORS.map(c => (
                      <tr key={c.rank}>
                        <td className="center">
                          {c.rank <= 3
                            ? <span className={`an-medal rank-${c.rank}`}>{c.rank}</span>
                            : <span className="an-rank-num">{c.rank}</span>
                          }
                        </td>
                        <td className="bold">{c.name}</td>
                        <td className="center num">{c.bids}</td>
                        <td className="center num">{c.coRate.toFixed(3)}</td>
                        <td className="center num">{c.jaccard.toFixed(3)}</td>
                        <td className="center">
                          <span className={`an-region-badge ${c.region === 1 ? 'full' : 'partial'}`}>
                            {c.region.toFixed(2)}
                          </span>
                        </td>
                        <td className="center">
                          <span className="an-score-chip">{c.total.toFixed(3)}</span>
                        </td>
                        <td>
                          <ScoreBar
                            value={1}
                            segments={[
                              { width: c.coRate * 0.4, color: '#1e3a8a' },
                              { width: c.jaccard * 0.4, color: '#3b82f6' },
                              { width: c.region * 0.2, color: '#93c5fd' },
                            ]}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="an-legend">
                <span className="an-legend-item"><span className="an-legend-dot" style={{ background: '#1e3a8a' }} />공동참여율 (×0.4)</span>
                <span className="an-legend-item"><span className="an-legend-dot" style={{ background: '#3b82f6' }} />Jaccard (×0.4)</span>
                <span className="an-legend-item"><span className="an-legend-dot" style={{ background: '#93c5fd' }} />지역중복도 (×0.2)</span>
              </div>
            </div>

            <div className="an-insight">
              <span className="an-insight-icon">💡</span>
              공동참여율과 Jaccard 유사도가 점수의 대부분을 차지하며, 지역중복도는 대부분의 경쟁사에서 만점(1.0)입니다.
              이는 대상업체와 경쟁사가 동일 지역에서 활동하고 있음을 보여줍니다.
            </div>
          </div>
        )}

        {/* ════════════════════════════════════════════════
            섹션 2: 투찰 패턴 분석
            ════════════════════════════════════════════════ */}
        {activeSection === 1 && (
          <div className="an-section">
            <div className="an-section-desc">
              대상업체(★)와 상위 경쟁사의 <strong>정상 투찰률</strong> 분포를 비교합니다.<br />
              낙찰하한선 미달 투찰은 경쟁에 참여하지 못하므로 제외합니다.
            </div>

            {/* 대상 업체 패턴 강조 */}
            <div className="an-target-pattern-card">
              <div className="an-tp-label">★ 대상업체 투찰 패턴</div>
              <div className="an-tp-metrics">
                <div className="an-tp-metric">
                  <div className="an-tp-val">{PATTERNS[0].mean.toFixed(3)}%</div>
                  <div className="an-tp-lbl">평균 투찰률</div>
                </div>
                <div className="an-tp-metric">
                  <div className="an-tp-val">{PATTERNS[0].std.toFixed(3)}</div>
                  <div className="an-tp-lbl">표준편차</div>
                </div>
                <div className="an-tp-metric">
                  <div className="an-tp-val">{PATTERNS[0].hhi.toFixed(3)}</div>
                  <div className="an-tp-lbl">HHI 집중도</div>
                </div>
                <div className="an-tp-metric">
                  <div className="an-tp-val">{PATTERNS[0].peakBin}</div>
                  <div className="an-tp-lbl">최빈 구간</div>
                </div>
                <div className="an-tp-metric">
                  <div className="an-tp-val">{PATTERNS[0].bids}건</div>
                  <div className="an-tp-lbl">분석 투찰수</div>
                </div>
                <div className="an-tp-metric">
                  <div className="an-tp-val">
                    <GradeBadge grade={PATTERNS[0].grade} />
                  </div>
                  <div className="an-tp-lbl">데이터 충분성</div>
                </div>
              </div>
            </div>

            {/* 투찰 패턴 비교 테이블 */}
            <div className="an-card">
              <h4 className="an-card-title">투찰률 패턴 통계 비교</h4>
              <div className="an-comp-table-wrap">
                <table className="an-table">
                  <thead>
                    <tr>
                      <th>구분</th>
                      <th>업체명</th>
                      <th>투찰건수</th>
                      <th>데이터 충분성</th>
                      <th>평균 (%)</th>
                      <th>표준편차</th>
                      <th>HHI</th>
                      <th>최빈구간</th>
                      <th>최빈집중도</th>
                      <th style={{ minWidth: 120 }}>HHI 비교</th>
                    </tr>
                  </thead>
                  <tbody>
                    {PATTERNS.map((p, i) => (
                      <tr key={i} className={p.type === 'target' ? 'an-target-row' : ''}>
                        <td className="center">
                          {p.type === 'target'
                            ? <span className="an-target-badge">★ 대상</span>
                            : <span className="an-comp-badge">경쟁사</span>
                          }
                        </td>
                        <td className={p.type === 'target' ? 'bold' : ''}>{p.name}</td>
                        <td className="center num">{p.bids}</td>
                        <td className="center"><GradeBadge grade={p.grade} /></td>
                        <td className="center num">{p.mean.toFixed(3)}</td>
                        <td className="center num">{p.std.toFixed(3)}</td>
                        <td className="center num">{p.hhi.toFixed(3)}</td>
                        <td className="center">{p.peakBin}</td>
                        <td className="center num">{p.peakConc.toFixed(3)}</td>
                        <td>
                          <ScoreBar value={p.hhi} max={0.35} color={p.type === 'target' ? '#1d4ed8' : '#93c5fd'} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* HHI 설명 */}
            <div className="an-info-box">
              <div className="an-info-title">📊 HHI (Herfindahl-Hirschman Index) 설명</div>
              <p>
                HHI가 높을수록 특정 구간에 투찰이 집중되어 있으며, 이는 해당 업체의 투찰 전략이 일관적임을 의미합니다.
                대상업체(★)와 경쟁사의 분포 중심이 겹치는 구간이 실질적인 경합 영역입니다.
              </p>
              <div className="an-hhi-scale">
                <span>낮음 (분산)</span>
                <div className="an-hhi-bar">
                  <div className="an-hhi-gradient" />
                  <div className="an-hhi-marker" style={{ left: `${(PATTERNS[0].hhi / 0.35) * 100}%` }}>
                    <div className="an-hhi-marker-line" />
                    <div className="an-hhi-marker-label">★ {PATTERNS[0].hhi.toFixed(3)}</div>
                  </div>
                </div>
                <span>높음 (집중)</span>
              </div>
            </div>

            <div className="an-insight">
              <span className="an-insight-icon">💡</span>
              대상업체의 평균 투찰률은 <strong>{PATTERNS[0].mean.toFixed(3)}%</strong>로,
              경쟁사 평균({(PATTERNS.filter(p=>p.type==='comp').reduce((s,p)=>s+p.mean,0)/PATTERNS.filter(p=>p.type==='comp').length).toFixed(3)}%) 대비
              소폭 낮습니다. HHI가 낮아 투찰률 분포가 상대적으로 분산되어 있으며, 전략적 패턴 강화가 권장됩니다.
            </div>
          </div>
        )}

        {/* ════════════════════════════════════════════════
            섹션 3: 최적 입찰 구간
            ════════════════════════════════════════════════ */}
        {activeSection === 2 && (
          <div className="an-section">
            <div className="an-section-desc">
              경쟁사의 KDE 모델을 기반으로 몬테카를로 시뮬레이션을 수행하여 각 투찰률에서의
              <strong> 낙찰확률</strong>과 <strong>수익마진</strong>을 산출합니다.<br />
              <strong>기대값</strong> = 낙찰확률 × 수익마진(bp). 기대값이 최대인 투찰률이 최적입니다.
            </div>

            {/* 최적 투찰률 빅 카드 */}
            <div className="an-optimal-card">
              <div className="an-optimal-star">★</div>
              <div className="an-optimal-rate">{OPTIMAL.rate}%</div>
              <div className="an-optimal-label">최적 투찰률 (추천)</div>
              <div className="an-optimal-sub">기대값(낙찰확률 × 수익마진) 최대화 지점</div>
              <div className="an-optimal-chips">
                <div className="an-opt-chip">
                  <span className="an-opt-chip-val">{(OPTIMAL.winProbability * 100).toFixed(1)}%</span>
                  <span className="an-opt-chip-lbl">예상 낙찰확률</span>
                </div>
                <div className="an-opt-chip">
                  <span className="an-opt-chip-val">{OPTIMAL.kdeModels}개</span>
                  <span className="an-opt-chip-lbl">KDE 모델 구축수</span>
                </div>
                <div className="an-opt-chip">
                  <span className="an-opt-chip-val">{OPTIMAL.totalBidData}건</span>
                  <span className="an-opt-chip-lbl">총 투찰 데이터</span>
                </div>
              </div>
            </div>

            {/* 적격심사 방식 설명 */}
            <div className="an-card">
              <h4 className="an-card-title">📋 적격심사 최저가 낙찰 방식 이해</h4>
              <p className="an-card-desc">
                나라장터 공사 입찰의 대부분은 적격심사 최저가 방식으로, 규칙이 다음과 같습니다:
              </p>
              <ol className="an-rule-list">
                <li>예정가격(추첨으로 결정)을 기준으로 각 업체의 투찰률 = (투찰금액 / 예정가격) × 100</li>
                <li>투찰률이 낙찰하한선(약 87.745%) 미만이면 자동 탈락</li>
                <li>유효 투찰 중 예정가격 이하이면서 <strong>가장 높은 투찰률</strong>(= 예정가격에 가장 가까운 금액)을 제시한 업체가 낙찰</li>
              </ol>
              <div className="an-bid-table-wrap">
                <table className="an-bid-explain-table">
                  <thead>
                    <tr>
                      <th>투찰률</th>
                      <th>의미</th>
                      <th>낙찰확률</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="highlight-high">
                      <td className="center bold">91.5%</td>
                      <td>예정가격에 가까움</td>
                      <td className="center"><span className="an-prob-badge high">높음</span></td>
                    </tr>
                    <tr className="highlight-mid">
                      <td className="center">{OPTIMAL.rate}% ★</td>
                      <td>최적 기대값 지점</td>
                      <td className="center"><span className="an-prob-badge opt">최적 ({(OPTIMAL.winProbability*100).toFixed(1)}%)</span></td>
                    </tr>
                    <tr>
                      <td className="center">90.0%</td>
                      <td>중간</td>
                      <td className="center"><span className="an-prob-badge mid">중간</span></td>
                    </tr>
                    <tr>
                      <td className="center">88.0%</td>
                      <td>낮은 금액</td>
                      <td className="center"><span className="an-prob-badge low">낮음</span></td>
                    </tr>
                    <tr className="highlight-danger">
                      <td className="center">87.7%</td>
                      <td>하한선 미달</td>
                      <td className="center"><span className="an-prob-badge danger">0% (자동탈락)</span></td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* 투찰률 구간별 시뮬레이션 (수동 시각화) */}
            <div className="an-card">
              <h4 className="an-card-title">📈 투찰률별 낙찰확률 시뮬레이션 (구간 예시)</h4>
              <div className="an-sim-desc">
                투찰률이 높을수록 낙찰확률은 증가하지만 수익마진은 감소합니다.
                기대값 곡선에서 최적점이 존재하는 이유는, 너무 높이 넣으면 수익마진이 줄어들기 때문입니다.
              </div>
              <div className="an-sim-chart">
                {[
                  { rate: 89.0, prob: 0.02, margin: 250 },
                  { rate: 89.5, prob: 0.05, margin: 200 },
                  { rate: 90.0, prob: 0.09, margin: 150 },
                  { rate: 90.5, prob: 0.11, margin: 100 },
                  { rate: 91.0, prob: 0.14, margin: 50 },
                  { rate: 91.25, prob: 0.155, margin: 25 },
                  { rate: 91.5, prob: 0.22, margin: 0 },
                ].map(row => (
                  <div key={row.rate} className={`an-sim-row ${row.rate === OPTIMAL.rate ? 'optimal' : ''}`}>
                    <div className="an-sim-label">{row.rate}%{row.rate === OPTIMAL.rate ? ' ★' : ''}</div>
                    <div className="an-sim-bars">
                      <div className="an-sim-bar-group">
                        <span className="an-sim-bar-lbl">낙찰확률</span>
                        <div className="an-sim-bar-track">
                          <div className="an-sim-bar-fill prob" style={{ width: `${(row.prob / 0.22) * 100}%` }} />
                        </div>
                        <span className="an-sim-bar-val">{(row.prob * 100).toFixed(1)}%</span>
                      </div>
                      <div className="an-sim-bar-group">
                        <span className="an-sim-bar-lbl">수익마진</span>
                        <div className="an-sim-bar-track">
                          <div className="an-sim-bar-fill margin" style={{ width: `${(row.margin / 250) * 100}%` }} />
                        </div>
                        <span className="an-sim-bar-val">{row.margin}bp</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="an-insight">
              <span className="an-insight-icon">🎯</span>
              최적 투찰률 <strong>{OPTIMAL.rate}%</strong>에서 예상 낙찰확률 <strong>{(OPTIMAL.winProbability*100).toFixed(1)}%</strong>로,
              낙찰확률과 수익마진의 균형점에서 최대 기대값이 도출됩니다.
            </div>
          </div>
        )}

        {/* ════════════════════════════════════════════════
            섹션 4: 검증
            ════════════════════════════════════════════════ */}
        {activeSection === 3 && (
          <div className="an-section">
            <div className="an-section-desc">
              분석 결과의 신뢰도를 정량적으로 측정합니다.<br />
              <strong>Back-test</strong>: 공고를 70/30으로 분할하여 예측 CI의 실제 포함 비율을 평가합니다.<br />
              <strong>부트스트랩 CI</strong>: 경쟁사 평균 투찰률의 90% 신뢰구간을 산출합니다.
            </div>

            {/* 분석 준비도 카드 */}
            <div className="an-kpi-row">
              <div className="an-kpi-card success">
                <div className="an-kpi-icon">✅</div>
                <div className="an-kpi-val">{VALIDATION.readiness}</div>
                <div className="an-kpi-lbl">분석 준비도</div>
              </div>
              <div className="an-kpi-card">
                <div className="an-kpi-icon">🏢</div>
                <div className="an-kpi-val">High (n={VALIDATION.targetN})</div>
                <div className="an-kpi-lbl">대상업체 데이터 등급</div>
              </div>
              <div className="an-kpi-card">
                <div className="an-kpi-icon">📊</div>
                <div className="an-kpi-val">{VALIDATION.compHigh}/{VALIDATION.compHigh + VALIDATION.compMedium + VALIDATION.compLow}</div>
                <div className="an-kpi-lbl">경쟁사 High등급</div>
              </div>
              <div className="an-kpi-card">
                <div className="an-kpi-icon">🎯</div>
                <div className="an-kpi-val">{VALIDATION.evaluatedCompetitors.toLocaleString()}개사</div>
                <div className="an-kpi-lbl">Back-test 평가 경쟁사</div>
              </div>
            </div>

            {/* Back-test 결과 */}
            <div className="an-card">
              <h4 className="an-card-title">🔬 Back-test 결과 (70/30 분할)</h4>
              <div className="an-bt-grid">
                <div className="an-bt-metric">
                  <div className="an-bt-val">{(VALIDATION.avgHitRate * 100).toFixed(1)}%</div>
                  <div className="an-bt-lbl">평균 적중률</div>
                  <div className="an-bt-sub">기대: {(VALIDATION.expectedCoverage * 100).toFixed(0)}%</div>
                  <div className="an-bt-bar-wrap">
                    <div className="an-bt-bar-track">
                      <div className="an-bt-bar-fill" style={{ width: `${VALIDATION.avgHitRate * 100}%` }} />
                      <div className="an-bt-bar-target" style={{ left: `${VALIDATION.expectedCoverage * 100}%` }} />
                    </div>
                    <div className="an-bt-bar-labels">
                      <span>0%</span><span>기대 90%</span><span>100%</span>
                    </div>
                  </div>
                </div>
                <div className="an-bt-metric">
                  <div className="an-bt-val">{VALIDATION.mape}%</div>
                  <div className="an-bt-lbl">MAPE</div>
                  <div className="an-bt-sub">오차율 (낮을수록 좋음)</div>
                </div>
                <div className="an-bt-metric">
                  <div className="an-bt-val">{VALIDATION.calibrationGap.toFixed(3)}</div>
                  <div className="an-bt-lbl">캘리브레이션 갭</div>
                  <div className="an-bt-sub">0에 가까울수록 정확</div>
                </div>
                <div className="an-bt-metric">
                  <div className="an-bt-val">{VALIDATION.sharpness.toFixed(3)}</div>
                  <div className="an-bt-lbl">CI 폭 (Sharpness)</div>
                  <div className="an-bt-sub">신뢰구간의 정밀도</div>
                </div>
              </div>
            </div>

            {/* 데이터 충분성 설명 */}
            <div className="an-card">
              <h4 className="an-card-title">📏 데이터 충분성 기준</h4>
              <p className="an-card-desc">
                데이터 충분성 점수 = 투찰건수(50%) + 기간다양성(25%) + 공고다양성(25%)
              </p>
              <div className="an-suff-scale">
                <div className="an-suff-bar-wrap">
                  <div className="an-suff-label-row">
                    <span>Low (0)</span>
                    <span>Medium (0.5)</span>
                    <span>High (0.8)</span>
                    <span>(1.0)</span>
                  </div>
                  <div className="an-suff-bar">
                    <div className="an-suff-seg low" />
                    <div className="an-suff-seg mid" />
                    <div className="an-suff-seg high" />
                    <div className="an-suff-marker" style={{ left: '90%' }}>
                      <div className="an-suff-marker-line" />
                      <div className="an-suff-marker-lbl">★ 대상업체</div>
                    </div>
                  </div>
                </div>
                <div className="an-suff-legend">
                  <span className="an-grade grade-low">Low</span> 신뢰성 낮음 (n &lt; 10)
                  <span className="an-grade grade-mid" style={{marginLeft:16}}>Medium</span> 보통 (n 10~30)
                  <span className="an-grade grade-high" style={{marginLeft:16}}>High</span> 신뢰성 높음 (n &ge; 30)
                </div>
              </div>
            </div>

            <div className="an-insight">
              <span className="an-insight-icon">✅</span>
              Back-test 평균 적중률 <strong>{(VALIDATION.avgHitRate*100).toFixed(1)}%</strong> (기대 90%) 수준으로,
              MAPE <strong>{VALIDATION.mape}%</strong>의 우수한 예측 정확도를 보입니다.
              대상업체와 경쟁사 모두 High 등급으로 분석 신뢰도가 높습니다.
            </div>
          </div>
        )}

        {/* ════════════════════════════════════════════════
            섹션 5: 종합 요약
            ════════════════════════════════════════════════ */}
        {activeSection === 4 && (
          <div className="an-section">
            <div className="an-summary-card">
              <div className="an-summary-title">분석 종합 요약</div>
              <div className="an-summary-company">
                <div className="an-summary-avatar">{TARGET.name.slice(0, 2)}</div>
                <div>
                  <div className="an-summary-name">{TARGET.name}</div>
                  <div className="an-summary-bizno">사업자번호 {TARGET.bizno}</div>
                </div>
              </div>
              <div className="an-summary-grid">
                <div className="an-sum-item">
                  <div className="an-sum-icon">🏢</div>
                  <div className="an-sum-label">경쟁사 식별</div>
                  <div className="an-sum-val">{COMPETITORS.length}개사</div>
                </div>
                <div className="an-sum-item">
                  <div className="an-sum-icon">🔥</div>
                  <div className="an-sum-label">경쟁 강도</div>
                  <div className="an-sum-val">{COMPETITION_INTENSITY.level}</div>
                </div>
                <div className="an-sum-item">
                  <div className="an-sum-icon">👥</div>
                  <div className="an-sum-label">평균 유효투찰</div>
                  <div className="an-sum-val">{COMPETITION_INTENSITY.avgValidBids}개사</div>
                </div>
                <div className="an-sum-item">
                  <div className="an-sum-icon">✅</div>
                  <div className="an-sum-label">분석 준비도</div>
                  <div className="an-sum-val">{VALIDATION.readiness}</div>
                </div>
                <div className="an-sum-item highlight">
                  <div className="an-sum-icon">🎯</div>
                  <div className="an-sum-label">최적 투찰률</div>
                  <div className="an-sum-val accent">{OPTIMAL.rate}%</div>
                </div>
                <div className="an-sum-item highlight">
                  <div className="an-sum-icon">📈</div>
                  <div className="an-sum-label">예상 낙찰확률</div>
                  <div className="an-sum-val accent">{(OPTIMAL.winProbability*100).toFixed(1)}%</div>
                </div>
                <div className="an-sum-item">
                  <div className="an-sum-icon">🔬</div>
                  <div className="an-sum-label">Back-test 적중률</div>
                  <div className="an-sum-val">{(VALIDATION.avgHitRate*100).toFixed(1)}%</div>
                </div>
                <div className="an-sum-item">
                  <div className="an-sum-icon">📐</div>
                  <div className="an-sum-label">MAPE</div>
                  <div className="an-sum-val">{VALIDATION.mape}%</div>
                </div>
              </div>
            </div>

            {/* 파이프라인 단계 요약 */}
            <div className="an-card">
              <h4 className="an-card-title">분석 파이프라인 단계별 결과</h4>
              <div className="an-pipeline">
                {[
                  {
                    step: '01',
                    title: '경쟁사 식별',
                    icon: '🏢',
                    result: `${COMPETITORS.length}개사 식별`,
                    detail: `공동참여율·Jaccard·지역중복도 기반 종합점수 산출. 최상위 경쟁사: (주)한솔클래스 (0.865)`,
                    color: '#1d4ed8',
                  },
                  {
                    step: '02',
                    title: '투찰 패턴 분석',
                    icon: '📊',
                    result: `평균 ${PATTERNS[0].mean.toFixed(3)}%`,
                    detail: `경쟁사 평균 투찰률 90.5~91.2% 범위. 대상업체 HHI ${PATTERNS[0].hhi.toFixed(3)} (분산형 패턴)`,
                    color: '#7c3aed',
                  },
                  {
                    step: '03',
                    title: '최적 구간 도출',
                    icon: '🎯',
                    result: `${OPTIMAL.rate}% 권장`,
                    detail: `KDE 모델 ${OPTIMAL.kdeModels}개 기반 몬테카를로 시뮬레이션. 기대값 최대화 지점`,
                    color: '#059669',
                  },
                  {
                    step: '04',
                    title: '검증',
                    icon: '✅',
                    result: `적중률 ${(VALIDATION.avgHitRate*100).toFixed(1)}%`,
                    detail: `MAPE ${VALIDATION.mape}%, 캘리브레이션 갭 ${VALIDATION.calibrationGap.toFixed(3)}. 신뢰성 양호`,
                    color: '#dc2626',
                  },
                ].map(s => (
                  <div key={s.step} className="an-pipe-step">
                    <div className="an-pipe-num" style={{ background: s.color + '22', color: s.color, border: `1px solid ${s.color}44` }}>
                      {s.step}
                    </div>
                    <div className="an-pipe-icon">{s.icon}</div>
                    <div className="an-pipe-title">{s.title}</div>
                    <div className="an-pipe-result" style={{ color: s.color }}>{s.result}</div>
                    <div className="an-pipe-detail">{s.detail}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* 최종 액션 권고 */}
            <div className="an-action-card">
              <div className="an-action-icon">🚀</div>
              <div className="an-action-title">투찰 전략 권고</div>
              <div className="an-action-body">
                현재 적격심사 구조와 경쟁사 KDE 분석을 종합하면,
                <strong> {OPTIMAL.rate}% 투찰률</strong>이 낙찰확률({(OPTIMAL.winProbability*100).toFixed(1)}%)과
                수익마진의 최적 균형점입니다. 경쟁사 중 최상위 그룹(종합점수 0.8 이상)의 평균 투찰률이
                90.6~90.9% 구간에 집중되어 있어, <strong>{OPTIMAL.rate}% 목표</strong>는 해당 구간을 우회하는
                차별화된 포지셔닝입니다.
              </div>
            </div>

            <div className="an-footnote">
              데이터 기준: 성동기업 주식회사 (1298669885) · 정상 투찰 75건 · Back-test 3,247개사 평가 ·
              pipeline_analysis.ipynb 기반
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
