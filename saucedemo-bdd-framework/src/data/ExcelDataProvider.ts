import ExcelJS from 'exceljs';
import { env } from '../config/env';
import { DataProvider, DataRecord } from './DataProvider';

/** Reads rows from an .xlsx file. Each sheet is a dataset, row 1 holds the column names. */
export class ExcelDataProvider implements DataProvider {
  readonly name = 'excel' as const;
  private workbook?: ExcelJS.Workbook;

  constructor(private readonly filePath: string = env.excelPath) {}

  private async load(): Promise<ExcelJS.Workbook> {
    if (!this.workbook) {
      const wb = new ExcelJS.Workbook();
      await wb.xlsx.readFile(this.filePath);
      this.workbook = wb;
    }
    return this.workbook;
  }

  async getRecord(dataset: string, key: string): Promise<DataRecord> {
    const sheet = (await this.load()).getWorksheet(dataset);
    if (!sheet) {
      throw new Error(`Excel: sheet "${dataset}" not found in ${this.filePath}`);
    }

    const headers = (sheet.getRow(1).values as ExcelJS.CellValue[]).slice(1).map((h) => String(h ?? '').trim());
    const keyColumn = headers.indexOf('key') + 1;
    if (keyColumn === 0) {
      throw new Error(`Excel: sheet "${dataset}" has no "key" column`);
    }

    for (let r = 2; r <= sheet.rowCount; r++) {
      const row = sheet.getRow(r);
      if (String(row.getCell(keyColumn).value ?? '').trim() !== key) continue;

      const record: DataRecord = {};
      headers.forEach((header, i) => {
        record[header] = String(row.getCell(i + 1).value ?? '');
      });
      return record;
    }
    throw new Error(`Excel: no record with key "${key}" in sheet "${dataset}"`);
  }

  async dispose(): Promise<void> {
    this.workbook = undefined;
  }
}
