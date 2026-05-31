export class Topology {
  constructor() {
    this.nodes = new Map();
    this.edges = new Map();
  }

  addNode(id, processor) {
    this.nodes.set(id, {
      id,
      processor,
      inputs: [],
      outputs: []
    });
  }

  addEdge(fromId, toId) {
    if (!this.edges.has(fromId)) {
      this.edges.set(fromId, []);
    }

    this.edges.get(fromId).push(toId);

    const fromNode = this.nodes.get(fromId);
    const toNode = this.nodes.get(toId);

    if (fromNode) {
      fromNode.outputs.push(toId);
    }

    if (toNode) {
      toNode.inputs.push(fromId);
    }
  }

  getNode(id) {
    return this.nodes.get(id);
  }

  getDownstream(id) {
    return this.edges.get(id) || [];
  }

  getUpstream(id) {
    const upstream = [];

    for (const [fromId, toIds] of this.edges.entries()) {
      if (toIds.includes(id)) {
        upstream.push(fromId);
      }
    }

    return upstream;
  }

  topologicalSort() {
    const visited = new Set();
    const result = [];

    const visit = (id) => {
      if (visited.has(id)) {
        return;
      }

      visited.add(id);

      const downstream = this.getDownstream(id);
      for (const downstreamId of downstream) {
        visit(downstreamId);
      }

      result.unshift(id);
    };

    for (const id of this.nodes.keys()) {
      visit(id);
    }

    return result;
  }

  getSources() {
    const sources = [];

    for (const [id, node] of this.nodes.entries()) {
      if (node.inputs.length === 0) {
        sources.push(id);
      }
    }

    return sources;
  }

  getSinks() {
    const sinks = [];

    for (const [id, node] of this.nodes.entries()) {
      if (node.outputs.length === 0) {
        sinks.push(id);
      }
    }

    return sinks;
  }

  validate() {
    const errors = [];

    for (const [id, node] of this.nodes.entries()) {
      for (const outputId of node.outputs) {
        if (!this.nodes.has(outputId)) {
          errors.push(`Node ${id} references non-existent output ${outputId}`);
        }
      }
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }
}
