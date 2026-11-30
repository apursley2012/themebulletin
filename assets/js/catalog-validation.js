/*
 * ThemeBulletin — Validate catalog records for the browser and static generator.
 * Author: Alysha Pursley | Copyright (c) 2026 Alysha Pursley.
 * License: Proprietary; see LICENSE
 */
'use strict';

/**
 * @param {unknown} value
 * @returns {value is ThemeEntry}
 */
function isValidThemeEntry(value) {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const theme = /** @type {ThemeEntry} */ (value);
  const requiredText = /** @type {const} */ ([
    'id',
    'name',
    'category',
    'preview_file',
    'summary',
    'detail',
  ]);
  if (
    !requiredText.every(
      (key) => typeof theme[key] === 'string' && theme[key].trim().length > 0
    )
  ) {
    return false;
  }

  if (
    !/^[a-z0-9]+(?:[.-][a-z0-9]+)*$/.test(theme.id) ||
    !/^[a-z0-9][a-z0-9._-]*\.(?:png|jpe?g|webp)$/i.test(theme.preview_file)
  ) {
    return false;
  }

  const detailPath = theme.detail;
  if (
    typeof detailPath !== 'string' ||
    !detailPath.startsWith('./pages/themes/') ||
    !/^[-a-z0-9]+[.]html$/.test(detailPath.slice('./pages/themes/'.length))
  ) {
    return false;
  }

  // Optional preview filenames use the same restricted local-asset format.
  if (
    theme.detail_preview_file !== undefined &&
    (typeof theme.detail_preview_file !== 'string' ||
      !/^[a-z0-9][a-z0-9._-]*\.(?:png|jpe?g|webp)$/i.test(
        theme.detail_preview_file
      ))
  ) {
    return false;
  }

  return ['demo', 'repo'].every((key) => {
    if (typeof theme[key] !== 'string' || !theme[key].startsWith('https://')) {
      return false;
    }

    try {
      const url = new URL(theme[key]);
      return (
        url.protocol === 'https:' &&
        Boolean(url.hostname) &&
        !url.username &&
        !url.password
      );
    } catch {
      return false;
    }
  });
}
