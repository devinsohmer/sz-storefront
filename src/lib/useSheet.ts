import { useEffect, useRef, type RefObject } from 'react';

const open: symbol[] = [];
const TABBABLE = 'a[href], button:not([disabled]), input, select, textarea, [tabindex="0"]';

/** A sheet laid over the page: the page holds still, Escape closes the top sheet, Tab stays on it, focus goes back after. */
export function useSheet(isOpen: boolean, onClose: () => void): RefObject<HTMLDivElement | null> {
  const ref = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    if (!isOpen) return;
    const me = Symbol();
    const root = document.documentElement;
    const cameFrom = document.activeElement as HTMLElement | null;
    if (!open.length) {
      const bar = window.innerWidth - root.clientWidth;
      root.style.overflow = 'hidden';
      if (bar) document.body.style.paddingRight = `${bar}px`;
    }
    open.push(me);
    ref.current?.focus({ preventScroll: true });

    const onKeyDown = (e: KeyboardEvent) => {
      const sheet = ref.current;
      if (open[open.length - 1] !== me || !sheet) return;
      if (e.key === 'Escape') close.current();
      if (e.key !== 'Tab') return;
      const stops = [...sheet.querySelectorAll<HTMLElement>(TABBABLE)].filter((el) => el.offsetParent);
      const first = stops[0];
      const last = stops[stops.length - 1];
      const at = document.activeElement;
      if (e.shiftKey ? at === first || at === sheet : at === last) {
        e.preventDefault();
        (e.shiftKey ? last : first)?.focus();
      } else if (!sheet.contains(at)) {
        e.preventDefault();
        first?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      open.splice(open.indexOf(me), 1);
      if (!open.length) {
        root.style.overflow = '';
        document.body.style.paddingRight = '';
      }
      if (cameFrom?.isConnected) cameFrom.focus({ preventScroll: true });
    };
  }, [isOpen]);

  return ref;
}
