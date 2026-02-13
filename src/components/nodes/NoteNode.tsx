import React from "react";
import { Handle, Position } from "reactflow";
import type { NodeProps } from "reactflow";
import type { NoteNodeData } from "../../app/types";
import "./moveNode.css";

export default function NoteNode({ data, selected }: NodeProps<NoteNodeData>) {
  const bg = data.style?.bg;
  const border = data.style?.border;
  const text = data.style?.text;

  return (
    <div
      className={`moveNode ${selected ? "selected" : ""}`}
      style={{
        ...(bg ? { background: bg } : {}),
        ...(border ? { borderColor: border } : {}),
        ...(text ? { color: text } : {}),
        minWidth: 200
      }}
    >
      <Handle className="h-left" type="target" position={Position.Left} />
      <Handle className="h-right" type="source" position={Position.Right} />

      <div
        className="label"
        style={{ textAlign: "left", whiteSpace: "pre-wrap", lineHeight: 1.35 }}
      >
        {data.text && data.text.trim().length > 0 ? data.text : "（メモ）"}
      </div>
    </div>
  );
}
