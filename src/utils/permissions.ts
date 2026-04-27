import type { User } from './auth';

export type Permission =
  | 'recommend.run'           // 추천 실행
  | 'recommend.editParams'    // 파라미터 조정
  | 'company.viewProfile'     // 업체 프로필
  | 'company.viewHistory'     // 낙찰 이력
  | 'company.viewCompetitor'  // 경쟁사 분석
  | 'admin.userManage';       // 사용자 관리

const ROLE_PERMISSIONS: Record<User['role'], Permission[]> = {
  admin: [
    'recommend.run',
    'recommend.editParams',
    'company.viewProfile',
    'company.viewHistory',
    'company.viewCompetitor',
    'admin.userManage',
  ],
  analyst: [
    'recommend.run',
    'recommend.editParams',
    'company.viewProfile',
    'company.viewHistory',
    'company.viewCompetitor',
  ],
  viewer: [
    'recommend.run',
    'company.viewProfile',
    'company.viewHistory',
  ],
};

export function can(user: User, permission: Permission): boolean {
  return ROLE_PERMISSIONS[user.role].includes(permission);
}
