import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { PORTFOLIO_DATASET } from "@/content/portfolio";
import {
  buildPublicJourneyGraph,
  JourneyGraphValidationError,
} from "@/lib/journey/buildGraph";

describe("buildPublicJourneyGraph", () => {
  it("Test 10: rejects missing graph references", () => {
    const broken = structuredClone(PORTFOLIO_DATASET);
    broken.journeyEdges.push({
      id: "edge-dangling-node",
      sourceId: "proj-sih-team-catalyst",
      targetId: "skill-non-existent",
      relation: "USES",
    });

    assert.throws(
      () => buildPublicJourneyGraph(broken),
      (err: unknown) =>
        err instanceof JourneyGraphValidationError &&
        err.issues.some((issue) =>
          issue.includes('Missing target node reference "skill-non-existent"')
        )
    );
  });

  it("Test 11: rejects duplicate node and edge IDs", () => {
    const duplicateNodeDataset = structuredClone(PORTFOLIO_DATASET);
    duplicateNodeDataset.skills.push({
      ...duplicateNodeDataset.skills[0]!,
    });

    assert.throws(
      () => buildPublicJourneyGraph(duplicateNodeDataset),
      (err: unknown) =>
        err instanceof JourneyGraphValidationError &&
        err.issues.some((issue) => issue.includes("Duplicate node identifier"))
    );

    const duplicateEdgeDataset = structuredClone(PORTFOLIO_DATASET);
    duplicateEdgeDataset.journeyEdges.push(
      {
        id: "edge-custom-dup",
        sourceId: "proj-sih-team-catalyst",
        targetId: "skill-react",
        relation: "USES",
      },
      {
        id: "edge-custom-dup",
        sourceId: "proj-sih-team-catalyst",
        targetId: "skill-nodejs",
        relation: "USES",
      }
    );

    assert.throws(
      () => buildPublicJourneyGraph(duplicateEdgeDataset),
      (err: unknown) =>
        err instanceof JourneyGraphValidationError &&
        err.issues.some((issue) =>
          issue.includes('Duplicate edge identifier "edge-custom-dup"')
        )
    );
  });

  it("Test 12: builds a deterministic graph with expected evidence-backed edges", () => {
    const first = buildPublicJourneyGraph(PORTFOLIO_DATASET);
    const second = buildPublicJourneyGraph(PORTFOLIO_DATASET);

    assert.deepEqual(first, second);

    const edgePairs = first.edges.map(
      (e) => `${e.sourceId}:${e.relation}:${e.targetId}`
    );

    assert.ok(edgePairs.includes("proj-sih-team-catalyst:USES:skill-react"));
    assert.ok(edgePairs.includes("proj-sih-team-catalyst:USES:skill-nodejs"));
    assert.ok(edgePairs.includes("proj-sih-team-catalyst:USES:skill-mongodb"));
    assert.ok(
      edgePairs.includes(
        "proj-sih-team-catalyst:ASSOCIATED_WITH:comp-smart-india-hackathon"
      )
    );
    assert.ok(
      edgePairs.includes("comp-toggle-wars:ASSOCIATED_WITH:proj-applyflow")
    );

    // Accessible index exposes matching node connections for non-visual traversal.
    const sihAccessible = first.accessibleIndex.find(
      (item) => item.id === "proj-sih-team-catalyst"
    );
    assert.ok(sihAccessible);
    assert.ok(
      sihAccessible.connections.some(
        (conn) =>
          conn.peerId === "comp-smart-india-hackathon" &&
          conn.relation === "ASSOCIATED_WITH"
      )
    );
  });

  it("Test 13: excludes draft and pending nodes from public graph data", () => {
    const graph = buildPublicJourneyGraph(PORTFOLIO_DATASET);
    const nodeIds = new Set(graph.nodes.map((n) => n.id));

    assert.equal(nodeIds.has("proj-unwritten-atlas"), false);
    assert.equal(nodeIds.has("comp-hax-baby"), false);
    assert.equal(nodeIds.has("comp-codequezt"), false);
    assert.equal(nodeIds.has("comp-unsaidtalks"), false);
    assert.equal(graph.summary.excludedDraftOrPendingCount, 4);

    // Verify no edges reference any excluded node.
    for (const edge of graph.edges) {
      assert.ok(nodeIds.has(edge.sourceId));
      assert.ok(nodeIds.has(edge.targetId));
    }
  });
});
