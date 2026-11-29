// Inputs used to generate json2csv-v4.json with json2csv@4.5.4 and the options
// data-exporter@2.1.0 used: parse(input, {flatten: true, delimiter: ';'})
export const cases: Record<string, unknown> = {
  flat: [
    {a: 1, b: 'x'},
    {a: 2, b: 'y'},
  ],
  single: {name: 'Alice', age: 30},
  nested: [
    {id: 1, user: {name: 'Bob', address: {city: 'Madrid', zip: '28001'}}},
    {id: 2, user: {name: 'Eve', address: {city: 'Paris'}}},
  ],
  arrays: [{id: 1, tags: ['a', 'b'], list: [{x: 1}]}],
  quotes: [{text: 'He said "hi"', semi: 'a;b', comma: 'a,b', nl: 'line1\nline2'}],
  missing: [{a: 1, b: 2}, {a: 3}, {c: 4}],
  types: [{t: true, f: false, n: null, u: undefined, z: 0, neg: -1.5, s: '', d: new Date(0)}],
  unicode: [{name: 'José', emoji: '😀', jp: '日本'}],
  emptyObj: [{a: {}, b: []}],
  numStrKeys: [{1: 'one', 'key with space': 'v'}],
  emptyObject: {},
};
