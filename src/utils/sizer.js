export class Sizer {
  static size(obj) {
    const str = JSON.stringify(obj);
    return new Blob([str]).size;
  }

  static estimateMemory(obj) {
    let bytes = 0;

    const calculate = (value) => {
      if (value === null || value === undefined) {
        return 4;
      }

      switch (typeof value) {
        case 'boolean':
          return 4;
        case 'number':
          return 8;
        case 'string':
          return value.length * 2;
        case 'object':
          if (Array.isArray(value)) {
            return value.reduce((acc, item) => acc + calculate(item), 0);
          }
          return Object.entries(value).reduce((acc, [key, val]) =>
            acc + key.length * 2 + calculate(val), 0
          );
        default:
          return 0;
      }
    };

    return calculate(obj);
  }
}
