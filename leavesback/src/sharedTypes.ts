// 프론트엔드와 백엔드가 WebSocket으로 주고받는 데이터의 타입.
//
// 이 파일은 아래 두 경로에 **완전히 같은 내용**으로 존재해야 한다.
//   leavesback/src/sharedTypes.ts
//   leavesfront/src/sharedTypes.ts
//
// 한쪽만 고치면 양쪽 다 컴파일은 통과하고 런타임 WebSocket 통신에서만 깨진다.
// `npm run typecheck`가 두 파일의 일치 여부를 검사하므로, 수정할 때는 한쪽을 고친 뒤
// `npm run sync:shared-types`로 반대쪽에 복사한다.
//
// 하나의 공유 패키지로 묶지 않는 이유는 CLAUDE.md의 "공유 타입" 절 참고.

export enum IsConquer {
  TRUE = 'true',
  FALSE = 'false',
}

export enum DeleteCase {
  HAS_PARENT = 'HAS_PARENT',
  ROOT_WITH_SINGLE_CHILD = 'ROOT_WITH_SINGLE_CHILD',
  CHANGE_TO_EMPTY_LEAF = 'CHANGE_TO_EMPTY_LEAF',
}

export enum DirectoryType {
  FOLDER = 'folder',
  FILE = 'file',
}

export enum WsMessageType {
  UPDATE_LEAF_TITLE = 'updateLeafTitle',
  UPDATE_LEAF_TITLE_ERROR = 'updateLeafTitleError',
  UPDATE_LEAF_PARENT = 'updateLeafParent',
  UPDATE_LEAF_DELETE_LEAF = 'UPDATE_LEAF_DELETE_LEAF',
  ADD_CHILD_LEAF = 'addChildLeaf',
  ADD_PARENT_LEAF = 'addParentLeaf',
  DELETE_LEAF = 'deleteLeaf',
  UPDATE_TREE_LABEL = 'updateTreeLabel',
  UPDATE_TREE_ADD_CHILD_LEAF = 'updateTreeAddChildLeaf',
  UPDATE_TREE_ADD_PARENT_LEAF = 'updateTreeAddParentLeaf',
  UPDATE_TREE_CONQUER = 'updateTreeConquer',
  UPDATE_TREE_DELETE_LEAF = 'UPDATE_TREE_DELETE_LEAF',
  UPDATE_FOREST_DIRECTORIES = 'updateforestdirectories',
  UPDATE_FOREST_NAME = 'updateforestname',
  DELETE_FOREST = 'deleteforest',
  LEAVE_FOREST = 'leaveforest',
  LEAVE_GROUP = 'leaveGroup',
  JOIN_GROUP = 'joinGroup',
}

export type NodeData = {
  id: string;
  label: string;
  isConquer: IsConquer;
};

export type NodePosition = {
  x: number;
  y: number;
};

export type EdgeData = {
  source: string;
  target: string;
  label?: string;
};

export type Node = {
  data: NodeData;
  position?: NodePosition;
};

export type Edge = {
  data: EdgeData;
};

export type Directory = {
  id: string;
  treeId?: string;
  type: DirectoryType;
  isNew: boolean;
  name: string;
  children: Directory[];
};

export type MyForestInfo = {
  forestId: string;
};

export type DeleteLeafData = {
  treeId: string;
  leafId: string;
  deleteCase: DeleteCase;
  addEdgeList: Edge[];
  deleteEdgeList: Edge[];
  parentLeafId: string | null;
  childLeafIdList: string[];
};

export type updateForestDirectoriesData = {
  forestId: string;
  directories: Directory[];
  deleteInfo: {
    deleteTreeId: string | null;
    deleteDirectories: Directory[] | null;
  } | null;
};
