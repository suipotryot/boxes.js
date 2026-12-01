import { test, assert, run } from './testHarness.js';
import { LASER_COLORS, hairlineStroke } from '../export/LaserColors.js';

test('hairlineStroke: should draw an unfilled 0.1 mm line in the given color', () => {
  const style = hairlineStroke(LASER_COLORS.engraveLine);
  assert(style.fill === 'none', `got fill ${style.fill}`);
  assert(style.stroke === '#ff0000', `got stroke ${style.stroke}`);
  assert(style['stroke-width'] === '0.1', `got stroke-width ${style['stroke-width']}`);
});

test('LASER_COLORS: should use pure black for cutting', () => {
  assert(LASER_COLORS.cut === '#000000', `got ${LASER_COLORS.cut}`);
});

test('LASER_COLORS: should use pure red for line engraving', () => {
  assert(LASER_COLORS.engraveLine === '#ff0000', `got ${LASER_COLORS.engraveLine}`);
});

test('LASER_COLORS: should use pure blue for fill engraving', () => {
  assert(LASER_COLORS.engraveFill === '#0000ff', `got ${LASER_COLORS.engraveFill}`);
});

test('LASER_COLORS: should use pure green for what the laser software must ignore', () => {
  assert(LASER_COLORS.ignored === '#00ff00', `got ${LASER_COLORS.ignored}`);
});

run();
