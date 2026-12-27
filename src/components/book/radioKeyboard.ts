import type { KeyboardEvent } from 'react';

function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
  if (event.target !== event.currentTarget || event.altKey || event.ctrlKey || event.metaKey) return;
  const button = event.currentTarget;
  if (button.disabled || button.getAttribute('aria-disabled') === 'true') return;
  if (event.key === ' ') {
    event.preventDefault();
    if (!event.repeat && button.getAttribute('aria-checked') !== 'true') button.click();
    return;
  }
  const direction = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
  if (!direction) return;
  const group = button.closest('[role="radiogroup"]');
  if (!group) return;
  const options = [...group.querySelectorAll<HTMLButtonElement>('button[role="radio"]')]
    .filter(option => option.closest('[role="radiogroup"]') === group && !option.disabled && option.getAttribute('aria-disabled') !== 'true');
  const index = options.indexOf(button);
  if (index < 0) return;
  event.preventDefault();
  const next = options[(index + direction + options.length) % options.length];
  next.focus();
  next.click();
}

export function radioKeyboard(options: readonly string[], selected: string, id: string) {
  const entry = options.includes(selected) ? selected : options[0];
  return { tabIndex: id === entry ? 0 : -1, onKeyDown };
}
