export type ShapeKind = "normal" | "special" | "specialMove" | "sa";

export type MoveDef = {
  id: string;
  label: string;
};

export type MoveGroup = {
  id: string;
  label: string;
  shape: ShapeKind;
  moves: MoveDef[];
};

export type TagDef = {
  id: string;
  label: string;
  short?: string;
};

export type CharacterJson = {
  schemaVersion: number;
  character: { id: string; name: string };
  moveGroups: MoveGroup[];
  nodeTagDefs: TagDef[];
  edgeTagDefs: TagDef[];
};

export type NodeTagId = string;
export type EdgeTagId = string;

export type NodeStyle = {
  bg?: string;     // 背景色
  border?: string; // 枠色
  text?: string;   // 文字色
};

export type MoveNodeData = {
  moveId: string;
  label: string;
  shape: ShapeKind;
  nodeTags: string[];
  style?: NodeStyle; // ★追加
};

export type NoteNodeData = {
  text: string;
  style?: NodeStyle; // 既に NodeStyle がある前提（プリセット色を使い回せる）
};


export type TaggedEdgeData = {
  edgeTags: EdgeTagId[];
};
