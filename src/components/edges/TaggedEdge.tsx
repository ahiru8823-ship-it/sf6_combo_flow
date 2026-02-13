import React from "react";
import { BaseEdge, EdgeLabelRenderer, getBezierPath } from "reactflow";
import type { EdgeProps } from "reactflow";
import type { TaggedEdgeData } from "../../app/types";


function shortLabel(tags: string[]) {
  if (!tags || tags.length === 0) return "";
  // とりあえず短縮：HIT->H, BLOCK->B, BUF*->X*
  const map = (t: string) =>
    t === "HIT" ? "H" : t === "BLOCK" ? "B" : t.startsWith("BUF") ? "X" + t.slice(3) : t;
  const s = tags.map(map).join("+");
  return s.length > 10 ? s.slice(0, 9) + "…" : s;
}

export default function TaggedEdge(props: EdgeProps<TaggedEdgeData>) {
  const { id, sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, data } = props;
  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition
  });

  const label = shortLabel(data?.edgeTags ?? []);

  return (
    <>
      <BaseEdge id={id} path={edgePath} />
      {label && (
        <EdgeLabelRenderer>
          <div
            style={{
              position: "absolute",
              transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
              fontSize: 11,
              border: "1px solid #333",
              borderRadius: 999,
              padding: "1px 6px",
              background: "#fff",
              pointerEvents: "none"
            }}
          >
            {label}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
}
