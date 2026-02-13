import React from "react";
import { Handle, Position } from "reactflow";
import type { NodeProps } from "reactflow";
import type { MoveNodeData } from "../../app/types";
import "./moveNode.css";

function topBadges(tags: string[]) {
  const priority = ["DR", "OD", "OKI", "CORNER_CARRY", "SIDE_SWITCH", "SAFE", "ROUTE_KEY"];
  const sorted = [...tags].sort((a, b) => priority.indexOf(a) - priority.indexOf(b));
  const shown = sorted.slice(0, 3);
  const rest = sorted.length - shown.length;
  return { shown, rest };
}

export default function MoveNode({ data, selected }: NodeProps<MoveNodeData>) {
  const { shown, rest } = topBadges(data.nodeTags ?? []);

  // 色は一旦「手動styleがあれば適用、なければCSSデフォルト」
  const bg = data.style?.bg;
  const border = data.style?.border;
  const text = data.style?.text;

  return (
    <div
      className={`moveNode ${selected ? "selected" : ""}`}
      style={{
        ...(bg ? { background: bg } : {}),
        ...(border ? { borderColor: border } : {}),
        ...(text ? { color: text } : {})
      }}
    >
      <Handle className="h-left" type="target" position={Position.Left} />
      <div className="badges">
        {shown.map((t) => (
          <span key={t} className="badge">
            {t === "CORNER_CARRY" ? "CC" : t === "SIDE_SWITCH" ? "SW" : t}
          </span>
        ))}
        {rest > 0 && <span className="badge">+{rest}</span>}
      </div>
      <div className="label">{data.label}</div>
      <Handle className="h-right" type="source" position={Position.Right} />
    </div>
  );
}
