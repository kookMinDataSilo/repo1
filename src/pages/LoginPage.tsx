import { useState } from 'react';
import { login, DEMO_ACCOUNTS, ROLE_LABEL } from '../utils/auth';
import type { User } from '../utils/auth';
import './LoginPage.css';

interface Props {
  onLogin: (user: User) => void;
}

export default function LoginPage({ onLogin }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('이메일과 비밀번호를 모두 입력하세요.');
      return;
    }
    setLoading(true);
    setError('');

    // 약간의 딜레이로 로딩 효과
    setTimeout(() => {
      const result = login(email.trim(), password);
      if (result.ok && result.user) {
        onLogin(result.user);
      } else {
        setError(result.error ?? '로그인에 실패했습니다.');
        setLoading(false);
      }
    }, 500);
  }

  function fillDemo(demoEmail: string, demoPw: string) {
    setEmail(demoEmail);
    setPassword(demoPw);
    setError('');
  }

  return (
    <div className="logi-wrap">
      {/* 배경 */}
      <div className="logi-bg">
        <div className="logi-circle lc1" />
        <div className="logi-circle lc2" />
        <div className="logi-circle lc3" />
      </div>

      <div className="logi-inner">
        {/* 왼쪽: 브랜딩 패널 */}
        <div className="logi-brand">
          <div className="logi-brand-inner">
            <div className="logi-brand-logo">
              <span className="logi-brand-badge">나라장터</span>
            </div>
            <h1 className="logi-brand-title">
              입찰 분석<br />
              <span className="logi-brand-accent">인텔리전스</span>
            </h1>
            <p className="logi-brand-desc">
              코사인 유사도 기반 AI 업체 추천 시스템으로<br />
              입찰 전략을 데이터 중심으로 수립하세요.
            </p>
            <div className="logi-brand-features">
              {[
                { icon: '🔍', text: '공고 기반 입찰 업체 자동 추천' },
                { icon: '🏢', text: '업체 프로파일 및 경쟁사 분석' },
                { icon: '📊', text: '15,352건 낙찰 데이터 기반' },
              ].map(f => (
                <div key={f.text} className="logi-brand-feature">
                  <span>{f.icon}</span>
                  <span>{f.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 오른쪽: 로그인 폼 */}
        <div className="logi-form-panel">
          <div className="logi-form-card">
            <div className="logi-form-header">
              <h2 className="logi-form-title">로그인</h2>
              <p className="logi-form-sub">계정 정보를 입력하여 시스템에 접속하세요</p>
            </div>

            <form className="logi-form" onSubmit={handleSubmit}>
              <div className="logi-field">
                <label htmlFor="email">이메일</label>
                <div className="logi-input-wrap">
                  <span className="logi-input-icon">✉</span>
                  <input
                    id="email"
                    type="email"
                    placeholder="이메일을 입력하세요"
                    value={email}
                    onChange={e => { setEmail(e.target.value); setError(''); }}
                    autoComplete="email"
                    autoFocus
                  />
                </div>
              </div>

              <div className="logi-field">
                <label htmlFor="password">비밀번호</label>
                <div className="logi-input-wrap">
                  <span className="logi-input-icon">🔒</span>
                  <input
                    id="password"
                    type={showPw ? 'text' : 'password'}
                    placeholder="비밀번호를 입력하세요"
                    value={password}
                    onChange={e => { setPassword(e.target.value); setError(''); }}
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    className="logi-pw-toggle"
                    onClick={() => setShowPw(v => !v)}
                    tabIndex={-1}
                  >
                    {showPw ? '🙈' : '👁'}
                  </button>
                </div>
              </div>

              {error && (
                <div className="logi-error">
                  <span>⚠</span> {error}
                </div>
              )}

              <button
                type="submit"
                className="logi-submit"
                disabled={loading}
              >
                {loading
                  ? <span className="logi-spinner" />
                  : '로그인'}
              </button>
            </form>

            {/* 데모 계정 */}
            <div className="logi-demo">
              <div className="logi-demo-title">데모 계정으로 빠르게 체험하기</div>
              <div className="logi-demo-list">
                {DEMO_ACCOUNTS.map(a => (
                  <button
                    key={a.email}
                    className="logi-demo-btn"
                    onClick={() => fillDemo(a.email, a.password)}
                  >
                    <div className="logi-demo-info">
                      <span className="logi-demo-name">{a.name}</span>
                      <span className="logi-demo-dept">{a.department}</span>
                    </div>
                    <span className={`logi-demo-role role-${a.role}`}>
                      {ROLE_LABEL[a.role]}
                    </span>
                  </button>
                ))}
              </div>
              <p className="logi-demo-note">
                위 버튼을 클릭하면 계정 정보가 자동 입력됩니다
              </p>
            </div>
          </div>

          <p className="logi-copyright">
            © 2025 나라장터 입찰 분석 시스템 · 데모 버전
          </p>
        </div>
      </div>
    </div>
  );
}
