export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'analyst' | 'viewer';
  department: string;
  loginAt: string;
}

interface Account {
  id: string;
  name: string;
  email: string;
  password: string;
  role: 'admin' | 'analyst' | 'viewer';
  department: string;
}

// 데모 계정 목록
const ACCOUNTS: Account[] = [
  {
    id: 'u001',
    name: '김관리자',
    email: 'admin@narajangter.kr',
    password: 'admin1234',
    role: 'admin',
    department: '전략기획팀',
  },
  {
    id: 'u002',
    name: '이분석가',
    email: 'analyst@narajangter.kr',
    password: 'analyst1234',
    role: 'analyst',
    department: '입찰분석팀',
  },
  {
    id: 'u003',
    name: '박열람자',
    email: 'viewer@narajangter.kr',
    password: 'viewer1234',
    role: 'viewer',
    department: '영업지원팀',
  },
];

const SESSION_KEY = 'narajangter_session';

export interface LoginResult {
  ok: boolean;
  error?: string;
  user?: User;
}

export function login(email: string, password: string): LoginResult {
  const account = ACCOUNTS.find(
    a => a.email.toLowerCase() === email.toLowerCase() && a.password === password
  );

  if (!account) {
    return { ok: false, error: '이메일 또는 비밀번호가 올바르지 않습니다.' };
  }

  const user: User = {
    id: account.id,
    name: account.name,
    email: account.email,
    role: account.role,
    department: account.department,
    loginAt: new Date().toISOString(),
  };

  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  return { ok: true, user };
}

export function logout(): void {
  localStorage.removeItem(SESSION_KEY);
}

export function getSession(): User | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

export const ROLE_LABEL: Record<User['role'], string> = {
  admin:   '관리자',
  analyst: '분석가',
  viewer:  '열람자',
};

export const ROLE_COLOR: Record<User['role'], string> = {
  admin:   '#dc2626',
  analyst: '#1d4ed8',
  viewer:  '#059669',
};

export const DEMO_ACCOUNTS = ACCOUNTS.map(a => ({
  email: a.email,
  password: a.password,
  role: a.role,
  name: a.name,
  department: a.department,
}));
