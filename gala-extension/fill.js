export function fillRequest(request) {
  // Chrome serializes this function into the active page.
  const nameParts = request.name.trim().split(/\s+/);
  const values = {
    ...request,
    firstName: nameParts[0],
    lastName: nameParts.slice(1).join(' '),
  };
  const patterns = {
    firstName: /\b(first|given)\s*name\b/,
    lastName: /\b(last|family)\s*name\b|\bsurname\b/,
    email: /\be\s*mail\b/,
    phone: /\b(phone|telephone|mobile|cell phone)\b/,
    subject: /\bsubject\b/,
    message: /\b(message|comments?|inquiry|enquiry|details|description)\b|how can we help|tell us/,
    name: /^(?:(?:your|full|contact|sender) )?name$/,
  };

  function identify(field) {
    const label = [
      ...Array.from(field.labels ?? [], (element) => element.textContent),
      field.getAttribute('aria-label'),
      ...((field.getAttribute('aria-labelledby') ?? '').split(/\s+/)
        .map((id) => document.getElementById(id)?.textContent)),
      field.placeholder, field.name, field.id,
    ].filter(Boolean).map((text) => text.replace(/([a-z])([A-Z])/g, '$1 $2')
      .toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim());

    if (label.some((text) => /\b(confirm|repeat|retype|verify|search|newsletter|fax|extension)\b/.test(text))) return null;
    if (field.type === 'email') return 'email';
    if (field.type === 'tel') return 'phone';
    const autocomplete = field.autocomplete?.split(/\s+/).at(-1);
    const standard = { 'given-name': 'firstName', 'family-name': 'lastName', name: 'name', email: 'email', tel: 'phone', 'tel-national': 'phone' };
    if (Object.hasOwn(standard, autocomplete)) return standard[autocomplete];
    for (const [key, pattern] of Object.entries(patterns)) {
      if (label.some((text) => pattern.test(text))) return key;
    }
    return null;
  }

  const groups = new Map();
  for (const field of document.querySelectorAll('input, textarea')) {
    if (!['text', 'email', 'tel', 'textarea'].includes(field.type) ||
        field.matches(':disabled,[readonly]') || !field.getClientRects().length ||
        getComputedStyle(field).visibility !== 'visible') continue;
    const key = identify(field);
    if (!key) continue;
    const group = field.form ?? field.closest('[role="form"]') ?? document;
    if (group === document && key !== 'message') continue;
    if (!groups.has(group)) groups.set(group, new Map());
    const fields = groups.get(group);
    fields.set(key, [...(fields.get(key) ?? []), field]);
  }

  const candidates = [...groups.values()].filter((fields) => fields.has('message'));
  if (candidates.length !== 1 || candidates[0].get('message').length !== 1) {
    return { filled: [], skipped: [], ambiguous: candidates.length > 0 };
  }

  const filled = [];
  const skipped = [];
  const fields = candidates[0];
  for (const [key, matches] of fields) {
    const [field] = matches;
    const value = values[key];
    if (!value || matches.length !== 1 || field.value.trim() ||
        (field.maxLength >= 0 && value.length > field.maxLength) ||
        (key === 'message' && field.type !== 'textarea')) {
      if (value) skipped.push(key);
      continue;
    }
    const prototype = field instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(prototype, 'value').set.call(field, value);
    field.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    field.dispatchEvent(new Event('change', { bubbles: true }));
    if (field.value === value) filled.push(key);
    else skipped.push(key);
  }
  return { filled, skipped, ambiguous: false };
}
