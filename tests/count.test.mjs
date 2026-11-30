import { strict as assert } from 'node:assert';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Count } from '../dist/index.js';

const render = (props) => renderToStaticMarkup(createElement(Count, props));

test('server rendering preserves signed, decimal, zero, and exponent values', () => {
  assert.match(render({ number: '-1,234.50' }), />-1,234\.50<\/span>/);
  assert.match(render({ number: 0 }), />0<\/span>/);
  assert.match(render({ number: 1e-7 }), />0\.0000001<\/span>/);
  assert.match(render({ number: '+1234.00', comma: false }), />\+1234\.00<\/span>/);
});

test('unsupported inputs render a fallback without invalid styles', () => {
  for (const number of [Infinity, NaN, '', '1,23', null]) {
    const markup = render({ number, id: 'counter', title: 'Price' });
    assert.match(markup, /^<div id="counter" title="Price">/);
    assert.doesNotMatch(markup, /NaN%|aria-hidden/);
  }
});

test('additional attributes cannot replace the counter contents', () => {
  const markup = render({
    number: 12,
    title: 'Shown',
    children: 'Unrelated content',
    dangerouslySetInnerHTML: { __html: 'Unrelated content' },
  });
  assert.match(markup, /^<div title="Shown">/);
  assert.doesNotMatch(markup, /Unrelated content/);
});

test('visual frames stay hidden from assistive tech and do not create global IDs', () => {
  const markup = renderToStaticMarkup(
    createElement('section', null, createElement(Count, { number: 2 }), createElement(Count, { number: 3 })),
  );
  assert.equal(markup.match(/aria-hidden="true"/g)?.length, 2);
  assert.doesNotMatch(markup, /\bid=/);
});

test('long values retain all digits without producing animation frames', () => {
  const number = '1234567890'.repeat(8);
  assert.equal(render({ number, comma: false }), `<div>${number}</div>`);
});

test('compiled styles honor reduced motion and start the first digit with no delay', async () => {
  const css = await readFile(new URL('../dist/index.css', import.meta.url), 'utf8');
  assert.match(css, /prefers-reduced-motion\s*:\s*reduce/);
  assert.match(render({ number: 27, startDirection: 'right', delay: 0.2 }), /:0s/);
});

test('rerenders keep the active element and do not restart the same amount', async () => {
  const { JSDOM } = await import('jsdom');
  const { act } = await import('react');
  const dom = new JSDOM('<div id="root"></div><div id="element"></div>');
  const { window } = dom;
  const previous = {
    window: globalThis.window,
    document: globalThis.document,
    act: globalThis.IS_REACT_ACT_ENVIRONMENT,
  };
  globalThis.window = window;
  globalThis.document = window.document;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;

  let root;
  try {
    const { createRoot } = await import('react-dom/client');
    const target = document.getElementById('root');
    root = createRoot(target);
    const update = (number, title) =>
      act(() => root.render(createElement(Count, { number, title, tabIndex: 0 })));

    await update(7, 'A');
    const element = target.firstElementChild;
    const visual = element.querySelector('[aria-hidden]');
    const initial = visual.innerHTML;
    element.focus();

    await update(7, 'B');
    assert.equal(element.querySelector('[aria-hidden]'), visual);
    assert.equal(visual.innerHTML, initial);
    await update(12, 'B');
    assert.equal(target.firstElementChild, element);
    assert.equal(document.activeElement, element);
    assert.equal(element.firstElementChild.textContent, '12');
    assert.equal(document.getElementById('element').outerHTML, '<div id="element"></div>');
  } finally {
    try {
      if (root) await act(() => root.unmount());
    } finally {
      window.close();
      globalThis.window = previous.window;
      globalThis.document = previous.document;
      globalThis.IS_REACT_ACT_ENVIRONMENT = previous.act;
    }
  }
});
