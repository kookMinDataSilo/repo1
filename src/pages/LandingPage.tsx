import './LandingPage.css';

interface Props {
  onNavigate: (page: 'recommend' | 'company' | 'analysis') => void;
}

const STATS = [
  { value: '15,352', label: '낙찰 데이터', sub: '2025년 12월 기준' },
  { value: '12,272', label: '등록 업체', sub: '낙찰 참여 업체' },
  { value: '9개', label: '분석 피처', sub: '코사인 유사도 기반' },
  { value: '실시간', label: '추천 속도', sub: '브라우저 내 처리' },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    icon: '📋',
    title: '공고 정보 입력',
    desc: '발주기관, 수요기관, 낙찰자선정기준, 예정가격 등 새 공고의 핵심 정보를 입력합니다.',
    color: '#3b82f6',
  },
  {
    step: '02',
    icon: '🧮',
    title: '유사 공고 탐색',
    desc: '과거 낙찰 데이터를 피처 벡터로 변환하고 코사인 유사도로 가장 유사한 공고를 찾아냅니다.',
    color: '#7c3aed',
  },
  {
    step: '03',
    icon: '🏆',
    title: '업체 추천 출력',
    desc: '유사 공고에서 낙찰된 업체를 유사도 가중치로 집계하여 참여 가능성 순으로 랭킹을 출력합니다.',
    color: '#059669',
  },
];

const FEATURES = [
  {
    id: 'recommend' as const,
    icon: '🔍',
    title: '업체 추천',
    badge: '핵심 기능',
    badgeColor: '#1d4ed8',
    desc: '새로운 공고에 입찰 참여할 가능성이 높은 업체를 AI가 자동으로 추천합니다.',
    items: [
      '코사인 유사도 기반 공고 매칭',
      '가격 범위 필터로 정밀 추천',
      '유사 공고 TOP 10 상세 조회',
      '업체 낙찰 통계 현황 확인',
    ],
    cta: '업체 추천 시작하기',
    gradient: 'linear-gradient(135deg, #1e3a8a, #1d4ed8)',
    disabled: true,
  },
  {
    id: 'company' as const,
    icon: '🏢',
    title: '업체 분석',
    badge: '심층 분석',
    badgeColor: '#7c3aed',
    desc: '특정 업체의 낙찰 패턴, 주력 분야, 경쟁사를 한눈에 파악합니다.',
    items: [
      '업체 프로필 및 낙찰 이력',
      '가격대·지역별 활동 분포',
      '코사인 유사도 기반 경쟁사 도출',
      '경쟁 강도 종합 점수 산출',
    ],
    cta: '업체 분석 시작하기',
    gradient: 'linear-gradient(135deg, #4c1d95, #7c3aed)',
    disabled: true,
  },
  {
    id: 'analysis' as const,
    icon: '📊',
    title: '입찰 패턴 분석',
    badge: '파이프라인',
    badgeColor: '#0369a1',
    desc: 'KDE 기반 경쟁사 투찰 패턴 분석으로 최적 입찰률과 예상 낙찰확률을 도출합니다.',
    items: [
      'Jaccard·공동참여율 기반 경쟁사 식별',
      '투찰률 분포 HHI 집중도 분석',
      '몬테카를로 시뮬레이션 최적 구간 도출',
      'Back-test 적중률 및 MAPE 검증',
    ],
    cta: '패턴 분석 보기',
    gradient: 'linear-gradient(135deg, #0c4a6e, #0369a1)',
    disabled: false,
  },
];

const TECH_ITEMS = [
  { icon: '📐', title: 'Label Encoding', desc: '범주형 변수(발주기관, 낙찰기준 등)를 수치형으로 변환' },
  { icon: '📏', title: 'Standard Scaler', desc: '피처 간 스케일 차이를 제거해 유사도 계산을 안정화' },
  { icon: '📡', title: 'Cosine Similarity', desc: '방향 벡터 기반 유사도로 규모 차이 영향 최소화' },
  { icon: '⚖️', title: '가중 집계', desc: '유사도 가중 합산 + 낙찰 빈도 복합 점수로 업체 랭킹 산출' },
];

export default function LandingPage({ onNavigate }: Props) {
  return (
    <div className="lp">
      {/* ── Hero ── */}
      <section className="lp-hero">
        <div className="lp-hero-bg">
          <div className="lp-hero-circle c1" />
          <div className="lp-hero-circle c2" />
          <div className="lp-hero-circle c3" />
        </div>
        <div className="lp-container lp-hero-inner">
          <div className="lp-hero-text">
            <div className="lp-hero-eyebrow">
              <span className="lp-dot" />
              나라장터 입찰 인텔리전스
            </div>
            <h1 className="lp-hero-title">
              새 공고에<br />
              <span className="lp-hero-accent">최적의 입찰 업체</span>를<br />
              AI가 추천합니다
            </h1>
            <p className="lp-hero-desc">
              과거 낙찰 데이터를 코사인 유사도로 분석하여 새로운 공고에 참여 가능성이 높은 업체를 실시간으로 추천합니다.
              업체 프로파일링과 경쟁사 분석까지 한 곳에서 확인하세요.
            </p>
            <div className="lp-hero-actions">
              <button className="lp-btn-primary" onClick={() => onNavigate('analysis')}>
                📊 패턴 분석 바로가기
              </button>
              <button className="lp-btn-secondary lp-btn-disabled" disabled title="준비중인 기능입니다">
                🔍 업체 추천 (준비중)
              </button>
            </div>
          </div>

          <div className="lp-hero-visual">
            <div className="lp-visual-card vc-main">
              <div className="lp-vc-header">
                <span className="lp-vc-dot red" /><span className="lp-vc-dot yellow" /><span className="lp-vc-dot green" />
                <span className="lp-vc-title">추천 업체 TOP 5</span>
              </div>
              {[
                { rank: 1, name: '대륙종합건설주식회사', sim: '0.9560', rate: '88%', medal: '🥇' },
                { rank: 2, name: '주식회사 두산리드건설', sim: '0.9231', rate: '89%', medal: '🥈' },
                { rank: 3, name: '(주)금항이엔지', sim: '0.9100', rate: '85%', medal: '🥉' },
                { rank: 4, name: '제이지건설 주식회사', sim: '0.8890', rate: '87%', medal: null },
                { rank: 5, name: '행운종합건설 주식회사', sim: '0.8720', rate: '89%', medal: null },
              ].map(r => (
                <div key={r.rank} className={`lp-vc-row ${r.rank <= 3 ? 'top' : ''}`}>
                  <span className="lp-vc-rank">{r.medal ?? r.rank}</span>
                  <span className="lp-vc-name">{r.name}</span>
                  <span className="lp-vc-sim">{r.sim}</span>
                  <span className="lp-vc-rate">{r.rate}</span>
                </div>
              ))}
            </div>
            <div className="lp-visual-card vc-sub">
              <div className="lp-vc-sub-label">유사 공고 매칭</div>
              <div className="lp-vc-sub-val">11건</div>
              <div className="lp-vc-sub-desc">유사도 0.956 ~ 0.856</div>
            </div>
            <div className="lp-visual-card vc-sub vc-sub2">
              <div className="lp-vc-sub-label">경쟁사 분석</div>
              <div className="lp-vc-sub-val">15개</div>
              <div className="lp-vc-sub-desc">종합 경쟁강도 산출</div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Stats ── */}
      <section className="lp-stats">
        <div className="lp-container lp-stats-grid">
          {STATS.map(s => (
            <div key={s.label} className="lp-stat-card">
              <div className="lp-stat-value">{s.value}</div>
              <div className="lp-stat-label">{s.label}</div>
              <div className="lp-stat-sub">{s.sub}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── How it Works ── */}
      <section className="lp-section lp-how">
        <div className="lp-container">
          <div className="lp-section-header">
            <div className="lp-section-eyebrow">How it Works</div>
            <h2 className="lp-section-title">3단계로 완성되는 업체 추천</h2>
            <p className="lp-section-desc">복잡한 입력 없이 공고 기본 정보만으로 즉시 분석이 시작됩니다</p>
          </div>

          <div className="lp-how-grid">
            {HOW_IT_WORKS.map((item, i) => (
              <div key={item.step} className="lp-how-card">
                {i < HOW_IT_WORKS.length - 1 && <div className="lp-how-arrow">→</div>}
                <div className="lp-how-step" style={{ color: item.color, borderColor: item.color + '33', background: item.color + '11' }}>
                  {item.step}
                </div>
                <div className="lp-how-icon">{item.icon}</div>
                <h3 className="lp-how-title">{item.title}</h3>
                <p className="lp-how-desc">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Feature Cards ── */}
      <section className="lp-section lp-features">
        <div className="lp-container">
          <div className="lp-section-header">
            <div className="lp-section-eyebrow">Core Features</div>
            <h2 className="lp-section-title">핵심 기능</h2>
            <p className="lp-section-desc">입찰 전략 수립에 필요한 분석을 제공합니다</p>
          </div>

          <div className="lp-feature-grid">
            {FEATURES.map(f => (
              <div key={f.id} className={`lp-feature-card ${f.disabled ? 'lp-feature-card-disabled' : ''}`}>
                {f.disabled && (
                  <div className="lp-feature-disabled-overlay">
                    <span className="lp-feature-disabled-badge">🔒 준비중</span>
                  </div>
                )}
                <div className="lp-feature-top" style={{ background: f.gradient }}>
                  <div className="lp-feature-icon">{f.icon}</div>
                  <span className="lp-feature-badge" style={{ background: 'rgba(255,255,255,0.2)' }}>
                    {f.badge}
                  </span>
                  <h3 className="lp-feature-title">{f.title}</h3>
                  <p className="lp-feature-desc">{f.desc}</p>
                </div>
                <div className="lp-feature-body">
                  <ul className="lp-feature-list">
                    {f.items.map(item => (
                      <li key={item}>
                        <span className="lp-feature-check">✓</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                  {f.disabled ? (
                    <button className="lp-feature-cta lp-feature-cta-disabled" disabled>
                      준비중
                    </button>
                  ) : (
                    <button
                      className="lp-feature-cta"
                      style={{ borderColor: f.badgeColor, color: f.badgeColor }}
                      onClick={() => onNavigate(f.id)}
                    >
                      {f.cta} →
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Tech Stack ── */}
      <section className="lp-section lp-tech">
        <div className="lp-container">
          <div className="lp-section-header">
            <div className="lp-section-eyebrow">Technology</div>
            <h2 className="lp-section-title">분석 알고리즘</h2>
            <p className="lp-section-desc">Python 노트북의 ML 파이프라인을 브라우저에서 그대로 실행합니다</p>
          </div>

          <div className="lp-tech-grid">
            {TECH_ITEMS.map(t => (
              <div key={t.title} className="lp-tech-card">
                <div className="lp-tech-icon">{t.icon}</div>
                <h4 className="lp-tech-title">{t.title}</h4>
                <p className="lp-tech-desc">{t.desc}</p>
              </div>
            ))}
          </div>

          {/* pipeline diagram */}
          <div className="lp-pipeline">
            {['공고 입력', '피처 인코딩', 'Standard Scaling', '코사인 유사도', '유사 공고 선택', '업체 집계 → 랭킹'].map((step, i, arr) => (
              <div key={step} className="lp-pipe-wrap">
                <div className="lp-pipe-step">{step}</div>
                {i < arr.length - 1 && <div className="lp-pipe-arrow">▶</div>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Banner ── */}
      <section className="lp-cta-banner">
        <div className="lp-container lp-cta-inner">
          <div>
            <h2 className="lp-cta-title">지금 바로 분석을 시작하세요</h2>
            <p className="lp-cta-desc">공고 정보 입력만으로 수천 개의 낙찰 데이터를 즉시 분석합니다</p>
          </div>
          <div className="lp-cta-actions">
            <button className="lp-cta-btn-primary" onClick={() => onNavigate('analysis')}>
              📊 패턴 분석 시작하기
            </button>
            <button className="lp-cta-btn-outline lp-btn-disabled" disabled title="준비중인 기능입니다">
              🔍 업체 추천 (준비중)
            </button>
            <button className="lp-cta-btn-outline lp-btn-disabled" disabled title="준비중인 기능입니다">
              🏢 업체 분석 (준비중)
            </button>
          </div>
        </div>
      </section>

      {/* ── Data Note ── */}
      <div className="lp-data-note">
        <div className="lp-container">
          <span className="lp-data-icon">📊</span>
          <span>
            <strong>데이터 출처</strong>: 나라장터 ScsbidInfoService/getOpengResultListInfoCnstwk API · 2025년 12월 낙찰결과 (건설공사) ·
            샘플 데이터 기반 데모 — 실서비스 전환 시 CSV 파일을 백엔드 API로 교체하세요
          </span>
        </div>
      </div>
    </div>
  );
}
