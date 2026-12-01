export const LASER_COLORS = {
  cut: '#000000',
  engraveLine: '#ff0000',
  engraveFill: '#0000ff',
  ignored: '#00ff00',
};

export function hairlineStroke(color) {
  return { fill: 'none', stroke: color, 'stroke-width': '0.1' };
}
