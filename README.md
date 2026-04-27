# 나라장터 낙찰업체 추천 시스템

나라장터 입찰 공고 정보를 입력하면 과거 낙찰 이력을 기반으로 유사 공고를 찾고, 낙찰 가능성이 높은 업체를 추천하는 웹 애플리케이션입니다.

---

## 주요 기능

| 기능 | 설명 |
|------|------|
| 업체 추천 | 공고 정보를 입력하면 코사인 유사도 기반으로 낙찰 가능성이 높은 업체를 순위별 추천 |
| 유사 공고 조회 | 입력 공고와 유사한 과거 공고 목록 및 낙찰 결과 확인 |
| 업체 프로필 | 업체별 낙찰 이력, 가격대 분포, 주요 발주기관 분석 |
| 경쟁사 분석 | 특정 업체와 경쟁 관계에 있는 유사 업체 도출 |
| 업체 통계 | 전체 데이터 기반 낙찰 횟수, 평균 투찰율 통계 |
| 역할 기반 접근 | 관리자 / 분석가 / 열람자 권한별 기능 제한 |

---

## 기술 스택

- **Runtime**: React 19 + TypeScript
- **Build**: Vite 8
- **ML 로직**: 브라우저 내 순수 TypeScript (코사인 유사도, StandardScaler, LabelEncoder)
- **외부 의존성 없음** — 모든 추천 연산이 클라이언트 사이드에서 실행됩니다

---

## 빠른 시작

```bash
# 의존성 설치
npm install

# 개발 서버 실행 (http://localhost:5173)
npm run dev

# 프로덕션 빌드
npm run build

# 빌드 결과 미리보기
npm run preview
```

---

## 역할 및 권한

| 권한 | 관리자 | 분석가 | 열람자 |
|------|:------:|:------:|:------:|
| 업체 추천 실행 | ✅ | ✅ | ✅ |
| 추천 파라미터 조정 | ✅ | ✅ | ❌ |
| 업체 프로필 조회 | ✅ | ✅ | ✅ |
| 낙찰 이력 조회 | ✅ | ✅ | ✅ |
| 경쟁사 분석 | ✅ | ✅ | ❌ |
| 사용자 관리 | ✅ | ❌ | ❌ |

**데모 계정** (로그인 페이지에서 원클릭 입력 가능)

| 이메일 | 비밀번호 | 역할 |
|--------|----------|------|
| admin@narajangter.kr | admin1234 | 관리자 |
| analyst@narajangter.kr | analyst1234 | 분석가 |
| viewer@narajangter.kr | viewer1234 | 열람자 |

---

## 프로젝트 구조

```
src/
├── data/
│   └── sampleData.ts       # 낙찰 결과 데이터 (TenderRecord[])
├── utils/
│   ├── recommender.ts      # 코사인 유사도 기반 업체 추천 엔진
│   ├── companyAnalyzer.ts  # 업체 프로필 · 경쟁사 분석
│   ├── auth.ts             # 로그인 · 세션 관리
│   └── permissions.ts      # 역할별 권한 정의
└── pages/
    ├── LandingPage.tsx     # 메인 소개 페이지
    ├── LoginPage.tsx       # 로그인
    ├── RecommendPage.tsx   # 업체 추천 · 유사 공고 · 업체 통계
    ├── CompanyPage.tsx     # 업체 프로필 · 경쟁사 분석
    └── AdminPage.tsx       # 사용자 관리 (관리자 전용)
```

---

## 추천 알고리즘

1. **피처 구성** — 발주기관, 수요기관, 낙찰자선정기준, 진행구분(범주형 → LabelEncoding), 예정가격, 기초금액, 참가업체수, 개찰월, 개찰요일(수치형 → log1p 후 StandardScaler)
2. **가격 필터** — 입력 예정가격 기준 ±N% 범위로 후보 공고 사전 필터링
3. **유사도 계산** — 입력 벡터와 과거 공고 벡터 간 코사인 유사도
4. **업체 집계** — 유사도 상위 K개 공고의 낙찰업체별 유사도 합계 기준 순위 산정

---

## 필요 데이터

현재 `src/data/sampleData.ts`에는 **2025년 12월 샘플 35건**이 포함되어 있습니다.  
실제 서비스에는 아래 경로에서 수집한 **과거 1~3년치 낙찰결과** 데이터가 필요합니다.

### 데이터 출처

**조달청 나라장터 Open API** (https://openapi.g2b.go.kr)

| 분류 | API 서비스명 |
|------|-------------|
| 공사 | `getBidResultListInfoCnstwkPPSSrch` |
| 용역 | `getBidResultListInfoServcPPSSrch` |
| 물품 | `getBidResultListInfoThngPPSSrch` |

### 필요 필드 (TenderRecord 인터페이스)

| 필드명 | 나라장터 API 파라미터 | 설명 |
|--------|----------------------|------|
| `bidNtceNo` | `bidNtceNo` | 입찰공고번호 |
| `bidNtceNm` | `bidNtceNm` | 공고명 |
| `opengDt` | `opengDt` | 개찰일시 |
| `progrsDivCdNm` | `progrsDivCdNm` | 진행구분명 (개찰완료) |
| `ntceInsttNm` | `ntceInsttNm` | 발주기관명 |
| `dminsttNm` | `dminsttNm` | 수요기관명 |
| `prtcptCnum` | `prtcptCnum` | 참가업체수 |
| `예정가격` | `presmptPrce` | 예정가격 |
| `기초금액` | `bssamt` | 기초금액 |
| `낙찰자선정기준` | `sucsfbidMthdNm` | 낙찰자선정기준명 |
| `낙찰업체명` | `sucsfbidCorpNm` | 낙찰업체명 |
| `사업자번호` | `bizno` | 사업자등록번호 |
| `투찰금액` | `bidprcAmt` | 투찰금액 |
| `투찰율` | `bidprcrt` | 투찰율 |

### 데이터 교체 방법

`src/data/sampleData.ts`의 `sampleData` 배열을 실제 수집 데이터로 교체하면 됩니다.  
`ntceInsttNmList`도 실제 데이터에서 추출한 발주기관 목록으로 업데이트하세요.

```ts
// src/data/sampleData.ts
export const sampleData: TenderRecord[] = [
  // 실제 수집 데이터로 교체
];
```

---

## 환경변수

현재 버전은 외부 API 호출 없이 로컬 데이터만 사용합니다.  
향후 나라장터 Open API를 직접 호출할 경우 `.env.local`에 키를 설정하세요.

```env
VITE_G2B_API_KEY=발급받은_API_키
```

