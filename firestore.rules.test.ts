import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const rulesPath = path.resolve(process.cwd(), 'firestore.rules');

test('firestore.rules exists and enforces hardened pillars', () => {
  const rules = fs.readFileSync(rulesPath, 'utf8');
  assert.match(rules, /rules_version\s*=\s*'2';/);
  assert.match(rules, /match\s*\/\{document=\*\*\}\s*\{\s*allow read, write:\s*if false;/);
  assert.match(rules, /function isValidId\(id\)/);
  assert.match(rules, /function isVerifiedUser\(\)/);
  assert.match(rules, /request\.auth\.token\.email_verified\s*==\s*true/);
  assert.match(rules, /function isValidVideo\(data\)/);
  assert.match(rules, /function isValidApp\(data\)/);
  assert.match(rules, /function isValidSavedItem\(data\)/);
  assert.match(rules, /affectedKeys\(\)\.hasOnly/);
  assert.match(rules, /request\.time/);
});

test('Dirty Dozen regex and payload constraints reject malicious URLs and shadow fields', () => {
  const rules = fs.readFileSync(rulesPath, 'utf8');
  // App URLs must require https://
  assert.match(rules, /\^https:\/\/\[\^\\\\s\]\+\$/);
  // PII private doc is strictly owner-only
  assert.match(rules, /match\s*\/private\/info\s*\{[\s\S]*allow read:\s*if isSignedIn\(\)\s*&&\s*isOwner\(userId\)/);
  // Master Gate on saved subcollection
  assert.match(rules, /exists\(\/databases\/\$\(database\)\/documents\/users\/\$\(userId\)\)/);
});
