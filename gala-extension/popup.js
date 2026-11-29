import { fillRequest } from './fill.js';
import { makeRequest } from './template.js';

const business = document.querySelector('#business');
const preview = document.querySelector('#preview');
const message = document.querySelector('#message');
const sender = document.querySelector('#sender');
const fill = document.querySelector('#fill');
const status = document.querySelector('#status');
const copyButtons = [...document.querySelectorAll('[data-copy]')];
let request;

document.querySelector('#settings').addEventListener('click', () => chrome.runtime.openOptionsPage());

const { settings, selection } = await chrome.storage.local.get(['settings', 'selection']);
const businesses = settings?.businesses ?? [];
const counts = new Map();
for (const { business: label } of businesses) counts.set(label, (counts.get(label) ?? 0) + 1);
for (const [index, entry] of businesses.entries()) {
  const label = counts.get(entry.business) > 1
    ? `${entry.business} · ${[entry.name, entry.email].filter(Boolean).join(' · ') || 'Your details'}`
    : entry.business;
  business.add(new Option(label, index));
}

function showRequest() {
  const entry = business.value === '' ? null : businesses[Number(business.value)];
  const name = entry?.name || settings?.name;
  const email = entry?.email || settings?.email;
  const valid = name && email && /^[^\s@]+@[^\s@]+$/.test(email);
  request = entry && valid ? makeRequest(entry.business, name, email) : null;
  preview.hidden = !request;
  message.value = request?.message ?? '';
  sender.textContent = request ? `${request.name} · ${request.email}` : '';
  fill.disabled = !request;
  for (const button of copyButtons) button.disabled = !request;
  status.textContent = entry && !valid ? 'Add a sender name and valid reply email in Settings or in the imported row.' : '';
}

if (selection) {
  const index = businesses.findIndex((entry) => JSON.stringify(entry) === selection);
  if (index >= 0) business.value = String(index);
}
showRequest();
if (!businesses.length) {
  business.disabled = true;
  status.textContent = 'Open Settings to add your business list and sender details.';
}

business.addEventListener('change', async () => {
  showRequest();
  await chrome.storage.local.set({
    selection: business.value === '' ? null : JSON.stringify(businesses[Number(business.value)]),
  });
});

for (const button of copyButtons) {
  button.addEventListener('click', async () => {
    if (!request) return;
    try {
      await navigator.clipboard.writeText(request[button.dataset.copy]);
      status.textContent = 'Copied to clipboard.';
    } catch {
      status.textContent = 'Clipboard unavailable. Select and copy the text from the preview.';
    }
  });
}

fill.addEventListener('click', async () => {
  if (!request) return;
  fill.disabled = true;
  business.disabled = true;
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!Number.isInteger(tab?.id)) throw new Error('No active tab');
    const [{ result }] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: fillRequest,
      args: [request],
    });
    const labels = { name: 'name', firstName: 'first name', lastName: 'last name', email: 'email', phone: 'phone', subject: 'subject', message: 'message' };
    status.textContent = result.filled.length
      ? `Filled ${result.filled.map((key) => labels[key]).join(', ')}. Review and submit on the page.`
      : result.ambiguous
        ? 'Found multiple possible message fields. Use the copy buttons to fill the intended form.'
        : 'Could not fill this form. Use the copy buttons to paste the request.';
    if (result.skipped.length) {
      status.textContent += ` Check ${result.skipped.map((key) => labels[key]).join(', ')} manually.`;
    }
  } catch {
    status.textContent = 'This page could not be accessed. Use the copy buttons to paste the request.';
  } finally {
    fill.disabled = false;
    business.disabled = false;
  }
});
