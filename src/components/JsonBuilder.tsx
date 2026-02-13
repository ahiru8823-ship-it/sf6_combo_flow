import React from "react";
import type { CharacterJson, ShapeKind, TagDef } from "../app/types";

type GroupKey = "normal" | "special" | "specialMove" | "sa";

const groupMeta: Record<GroupKey, { label: string; shape: ShapeKind }> = {
  normal: { label: "通常技", shape: "normal" },
  special: { label: "特殊技", shape: "special" },
  specialMove: { label: "必殺技", shape: "specialMove" },
  sa: { label: "SA", shape: "sa" }
};

// 1行1技：空行は無視、先頭#コメントも無視
function parseLines(text: string) {
  return text
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0)
    .filter((s) => !s.startsWith("#"));
}

// "id|label" も許可。labelだけなら id=label にする
function toMoveDefs(lines: string[]) {
  return lines.map((line) => {
    const parts = line.split("|").map((s) => s.trim());
    if (parts.length >= 2) return { id: parts[0], label: parts.slice(1).join(" | ") };
    return { id: line, label: line };
  });
}

// タグも "id|label|short" を許可
function toTagDefs(lines: string[]): TagDef[] {
  return lines.map((line) => {
    const parts = line.split("|").map((s) => s.trim());
    const id = parts[0];
    const label = parts[1] ?? parts[0];
    const short = parts[2];
    return short ? { id, label, short } : { id, label };
  });
}

function downloadText(filename: string, text: string) {
  const blob = new Blob([text], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function JsonBuilder() {
  const [charId, setCharId] = React.useState("ryu");
  const [charName, setCharName] = React.useState("Ryu");

  // 技リスト（1行1技）
  const [normal, setNormal] = React.useState("5LP\n2MK");
  const [special, setSpecial] = React.useState("6HP");
  const [specialMove, setSpecialMove] = React.useState("236P|波動拳(236P)\n623P|昇龍拳(623P)");
  const [sa, setSa] = React.useState("SA1\nSA2\nSA3");

  // タグ定義（必要最低限の初期値）
  const [nodeTags, setNodeTags] = React.useState(
    "DR|DR\nOD|OD\nOKI|OKI\nCORNER_CARRY|端運び\nSIDE_SWITCH|入替\nSAFE|安全\nROUTE_KEY|主力\nPRACTICE|要練習\nUNVERIFIED|未検証"
  );

  const [edgeTags, setEdgeTags] = React.useState(
    "HIT|HIT|H\nCH|CH|CH\nPC|PC|PC\nBLOCK|BLOCK|B\nBUF1|BUF1|X1\nBUF2|BUF2|X2\nBUF3|BUF3|X3"
  );

  const jsonObj: CharacterJson = React.useMemo(() => {
    const groups: Array<{ id: GroupKey; label: string; shape: ShapeKind; moves: { id: string; label: string }[] }> = [
      { id: "normal", ...groupMeta.normal, moves: toMoveDefs(parseLines(normal)) },
      { id: "special", ...groupMeta.special, moves: toMoveDefs(parseLines(special)) },
      { id: "specialMove", ...groupMeta.specialMove, moves: toMoveDefs(parseLines(specialMove)) },
      { id: "sa", ...groupMeta.sa, moves: toMoveDefs(parseLines(sa)) }
    ];

    return {
      schemaVersion: 1,
      character: { id: charId.trim() || "unknown", name: charName.trim() || "Unknown" },
      moveGroups: groups,
      nodeTagDefs: toTagDefs(parseLines(nodeTags)),
      edgeTagDefs: toTagDefs(parseLines(edgeTags))
    };
  }, [charId, charName, normal, special, specialMove, sa, nodeTags, edgeTags]);

  const jsonText = React.useMemo(() => JSON.stringify(jsonObj, null, 2), [jsonObj]);
  const filename = `${(charId.trim() || "character").toLowerCase()}.json`;

  return (
    <div style={{ padding: 16, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
      <div style={{ gridColumn: "1 / -1", display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <div style={{ fontWeight: 900, fontSize: 18 }}>JSONジェネレーター</div>
        <label style={{ display: "flex", gap: 6, alignItems: "center" }}>
          ID:
          <input value={charId} onChange={(e) => setCharId(e.target.value)} />
        </label>
        <label style={{ display: "flex", gap: 6, alignItems: "center" }}>
          Name:
          <input value={charName} onChange={(e) => setCharName(e.target.value)} />
        </label>
        <button onClick={() => downloadText(filename, jsonText)}>Download {filename}</button>
        <div style={{ opacity: 0.7, fontSize: 12 }}>
          1行1技。 <code>id|label</code> 形式もOK。タグも <code>id|label|short</code> 可。
        </div>
      </div>

      <div>
        <div style={{ fontWeight: 800, marginBottom: 6 }}>通常技（1行1技）</div>
        <textarea value={normal} onChange={(e) => setNormal(e.target.value)} style={{ width: "100%", height: 160 }} />
      </div>

      <div>
        <div style={{ fontWeight: 800, marginBottom: 6 }}>特殊技（1行1技）</div>
        <textarea value={special} onChange={(e) => setSpecial(e.target.value)} style={{ width: "100%", height: 160 }} />
      </div>

      <div>
        <div style={{ fontWeight: 800, marginBottom: 6 }}>必殺技（1行1技 / id|label推奨）</div>
        <textarea
          value={specialMove}
          onChange={(e) => setSpecialMove(e.target.value)}
          style={{ width: "100%", height: 160 }}
        />
      </div>

      <div>
        <div style={{ fontWeight: 800, marginBottom: 6 }}>SA（1行1技）</div>
        <textarea value={sa} onChange={(e) => setSa(e.target.value)} style={{ width: "100%", height: 160 }} />
      </div>

      <div>
        <div style={{ fontWeight: 800, marginBottom: 6 }}>ノードタグ定義（id|label|short）</div>
        <textarea value={nodeTags} onChange={(e) => setNodeTags(e.target.value)} style={{ width: "100%", height: 200 }} />
      </div>

      <div>
        <div style={{ fontWeight: 800, marginBottom: 6 }}>エッジタグ定義（id|label|short）</div>
        <textarea value={edgeTags} onChange={(e) => setEdgeTags(e.target.value)} style={{ width: "100%", height: 200 }} />
      </div>

      <div style={{ gridColumn: "1 / -1" }}>
        <div style={{ fontWeight: 800, marginBottom: 6 }}>生成結果（プレビュー）</div>
        <textarea value={jsonText} readOnly style={{ width: "100%", height: 240, fontFamily: "monospace" }} />
      </div>
    </div>
  );
}
