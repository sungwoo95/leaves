// leavesback/src/sharedTypes.ts 와 leavesfront/src/sharedTypes.ts 가
// 동일한지 검사한다. 어긋나면 종료 코드 1.
//
// 두 파일은 프론트/백이 WebSocket으로 주고받는 데이터의 타입 정의다.
// 한쪽만 수정해도 양쪽 다 tsc를 통과하고 런타임 통신에서만 깨지기 때문에,
// 타입체크로 잡히지 않는 이 구멍을 메우려고 두었다.
//
// 각 워크스페이스의 `npm run typecheck` 에서 호출된다.

import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..');

const files = [
  join(repoRoot, 'leavesback', 'src', 'sharedTypes.ts'),
  join(repoRoot, 'leavesfront', 'src', 'sharedTypes.ts'),
];

const missing = files.filter((f) => !existsSync(f));
if (missing.length > 0) {
  // 한쪽 워크스페이스만 있는 환경(예: Docker 빌드 컨텍스트)에서는 검사할 수 없다.
  // 이 스크립트는 개발 환경 전용이므로 조용히 통과시킨다.
  console.log('[shared-types] 상대 워크스페이스를 찾을 수 없어 검사를 건너뜁니다.');
  process.exit(0);
}

const [back, front] = files.map((f) => readFileSync(f, 'utf8'));

if (back === front) {
  console.log('[shared-types] 프론트/백 공유 타입이 일치합니다.');
  process.exit(0);
}

const backLines = back.split('\n');
const frontLines = front.split('\n');
const max = Math.max(backLines.length, frontLines.length);

console.error('');
console.error('[shared-types] 공유 타입이 어긋났습니다.');
console.error('');

let shown = 0;
for (let i = 0; i < max && shown < 10; i++) {
  if (backLines[i] !== frontLines[i]) {
    console.error(`  ${i + 1}행`);
    console.error(`    leavesback : ${backLines[i] ?? '(없음)'}`);
    console.error(`    leavesfront: ${frontLines[i] ?? '(없음)'}`);
    shown++;
  }
}

console.error('');
console.error('  한쪽을 고친 뒤 아래로 반대쪽에 복사하세요.');
console.error('    npm run sync:shared-types');
console.error('');
process.exit(1);
