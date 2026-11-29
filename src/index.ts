import {Parser} from '@json2csv/plainjs';
import fileSaver from 'file-saver';

import {legacyFlatten} from './flatten.ts';

/**
 * @enum
 * @export
 */
export const MIMES = {
  csv: 'text/csv;charset=utf-8',
  json: 'text/json;charset=utf-8',
  txt: 'text/plain',
  rtf: 'application/rtf',
} as const;

/**
 * @enum
 * @export
 */
export const EXTENSIONS = {
  csv: 'csv',
  json: 'json',
  txt: 'txt',
  rtf: 'rtf',
} as const;

/**
 * Exporter class
 *
 * @export
 * @class Exporter
 */
export class Exporter {
  static MIMES = MIMES;

  static EXTENSIONS = EXTENSIONS;

  data: any;

  mimeType: string;

  filename: string;

  extension: string;

  fullFilename: string;

  /**
   *Creates an instance of Exporter.
   * @param {any} data Data to convert
   * @param {string} filename Filename for the resulting file
   * @param {string} extension Extension to use for the file. Use the EXTENSIONS enum as helper
   * @param {string} mimeType MIME expresssion. Use the MIMES enum as helper
   * @memberof Exporter
   */
  constructor(data: any, filename: string, extension: string, mimeType: string) {
    this.data = data;
    this.mimeType = mimeType;
    this.filename = filename;
    this.extension = extension;
    this.fullFilename = `${this.filename}.${this.extension}`;
  }

  /**
   * Converts JSON to CSV
   *
   * @static
   * @param {(object|object[])} json JSON to convert to CSV
   * @returns {string} String representation of a CSV
   * @memberof Exporter
   */
  static convertJSONToCsv(json: object | object[]): string {
    return new Parser({
      delimiter: ';',
      transforms: [legacyFlatten],
    }).parse(json);
  }

  /**
   * Stringifies JSON
   *
   * @static
   * @param {(object|object[])} json JSON to stringify
   * @param {boolean} [pretty=false] Whether to use nice spacing
   * @returns {string} Stringified JSON
   * @memberof Exporter
   */
  static stringifyJSON(json: any, pretty = false): string {
    return pretty === true ? JSON.stringify(json, null, 2) : JSON.stringify(json);
  }

  /**
   * Returns a Blob with the content
   *
   * @private
   * @returns {Blob}
   * @memberof Exporter
   */
  generateBlob(): Blob {
    return new Blob([this.data], {
      type: this.mimeType,
    });
  }

  /**
   * Triggers file download
   *
   * @memberof Exporter
   */
  save(): void {
    const blob = this.generateBlob();
    fileSaver.saveAs(blob, this.fullFilename);
  }

  /**
   * Shortcut to save as JSON
   * Processes JSON directly
   *
   * @param {boolean} [pretty=false] Whether the output should be nicely displayed instead of one line
   * @memberof Exporter
   */
  saveJSON(pretty = false): void {
    this.data = Exporter.stringifyJSON(this.data, pretty);
    this.save();
  }

  /**
   * Shortcut to save as CSV
   * Processes JSON as CSV
   *
   * @memberof Exporter
   */
  saveCSV(): void {
    this.data = Exporter.convertJSONToCsv(this.data);
    this.save();
  }
}

export default Exporter;
