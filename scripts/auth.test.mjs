import assert from 'node:assert/strict';
import { test } from 'node:test';
import { authMessage, passwordError, usernameError, usernameToEmail } from '../src/lib/authRules.ts';
import { emptyProgress, mergeProgress } from '../src/lib/progressState.ts';

test('tên tài khoản', () => {
  for (const ok of ['minh', ' Minh.Golf ', 'a_b1', '123']) assert.equal(usernameError(ok), null, ok);
  for (const bad of ['ab', 'Tuấn', 'a b c', '.abc', 'abc.', 'a..b', 'a@b.vn', 'x'.repeat(31)]) assert.ok(usernameError(bad), bad);
  assert.equal(usernameToEmail(' Minh.Golf '), 'minh.golf@golf-louis.invalid');
});

test('mật khẩu nhập hai lần', () => {
  assert.equal(passwordError('matkhau1', 'matkhau1'), null);
  assert.match(passwordError('matkhau1', 'matkhau2'), /chưa giống/);
  assert.match(passwordError('ngan', 'ngan'), /ít nhất 8/);
  assert.match(passwordError('ậ'.repeat(30), 'ậ'.repeat(30)), /quá dài/);
});

test('thông báo lỗi', () => {
  assert.match(authMessage({ code: 'invalid_credentials' }), /Sai tên/);
  assert.match(authMessage({ name: 'AuthRetryableFetchError' }), /kiểm tra mạng/);
  assert.match(authMessage(null), /thử lại/);
});

test('gộp tiến độ không mất kết quả', () => {
  const log = (date) => ({ date, passed: false, note: '' });
  const a = { ...emptyProgress, done: { '1-0': true, '1-1': false }, quiz: { 1: { best: 2, total: 4, date: '' } }, notes: { 1: { result: 'A', review: '' } }, kpi: { 1: { status: 'trying', logs: [log('2')] } } };
  const b = { ...emptyProgress, done: { '1-1': true }, quiz: { 1: { best: 4, total: 4, date: '' }, 2: { best: 1, total: 4, date: '' } }, notes: { 1: { result: 'B', review: 'R' } }, kpi: { 1: { status: 'passed', logs: [log('1'), log('2')] } }, last: { lesson: 3, page: 1 } };
  const m = mergeProgress(a, b);
  assert.deepEqual(m.done, { '1-0': true, '1-1': true });
  assert.equal(m.quiz[1].best, 4);
  assert.equal(m.quiz[2].best, 1);
  assert.deepEqual(m.notes[1], { result: 'A', review: 'R' });
  assert.equal(m.kpi[1].status, 'passed');
  assert.deepEqual(m.kpi[1].logs.map((l) => l.date), ['2', '1']);
  assert.deepEqual(m.last, { lesson: 3, page: 1 });
});
