export type SearchEngineCategory = 'web' | 'ai' | 'media' | 'dev' | 'knowledge' | 'social';

export const SEARCH_ENGINES = {
  duckduckgo: {
    id: 'duckduckgo' as const,
    name: 'DuckDuckGo',
    shortName: 'DDG',
    searchUrl: 'https://duckduckgo.com/?q=%s',
    homeUrl: 'https://duckduckgo.com',
    icon: '/icons/ddg.svg',
    color: '#DE5833',
    dotClass: 'bg-orange-500',
    bangs: ['!ddg', '!d', '@ddg'],
    category: 'web' as SearchEngineCategory,
    description: 'Private web search'
  },
  google: {
    id: 'google' as const,
    name: 'Google',
    shortName: 'Google',
    searchUrl: 'https://www.google.com/search?q=%s',
    homeUrl: 'https://www.google.com',
    icon: '/icons/google.svg',
    color: '#4285F4',
    dotClass: 'bg-blue-500',
    bangs: ['!g', '@google'],
    category: 'web' as SearchEngineCategory,
    description: 'Google web search'
  },
  bing: {
    id: 'bing' as const,
    name: 'Bing',
    shortName: 'Bing',
    searchUrl: 'https://www.bing.com/search?q=%s',
    homeUrl: 'https://www.bing.com',
    icon: '/icons/bing.svg',
    color: '#00897B',
    dotClass: 'bg-teal-500',
    bangs: ['!b', '@bing'],
    category: 'web' as SearchEngineCategory,
    description: 'Microsoft Bing search'
  },
  brave: {
    id: 'brave' as const,
    name: 'Brave',
    shortName: 'Brave',
    searchUrl: 'https://search.brave.com/search?q=%s',
    homeUrl: 'https://search.brave.com',
    icon: '/icons/brave.svg',
    color: '#FB542B',
    dotClass: 'bg-orange-600',
    bangs: ['!br', '@brave'],
    category: 'web' as SearchEngineCategory,
    description: 'Independent private index'
  },
  ecosia: {
    id: 'ecosia' as const,
    name: 'Ecosia',
    shortName: 'Ecosia',
    searchUrl: 'https://www.ecosia.org/search?q=%s',
    homeUrl: 'https://www.ecosia.org',
    icon: '/icons/ecosia.svg',
    color: '#36ACB8',
    dotClass: 'bg-emerald-500',
    bangs: ['!e', '@ecosia'],
    category: 'web' as SearchEngineCategory,
    description: 'Search that plants trees'
  },
  startpage: {
    id: 'startpage' as const,
    name: 'Startpage',
    shortName: 'Startpage',
    searchUrl: 'https://www.startpage.com/sp/search?query=%s',
    homeUrl: 'https://www.startpage.com',
    icon: '/icons/startpage.svg',
    color: '#6573FF',
    dotClass: 'bg-indigo-500',
    bangs: ['!sp', '@startpage'],
    category: 'web' as SearchEngineCategory,
    description: 'Google results, zero tracking'
  }
};

export type SearchEngineId = keyof typeof SEARCH_ENGINES;
export const DEFAULT_ENGINE: SearchEngineId = 'duckduckgo';

export function isSearchEngineId(id: string | null | undefined): id is SearchEngineId {
  return typeof id === 'string' && Object.prototype.hasOwnProperty.call(SEARCH_ENGINES, id);
}

export interface ParsedBang {
  engineId: SearchEngineId;
  cleanQuery: string;
  bang: string;
}

const BANG_LOOKUP = new Map<string, { engineId: SearchEngineId; bang: string }>();
for (const engine of Object.values(SEARCH_ENGINES)) {
  for (const bang of engine.bangs) {
    BANG_LOOKUP.set(bang.toLowerCase(), { engineId: engine.id, bang: bang.toLowerCase() });
  }
}

/**
 * Parses leading (`!yt lofi beats`, `@github electron`, `!yt`) or trailing (`react hooks !g`)
 * search engine bang shortcuts. Case-insensitive on the bang token.
 */
export function parseSearchBang(raw: string): ParsedBang | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // Leading bang (with optional query)
  const leadingMatch = /^([!@][a-zA-Z0-9_-]+)(?:\s+([\s\S]*))?$/.exec(trimmed);
  if (leadingMatch) {
    const hit = BANG_LOOKUP.get(leadingMatch[1].toLowerCase());
    if (hit) {
      return {
        engineId: hit.engineId,
        cleanQuery: (leadingMatch[2] ?? '').trim(),
        bang: hit.bang
      };
    }
  }

  // Trailing bang (requires non-empty query before whitespace + bang)
  const trailingMatch = /^([\s\S]+?)\s+([!@][a-zA-Z0-9_-]+)$/.exec(trimmed);
  if (trailingMatch) {
    const hit = BANG_LOOKUP.get(trailingMatch[2].toLowerCase());
    if (hit) {
      return {
        engineId: hit.engineId,
        cleanQuery: trailingMatch[1].trim(),
        bang: hit.bang
      };
    }
  }

  return null;
}

export interface QuickAnswer {
  type: 'math' | 'unit' | 'color';
  title: string;
  subtitle: string;
  value: string;
  colorHex?: string;
}

// ---------------------------------------------------------------------------
// Color Quick Answer (#RGB, #RRGGBB, rgb(r, g, b))
// ---------------------------------------------------------------------------

function evaluateColorAnswer(trimmed: string): QuickAnswer | null {
  let r: number;
  let g: number;
  let b: number;

  const hexMatch = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.exec(trimmed);
  if (hexMatch) {
    const h = hexMatch[1];
    if (h.length === 3) {
      r = parseInt(h[0] + h[0], 16);
      g = parseInt(h[1] + h[1], 16);
      b = parseInt(h[2] + h[2], 16);
    } else {
      r = parseInt(h.slice(0, 2), 16);
      g = parseInt(h.slice(2, 4), 16);
      b = parseInt(h.slice(4, 6), 16);
    }
  } else {
    const rgbMatch = /^rgb\(\s*(\d{1,3})\s*(?:,\s*|\s+)(\d{1,3})\s*(?:,\s*|\s+)(\d{1,3})\s*\)$/i.exec(trimmed);
    if (!rgbMatch) return null;
    r = Number(rgbMatch[1]);
    g = Number(rgbMatch[2]);
    b = Number(rgbMatch[3]);
    if (r > 255 || g > 255 || b > 255) return null;
  }

  const hex = `#${[r, g, b].map((n) => n.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
  const rgbStr = `rgb(${r}, ${g}, ${b})`;

  const rNorm = r / 255;
  const gNorm = g / 255;
  const bNorm = b / 255;
  const max = Math.max(rNorm, gNorm, bNorm);
  const min = Math.min(rNorm, gNorm, bNorm);
  const l = (max + min) / 2;
  const d = max - min;

  let hDeg = 0;
  let s = 0;
  if (d !== 0) {
    s = d / (1 - Math.abs(2 * l - 1));
    if (max === rNorm) {
      hDeg = ((gNorm - bNorm) / d) % 6;
    } else if (max === gNorm) {
      hDeg = (bNorm - rNorm) / d + 2;
    } else {
      hDeg = (rNorm - gNorm) / d + 4;
    }
    hDeg = Math.round(hDeg * 60);
    if (hDeg < 0) hDeg += 360;
  }

  const hslStr = `hsl(${hDeg}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
  const primaryValue = hexMatch ? hex : hex;

  return {
    type: 'color',
    title: primaryValue,
    subtitle: `${hex} · ${rgbStr} · ${hslStr}`,
    value: primaryValue,
    colorHex: hex
  };
}

// ---------------------------------------------------------------------------
// Unit Conversion Quick Answer
// ---------------------------------------------------------------------------

type UnitDimension = 'length' | 'mass' | 'temp' | 'volume' | 'data';

interface UnitDef {
  dimension: UnitDimension;
  symbol: string;
  label: string;
  /** Factor relative to dimension base unit (unused for temperature) */
  toBase: number;
}

const UNIT_DEFS: Record<string, UnitDef> = {
  // Length (base: meter)
  km: { dimension: 'length', symbol: 'km', label: 'km', toBase: 1000 },
  kilometer: { dimension: 'length', symbol: 'km', label: 'km', toBase: 1000 },
  kilometers: { dimension: 'length', symbol: 'km', label: 'km', toBase: 1000 },
  kilometre: { dimension: 'length', symbol: 'km', label: 'km', toBase: 1000 },
  kilometres: { dimension: 'length', symbol: 'km', label: 'km', toBase: 1000 },
  m: { dimension: 'length', symbol: 'm', label: 'm', toBase: 1 },
  meter: { dimension: 'length', symbol: 'm', label: 'm', toBase: 1 },
  meters: { dimension: 'length', symbol: 'm', label: 'm', toBase: 1 },
  metre: { dimension: 'length', symbol: 'm', label: 'm', toBase: 1 },
  metres: { dimension: 'length', symbol: 'm', label: 'm', toBase: 1 },
  cm: { dimension: 'length', symbol: 'cm', label: 'cm', toBase: 0.01 },
  centimeter: { dimension: 'length', symbol: 'cm', label: 'cm', toBase: 0.01 },
  centimeters: { dimension: 'length', symbol: 'cm', label: 'cm', toBase: 0.01 },
  centimetre: { dimension: 'length', symbol: 'cm', label: 'cm', toBase: 0.01 },
  centimetres: { dimension: 'length', symbol: 'cm', label: 'cm', toBase: 0.01 },
  mm: { dimension: 'length', symbol: 'mm', label: 'mm', toBase: 0.001 },
  millimeter: { dimension: 'length', symbol: 'mm', label: 'mm', toBase: 0.001 },
  millimeters: { dimension: 'length', symbol: 'mm', label: 'mm', toBase: 0.001 },
  mi: { dimension: 'length', symbol: 'mi', label: 'mi', toBase: 1609.344 },
  mile: { dimension: 'length', symbol: 'mi', label: 'mi', toBase: 1609.344 },
  miles: { dimension: 'length', symbol: 'mi', label: 'mi', toBase: 1609.344 },
  yd: { dimension: 'length', symbol: 'yd', label: 'yd', toBase: 0.9144 },
  yard: { dimension: 'length', symbol: 'yd', label: 'yd', toBase: 0.9144 },
  yards: { dimension: 'length', symbol: 'yd', label: 'yd', toBase: 0.9144 },
  ft: { dimension: 'length', symbol: 'ft', label: 'ft', toBase: 0.3048 },
  foot: { dimension: 'length', symbol: 'ft', label: 'ft', toBase: 0.3048 },
  feet: { dimension: 'length', symbol: 'ft', label: 'ft', toBase: 0.3048 },
  in: { dimension: 'length', symbol: 'in', label: 'in', toBase: 0.0254 },
  inch: { dimension: 'length', symbol: 'in', label: 'in', toBase: 0.0254 },
  inches: { dimension: 'length', symbol: 'in', label: 'in', toBase: 0.0254 },

  // Mass (base: gram)
  kg: { dimension: 'mass', symbol: 'kg', label: 'kg', toBase: 1000 },
  kilogram: { dimension: 'mass', symbol: 'kg', label: 'kg', toBase: 1000 },
  kilograms: { dimension: 'mass', symbol: 'kg', label: 'kg', toBase: 1000 },
  kilo: { dimension: 'mass', symbol: 'kg', label: 'kg', toBase: 1000 },
  kilos: { dimension: 'mass', symbol: 'kg', label: 'kg', toBase: 1000 },
  g: { dimension: 'mass', symbol: 'g', label: 'g', toBase: 1 },
  gram: { dimension: 'mass', symbol: 'g', label: 'g', toBase: 1 },
  grams: { dimension: 'mass', symbol: 'g', label: 'g', toBase: 1 },
  mg: { dimension: 'mass', symbol: 'mg', label: 'mg', toBase: 0.001 },
  milligram: { dimension: 'mass', symbol: 'mg', label: 'mg', toBase: 0.001 },
  milligrams: { dimension: 'mass', symbol: 'mg', label: 'mg', toBase: 0.001 },
  lb: { dimension: 'mass', symbol: 'lb', label: 'lb', toBase: 453.59237 },
  lbs: { dimension: 'mass', symbol: 'lb', label: 'lb', toBase: 453.59237 },
  pound: { dimension: 'mass', symbol: 'lb', label: 'lb', toBase: 453.59237 },
  pounds: { dimension: 'mass', symbol: 'lb', label: 'lb', toBase: 453.59237 },
  oz: { dimension: 'mass', symbol: 'oz', label: 'oz', toBase: 28.349523125 },
  ounce: { dimension: 'mass', symbol: 'oz', label: 'oz', toBase: 28.349523125 },
  ounces: { dimension: 'mass', symbol: 'oz', label: 'oz', toBase: 28.349523125 },

  // Temperature
  c: { dimension: 'temp', symbol: '°C', label: '°C', toBase: 1 },
  celsius: { dimension: 'temp', symbol: '°C', label: '°C', toBase: 1 },
  centigrade: { dimension: 'temp', symbol: '°C', label: '°C', toBase: 1 },
  f: { dimension: 'temp', symbol: '°F', label: '°F', toBase: 1 },
  fahrenheit: { dimension: 'temp', symbol: '°F', label: '°F', toBase: 1 },
  k: { dimension: 'temp', symbol: 'K', label: 'K', toBase: 1 },
  kelvin: { dimension: 'temp', symbol: 'K', label: 'K', toBase: 1 },

  // Volume (base: liter)
  l: { dimension: 'volume', symbol: 'L', label: 'L', toBase: 1 },
  liter: { dimension: 'volume', symbol: 'L', label: 'L', toBase: 1 },
  liters: { dimension: 'volume', symbol: 'L', label: 'L', toBase: 1 },
  litre: { dimension: 'volume', symbol: 'L', label: 'L', toBase: 1 },
  litres: { dimension: 'volume', symbol: 'L', label: 'L', toBase: 1 },
  ml: { dimension: 'volume', symbol: 'mL', label: 'mL', toBase: 0.001 },
  milliliter: { dimension: 'volume', symbol: 'mL', label: 'mL', toBase: 0.001 },
  milliliters: { dimension: 'volume', symbol: 'mL', label: 'mL', toBase: 0.001 },
  gal: { dimension: 'volume', symbol: 'gal', label: 'gal', toBase: 3.785411784 },
  gallon: { dimension: 'volume', symbol: 'gal', label: 'gal', toBase: 3.785411784 },
  gallons: { dimension: 'volume', symbol: 'gal', label: 'gal', toBase: 3.785411784 },

  // Data (base: MB, binary 1024)
  kb: { dimension: 'data', symbol: 'KB', label: 'KB', toBase: 1 / 1024 },
  kilobyte: { dimension: 'data', symbol: 'KB', label: 'KB', toBase: 1 / 1024 },
  kilobytes: { dimension: 'data', symbol: 'KB', label: 'KB', toBase: 1 / 1024 },
  mb: { dimension: 'data', symbol: 'MB', label: 'MB', toBase: 1 },
  megabyte: { dimension: 'data', symbol: 'MB', label: 'MB', toBase: 1 },
  megabytes: { dimension: 'data', symbol: 'MB', label: 'MB', toBase: 1 },
  gb: { dimension: 'data', symbol: 'GB', label: 'GB', toBase: 1024 },
  gigabyte: { dimension: 'data', symbol: 'GB', label: 'GB', toBase: 1024 },
  gigabytes: { dimension: 'data', symbol: 'GB', label: 'GB', toBase: 1024 },
  tb: { dimension: 'data', symbol: 'TB', label: 'TB', toBase: 1024 * 1024 },
  terabyte: { dimension: 'data', symbol: 'TB', label: 'TB', toBase: 1024 * 1024 },
  terabytes: { dimension: 'data', symbol: 'TB', label: 'TB', toBase: 1024 * 1024 }
};

function convertTemperature(val: number, fromSym: string, toSym: string): number {
  let celsius: number;
  if (fromSym === '°C') celsius = val;
  else if (fromSym === '°F') celsius = ((val - 32) * 5) / 9;
  else celsius = val - 273.15;

  if (toSym === '°C') return celsius;
  if (toSym === '°F') return (celsius * 9) / 5 + 32;
  return celsius + 273.15;
}

function formatUnitValue(val: number): string {
  if (!Number.isFinite(val)) return '';
  if (val === 0) return '0';
  const abs = Math.abs(val);
  const cleaned = Number(val.toPrecision(12));
  if (Number.isInteger(cleaned) && abs <= 1e12) {
    return String(cleaned);
  }
  if (abs >= 1) return String(Number(cleaned.toFixed(2)));
  if (abs >= 0.01) return String(Number(cleaned.toFixed(4)));
  return String(Number(cleaned.toPrecision(4)));
}

function evaluateUnitAnswer(trimmed: string): QuickAnswer | null {
  const match = /^([+-]?\d+(?:\.\d+)?)\s*°?\s*([a-zA-Z]+)\s+(?:to|in|into|as|=|->)\s*°?\s*([a-zA-Z]+)$/i.exec(
    trimmed
  );
  if (!match) return null;

  const amount = Number(match[1]);
  if (!Number.isFinite(amount)) return null;

  const fromUnit = UNIT_DEFS[match[2].toLowerCase()];
  const toUnit = UNIT_DEFS[match[3].toLowerCase()];
  if (!fromUnit || !toUnit) return null;
  if (fromUnit.dimension !== toUnit.dimension) return null;
  if (fromUnit.symbol === toUnit.symbol) return null;

  const converted =
    fromUnit.dimension === 'temp'
      ? convertTemperature(amount, fromUnit.symbol, toUnit.symbol)
      : (amount * fromUnit.toBase) / toUnit.toBase;

  if (!Number.isFinite(converted)) return null;

  const formattedNum = formatUnitValue(converted);
  const formattedWithUnit = `${formattedNum} ${toUnit.symbol}`;
  const inputDisplay = `${formatUnitValue(amount)} ${fromUnit.symbol}`;

  return {
    type: 'unit',
    title: formattedWithUnit,
    subtitle: `${inputDisplay} = ${formattedWithUnit}`,
    value: formattedWithUnit
  };
}

// ---------------------------------------------------------------------------
// Safe Recursive-Descent Math Parser (NEVER uses eval or new Function)
// ---------------------------------------------------------------------------

type MathToken =
  | { kind: 'num'; value: number }
  | { kind: 'op'; value: '+' | '-' | '*' | '/' | '%' | '^' }
  | { kind: 'lparen' }
  | { kind: 'rparen' }
  | { kind: 'func'; name: 'sqrt' | 'abs' | 'round' | 'floor' | 'ceil' }
  | { kind: 'of' };

function tokenizeMath(input: string): { tokens: MathToken[]; hasConstant: boolean } | null {
  const tokens: MathToken[] = [];
  let hasConstant = false;
  let i = 0;

  while (i < input.length) {
    const ch = input[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }

    if (ch === '*' && input[i + 1] === '*') {
      tokens.push({ kind: 'op', value: '^' });
      i += 2;
      continue;
    }

    if (ch === '+' || ch === '-' || ch === '*' || ch === '/' || ch === '%' || ch === '^') {
      tokens.push({ kind: 'op', value: ch });
      i++;
      continue;
    }

    if (ch === '×') {
      tokens.push({ kind: 'op', value: '*' });
      i++;
      continue;
    }

    if (ch === '÷') {
      tokens.push({ kind: 'op', value: '/' });
      i++;
      continue;
    }

    if (ch === '(') {
      tokens.push({ kind: 'lparen' });
      i++;
      continue;
    }

    if (ch === ')') {
      tokens.push({ kind: 'rparen' });
      i++;
      continue;
    }

    if (ch === 'π') {
      tokens.push({ kind: 'num', value: Math.PI });
      hasConstant = true;
      i++;
      continue;
    }

    if ((ch >= '0' && ch <= '9') || ch === '.') {
      const numMatch = /^(?:\d+\.?\d*|\.\d+)/.exec(input.slice(i));
      if (!numMatch) return null;
      // Reject numbers followed immediately by another dot (e.g. IPv4 127.0.0.1)
      const rawNum = numMatch[0];
      if (input[i + rawNum.length] === '.') return null;
      const parsed = Number(rawNum);
      if (!Number.isFinite(parsed)) return null;
      tokens.push({ kind: 'num', value: parsed });
      i += rawNum.length;
      continue;
    }

    if (/[a-zA-Z]/.test(ch)) {
      const idMatch = /^[a-zA-Z]+/.exec(input.slice(i));
      if (!idMatch) return null;
      const word = idMatch[0].toLowerCase();
      if (word === 'pi') {
        tokens.push({ kind: 'num', value: Math.PI });
        hasConstant = true;
      } else if (word === 'of') {
        tokens.push({ kind: 'of' });
      } else if (
        word === 'sqrt' ||
        word === 'abs' ||
        word === 'round' ||
        word === 'floor' ||
        word === 'ceil'
      ) {
        tokens.push({ kind: 'func', name: word });
      } else {
        return null;
      }
      i += idMatch[0].length;
      continue;
    }

    return null;
  }

  return tokens.length > 0 ? { tokens, hasConstant } : null;
}

function formatMathResult(result: number): string {
  if (Object.is(result, -0) || result === 0) return '0';
  if (Number.isInteger(result) && Math.abs(result) <= Number.MAX_SAFE_INTEGER) {
    return String(result);
  }
  const abs = Math.abs(result);
  if (abs >= 1e15 || (abs > 0 && abs < 1e-9)) {
    return String(Number(result.toPrecision(10)));
  }
  const cleaned = Number(result.toPrecision(12));
  return String(cleaned === 0 ? 0 : cleaned);
}

function evaluateMathAnswer(trimmed: string): QuickAnswer | null {
  const lexed = tokenizeMath(trimmed);
  if (!lexed) return null;

  const { tokens } = lexed;
  let pos = 0;
  let usedOperation = false;

  const peek = (): MathToken | undefined => tokens[pos];
  const consume = (): MathToken | undefined => tokens[pos++];

  function parseAddSub(): number {
    let left = parseMulDiv();
    while (true) {
      const next = peek();
      if (next && next.kind === 'op' && (next.value === '+' || next.value === '-')) {
        consume();
        usedOperation = true;
        const right = parseMulDiv();
        left = next.value === '+' ? left + right : left - right;
      } else {
        break;
      }
    }
    return left;
  }

  function parseMulDiv(): number {
    let left = parseUnary();
    while (true) {
      const next = peek();
      if (next && next.kind === 'op' && (next.value === '*' || next.value === '/' || next.value === '%')) {
        consume();
        usedOperation = true;
        if (next.value === '*') {
          left = left * parseUnary();
        } else if (next.value === '/') {
          const divisor = parseUnary();
          if (divisor === 0) return NaN;
          left = left / divisor;
        } else {
          // '%' followed by 'of' => X% of Y, otherwise modulo X % Y
          const afterPct = peek();
          if (afterPct && afterPct.kind === 'of') {
            consume();
            const target = parseUnary();
            left = (left / 100) * target;
          } else {
            const mod = parseUnary();
            if (mod === 0) return NaN;
            left = left % mod;
          }
        }
      } else {
        break;
      }
    }
    return left;
  }

  function parseUnary(): number {
    const next = peek();
    if (next && next.kind === 'op' && (next.value === '+' || next.value === '-')) {
      consume();
      const afterSign = peek();
      if (afterSign && (afterSign.kind === 'lparen' || afterSign.kind === 'func')) {
        usedOperation = true;
      }
      const val = parseUnary();
      return next.value === '-' ? -val : val;
    }
    return parsePower();
  }

  function parsePower(): number {
    const base = parsePrimary();
    const next = peek();
    if (next && next.kind === 'op' && next.value === '^') {
      consume();
      usedOperation = true;
      const exponent = parseUnary();
      return Math.pow(base, exponent);
    }
    return base;
  }

  function parsePrimary(): number {
    const tok = consume();
    if (!tok) throw new Error('Unexpected end');

    if (tok.kind === 'num') {
      return tok.value;
    }

    if (tok.kind === 'lparen') {
      const inner = parseAddSub();
      const close = consume();
      if (!close || close.kind !== 'rparen') throw new Error('Expected )');
      return inner;
    }

    if (tok.kind === 'func') {
      const open = consume();
      if (!open || open.kind !== 'lparen') throw new Error('Expected (');
      const arg = parseAddSub();
      const close = consume();
      if (!close || close.kind !== 'rparen') throw new Error('Expected )');
      usedOperation = true;
      switch (tok.name) {
        case 'sqrt':
          return arg < 0 ? NaN : Math.sqrt(arg);
        case 'abs':
          return Math.abs(arg);
        case 'round':
          return Math.round(arg);
        case 'floor':
          return Math.floor(arg);
        case 'ceil':
          return Math.ceil(arg);
      }
    }

    throw new Error('Unexpected token');
  }

  try {
    const result = parseAddSub();
    if (pos !== tokens.length) return null;
    if (!usedOperation) return null;
    if (!Number.isFinite(result)) return null;

    const formatted = formatMathResult(result);
    if (formatted === trimmed) return null;

    return {
      type: 'math',
      title: formatted,
      subtitle: `${trimmed} = ${formatted}`,
      value: formatted
    };
  } catch {
    return null;
  }
}

/**
 * Evaluates instant local quick answers for math expressions, unit conversions, and CSS colors.
 * Never makes network requests and never uses eval / new Function.
 */
export function evaluateQuickAnswer(raw: string): QuickAnswer | null {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 160) return null;

  return (
    evaluateColorAnswer(trimmed) ||
    evaluateUnitAnswer(trimmed) ||
    evaluateMathAnswer(trimmed)
  );
}

/**
 * Checks whether a bare host (with optional port/path/query/hash) refers to a
 * local dev server or private-network address that should default to http://.
 */
export function isLocalOrPrivateAddress(input: string): boolean {
  const withoutPath = input.split(/[/?#]/, 1)[0] || ''
  let host = withoutPath.toLowerCase()

  if (host.startsWith('[')) {
    // IPv6 literal, e.g. [::1]:3000
    const endBracket = host.indexOf(']')
    if (endBracket === -1) return false
    host = host.slice(1, endBracket)
    return host === '::1' || host.startsWith('fe80:') || host.startsWith('fc') || host.startsWith('fd')
  }

  // Strip optional :port for IPv4 / hostname
  const colonIdx = host.lastIndexOf(':')
  if (colonIdx !== -1 && /^\d+$/.test(host.slice(colonIdx + 1))) {
    host = host.slice(0, colonIdx)
  }

  if (
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local') ||
    host.endsWith('.lan') ||
    host.endsWith('.internal') ||
    host.endsWith('.home.arpa')
  ) {
    return true
  }

  const m = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/)
  if (!m) return false
  const a = Number(m[1])
  const b = Number(m[2])
  const c = Number(m[3])
  const d = Number(m[4])
  if (a > 255 || b > 255 || c > 255 || d > 255) return false
  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 100 && b >= 64 && b <= 127)
  )
}

/**
 * Checks if input is a valid URL or looks like a web address (with or without protocol)
 */
export function isUrl(input: string): boolean {
  const trimmed = input.trim();
  if (!trimmed || /\s/.test(trimmed)) {
    return false;
  }

  // Already has protocol
  if (/^https?:\/\//i.test(trimmed)) {
    try {
      new URL(trimmed);
      return true;
    } catch {
      return false;
    }
  }

  // Localhost (and *.localhost) with optional port, path, query, or hash
  if (/^([a-z0-9-]+\.)*localhost(:\d+)?([/?#].*)?$/i.test(trimmed)) {
    return true;
  }

  // IPv6 loopback with optional port, path, query, or hash (e.g. [::1]:3000)
  if (/^\[::1\](:\d+)?([/?#].*)?$/i.test(trimmed)) {
    return true;
  }

  // IPv4 address with optional port, path, query, or hash
  if (/^(\d{1,3}\.){3}\d{1,3}(:\d+)?([/?#].*)?$/.test(trimmed)) {
    return true;
  }

  // Local dev mDNS/LAN hostnames with optional port (e.g. app.local:3000)
  if (/^[a-z0-9-]+(\.[a-z0-9-]+)*\.(local|lan|internal|home\.arpa)(:\d+)?([/?#].*)?$/i.test(trimmed)) {
    return true;
  }

  // Domain name with valid TLD structure: e.g. example.com, sub.domain.org/path
  const domainPattern = /^[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z]{2,})+(:\d+)?([/?#].*)?$/;
  if (domainPattern.test(trimmed)) {
    try {
      new URL(`https://${trimmed}`);
      return true;
    } catch {
      return false;
    }
  }

  return false;
}

/**
 * Normalizes input by prepending http:// for localhost / private addresses
 * and https:// for everything else when protocol is missing.
 */
export function normalizeUrl(input: string): string {
  const trimmed = input.trim();
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  const protocol = isLocalOrPrivateAddress(trimmed) ? 'http' : 'https';
  return `${protocol}://${trimmed}`;
}

/**
 * Builds search engine URL for a given query
 */
export function buildSearchUrl(query: string, engine: SearchEngineId, _isDark?: boolean): string {
  const targetEngine = SEARCH_ENGINES[engine] || SEARCH_ENGINES[DEFAULT_ENGINE];
  const encodedQuery = encodeURIComponent(query.trim());
  return targetEngine.searchUrl.replace('%s', encodedQuery);
}

export interface DisplayUrlInfo {
  displayText: string;
  isSearch: boolean;
  isSecure: boolean;
  searchEngineName?: string;
  searchQuery?: string;
  hostname: string;
}

/**
 * Parses and formats a raw URL for the top navigation bar.
 * If the URL is a search engine results page (DuckDuckGo, Google, Bing, Brave, Perplexity,
 * YouTube, GitHub, Wikipedia, Reddit, Ecosia, Startpage, etc.), extracts the clean search query.
 */
export function getDisplayUrlInfo(rawUrl: string): DisplayUrlInfo {
  if (!rawUrl || rawUrl === 'about:blank') {
    return {
      displayText: 'Search or enter URL...',
      isSearch: false,
      isSecure: false,
      hostname: ''
    };
  }

  try {
    const parsed = new URL(rawUrl);
    const hostname = parsed.hostname.replace(/^www\./, '');
    const isSecure = parsed.protocol === 'https:';

    const qParam =
      parsed.searchParams.get('q') ||
      parsed.searchParams.get('search_query') ||
      parsed.searchParams.get('query') ||
      parsed.searchParams.get('search') ||
      parsed.searchParams.get('p') ||
      parsed.searchParams.get('wd') ||
      parsed.searchParams.get('text');

    let engineName: string | null = null;
    if (hostname.includes('duckduckgo.com')) engineName = 'DuckDuckGo';
    else if (hostname.includes('google.')) engineName = 'Google';
    else if (hostname.includes('bing.com')) engineName = 'Bing';
    else if (hostname.includes('brave.com')) engineName = 'Brave';
    else if (hostname.includes('perplexity.ai')) engineName = 'Perplexity';
    else if (hostname.includes('youtube.com')) engineName = 'YouTube';
    else if (hostname === 'github.com' && parsed.pathname.startsWith('/search')) engineName = 'GitHub';
    else if (hostname.includes('wikipedia.org')) engineName = 'Wikipedia';
    else if (hostname.includes('reddit.com') && parsed.pathname.startsWith('/search')) engineName = 'Reddit';
    else if (hostname.includes('ecosia.org')) engineName = 'Ecosia';
    else if (hostname.includes('startpage.com')) engineName = 'Startpage';
    else if (hostname.includes('yahoo.com')) engineName = 'Yahoo';

    if (qParam && qParam.trim() && engineName) {
      const query = qParam.trim();
      return {
        displayText: query,
        isSearch: true,
        isSecure,
        searchEngineName: engineName,
        searchQuery: query,
        hostname
      };
    }

    // Standard non-search URL formatting (preserves dynamic hash/scroll anchors like #forex or #futures)
    let path = parsed.pathname;
    const search = parsed.search ? (parsed.search.length > 40 ? parsed.search.slice(0, 40) + '...' : parsed.search) : '';
    const hash = parsed.hash ? (parsed.hash.length > 40 ? parsed.hash.slice(0, 40) + '...' : parsed.hash) : '';

    if (path === '/') {
      path = search || hash ? '/' : '';
    }

    let formatted = hostname + path + search + hash;
    if (!formatted) formatted = hostname;

    return {
      displayText: formatted,
      isSearch: false,
      isSecure,
      hostname
    };
  } catch {
    return {
      displayText: rawUrl,
      isSearch: false,
      isSecure: false,
      hostname: ''
    };
  }
}
