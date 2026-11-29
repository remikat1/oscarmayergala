import { parseBusinesses } from './import.js';

const form = document.querySelector('#settings');
const name = document.querySelector('#name');
const email = document.querySelector('#email');
const source = document.querySelector('#source');
const file = document.querySelector('#file');
const status = document.querySelector('#status');
const { settings } = await chrome.storage.local.get('settings');
if (settings) {
  name.value = settings.name;
  email.value = settings.email;
  source.value = settings.source;
}

file.addEventListener('change', async () => {
  if (!file.files.length) return;
  try {
    const contents = await file.files[0].text();
    parseBusinesses(contents, { requireHeader: true });
    source.value = contents;
    status.textContent = 'CSV loaded. Save settings to update the dropdown.';
  } catch (error) {
    status.textContent = error.message;
  } finally {
    file.value = '';
  }
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  try {
    const businesses = parseBusinesses(source.value);
    if (!businesses.length) throw new Error('Add at least one business.');
    await chrome.storage.local.set({
      settings: { name: name.value.trim(), email: email.value.trim(), source: source.value, businesses },
    });
    status.textContent = `Saved ${businesses.length} business entries.`;
  } catch (error) {
    status.textContent = error.message;
  }
});
