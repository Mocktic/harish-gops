// Records the name typed on the cover in a Google Sheet (tools/guest-log-apps-script.gs).
// Fire-and-forget: opening the invite never waits for it, and a failure never shows to the guest.
// Without a sheet connected, entries are kept in this browser's storage and logged to the console.

export const cleanName = (name) => String(name || '').replace(/\s+/g, ' ').trim().slice(0, 80);
export const validName = (name) => cleanName(name).length >= 2;

export function logGuest({ name, invite, website = '' }, endpoint) {
  const entry = {
    name: cleanName(name),
    invite,
    device: matchMedia('(pointer: coarse)').matches ? 'Phone' : 'Computer',
    website,                       // hidden anti-bot field (left empty by people)
    at: new Date().toISOString(),
  };
  if (endpoint) {
    // text/plain keeps this a "simple" request (Apps Script can't answer CORS preflights);
    // keepalive lets it finish even if the guest closes the page straight away
    fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(entry), keepalive: true })
      .catch((err) => console.warn('[guest-log] not saved', err));
    return;
  }
  try {
    const saved = JSON.parse(localStorage.getItem('guest-log') || '[]');
    saved.push(entry);
    localStorage.setItem('guest-log', JSON.stringify(saved));
  } catch {}
  console.info('[guest-log] no sheet connected yet:', entry);
}
