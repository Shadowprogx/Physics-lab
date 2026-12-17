import test from 'node:test';
import assert from 'node:assert/strict';
import { createDefaultProgress, sanitizePlayerProgress } from './storageGuard';

test('sanitizePlayerProgress recovers gracefully from corrupted or non-object input', () => {
  const expected = createDefaultProgress();
  assert.deepEqual(sanitizePlayerProgress(null), expected);
  assert.deepEqual(sanitizePlayerProgress('corrupted'), expected);
  assert.deepEqual(sanitizePlayerProgress([1, 2, 3]), expected);
  assert.deepEqual(sanitizePlayerProgress({ stations: { vernier: null } }), expected);
});

test('sanitizePlayerProgress strips prototype pollution keys, script strings, and invalid types', () => {
  const malicious = JSON.parse(
    '{"xp":-999,"__proto__":{"polluted":true},"stations":{"__proto__":{"evil":1},"vernier":{"completedExamples":["ex_1","<script>alert(1)</script>",123,"ex_1"],"examPassedIds":["q_v_1","../../etc/passwd"],"examBestStars":99},"unknown_lab":{"examPassedIds":["hack"]}}}'
  );

  const safe = sanitizePlayerProgress(malicious);

  assert.equal(safe.xp, 0);
  assert.equal(({} as Record<string, unknown>).polluted, undefined);
  assert.equal((safe.stations as Record<string, unknown>).unknown_lab, undefined);
  assert.deepEqual(safe.stations.vernier.completedExamples, ['ex_1']);
  assert.deepEqual(safe.stations.vernier.examPassedIds, ['q_v_1']);
  assert.equal(safe.stations.vernier.examBestStars, 3);
  assert.deepEqual(safe.stations.ohm.examPassedIds, []);
});
