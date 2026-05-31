export class Serializer {
  static serialize(data, format = 'json') {
    switch (format) {
      case 'json':
        return JSON.stringify(data);
      case 'msgpack':
        return this.msgpackSerialize(data);
      case 'avro':
        return this.avroSerialize(data);
      default:
        return JSON.stringify(data);
    }
  }

  static deserialize(data, format = 'json') {
    switch (format) {
      case 'json':
        return JSON.parse(data);
      case 'msgpack':
        return this.msgpackDeserialize(data);
      case 'avro':
        return this.avroDeserialize(data);
      default:
        return JSON.parse(data);
    }
  }

  static msgpackSerialize(data) {
    return JSON.stringify(data);
  }

  static msgpackDeserialize(data) {
    return JSON.parse(data);
  }

  static avroSerialize(data) {
    return JSON.stringify(data);
  }

  static avroDeserialize(data) {
    return JSON.parse(data);
  }
}
