// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import {
  MemoryRouter,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useNavigationType,
} from 'react-router-dom';
import NetUnitPage from '../pages/NetUnitPage';

vi.mock('../lib/toc', () => ({
  useToc: () => ({ setActive: vi.fn(), report: vi.fn() }),
}));
vi.mock('../lib/scrollspy', () => ({ useScrollSpy: vi.fn() }));
vi.mock('../lib/scroll', () => ({ scrollToId: vi.fn() }));
vi.mock('../components/HtmlContent', () => ({ default: () => null }));
vi.mock('../components/Sections', () => ({ default: () => null }));
vi.mock('../components/SectionCapsule', () => ({ default: () => null }));
vi.mock('../pages/net/NetHomework', () => ({ default: () => null }));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function NavigationProbe() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const navigate = useNavigate();
  return (
    <>
      <output data-testid="location">{location.pathname}{location.search}|{navigationType}</output>
      <button type="button" onClick={() => navigate(-1)}>测试后退</button>
    </>
  );
}

describe('计算机网络讲义复习模式的浏览器后退', () => {
  it('切换模式创建独立历史条目，后退返回切换前的模式', () => {
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});

    render(
      <MemoryRouter initialEntries={['/net/deck/ch1']}>
        <NavigationProbe />
        <Routes>
          <Route path="/net/deck/:deckId" element={<NetUnitPage />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByTestId('location').textContent).toBe('/net/deck/ch1|POP');

    // 复习模式是三枚 .topic-chip 按钮，选中态由 aria-pressed 表达
    fireEvent.click(screen.getByRole('button', { name: '历史原讲义' }));
    expect(screen.getByTestId('location').textContent).toBe('/net/deck/ch1?view=extra|PUSH');

    fireEvent.click(screen.getByRole('button', { name: '测试后退' }));
    expect(screen.getByTestId('location').textContent).toBe('/net/deck/ch1|POP');
    expect(screen.getByRole('button', { name: '课件主线' }).getAttribute('aria-pressed')).toBe('true');
  });
});
