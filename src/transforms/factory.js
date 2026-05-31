import { MapTransform } from './map.js';
import { FilterTransform } from './filter.js';
import { AggregateTransform } from './aggregate.js';

export class TransformFactory {
  static create(type, config) {
    switch (type) {
      case 'map':
        return new MapTransform(config);
      case 'filter':
        return new FilterTransform(config);
      case 'aggregate':
        return new AggregateTransform(config);
      default:
        throw new Error(`Unknown transform type: ${type}`);
    }
  }
}
