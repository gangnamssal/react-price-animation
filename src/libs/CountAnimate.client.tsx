import { type HTMLAttributes, useState } from 'react';
import { assignInlineVars } from '@vanilla-extract/dynamic';
import * as styles from './CountAnimate.css.ts';

const digits = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;
const frames = [...digits, ...digits];
const maxAnimatedDigits = 64;

export type CountProps = {
  number: number | string;
  /** Seconds between neighboring digits starting their animation. */
  delay?: number;
  height?: string;
  startDirection?: 'left' | 'right';
  comma?: boolean;
  initialAnimation?: boolean;
} & Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'dangerouslySetInnerHTML'>;

// Convert numeric exponent notation without rounding (formatted string inputs retain trailing zeros).
function plainNumber(value: number): string {
  const text = String(value);
  const [mantissa, exponent] = text.split('e');
  if (exponent === undefined) return text;

  const sign = value < 0 ? '-' : '';
  const [whole, fraction = ''] = mantissa.slice(sign.length).split('.');
  const characters = whole + fraction;
  const point = whole.length + Number(exponent);
  if (point <= 0) return sign + '0.' + '0'.repeat(-point) + characters;
  if (point >= characters.length) return sign + characters + '0'.repeat(point - characters.length);
  return sign + characters.slice(0, point) + '.' + characters.slice(point);
}

function parseNumber(value: number | string) {
  if (typeof value === 'number' && !Number.isFinite(value)) return null;
  if (typeof value !== 'number' && typeof value !== 'string') return null;
  const text = typeof value === 'number' ? plainNumber(value) : value;
  if (!/^[+-]?(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(text)) return null;
  const sign = /^[+-]/.test(text) ? text[0] : '';
  const [whole, fraction] = text.slice(sign.length).replace(/,/g, '').split('.');
  return { sign, whole, fraction };
}

function groupDigits(whole: string): string {
  const firstGroup = whole.length % 3 || 3;
  const groups = [whole.slice(0, firstGroup)];
  for (let index = firstGroup; index < whole.length; index += 3) groups.push(whole.slice(index, index + 3));
  return groups.join(',');
}

export function Count({
  number = 12345,
  delay = 0.15,
  height = '20px',
  startDirection = 'right',
  comma = true,
  initialAnimation = true,
  ...attributes
}: CountProps) {
  // Children belong to the counter. Drop conflicting props from plain-JS callers too.
  const props: HTMLAttributes<HTMLDivElement> = attributes;
  delete props.children;
  delete props.dangerouslySetInnerHTML;
  const [recorded, setRecorded] = useState(() => ({
    number,
    value: parseNumber(number),
    previous: undefined as ReturnType<typeof parseNumber> | undefined,
  }));
  let state = recorded;
  if (!Object.is(recorded.number, number)) {
    state = { number, value: parseNumber(number), previous: recorded.value };
    setRecorded(state);
  }
  const { value, previous } = state;

  if (!value) return <div {...props}>숫자 또는 123,000 같은 형식의 문자열을 입력해 주세요.</div>;

  const { sign, whole, fraction } = value;
  const totalDigits = whole.length + (fraction?.length ?? 0);
  const grouped = comma ? groupDigits(whole) : whole;
  const formatted = sign + grouped + (fraction === undefined ? '' : '.' + fraction);
  if (totalDigits > maxAnimatedDigits) return <div {...props}>{formatted}</div>;

  const stagger = Number.isFinite(delay * totalDigits) && delay >= 0 ? delay : 0.15;
  const initial = previous === undefined && initialAnimation;

  function renderDigit(character: string, before: string | undefined, index: number) {
    const current = Number(character) as (typeof digits)[number];
    const prior = before === undefined ? current : Number(before);
    const position = startDirection === 'left' ? index : totalDigits - index - 1;
    const className = initial
      ? styles.number({ number: current, delay: 'delay' })
      : prior === current
        ? styles.number({ change: 'noChange' })
        : styles.number({ change: 'change', delay: 'delay' });

    return (
      <span
        key={index}
        className={styles.numberWrap}
        style={assignInlineVars(styles.heightVars, { height })}
      >
        {frames.map((digit, frame) => (
          <span
            className={className}
            style={assignInlineVars(styles.countAnimateVars, {
              delay: `${stagger * position}s`,
              translateY: `${-current * 100}%`,
              fromTranslateY: `${-prior * 100}%`,
            })}
            key={frame}
          >
            {digit}
          </span>
        ))}
      </span>
    );
  }

  let integerIndex = 0;
  const previousWhole = previous?.whole;
  const previousFraction = previous?.fraction;
  return (
    <div {...props}>
      <span className={styles.screenReaderOnly}>{formatted}</span>
      <span key={formatted} aria-hidden="true">
        {sign}
        {[...grouped].map((character) => {
          if (character === ',') return ',';
          const index = integerIndex++;
          const previousIndex = (previousWhole?.length ?? 0) - whole.length + index;
          return renderDigit(character, previousWhole?.[previousIndex], index);
        })}
        {fraction === undefined ? null : '.'}
        {fraction === undefined
          ? null
          : [...fraction].map((character, index) =>
              renderDigit(character, previousFraction?.[index], whole.length + index),
            )}
      </span>
    </div>
  );
}
