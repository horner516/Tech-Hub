import { test } from 'node:test';
import assert from 'node:assert/strict';
import { XA20, SENSOR_FORMATS, activeArea, frame, convertLength, cropDescription } from '../public/geometry.mjs';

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

test('B4 and Super 35 use their active dimensions, not the mount', () => {
  const calculate = ({ width, height }) => frame({
    ...inputs, sensorWidth: activeArea(width, height, inputs.aspect).width,
  });
  const b4 = calculate(SENSOR_FORMATS.b4);
  const s35 = calculate(SENSOR_FORMATS.s35);
  approx(b4.width, 6.10, .005);
  approx(b4.height, 3.43, .005);
  approx(s35.width, 15.81, .005);
  approx(s35.height, 8.89, .005);
});
test('center crop respects both physical sensor dimensions', () => {
  const fourByThree = activeArea(9.6, 5.4, 4/3);
  approx(fourByThree.width, 7.2);
  approx(fourByThree.height, 5.4);
  approx(fourByThree.diagonal, 9);
  const wide = activeArea(24.9, 19, 2.39);
  approx(wide.width, 24.9);
  approx(wide.height, 24.9 / 2.39);
  assert.throws(() => activeArea(9.6, 0, 1), RangeError);
});
