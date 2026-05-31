export class Tokenizer {
  constructor(options = {}) {
    this.delimiter = options.delimiter || ' ';
    this.lowercase = options.lowercase !== false;
    this.removeStopwords = options.removeStopwords || false;
    this.stopwords = new Set(['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for']);
  }

  tokenize(text) {
    if (!text) {
      return [];
    }

    let tokens = text.split(this.delimiter);

    if (this.lowercase) {
      tokens = tokens.map(t => t.toLowerCase());
    }

    if (this.removeStopwords) {
      tokens = tokens.filter(t => !this.stopwords.has(t));
    }

    return tokens.filter(t => t.length > 0);
  }

  detokenize(tokens) {
    return tokens.join(this.delimiter);
  }
}
