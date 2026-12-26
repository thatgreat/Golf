import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isQuiet, pickNews, reminders } from '../src/lib/alertRules.ts';

const now = new Date(2026, 11, 26, 12);
const ago = (h) => new Date(now - h * 3600000).toISOString();
const n = (id, region, h) => ({ id, region, publishedAt: h === null ? null : ago(h) });

test('báo tin trong nước trước, bỏ tin đã xem, tin cũ và tin không rõ ngày', () => {
  const items = [n('intl', 'intl', 1), n('vn', 'vn', 5), n('seen', 'vn', 1), n('old', 'vn', 60), n('nodate', 'vn', null)];
  const pick = pickNews(items, ['seen'], now);
  assert.equal(pick.item.id, 'vn');
  assert.equal(pick.others, 1);
  assert.equal(pickNews(items, ['seen', 'vn', 'intl'], now), null);
});

test('giờ yên lặng', () => {
  const at = (h) => new Date(2026, 11, 26, h);
  assert.deepEqual([6, 7, 21, 22].map((h) => isQuiet(at(h))), [true, false, false, true]);
});

test('nhắc 9 giờ sáng hôm trước, bỏ giải chỉ có tháng và giải đã qua', () => {
  const out = reminders(
    [{ id: 'a', name: 'A', tour: 'T', venue: 'V', start: '2027-03-01' }, { id: 'b', name: 'B', tour: 'T', month: '2027-03' }, { id: 'c', name: 'C', tour: 'T', start: '2026-12-26' }],
    now,
  );
  assert.equal(out.length, 1);
  assert.equal(out[0].id, 'tour-a');
  assert.equal(out[0].at.getTime(), new Date(2027, 1, 28, 9).getTime());
  assert.equal(out[0].body, 'T · V');
});
