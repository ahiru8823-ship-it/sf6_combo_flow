// src/App.tsx
import React from "react";
import type { Node, Edge } from "reactflow";

import type { CharacterJson, MoveNodeData, TaggedEdgeData } from "./app/types";
import { decodeState, encodeState } from "./app/codec";
import { loadLocal, saveLocal, clearLocal } from "./app/storage";

import FlowCanvas from "./components/FlowCanvas";
import type { FlowState } from "./components/FlowCanvas";
import Palette from "./components/Palette";
import Inspector from "./components/Inspector";
import JsonBuilder from "./components/JsonBuilder";

// ざっくり一意ID（十分）
function uid() {
  return Math.random().toString(36).slice(2, 10);
}

const emptyState: FlowState = { nodes: [], edges: [] };

export default function App() {
  // 画面モード（フロー / JSON生成）
  const [mode, setMode] = React.useState<"flow" | "builder">("flow");

  // キャラJSON（public/ryu.json）
  const [character, setCharacter] = React.useState<CharacterJson | null>(null);

  // 選択状態
  const [selectedNodeId, setSelectedNodeId] = React.useState<string | null>(null);
  const [selectedEdgeId, setSelectedEdgeId] = React.useState<string | null>(null);

  // フロー本体
const [flow, setFlow] = React.useState<FlowState>(() => {
  const hash = location.hash?.startsWith("#") ? location.hash.slice(1) : "";
  if (hash) {
    const decoded = decodeState(hash) as unknown;
    if (
      decoded &&
      typeof decoded === "object" &&
      "nodes" in (decoded as any) &&
      "edges" in (decoded as any)
    ) {
      return decoded as FlowState;
    }
  }

  const local = loadLocal() as unknown;
  if (
    local &&
    typeof local === "object" &&
    "nodes" in (local as any) &&
    "edges" in (local as any)
  ) {
    return local as FlowState;
  }

  return emptyState;
});

  // キャラJSON読み込み
  React.useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}ryu.json`)
      .then((r) => r.json())
      .then((j) => setCharacter(j))
      .catch(() => setCharacter(null));
  }, []);

  // 自動保存（localStorage）
  React.useEffect(() => {
    saveLocal(flow);
  }, [flow]);

  // ノード追加
  function addMove(_groupId: string, shape: MoveNodeData["shape"], moveId: string, label: string) {
    const node: Node<MoveNodeData> = {
      id: "n_" + uid(),
      type: "move",
      position: { x: 100 + Math.random() * 80, y: 80 + Math.random() * 80 },
      data: { moveId, label, shape, nodeTags: [] }
    };
    setFlow((s) => ({ ...s, nodes: [...s.nodes, node] }));
  }

  function addNote(text: string = "") {
  const node: Node<any> = {
    id: "n_" + uid(),
    type: "note",
    position: { x: 120 + Math.random() * 120, y: 120 + Math.random() * 120 },
    data: { text }
  };
  setFlow((s) => ({ ...s, nodes: [...s.nodes, node] }));
}


  // Share（URLに状態を埋め込む）
  const onShare = () => {
    const encoded = encodeState(flow);
    const url = `${location.origin}${location.pathname}#${encoded}`;
    navigator.clipboard?.writeText(url);
    alert("共有URLをコピーしました");
  };

  // Reset
  const onReset = () => {
    if (!confirm("全消去します。よろしいですか？")) return;
    setSelectedNodeId(null);
    setSelectedEdgeId(null);
    setFlow(emptyState);
    clearLocal();
    history.replaceState(null, "", location.pathname);
  };

  // --- ここが「returnの先頭で分岐」 ---
  if (mode === "builder") {
    return (
      <div style={{ height: "100%", display: "grid", gridTemplateRows: "auto 1fr", minHeight: 0 }}>
        <div style={{ padding: 12, display: "flex", gap: 8, alignItems: "center", borderBottom: "1px solid #ddd" }}>
          <div style={{ fontWeight: 900 }}>JSON Builder</div>
          <button onClick={() => setMode("flow")}>Back to Flow</button>
          <div style={{ opacity: 0.7, fontSize: 12 }}>Downloadしたjsonを public/ryu.json に上書きしてください</div>
        </div>

        <div style={{ minHeight: 0, overflow: "auto" }}>
          <JsonBuilder />
        </div>
      </div>
    );
  }

  // --- 通常のフロー画面 ---
  return (
    <div
      style={{
        height: "100%",
        display: "grid",
        gridTemplateColumns: "280px 1fr 320px",
        gridTemplateRows: "1fr",
        minHeight: 0
      }}
    >
      {/* 左：パレット */}
      <div style={{ borderRight: "1px solid #ddd", overflow: "auto" }}>
        <div style={{ padding: 12, display: "flex", justifyContent: "space-between", gap: 8, alignItems: "center" }}>
          <div style={{ fontWeight: 900 }}>{character?.character?.name ?? "Loading..."}</div>

          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={onShare}>Share</button>
            <button onClick={onReset}>Reset</button>
          </div>
        </div>

        <div style={{ padding: "0 12px 12px 12px", display: "flex", gap: 8 }}>
          <button onClick={() => setMode("builder")}>JSON Builder</button>
        </div>

        <Palette
          character={character}
         onAddMove={(g, moveId, label) => addMove(g.id, g.shape, moveId, label)}
          onAddNote={() => addNote("")}
        />
      </div>

      {/* 中央：キャンバス */}
      <div style={{ position: "relative", height: "100%", minHeight: 0 }}>
        <FlowCanvas
          state={flow}
          setState={setFlow}
          onSelectNode={setSelectedNodeId}
          onSelectEdge={setSelectedEdgeId}
        />
      </div>

      {/* 右：インスペクタ */}
      <div style={{ borderLeft: "1px solid #ddd", overflow: "auto" }}>
        <Inspector
          character={character}
          state={flow}
          setState={setFlow}
          selectedNodeId={selectedNodeId}
          selectedEdgeId={selectedEdgeId}
        />
      </div>
    </div>
  );
}
