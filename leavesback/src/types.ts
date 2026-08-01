import { Directory, Edge, MyForestInfo, Node } from './sharedTypes';

// 프론트엔드와 공유하는 타입. 수정 시 ./sharedTypes.ts 의 주석을 먼저 읽을 것.
export * from './sharedTypes';

// 아래는 백엔드에서만 쓰는 타입.

export type Tree = {
  forestId: string;
  nodes: Node[];
  edges: Edge[];
};

export type User = {
  sub: string;
  myForests: MyForestInfo[];
  treeId: string | undefined;
  leafId: string | undefined;
  owningTreeId?: string;
};

export type Forest = {
  name: string;
  directories: Directory[];
  participants: string[];
};

export type Leaf = {
  forestId: string;
  parentLeafId: string | null;
  owningTreeId?: string;
  title: string;
  contents: string; //blocknote에 맞게 변경 필요.
};

export type UserInfo = {
  name: string;
  avatar?: string;
};
