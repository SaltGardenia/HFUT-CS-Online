import { useEffect, useState } from 'react';

/**
 * 把 --deck-accent 解析成实色 hex。
 *
 * 液态玻璃的 Switch / RangeSlider 把轨道颜色直接喂给 WebGL canvas 填充，
 * 只认 hex / rgb() 这类字面量，不认 var()——所以需要在这里把主题色「读」出来。
 * 主题或课程切换时（html 上的 data-theme / data-deck 变化）自动重算。
 */
export function useAccentHex(fallback = '#d70015'): string {
  const [hex, setHex] = useState(fallback);
  useEffect(() => {
    const read = () => {
      const probe = document.createElement('div');
      probe.style.color = 'var(--deck-accent)';
      probe.style.display = 'none';
      document.body.appendChild(probe);
      const c = getComputedStyle(probe).color;
      probe.remove();
      if (c) setHex(c);
    };
    read();
    const mo = new MutationObserver(read);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-deck'] });
    return () => mo.disconnect();
  }, []);
  return hex;
}
