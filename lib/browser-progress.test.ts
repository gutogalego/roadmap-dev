import { describe, expect, test } from 'bun:test';

import { loadBrowserProgress, saveBrowserProgress } from './browser-progress';

describe('browser progress persistence', () => {
  test('returns an empty progress map outside the browser', () => {
    expect(loadBrowserProgress()).toEqual({});
  });

  test('does not throw when saving outside the browser', () => {
    expect(() => saveBrowserProgress({ intro: true })).not.toThrow();
  });
});
