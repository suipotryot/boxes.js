export const LASER_COLORS = {
  cut: '#000000',
  engraveLine: '#ff0000',
  ignored: '#00ff00',
};

export function hairlineStroke(color) {
  return { fill: 'none', stroke: color, 'stroke-width': '0.1' };
}
