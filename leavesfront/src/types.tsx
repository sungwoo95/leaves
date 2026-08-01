import { DirectoryType } from './sharedTypes';

// 백엔드와 공유하는 타입. 수정 시 ./sharedTypes.ts 의 주석을 먼저 읽을 것.
export * from './sharedTypes';

// 아래는 프론트엔드에서만 쓰는 타입.

export type AddDirectory = (
  tartgetId: null | string,
  type: DirectoryType,
  treeId?: string
) => void;

export type DeleteDirectory = (targetId: string, targetTreeId?: string) => void;

export type UpdateIsNew = (targetId: string) => void;

export type UpdateName = (targetId: string, newName: string) => void;

export type OnClickMenuHandler = (e: React.MouseEvent) => void;

export type Position = {
  top: number;
  left: number;
};
