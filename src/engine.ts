export type Finding = { id: string; method: string; category: string; output: string; explanation: string; score: number }
export type Analysis = { findings: Finding[]; observations: string[] }

const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const morse: Record<string, string> = {
  '.-':'A','-...':'B','-.-.':'C','-..':'D','.':'E','..-.':'F','--.':'G','....':'H','..':'I',
  '.---':'J','-.-':'K','.-..':'L','--':'M','-.':'N','---':'O','.--.':'P','--.-':'Q','.-.':'R',
  '...':'S','-':'T','..-':'U','...-':'V','.--':'W','-..-':'X','-.--':'Y','--..':'Z',
  '-----':'0','.----':'1','..---':'2','...--':'3','....-':'4','.....':'5','-....':'6','--...':'7','---..':'8','----.':'9'
}
const add = (out: Finding[], method: string, category: string, output: string, explanation: string, score: number) => {
  if (output && output !== method) out.push({ id: crypto.randomUUID(), method, category, output, explanation, score })
}
export function analyze(text: string): Analysis {
  const input = text.trim()
  const findings: Finding[] = []
  const observations: string[] = []
  if (!input) return { findings, observations: ['Aucun contenu à analyser.'] }
  if (/^(?:[1-9]|1\\d|2[0-6])(?:[\\s,;.-]+(?:[1-9]|1\\d|2[0-6]))+$/.test(input)) {\n    add(findings, 'A1Z26', 'Conversion', input.split(/[\\s,;.-]+/).map(n => alphabet[Number(n)-1] ?? '?').join(''), 'Conversion des nombres 1 à 26 en lettres.', 0.7)\n  }\n  if (/^[A-Za-z\s]+$/.test(input)) {
    observations.push('Le contenu utilise uniquement des lettres latines et des espaces.')
    for (let shift = 1; shift < 26; shift++) {
      const decoded = input.replace(/[A-Za-z]/g, c => {
        const base = c === c.toUpperCase() ? 65 : 97
        return String.fromCharCode((c.charCodeAt(0) - base - shift + 26) % 26 + base)
      })
      add(findings, `César −${shift}`, 'Substitution', decoded, `Chaque lettre est reculée de ${shift} position(s) dans l'alphabet.`, shift === 3 ? 0.8 : 0.35)
    }
    const atbash = input.replace(/[A-Za-z]/g, c => {
      const base = c === c.toUpperCase() ? 65 : 97
      return String.fromCharCode(base + 25 - (c.charCodeAt(0) - base))
    })
    add(findings, 'Atbash', 'Substitution', atbash, 'Alphabet inversé : A devient Z, B devient Y, etc.', 0.45)
    const letters = input.toUpperCase().replace(/[^A-Z]/g, '')
    if (letters.length >= 8) observations.push('Le texte pourrait aussi être une substitution, une transposition ou un message avec clé.')
  }
  if (/^[.\-\s/|]+$/.test(input) && /[.\-]/.test(input)) {
    const words = input.trim().split(/\s{2,}|\s*\/\s*/)
    const decoded = words.map(word => word.trim().split(/\s+/).map(code => morse[code] ?? '').join('')).join(' ')
    if (decoded.replace(/\s/g, '').length) add(findings, 'Morse', 'Codage', decoded, 'Lecture des points et traits selon l’alphabet Morse international. Les séparateurs peuvent nécessiter un ajustement.', 0.65)
  }
  if (/^[01\s]+$/.test(input) && input.replace(/\s/g, '').length >= 8) {
    const bits = input.replace(/\s/g, '')
    if (bits.length % 8 === 0) {
      const decoded = bits.match(/.{8}/g)!.map(byte => String.fromCharCode(parseInt(byte, 2))).join('')
      add(findings, 'Binaire / ASCII', 'Encodage', decoded, 'Découpage en octets de 8 bits puis conversion ASCII. Vérifier que le texte obtenu est lisible.', 0.75)
    } else observations.push(`La séquence contient ${bits.length} bits : elle ne forme pas un nombre entier d’octets de 8 bits.`)
  }
  if (/^[A-Za-z0-9+/]+={0,2}$/.test(input) && input.length >= 8 && input.length % 4 === 0) {
    try {
      const decoded = decodeURIComponent(Array.from(atob(input), c => '%' + c.charCodeAt(0).toString(16).padStart(2,'0')).join(''))
      add(findings, 'Base64 / UTF-8', 'Encodage', decoded, 'Décodage Base64 puis interprétation UTF-8.', 0.7)
    } catch { /* not valid UTF-8 Base64 */ }
  }
  const lines = input.split(/\r?\n/)
  if (lines.length >= 3) {
    const acrostic = lines.map(line => line.trim()[0] ?? '').join('')
    add(findings, 'Acrostiche', 'Extraction', acrostic, 'Extraction de la première lettre de chaque ligne.', 0.55)
    const telestiche = lines.map(line => line.trim().slice(-1)).join('')
    add(findings, 'Télestiche', 'Extraction', telestiche, 'Extraction de la dernière lettre de chaque ligne.', 0.4)
  }
  if (!observations.length) observations.push('Aucun motif évident détecté. Tester d’autres familles : extraction, transposition, clé, référence culturelle ou indice visuel.')
  findings.sort((a,b) => b.score - a.score)
  return { findings, observations }
}
export const methods = [
  ['César','Cryptographie','Décalage circulaire des lettres de l’alphabet.'],
  ['Atbash','Cryptographie','Substitution par alphabet inversé.'],
  ['A1Z26','Conversion','Chaque lettre est représentée par son rang alphabétique.'],
  ['Morse','Codage','Alphabet composé de points et de traits.'],
  ['Binaire / ASCII','Informatique','Conversion de groupes de bits en caractères.'],
  ['Base64','Informatique','Encodage de données en alphabet de 64 caractères.'],
  ['Acrostiche','Extraction','Lecture des premières lettres de lignes ou de mots.'],
  ['Télestiche','Extraction','Lecture des dernières lettres de lignes ou de mots.'],
  ['Vigenère','Cryptographie','Substitution polyalphabétique utilisant un mot-clé.'],
  ['Anagramme','Jeux de lettres','Réorganisation des lettres pour former un autre mot.']
] as const