/**
 * 填空题多答案判定：同义写法任一种都算对（半角/全角分号、全角竖线分隔）。
 */
import { describe, expect, it } from 'vitest';
import { fillVariantsOf } from '../pages/quiz/QuestionCard';

describe('fillVariantsOf', () => {
  it('半角分号拆成多个可接受写法', () => {
    expect(fillVariantsOf('人民;中国人民;人民群众;人民大众')).toEqual([
      '人民',
      '中国人民',
      '人民群众',
      '人民大众',
    ]);
  });

  it('全角分号与全角竖线同样拆分', () => {
    expect(fillVariantsOf('公正；公平正义')).toEqual(['公正', '公平正义']);
    expect(fillVariantsOf('国际联盟｜国联')).toEqual(['国际联盟', '国联']);
  });

  it('单一答案原样返回', () => {
    expect(fillVariantsOf('实事求是')).toEqual(['实事求是']);
  });

  it('归一化空白的输入能命中任一写法', () => {
    const variants = fillVariantsOf('提高人民的生活水平;提高人民生活水平');
    expect(variants).toContain('提高人民的生活水平');
    expect(variants).toContain('提高人民生活水平');
  });

  it('空片段被过滤', () => {
    expect(fillVariantsOf(';；')).toEqual([]);
  });
});
