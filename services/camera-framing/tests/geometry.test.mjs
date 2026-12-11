import { test } from 'node:test';
import assert from 'node:assert/strict';
import { XA20, frame, convertLength, cropDescription } from '../public/geometry.mjs';

const inputs = { distance: 108, focal: 170, sensorWidth: XA20.width, aspect: 16/9 };
const approx = (got, want, tolerance = 0.00001) => assert.ok(Math.abs(got-want) <= tolerance, got+' vs '+want);
test('known 108 ft XA20 view reproduces the published field of view', () => {
  const base = frame(inputs);
  approx(base.verticalFov, 1.8);
  approx(base.width, 6.032, .005);
  approx(base.height, 3.393, .005);
  assert.equal(cropDescription(base.height, 6, .05), 'Waist-to-hip up');
});
test('doubling focal length or adding a 2x extender halves width and height', () => {
  const base = frame(inputs);
  const extended = frame({ ...inputs, extender: 2 });
  approx(extended.width, base.width / 2);
  approx(extended.height, base.height / 2);
  assert.deepEqual(extended, frame({ ...inputs, focal: 340 }));
  assert.equal(cropDescription(extended.height, 6, .05), 'Head and upper chest');
});
test('distance scales coverage; unit changes preserve framing', () => {
  const base = frame(inputs);
  const near = frame({ ...inputs, distance: 54 });
  approx(near.width, base.width / 2);
  const meters = frame({ ...inputs, distance: convertLength(108, 'ft', 'm') });
  approx(convertLength(meters.height, 'm', 'ft'), base.height);
});
test('custom active width and aspect control independent axes', () => {
  const square = frame({ distance: 25, focal: 150, sensorWidth: 36, aspect: 1 });
  approx(square.width, 6);
  approx(square.height, 6);
  assert.throws(() => frame({ ...inputs, focal: 0 }), RangeError);
  assert.throws(() => frame({ ...inputs, distance: NaN }), RangeError);
});
