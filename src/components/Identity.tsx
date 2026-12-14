import { useEffect, useRef, useState } from 'react';
import { useStore } from '@nanostores/react';
import { identity, identityDialogOpen, readIdentity, saveIdentity } from './store/identityStore';
import { createIdentity, IDENTITY_KEY } from '../utils/identity';
import './Identity.css';

export default function IdentityDialog() {
  const user = useStore(identity);
  const open = useStore(identityDialogOpen);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [composing, setComposing] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const restore = () => {
      const user = readIdentity();
      identity.set(user);
      identityDialogOpen.set(!user);
      document.documentElement.dataset.identityPending = String(!user);
    };
    restore();
    const sync = (event: StorageEvent) => { if (event.key === IDENTITY_KEY || event.key === null) restore(); };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);

  useEffect(() => {
    // Clear the previous draft while hidden, before a new keystroke can arrive.
    if (!open) {
      setName(''); setError(''); setComposing(false);
      return;
    }
    const previous = document.activeElement as HTMLElement | null;
    const shell = document.getElementById('site-shell');
    if (shell) shell.inert = true;
    if (matchMedia('(pointer: fine)').matches) input.current?.focus({preventScroll: true});
    else panel.current?.focus({preventScroll: true});
    const trap = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.isComposing) {
        event.preventDefault();
        event.stopImmediatePropagation();
        if (identity.get()) identityDialogOpen.set(false);
      }
      if (event.key !== 'Tab') return;
      const controls = Array.from(panel.current?.querySelectorAll<HTMLElement>('input, button') ?? []);
      const first = controls[0], last = controls[controls.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === panel.current)) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    document.addEventListener('keydown', trap, true);
    return () => { if (shell) shell.inert = false; document.removeEventListener('keydown', trap, true); previous?.focus({preventScroll: true}); };
  }, [open]);

  if (!open) return null;
  return <div className="identity-overlay" onWheel={e => e.stopPropagation()} onTouchMove={e => e.stopPropagation()}>
    <div className="identity-atmosphere" aria-hidden="true" />
    <div ref={panel} className="identity-dialog" role="dialog" tabIndex={-1} aria-modal="true" aria-labelledby="identity-title">
      <img className="identity-signature" src="/images/logo.png" alt="SCHNIE" />
      <h1 id="identity-title">该如何称呼你？</h1>
      <form onSubmit={e => { e.preventDefault(); if (composing) return; if (!saveIdentity(name)) setError('请输入称呼，或选择游客登录。'); }}>
        <div className="identity-name-field">
          <input ref={input} id="identity-name" value={name} maxLength={80} autoComplete="nickname" placeholder="输入称呼" aria-label="称呼 YOUR NAME" aria-invalid={Boolean(error)} aria-describedby="identity-error identity-hint"
            onCompositionStart={() => setComposing(true)} onCompositionEnd={() => setComposing(false)}
            onKeyDown={e => { if (e.key === 'Enter' && e.nativeEvent.isComposing) e.preventDefault(); }}
            onChange={e => { setName(e.target.value); setError(''); }} />
          {!composing && createIdentity(name) && <button type="submit" className="identity-primary" aria-label="以此称呼进入" title="以此称呼进入"><span aria-hidden="true">→</span></button>}
        </div>
        <div id="identity-error" role="status" className="identity-error">{error}</div>
        <div className="identity-options">
          <button type="button" className="identity-guest" aria-label="游客登录" onClick={() => saveIdentity(null)}>以游客身份进入<span aria-hidden="true">→</span></button>
          {user && <button type="button" onClick={() => identityDialogOpen.set(false)}>取消</button>}
        </div>
      </form>
      <footer id="identity-hint">称呼仅保存在本机浏览器，可在右上角切换。</footer>
    </div>
  </div>;
}
