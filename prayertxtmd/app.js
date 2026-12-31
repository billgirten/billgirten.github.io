(() => {
  'use strict';
  const MESSAGE = `*** Happy New Year! ****
  
  I'm reaching out to see if you want me to pray for you, today?
  If so, reply YES - God knows who you are and what you need.
  If not, then have a wonderful day.

  Either way, I will not send you any more messages.`;
  const KEY = 'prayertxtmd-contacted-v1';
  const list = document.querySelector('#list');
  const summary = document.querySelector('#summary');
  const empty = document.querySelector('#empty');
  const data = Array.isArray(window.DAILY_CONTACTS) ? window.DAILY_CONTACTS.slice(0, 10) : [];
  let completed = new Set();
  try { completed = new Set(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch { /* unavailable storage */ }
  const seen = new Set();
  const contacts = data.filter(c => {
    if (!c || typeof c.id !== 'string' || !c.id.trim() || seen.has(c.id)) return false;
    const digits = String(c.phone ?? '').replace(/\D/g, '');
    if (!/^(1)?\d{10}$/.test(digits)) return false;
    seen.add(c.id);
    return { id: c.id, phone: digits };
  }).map(c => ({ id: c.id, phone: String(c.phone).replace(/\D/g, '') }));
  function render() {
    list.replaceChildren();
    const pending = contacts.filter(c => !completed.has(c.id));
    summary.textContent = `${pending.length} remaining of ${contacts.length} in this batch`;
    empty.hidden = pending.length !== 0;
    for (const c of pending) {
      const row = document.createElement('div'); row.className = 'contact';
      const number = document.createElement('span'); number.className = 'number'; number.textContent = c.phone;
      const actions = document.createElement('div'); actions.className = 'actions';
      const sms = document.createElement('a'); sms.className = 'button'; sms.textContent = 'Text';
      const normalized = c.phone.length === 10 ? `+1${c.phone}` : `+${c.phone}`;
      sms.href = `sms:${normalized}?body=${encodeURIComponent(MESSAGE)}`;
      sms.addEventListener('click', (event) => {
          event.preventDefault();
          window.location.href = sms.href;
      });
      const done = document.createElement('button'); done.type = 'button'; done.textContent = 'Mark contacted';
      done.addEventListener('click', () => {
        if (!confirm(`Confirm you sent the text to ${c.phone}?`)) return;
        completed.add(c.id);
        try { localStorage.setItem(KEY, JSON.stringify([...completed])); }
        catch { alert('Progress could not be saved on this device.'); }
        render();
      });
      actions.append(sms, done); row.append(number, actions); list.append(row);
    }
  }
  render();
  if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(console.warn));
})();
