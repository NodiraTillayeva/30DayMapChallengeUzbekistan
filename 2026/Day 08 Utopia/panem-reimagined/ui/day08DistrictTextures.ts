type DistrictTexture = {
  number?: string
  specialization: string
  url: string
}

const textureUrl = (filename: string) => new URL(`assets/${filename}`, document.baseURI).href

export const DISTRICT_TEXTURES: Record<string, DistrictTexture> = {
  'UZ-BU': {
    number: '01',
    specialization: 'Goldcraft',
    url: textureUrl('day08-district01-linocut.webp'),
  },
  'UZ-TO': {
    number: '02',
    specialization: 'Peacekeepers',
    url: textureUrl('day08-district02-linocut.webp'),
  },
  'UZ-FA': {
    number: '03',
    specialization: 'Electronics',
    url: textureUrl('day08-district03-linocut.webp'),
  },
  'UZ-QR': {
    number: '04',
    specialization: 'Fisheries',
    url: textureUrl('day08-district04-linocut.webp'),
  },
  'UZ-SI': {
    number: '05',
    specialization: 'Energy',
    url: textureUrl('day08-district05-linocut.webp'),
  },
  'UZ-AN': {
    number: '06',
    specialization: 'Auto Assembly',
    url: textureUrl('day08-district06-linocut.webp'),
  },
  'UZ-JI': {
    number: '07',
    specialization: 'Forestry',
    url: textureUrl('day08-district07-linocut.webp'),
  },
  'UZ-NG': {
    number: '08',
    specialization: 'Textiles',
    url: textureUrl('day08-district08-linocut.webp'),
  },
  'UZ-XO': {
    number: '09',
    specialization: 'Agriculture',
    url: textureUrl('day08-district09-linocut.webp'),
  },
  'UZ-QA': {
    number: '10',
    specialization: 'Livestock',
    url: textureUrl('day08-district10-linocut.webp'),
  },
  'UZ-SA': {
    number: '11',
    specialization: 'Vineyards',
    url: textureUrl('day08-district11-linocut.webp'),
  },
  'UZ-NW': {
    number: '12',
    specialization: 'Gold Mines',
    url: textureUrl('day08-district12-linocut.webp'),
  },
  'UZ-SU': {
    number: '13',
    specialization: 'Underground Research',
    url: textureUrl('day08-district13-linocut.webp'),
  },
  'UZ-TK': {
    specialization: 'Capitol',
    url: textureUrl('day08-capitol-linocut.webp'),
  },
}
