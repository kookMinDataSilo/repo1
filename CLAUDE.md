# CLAUDE.md — narajangter-recommender

## 프로젝트 개요

나라장터 낙찰결과 데이터를 기반으로 입찰 공고에 적합한 업체를 추천하는 React SPA.  
모든 ML 연산(코사인 유사도, 스케일링, 인코딩)은 브라우저에서 TypeScript로 직접 실행되며 별도 백엔드 없음.

---

## 개발 명령어

```bash
npm run dev        # 개발 서버 (localhost:5173)
npm run build      # tsc + vite build → dist/
npm run preview    # dist/ 로컬 미리보기
npm run lint       # ESLint 검사
```

---

## 핵심 파일 맵

| 파일 | 역할 |
|------|------|
| `src/data/sampleData.ts` | 낙찰결과 데이터 원본 (`TenderRecord[]`). 실제 데이터로 교체하는 진입점 |
| `src/utils/recommender.ts` | 추천 엔진 — LabelEncoder, StandardScaler, 코사인 유사도, 업체 집계 |
| `src/utils/companyAnalyzer.ts` | 업체 프로필 생성 + 경쟁사 코사인 유사도 분석 |
| `src/utils/auth.ts` | localStorage 기반 세션, 데모 계정 목록 |
| `src/utils/permissions.ts` | 역할(admin/analyst/viewer)별 권한 매핑 |
| `src/pages/RecommendPage.tsx` | 추천 실행 UI — 공고 입력 폼, 파라미터 조정, 결과 탭 |
| `src/pages/CompanyPage.tsx` | 업체 검색, 프로필 카드, 경쟁사 테이블 |
| `src/pages/AdminPage.tsx` | 사용자 목록 (관리자 전용, 현재 읽기 전용) |

---

## 데이터 구조

### TenderRecord (낙찰결과 1건)

```ts
interface TenderRecord {
  bidNtceNo: string;       // 입찰공고번호
  bidNtceNm: string;       // 공고명
  opengDt: string;         // 개찰일시 (YYYY-MM-DD)
  progrsDivCdNm: string;   // 진행구분명 (개찰완료 고정)
  ntceInsttNm: string;     // 발주기관명
  dminsttNm: string;       // 수요기관명
  prtcptCnum: number;      // 참가업체수
  예정가격: number;
  기초금액: number;
  순공사비: number | null;  // 현재 샘플에서는 전부 null
  낙찰자선정기준: string;   // "행자부" | "조달청" | "수요기관 자체 적격심사기준"
  낙찰업체명: string;
  사업자번호: string;
  대표자명: string;
  투찰금액: number;
  투찰율: number;           // % 단위 (예: 88 = 88%)
}
```

### 추천 피처 벡터 구성 (recommender.ts)

범주형 컬럼 4개 → LabelEncoding:
- `ntceInsttNm`, `dminsttNm`, `낙찰자선정기준`, `progrsDivCdNm`

수치형 컬럼 5개 → log1p → StandardScaler:
- `예정가격`, `기초금액`, `prtcptCnum`, `openg_month`, `openg_dow`

---

## 역할 권한 체계

```
admin    → 모든 기능
analyst  → 추천 실행 + 파라미터 조정 + 업체 프로필/이력/경쟁사
viewer   → 추천 실행(파라미터 고정) + 업체 프로필/이력
```

권한 추가/수정 시 `src/utils/permissions.ts`의 `ROLE_PERMISSIONS` 객체만 편집.

---

## 실제 데이터 교체 방법

1. 나라장터 Open API에서 낙찰결과 수집 (공사: `getBidResultListInfoCnstwkPPSSrch`)
2. API 응답을 `TenderRecord` 형태로 변환
3. `src/data/sampleData.ts`의 `sampleData` 배열 교체
4. `ntceInsttNmList`도 실제 발주기관 목록으로 업데이트

필드 매핑:
```
API presmptPrce  → 예정가격
API bssamt       → 기초금액
API sucsfbidMthdNm → 낙찰자선정기준
API sucsfbidCorpNm → 낙찰업체명
API bidprcAmt    → 투찰금액
API bidprcrt     → 투찰율
```

---

## 주의사항

- `src/utils/auth.ts`에 데모 계정 비밀번호가 하드코딩되어 있음 — 프로덕션 전환 시 반드시 제거
- 추천 피처 행렬은 모듈 로드 시 1회 계산됨 (`sampleData` 변경 시 자동 재계산)
- `투찰율` 0값은 제한경쟁(대형공사) 낙찰건 — 평균 계산 시 0 제외 처리되어 있음
- `순공사비` 필드는 현재 미사용 (전부 null) — 향후 피처 추가 가능
