import { describe, expect, it } from 'vitest';
import {
  buildSecuritySetup,
  decodeSalt,
  encodeSalt,
  hashSecurityAnswer,
  normalizeAnswer,
  passwordStrength,
  validateSecurityInput,
} from '../lib/account/security';

describe('密保：答案规范化', () => {
  it('去空白、全半角统一、英文小写', () => {
    expect(normalizeAnswer('  北 京 ')).toBe('北京');
    expect(normalizeAnswer('Ｂｅｉｊｉｎｇ')).toBe('beijing');
    expect(normalizeAnswer('Tom & Jerry')).toBe('tom&jerry');
  });

  it('同一答案的不同写法得到同一个哈希', async () => {
    const a = await hashSecurityAnswer(' 北京 ', ' Mima ', 'ab'.repeat(16));
    const b = await hashSecurityAnswer('北京', 'mima', 'ab'.repeat(16));
    expect(a).toBe(b);
  });

  it('答案正确但密语不同 → 哈希不同', async () => {
    const a = await hashSecurityAnswer('北京', 'mima', 'ab'.repeat(16));
    const b = await hashSecurityAnswer('北京', 'other', 'ab'.repeat(16));
    expect(a).not.toBe(b);
  });
});

describe('密保：盐的往返', () => {
  it('encode/decode 保留迭代次数', () => {
    const stored = encodeSalt('ff'.repeat(16), 1000);
    expect(stored).toBe(`pbkdf2:1000:${'ff'.repeat(16)}`);
    expect(decodeSalt(stored)).toEqual({ iterations: 1000, saltHex: 'ff'.repeat(16) });
  });

  it('旧格式（纯 hex）按默认迭代次数处理', () => {
    const { iterations, saltHex } = decodeSalt('ab'.repeat(16));
    expect(saltHex).toBe('ab'.repeat(16));
    expect(iterations).toBeGreaterThan(200_000);
  });
});

describe('密保：注册提交', () => {
  it('生成的盐与哈希可直接提交，且哈希是 64 位十六进制', async () => {
    const setup = await buildSecuritySetup('母亲的名字', '张三', 'mykey');
    expect(setup.question).toBe('母亲的名字');
    expect(setup.answerSalt).toMatch(/^pbkdf2:\d+:[0-9a-f]{32}$/);
    expect(setup.answerHash).toMatch(/^[0-9a-f]{64}$/);
  });

  it('两次生成盐不同（随机）', async () => {
    const a = await buildSecuritySetup('q', '答 案', 'key1');
    const b = await buildSecuritySetup('q', '答 案', 'key1');
    expect(a.answerSalt).not.toBe(b.answerSalt);
    expect(a.answerHash).not.toBe(b.answerHash);
  });
});

describe('密保：表单校验', () => {
  it('问题、答案、密语都要满足最小长度', () => {
    expect(validateSecurityInput({ question: '', answer: 'abcd', passphrase: 'abcd' })).toContain('问题');
    expect(validateSecurityInput({ question: '母亲的', answer: 'a', passphrase: 'abcd' })).toContain('答案');
    expect(validateSecurityInput({ question: '母亲的', answer: 'abcd', passphrase: 'x' })).toContain('密语');
    expect(validateSecurityInput({ question: '母亲的', answer: 'abcd', passphrase: 'efgh' })).toBeNull();
  });
});

describe('密码强度提示', () => {
  it('长度与字符种类共同决定', () => {
    expect(passwordStrength('123456')).toBe('weak');
    expect(passwordStrength('abcdefgh')).toBe('weak');
    expect(passwordStrength('abcdefgh1')).toBe('ok');
    expect(passwordStrength('Abcdefgh1234!')).toBe('strong');
  });
});
