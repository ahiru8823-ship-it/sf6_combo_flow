import React from "react";
import type { CharacterJson, MoveGroup } from "../app/types";

type Props = {
  character: CharacterJson | null;
  onAddMove: (g: MoveGroup, moveId: string, label: string) => void;

  // ★追加
  onAddNote: () => void;
};

export default function Palette({ character, onAddMove, onAddNote }: Props) {
  const [tab, setTab] = React.useState<string>("normal");
  if (!character) return <div style={{ padding: 12 }}>Loading…</div>;

  const groups = character.moveGroups;
  const current = groups.find((g) => g.id === tab) ?? groups[0];

return (
  <div style={{ padding: 12, display: "flex", flexDirection: "column", gap: 10 }}>
    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
      {groups.map((g) => (
        <button key={g.id} onClick={() => setTab(g.id)}>
          {g.label}
        </button>
      ))}
    </div>

    {/* ★メモノード追加（分かりやすく独立） */}
    <button onClick={onAddNote}>
      メモノードを追加
    </button>

    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
      {current.moves.map((m) => (
        <button key={m.id} onClick={() => onAddMove(current, m.id, m.label)}>
          {m.label}
        </button>
      ))}
    </div>
  </div>
);

}
