/** 账号密保与资料的数据形状（同步层、注册弹窗、设置页共用） */

export interface SecuritySetup {
  question: string;
  /** `pbkdf2:<iterations>:<salt hex>`，见 lib/account/security.ts */
  answerSalt: string;
  /** PBKDF2 答案哈希 */
  answerHash: string;
}

export interface SecurityQuestion {
  /** 该邮箱是否设过密保；false 时 question 为 null */
  exists: boolean;
  question: string | null;
  /** `pbkdf2:<iterations>:<salt>`；盐不泄露答案，前端要用它复算哈希 */
  salt: string | null;
  /** 1 小时内错 5 次后锁定 */
  locked: boolean;
}

export interface AccountProfile {
  id: string;
  displayName: string | null;
  createdAt: string | null;
}

/** 密保校验结果 */
export type VerifyResult =
  | { ok: true; token: string; expiresAt: string }
  | { ok: false; reason: 'wrong' | 'locked' | 'invalid' | 'expired' | 'unsupported' | 'rate_limited'; left?: number };
