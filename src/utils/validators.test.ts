import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAppDownloadManifest,
  formatCompactNumber,
  formatMediaTime,
  isSafeHttpsUrl,
  isSafeVideoUrl,
  validateAppSubmission,
  validateTelegramBotUsername,
  validateVideoSubmission,
} from './validators';

test('isSafeHttpsUrl allows valid https URLs and rejects unsafe protocols', () => {
  assert.equal(isSafeHttpsUrl('https://github.com/user/project/releases/download/v1.0/app.apk'), true);
  assert.equal(isSafeHttpsUrl('http://example.com/app.apk'), false);
  assert.equal(isSafeHttpsUrl('javascript:alert(1)'), false);
  assert.equal(isSafeHttpsUrl('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(isSafeHttpsUrl('vbscript:msgbox(1)'), false);
  assert.equal(isSafeHttpsUrl('https://localhost'), false);
});

test('isSafeVideoUrl allows https and bundled ./media/*.mp4 clips only', () => {
  assert.equal(isSafeVideoUrl('./media/studio-workflow.mp4'), true);
  assert.equal(isSafeVideoUrl('https://cdn.example.org/videos/demo.mp4'), true);
  assert.equal(isSafeVideoUrl('javascript:void(0)'), false);
  assert.equal(isSafeVideoUrl('./media/../../secret.txt'), false);
});

test('validateAppSubmission rejects XSS URLs and accepts clean GitHub release apps', () => {
  const bad = validateAppSubmission({
    name: 'My App',
    developer: 'Dev',
    tagline: 'Fast utility',
    description: 'Clean utility app',
    category: 'Utility',
    platform: 'Web',
    version: '1.0.0',
    downloadUrl: 'javascript:alert(1)',
  });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.downloadUrl);

  const good = validateAppSubmission({
    name: 'Bangla Markdown Studio',
    developer: 'Habib Labs',
    tagline: 'Write Bengali docs offline',
    description: 'Lightweight static web editor built for GitHub Pages.',
    category: 'Productivity',
    platform: 'Web',
    version: 'v1.4.2',
    downloadUrl: 'https://github.com/habib-labs/bangla-md/releases/latest',
    shareUrl: 'https://habib-labs.github.io/bangla-md/',
  });
  assert.equal(good.valid, true);
  assert.equal(good.sanitized?.version, 'v1.4.2');
});

test('validateVideoSubmission validates duration format and required fields', () => {
  const bad = validateVideoSubmission({
    title: 'A',
    description: 'test',
    category: 'InvalidCat',
    videoUrl: 'ftp://example.com/a.mp4',
    duration: '999',
    authorName: '',
  });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.title);
  assert.ok(bad.errors.category);
  assert.ok(bad.errors.videoUrl);
  assert.ok(bad.errors.duration);
  assert.ok(bad.errors.authorName);

  const good = validateVideoSubmission({
    title: 'Firebase Hosting Tutorial',
    description: 'Step by step static hosting.',
    category: 'Tutorial',
    videoUrl: './media/studio-workflow.mp4',
    duration: '04:20',
    authorName: 'Habib Rahman',
  });
  assert.equal(good.valid, true);
});

test('validateTelegramBotUsername blocks secret tokens from ever being entered client-side', () => {
  const secretTokenAttempt = validateTelegramBotUsername('123456789:AAHxyzAbcDefGhiJklMnoPqrStuVwxYz123');
  assert.equal(secretTokenAttempt.valid, false);
  assert.match(secretTokenAttempt.error || '', /secret Bot Token/i);

  const validUser = validateTelegramBotUsername('@streamharbor_auth_bot');
  assert.equal(validUser.valid, true);
  assert.equal(validUser.normalized, 'streamharbor_auth_bot');
});

test('formatMediaTime, formatCompactNumber, and buildAppDownloadManifest produce expected output', () => {
  assert.equal(formatMediaTime(65), '1:05');
  assert.equal(formatMediaTime(0), '0:00');
  assert.equal(formatCompactNumber(1540), '1.5K');
  const manifest = buildAppDownloadManifest({
    id: 'app-1',
    name: 'TestApp',
    developer: 'Dev',
    tagline: 'Tag',
    description: 'Desc',
    category: 'Utility',
    platform: 'Web',
    version: '1.0.0',
    downloadUrl: 'https://example.org/app',
    shareUrl: 'https://example.org/share',
    iconGlyph: 'box',
    ownerId: 'uid1',
    visibility: 'public',
    downloadsCount: 12,
    createdAtMs: 0,
  });
  const parsed = JSON.parse(manifest);
  assert.equal(parsed.verifiedProtocol, 'https');
  assert.equal(parsed.name, 'TestApp');
});
