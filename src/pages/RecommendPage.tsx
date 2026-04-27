import { useState, useMemo } from 'react';
import { recommend, getCorpStats } from '../utils/recommender';
import type { TenderInput, RecommendParams, RecommendResult } from '../utils/recommender';
import { ntceInsttNmList, 낙찰자선정기준List } from '../data/sampleData';
import { can } from '../utils/permissions';
import type { User } from '../utils/auth';
import './RecommendPage.css';

interface Props { user: User; }

const DEFAULT_INPUT: TenderInput = {
  ntceInsttNm: '조달청',
  dminsttNm: '해양수산부 군산지방해양수산청',
  낙찰자선정기준: '조달청',
  progrsDivCdNm: '개찰완료',
  예정가격: 12_000_000_000,
  기초금액: 11_800_000_000,
  prtcptCnum: 5,
  openg_month: 12,
  openg_dow: 1,
};

const DEFAULT_PARAMS: RecommendParams = {
  top_n: 20,
  top_k_tenders: 100,
  price_ratio: 0.5,
  sim_threshold: 0.7,
};

function formatPrice(v: number): string {
  if (v >= 1_000_000_000) return `${(v / 1_000_000_000).toFixed(1)}억`;
  if (v >= 10_000_000) return `${(v / 100_000_000).toFixed(1)}억`;
  if (v >= 10_000) return `${Math.round(v / 10000)}만`;
  return v.toLocaleString() + '원';
}

function formatPriceWon(v: number): string {
  return v.toLocaleString() + '원';
}

type TabKey = 'recommend' | 'similar' | 'stats';

export default function RecommendPage({ user }: Props) {
  const canEditParams = can(user, 'recommend.editParams');

  const [input, setInput] = useState<TenderInput>(DEFAULT_INPUT);
  const [params] = useState<RecommendParams>(DEFAULT_PARAMS);
  const [editParams, setEditParams] = useState<RecommendParams>(DEFAULT_PARAMS);
  const [result, setResult] = useState<RecommendResult | null>(null);
  const [activeTab, setActiveTab] = useState<TabKey>('recommend');
  const [loading, setLoading] = useState(false);
  const [priceRatioEnabled, setPriceRatioEnabled] = useState(true);

  const corpStats = useMemo(() => getCorpStats(), []);

  const activeParams = canEditParams ? editParams : params;

  function handleInputChange(field: keyof TenderInput, value: string | number) {
    setInput(prev => ({ ...prev, [field]: value }));
  }

  function handleParamChange(field: keyof RecommendParams, value: string | number | null) {
    setEditParams(prev => ({ ...prev, [field]: value }));
  }

  function handleRun() {
    setLoading(true);
    setTimeout(() => {
      const effectiveParams: RecommendParams = {
        ...activeParams,
        price_ratio: priceRatioEnabled ? activeParams.price_ratio : null,
      };
      const res = recommend(input, effectiveParams);
      setResult(res);
      setLoading(false);
      setActiveTab('recommend');
    }, 200);
  }

  return (
    <div className="rp-wrap">
      {/* 열람자 권한 배너 */}
      {!canEditParams && (
        <div className="rp-role-banner">
          <span>🔒</span>
          <span>
            <strong>열람자</strong> 권한으로 접속 중입니다.
            파라미터는 기본값으로 고정되며 결과 조회만 가능합니다.
          </span>
        </div>
      )}

      <div className="rp-layout">
        {/* 왼쪽 패널 */}
        <aside className="rp-sidebar">
          <section className="rp-card">
            <h2 className="rp-card-title">
              <span>📋</span> 공고 정보 입력
            </h2>

            <div className="rp-form-group">
              <label>발주기관 (ntceInsttNm)</label>
              <select value={input.ntceInsttNm} onChange={e => handleInputChange('ntceInsttNm', e.target.value)}>
                {ntceInsttNmList.map(v => <option key={v} value={v}>{v}</option>)}
              </select>
            </div>

            <div className="rp-form-group">
              <label>수요기관 (dminsttNm)</label>
              <input
                type="text"
                value={input.dminsttNm}
                onChange={e => handleInputChange('dminsttNm', e.target.value)}
                placeholder="수요기관 직접 입력"
              />
            </div>

            <div className="rp-form-group">
              <label>낙찰자선정기준</label>
              <select value={input.낙찰자선정기준} onChange={e => handleInputChange('낙찰자선정기준', e.target.value)}>
                {낙찰자선정기준List.map(v => <option key={v} value={v}>{v}</option>)}
              </select>
            </div>

            <div className="rp-form-group">
              <label>진행구분</label>
              <select value={input.progrsDivCdNm} onChange={() => {}}>
                <option value="개찰완료">개찰완료</option>
              </select>
            </div>

            <div className="rp-form-row">
              <div className="rp-form-group">
                <label>예정가격 (원)</label>
                <input type="number" value={input.예정가격} onChange={e => handleInputChange('예정가격', Number(e.target.value))} />
                <span className="rp-hint">{formatPrice(input.예정가격)}</span>
              </div>
              <div className="rp-form-group">
                <label>기초금액 (원)</label>
                <input type="number" value={input.기초금액} onChange={e => handleInputChange('기초금액', Number(e.target.value))} />
                <span className="rp-hint">{formatPrice(input.기초금액)}</span>
              </div>
            </div>

            <div className="rp-form-row">
              <div className="rp-form-group">
                <label>참가업체수</label>
                <input type="number" value={input.prtcptCnum} onChange={e => handleInputChange('prtcptCnum', Number(e.target.value))} />
              </div>
              <div className="rp-form-group">
                <label>개찰 월</label>
                <select value={input.openg_month} onChange={e => handleInputChange('openg_month', Number(e.target.value))}>
                  {Array.from({ length: 12 }, (_, i) => i + 1).map(m => <option key={m} value={m}>{m}월</option>)}
                </select>
              </div>
              <div className="rp-form-group">
                <label>개찰 요일</label>
                <select value={input.openg_dow} onChange={e => handleInputChange('openg_dow', Number(e.target.value))}>
                  {['월', '화', '수', '목', '금', '토', '일'].map((d, i) => <option key={i} value={i}>{d}</option>)}
                </select>
              </div>
            </div>
          </section>

          {/* 파라미터 패널 */}
          <section className={`rp-card ${!canEditParams ? 'rp-card-locked' : ''}`}>
            <h2 className="rp-card-title">
              <span>⚙️</span> 추천 파라미터
              {!canEditParams && <span className="rp-lock-badge">🔒 열람자 잠금</span>}
            </h2>

            {!canEditParams ? (
              /* 열람자: 고정값 표시 */
              <div className="rp-locked-params">
                {[
                  { label: '추천 업체 수', value: `${params.top_n}개` },
                  { label: '참조 공고 수', value: `${params.top_k_tenders}건` },
                  { label: '가격 필터 범위', value: `±${((params.price_ratio ?? 0.5) * 100).toFixed(0)}%` },
                  { label: '유사도 임계값', value: params.sim_threshold.toFixed(2) },
                ].map(p => (
                  <div key={p.label} className="rp-locked-row">
                    <span className="rp-locked-label">{p.label}</span>
                    <span className="rp-locked-val">{p.value}</span>
                  </div>
                ))}
                <p className="rp-locked-note">
                  파라미터 조정은 분석가 이상 권한이 필요합니다.
                </p>
              </div>
            ) : (
              /* 관리자·분석가: 조정 가능 */
              <>
                <div className="rp-form-row">
                  <div className="rp-form-group">
                    <label>추천 업체 수 (top_n)</label>
                    <input type="number" min={1} max={50} value={editParams.top_n} onChange={e => handleParamChange('top_n', Number(e.target.value))} />
                  </div>
                  <div className="rp-form-group">
                    <label>참조 공고 수 (top_k)</label>
                    <input type="number" min={1} max={500} value={editParams.top_k_tenders} onChange={e => handleParamChange('top_k_tenders', Number(e.target.value))} />
                  </div>
                </div>

                <div className="rp-form-group">
                  <div className="rp-label-row">
                    <label>가격 필터 범위 (±%)</label>
                    <label className="rp-toggle-label">
                      <input type="checkbox" checked={priceRatioEnabled} onChange={e => setPriceRatioEnabled(e.target.checked)} />
                      사용
                    </label>
                  </div>
                  <input
                    type="range" min={0.1} max={1} step={0.05}
                    value={editParams.price_ratio ?? 0.5}
                    disabled={!priceRatioEnabled}
                    onChange={e => handleParamChange('price_ratio', Number(e.target.value))}
                  />
                  <span className="rp-hint">
                    {priceRatioEnabled ? `±${((editParams.price_ratio ?? 0.5) * 100).toFixed(0)}%` : '필터 없음'}
                  </span>
                </div>

                <div className="rp-form-group">
                  <label>유사도 임계값 (sim_threshold)</label>
                  <input
                    type="range" min={0} max={1} step={0.05}
                    value={editParams.sim_threshold}
                    onChange={e => handleParamChange('sim_threshold', Number(e.target.value))}
                  />
                  <span className="rp-hint">{editParams.sim_threshold.toFixed(2)}</span>
                </div>
              </>
            )}

            <button className="rp-btn-run" onClick={handleRun} disabled={loading}>
              {loading ? '분석 중...' : '🔍 업체 추천 실행'}
            </button>
          </section>
        </aside>

        {/* 오른쪽 결과 */}
        <div className="rp-content">
          {result && (
            <div className="rp-meta rp-card">
              <div className="rp-meta-item">
                <span className="rp-meta-label">가격 필터</span>
                <span className="rp-meta-value">
                  {result.priceFilterRange
                    ? `${formatPrice(result.priceFilterRange[0])} ~ ${formatPrice(result.priceFilterRange[1])}`
                    : '없음'}
                </span>
              </div>
              <div className="rp-meta-item">
                <span className="rp-meta-label">필터된 공고</span>
                <span className="rp-meta-value">{result.poolSize.toLocaleString()}건</span>
              </div>
              <div className="rp-meta-item">
                <span className="rp-meta-label">유사 공고 수</span>
                <span className="rp-meta-value">{result.similarTenders.length}건</span>
              </div>
              <div className="rp-meta-item">
                <span className="rp-meta-label">유사도 범위</span>
                <span className="rp-meta-value">
                  {result.simRange ? `${result.simRange[0].toFixed(4)} ~ ${result.simRange[1].toFixed(4)}` : '-'}
                </span>
              </div>
              {result.thresholdRelaxed && (
                <div className="rp-meta-warn">⚠ 유사도 임계값 이상 공고 부족 → 임계값 해제 후 상위 공고 사용</div>
              )}
            </div>
          )}

          <div className="rp-tabs">
            <button className={`rp-tab ${activeTab === 'recommend' ? 'active' : ''}`} onClick={() => setActiveTab('recommend')}>
              🏆 추천 업체 {result ? `(${result.companies.length})` : ''}
            </button>
            <button className={`rp-tab ${activeTab === 'similar' ? 'active' : ''}`} onClick={() => setActiveTab('similar')}>
              📄 유사 공고 {result ? `(${result.similarTenders.length})` : ''}
            </button>
            <button className={`rp-tab ${activeTab === 'stats' ? 'active' : ''}`} onClick={() => setActiveTab('stats')}>
              📊 업체 통계 ({corpStats.length})
            </button>
          </div>

          <div className="rp-card rp-tab-body">
            {activeTab === 'recommend' && (
              <>
                {!result && (
                  <div className="rp-empty">
                    <div className="rp-empty-icon">🔍</div>
                    <p>왼쪽에서 공고 정보를 입력하고<br /><strong>업체 추천 실행</strong> 버튼을 클릭하세요</p>
                  </div>
                )}
                {result && result.companies.length === 0 && (
                  <div className="rp-empty">
                    <div className="rp-empty-icon">⚠️</div>
                    <p>조건에 맞는 추천 업체가 없습니다.<br />가격 범위를 넓히거나 임계값을 낮춰보세요.</p>
                  </div>
                )}
                {result && result.companies.length > 0 && (
                  <div className="rp-table-wrap">
                    <table className="rp-table">
                      <thead>
                        <tr>
                          <th>순위</th><th>업체명</th><th>유사도합</th>
                          <th>낙찰횟수</th><th>평균유사도</th><th>평균투찰율</th>
                          <th>주요발주기관</th><th>주요수요기관</th>
                        </tr>
                      </thead>
                      <tbody>
                        {result.companies.map(c => (
                          <tr key={c.낙찰업체명}>
                            <td className="center">
                              {c.rank <= 3 ? <span className={`rp-medal rp-medal-${c.rank}`}>{c.rank}</span> : c.rank}
                            </td>
                            <td className="bold">{c.낙찰업체명}</td>
                            <td className="center num">{c.유사도합.toFixed(4)}</td>
                            <td className="center num">{c.낙찰횟수}</td>
                            <td className="center num">{c.평균유사도.toFixed(4)}</td>
                            <td className="center num">{c.평균투찰율}%</td>
                            <td>{c.주요발주기관}</td>
                            <td>{c.주요수요기관}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}

            {activeTab === 'similar' && (
              <>
                {!result && (
                  <div className="rp-empty">
                    <div className="rp-empty-icon">📄</div>
                    <p>추천 실행 후 유사 공고가 표시됩니다</p>
                  </div>
                )}
                {result && result.similarTenders.length > 0 && (
                  <div className="rp-table-wrap">
                    <table className="rp-table">
                      <thead>
                        <tr>
                          <th>순위</th><th>유사도</th><th>공고번호</th><th>공고명</th>
                          <th>개찰일</th><th>발주기관</th><th>수요기관</th>
                          <th>예정가격</th><th>참가수</th><th>낙찰업체</th><th>투찰율</th>
                        </tr>
                      </thead>
                      <tbody>
                        {result.similarTenders.map(t => (
                          <tr key={t.bidNtceNo}>
                            <td className="center">{t.rank}</td>
                            <td className="center">
                              <span className={`rp-sim-badge ${t.유사도 >= 0.9 ? 'high' : t.유사도 >= 0.7 ? 'mid' : 'low'}`}>
                                {t.유사도.toFixed(4)}
                              </span>
                            </td>
                            <td className="mono">{t.bidNtceNo}</td>
                            <td>{t.bidNtceNm}</td>
                            <td>{t.opengDt.split(' ')[0]}</td>
                            <td>{t.ntceInsttNm}</td>
                            <td>{t.dminsttNm}</td>
                            <td className="right num">{formatPrice(t.예정가격)}</td>
                            <td className="center num">{t.prtcptCnum.toLocaleString()}</td>
                            <td className="bold">{t.낙찰업체명}</td>
                            <td className="center num">{t.투찰율 ? `${t.투찰율}%` : '-'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}

            {activeTab === 'stats' && (
              <div className="rp-table-wrap">
                <p className="rp-table-note">전체 데이터 기준 낙찰 횟수 상위 {Math.min(corpStats.length, 50)}개 업체</p>
                <table className="rp-table">
                  <thead>
                    <tr>
                      <th>순위</th><th>업체명</th><th>낙찰횟수</th><th>평균투찰율</th><th>평균예정가격</th>
                    </tr>
                  </thead>
                  <tbody>
                    {corpStats.slice(0, 50).map(s => (
                      <tr key={s.낙찰업체명}>
                        <td className="center">
                          {s.rank <= 3 ? <span className={`rp-medal rp-medal-${s.rank}`}>{s.rank}</span> : s.rank}
                        </td>
                        <td className="bold">{s.낙찰업체명}</td>
                        <td className="center num">{s.낙찰횟수}</td>
                        <td className="center num">{s.평균투찰율}%</td>
                        <td className="right num">{s.평균예정가격 ? formatPriceWon(Math.round(s.평균예정가격)) : '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
