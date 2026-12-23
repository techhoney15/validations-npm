import type { LanguageDetectionResult } from "./types";

interface ScriptEntry {
  name: string;
  regex: RegExp;
  country: string;
}

const UNKNOWN: LanguageDetectionResult = {
  name: "Unknown language detected",
  country: "Unknown",
};

const NUMBER: LanguageDetectionResult = {
  name: "number",
  country: "Unknown",
};

const BOOLEAN: LanguageDetectionResult = {
  name: "boolean",
  country: "Unknown",
};

// Order matters: the first matching entry wins. Supplementary-plane (astral) scripts use the `u` flag
// with `\u{...}` escapes so the ranges are interpreted correctly.
const SCRIPTS: ScriptEntry[] = [
  {
    name: "english",
    regex: /^(?=.*[A-Za-z])[A-Za-z0-9\s.,!?;:'"()&@#%$*+=/-]+$/,
    country: "United Kingdom, United States, Canada, Australia, etc.",
  },
  { name: "hindi", regex: /[\u0900-\u097F]/, country: "India" },
  { name: "bengali", regex: /[\u0980-\u09FF]/, country: "Bangladesh, India" },
  { name: "punjabi", regex: /[\u0A00-\u0A7F]/, country: "India, Pakistan" },
  { name: "gujarati", regex: /[\u0A80-\u0AFF]/, country: "India" },
  { name: "tamil", regex: /[\u0B80-\u0BFF]/, country: "India, Sri Lanka, Singapore" },
  { name: "telugu", regex: /[\u0C00-\u0C7F]/, country: "India" },
  { name: "kannada", regex: /[\u0C80-\u0CFF]/, country: "India" },
  { name: "malayalam", regex: /[\u0D00-\u0D7F]/, country: "India" },
  // Urdu-specific letters (ٹ ڈ ڑ ں ے); checked before Arabic, whose block contains them.
  { name: "urdu", regex: /[\u0679\u0688\u0691\u06BA\u06D2]/, country: "Pakistan, India" },
  { name: "arabic", regex: /[\u0600-\u06FF]/, country: "Saudi Arabia, Egypt, Iraq, Syria, etc." },
  { name: "russian", regex: /[\u0400-\u04FF]/, country: "Russia" },
  { name: "chinese", regex: /[\u4E00-\u9FFF]/, country: "China" },
  { name: "japanese", regex: /[\u3040-\u30FF]/, country: "Japan" },
  { name: "korean", regex: /[\uAC00-\uD7AF]/, country: "South Korea, North Korea" },
  { name: "thai", regex: /[\u0E00-\u0E7F]/, country: "Thailand" },
  { name: "hebrew", regex: /[\u0590-\u05FF]/, country: "Israel" },
  { name: "greek", regex: /[\u0370-\u03FF]/, country: "Greece, Cyprus" },
  {
    name: "spanish",
    regex: /[ñáéíóúüÑÁÉÍÓÚÜ]/,
    country: "Spain, Mexico, Argentina, Colombia, etc.",
  },
  {
    name: "french",
    regex: /[àâçéèêëîïôûùüÿœ]/i,
    country: "France, Belgium, Switzerland, Canada, etc.",
  },
  { name: "german", regex: /[äöüßÄÖÜ]/, country: "Germany, Austria, Switzerland" },
  { name: "sinhala", regex: /[\u0D80-\u0DFF]/, country: "Sri Lanka" },
  { name: "burmese", regex: /[\u1000-\u109F]/, country: "Myanmar" },
  { name: "khmer", regex: /[\u1780-\u17FF]/, country: "Cambodia" },
  { name: "lao", regex: /[\u0E80-\u0EFF]/, country: "Laos" },
  { name: "tibetan", regex: /[\u0F00-\u0FFF]/, country: "China (Tibet)" },
  { name: "georgian", regex: /[\u10A0-\u10FF]/, country: "Georgia" },
  { name: "armenian", regex: /[\u0530-\u058F]/, country: "Armenia" },
  { name: "mongolian", regex: /[\u1800-\u18AF]/, country: "Mongolia" },
  { name: "vietnamese", regex: /[ăâđêôơưĂÂĐÊÔƠƯ]/i, country: "Vietnam" },
  { name: "polish", regex: /[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]/, country: "Poland" },
  { name: "czech", regex: /[čďěňřšťžůČĎĚŇŘŠŤŽŮ]/, country: "Czech Republic" },
  { name: "slovak", regex: /[áäčďéíĺľňóôŕšťúýžÁÄČĎÉÍĹĽŇÓÔŔŠŤÚÝŽ]/, country: "Slovakia" },
  { name: "hungarian", regex: /[áéíóöőúüűÁÉÍÓÖŐÚÜŰ]/, country: "Hungary" },
  { name: "romanian", regex: /[ăâîșțĂÂÎȘȚ]/, country: "Romania, Moldova" },
  { name: "turkish", regex: /[çğıİöşüÇĞIİÖŞÜ]/, country: "Turkey" },
  { name: "portuguese", regex: /[ãõáâàçéêíóôúüÃÕÁÂÀÇÉÊÍÓÔÚÜ]/, country: "Portugal, Brazil" },
  { name: "italian", regex: /[àèéìíîòóùúÀÈÉÌÍÎÒÓÙÚ]/, country: "Italy, Switzerland" },
  { name: "swedish", regex: /[åäöÅÄÖ]/, country: "Sweden, Finland" },
  // Danish uses the same letters, so it cannot be told apart from Norwegian.
  { name: "norwegian", regex: /[æøåÆØÅ]/, country: "Norway, Denmark" },
  { name: "icelandic", regex: /[ðÐþÞæÆöÖ]/, country: "Iceland" },
  { name: "esperanto", regex: /[ĉĝĥĵŝŭĈĜĤĴŜŬ]/, country: "International" },
  { name: "syriac", regex: /[\u0700-\u074F]/, country: "Syria, Iraq" },
  { name: "thaana", regex: /[\u0780-\u07BF]/, country: "Maldives" },
  { name: "nko", regex: /[\u07C0-\u07FF]/, country: "West Africa (Guinea, Mali, etc.)" },
  { name: "samaritan", regex: /[\u0800-\u083F]/, country: "Israel (Samaritan community)" },
  { name: "mandaic", regex: /[\u0840-\u085F]/, country: "Iraq, Iran" },
  { name: "devanagariExtended", regex: /[\uA8E0-\uA8FF]/, country: "India, Nepal" },
  { name: "chakma", regex: /[\u{11100}-\u{1114F}]/u, country: "Bangladesh, India" },
  { name: "meeteiMayek", regex: /[\uABC0-\uABFF]/, country: "India" },
  { name: "sundanese", regex: /[\u1B80-\u1BBF]/, country: "Indonesia" },
  { name: "batak", regex: /[\u1BC0-\u1BFF]/, country: "Indonesia" },
  { name: "lepcha", regex: /[\u1C00-\u1C4F]/, country: "India, Nepal, Bhutan" },
  { name: "olChiki", regex: /[\u1C50-\u1C7F]/, country: "India" },
  { name: "vai", regex: /[\uA500-\uA63F]/, country: "Liberia, Sierra Leone" },
  { name: "saurashtra", regex: /[\uA880-\uA8DF]/, country: "India" },
  { name: "kayahLi", regex: /[\uA900-\uA92F]/, country: "Myanmar, Thailand" },
  { name: "rejang", regex: /[\uA930-\uA95F]/, country: "Indonesia" },
  { name: "javanese", regex: /[\uA980-\uA9DF]/, country: "Indonesia" },
  { name: "myanmarExtended", regex: /[\uAA60-\uAA7F]/, country: "Myanmar" },
  { name: "taiTham", regex: /[\u1A20-\u1AAF]/, country: "Thailand, Laos, China" },
  { name: "buginese", regex: /[\u1A00-\u1A1F]/, country: "Indonesia" },
  { name: "balinese", regex: /[\u1B00-\u1B7F]/, country: "Indonesia" },
  { name: "cham", regex: /[\uAA00-\uAA5F]/, country: "Vietnam, Cambodia" },
  { name: "taiViet", regex: /[\uAA80-\uAADF]/, country: "Vietnam" },
  { name: "newTaiLue", regex: /[\u1980-\u19DF]/, country: "China, Laos, Thailand" },
  { name: "khmerSymbols", regex: /[\u19E0-\u19FF]/, country: "Cambodia" },
  { name: "limbu", regex: /[\u1900-\u194F]/, country: "Nepal, India" },
  { name: "taiLe", regex: /[\u1950-\u197F]/, country: "China" },
  { name: "bassaVah", regex: /[\u{16AD0}-\u{16AFF}]/u, country: "Liberia" },
  { name: "bamum", regex: /[\uA6A0-\uA6FF]/, country: "Cameroon" },
  { name: "ethiopic", regex: /[\u1200-\u137F]/, country: "Ethiopia, Eritrea" },
  { name: "ethiopicSupplement", regex: /[\u1380-\u139F]/, country: "Ethiopia, Eritrea" },
  { name: "cherokee", regex: /[\u13A0-\u13FF]/, country: "United States (Cherokee Nation)" },
  { name: "canadianAboriginal", regex: /[\u1400-\u167F]/, country: "Canada" },
  { name: "ogham", regex: /[\u1680-\u169F]/, country: "Ireland (historical)" },
  { name: "runic", regex: /[\u16A0-\u16FF]/, country: "Scandinavia (historical)" },
  { name: "tagalog", regex: /[\u1700-\u171F]/, country: "Philippines" },
  { name: "hanunoo", regex: /[\u1720-\u173F]/, country: "Philippines" },
  { name: "buhid", regex: /[\u1740-\u175F]/, country: "Philippines" },
  { name: "tagbanwa", regex: /[\u1760-\u177F]/, country: "Philippines" },
  { name: "sylotiNagri", regex: /[\uA800-\uA82F]/, country: "Bangladesh, India" },
  { name: "tifinagh", regex: /[\u2D30-\u2D7F]/, country: "Morocco, Algeria, Mali, Niger" },
  { name: "osmanya", regex: /[\u{10480}-\u{104AF}]/u, country: "Somalia" },
  { name: "elbasan", regex: /[\u{10500}-\u{1052F}]/u, country: "Albania (historical)" },
  { name: "coptic", regex: /[\u2C80-\u2CFF]/, country: "Egypt" },
  { name: "glagolitic", regex: /[\u2C00-\u2C5F]/, country: "Croatia, Bulgaria (historical)" },
  { name: "gothic", regex: /[\u{10330}-\u{1034F}]/u, country: "Eastern Europe (historical)" },
  { name: "oldItalic", regex: /[\u{10300}-\u{1032F}]/u, country: "Italy (historical)" },
  {
    name: "deseret",
    regex: /[\u{10400}-\u{1044F}]/u,
    country: "United States (historical, Mormon)",
  },
  { name: "shavian", regex: /[\u{10450}-\u{1047F}]/u, country: "United Kingdom (constructed)" },
  { name: "linearB", regex: /[\u{10000}-\u{1007F}]/u, country: "Greece (historical)" },
  { name: "cypriotSyllabary", regex: /[\u{10800}-\u{1083F}]/u, country: "Cyprus (historical)" },
  { name: "phoenician", regex: /[\u{10900}-\u{1091F}]/u, country: "Lebanon, Syria (historical)" },
  { name: "lydian", regex: /[\u{10920}-\u{1093F}]/u, country: "Turkey (historical)" },
  { name: "carian", regex: /[\u{102A0}-\u{102DF}]/u, country: "Turkey (historical)" },
  { name: "lycian", regex: /[\u{10280}-\u{1029F}]/u, country: "Turkey (historical)" },
  { name: "oldPersian", regex: /[\u{103A0}-\u{103DF}]/u, country: "Iran (historical)" },
  { name: "ugaritic", regex: /[\u{10380}-\u{1039F}]/u, country: "Syria (historical)" },
  { name: "oldSouthArabian", regex: /[\u{10A60}-\u{10A7F}]/u, country: "Yemen (historical)" },
  { name: "imperialAramaic", regex: /[\u{10840}-\u{1085F}]/u, country: "Middle East (historical)" },
  { name: "palmyrene", regex: /[\u{10860}-\u{1087F}]/u, country: "Syria (historical)" },
  { name: "nabataean", regex: /[\u{10880}-\u{108AF}]/u, country: "Jordan (historical)" },
  { name: "hatran", regex: /[\u{108E0}-\u{108FF}]/u, country: "Iraq (historical)" },
  { name: "phagsPa", regex: /[\uA840-\uA87F]/, country: "China (historical)" },
  {
    name: "kharoshthi",
    regex: /[\u{10A00}-\u{10A5F}]/u,
    country: "Pakistan, Afghanistan (historical)",
  },
  { name: "kaithi", regex: /[\u{11080}-\u{110CF}]/u, country: "India" },
  { name: "soraSompeng", regex: /[\u{110D0}-\u{110FF}]/u, country: "India" },
  { name: "mahajani", regex: /[\u{11150}-\u{1117F}]/u, country: "India (historical)" },
  { name: "sharada", regex: /[\u{11180}-\u{111DF}]/u, country: "India, Pakistan" },
  { name: "khojki", regex: /[\u{11200}-\u{1124F}]/u, country: "Pakistan, India" },
  { name: "multani", regex: /[\u{11280}-\u{112AF}]/u, country: "Pakistan" },
  { name: "khudawadi", regex: /[\u{112B0}-\u{112FF}]/u, country: "Pakistan" },
  { name: "grantha", regex: /[\u{11300}-\u{1137F}]/u, country: "India" },
  { name: "newa", regex: /[\u{11400}-\u{1147F}]/u, country: "Nepal" },
  { name: "tirhuta", regex: /[\u{11480}-\u{114DF}]/u, country: "India, Nepal" },
  { name: "siddham", regex: /[\u{11580}-\u{115FF}]/u, country: "India, Nepal (historical)" },
  { name: "modi", regex: /[\u{11600}-\u{1165F}]/u, country: "India (historical)" },
  { name: "takri", regex: /[\u{11680}-\u{116CF}]/u, country: "India, Pakistan" },
  { name: "ahom", regex: /[\u{11700}-\u{1173F}]/u, country: "India" },
  { name: "warangCiti", regex: /[\u{118A0}-\u{118FF}]/u, country: "India" },
  { name: "zanabazarSquare", regex: /[\u{11A00}-\u{11A4F}]/u, country: "Mongolia" },
  { name: "soyombo", regex: /[\u{11A50}-\u{11AAF}]/u, country: "Mongolia" },
  { name: "pauCinHau", regex: /[\u{11AC0}-\u{11AFF}]/u, country: "Myanmar" },
  { name: "bhaiksuki", regex: /[\u{11C00}-\u{11C6F}]/u, country: "India, Nepal" },
  { name: "marchen", regex: /[\u{11C70}-\u{11CBF}]/u, country: "China (Tibet)" },
  { name: "masaramGondi", regex: /[\u{11D00}-\u{11D5F}]/u, country: "India" },
  { name: "gunjalaGondi", regex: /[\u{11D60}-\u{11DAF}]/u, country: "India" },
  { name: "makasar", regex: /[\u{11EE0}-\u{11EFF}]/u, country: "Indonesia" },
  { name: "kawi", regex: /[\u{11F00}-\u{11F5F}]/u, country: "Indonesia (historical)" },
  { name: "lisu", regex: /[\uA4D0-\uA4FF]/, country: "China, Myanmar, Thailand, India" },
  {
    name: "duployan",
    regex: /[\u{1BC00}-\u{1BC9F}]/u,
    country: "France, Canada, United States (historical)",
  },
  { name: "mro", regex: /[\u{16A40}-\u{16A6F}]/u, country: "Bangladesh" },
  { name: "brahmi", regex: /[\u{11000}-\u{1107F}]/u, country: "India (historical)" },
  {
    name: "pahawhHmong",
    regex: /[\u{16B00}-\u{16B8F}]/u,
    country: "Laos, Vietnam, China, Thailand",
  },
  { name: "medefaidrin", regex: /[\u{16E40}-\u{16E9F}]/u, country: "Nigeria" },
  { name: "miao", regex: /[\u{16F00}-\u{16F9F}]/u, country: "China" },
  { name: "tangut", regex: /[\u{17000}-\u{187FF}]/u, country: "China (historical)" },
  { name: "tangutComponents", regex: /[\u{18800}-\u{18AFF}]/u, country: "China (historical)" },
  { name: "kanaSupplement", regex: /[\u{1B000}-\u{1B0FF}]/u, country: "Japan" },
  { name: "kanaExtendedA", regex: /[\u{1B100}-\u{1B12F}]/u, country: "Japan" },
  { name: "nushu", regex: /[\u{1B170}-\u{1B2FF}]/u, country: "China" },
  { name: "signWriting", regex: /[\u{1D800}-\u{1DAAF}]/u, country: "International" },
  {
    name: "adlam",
    regex: /[\u{1E900}-\u{1E95F}]/u,
    country: "Guinea, Nigeria, Liberia, Sierra Leone",
  },
  { name: "osage", regex: /[\u{104B0}-\u{104FF}]/u, country: "United States (Osage Nation)" },
  {
    name: "caucasianAlbanian",
    regex: /[\u{10530}-\u{1056F}]/u,
    country: "Azerbaijan (historical)",
  },
  { name: "linearA", regex: /[\u{10600}-\u{1077F}]/u, country: "Greece (historical)" },
  { name: "latinExtendedAdditional", regex: /[\u1E00-\u1EFF]/, country: "Europe" },
  { name: "latinExtendedC", regex: /[\u2C60-\u2C7F]/, country: "Europe" },
  { name: "latinExtendedD", regex: /[\uA720-\uA7FF]/, country: "Europe" },
  { name: "latinExtendedE", regex: /[\uAB30-\uAB6F]/, country: "Europe" },
  { name: "cyrillicExtendedA", regex: /[\u2DE0-\u2DFF]/, country: "Russia, Eastern Europe" },
  { name: "cyrillicExtendedB", regex: /[\uA640-\uA69F]/, country: "Russia, Eastern Europe" },
  { name: "cyrillicExtendedC", regex: /[\u1C80-\u1C8F]/, country: "Russia, Eastern Europe" },
  { name: "arabicSupplement", regex: /[\u0750-\u077F]/, country: "Middle East, North Africa" },
  { name: "arabicExtendedA", regex: /[\u08A0-\u08FF]/, country: "Middle East, North Africa" },
  { name: "arabicExtendedB", regex: /[\u0870-\u089F]/, country: "Middle East, North Africa" },
  {
    name: "arabicPresentationFormsA",
    regex: /[\uFB50-\uFDFF]/,
    country: "Middle East, North Africa",
  },
  {
    name: "arabicPresentationFormsB",
    regex: /[\uFE70-\uFEFF]/,
    country: "Middle East, North Africa",
  },
  {
    name: "tamilSupplement",
    regex: /[\u{11FC0}-\u{11FFF}]/u,
    country: "India, Sri Lanka, Singapore",
  },
  {
    name: "cjkUnifiedIdeographsExtensionA",
    regex: /[\u3400-\u4DBF]/,
    country: "China, Japan, Korea",
  },
  {
    name: "cjkUnifiedIdeographsExtensionB",
    regex: /[\u{20000}-\u{2A6DF}]/u,
    country: "China, Japan, Korea",
  },
  {
    name: "cjkUnifiedIdeographsExtensionC",
    regex: /[\u{2A700}-\u{2B73F}]/u,
    country: "China, Japan, Korea",
  },
  {
    name: "cjkUnifiedIdeographsExtensionD",
    regex: /[\u{2B740}-\u{2B81F}]/u,
    country: "China, Japan, Korea",
  },
  {
    name: "cjkUnifiedIdeographsExtensionE",
    regex: /[\u{2B820}-\u{2CEAF}]/u,
    country: "China, Japan, Korea",
  },
  {
    name: "cjkUnifiedIdeographsExtensionF",
    regex: /[\u{2CEB0}-\u{2EBEF}]/u,
    country: "China, Japan, Korea",
  },
  { name: "cjkCompatibilityIdeograph", regex: /[\uF900-\uFAFF]/, country: "China, Japan, Korea" },
  {
    name: "cjkCompatibilityIdeographsSupplement",
    regex: /[\u{2F800}-\u{2FA1F}]/u,
    country: "China, Japan, Korea",
  },
  { name: "yiSyllables", regex: /[\uA000-\uA48F]/, country: "China" },
  { name: "yiRadicals", regex: /[\uA490-\uA4CF]/, country: "China" },
  { name: "hanifiRohingya", regex: /[\u{10D00}-\u{10D3F}]/u, country: "Myanmar, Bangladesh" },
  { name: "latin", regex: /[A-Za-z]/, country: "Europe, Americas, Africa, Oceania" },
];

/**
 * Detects the language (or Unicode script) of a piece of text using character ranges.
 *
 * Always returns a `{ name, country }` object. Numbers (and digit-only strings) return
 * `{ name: "number" }`, booleans `{ name: "boolean" }` and anything unrecognised
 * `{ name: "Unknown language detected" }`.
 *
 * This is a lightweight heuristic based on characters, not a statistical language model: Latin-script
 * languages are recognised by their accented letters and plain ASCII text is reported as English.
 */
export function detectLanguage(input: unknown): LanguageDetectionResult {
  if (typeof input === "number" || typeof input === "bigint") return { ...NUMBER };
  if (typeof input === "boolean") return { ...BOOLEAN };
  if (typeof input !== "string") return { ...UNKNOWN };

  const text = input.trim();
  if (text === "") return { ...UNKNOWN };
  if (/^\d+$/.test(text)) return { ...NUMBER };

  for (const { name, country, regex } of SCRIPTS) {
    if (regex.test(text)) return { name, country };
  }
  return { ...UNKNOWN };
}
