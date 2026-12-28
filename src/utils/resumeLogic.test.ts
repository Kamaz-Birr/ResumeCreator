import assert from 'node:assert/strict';
import test from 'node:test';
import { createUserImportedResume } from '../data/importedUserResume';
import {
  computeReadinessChecklist,
  createBlankResume,
  createSampleResume,
  duplicateResume,
  ensureUserResumeSeeded,
  estimatePageFit,
  estimateWordCount,
  exportResumeJson,
  formatSkillInputToList,
  formatUrlDisplay,
  formatUrlHref,
  getLinkDisplayLabel,
  isResumeEmpty,
  isValidEmail,
  loadWorkspaceFromStorage,
  moveItem,
  normalizeSections,
  parseResumeImportJson,
  sanitizeFilename,
  validateResume,
} from './resumeLogic';

test('sample resume passes validation and readiness checklist', () => {
  const sample = createSampleResume('2026-01-01T00:00:00.000Z');
  assert.deepEqual(validateResume(sample), []);
  assert.equal(isResumeEmpty(sample), false);

  const checklist = computeReadinessChecklist(sample);
  assert.equal(checklist.length, 5);
  assert.ok(checklist.every((item) => item.passed));
});

test('blank resume is empty and reports missing name warning', () => {
  const blank = createBlankResume('My Draft');
  assert.equal(isResumeEmpty(blank), true);
  assert.equal(estimateWordCount(blank), 0);
  assert.equal(estimatePageFit(0).label, 'Blank page');

  const issues = validateResume(blank);
  assert.ok(issues.some((issue) => issue.field === 'fullName'));
});

test('email validation catches malformed values and allows empty', () => {
  assert.equal(isValidEmail(''), true);
  assert.equal(isValidEmail('alex@domain.com'), true);
  assert.equal(isValidEmail('not-an-email'), false);
  assert.equal(isValidEmail('missing@tld'), false);
});

test('moveItem reorders immutably and guards out-of-bounds', () => {
  const source = ['a', 'b', 'c', 'd'];
  const moved = moveItem(source, 0, 2);
  assert.deepEqual(moved, ['b', 'c', 'a', 'd']);
  assert.deepEqual(source, ['a', 'b', 'c', 'd']);
  assert.deepEqual(moveItem(source, -1, 2), source);
  assert.deepEqual(moveItem(source, 1, 9), source);
});

test('normalizeSections fills missing defaults and deduplicates', () => {
  const normalized = normalizeSections([
    { key: 'skills', label: 'Technical Skills', visible: false },
    { key: 'skills', label: 'Duplicate', visible: true },
  ]);
  assert.equal(normalized.length, 5);
  assert.equal(normalized[0].key, 'skills');
  assert.equal(normalized[0].label, 'Technical Skills');
  assert.equal(normalized[0].visible, false);
  assert.ok(normalized.some((s) => s.key === 'experience'));
});

test('URL formatting normalizes protocols and trailing slashes', () => {
  assert.equal(formatUrlDisplay('https://example.com/portfolio/'), 'example.com/portfolio');
  assert.equal(formatUrlHref('example.com'), 'https://example.com');
  assert.equal(formatUrlHref('http://example.org'), 'http://example.org');
});

test('skill parser splits commas, semicolons, and newlines cleanly', () => {
  assert.deepEqual(formatSkillInputToList('React, TypeScript; Figma\nCSS , '), [
    'React',
    'TypeScript',
    'Figma',
    'CSS',
  ]);
});

test('JSON export and import round-trips resume data safely', () => {
  const original = createSampleResume();
  const json = exportResumeJson(original);
  const parsed = parseResumeImportJson(json);

  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    assert.notEqual(parsed.resume.id, original.id);
    assert.equal(parsed.resume.basics.fullName, original.basics.fullName);
    assert.equal(parsed.resume.experience.length, original.experience.length);
    assert.equal(parsed.resume.design.template, original.design.template);
  }
});

test('parseResumeImportJson rejects malformed JSON and missing basics', () => {
  assert.equal(parseResumeImportJson('{invalid').ok, false);
  assert.equal(parseResumeImportJson(JSON.stringify({ title: 'Oops' })).ok, false);
});

test('duplicateResume creates distinct id and copy suffix', () => {
  const original = createSampleResume();
  const copy = duplicateResume(original);
  assert.notEqual(copy.id, original.id);
  assert.equal(copy.title, `${original.title} (Copy)`);
  copy.basics.fullName = 'Changed Name';
  assert.notEqual(original.basics.fullName, 'Changed Name');
});

test('sanitizeFilename produces safe lowercase slugs', () => {
  assert.equal(sanitizeFilename('Senior Designer — 2026!'), 'senior-designer-2026');
  assert.equal(sanitizeFilename('   '), 'resume');
});

test('loadWorkspaceFromStorage falls back cleanly when corrupted', () => {
  const fallback = loadWorkspaceFromStorage('not json');
  assert.equal(fallback.resumes.length, 1);
  assert.equal(fallback.activeId, fallback.resumes[0].id);
});

test('imported user resume contains all verified PDF sections and passes validation', () => {
  const imported = createUserImportedResume();
  assert.equal(imported.basics.fullName, 'John (Yohan) Orewa');
  assert.equal(imported.basics.email, 'yohan.orewa@gmail.com');
  assert.equal(imported.basics.phone, '+2349079836471');
  assert.equal(imported.basics.dateOfBirth, '19.09.1983');
  assert.equal(
    imported.basics.website,
    'https://drive.google.com/file/d/1pVBZoIuryL1RnQ4mGYqBmDc-fYU5ZNpz/view?usp=drive_link'
  );
  assert.equal(imported.experience.length, 6);
  assert.equal(imported.education.length, 5);
  assert.equal(imported.projects.length, 2);
  assert.equal(imported.skills.length, 5);
  assert.deepEqual(validateResume(imported), []);
  assert.ok(computeReadinessChecklist(imported).every((item) => item.passed));
});

test('getLinkDisplayLabel formats Google Drive URLs concisely', () => {
  assert.equal(
    getLinkDisplayLabel('https://drive.google.com/file/d/1pVBZoIuryL1RnQ4mGYqBmDc-fYU5ZNpz/view?usp=drive_link'),
    'Portfolio (Google Drive)'
  );
  assert.equal(getLinkDisplayLabel('https://example.com/work/'), 'example.com/work');
});

test('ensureUserResumeSeeded seeds once and respects alreadySeeded flag', () => {
  const sample = createSampleResume();
  const existing = { activeId: sample.id, resumes: [sample] };

  const firstRun = ensureUserResumeSeeded(existing, false);
  assert.equal(firstRun.didSeed, true);
  assert.equal(firstRun.workspace.resumes.length, 2);
  assert.equal(firstRun.workspace.activeId, 'john_yohan_orewa_resume');

  const secondRun = ensureUserResumeSeeded(existing, true);
  assert.equal(secondRun.didSeed, false);
  assert.equal(secondRun.workspace.resumes.length, 1);
  assert.equal(secondRun.workspace.activeId, sample.id);
});
