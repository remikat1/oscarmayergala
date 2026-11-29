function readRows(source, delimiter) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  for (let index = 0; index < source.length; index++) {
    const character = source[index];
    if (character === '"' && quoted && source[index + 1] === '"') {
      field += '"';
      index++;
    } else if (character === '"' && (quoted || field === '')) {
      quoted = !quoted;
    } else if (!quoted && (character === delimiter || character === '\n')) {
      row.push(field.trim());
      field = '';
      if (character === '\n') {
        rows.push(row);
        row = [];
      }
    } else {
      field += character;
    }
  }
  if (quoted) throw new Error('An imported cell has an unclosed quotation mark.');
  rows.push([...row, field.trim()]);
  return rows.filter((cells) => cells.some(Boolean));
}

export function parseBusinesses(source, { requireHeader = false } = {}) {
  const normalized = source.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const heading = normalized.split('\n').find((line) => line.trim()) ?? '';
  const delimiter = heading.includes('\t') ? '\t' : ',';
  const headers = readRows(heading, delimiter)[0]?.map((value) => value.toLowerCase()) ?? [];
  const businessIndex = headers.indexOf('name of business');

  let entries;
  if (businessIndex < 0) {
    if (requireHeader || heading.includes('\t')) {
      throw new Error('Include the Name of Business column header.');
    }
    entries = normalized.split('\n').map((line) => ({ business: line.trim(), name: '', email: '' }));
  } else {
    const nameIndex = headers.indexOf('responsible person');
    const emailIndex = headers.indexOf('cc');
    entries = readRows(normalized, delimiter).slice(1).map((row) => ({
      business: row[businessIndex],
      name: row[nameIndex] ?? '',
      email: row[emailIndex] ?? '',
    }));
  }

  return [...new Map(entries.filter(({ business }) => business).map((entry) => [
    JSON.stringify([entry.business.toLowerCase(), entry.name, entry.email]), entry,
  ])).values()].sort((left, right) => left.business.localeCompare(right.business));
}
