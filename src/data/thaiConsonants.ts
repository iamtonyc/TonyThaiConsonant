export type ConsonantClass = 'Low' | 'Mid' | 'High' | 'Unlisted';

export interface OrderConsonantMeta {
  order: number;
  character: string;
  readingName: string;
  obsolete?: boolean;
}

export interface CsvConsonantRow {
  character: string;
  sound: string;
  consonantClass: 'Low' | 'Mid' | 'High';
  initial: string;
  final: string;
  link: string;
}

export interface ThaiConsonantEntry extends OrderConsonantMeta {
  consonantClass: ConsonantClass;
  sound: string | null;
  initial: string | null;
  final: string | null;
  link: string | null;
  inCsv: boolean;
}

/**
 * Exact 44-consonant sequence from Order_8c75b66b.png (6 rows x 8 columns, 4 in final row).
 */
export const ORDER_PNG_CONSONANTS: OrderConsonantMeta[] = [
  // Row 1
  { order: 1, character: 'ก', readingName: 'goor-gai' },
  { order: 2, character: 'ข', readingName: 'khoor-khai' },
  { order: 3, character: 'ฃ', readingName: 'khoor-khuad', obsolete: true },
  { order: 4, character: 'ค', readingName: 'khoor-khwaai' },
  { order: 5, character: 'ฅ', readingName: 'khoor-khon', obsolete: true },
  { order: 6, character: 'ฆ', readingName: 'khoor-ra-khang' },
  { order: 7, character: 'ง', readingName: 'ngoor-nguu' },
  { order: 8, character: 'จ', readingName: 'joor-jaan' },

  // Row 2
  { order: 9, character: 'ฉ', readingName: 'choor-ching' },
  { order: 10, character: 'ช', readingName: 'choor-chaang' },
  { order: 11, character: 'ซ', readingName: 'soor-soo' },
  { order: 12, character: 'ฌ', readingName: 'choor-cheer' },
  { order: 13, character: 'ญ', readingName: 'yoor-ying' },
  { order: 14, character: 'ฎ', readingName: 'door-cha-daa' },
  { order: 15, character: 'ฏ', readingName: 'dtoor-bpa-dtak' },
  { order: 16, character: 'ฐ', readingName: 'toor-taan' },

  // Row 3
  { order: 17, character: 'ฑ', readingName: 'toor-mon-too' },
  { order: 18, character: 'ฒ', readingName: 'toor-puu-tao' },
  { order: 19, character: 'ณ', readingName: 'noor-naen' },
  { order: 20, character: 'ด', readingName: 'door-dek' },
  { order: 21, character: 'ต', readingName: 'dtoor-dtao' },
  { order: 22, character: 'ถ', readingName: 'thoor-thung' },
  { order: 23, character: 'ท', readingName: 'toor-ta-haan' },
  { order: 24, character: 'ธ', readingName: 'toor-tong' },

  // Row 4
  { order: 25, character: 'น', readingName: 'noor-nuu' },
  { order: 26, character: 'บ', readingName: 'boor-bai-mai' },
  { order: 27, character: 'ป', readingName: 'bpoor-bplaa' },
  { order: 28, character: 'ผ', readingName: 'poor-pueng' },
  { order: 29, character: 'ฝ', readingName: 'foor-faa' },
  { order: 30, character: 'พ', readingName: 'poor-paan' },
  { order: 31, character: 'ฟ', readingName: 'foor-fan' },
  { order: 32, character: 'ภ', readingName: 'poor-sam-pao' },

  // Row 5
  { order: 33, character: 'ม', readingName: 'moor-maa' },
  { order: 34, character: 'ย', readingName: 'yoor-yak' },
  { order: 35, character: 'ร', readingName: 'roor-ruea' },
  { order: 36, character: 'ล', readingName: 'loor-ling' },
  { order: 37, character: 'ว', readingName: 'woor-waen' },
  { order: 38, character: 'ศ', readingName: 'soor-saa-laa' },
  { order: 39, character: 'ษ', readingName: 'soor-rue-sii' },
  { order: 40, character: 'ส', readingName: 'soor-suea' },

  // Row 6
  { order: 41, character: 'ห', readingName: 'hoor-hiib' },
  { order: 42, character: 'ฬ', readingName: 'loor-ju-laa' },
  { order: 43, character: 'อ', readingName: 'oor-aang' },
  { order: 44, character: 'ฮ', readingName: 'hoor-nok-huuk' },
];

/**
 * RFC-4180 compliant CSV parser supporting UTF-8 BOM and quoted multiline fields.
 */
export function parseCsvRecords(rawCsv: string): string[][] {
  const text = rawCsv.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];

    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          currentField += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        currentField += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      currentRow.push(currentField);
      currentField = '';
    } else if (ch === '\r') {
      if (text[i + 1] === '\n') {
        i += 1;
      }
      currentRow.push(currentField);
      if (currentRow.some((cell) => cell.trim() !== '')) {
        rows.push(currentRow);
      }
      currentRow = [];
      currentField = '';
    } else if (ch === '\n') {
      currentRow.push(currentField);
      if (currentRow.some((cell) => cell.trim() !== '')) {
        rows.push(currentRow);
      }
      currentRow = [];
      currentField = '';
    } else {
      currentField += ch;
    }
  }

  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField);
    if (currentRow.some((cell) => cell.trim() !== '')) {
      rows.push(currentRow);
    }
  }

  return rows;
}

function normalizeClassValue(value: string): 'Low' | 'Mid' | 'High' {
  const cleaned = value.trim().toLowerCase();
  if (cleaned === 'low') return 'Low';
  if (cleaned === 'mid') return 'Mid';
  if (cleaned === 'high') return 'High';
  return 'Low';
}

export function buildConsonantMap(rawCsv: string): ThaiConsonantEntry[] {
  const records = parseCsvRecords(rawCsv);
  if (records.length === 0) {
    return ORDER_PNG_CONSONANTS.map((meta) => ({
      ...meta,
      consonantClass: 'Unlisted',
      sound: null,
      initial: null,
      final: null,
      link: null,
      inCsv: false,
    }));
  }

  const headers = records[0].map((h) => h.trim());
  const charIdx = headers.indexOf('Thai Consonant');
  const soundIdx = headers.indexOf('Sound');
  const classIdx = headers.indexOf('Class');
  const initialIdx = headers.indexOf('Initial');
  const finalIdx = headers.indexOf('Final');
  const linkIdx = headers.indexOf('Link');

  const csvByConsonant = new Map<string, CsvConsonantRow>();

  for (let i = 1; i < records.length; i += 1) {
    const row = records[i];
    const character = (row[charIdx] ?? '').trim();
    if (!character) continue;

    csvByConsonant.set(character, {
      character,
      sound: (row[soundIdx] ?? '').trim(),
      consonantClass: normalizeClassValue(row[classIdx] ?? ''),
      initial: (row[initialIdx] ?? '').trim(),
      final: (row[finalIdx] ?? '').trim(),
      link: (row[linkIdx] ?? '').trim(),
    });
  }

  return ORDER_PNG_CONSONANTS.map((meta) => {
    const match = csvByConsonant.get(meta.character);
    if (!match) {
      return {
        ...meta,
        consonantClass: 'Unlisted',
        sound: null,
        initial: null,
        final: null,
        link: null,
        inCsv: false,
      };
    }

    return {
      ...meta,
      consonantClass: match.consonantClass,
      sound: match.sound,
      initial: match.initial,
      final: match.final,
      link: match.link,
      inCsv: true,
    };
  });
}

export async function fetchThaiConsonants(): Promise<ThaiConsonantEntry[]> {
  const baseUrl = import.meta.env.BASE_URL || '/';
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  const response = await fetch(`${normalizedBase}assets/aistudio/Thai-Consonants_6db122e4.csv`);
  if (!response.ok) {
    throw new Error(`Unable to load consonant data (${response.status})`);
  }
  const csvText = await response.text();
  return buildConsonantMap(csvText);
}
