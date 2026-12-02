import { describe, expect, it } from 'vitest';
import { contributors } from '../content/contributors';

describe('homepage contributors', () => {
  it('includes the original author of the probability website', () => {
    expect(contributors).toContainEqual({
      login: 'KYLeonis',
      avatar_url: 'https://avatars.githubusercontent.com/u/79181578?v=4',
      html_url: 'https://github.com/KYLeonis',
      repo: 'KYLeonis/HFUT_Probability_Web',
    });
  });
});
