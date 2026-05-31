export class Zipper {
  zip(arrays) {
    if (arrays.length === 0) {
      return [];
    }

    const maxLength = Math.max(...arrays.map(arr => arr.length));
    const result = [];

    for (let i = 0; i < maxLength; i++) {
      const tuple = arrays.map(arr => arr[i]);
      result.push(tuple);
    }

    return result;
  }

  unzip(tuples) {
    if (tuples.length === 0) {
      return [];
    }

    const arrays = [];
    const length = tuples[0].length;

    for (let i = 0; i < length; i++) {
      arrays.push(tuples.map(tuple => tuple[i]));
    }

    return arrays;
  }
}
