
import { SENSOR_FORMATS, activeArea, frame, convertLength, cropDescription } from '/geometry.mjs';

const get = id => document.getElementById(id);
const units = get('units');
const fields = ['distance', 'focal', 'width', 'height', 'person', 'room'].map(get);
let lastUnit = units.value;
const svgNS = 'http://www.w3.org/2000/svg';
const personArt = [
  ['M-.38 .98 Q-.18 .93 -.16 .73 H.16 Q.18 .93 .38 .98 L.65 1.08 Q.8 1.15 .83 1.4 L.93 2.75 Q.9 2.96 .72 2.96 L.57 1.85 L.52 2.65 L.5 3.14 L.43 5.72 L.52 5.88 L.5 6 H.12 L.04 3.6 H-.04 L-.12 6 H-.5 L-.52 5.88 L-.43 5.72 L-.5 3.14 L-.52 2.65 L-.57 1.85 L-.72 2.96 Q-.9 2.96 -.93 2.75 L-.83 1.4 Q-.8 1.15 -.65 1.08 Z', '#214356'],
  ['M-.32 .38 C-.33 .14 -.2 0 0 0 C.2 0 .33 .14 .32 .38 L.31 .49 Q.29 .54 .26 .55 Q.25 .73 .11 .80 Q0 .86 -.11 .8 Q-.25 .73 -.26 .55 Q-.29 .54 -.31 .49 Z', '#2a5366'],
  ['M-.3 .36 Q-.18 .32 -.15 .18 Q.02 .29 .3 .34 M-.22 .4 Q-.15 .37 -.09 .4 M.09 .4 Q.15 .37 .22 .4 M-.015 .42 L-.04 .55 Q0 .58 .05 .55 M-.11 .66 Q0 .7 .11 .66 M-.28 .96 L0 1.29 L.28 .96 M0 1.29 V2.52 M-.52 2.61 Q0 2.67 .52 2.61', 'none'],
];

function svgElement(tag, attrs, parent, label) {
  const node = document.createElementNS(svgNS, tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  if (label !== undefined) node.textContent = label;
  if (parent) parent.append(node);
  return node;
}
const fmt = n => n.toFixed(2);
const tidy = n => String(Number(n.toFixed(4)));
const dimensions = (shot, unit) => `${fmt(shot.width)} ${unit} W × ${fmt(shot.height)} ${unit} H`;

function makeGraphic(shot, settings, title, key, annotated = false) {
  const w = 960, h = w / settings.aspect;
  const inset = annotated ? 84 : 0;
  const sheet = svgElement('svg', { xmlns: svgNS, width: w, height: h + inset,
    viewBox: `0 0 ${w} ${h + inset}`, role: 'img', 'aria-label': title });
  svgElement('title', {}, sheet, title);
  if (annotated) {
    svgElement('rect', { width: w, height: inset, fill: '#071015' }, sheet);
    const info = { x: 22, fill: '#f2f7f5', 'font-family': 'sans-serif' };
    svgElement('text', { ...info, y: 28, 'font-size': 21, 'font-weight': 700 }, sheet, title);
    svgElement('text', { ...info, y: 53, 'font-size': 16, fill: '#a9c6d4' }, sheet,
      `${dimensions(shot, settings.unit)}  •  ${tidy(settings.distance)} ${settings.unit} to presenter  •  ${tidy(shot.effectiveFocal)} mm effective`);
    svgElement('text', { ...info, y: 74, 'font-size': 15, fill: '#a9c6d4' }, sheet,
      `${settings.format}  •  ${settings.area.width.toFixed(1)} × ${settings.area.height.toFixed(1)} mm active image`);
  }
  const panel = svgElement('svg', { y: inset, width: w, height: h, viewBox: `0 0 ${w} ${h}`, overflow: 'hidden' }, sheet);
  svgElement('rect', { width: w, height: h, fill: '#102635' }, panel);
  for (const fraction of [1/3, 2/3]) {
    svgElement('path', { d: `M ${w*fraction} 0 V ${h} M 0 ${h*fraction} H ${w}`,
      stroke: '#375363', 'stroke-dasharray': '7 10' }, panel);
  }
  const clip = svgElement('clipPath', { id: key }, svgElement('defs', {}, panel));
  svgElement('rect', { width: w, height: h }, clip);
  const clipped = svgElement('g', { 'clip-path': `url(#${key})` }, panel);
  const scaled = h / shot.height * settings.person / 6;
  const model = svgElement('g', { transform: `translate(${w/2} ${h * settings.headroom}) scale(${scaled})`,
    stroke: '#93eee4', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, clipped);
  for (const [d, fill] of personArt) {
    svgElement('path', { d, fill, 'stroke-width': 2.5, 'vector-effect': 'non-scaling-stroke' }, model);
  }
  for (const [x, y, sx, sy] of [[0,0,1,1],[w,0,-1,1],[0,h,1,-1],[w,h,-1,-1]]) {
    svgElement('path', { d: `M ${x+sx*20} ${y} H ${x} V ${y+sy*20}`,
      stroke: '#64e3dc', 'stroke-width': 4, fill: 'none' }, panel);
  }
  return sheet;
}

function saveBlob(blob, name) {
  const uri = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = uri;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(uri), 1500);
}

async function exportGuide(shot, settings, title, key, type) {
  const markup = new XMLSerializer().serializeToString(makeGraphic(shot, settings, title, key, true));
  const svg = new Blob([markup], { type: 'image/svg+xml;charset=utf-8' });
  const name = 'camera-framing-' + tidy(shot.effectiveFocal) + 'mm.' + type;
  if (type === 'svg') return saveBlob(svg, name);
  const source = URL.createObjectURL(svg);
  try {
    const img = new Image();
    img.src = source;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth * 2;
    canvas.height = img.naturalHeight * 2;
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
    const png = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    if (!png) throw Error('PNG export did not render.');
    saveBlob(png, name);
  } finally {
    URL.revokeObjectURL(source);
  }
}

function node(tag, className, content) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (content !== undefined) element.textContent = content;
  return element;
}

function shotCard(shot, s, extender) {
  const title = extender === 1 ? `Base lens · ${tidy(shot.effectiveFocal)} mm` :
    `${extender}× extender · ${tidy(shot.effectiveFocal)} mm`;
  const description = cropDescription(shot.height, s.person, s.headroom);
  const key = extender === 1 ? 'camera-framing-base' : 'camera-framing-extender';
  const top = node('div', 'fr-shot-top');
  top.append(node('h3', null, title), node('strong', 'fr-dimensions', dimensions(shot, s.unit)));
  const meta = node('p', 'fr-meta',
    `${fmt(shot.horizontalFov)}° horizontal · ${fmt(shot.verticalFov)}° vertical`);
  const foot = node('div', 'fr-shot-foot');
  const exports = node('div', 'fr-exports');
  for (const type of ['png', 'svg']) {
    const button = node('button', '', type.toUpperCase());
    button.type = 'button';
    button.setAttribute('aria-label', `Download ${title} as ${type.toUpperCase()}`);
    button.addEventListener('click', () => exportGuide(shot, s, title, key + '-export', type)
      .catch(() => showError('Could not save the guide. Try SVG export or reopen the module.')));
    exports.append(button);
  }
  foot.append(node('span', '', description), exports);
  const card = node('article', 'fr-shot');
  card.append(top, meta, makeGraphic(shot, s, title + ': ' + description, key), foot);
  return card;
}

function showError(message) {
  const error = get('error');
  error.textContent = message;
  error.hidden = !message;
}

function render() {
  const unit = units.value, camera = get('sensor').value;
  get('custom-size').hidden = camera !== 'custom';
  get('distance-unit').textContent = '(' + unit + ')';
  get('person-unit').textContent = '(' + unit + ')';
  get('format-note').textContent = {
    xa20: 'XA20 preset is calibrated to Fujinon’s published field of view.',
    b4: 'B4 preset uses a nominal 2/3-inch HD/UHD image area.',
    s35: 'Super 35 varies by camera and recording mode. PL is the lens mount, not a sensor size.',
    custom: 'Use the active width and height of your camera’s recording mode.',
  }[camera];
  const container = get('shots');
  const invalid = fields.find(input => !input.validity.valid &&
    (camera === 'custom' || !['width', 'height'].includes(input.id)));
  if (invalid) {
    container.replaceChildren();
    get('shot-summary').textContent = '';
    get('imaging-area').textContent = '';
    showError('Enter a valid ' + { distance: 'distance', focal: 'focal length', width: 'active width', height: 'active height',
      person: 'presenter height', room: 'headroom percentage' }[invalid.id] + ' to preview.');
    return;
  }
  const [wide, high] = get('aspect').value.split(':').map(Number);
  const aspect = wide / high;
  const profile = camera === 'custom'
    ? { label: 'Custom sensor', width: get('width').valueAsNumber, height: get('height').valueAsNumber }
    : SENSOR_FORMATS[camera];
  const area = activeArea(profile.width, profile.height, aspect);
  get('imaging-area').textContent = 'Active image: ' + area.width.toFixed(1) + ' × ' + area.height.toFixed(1) +
    ' mm · ' + area.diagonal.toFixed(1) + ' mm diagonal';
  const s = { unit, distance: get('distance').valueAsNumber, focal: get('focal').valueAsNumber,
    sensorWidth: area.width, aspect, area, format: profile.label,
    person: get('person').valueAsNumber, headroom: get('room').valueAsNumber / 100 };
  const extender = Number(get('extender').value);
  const cards = [shotCard(frame(s), s, 1)];
  if (extender > 1) cards.push(shotCard(frame({ ...s, extender }), s, extender));
  container.classList.toggle('fr-compare', cards.length > 1);
  container.replaceChildren(...cards);
  get('shot-summary').textContent = `${tidy(s.distance)} ${unit} to presenter · ${get('aspect').value}`;
  showError('');
}

function updateBounds(unit) {
  for (const [id, min, max] of [['distance', .1, 10000], ['person', .1, 30]]) {
    const el = get(id);
    el.min = tidy(convertLength(min, 'ft', unit));
    el.max = tidy(convertLength(max, 'ft', unit));
  }
}

units.addEventListener('change', () => {
  for (const id of ['distance', 'person']) {
    const el = get(id);
    if (Number.isFinite(el.valueAsNumber)) el.value = tidy(convertLength(el.valueAsNumber, lastUnit, units.value));
  }
  lastUnit = units.value;
  updateBounds(lastUnit);
  render();
});
for (const field of fields) field.addEventListener('input', render);
for (const id of ['sensor', 'aspect', 'extender']) get(id).addEventListener('change', render);
get('reset').addEventListener('click', () => {
  const defaults = { units: 'ft', distance: 108, focal: 170, sensor: 'xa20', width: 9.6, height: 5.4,
    aspect: '16:9', extender: 2, person: 6, room: 5 };
  for (const [id, value] of Object.entries(defaults)) get(id).value = value;
  lastUnit = units.value;
  updateBounds(lastUnit);
  render();
});
render();

