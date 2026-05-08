import { useState, useEffect, useRef, useCallback } from 'react';
import LoginPage from './pages/LoginPage';
import LandingPage from './pages/LandingPage';
import RecommendPage from './pages/RecommendPage';
import CompanyPage from './pages/CompanyPage';
import AdminPage from './pages/AdminPage';
import AnalysisPage from './pages/AnalysisPage';
import { getSession, logout } from './utils/auth';
import type { User } from './utils/auth';
import { ROLE_LABEL, ROLE_COLOR } from './utils/auth';
import './App.css';

type Page = 'home' | 'recommend' | 'company' | 'admin' | 'analysis';

const PAGE_PATH: Record<Page, string> = {
  home:      '/',
  recommend: '/recommend',
  company:   '/company',
  admin:     '/admin',
  analysis:  '/analysis',
};

const PATH_PAGE: Record<string, Page> = {
  '/':          'home',
  '/recommend': 'recommend',
  '/company':   'company',
  '/admin':     'admin',
  '/analysis':  'analysis',
};

function pathToPage(path: string): Page {
  return PATH_PAGE[path] ?? 'home';
}

export default function App() {
  const [user, setUser] = useState<User | null>(() => getSession());
  const [page, setPage] = useState<Page>(() => pathToPage(window.location.pathname));
  const [showUserMenu, setShowUserMenu] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // ── 페이지 이동 (history 포함) ─────────────────────────
  const navigate = useCallback((next: Page) => {
    if (pathToPage(window.location.pathname) !== next) {
      window.history.pushState({ page: next }, '', PAGE_PATH[next]);
    }
    setPage(next);
  }, []);

  // ── 브라우저 뒤로/앞으로 가기 ──────────────────────────
  useEffect(() => {
    const onPop = (e: PopStateEvent) => {
      const p: Page = (e.state?.page as Page) ?? pathToPage(window.location.pathname);
      setPage(p);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // 초기 진입 시 history state 세팅
  useEffect(() => {
    const current = pathToPage(window.location.pathname);
    window.history.replaceState({ page: current }, '', PAGE_PATH[current]);
  }, []);

  // ── 드롭다운 외부 클릭 감지 ────────────────────────────
  useEffect(() => {
    if (!showUserMenu) return;
    const onDown = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [showUserMenu]);

  // ── 인증 핸들러 ────────────────────────────────────────
  function handleLogin(u: User) {
    setUser(u);
    navigate('home');
  }

  function handleLogout() {
    logout();
    setUser(null);
    setShowUserMenu(false);
    window.history.replaceState({ page: 'home' }, '', '/');
    setPage('home');
  }

  // 비로그인
  if (!user) {
    return <LoginPage onLogin={handleLogin} />;
  }

  return (
    <div className="app">
      {/* Global Header */}
      <header className="app-header">
        <div className="header-inner">
          <button className="header-logo" onClick={() => navigate('home')}>
            <span className="header-badge">나라장터</span>
            <span className="header-title">입찰 분석 시스템</span>
          </button>

          <nav className="header-nav">
            <button
              className={`nav-btn ${page === 'home' ? 'active' : ''}`}
              onClick={() => navigate('home')}
            >
              홈
            </button>
            <button
              className="nav-btn nav-btn-disabled"
              disabled
              title="현재 비활성 기능입니다"
            >
              🔍 업체 추천
              <span className="nav-badge-disabled">준비중</span>
            </button>
            <button
              className="nav-btn nav-btn-disabled"
              disabled
              title="현재 비활성 기능입니다"
            >
              🏢 업체 분석
              <span className="nav-badge-disabled">준비중</span>
            </button>
            <button
              className={`nav-btn ${page === 'analysis' ? 'active' : ''}`}
              onClick={() => navigate('analysis')}
            >
              📊 입찰 패턴 분석
            </button>
            {user.role === 'admin' && (
              <button
                className={`nav-btn ${page === 'admin' ? 'active' : ''}`}
                onClick={() => navigate('admin')}
              >
                🛡️ 사용자 관리
              </button>
            )}
          </nav>

          {/* 사용자 메뉴 */}
          <div
            ref={dropdownRef}
            className="header-user"
            onClick={() => setShowUserMenu(v => !v)}
          >
            <div className="user-avatar" style={{ background: ROLE_COLOR[user.role] }}>
              {user.name[0]}
            </div>
            <div className="user-info">
              <span className="user-name">{user.name}</span>
              <span className="user-role" style={{ color: ROLE_COLOR[user.role] }}>
                {ROLE_LABEL[user.role]}
              </span>
            </div>
            <span className={`user-chevron ${showUserMenu ? 'open' : ''}`}>▾</span>

            {showUserMenu && (
              <div className="user-dropdown" onClick={e => e.stopPropagation()}>
                <div className="udrop-header">
                  <div className="udrop-avatar" style={{ background: ROLE_COLOR[user.role] }}>
                    {user.name[0]}
                  </div>
                  <div>
                    <div className="udrop-name">{user.name}</div>
                    <div className="udrop-email">{user.email}</div>
                  </div>
                </div>
                <div className="udrop-divider" />
                <div className="udrop-row">
                  <span className="udrop-label">부서</span>
                  <span className="udrop-val">{user.department}</span>
                </div>
                <div className="udrop-row">
                  <span className="udrop-label">권한</span>
                  <span
                    className="udrop-badge"
                    style={{
                      background: ROLE_COLOR[user.role] + '22',
                      color: ROLE_COLOR[user.role],
                    }}
                  >
                    {ROLE_LABEL[user.role]}
                  </span>
                </div>
                <div className="udrop-row">
                  <span className="udrop-label">로그인</span>
                  <span className="udrop-val">
                    {new Date(user.loginAt).toLocaleTimeString('ko-KR', {
                      hour: '2-digit', minute: '2-digit',
                    })}
                  </span>
                </div>
                <div className="udrop-divider" />
                <button className="udrop-logout" onClick={handleLogout}>
                  로그아웃
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="app-body">
        {page === 'home'      && <LandingPage onNavigate={navigate} />}
        {page === 'recommend' && <RecommendPage user={user} />}
        {page === 'company'   && <CompanyPage user={user} />}
        {page === 'analysis'  && <AnalysisPage />}
        {page === 'admin'     && user.role === 'admin' && <AdminPage />}
        {page === 'admin'     && user.role !== 'admin' && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: 16, color: '#64748b' }}>
            <div style={{ fontSize: 48 }}>🔒</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: '#1e293b' }}>접근 권한 없음</div>
            <div style={{ fontSize: 14 }}>관리자 권한이 필요한 페이지입니다.</div>
          </div>
        )}
      </main>

      {page !== 'home' && (
        <footer className="app-footer">
          <p>데이터: ScsbidInfoService/getOpengResultListInfoCnstwk 기반 낙찰결과 (2025.12) · 코사인 유사도 기반 분석</p>
        </footer>
      )}
    </div>
  );
}
