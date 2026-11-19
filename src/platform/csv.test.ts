import { describe, expect, it } from 'bun:test';

import { csvFileName, escapeCsvField, toCsv } from './csv';

describe('escapeCsvField', () => {
  it('quotes a field with quotes, commas and a newline and writes the newline as CRLF', () => {
    expect(escapeCsvField('He said "hi", then\nleft')).toBe('"He said ""hi"", then\r\nleft"');
  });

  it('leaves a plain field unquoted', () => {
    expect(escapeCsvField('plain title')).toBe('plain title');
  });

  it('writes empty values as empty fields', () => {
    expect(escapeCsvField(null)).toBe('');
    expect(escapeCsvField(undefined)).toBe('');
    expect(escapeCsvField('')).toBe('');
  });

  it('prefixes text that starts with a formula character', () => {
    expect(escapeCsvField('=SUM(A1)')).toBe('\'=SUM(A1)');
    expect(escapeCsvField('+1')).toBe('\'+1');
    expect(escapeCsvField('-x')).toBe('\'-x');
    expect(escapeCsvField('@cmd')).toBe('\'@cmd');
  });

  it('prefixes text that starts with a tab or a carriage return', () => {
    expect(escapeCsvField('\t=1+1')).toBe('\'\t=1+1');
    expect(escapeCsvField('\r=1+1')).toBe('"\'\r\n=1+1"');
  });

  it('quotes a prefixed formula that also holds a comma', () => {
    expect(escapeCsvField('=A1,B1')).toBe('"\'=A1,B1"');
  });

  it('writes numbers raw, negative numbers without a prefix', () => {
    expect(escapeCsvField(-12.5)).toBe('-12.5');
    expect(escapeCsvField(1234567)).toBe('1234567');
    expect(escapeCsvField(Number.NaN)).toBe('');
  });
});

describe('toCsv', () => {
  it('writes a header and rows separated by CRLF, ending with CRLF', () => {
    const rows = [{ title: 'a,b', views: 10 }, { title: 'c', views: 0 }];
    const csv = toCsv(rows, [
      { header: 'Title', value: row => row.title },
      { header: 'Views', value: row => row.views },
    ]);
    expect(csv).toBe('Title,Views\r\n"a,b",10\r\nc,0\r\n');
  });
});

describe('csvFileName', () => {
  it('names the file after the view and the range', () => {
    expect(csvFileName({ view: 'posts', from: '2026-08-01', to: '2026-08-30' })).toBe('content-pulse-posts-2026-08-01-2026-08-30.csv');
  });
});
