/** 账号密保与资料的纯前端工具：问题库、规范化、慢哈希、加盐格式。
 *
 * 云端只存 `PBKDF2(规范化(答案 + 密语), salt)` 的十六进制串，永不回传；
 * 校验与重置都在服务端函数里（supabase/schema.sql 末段），前端算出的哈希只用于
 * 「写入」与「提交校验」。算法公开无妨——密语与限流承担额外的防护。
 */

/** 预设密保问题；也可自填 */
export const SECURITY_QUESTIONS = [
  '母亲的名字',
  '出生的城市',
  '就读过的小学名称',
  '第一次兼职做什么',
  '最难忘的一件小事',
] as const;

export const MIN_PASSPHRASE = 4;
export const MIN_QUESTION_TEXT = 2;
/** PBKDF2 迭代次数；随盐一起存进 `pbkdf2:<iterations>:<hex>`，将来调参不影响老账号 */
export const PBKDF2_ITERATIONS = 310_000;

/** 规范化：去所有空白、全半角统一、英文小写。「 北京 」与「北京」应视为一致。 */
export function normalizeAnswer(raw: string): string {
  return raw.normalize('NFKC').replace(/\s+/g, '').toLowerCase();
}

export function validateSecurityInput(input: { question: string; answer: string; passphrase: string }): string | null {
  if (input.question.trim().length < MIN_QUESTION_TEXT) return '请选择或填写密保问题';
  if (normalizeAnswer(input.answer).length < MIN_PASSPHRASE) return `密保答案至少 ${MIN_PASSPHRASE} 个字`;
  if (normalizeAnswer(input.passphrase).length < MIN_PASSPHRASE) return `密语至少 ${MIN_PASSPHRASE} 个字`;
  return null;
}

const toHex = (buf: ArrayBuffer) => Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');

export function randomSaltHex(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return toHex(bytes.buffer);
}

/** 盐的存储格式：`pbkdf2:<iterations>:<hex>`；兼容只存纯 hex 的旧记录 */
export function encodeSalt(saltHex: string, iterations = PBKDF2_ITERATIONS): string {
  return `pbkdf2:${iterations}:${saltHex}`;
}

export function decodeSalt(stored: string): { iterations: number; saltHex: string } {
  const m = /^pbkdf2:(\d+):([0-9a-f]+)$/.exec(stored.trim());
  if (m) return { iterations: Number(m[1]), saltHex: m[2] };
  return { iterations: PBKDF2_ITERATIONS, saltHex: stored };
}

/** PBKDF2-SHA256：规范化后的「答案 + 密语」+ 盐 → 64 位十六进制串 */
export async function hashSecurityAnswer(
  answer: string,
  passphrase: string,
  saltHex: string,
  iterations = PBKDF2_ITERATIONS,
): Promise<string> {
  const material = new TextEncoder().encode(`${normalizeAnswer(answer)}\u0000${normalizeAnswer(passphrase)}`);
  const salt = new Uint8Array(saltHex.match(/.{2}/g)?.map((h) => parseInt(h, 16)) ?? []);
  const key = await crypto.subtle.importKey('raw', material, 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations, hash: 'SHA-256' }, key, 256);
  return toHex(bits);
}

/** 生成一组可直接提交的密保（盐 + 哈希） */
export async function buildSecuritySetup(question: string, answer: string, passphrase: string) {
  const saltHex = randomSaltHex();
  const answerHash = await hashSecurityAnswer(answer, passphrase, saltHex);
  return { question: question.trim(), answerSalt: encodeSalt(saltHex), answerHash };
}

/** 密码强度只做提示，不替代长度校验 */
export function passwordStrength(pwd: string): 'weak' | 'ok' | 'strong' {
  if (pwd.length < 8) return 'weak';
  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((r) => r.test(pwd)).length;
  return pwd.length >= 12 && kinds >= 3 ? 'strong' : kinds >= 2 ? 'ok' : 'weak';
}
