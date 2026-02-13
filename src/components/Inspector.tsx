import React from "react";
import type { CharacterJson, NodeTagId, EdgeTagId, NodeStyle } from "../app/types";
import type { FlowState } from "./FlowCanvas"
import type { Node, Edge } from "reactflow";


type Props = {
  character: CharacterJson | null;
  state: FlowState;
  setState: (next: FlowState) => void;
  selectedNodeId: string | null;
  selectedEdgeId: string | null;
};

function toggle(arr: string[], id: string) {
  return arr.includes(id) ? arr.filter((x) => x !== id) : [...arr, id];
}

const NODE_PRESETS = [
  { id: "red", label: "赤", style: { bg: "#FDE2E2", border: "#E53935", text: "#7A1F10" } },
  { id: "yellow", label: "黄", style: { bg: "#FFF7D6", border: "#FBC02D", text: "#5A3D00" } },
  { id: "green", label: "緑", style: { bg: "#E9FFF1", border: "#43A047", text: "#0B4B27" } },
  { id: "orange", label: "橙", style: { bg: "#FFE9E3", border: "#FB8C00", text: "#5A2C00" } }
] as const;

export default function Inspector({ character, state, setState, selectedNodeId, selectedEdgeId }: Props) {
  if (!character) return <div style={{ padding: 12 }}>Loading…</div>;

  const node = selectedNodeId ? state.nodes.find((n) => n.id === selectedNodeId) : undefined;
  const edge = selectedEdgeId ? state.edges.find((e) => e.id === selectedEdgeId) : undefined;
  function updateNodeStyle(nodeId: string, patch: Partial<NodeStyle>) {
    const nextNodes = state.nodes.map((n) => {
      if (n.id !== nodeId) return n;
      const prev = n.data.style ?? {};
      return { ...n, data: { ...n.data, style: { ...prev, ...patch } } };
    });
    setState({ ...state, nodes: nextNodes });
  }

  function setNodeStyle(nodeId: string, nextStyle: any) {
  const nextNodes = state.nodes.map((n) =>
    n.id !== nodeId ? n : { ...n, data: { ...n.data, style: nextStyle } }
  );
  setState({ ...state, nodes: nextNodes });
}

function patchNodeStyle(nodeId: string, patch: any) {
  const nextNodes = state.nodes.map((n) => {
    if (n.id !== nodeId) return n;
    const prev = n.data.style ?? {};
    return { ...n, data: { ...n.data, style: { ...prev, ...patch } } };
  });
  setState({ ...state, nodes: nextNodes });
}


  function clearNodeStyle(nodeId: string) {
    const nextNodes = state.nodes.map((n) =>
      n.id !== nodeId ? n : { ...n, data: { ...n.data, style: undefined } }
    );
    setState({ ...state, nodes: nextNodes });
  }

  if (!node && !edge) return <div style={{ padding: 12 }}>ノード/線を選択</div>;


  if (node) {
    // ★ noteノード（メモ）
    if (node.type === "note") {
      const text = (node.data as any)?.text ?? "";
      return (
        <div style={{ padding: 12, display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ fontWeight: 800 }}>メモ</div>

          <textarea
            value={text}
            onChange={(e) => {
              const nextNodes = state.nodes.map((n) =>
                n.id === node.id ? ({ ...n, data: { ...(n.data as any), text: e.target.value } }) : n
              );
              setState({ ...state, nodes: nextNodes });
            }}
            rows={10}
            style={{ width: "100%", resize: "vertical" }}
            placeholder="備考、ダメージ、起き攻め、位置、注意点…など自由に"
          />

          <button
            onClick={() => {
              setState({
                ...state,
                nodes: state.nodes.filter((n) => n.id !== node.id),
                edges: state.edges.filter((e) => e.source !== node.id && e.target !== node.id)
              });
            }}
          >
            このメモを削除
          </button>
        </div>
      );
    }

  // ↓ここから下は move ノードの既存処理（タグ等）
  const tags = node.data.nodeTags ?? [];
  return (
      <div style={{ padding: 12, display: "flex", flexDirection: "column", gap: 10 }}>
        <div style={{ fontWeight: 800 }}>{node.data.label}</div>

                <div style={{ fontSize: 12, opacity: 0.8 }}>色プリセット</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {NODE_PRESETS.map((p) => (
            <button
              key={p.id}
              onClick={() => setNodeStyle(node.id, p.style)}
              style={{ display: "flex", alignItems: "center", gap: 6 }}
            >
              <span
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: 999,
                  background: p.style.border,
                  display: "inline-block"
                }}
              />
              {p.label}
            </button>
          ))}

          <button onClick={() => setNodeStyle(node.id, undefined)}>色リセット</button>
        </div>

        <div style={{ fontSize: 12, opacity: 0.8 }}>ノードタグ</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {character.nodeTagDefs.map((t) => (
            <button
              key={t.id}
              onClick={() => {
                const nextNodes = state.nodes.map((n) =>
                  n.id === node.id
                    ? ({ ...n, data: { ...n.data, nodeTags: toggle(tags, t.id as NodeTagId) } })
                    : n
                );
                setState({ ...state, nodes: nextNodes });
              }}
            >
              {tags.includes(t.id) ? "✓ " : ""}{t.label}
            </button>
          ))}
        </div>

                <div style={{ fontSize: 12, opacity: 0.8, marginTop: 8 }}>色</div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, alignItems: "center" }}>
          <label style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
            背景
            <input
              type="color"
              value={node.data.style?.bg ?? "#ffffff"}
              onChange={(e) => updateNodeStyle(node.id, { bg: e.target.value })}
            />
          </label>

          <label style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
            枠
            <input
              type="color"
              value={node.data.style?.border ?? "#111111"}
              onChange={(e) => updateNodeStyle(node.id, { border: e.target.value })}
            />
          </label>

          <label style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
            文字
            <input
              type="color"
              value={node.data.style?.text ?? "#111111"}
              onChange={(e) => updateNodeStyle(node.id, { text: e.target.value })}
            />
          </label>

          <button onClick={() => clearNodeStyle(node.id)}>色をリセット</button>
        </div>


        <button
          onClick={() => {
            setState({ ...state, nodes: state.nodes.filter((n) => n.id !== node.id), edges: state.edges.filter((e) => e.source !== node.id && e.target !== node.id) });
          }}
        >
          このノードを削除
        </button>
      </div>
    );
  }

  // edge
  const edgeTags = edge!.data?.edgeTags ?? [];
  return (
    <div style={{ padding: 12, display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ fontWeight: 800 }}>接続条件</div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
        {character.edgeTagDefs.map((t) => (
          <button
            key={t.id}
            onClick={() => {
              const nextEdges = state.edges.map((e) =>
                e.id === edge!.id
                  ? ({ ...e, data: { ...(e.data ?? { edgeTags: [] }), edgeTags: toggle(edgeTags, t.id as EdgeTagId) } })
                  : e
              );
              setState({ ...state, edges: nextEdges });
            }}
          >
            {edgeTags.includes(t.id) ? "✓ " : ""}{t.label}
          </button>
        ))}
      </div>

      <button
        onClick={() => setState({ ...state, edges: state.edges.filter((e) => e.id !== edge!.id) })}
      >
        この線を削除
      </button>
    </div>
  );
}
