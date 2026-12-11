const radians = degrees => degrees * Math.PI / 180;
const degrees = radians => radians * 180 / Math.PI;
export const METERS_PER_FOOT = 0.3048;
export const XA20 = Object.freeze({
  focal: 170,
  // Equivalent active width from Fujinon's rounded 1.8° vertical FOV at 170 mm.
  width: 2 * 170 * Math.tan(radians(1.8 / 2)) * (16 / 9),
});

export function convertLength(value, from, to) {
  if (from === to) return value;
  return from === 'ft' ? value * METERS_PER_FOOT : value / METERS_PER_FOOT;
}

export function frame({ distance, focal, sensorWidth, aspect, extender = 1 }) {
  const inputs = [distance, focal, sensorWidth, aspect, extender];
  if (inputs.some(value => !Number.isFinite(value) || value <= 0)) {
    throw new RangeError('Enter positive distance, focal length, and sensor dimensions.');
  }
  const effectiveFocal = focal * extender;
  const width = distance * sensorWidth / effectiveFocal;
  const height = width / aspect;
  return {
    width, height, effectiveFocal,
    horizontalFov: degrees(2 * Math.atan(sensorWidth / (2 * effectiveFocal))),
    verticalFov: degrees(2 * Math.atan(sensorWidth / (2 * effectiveFocal * aspect))),
  };
}

export function cropDescription(frameHeight, personHeight, headroomFraction) {
  const visible = frameHeight * (1 - headroomFraction) / personHeight;
  if (visible >= 1.08) return 'Full body with room around the presenter';
  if (visible >= 0.93) return 'Approximately full body';
  if (visible >= 0.68) return 'Head to knees';
  if (visible >= 0.46) return 'Waist-to-hip up';
  if (visible >= 0.33) return 'Mid-torso up';
  if (visible >= 0.23) return 'Head and upper chest';
  if (visible >= 0.14) return 'Tight head and shoulders';
  return 'Face detail; head may not fit';
}
