import { DEMO_ACCOUNTS, ROLE_LABEL, ROLE_COLOR } from '../utils/auth';
import './AdminPage.css';

const PERMISSION_TABLE = [
  { label: '업체 추천 실행',    admin: true,  analyst: true,  viewer: true  },
  { label: '추천 파라미터 조정', admin: true,  analyst: true,  viewer: false },
  { label: '업체 프로필 조회',   admin: true,  analyst: true,  viewer: true  },
  { label: '낙찰 이력 조회',     admin: true,  analyst: true,  viewer: true  },
  { label: '경쟁사 분석',        admin: true,  analyst: true,  viewer: false },
  { label: '사용자 관리',        admin: true,  analyst: false, viewer: false },
];

function Check({ ok }: { ok: boolean }) {
  return ok
    ? <span className="adm-check yes">✓</span>
    : <span className="adm-check no">✕</span>;
}

export default function AdminPage() {
  return (
    <div className="adm-page">
      <div className="adm-container">

        {/* 헤더 */}
        <div className="adm-hero">
          <div className="adm-hero-icon">🛡️</div>
          <div>
            <h2 className="adm-hero-title">사용자 및 권한 관리</h2>
            <p className="adm-hero-sub">등록된 계정과 역할별 접근 권한을 확인합니다</p>
          </div>
        </div>

        <div className="adm-grid">

          {/* 계정 목록 */}
          <section className="adm-card">
            <h3 className="adm-card-title">
              <span>👥</span> 등록 계정 ({DEMO_ACCOUNTS.length})
            </h3>
            <div className="adm-account-list">
              {DEMO_ACCOUNTS.map(a => (
                <div key={a.email} className="adm-account-row">
                  <div
                    className="adm-account-avatar"
                    style={{ background: ROLE_COLOR[a.role] }}
                  >
                    {a.name[0]}
                  </div>
                  <div className="adm-account-info">
                    <div className="adm-account-name">{a.name}</div>
                    <div className="adm-account-email">{a.email}</div>
                    <div className="adm-account-dept">{a.department}</div>
                  </div>
                  <div className="adm-account-right">
                    <span
                      className="adm-role-badge"
                      style={{
                        background: ROLE_COLOR[a.role] + '18',
                        color: ROLE_COLOR[a.role],
                        border: `1.5px solid ${ROLE_COLOR[a.role]}44`,
                      }}
                    >
                      {ROLE_LABEL[a.role]}
                    </span>
                    <div className="adm-account-pw">
                      <span className="adm-pw-label">비밀번호</span>
                      <code className="adm-pw-val">{a.password}</code>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 권한 매트릭스 */}
          <section className="adm-card">
            <h3 className="adm-card-title">
              <span>🔐</span> 역할별 권한 매트릭스
            </h3>
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>기능</th>
                    <th>
                      <span className="adm-th-badge" style={{ background: '#fee2e2', color: '#b91c1c' }}>
                        관리자
                      </span>
                    </th>
                    <th>
                      <span className="adm-th-badge" style={{ background: '#dbeafe', color: '#1d4ed8' }}>
                        분석가
                      </span>
                    </th>
                    <th>
                      <span className="adm-th-badge" style={{ background: '#dcfce7', color: '#15803d' }}>
                        열람자
                      </span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {PERMISSION_TABLE.map(row => (
                    <tr key={row.label}>
                      <td className="adm-perm-label">{row.label}</td>
                      <td className="center"><Check ok={row.admin} /></td>
                      <td className="center"><Check ok={row.analyst} /></td>
                      <td className="center"><Check ok={row.viewer} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* 권한 설명 */}
            <div className="adm-role-desc-list">
              {[
                {
                  role: '관리자',
                  color: '#b91c1c',
                  bg: '#fef2f2',
                  border: '#fecaca',
                  desc: '모든 기능에 접근 가능. 사용자 관리 및 권한 설정을 담당합니다.',
                },
                {
                  role: '분석가',
                  color: '#1d4ed8',
                  bg: '#eff6ff',
                  border: '#bfdbfe',
                  desc: '추천 파라미터 조정과 경쟁사 분석을 포함한 모든 분석 기능을 사용합니다.',
                },
                {
                  role: '열람자',
                  color: '#15803d',
                  bg: '#f0fdf4',
                  border: '#bbf7d0',
                  desc: '기본 설정 기반 추천 결과 및 업체 프로필·이력을 조회할 수 있습니다.',
                },
              ].map(r => (
                <div
                  key={r.role}
                  className="adm-role-desc"
                  style={{ background: r.bg, borderColor: r.border }}
                >
                  <span className="adm-role-desc-badge" style={{ color: r.color }}>
                    {r.role}
                  </span>
                  <span className="adm-role-desc-text">{r.desc}</span>
                </div>
              ))}
            </div>
          </section>

        </div>

        {/* 안내 */}
        <div className="adm-notice">
          <span>⚠️</span>
          <span>
            현재 데모 버전으로, 계정 추가·수정·삭제 기능은 실서비스 전환 시 백엔드 API와 연동하여 활성화됩니다.
          </span>
        </div>

      </div>
    </div>
  );
}
