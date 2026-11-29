import fileSaver from 'file-saver';
import {afterEach, describe, expect, it, vi} from 'vite-plus/test';

import Exporter, {EXTENSIONS, Exporter as NamedExporter, MIMES} from '../src/index.ts';
import {cases} from './fixtures/cases.ts';
import expected from './fixtures/json2csv-v4.json' with {type: 'json'};

vi.mock('file-saver', () => ({
  default: {saveAs: vi.fn()},
}));

const saveAs = vi.mocked(fileSaver.saveAs);

async function lastSaved(): Promise<{blob: Blob; text: string; filename: string}> {
  const [blob, filename] = saveAs.mock.lastCall as [Blob, string];
  return {blob, text: await blob.text(), filename};
}

afterEach(() => {
  saveAs.mockClear();
});

describe('exports', () => {
  it('exposes the class as default and named export', () => {
    expect(NamedExporter).toBe(Exporter);
  });

  it('keeps MIMES and EXTENSIONS as statics and named exports', () => {
    expect(Exporter.MIMES).toBe(MIMES);
    expect(Exporter.EXTENSIONS).toBe(EXTENSIONS);
    expect(MIMES).toStrictEqual({
      csv: 'text/csv;charset=utf-8',
      json: 'text/json;charset=utf-8',
      txt: 'text/plain',
      rtf: 'application/rtf',
    });
    expect(EXTENSIONS).toStrictEqual({csv: 'csv', json: 'json', txt: 'txt', rtf: 'rtf'});
  });
});

describe('constructor', () => {
  it('stores its arguments and builds the full filename', () => {
    const exporter = new Exporter('hello', 'report', EXTENSIONS.txt, MIMES.txt);

    expect(exporter).toMatchObject({
      data: 'hello',
      filename: 'report',
      extension: 'txt',
      mimeType: 'text/plain',
      fullFilename: 'report.txt',
    });
  });
});

describe('convertJSONToCsv', () => {
  it.each(Object.keys(expected))('matches json2csv 4 output: %s', (name) => {
    expect(Exporter.convertJSONToCsv(cases[name] as object)).toBe(
      expected[name as keyof typeof expected],
    );
  });

  it('throws on an empty array, like json2csv 4', () => {
    expect(() => Exporter.convertJSONToCsv([])).toThrow(
      'Data should not be empty or the "fields" option should be included',
    );
  });

  it('does not mutate the input', () => {
    const input = [{a: {b: 1}}];
    Exporter.convertJSONToCsv(input);
    expect(input).toStrictEqual([{a: {b: 1}}]);
  });
});

describe('stringifyJSON', () => {
  const data = {a: 1, b: [1, 2]};

  it('stringifies on one line by default', () => {
    expect(Exporter.stringifyJSON(data)).toBe('{"a":1,"b":[1,2]}');
  });

  it('pretty prints with two spaces', () => {
    expect(Exporter.stringifyJSON(data, true)).toBe(JSON.stringify(data, null, 2));
  });

  it('only pretty prints when pretty is exactly true', () => {
    expect(Exporter.stringifyJSON(data, 1 as unknown as boolean)).toBe('{"a":1,"b":[1,2]}');
  });
});

describe('generateBlob', () => {
  it('creates a blob with the data and MIME type', async () => {
    const blob = new Exporter('some text', 'file', 'txt', MIMES.txt).generateBlob();

    expect(blob).toBeInstanceOf(Blob);
    expect(blob.type).toBe('text/plain');
    expect(await blob.text()).toBe('some text');
  });
});

describe('save', () => {
  it('saves the raw data with the full filename', async () => {
    new Exporter('{\\rtf1}', 'doc', EXTENSIONS.rtf, MIMES.rtf).save();

    expect(saveAs).toHaveBeenCalledTimes(1);
    const {blob, text, filename} = await lastSaved();
    expect(filename).toBe('doc.rtf');
    expect(blob.type).toBe('application/rtf');
    expect(text).toBe('{\\rtf1}');
  });

  it('saveJSON stringifies the data before saving', async () => {
    const exporter = new Exporter({a: 1}, 'data', EXTENSIONS.json, MIMES.json);
    exporter.saveJSON();

    const {blob, text, filename} = await lastSaved();
    expect(filename).toBe('data.json');
    expect(blob.type).toBe('text/json;charset=utf-8');
    expect(text).toBe('{"a":1}');
    expect(exporter.data).toBe('{"a":1}');
  });

  it('saveJSON supports pretty output', async () => {
    new Exporter({a: 1}, 'data', EXTENSIONS.json, MIMES.json).saveJSON(true);

    expect((await lastSaved()).text).toBe('{\n  "a": 1\n}');
  });

  it('saveCSV converts the data to CSV before saving', async () => {
    const exporter = new Exporter(
      [{name: 'Ana', address: {city: 'Madrid'}}],
      'people',
      EXTENSIONS.csv,
      MIMES.csv,
    );
    exporter.saveCSV();

    const {blob, text, filename} = await lastSaved();
    expect(filename).toBe('people.csv');
    expect(blob.type).toBe('text/csv;charset=utf-8');
    expect(text).toBe('"name";"address.city"\n"Ana";"Madrid"');
  });
});
