'use strict';

const releaseManifest = require('./releases.json');

const DOWNLOAD_PAGES = {
  windows: '/download-windows',
  macos: '/download-mac',
  linux: '/download-linux'
};

const PLATFORMS = new Set([...Object.keys(DOWNLOAD_PAGES), 'unknown']);
const ARCHITECTURES = new Set(['arm64', 'x64', 'armv7', 'unknown']);
const BOOLEAN_VALUES = new Set(['true', 'false']);

function getDesktopRelease(env = process.env, platform = 'windows') {
  const releasePlatform = Object.hasOwn(DOWNLOAD_PAGES, platform) ? platform : 'windows';
  const release = releaseManifest.platforms[releasePlatform];
  const versionCode = Number.parseInt(env.DESKTOP_LATEST_VERSION_CODE || '', 10);
  const versionName = env.DESKTOP_LATEST_VERSION_NAME || release.version;

  return {
    versionCode: Number.isSafeInteger(versionCode) && versionCode >= 0
      ? versionCode
      : release.versionCode,
    versionName,
    title: env.DESKTOP_UPDATE_TITLE || 'Update available',
    message: env.DESKTOP_UPDATE_MESSAGE
      || `DOWNitUP ${versionName} is available. Download the latest version from the website.`,
    downloadUrl: env.DESKTOP_DOWNLOAD_URL || `https://downitup.com${DOWNLOAD_PAGES[releasePlatform]}`,
    releaseNotesUrl: env.DESKTOP_RELEASE_NOTES_URL || release.releaseNotesUrl,
    publishedAt: env.DESKTOP_RELEASE_PUBLISHED_AT || release.releaseDate
  };
}

function validateUpdateQuery(searchParams) {
  const versionCodeRaw = searchParams.get('version_code');
  const versionName = searchParams.get('version_name');
  const platform = searchParams.get('platform');
  const arch = searchParams.get('arch');
  const debug = searchParams.get('debug');

  const errors = [];
  const versionCode = Number.parseInt(versionCodeRaw || '', 10);

  if (!versionCodeRaw || !/^\d+$/.test(versionCodeRaw) || !Number.isSafeInteger(versionCode)) {
    errors.push('version_code must be a non-negative integer');
  }

  if (!versionName) {
    errors.push('version_name is required');
  }

  if (!platform || !PLATFORMS.has(platform)) {
    errors.push('platform must be one of macos, windows, linux, unknown');
  }

  if (!arch || !ARCHITECTURES.has(arch)) {
    errors.push('arch must be one of arm64, x64, armv7, unknown');
  }

  if (!debug || !BOOLEAN_VALUES.has(debug)) {
    errors.push('debug must be true or false');
  }

  return {
    ok: errors.length === 0,
    errors,
    value: {
      versionCode,
      versionName,
      platform,
      arch,
      debug: debug === 'true',
      osVersion: searchParams.get('os_version') || ''
    }
  };
}

function buildUpdateResponse(currentVersionCode, release = getDesktopRelease()) {
  const updateAvailable = release.versionCode > currentVersionCode;

  return {
    update_available: updateAvailable,
    latest_version_code: release.versionCode,
    latest_version_name: release.versionName,
    title: updateAvailable ? release.title : '',
    message: updateAvailable ? release.message : '',
    download_url: release.downloadUrl,
    release_notes_url: updateAvailable ? release.releaseNotesUrl : '',
    published_at: updateAvailable ? release.publishedAt : ''
  };
}

function handleUpdateRequest(url, env = process.env) {
  const validation = validateUpdateQuery(url.searchParams);

  if (!validation.ok) {
    return {
      status: 400,
      body: {
        error: 'invalid_request',
        details: validation.errors
      }
    };
  }

  const { versionCode, platform } = validation.value;
  return {
    status: 200,
    body: buildUpdateResponse(versionCode, getDesktopRelease(env, platform))
  };
}

module.exports = {
  buildUpdateResponse,
  getDesktopRelease,
  handleUpdateRequest,
  validateUpdateQuery
};
