import { test, assert, run } from './testHarness.js';
import { EngravedImage } from '../geometry/oo/EngravedImage.js';
import { engravedImageMarkup } from '../export/EngravedImageMarkup.js';

test('engravedImageMarkup: should place the SVG content with a transform instead of a nested svg element', () => {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 5" width="40mm" height="20mm"><rect width="10" height="5"/></svg>';
  const image = new EngravedImage({ xMm: 30, yMm: 20, widthMm: 40, heightMm: 20, svg });
  const markup = engravedImageMarkup(image);
  assert(!markup.includes('<svg'), `got ${markup}`);
  assert(markup.includes('<g transform="translate(30 20) scale(4 4) translate(0 0)">'), `got ${markup}`);
  assert(markup.includes('<rect width="10" height="5"/>'), `got ${markup}`);
});

test('engravedImageMarkup: should derive the scale from the size in pixels when the SVG has no viewBox', () => {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="25.4mm" height="12.7mm"><rect/></svg>';
  const image = new EngravedImage({ xMm: 0, yMm: 0, widthMm: 25.4, heightMm: 12.7, svg });
  const markup = engravedImageMarkup(image);
  assert(markup.includes('scale(0.26458333333333334 0.26458333333333334)'), `got ${markup}`);
});

test('engravedImageMarkup: should turn the image by 180 degrees around its centre so it reads upright on the assembled piece', () => {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 5"></svg>';
  const image = new EngravedImage({ xMm: 30, yMm: 20, widthMm: 40, heightMm: 20, svg });
  const markup = engravedImageMarkup(image);
  assert(markup.includes('transform="rotate(180 50 30)"'), `got ${markup}`);
  assert(markup.endsWith('</g>'), `got ${markup}`);
});

test('engravedImageMarkup: should declare the SVG namespace on the wrapper so the exported elements are not namespace-less', () => {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 5"></svg>';
  const image = new EngravedImage({ xMm: 0, yMm: 0, widthMm: 10, heightMm: 5, svg });
  const markup = engravedImageMarkup(image);
  assert(markup.startsWith('<g xmlns="http://www.w3.org/2000/svg" transform='), `got ${markup}`);
});

test('engravedImageMarkup: should keep the namespace prefixes declared on the pasted SVG root', () => {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 10 5"><use xlink:href="#a"/></svg>';
  const image = new EngravedImage({ xMm: 0, yMm: 0, widthMm: 10, heightMm: 5, svg });
  const markup = engravedImageMarkup(image);
  assert(markup.includes('<g xmlns:xlink="http://www.w3.org/1999/xlink" transform='), `got ${markup}`);
});

test('engravedImageMarkup: should stretch the content to the image size like the preview does, independently in each direction', () => {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 5"></svg>';
  const image = new EngravedImage({ xMm: 0, yMm: 0, widthMm: 50, heightMm: 5, svg });
  const markup = engravedImageMarkup(image);
  assert(markup.includes('scale(5 1)'), `got ${markup}`);
});

function markupOfContent(content) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 5">${content}</svg>`;
  return engravedImageMarkup(new EngravedImage({ xMm: 0, yMm: 0, widthMm: 10, heightMm: 5, svg }));
}

test('engravedImageMarkup: should remove script elements from the pasted SVG', () => {
  const markup = markupOfContent('<rect width="1" height="1"/><script>alert(1)</script>');
  assert(!/script/i.test(markup), `got ${markup}`);
  assert(markup.includes('<rect width="1" height="1"/>'), `got ${markup}`);
});

test('engravedImageMarkup: should remove foreignObject elements from the pasted SVG', () => {
  const markup = markupOfContent('<rect width="1" height="1"/><foreignObject width="5" height="5"><div>hi</div></foreignObject>');
  assert(!/foreignObject/i.test(markup), `got ${markup}`);
  assert(markup.includes('<rect width="1" height="1"/>'), `got ${markup}`);
});

test('engravedImageMarkup: should remove event handler attributes from the pasted SVG content', () => {
  const markup = markupOfContent(`<rect width="1" height="1" onclick="alert(1)" onload='alert(2)'/>`);
  assert(!/\son\w+=/i.test(markup), `got ${markup}`);
  assert(markup.includes('<rect width="1" height="1"/>'), `got ${markup}`);
});

test('engravedImageMarkup: should remove a javascript link from the pasted SVG content', () => {
  const markup = markupOfContent('<a href="javascript:alert(1)"><rect width="1" height="1"/></a>');
  assert(!/javascript:/i.test(markup), `got ${markup}`);
  assert(markup.includes('<rect width="1" height="1"/>'), `got ${markup}`);
});

test('engravedImageMarkup: should remove a link to an external address from the pasted SVG content', () => {
  const markup = markupOfContent('<image xlink:href="https://example.com/logo.png" width="1" height="1"/>');
  assert(!/example\.com/.test(markup), `got ${markup}`);
});

test('engravedImageMarkup: should keep a link to an element of the same SVG', () => {
  const markup = markupOfContent('<defs><path id="shape" d="M0 0"/></defs><use href="#shape"/>');
  assert(markup.includes('<use href="#shape"/>'), `got ${markup}`);
});

test('engravedImageMarkup: should remove iframe, embed and object elements from the pasted SVG content', () => {
  const markup = markupOfContent('<rect width="1" height="1"/><iframe src="https://example.com"></iframe><embed src="x"/><object data="y"></object>');
  assert(!/iframe|embed|object/i.test(markup), `got ${markup}`);
  assert(markup.includes('<rect width="1" height="1"/>'), `got ${markup}`);
});

test('engravedImageMarkup: should remove a style import from the pasted SVG content', () => {
  const markup = markupOfContent('<style>@import url("https://example.com/a.css"); rect { fill: none; }</style><rect width="1" height="1"/>');
  assert(!/@import/i.test(markup), `got ${markup}`);
  assert(markup.includes('rect { fill: none; }'), `got ${markup}`);
});

test('engravedImageMarkup: should add the rotation of the image to the half turn and draw the content at its size before the rotation', () => {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 5"></svg>';
  const image = new EngravedImage({ xMm: 30, yMm: 20, widthMm: 40, heightMm: 20, svg, rotationDeg: 90 });
  const markup = engravedImageMarkup(image);
  assert(markup.includes('transform="rotate(270 50 30)"'), `got ${markup}`);
  assert(markup.includes('translate(40 10) scale(2 8)'), `got ${markup}`);
});

test('engravedImageMarkup: should shift the content by the origin of its viewBox', () => {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="10 20 10 5"></svg>';
  const image = new EngravedImage({ xMm: 0, yMm: 0, widthMm: 10, heightMm: 5, svg });
  const markup = engravedImageMarkup(image);
  assert(markup.includes('translate(-10 -20)'), `got ${markup}`);
});

function errorMessageOfViewBox(viewBox) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}"></svg>`;
  const image = new EngravedImage({ xMm: 0, yMm: 0, widthMm: 10, heightMm: 5, svg });
  try {
    engravedImageMarkup(image);
  } catch (error) {
    return error.message;
  }
  return '';
}

test('engravedImageMarkup: should throw when the viewBox has no usable size', () => {
  const message = errorMessageOfViewBox('0 0 0 5');
  assert(message.includes('viewBox'), `got "${message}"`);
});

test('engravedImageMarkup: should throw when the viewBox has fewer than four numbers', () => {
  const message = errorMessageOfViewBox('0 0 10');
  assert(message.includes('viewBox'), `got "${message}"`);
});

test('engravedImageMarkup: should throw when the viewBox has more than four numbers', () => {
  const message = errorMessageOfViewBox('0 0 10 5 7');
  assert(message.includes('viewBox'), `got "${message}"`);
});

test('engravedImageMarkup: should keep the stroke and fill colors set as attributes', () => {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 5"><path d="M0 0L5 5" stroke="#ff0000" fill="none"/><rect width="2" height="2" fill="#0000ff"/></svg>';
  const image = new EngravedImage({ xMm: 0, yMm: 0, widthMm: 10, heightMm: 5, svg });
  const markup = engravedImageMarkup(image);
  assert(markup.includes('stroke="#ff0000" fill="none"'), `got ${markup}`);
  assert(markup.includes('<rect width="2" height="2" fill="#0000ff"/>'), `got ${markup}`);
});

test('engravedImageMarkup: should keep the colors set in inline styles and style elements', () => {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 5"><style>.line { stroke: #ff0000; }</style><rect class="line" style="fill:#0000ff"/></svg>';
  const image = new EngravedImage({ xMm: 0, yMm: 0, widthMm: 10, heightMm: 5, svg });
  const markup = engravedImageMarkup(image);
  assert(markup.includes('.line { stroke: #ff0000; }'), `got ${markup}`);
  assert(markup.includes('style="fill:#0000ff"'), `got ${markup}`);
});

run();
