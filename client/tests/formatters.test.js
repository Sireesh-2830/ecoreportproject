import test from 'node:test';
import assert from 'node:assert';
import { formatDate, timeAgo, STATUS_CONFIG, SEVERITY_CONFIG, CATEGORIES, getImageUrl } from '../src/utils/formatters.js';

test('formatDate should format valid dates cleanly', () => {
  const formatted = formatDate('2026-10-23T12:00:00Z');
  assert.ok(formatted.includes('2026'));
  assert.ok(formatted.includes('Oct'));
});

test('formatDate should return N/A for null/undefined date', () => {
  assert.strictEqual(formatDate(null), 'N/A');
  assert.strictEqual(formatDate(undefined), 'N/A');
});

test('STATUS_CONFIG should contain all official status phases', () => {
  const expectedStatuses = ['Submitted', 'Under Review', 'Approved', 'In Progress', 'Resolved', 'Rejected'];
  expectedStatuses.forEach(st => {
    assert.ok(STATUS_CONFIG[st], `Missing status config for ${st}`);
    assert.ok(STATUS_CONFIG[st].color, `Missing color for ${st}`);
    assert.ok(STATUS_CONFIG[st].dot, `Missing dot for ${st}`);
  });
});

test('SEVERITY_CONFIG should contain Low, Medium, High, and Critical', () => {
  ['Low', 'Medium', 'High', 'Critical'].forEach(sev => {
    assert.ok(SEVERITY_CONFIG[sev], `Missing severity config for ${sev}`);
  });
});

test('CATEGORIES should have exactly 11 environmental categories', () => {
  assert.strictEqual(CATEGORIES.length, 11);
  assert.ok(CATEGORIES.includes('Garbage and Waste'));
  assert.ok(CATEGORIES.includes('Water Pollution'));
  assert.ok(CATEGORIES.includes('Tree Cutting'));
});

test('getImageUrl should handle null, external URLs, and relative paths', () => {
  assert.strictEqual(getImageUrl(null), '');
  assert.strictEqual(getImageUrl(''), '');
  assert.strictEqual(getImageUrl('https://res.cloudinary.com/demo/image/upload/sample.jpg'), 'https://res.cloudinary.com/demo/image/upload/sample.jpg');
  assert.strictEqual(getImageUrl('/uploads/issue-123.jpg'), '/uploads/issue-123.jpg');
});
