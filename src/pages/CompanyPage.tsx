import { useState, useMemo } from 'react';
import { buildProfile, findCompetitors, getAllCompanyNames } from '../utils/companyAnalyzer';
import type { CompanyProfile, Competitor } from '../utils/companyAnalyzer';
import type { User } from '../utils/auth';
import { can } from '../utils/permissions';
import './CompanyPage.css';

function fmt억(v: number): string {
  if (!v) return '-';
  if (v >= 1e12) return `${(v / 1e12).toFixed(1)}조`;
  if (v >= 1e8) return `${(v / 1e8).toFixed(1)}억`;
  if (v >= 1e4) return `${Math.round(v / 1e4).toLocaleString()}만`;
  return v.toLocaleString() + '원';
}

function fmtWon(v: number): string {
  return v ? v.toLocaleString() + '원' : '-';
}

// 경쟁강도 색상
function threatColor(score: number): string {
  if (score >= 0.7) return 'threat-high';
  if (score >= 0.4) return 'threat-mid';
  return 'threat-low';
}

function threatLabel(score: number): string {
  if (score >= 0.7) return '높음';
  if (score >= 0.4) return '보통';
  return '낮음';
}

// 간단 수평 바 차트
function Bar({ value, max, color = '#3b82f6' }: { value: number; max: number; color?: string }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div className="bar-track">
      <div className="bar-fill" style={{ width: `${pct}%`, background: color }} />
    </div>
  );
}

// 가격대 표시 배지
function PriceBadge({ price }: { price: number }) {
  const label = fmt억(price);
  return <span className="price-badge">{label}</span>;
}

export default function CompanyPage({ user }: { user: User }) {
  const allNames = useMemo(() => getAllCompanyNames(), []);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<string>('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [activeTab, setActiveTab] = useState<'profile' | 'history' | 'competitor'>('profile');

  const filtered = useMemo(() =>
    query.trim()
      ? allNames.filter(n => n.includes(query.trim()))
      : allNames,
    [allNames, query]
  );

  const profile: CompanyProfile | null = useMemo(() =>
    selected ? buildProfile(selected) : null,
    [selected]
  );

  const competitors: Competitor[] = useMemo(() =>
    selected ? findCompetitors(selected, 15) : [],
    [selected]
  );

  function selectCompany(name: string) {
    setSelected(name);
    setQuery(name);
    setShowDropdown(false);
    setActiveTab('profile');
  }

  const maxRegion = profile ? Math.max(...profile.regionMap.map(r => r.count), 1) : 1;
  const maxCompScore = competitors.length ? competitors[0].competitionScore : 1;

  return (
    <div className="cp-page">
      {/* 검색 헤더 */}
      <div className="cp-search-area">
        <div className="cp-search-inner">
          <h2 className="cp-search-title">업체 분석</h2>
          <p className="cp-search-sub">업체명을 검색하여 입찰 이력, 경쟁사, 낙찰 패턴을 분석합니다</p>
          <div className="cp-search-wrap">
            <div className="cp-search-box">
              <span className="cp-search-icon">🔍</span>
              <input
                className="cp-search-input"
                type="text"
                placeholder="업체명 검색 (예: 건설, 주식회사...)"
                value={query}
                onChange={e => { setQuery(e.target.value); setShowDropdown(true); }}
                onFocus={() => setShowDropdown(true)}
                onBlur={() => setTimeout(() => setShowDropdown(false), 150)}
              />
              {query && (
                <button className="cp-search-clear" onClick={() => { setQuery(''); setSelected(''); setShowDropdown(false); }}>×</button>
              )}
            </div>
            {showDropdown && filtered.length > 0 && (
              <div className="cp-dropdown">
                <div className="cp-dropdown-count">{filtered.length}개 업체</div>
                {filtered.slice(0, 50).map(name => (
                  <div
                    key={name}
                    className={`cp-dropdown-item ${name === selected ? 'active' : ''}`}
                    onMouseDown={() => selectCompany(name)}
                  >
                    {name}
                  </div>
                ))}
                {filtered.length > 50 && (
                  <div className="cp-dropdown-more">+{filtered.length - 50}개 더 있음 (검색어를 좁혀보세요)</div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 결과 없음 */}
      {!selected && (
        <div className="cp-empty">
          <div className="cp-empty-icon">🏢</div>
          <p>업체를 검색하여 선택해 주세요</p>
          <div className="cp-suggest">
            <span className="cp-suggest-label">빠른 선택</span>
            {allNames.slice(0, 8).map(n => (
              <button key={n} className="cp-suggest-btn" onClick={() => selectCompany(n)}>{n}</button>
            ))}
          </div>
        </div>
      )}

      {/* 분석 결과 */}
      {selected && profile && (
        <div className="cp-content">
          {/* 업체 헤더 카드 */}
          <div className="cp-hero-card">
            <div className="cp-hero-left">
              <div className="cp-company-avatar">
                {profile.name.slice(0, 2)}
              </div>
              <div>
                <h3 className="cp-company-name">{profile.name}</h3>
                <div className="cp-company-tags">
                  <span className="cp-tag blue">{profile.topCriteria}</span>
                  <span className="cp-tag gray">{profile.topInstt}</span>
                </div>
              </div>
            </div>
            <div className="cp-hero-stats">
              <div className="cp-stat">
                <span className="cp-stat-val">{profile.totalBids}</span>
                <span className="cp-stat-label">낙찰 건수</span>
              </div>
              <div className="cp-stat">
                <span className="cp-stat-val">{profile.avgBidRate > 0 ? `${profile.avgBidRate}%` : '-'}</span>
                <span className="cp-stat-label">평균 투찰율</span>
              </div>
              <div className="cp-stat">
                <span className="cp-stat-val">{fmt억(profile.avgPrice)}</span>
                <span className="cp-stat-label">평균 예정가격</span>
              </div>
              <div className="cp-stat">
                <span className="cp-stat-val">{competitors.length}개</span>
                <span className="cp-stat-label">경쟁사</span>
              </div>
            </div>
          </div>

          {/* 탭 */}
          <div className="cp-tabs">
            <button className={`cp-tab ${activeTab === 'profile' ? 'active' : ''}`} onClick={() => setActiveTab('profile')}>
              📊 프로필 분석
            </button>
            <button className={`cp-tab ${activeTab === 'history' ? 'active' : ''}`} onClick={() => setActiveTab('history')}>
              📋 낙찰 이력 ({profile.bidHistory.length})
            </button>
            <button
              className={`cp-tab ${activeTab === 'competitor' ? 'active' : ''}`}
              onClick={() => setActiveTab('competitor')}
              title={!can(user, 'company.viewCompetitor') ? '분석가 이상 권한 필요' : undefined}
            >
              ⚔️ 경쟁사 분석 ({competitors.length}){!can(user, 'company.viewCompetitor') && ' 🔒'}
            </button>
          </div>

          {/* ── 프로필 탭 ── */}
          {activeTab === 'profile' && (
            <div className="cp-profile-grid">
              {/* 가격 범위 */}
              <div className="cp-card">
                <h4 className="cp-card-title">💰 낙찰 가격 범위</h4>
                <div className="cp-price-range">
                  <div className="cp-price-row">
                    <span className="cp-price-label">최소 예정가격</span>
                    <PriceBadge price={profile.minPrice} />
                  </div>
                  <div className="cp-price-divider">
                    <div className="cp-price-track">
                      <div
                        className="cp-price-bar"
                        style={{
                          left: '0%',
                          right: '0%',
                        }}
                      />
                    </div>
                  </div>
                  <div className="cp-price-row">
                    <span className="cp-price-label">최대 예정가격</span>
                    <PriceBadge price={profile.maxPrice} />
                  </div>
                  <div className="cp-price-row" style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid #f1f5f9' }}>
                    <span className="cp-price-label">평균 예정가격</span>
                    <span style={{ fontWeight: 700, color: '#1d4ed8' }}>{fmt억(profile.avgPrice)}</span>
                  </div>
                </div>
                {profile.priceDistribution.length > 0 && (
                  <div className="cp-price-dist">
                    <div className="cp-dist-title">가격대 분포</div>
                    {profile.priceDistribution.map(b => (
                      <div key={b.label} className="cp-dist-row">
                        <span className="cp-dist-label">{b.label}</span>
                        <div className="cp-dist-bar-wrap">
                          <Bar value={b.count} max={profile.totalBids} color="#3b82f6" />
                        </div>
                        <span className="cp-dist-count">{b.count}건 ({b.pct}%)</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 주요 활동 지역 */}
              <div className="cp-card">
                <h4 className="cp-card-title">📍 주요 활동 지역</h4>
                {profile.regionMap.length > 0 ? (
                  <div className="cp-region-list">
                    {profile.regionMap.map((r, i) => (
                      <div key={r.name} className="cp-region-row">
                        <span className="cp-region-rank">#{i + 1}</span>
                        <span className="cp-region-name">{r.name}</span>
                        <Bar value={r.count} max={maxRegion} color={i === 0 ? '#1d4ed8' : '#93c5fd'} />
                        <span className="cp-region-count">{r.count}건</span>
                      </div>
                    ))}
                  </div>
                ) : <p className="cp-empty-text">데이터 없음</p>}

                <div style={{ marginTop: 20 }}>
                  <h4 className="cp-card-title" style={{ marginBottom: 12 }}>🏛️ 주요 발주기관</h4>
                  <div className="cp-instt-box">
                    <div className="cp-instt-row">
                      <span className="cp-instt-label">발주기관</span>
                      <span className="cp-instt-val">{profile.topInstt}</span>
                    </div>
                    <div className="cp-instt-row">
                      <span className="cp-instt-label">수요기관</span>
                      <span className="cp-instt-val">{profile.topDminstt}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* 낙찰자선정기준 */}
              <div className="cp-card">
                <h4 className="cp-card-title">⚖️ 낙찰자선정기준</h4>
                {profile.criteriaMap.length > 0 ? (
                  <div className="cp-criteria-list">
                    {profile.criteriaMap.map((c, i) => (
                      <div key={c.name} className="cp-criteria-row">
                        <span className={`cp-criteria-badge ${c.name === '행자부' ? 'blue' : c.name === '조달청' ? 'green' : 'gray'}`}>
                          {c.name}
                        </span>
                        <Bar value={c.count} max={profile.totalBids} color={i === 0 ? '#059669' : '#6ee7b7'} />
                        <span className="cp-criteria-count">{c.count}건</span>
                      </div>
                    ))}
                  </div>
                ) : <p className="cp-empty-text">데이터 없음</p>}

                <div className="cp-insight-box" style={{ marginTop: 20 }}>
                  <div className="cp-insight-title">💡 업체 인사이트</div>
                  <ul className="cp-insight-list">
                    <li>주로 <strong>{profile.topCriteria}</strong> 기준 공고에 참가</li>
                    <li>평균 투찰율 <strong>{profile.avgBidRate > 0 ? `${profile.avgBidRate}%` : '정보 없음'}</strong></li>
                    <li>주요 활동 지역 <strong>{profile.regionMap[0]?.name ?? '-'}</strong></li>
                    <li>선호 가격대 <strong>{fmt억(profile.avgPrice)}</strong> 수준</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* ── 낙찰 이력 탭 ── */}
          {activeTab === 'history' && (
            <div className="cp-card">
              {profile.bidHistory.length === 0 ? (
                <p className="cp-empty-text">낙찰 이력이 없습니다.</p>
              ) : (
                <div className="cp-table-wrap">
                  <table className="cp-table">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>공고명</th>
                        <th>개찰일</th>
                        <th>발주기관</th>
                        <th>수요기관</th>
                        <th>낙찰기준</th>
                        <th>예정가격</th>
                        <th>투찰금액</th>
                        <th>투찰율</th>
                      </tr>
                    </thead>
                    <tbody>
                      {profile.bidHistory.map((h, i) => (
                        <tr key={h.bidNtceNo}>
                          <td className="center gray">{i + 1}</td>
                          <td className="bold">{h.bidNtceNm}</td>
                          <td className="nowrap">{h.opengDt.split(' ')[0]}</td>
                          <td>{h.ntceInsttNm}</td>
                          <td>{h.dminsttNm}</td>
                          <td className="center">
                            <span className={`cp-criteria-badge sm ${h.낙찰자선정기준 === '행자부' ? 'blue' : 'green'}`}>
                              {h.낙찰자선정기준}
                            </span>
                          </td>
                          <td className="right">{fmtWon(h.예정가격)}</td>
                          <td className="right">{fmtWon(h.투찰금액)}</td>
                          <td className="center">{h.투찰율 > 0 ? `${h.투찰율}%` : '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ── 경쟁사 분석 탭 ── */}
          {activeTab === 'competitor' && !can(user, 'company.viewCompetitor') && (
            <div className="cp-card cp-locked-tab">
              <div className="cp-locked-icon">🔒</div>
              <div className="cp-locked-title">접근 권한 없음</div>
              <div className="cp-locked-desc">
                경쟁사 분석 기능은 <strong>분석가</strong> 또는 <strong>관리자</strong> 권한이 필요합니다.<br />
                현재 권한(<strong>열람자</strong>)으로는 이 기능을 사용할 수 없습니다.
              </div>
            </div>
          )}

          {activeTab === 'competitor' && can(user, 'company.viewCompetitor') && (
            <div>
              <div className="cp-comp-intro">
                <span className="cp-comp-intro-icon">ℹ️</span>
                <span>코사인 유사도(60%) · 가격대 겹침(30%) · 공통 발주기관(10%) 기준으로 경쟁 강도를 산출했습니다.</span>
              </div>

              {competitors.length === 0 ? (
                <div className="cp-card"><p className="cp-empty-text">경쟁사 데이터가 없습니다.</p></div>
              ) : (
                <div className="cp-comp-grid">
                  {/* 상위 3위 하이라이트 카드 */}
                  <div className="cp-podium">
                    {competitors.slice(0, 3).map((c, i) => (
                      <div key={c.name} className={`cp-podium-card rank-${i + 1}`}>
                        <div className="cp-podium-rank">#{i + 1}</div>
                        <div className="cp-podium-name">{c.name}</div>
                        <div className={`cp-podium-threat ${threatColor(c.competitionScore)}`}>
                          경쟁강도 {threatLabel(c.competitionScore)}
                        </div>
                        <div className="cp-podium-metrics">
                          <div>
                            <span className="pm-label">종합점수</span>
                            <span className="pm-val bold">{(c.competitionScore * 100).toFixed(1)}점</span>
                          </div>
                          <div>
                            <span className="pm-label">유사도</span>
                            <span className="pm-val">{c.similarity.toFixed(4)}</span>
                          </div>
                          <div>
                            <span className="pm-label">가격 겹침</span>
                            <span className="pm-val">{c.priceOverlap}%</span>
                          </div>
                          <div>
                            <span className="pm-label">평균 가격</span>
                            <span className="pm-val">{fmt억(c.avgPrice)}</span>
                          </div>
                          <div>
                            <span className="pm-label">낙찰건수</span>
                            <span className="pm-val">{c.totalBids}건</span>
                          </div>
                          <div>
                            <span className="pm-label">낙찰기준</span>
                            <span className="pm-val">{c.topCriteria}</span>
                          </div>
                        </div>
                        <button className="cp-podium-btn" onClick={() => selectCompany(c.name)}>
                          이 업체 분석 →
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* 전체 경쟁사 테이블 */}
                  <div className="cp-card">
                    <h4 className="cp-card-title">전체 경쟁사 목록</h4>
                    <div className="cp-table-wrap">
                      <table className="cp-table">
                        <thead>
                          <tr>
                            <th>순위</th>
                            <th>업체명</th>
                            <th>경쟁강도</th>
                            <th>종합점수</th>
                            <th>코사인 유사도</th>
                            <th>가격대 겹침</th>
                            <th>공통 발주기관</th>
                            <th>낙찰건수</th>
                            <th>평균 가격</th>
                            <th>평균 투찰율</th>
                            <th>낙찰기준</th>
                            <th>분석</th>
                          </tr>
                        </thead>
                        <tbody>
                          {competitors.map(c => (
                            <tr key={c.name}>
                              <td className="center">
                                {c.rank <= 3
                                  ? <span className={`cp-medal rank-${c.rank}`}>{c.rank}</span>
                                  : c.rank}
                              </td>
                              <td className="bold">{c.name}</td>
                              <td className="center">
                                <span className={`cp-threat-badge ${threatColor(c.competitionScore)}`}>
                                  {threatLabel(c.competitionScore)}
                                </span>
                              </td>
                              <td className="center">
                                <div className="cp-score-wrap">
                                  <div className="cp-score-bar-track">
                                    <div
                                      className="cp-score-bar-fill"
                                      style={{ width: `${(c.competitionScore / maxCompScore) * 100}%` }}
                                    />
                                  </div>
                                  <span className="cp-score-num">{(c.competitionScore * 100).toFixed(1)}</span>
                                </div>
                              </td>
                              <td className="center num">{c.similarity.toFixed(4)}</td>
                              <td className="center num">{c.priceOverlap}%</td>
                              <td className="center num">{c.sharedInstt}</td>
                              <td className="center num">{c.totalBids}</td>
                              <td className="right num">{fmt억(c.avgPrice)}</td>
                              <td className="center num">{c.avgBidRate > 0 ? `${c.avgBidRate}%` : '-'}</td>
                              <td className="center">
                                <span className={`cp-criteria-badge sm ${c.topCriteria === '행자부' ? 'blue' : 'green'}`}>
                                  {c.topCriteria}
                                </span>
                              </td>
                              <td className="center">
                                <button className="cp-link-btn" onClick={() => selectCompany(c.name)}>
                                  분석 →
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
