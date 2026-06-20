import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import GENRE_MAP from '../utils/genreMap.js';

// FlixFusion: pure unit test — no DB, no network, no Express app needed.
// This is the cheapest, fastest kind of test in the whole suite and
// should catch regressions instantly (e.g. someone accidentally typos
// 'documantary').
describe('genreMap', () => {
  test('maps known genre names to their TMDB ids', () => {
    assert.equal(GENRE_MAP.action, 28);
    assert.equal(GENRE_MAP.comedy, 35);
    assert.equal(GENRE_MAP.horror, 27);
    assert.equal(GENRE_MAP.romance, 10749);
    assert.equal(GENRE_MAP.documentary, 99);
  });

  test('returns undefined for an unknown genre name', () => {
    assert.equal(GENRE_MAP.sciFi, undefined);
  });

  test('exposes exactly the five named rows the brief asked for', () => {
    assert.deepEqual(Object.keys(GENRE_MAP).sort(), [
      'action',
      'comedy',
      'documentary',
      'horror',
      'romance',
    ]);
  });
});
