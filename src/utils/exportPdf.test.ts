import assert from 'node:assert/strict';
import test from 'node:test';
import { createUserImportedResume } from '../data/importedUserResume';
import { buildResumePdfDocument, getResumePdfFilename } from './exportPdf';
import { createSampleResume } from './resumeLogic';

test('buildResumePdfDocument generates a valid PDF buffer for the user resume', () => {
  const resume = createUserImportedResume();
  const doc = buildResumePdfDocument(resume);
  const output = doc.output('arraybuffer');
  const bytes = new Uint8Array(output);

  // PDF files begin with "%PDF-"
  const header = new TextDecoder().decode(bytes.slice(0, 5));
  assert.equal(header, '%PDF-');
  assert.ok(bytes.byteLength > 2000, 'Expected substantial PDF content');
  assert.equal(doc.getNumberOfPages(), 1, 'Expected compact A4 user resume to fit cleanly on 1 page');
});

test('buildResumePdfDocument supports all three templates and both paper sizes', () => {
  const base = createSampleResume();
  const templates = ['classic', 'modern', 'compact'] as const;
  const papers = ['letter', 'a4'] as const;

  for (const template of templates) {
    for (const paperSize of papers) {
      const doc = buildResumePdfDocument({
        ...base,
        design: { ...base.design, template, paperSize },
      });
      const header = new TextDecoder().decode(new Uint8Array(doc.output('arraybuffer')).slice(0, 5));
      assert.equal(header, '%PDF-');
    }
  }
});

test('getResumePdfFilename produces a clean .pdf slug', () => {
  const resume = createUserImportedResume();
  assert.equal(getResumePdfFilename(resume), 'john-yohan-orewa-animator-designer.pdf');
});
