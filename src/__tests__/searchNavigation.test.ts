import { describe, expect, it } from 'vitest';
import type { Location } from 'react-router-dom';
import { getSearchOrigin, makeSearchOrigin, rememberSearchOrigin, takeSearchScroll } from '../lib/searchNavigation';

const source: Location = { pathname: '/net/deck/ch6', search: '?view=supplement&s=sec-1', hash: '', key: 'original', state: null };

describe('搜索返回位置', () => {
  it('保留来源篇目、复习模式、锚点和实际滚动位置', () => {
    const origin = makeSearchOrigin(source, 1532);
    expect(getSearchOrigin({ searchOrigin: origin })).toEqual({ key: 'original', pathname: '/net/deck/ch6', search: '?view=supplement&s=sec-1', hash: '', scrollY: 1532 });
    rememberSearchOrigin(origin);
    expect(takeSearchScroll({ ...source, key: 'other' })).toBeUndefined();
    expect(takeSearchScroll(source)).toBe(1532);
    expect(takeSearchScroll(source)).toBeUndefined();
  });
  it('支持从页面顶部返回，拒绝无效来源', () => {
    const origin = makeSearchOrigin(source, 0);
    rememberSearchOrigin(origin);
    expect(takeSearchScroll(source)).toBe(0);
    expect(getSearchOrigin(null)).toBeNull();
    expect(getSearchOrigin({ searchOrigin: { ...origin, pathname: '//example.com' } })).toBeNull();
    expect(getSearchOrigin({ searchOrigin: { ...origin, scrollY: -1 } })).toBeNull();
  });
});
