import { describe, expect, it } from 'bun:test';

import { escapeCsvField, toCsv } from './csv';

function parseCsv(text: string): string[][] {
  const records: string[][] = [];
  let record: string[] = [];
  let field = '';
  let quoted = false;
  for (let index = 0; index < text.length; index++) {
    const char = text[index];
    if (quoted) {
      if (char === '"' && text[index + 1] === '"') {
        field += '"';
        index++;
      }
      else if (char === '"') {
        quoted = false;
      }
      else {
        field += char;
      }
    }
    else if (char === '"') {
      quoted = true;
    }
    else if (char === ',') {
      record.push(field);
      field = '';
    }
    else if (char === '\r' && text[index + 1] === '\n') {
      record.push(field);
      records.push(record);
      record = [];
      field = '';
      index++;
    }
    else {
      field += char;
    }
  }
  return records;
}

describe('escapeCsvField edge cases', () => {
  it('writes booleans as true and false', () => {
    expect(escapeCsvField(true)).toBe('true');
    expect(escapeCsvField(false)).toBe('false');
  });

  it('writes NaN and infinite numbers as empty fields', () => {
    expect(escapeCsvField(Number.NaN)).toBe('');
    expect(escapeCsvField(Number.POSITIVE_INFINITY)).toBe('');
    expect(escapeCsvField(Number.NEGATIVE_INFINITY)).toBe('');
  });

  it('writes a lone carriage return and a lone line feed as CRLF inside quotes', () => {
    expect(escapeCsvField('a\rb')).toBe('"a\r\nb"');
    expect(escapeCsvField('a\nb')).toBe('"a\r\nb"');
    expect(escapeCsvField('a\r\nb')).toBe('"a\r\nb"');
  });

  it('doubles every quote and quotes a field that is only a quote', () => {
    expect(escapeCsvField('"')).toBe('""""');
    expect(escapeCsvField('""')).toBe('""""""');
  });

  it('keeps a quote in the middle of a field intact after parsing', () => {
    expect(parseCsv(`${escapeCsvField('5" screen')}\r\n`)).toEqual([['5" screen']]);
  });

  it('prefixes a formula start and still quotes it when it holds a comma or a newline', () => {
    expect(escapeCsvField('=A1,B1')).toBe('"\'=A1,B1"');
    expect(escapeCsvField('@a\nb')).toBe('"\'@a\r\nb"');
  });

  it('does not prefix a number or a text that merely holds a formula character', () => {
    expect(escapeCsvField(-5)).toBe('-5');
    expect(escapeCsvField('a=b')).toBe('a=b');
    expect(escapeCsvField('50% - off')).toBe('50% - off');
  });

  it('keeps leading and trailing spaces and unicode untouched', () => {
    expect(escapeCsvField('  padded  ')).toBe('  padded  ');
    expect(escapeCsvField('Café 日本 🎬')).toBe('Café 日本 🎬');
  });
});

describe('toCsv edge cases', () => {
  interface Row {
    title: string
    views: number | null
    note: string | undefined
  }

  const columns = [
    { header: 'Title', value: (row: Row) => row.title },
    { header: 'Views', value: (row: Row) => row.views },
    { header: 'Note, with comma', value: (row: Row) => row.note },
  ];

  it('writes only the header for no rows', () => {
    expect(toCsv([], columns)).toBe('Title,Views,"Note, with comma"\r\n');
  });

  it('escapes a header like a field', () => {
    expect(toCsv([], [{ header: '=Total', value: () => 1 }])).toBe('\'=Total\r\n');
  });

  it('writes a row of only empty values as bare commas', () => {
    expect(toCsv([{ title: '', views: null, note: undefined }], columns)).toBe('Title,Views,"Note, with comma"\r\n,,\r\n');
  });

  it('round-trips hostile titles through a strict RFC 4180 reader', () => {
    const titles = ['plain', 'with, comma', 'with "quotes"', 'two\r\nlines', 'one\nline', 'one\rline', '"', ',', ' ', '', 'end,', ',start', 'a""b'];
    const rows: Row[] = titles.map((title, index) => ({ title, views: index, note: `n${index}` }));
    const parsed = parseCsv(toCsv(rows, columns));
    expect(parsed.length).toBe(titles.length + 1);
    expect(parsed.every(record => record.length === 3)).toBe(true);
    const expected = titles.map(title => title.replace(/\r\n|\r|\n/g, '\r\n'));
    expect(parsed.slice(1).map(record => record[0])).toEqual(expected);
    expect(parsed.slice(1).map(record => record[1])).toEqual(titles.map((_, index) => String(index)));
  });

  it('ends every record, the last one too, with CRLF and never uses a bare line feed outside quotes', () => {
    const csv = toCsv([{ title: 'a', views: 1, note: 'b' }, { title: 'c', views: 2, note: 'd' }], columns);
    expect(csv.endsWith('\r\n')).toBe(true);
    expect(csv.replace(/\r\n/g, '').includes('\n')).toBe(false);
    expect(csv.split('\r\n').length).toBe(4);
  });
});
