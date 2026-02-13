import React, { useCallback, useMemo } from "react";
import ReactFlow, { addEdge, Background, Controls } from "reactflow";
import type { Connection, Edge, Node, NodeChange, EdgeChange } from "reactflow";
import "reactflow/dist/style.css";

import type { TaggedEdgeData } from "../app/types";
import MoveNode from "./nodes/MoveNode";
import NoteNode from "./nodes/NoteNode";
import TaggedEdge from "./edges/TaggedEdge";

export type FlowState = {
  nodes: Node<any>[];
  edges: Edge<TaggedEdgeData>[];
};

type Props = {
  state: FlowState;
  setState: (next: FlowState) => void;
  onSelectNode: (id: string | null) => void;
  onSelectEdge: (id: string | null) => void;
};

function applyNodeChangesLocal(changes: NodeChange[], nodes: Node<any>[]): Node<any>[] {
  let next = nodes;
  for (const c of changes) {
    if (c.type === "position" && "position" in c) {
      next = next.map((n) => (n.id === c.id ? { ...n, position: c.position!, dragging: (c as any).dragging } : n));
    } else if (c.type === "remove") {
      next = next.filter((n) => n.id !== c.id);
    } else if (c.type === "select" && "selected" in c) {
      next = next.map((n) => (n.id === c.id ? { ...n, selected: c.selected } : n));
    } else if (c.type === "dimensions" && "dimensions" in c) {
      next = next.map((n) => (n.id === c.id ? { ...n, width: c.dimensions?.width, height: c.dimensions?.height } : n));
    }
  }
  return next;
}

function applyEdgeChangesLocal(changes: EdgeChange[], edges: Edge<TaggedEdgeData>[]): Edge<TaggedEdgeData>[] {
  let next = edges;
  for (const c of changes) {
    if (c.type === "remove") {
      next = next.filter((e) => e.id !== c.id);
    } else if (c.type === "select" && "selected" in c) {
      next = next.map((e) => (e.id === c.id ? { ...e, selected: c.selected } : e));
    }
  }
  return next;
}

export default function FlowCanvas({ state, setState, onSelectNode, onSelectEdge }: Props) {
  // ★ note を登録
  const nodeTypes = useMemo(() => ({ move: MoveNode, note: NoteNode }), []);
  const edgeTypes = useMemo(() => ({ tagged: TaggedEdge }), []);

  const onNodesChange = useCallback(
    (changes: NodeChange[]) => {
      setState({ ...state, nodes: applyNodeChangesLocal(changes, state.nodes) });
    },
    [state, setState]
  );

  const onEdgesChange = useCallback(
    (changes: EdgeChange[]) => {
      setState({ ...state, edges: applyEdgeChangesLocal(changes, state.edges) });
    },
    [state, setState]
  );

  const onConnect = useCallback(
    (connection: Connection) => {
      const nextEdges = addEdge(
        {
          ...connection,
          type: "tagged",
          data: { edgeTags: [] }
        },
        state.edges
      );
      setState({ ...state, edges: nextEdges });
    },
    [state, setState]
  );

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <ReactFlow
        nodes={state.nodes}
        edges={state.edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={(_, n) => {
          onSelectNode(n.id);
          onSelectEdge(null);
        }}
        onEdgeClick={(_, e) => {
          onSelectEdge(e.id);
          onSelectNode(null);
        }}
        fitView
        snapToGrid
        snapGrid={[16, 16]}
      >
        <Background />
        <Controls />
      </ReactFlow>
    </div>
  );
}
