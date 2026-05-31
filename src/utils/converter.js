export class Converter {
  static toJson(record) {
    return JSON.stringify(record);
  }

  static fromJson(data) {
    return JSON.parse(data);
  }

  static toCsv(records, headers) {
    if (records.length === 0) {
      return '';
    }

    const cols = headers || Object.keys(records[0]);
    const rows = [cols.join(',')];

    for (const record of records) {
      const values = cols.map(col => {
        const value = record[col];
        return typeof value === 'string' && value.includes(',')
          ? `"${value}"`
          : value;
      });
      rows.push(values.join(','));
    }

    return rows.join('\n');
  }

  static fromCsv(data) {
    const lines = data.split('\n').filter(line => line.trim());

    if (lines.length === 0) {
      return [];
    }

    const headers = lines[0].split(',');
    const records = [];

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',');
      const record = {};

      for (let j = 0; j < headers.length; j++) {
        record[headers[j]] = values[j];
      }

      records.push(record);
    }

    return records;
  }

  static toXml(record, rootTag = 'record') {
    const entries = Object.entries(record);
    const fields = entries.map(([key, value]) =>
      `  <${key}>${value}</${key}>`
    ).join('\n');

    return `<${rootTag}>\n${fields}\n</${rootTag}>`;
  }
}
