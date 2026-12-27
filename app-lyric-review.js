// ../../../../../../private/tmp/hangul-pages-release-tools/src/core/hangul.js
var onsets = [..."\u3131\u3132\u3134\u3137\u3138\u3139\u3141\u3142\u3143\u3145\u3146\u3147\u3148\u3149\u314A\u314B\u314C\u314D\u314E"];
var vowels = [..."\u314F\u3150\u3151\u3152\u3153\u3154\u3155\u3156\u3157\u3158\u3159\u315A\u315B\u315C\u315D\u315E\u315F\u3160\u3161\u3162\u3163"];
var codas = ["", ..."\u3131\u3132\u3133\u3134\u3135\u3136\u3137\u3139\u313A\u313B\u313C\u313D\u313E\u313F\u3140\u3141\u3142\u3144\u3145\u3146\u3147\u3148\u314A\u314B\u314C\u314D\u314E"];
var letters = { onset: onsets, vowel: vowels, coda: codas };
var labels = { onset: "\u521D\u58F0", vowel: "\u4E2D\u58F0", coda: "\u7EC8\u58F0" };
var compoundCodas = {
  \u3133: "\u3131\u3145",
  \u3135: "\u3134\u3148",
  \u3136: "\u3134\u314E",
  \u313A: "\u3139\u3131",
  \u313B: "\u3139\u3141",
  \u313C: "\u3139\u3142",
  \u313D: "\u3139\u3145",
  \u313E: "\u3139\u314C",
  \u313F: "\u3139\u314D",
  \u3140: "\u3139\u314E",
  \u3144: "\u3142\u3145"
};
var base = 44032;
var onsetStride = vowels.length * codas.length;
var syllableCount = onsets.length * onsetStride;
function compose(onset, vowel, coda = "") {
  const l = onsets.indexOf(onset);
  const v = vowels.indexOf(vowel);
  const t = codas.indexOf(coda);
  if (l < 0 || v < 0 || t < 0) return null;
  return String.fromCodePoint(base + l * onsetStride + v * codas.length + t);
}
function decompose(glyph) {
  if (typeof glyph !== "string" || glyph.length !== 1) return null;
  const offset = glyph.charCodeAt(0) - base;
  if (!(offset >= 0 && offset < syllableCount)) return null;
  const l = Math.floor(offset / onsetStride);
  const v = Math.floor(offset / codas.length) % vowels.length;
  const t = offset % codas.length;
  return { glyph, onset: onsets[l], vowel: vowels[v], coda: codas[t] };
}
var textParts = /[\u1100-\u1112][\u1161-\u1175][\u11a8-\u11c2]?|[\uac00-\ud7a3][\u11a8-\u11c2]?|[\s\S]/gu;
function tokenize(text) {
  const parts = [];
  for (const { 0: raw, index } of text.matchAll(textParts)) {
    const syllable = decompose(raw.normalize("NFC"));
    if (syllable || raw.codePointAt(0) > 65535 || raw.length === 1) {
      parts.push({ raw, syllable, start: index, end: index + raw.length });
    } else {
      parts.push({ raw: raw[0], syllable: decompose(raw[0]), start: index, end: index + 1 });
      parts.push({ raw: raw[1], syllable: null, start: index + 1, end: index + 2 });
    }
  }
  return parts;
}
function combinations(role, glyph, { onset = "\u3131", coda = "" } = {}) {
  if (!Object.hasOwn(letters, role) || !letters[role].includes(glyph)) return [];
  if (role === "onset") return vowels.map((vowel) => compose(glyph, vowel, coda));
  if (role === "vowel") return onsets.map((initial) => compose(initial, glyph, coda));
  return vowels.map((vowel) => compose(onset, vowel, glyph));
}

// ../../../../../../private/tmp/hangul-pages-release-tools/src/data/sound-rules.js
var soundRules = [
  {
    id: "tensing",
    title: "\u7D27\u97F3\u5316",
    when: "\u524D\u4E00\u97F3\u8282\u4EE5 \u3131\u3001\u3137\u3001\u3142 \u7C7B\u6536\u97F3\u7ED3\u5C3E\uFF0C\u540E\u4E00\u97F3\u8282\u4EE5\u666E\u901A\u97F3 \u3131\u3001\u3137\u3001\u3142\u3001\u3145\u3001\u3148 \u5F00\u5934\u3002\u53E6\u6709\u8BCD\u5C3E\u548C\u590D\u5408\u8BCD\u7B49\u73AF\u5883\u7684\u4E13\u95E8\u89C4\u5219\u3002",
    effect: "\u540E\u4E00\u4E2A\u666E\u901A\u97F3\u5206\u522B\u8BFB\u4F5C \u3132\u3001\u3138\u3001\u3143\u3001\u3146\u3001\u3149\u3002\u5B98\u65B9\u7F57\u9A6C\u5B57\u901A\u5E38\u4FDD\u7559\u539F\u6765\u7684\u666E\u901A\u97F3\u5199\u6CD5\u3002",
    examples: ["\uD559\uAD50", "\uC788\uC744 \uAC70\uC57C", "\uC0B4\uC9DD \uB2EE\uACE0"]
  },
  {
    id: "liaison",
    title: "\u8FDE\u97F3",
    when: "\u5355\u6536\u97F3\u6216\u53CC\u5199\u6536\u97F3\u540E\u9762\u7D27\u63A5\u5143\u97F3\u5F00\u5934\u7684\u52A9\u8BCD\u3001\u8BCD\u5C3E\u6216\u540E\u7F00\u3002",
    effect: "\u6536\u97F3\u79FB\u5230\u4E0B\u4E00\u97F3\u8282\u7684\u521D\u58F0\uFF0C\u4FDD\u7559\u539F\u8F85\u97F3\u3002\u4F8B\u5982\u539F\u6536\u97F3\u662F \u314A\uFF0C\u8FDE\u8FC7\u53BB\u4ECD\u8BFB \u314A\u3002\u590D\u5408\u6536\u97F3\u3001\u314E \u548C\u816D\u97F3\u5316\u6709\u4E13\u95E8\u89C4\u5219\u3002",
    examples: ["\uAF43\uC774"]
  },
  {
    id: "palatalization",
    title: "\u816D\u97F3\u5316",
    when: "\u6536\u97F3 \u3137\u3001\u314C \u540E\u63A5\u4EE5 \u3163 \u5F00\u5934\u7684\u52A9\u8BCD\u6216\u540E\u7F00\u3002",
    effect: "\u3137 \u53D8\u4E3A \u3148\u3001\u314C \u53D8\u4E3A \u314A\uFF0C\u8BFB\u5728\u540E\u4E00\u97F3\u8282\u7684\u521D\u58F0\u4F4D\u7F6E\u3002",
    examples: ["\uAC19\uC774"]
  },
  {
    id: "nasalization",
    title: "\u9F3B\u97F3\u5316",
    when: "\u3131\u3001\u3137\u3001\u3142 \u7C7B\u6536\u97F3\u540E\u9762\u7D27\u63A5\u9F3B\u97F3 \u3134 \u6216 \u3141\u3002\u4E24\u4E2A\u8BCD\u8FDE\u6210\u4E00\u7EC4\u8BFB\u65F6\u4E5F\u4F1A\u51FA\u73B0\u3002",
    effect: "\u524D\u4E00\u4E2A\u6536\u97F3\u5206\u522B\u8BFB\u6210 \u3147\u3001\u3134\u3001\u3141\uFF0C\u540E\u9762\u7684\u9F3B\u97F3\u4FDD\u7559\u3002",
    examples: ["\uBA39\uB294", "\uBC25 \uBA39\uB294\uB2E4"]
  },
  {
    id: "liquid",
    title: "\u6D41\u97F3\u5316",
    when: "\u3134 \u548C \u3139 \u76F8\u90BB\uFF0C\u5728\u9002\u7528\u7684\u8BCD\u91CC\u3002\u4F8B\u5982 \u3134 \u4F5C\u6536\u97F3\uFF0C\u540E\u4E00\u97F3\u8282\u4EE5 \u3139 \u5F00\u5934\u3002",
    effect: "\u3134 \u8BFB\u6210 \u3139\uFF0C\u4E24\u4E2A\u76F8\u90BB\u7684 \u3139 \u5728\u7F57\u9A6C\u5B57\u4E2D\u5199\u6210 ll\u3002\u90E8\u5206\u8BCD\u6709\u4E0D\u540C\u7684\u8BFB\u6CD5\u3002",
    examples: ["\uC2E0\uB77C"]
  },
  {
    id: "aspiration",
    title: "\u9001\u6C14\u97F3\u5316",
    when: "\u5728\u9002\u7528\u7684\u7EC4\u5408\u91CC\uFF0C\u314E \u4E0E\u76F8\u90BB\u7684\u666E\u901A\u585E\u97F3\u6216\u585E\u64E6\u97F3\u76F8\u9047\u3002\u4F8B\u5982\u6536\u97F3 \u314E \u540E\u9762\u7D27\u63A5\u521D\u58F0 \u3131\u3001\u3137 \u6216 \u3148\u3002",
    effect: "\u4E24\u4E2A\u8F85\u97F3\u5408\u6210\u9001\u6C14\u97F3\u3002\u5728\u8FD9\u4E2A\u73AF\u5883\u91CC\uFF0C\u314E \u4E0E \u3131\u3001\u3137\u3001\u3148 \u5206\u522B\u5408\u6210 \u314B\u3001\u314C\u3001\u314A\u3002",
    examples: ["\uC88B\uB2E4"]
  },
  {
    id: "h-deletion",
    title: "\u314E \u8131\u843D",
    when: "\u8BCD\u5E72\u4EE5 \u314E\u3001\u3136\u3001\u3140 \u6536\u5C3E\uFF0C\u540E\u63A5\u5143\u97F3\u5F00\u5934\u7684\u8BCD\u5C3E\u6216\u540E\u7F00\u3002",
    effect: "\u314E \u4E0D\u53D1\u97F3\u3002\u590D\u5408\u6536\u97F3\u91CC\u5269\u4E0B\u7684 \u3134 \u6216 \u3139 \u53EF\u4EE5\u8FDE\u5230\u4E0B\u4E00\u97F3\u8282\u3002",
    examples: ["\uC88B\uC544"]
  },
  {
    id: "final",
    title: "\u6536\u97F3\u4EE3\u8868\u97F3",
    when: "\u8F85\u97F3\u5904\u5728\u8BCD\u672B\uFF0C\u6216\u540E\u9762\u7D27\u63A5\u8F85\u97F3\u4E14\u9002\u7528\u6536\u97F3\u89C4\u5219\u3002",
    effect: "\u6536\u97F3\u5F52\u5230 \u3131\u3001\u3134\u3001\u3137\u3001\u3139\u3001\u3141\u3001\u3142\u3001\u3147 \u4E03\u7C7B\u4E4B\u4E00\u3002\u4F8B\u5982 \u3145\u3001\u3148\u3001\u314A \u5728\u8FD9\u4E2A\u4F4D\u7F6E\u5F52\u5230 \u3137\u3002",
    examples: ["\uC637"]
  },
  {
    id: "cluster",
    title: "\u590D\u5408\u6536\u97F3",
    when: "\u7531\u4E24\u4E2A\u4E0D\u540C\u8F85\u97F3\u7EC4\u6210\u7684\u6536\u97F3\u4F4D\u4E8E\u8BCD\u672B\u6216\u8F85\u97F3\u524D\u3002",
    effect: "\u901A\u5E38\u53EA\u4FDD\u7559\u5176\u4E2D\u4E00\u4E2A\u8F85\u97F3\u3002\u4F8B\u5982 \u313A \u901A\u5E38\u4FDD\u7559 \u3131\uFF0C\u90E8\u5206\u8BCD\u5C3E\u73AF\u5883\u4F1A\u4FDD\u7559 \u3139\u3002\u540E\u4E00\u4E2A\u97F3\u8282\u8FD8\u53EF\u80FD\u53D1\u751F\u7D27\u97F3\u5316\u3002",
    examples: ["\uC77D\uB2E4"]
  },
  {
    id: "n-insertion",
    title: "\u3134 \u6DFB\u52A0",
    when: "\u5728\u9002\u7528\u7684\u590D\u5408\u8BCD\u6216\u6D3E\u751F\u8BCD\u91CC\uFF0C\u524D\u4E00\u6210\u5206\u4EE5\u8F85\u97F3\u7ED3\u5C3E\uFF0C\u540E\u4E00\u6210\u5206\u4EE5 \uC774\u3001\uC57C\u3001\uC5EC\u3001\uC694\u3001\uC720 \u5F00\u5934\u3002",
    effect: "\u540E\u4E00\u6210\u5206\u53EF\u589E\u52A0\u521D\u58F0 \u3134\u3002\u54EA\u4E9B\u8BCD\u9002\u7528\u8981\u770B\u6784\u8BCD\u548C\u6807\u51C6\u8BFB\u6CD5\uFF0C\u6709\u4E9B\u8BCD\u5141\u8BB8\u76F4\u63A5\u8FDE\u8BFB\u3002",
    examples: ["\uC19C\uC774\uBD88", "\uAC80\uC5F4", "\uAE08\uC735"]
  },
  {
    id: "vowels",
    title: "\u5141\u8BB8\u7684\u5143\u97F3\u8BFB\u6CD5",
    when: "\u5148\u770B\u5143\u97F3\u5728\u8BCD\u91CC\u7684\u4F4D\u7F6E\u548C\u4F5C\u7528\u3002\u52A9\u8BCD \uC758\u3001\u8BCD\u5185\u975E\u9996\u97F3\u8282\u7684 \uC758\u3001\uC608 \u548C \uB840 \u4EE5\u5916\u7684 \u3156\uFF0C\u4EE5\u53CA \u315A \u548C \u315F\uFF0C\u90FD\u6709\u5404\u81EA\u7684\u5141\u8BB8\u8BFB\u6CD5\u3002",
    effect: "\u52A9\u8BCD \uC758 \u53EF\u8BFB \u3154\uFF0C\u8BCD\u5185\u975E\u9996\u97F3\u8282\u7684 \uC758 \u53EF\u8BFB \u3163\u3002\u9002\u7528\u65F6 \u3156 \u53EF\u8BFB \u3154\uFF1B\u315A\u3001\u315F \u53EF\u8BFB\u5355\u5143\u97F3\u6216\u53CC\u5143\u97F3\u3002\u6574\u8BCD\u7F57\u9A6C\u5B57\u6309\u539F\u5219\u8BFB\u6CD5\u6807\u6CE8\u3002",
    examples: ["\uB108\uB9CC\uC758", "\uBBFC\uC8FC\uC8FC\uC758", "\uC2DC\uACC4", "\uD68C\uC0AC", "\uADC0\uAC00"]
  },
  {
    id: "vowel-ending",
    title: "\u8BCD\u5C3E\u7684\u5141\u8BB8\u8BFB\u6CD5",
    when: "\u52A8\u8BCD\u8BCD\u5E72\u4EE5 \u3163\u3001\u315A \u6216 \u315F \u7ED3\u5C3E\uFF0C\u540E\u9762\u63A5\u8BCD\u5C3E -\uC5B4\u3002\uC774\uC624\u3001\uC544\uB2C8\uC624 \u6709\u76F8\u8FD1\u7684\u89C4\u5219\u3002",
    effect: "-\uC5B4 \u53EF\u4EE5\u8BFB\u6210 \uC5EC\u3002\uC774\uC624 \u548C \uC544\uB2C8\uC624 \u7684 -\uC624 \u4E5F\u53EF\u8BFB\u6210 \uC694\u3002",
    examples: ["\uB418\uC5B4", "\uD53C\uC5B4", "\uC544\uB2C8\uC624"]
  },
  {
    id: "sai-siot",
    title: "\u590D\u5408\u8BCD\u7684\u8FDE\u63A5 \u3145",
    when: "\u590D\u5408\u8BCD\u5199\u6709\u8FDE\u63A5\u7528\u7684 \u3145\uFF0C\u540E\u4E00\u6210\u5206\u4EE5 \u3131\u3001\u3137\u3001\u3142\u3001\u3145 \u6216 \u3148 \u5F00\u5934\u3002",
    effect: "\u540E\u4E00\u4E2A\u5B57\u8BFB\u7D27\u97F3\u3002\u524D\u4E00\u4E2A\u5B57\u7684 \u3145 \u539F\u5219\u4E0A\u7701\u7565\uFF0C\u4E5F\u53EF\u4EE5\u8BFB\u6210\u6536\u97F3 \u3137\u3002",
    examples: ["\uB0C7\uAC00", "\uC0DB\uBCC4"]
  }
];

// ../../../../../../private/tmp/hangul-pages-release-tools/src/core/sound-comparison.js
var syllables = (text) => tokenize(text).flatMap((part) => part.syllable ? [part.syllable] : []);
var components = (syllable, role) => [...role === "coda" && compoundCodas[syllable.coda] || syllable[role]];
function describe(syllable, other) {
  return {
    glyph: syllable.glyph,
    letters: Object.keys(labels).flatMap((role) => {
      const current = components(syllable, role);
      const opposite = components(other, role);
      if (!current.length && opposite.length) return [{ glyph: "\u2014", role, changed: true }];
      return current.map((glyph) => ({ glyph, role, changed: !opposite.includes(glyph) }));
    })
  };
}
function compareSounds(original, reading) {
  const before = syllables(original);
  return reading.split(/\s*\/\s*/).map((variant) => {
    const after = syllables(variant);
    if (!before.length || before.length !== after.length) return { variant, rows: [] };
    const rows = before.map((syllable, i) => ({
      before: describe(syllable, after[i]),
      after: describe(after[i], syllable)
    }));
    return { variant, rows };
  });
}

// ../../../../../../private/tmp/hangul-pages-release-tools/src/core/lyric-import.js
var lyricLimit = 6e3;
var lyricFileLimit = 64 * 1024;
function readLyricText(bytes, filename) {
  if (!/\.(txt|lrc)$/i.test(filename)) throw new Error("\u8BF7\u9009\u62E9 TXT \u6216 LRC \u6587\u672C\u6587\u4EF6\u3002");
  if (bytes.byteLength > lyricFileLimit) throw new Error("\u6B4C\u8BCD\u6587\u4EF6\u4E0D\u80FD\u8D85\u8FC7 64 KB\u3002");
  let text;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    throw new Error("\u8BF7\u5148\u628A\u6587\u4EF6\u53E6\u5B58\u4E3A UTF-8 \u7F16\u7801\u7684 TXT \u6216 LRC\u3002");
  }
  if (/\u0000/u.test(text)) throw new Error("\u6587\u4EF6\u5305\u542B\u65E0\u6548\u7684\u6587\u672C\u5B57\u7B26\u3002");
  text = text.replace(/\r\n?/g, "\n");
  if (/\.lrc$/i.test(filename)) {
    text = text.split("\n").filter((line) => !/^\s*\[(?:ar|al|ti|au|by|offset|re|ve|length|id):[^\]]*\]\s*$/i.test(line)).map((line) => line.replace(/^\s*(?:\[\d+:\d{2}(?:[.:]\d{1,3})?\])+\s*/, "")).join("\n");
  }
  if (!text.trim()) throw new Error("\u8FD9\u4E2A\u6587\u4EF6\u6CA1\u6709\u53EF\u5206\u6790\u7684\u6B4C\u8BCD\u6587\u672C\u3002");
  if (text.length > lyricLimit) throw new Error("\u6B4C\u8BCD\u6B63\u6587\u6700\u591A 6000 \u5B57\u7B26\uFF0C\u8BF7\u9009\u53D6\u8981\u5B66\u4E60\u7684\u6BB5\u843D\u3002");
  return text;
}

// ../../../../../../private/tmp/hangul-pages-release-tools/src/data/pronunciation-steps.js
var pronunciationSteps = {
  \uD558\uC5FC\uC5C6\uC774: [
    { form: "\uD558\uC5EC\uBA4A\uC774", reason: "\u5148\u628A \uC5FC \u7684\u6536\u97F3 \u3141 \u79FB\u5230 \uC5C6 \u7684\u521D\u58F0\u4F4D\u7F6E\u3002\u8FD9\u91CC\u7528 \uBA4A \u8868\u793A\u79FB\u5165 \u3141 \u540E\u3001\u5C1A\u672A\u5904\u7406 \u3144 \u7684\u72B6\u6001\u3002" },
    { form: "\uD558\uC5EC\uBA49\uC528", reason: "\u5904\u7406 \u3144 \u65F6\uFF0C\u3142 \u7559\u4F5C\u6536\u97F3\uFF0C\u3145 \u79FB\u5230 \uC774 \u7684\u521D\u58F0\u5E76\u8BFB\u4F5C \u3146\u3002\u6B63\u5F0F\u6574\u8BCD\u7F57\u9A6C\u5B57\u4ECD\u7528 s\u3002" }
  ],
  \uC77D\uB2E4: [
    { form: "\uC775\uB2E4", reason: "\u313A \u5728\u8FD9\u4E2A\u8BCD\u7684 \u3137 \u524D\u53EA\u4FDD\u7559 \u3131\u3002" },
    { form: "\uC775\uB530", reason: "\u540E\u4E00\u4E2A \u3137 \u5728\u6536\u97F3 \u3131 \u4E4B\u540E\u8BFB\u6210 \u3138\u3002\u6B63\u5F0F\u6574\u8BCD\u7F57\u9A6C\u5B57\u4ECD\u7528 d\u3002" }
  ],
  \uC788\uB2E4: [
    { form: "\uC77B\uB2E4", reason: "\u3146 \u5728\u8F85\u97F3\u524D\u5F52\u4E3A\u6536\u97F3 \u3137\u3002" },
    { form: "\uC77B\uB530", reason: "\u540E\u4E00\u4E2A \u3137 \u5728\u6536\u97F3 \u3137 \u4E4B\u540E\u8BFB\u6210 \u3138\u3002\u6B63\u5F0F\u6574\u8BCD\u7F57\u9A6C\u5B57\u4ECD\u7528 d\u3002" }
  ]
};

// ../../../../../../private/tmp/hangul-pages-release-tools/src/core/romanization.js
var initials = {
  \u3131: "g",
  \u3132: "kk",
  \u3134: "n",
  \u3137: "d",
  \u3138: "tt",
  \u3139: "r",
  \u3141: "m",
  \u3142: "b",
  \u3143: "pp",
  \u3145: "s",
  \u3146: "ss",
  \u3147: "",
  \u3148: "j",
  \u3149: "jj",
  \u314A: "ch",
  \u314B: "k",
  \u314C: "t",
  \u314D: "p",
  \u314E: "h"
};
var medials = {
  \u314F: "a",
  \u3150: "ae",
  \u3151: "ya",
  \u3152: "yae",
  \u3153: "eo",
  \u3154: "e",
  \u3155: "yeo",
  \u3156: "ye",
  \u3157: "o",
  \u3158: "wa",
  \u3159: "wae",
  \u315A: "oe",
  \u315B: "yo",
  \u315C: "u",
  \u315D: "wo",
  \u315E: "we",
  \u315F: "wi",
  \u3160: "yu",
  \u3161: "eu",
  \u3162: "ui",
  \u3163: "i"
};
var finals = {
  "": "",
  \u3131: "k",
  \u3132: "k",
  \u3133: "k",
  \u313A: "k",
  \u314B: "k",
  \u3134: "n",
  \u3135: "n",
  \u3136: "n",
  \u3137: "t",
  \u3145: "t",
  \u3146: "t",
  \u3148: "t",
  \u314A: "t",
  \u314C: "t",
  \u314E: "t",
  \u3139: "l",
  \u313C: "l",
  \u313D: "l",
  \u313E: "l",
  \u3140: "l",
  \u3141: "m",
  \u313B: "m",
  \u3142: "p",
  \u3144: "p",
  \u314D: "p",
  \u313F: "p",
  \u3147: "ng"
};
var byRole = { onset: initials, vowel: medials, coda: finals };
function romanizeJamo(role, glyph) {
  const table = byRole[role];
  return table && Object.hasOwn(table, glyph) ? table[glyph] : null;
}
function romanizeSyllable(glyph) {
  if (typeof glyph !== "string") return null;
  const syllable = decompose(glyph.normalize("NFC"));
  if (!syllable) return null;
  return initials[syllable.onset] + medials[syllable.vowel] + finals[syllable.coda];
}
var representativeCoda = { "": "", k: "\u3131", n: "\u3134", t: "\u3137", l: "\u3139", m: "\u3141", p: "\u3142", ng: "\u3147" };
function isolatedCoda(coda) {
  return representativeCoda[finals[coda]];
}
function syllableReadingGuide(text) {
  return tokenize(text).flatMap((part) => {
    if (!part.syllable) return [];
    const { glyph, onset, vowel, coda } = part.syllable;
    return [{
      glyph,
      reading: compose(onset, vowel, isolatedCoda(coda)),
      romanization: romanizeSyllable(glyph)
    }];
  });
}

// ../../../../../../private/tmp/hangul-pages-release-tools/src/core/lyric-pronunciation.js
var nasal = { \u3131: "\u3147", \u3137: "\u3134", \u3142: "\u3141" };
var tense = { \u3131: "\u3132", \u3137: "\u3138", \u3142: "\u3143", \u3145: "\u3146", \u3148: "\u3149" };
var aspirated = { \u3131: "\u314B", \u3137: "\u314C", \u3142: "\u314D", \u3148: "\u314A" };
var hCodas = { \u314E: "", \u3136: "\u3134", \u3140: "\u3139" };
var palatal = { \u3137: "\u3148", \u314C: "\u314A" };
var endingsWithI = /* @__PURE__ */ new Set(["\uC774", "\uC774\uB2E4", "\uC774\uACE0", "\uC774\uC57C", "\uC774\uBA74", "\uC774\uC5D0\uC694", "\uC785\uB2C8\uB2E4"]);
var velarEndings = /* @__PURE__ */ new Set(["\uACE0", "\uAC8C", "\uAC70\uB098", "\uAC70\uB4E0", "\uACE0\uB3C4", "\uACE0\uC790", "\uAE30", "\uAE30\uC5D0", "\uAE30\uB85C"]);
var tensingEndings = /* @__PURE__ */ new Set(["\uB2E4", "\uACE0", "\uAC8C", "\uC9C0", "\uAC70\uB098", "\uC790", "\uC18C"]);
var soundText = (syllables2) => syllables2.map(({ onset, vowel, coda }) => compose(onset, vowel, coda)).join("");
function inferLyricReading(parts, written) {
  const syllables2 = parts.map(({ syllable }) => ({ ...syllable }));
  const steps = [];
  const types = /* @__PURE__ */ new Set();
  const articles = /* @__PURE__ */ new Set();
  let omittedSteps = false;
  function apply(type, article, reason, index, leftChange, rightChange) {
    const affected = syllables2.slice(index, index + (rightChange ? 2 : 1));
    const before = soundText(affected);
    Object.assign(affected[0], leftChange);
    if (rightChange) Object.assign(affected[1], rightChange);
    const form = soundText(affected);
    if (before === form) return;
    types.add(type);
    articles.add(article);
    if (steps.length < 16) steps.push({ before, form, reason });
    else omittedSteps = true;
  }
  for (let index = 0; index < syllables2.length; index++) {
    const left = syllables2[index];
    const right = syllables2[index + 1];
    const suffix = written.slice(index + 1);
    const coda = left.coda;
    const pair = (type, article, reason, coda2, onset) => apply(type, article, reason, index, { coda: coda2 }, { onset });
    if (left.vowel === "\u3162" && parts[index].syllable.onset !== "\u3147") {
      apply("\u5143\u97F3\u53D8\u5316", "5", "\u539F\u5B57\u7684 \u3162 \u524D\u5DF2\u6709\u8F85\u97F3\u65F6\uFF0C\u901A\u5E38\u53D1 \u3163\u3002\u7F57\u9A6C\u5B57\u4ECD\u5199 ui\u3002", index, { vowel: "\u3163", rrVowel: "\u3162" });
    }
    if (!coda) continue;
    const cluster = compoundCodas[coda];
    const first = cluster?.[0] ?? "";
    const last = cluster?.[1] ?? coda;
    if (right?.onset === "\u3147" && coda !== "\u3147") {
      if (Object.hasOwn(hCodas, coda)) {
        pair("\u314E \u8131\u843D", "12", "\u5982\u679C\u540E\u9762\u662F\u5143\u97F3\u5F00\u5934\u7684\u8BCD\u5C3E\u6216\u540E\u7F00\uFF0C\u6536\u97F3\u91CC\u7684 \u314E \u8131\u843D\u3002\u590D\u5408\u6536\u97F3\u5269\u4E0B\u7684\u8F85\u97F3\u8FDE\u5230\u4E0B\u4E00\u4E2A\u5B57\u3002", "", hCodas[coda] || "\u3147");
      } else if (right.vowel === "\u3163" && palatal[last] && endingsWithI.has(suffix)) {
        pair("\u816D\u97F3\u5316", "17", `\u82E5 \uC774 \u662F\u52A9\u8BCD\u6216\u540E\u7F00\uFF0C\u6536\u97F3 ${last} \u8BFB\u6210 ${palatal[last]}\uFF0C\u79FB\u5230\u4E0B\u4E00\u97F3\u8282\u7684\u521D\u58F0\u3002`, first, palatal[last]);
      } else {
        if (cluster && last === "\u3145") right.rrOnset = "\u3145";
        const onset = cluster && last === "\u3145" ? "\u3146" : last;
        pair("\u8FDE\u97F3", cluster ? "14" : "13", `\u6309\u5143\u97F3\u524D\u7684\u8FDE\u97F3\u63A8\u8BFB\uFF0C${last} \u79FB\u5230\u4E0B\u4E00\u97F3\u8282\u7684\u521D\u58F0\u3002${onset === last ? "" : "\u590D\u5408\u6536\u97F3\u91CC\u7684 \u3145 \u5728\u8FD9\u91CC\u8BFB\u6210 \u3146\u3002"}`, first, onset);
      }
      continue;
    }
    if (right && Object.hasOwn(hCodas, coda)) {
      const kept = hCodas[coda];
      if ("\u3131\u3137\u3148".includes(right.onset)) {
        pair("\u9001\u6C14\u97F3\u5316", "12", `\u6536\u97F3\u4E2D\u7684 \u314E \u548C ${right.onset} \u5408\u4E3A ${aspirated[right.onset]}\u3002`, kept, aspirated[right.onset]);
        continue;
      }
      if (right.onset === "\u3145") {
        right.rrOnset = "\u3145";
        pair("\u7D27\u97F3\u5316", "12", "\u6536\u97F3\u4E2D\u7684 \u314E \u9047\u5230 \u3145\uFF0C\u540E\u4E00\u4E2A\u5B57\u8BFB\u6210\u7D27\u97F3 \u3146\u3002\u7F57\u9A6C\u5B57\u4ECD\u5199 s\u3002", kept, "\u3146");
        continue;
      }
    }
    if (right?.onset === "\u314E" && (!cluster || ["\u313A", "\u313C", "\u3135"].includes(coda))) {
      const consonant = aspirated[last] ? last : isolatedCoda(coda);
      if (aspirated[consonant]) {
        const onset = consonant === "\u3137" && right.vowel === "\u3163" ? "\u314A" : aspirated[consonant];
        pair("\u9001\u6C14\u97F3\u5316", "12\u300117", `\u6309\u76F8\u90BB\u8F85\u97F3\u5408\u8BFB\uFF0C${consonant} \u4E0E \u314E \u63A8\u8BFB\u6210 ${onset}\u3002\u6709\u4E9B\u540D\u8BCD\u7684\u7F57\u9A6C\u5B57\u4F1A\u4FDD\u7559 h\u3002`, first, onset);
        continue;
      }
    }
    let final = isolatedCoda(coda);
    if (coda === "\u313A" && right?.onset === "\u3131" && velarEndings.has(suffix)) final = "\u3139";
    if (left.glyph === "\uBC1F" && coda === "\u313C" && right) final = "\u3142";
    if (final !== coda) {
      apply("\u6536\u97F3\u4EE3\u8868\u97F3", "8\u201311", `\u6309\u6536\u97F3\u89C4\u5219\uFF0C${coda} \u5728\u8FD9\u91CC\u63A8\u8BFB\u6210 ${final}\u3002`, index, { coda: final });
    }
    if (!right) continue;
    if (final === "\u3134" && right.onset === "\u3139" || final === "\u3139" && right.onset === "\u3134") {
      pair("\u6D41\u97F3\u5316", "20", "\u76F8\u90BB\u7684 \u3134 \u4E0E \u3139 \u6309\u6D41\u97F3\u5316\u63A8\u8BFB\u6210\u4E24\u4E2A \u3139\u3002\u90E8\u5206\u8BCD\u6709\u4F8B\u5916\u3002", "\u3139", "\u3139");
      continue;
    }
    if (right.onset === "\u3139" && (nasal[final] || final === "\u3141" || final === "\u3147")) {
      pair("\u9F3B\u97F3\u5316", "18\u300119", "\u76F8\u90BB\u7684\u6536\u97F3\u4E0E \u3139 \u6309\u9F3B\u97F3\u5316\u8BFB\u6CD5\u63A8\u8BFB\u3002", nasal[final] ?? final, "\u3134");
      continue;
    }
    if (nasal[final] && (right.onset === "\u3134" || right.onset === "\u3141")) {
      pair("\u9F3B\u97F3\u5316", "18", `\u6536\u97F3 ${final} \u5728\u9F3B\u97F3\u524D\u8BFB\u6210 ${nasal[final]}\u3002`, nasal[final], right.onset);
      continue;
    }
    const stemTenses = ["\u3135", "\u313B"].includes(coda) && tensingEndings.has(suffix) || coda === "\u313A" && final === "\u3139" && right.onset === "\u3131";
    if (tense[right.onset] && (nasal[final] || stemTenses)) {
      right.rrOnset = right.onset;
      pair("\u7D27\u97F3\u5316", "23\u300124", `\u540E\u4E00\u97F3\u8282\u7684 ${right.onset} \u63A8\u8BFB\u6210 ${tense[right.onset]}\u3002\u7F57\u9A6C\u5B57\u4FDD\u7559\u539F\u521D\u58F0\u62FC\u5199\u3002`, final, tense[right.onset]);
    }
  }
  const romanization = syllables2.map((syllable, index) => {
    const { onset, vowel, coda, rrOnset, rrVowel } = syllable;
    const liquid = onset === "\u3139" && syllables2[index - 1]?.coda === "\u3139";
    return (liquid ? "l" : romanizeJamo("onset", rrOnset ?? onset)) + romanizeJamo("vowel", rrVowel ?? vowel) + romanizeJamo("coda", coda);
  }).join("");
  return {
    reading: soundText(syllables2),
    romanization,
    inferred: true,
    type: [...types].join(" \xB7 "),
    article: [...articles].join("\u3001"),
    steps,
    note: omittedSteps ? "\u8FD9\u4E2A\u8BCD\u5757\u8F83\u957F\uFF0C\u9875\u9762\u5148\u5C55\u793A\u524D 16 \u5904\u53D8\u5316\u3002" : ""
  };
}
function inferNasalBoundary(left, right) {
  const principal = ({ annotation }) => (annotation.variants?.[0].form ?? annotation.reading).replaceAll("\u02D0", "");
  const firstWord = principal(left);
  const secondWord = principal(right);
  if (!/^[가-힣]+$/u.test(firstWord) || !/^[가-힣]+$/u.test(secondWord)) return null;
  const finalSyllable = decompose(firstWord.at(-1));
  const next = decompose(secondWord[0]);
  const changed = nasal[finalSyllable.coda];
  if (!changed || next.onset !== "\u3134" && next.onset !== "\u3141") return null;
  const final = compose(finalSyllable.onset, finalSyllable.vowel, changed);
  return {
    reading: `${firstWord.slice(0, -1)}${final} ${secondWord}`,
    words: [left.key, right.key],
    type: "\u8DE8\u8BCD\u9F3B\u97F3\u5316 \xB7 \u89C4\u5219\u63A8\u8BFB",
    article: "18\uFF08\u9644\u5219\uFF09",
    note: `\u8FDE\u7EED\u8BFB\u6210\u4E00\u7EC4\u65F6\uFF0C\u524D\u8BCD\u7684\u6536\u97F3 ${finalSyllable.coda} \u9047\u5230 ${next.onset} \u4F1A\u8BFB\u6210 ${changed}\u3002\u505C\u987F\u65F6\u5206\u522B\u8BFB\uFF0C\u9010\u8BCD\u7F57\u9A6C\u5B57\u4ECD\u5355\u5217\u3002`
  };
}

// ../../../../../../private/tmp/hangul-pages-release-tools/src/core/lyric-ui-context.js
var senses = {
  \uBB38\uC758: {
    wordMeaning: "\u8BE2\u95EE\u3001\u54A8\u8BE2",
    particleMeaning: "\uBB38\uFF08\u95E8\uFF09\uFF0B\uC758",
    longWord: true,
    wordBefore: /^(?:배송|상품|제품|구매|환불|예약|가격|고객|상담|접수|내용)$/u,
    wordAfter: /^(?:전화|이메일|메일|사항|내용|건수|내역|접수|답변|폭주|급증|환영|가능)(?:가|이|를|을|는|은|도|만|에|로|하다|합니다)?$|^(?:주세요|바랍니다)$/u,
    particleBefore: /^(?:닫힌|열린|잠긴|현관|유리|철제)$/u,
    particleAfter: /^(?:손잡이|경첩|틈새|잠금장치|문고리|문틀|표면|두께|틈)(?:가|이|를|을|는|은|도|만|에|로|으로|에서)?$/u,
    source: "https://krdict.korean.go.kr/kor/dicSearch/SearchView?ParaWordNo=56905"
  },
  \uD68C\uC758: {
    wordMeaning: "\u4F1A\u8BAE\uFF0C\u6216\u6000\u7591",
    particleMeaning: "\uD68C\uFF08\u573A\u6B21\u3001\u56E2\u4F53\u7B49\uFF09\uFF0B\uC758",
    wordBefore: /^(?:정기|긴급|화상|임원|운영|간부|전략|대책)$/u,
    wordAfter: /^(?:안건|중|개회|폐회|소집|참석자|참석|일정)(?:이|을|은|에|에는|으로)?$/u
  },
  \uC8FC\uC758: {
    wordMeaning: "\u6CE8\u610F\u3001\u8B66\u60D5\u7B49",
    particleMeaning: "\uC8FC\uFF08\u4E3B\u7B49\uFF09\uFF0B\uC758",
    wordBefore: /^(?:안전|각별한|세심한|부디)$/u,
    wordAfter: /^(?:사항|요망|표시|경고|부탁드립니다)(?:을|이|은|에)?$/u,
    particleAfter: /^(?:은혜|말씀|기도|영광|보혈|사랑)(?:가|이|를|을|는|은|도|만|에|로|으로)?$/u
  },
  \uC815\uC758: {
    wordMeaning: "\u6B63\u4E49\uFF0C\u6216\u5B9A\u4E49",
    particleMeaning: "\uC815\uFF08\u60C5\u7B49\uFF09\uFF0B\uC758",
    wordBefore: /^(?:사회|사회적|수학적|정확한|엄밀한)$/u,
    wordAfter: /^(?:구현|실현|수호|사도)(?:가|를|는|에)?$/u
  },
  \uC800\uC758: {
    wordMeaning: "\u5185\u5FC3\u672A\u8868\u9732\u7684\u610F\u56FE",
    particleMeaning: "\uC800\uFF08\u8C26\u79F0\u300C\u6211\u300D\uFF09\uFF0B\uC758",
    longWord: true,
    wordBefore: /^(?:숨은|숨겨진|감춰진|수상한)$/u,
    particleAfter: /^(?:집|이름|고향|노래|하루|꿈|가족|친구|소개|생각|마음|목소리|부모님)(?:이|가|을|를|은|는|에|도|만|부터)?$/u,
    source: "https://krdict.korean.go.kr/kor/dicSearch/SearchView?ParaWordNo=74609"
  },
  \uC2E0\uC758: {
    wordMeaning: "\u4FE1\u4E49\u3001\u8BDA\u4FE1",
    particleMeaning: "\uC2E0\uFF08\u795E\uFF09\uFF0B\uC758",
    longWord: true,
    wordBefore: /^(?:굳은|두터운|상호|깊은)$/u,
    particleAfter: /^(?:계시|가호|은총|뜻|목소리|심판|축복|권능)(?:이|가|을|를|은|는|에|으로|도)?$/u,
    source: "https://krdict.korean.go.kr/kor/dicSearch/SearchView?ParaWordNo=91240"
  }
};
var modifiers = /^(?:작은|큰|낡은|오래된|새로운|무거운|차가운|조용한|따뜻한|하얀|붉은|검은|첫|마지막)$/u;
var nounPredicate = /^(?:있다|있어|있어요|있습니다|있나요|있었다|없다|없어|없어요|없습니다|없나요|없었다|많다|많아|많아요|많습니다|들어왔다|들어와요)$/u;
function isAmbiguousUi(written) {
  return Object.hasOwn(senses, written);
}
function classifyUiInContext(written, { before = "", after = "", afterNext = "" } = {}) {
  const sense = senses[written];
  if (!sense) return { role: "ambiguous" };
  const dependent = modifiers.test(after) ? afterNext : after;
  const followingCue = dependent && dependent !== after ? `${after} ${dependent}` : after;
  const wordCue = sense.wordBefore?.test(before) ? before : sense.wordAfter?.test(dependent) || nounPredicate.test(after) ? followingCue : "";
  const particleCue = sense.particleBefore?.test(before) ? before : sense.particleAfter?.test(dependent) ? followingCue : "";
  const role = wordCue && !particleCue ? "word" : particleCue && !wordCue ? "particle" : "ambiguous";
  return {
    role,
    wordCue,
    particleCue,
    wordMeaning: sense.wordMeaning,
    particleMeaning: sense.particleMeaning,
    longWord: sense.longWord,
    wordSource: sense.source
  };
}
function nearbyLyricWords(tokens, index) {
  const whitespace = (offset) => /^\s+$/u.test(tokens[index + offset]?.raw ?? "");
  const before = whitespace(-1) ? tokens[index - 2]?.key : void 0;
  const after = whitespace(1) ? tokens[index + 2]?.key : void 0;
  const afterNext = after && whitespace(3) ? tokens[index + 4]?.key : void 0;
  return { before, after, afterNext };
}

// ../../../../../../private/tmp/hangul-pages-release-tools/src/core/lyric-variants.js
var words = (text) => new Set(text.split(" "));
var lexicalUi = words("\uBBFC\uC8FC\uC8FC\uC758 \uC790\uC720\uC8FC\uC758 \uC0AC\uD68C\uC8FC\uC758 \uAC1C\uC778\uC8FC\uC758 \uC790\uBCF8\uC8FC\uC758 \uD3C9\uD654\uC8FC\uC758 \uC774\uAE30\uC8FC\uC758 \uAC15\uC758 \uD68C\uC758 \uD569\uC758 \uD611\uC758 \uBB38\uC758 \uD3B8\uC758 \uB3D9\uC758 \uAC74\uC758 \uD56D\uC758 \uB17C\uC758 \uC815\uC758 \uC758\uC758 \uC8FC\uC758");
var genitiveBases = words("\uB098 \uB108 \uC800 \uC6B0\uB9AC \uB108\uD76C \uC800\uD76C \uC5EC\uB7EC\uBD84 \uADF8 \uADF8\uB140 \uADF8\uB300 \uB2F9\uC2E0 \uC790\uAE30 \uC790\uC2E0 \uC11C\uB85C \uB204\uAD6C \uD558\uB098 \uB458 \uC0AC\uB78C \uC0AC\uB791 \uB9C8\uC74C \uB9D8 \uAFC8 \uBCC4 \uB2EC \uBC24 \uC624\uB298 \uC5B4\uC81C \uB0B4\uC77C \uC138\uC0C1 \uC138\uACC4 \uC2DC\uAC04 \uAE30\uC5B5 \uCD94\uC5B5 \uB178\uB798 \uBAA9\uC18C\uB9AC \uC774\uB984 \uBC14\uB2E4 \uD558\uB298 \uCE5C\uAD6C \uAC00\uC871 \uC5C4\uB9C8 \uC544\uBE60 \uC544\uC774 \uD559\uC0DD \uD559\uAD50 \uC9D1 \uCC45 \uAF43 \uBD04 \uC5EC\uB984 \uAC00\uC744 \uACA8\uC6B8 \uC11C\uC6B8 \uD55C\uAD6D \uC120\uC0DD\uB2D8 \uC8FC\uB2D8 \uACF5\uC8FC \uC6B0\uC8FC \uC81C\uC8FC \uCD5C\uCD08 \uB9C8\uC9C0\uB9C9 \uC0B6 \uC778\uC0DD \uC18D \uAE38 \uBE5B \uB05D \uD558\uB8E8 \uC21C\uAC04 \uC774\uBCC4");
var commonGenitiveEndings = ["\uC5D0\uC11C\uBD80\uD130", "\uC5D0\uAC8C\uC11C", "\uC73C\uB85C\uBD80\uD130", "\uD55C\uD14C\uC11C", "\uC5D0\uAC8C", "\uC5D0\uC11C", "\uD55C\uD14C", "\uB85C\uBD80\uD130", "\uAE4C\uC9C0", "\uBD80\uD130", "\uB9CC"];
var eoStems = words("\uB418 \uD53C \uB6F0 \uD280");
var particleSource = "https://www.korean.go.kr/front/onlineQna/onlineQnaView.do?mn_id=261&qna_seq=326794";
var limit = 8;
var reviewedAlternatives = {
  29: ["\u6309\u539F\u5219\u8BFB\u6CD5\u6DFB\u52A0 \u3134\u3002", "\u6309\u8FD9\u4E2A\u8BCD\u7684\u5141\u8BB8\u8BFB\u6CD5\u8FDE\u97F3\uFF0C\u7701\u53BB\u9644\u52A0\u7684 \u3134\u3002", "\u8FD9\u4E9B\u8BCD\u5141\u8BB8\u4E24\u79CD\u6807\u51C6\u8BFB\u6CD5\u3002\u4E00\u79CD\u6DFB\u52A0 \u3134\uFF0C\u53E6\u4E00\u79CD\u6309\u539F\u5199\u6CD5\u8FDE\u8BFB\u3002"],
  30: ["\u7701\u7565\u8FDE\u63A5\u7528\u7684 \u3145\uFF0C\u540E\u4E00\u4E2A\u5B57\u8BFB\u7D27\u97F3\u3002", "\u4E5F\u53EF\u628A\u8FDE\u63A5\u7528\u7684 \u3145 \u8BFB\u6210\u6536\u97F3 \u3137\uFF0C\u540E\u4E00\u4E2A\u5B57\u4ECD\u8BFB\u7D27\u97F3\u3002", "\u8FDE\u63A5\u7528\u7684 \u3145 \u53EF\u7701\u7565\u6216\u8BFB\u4F5C\u6536\u97F3 \u3137\u3002\u8FD9\u7C7B\u8BCD\u7684\u7F57\u9A6C\u5B57\u4FDD\u7559 t\u3002"]
};
function genitiveRole(written, dictionary) {
  if (isAmbiguousUi(written)) return "ambiguous";
  if (lexicalUi.has(written) || dictionary(written)?.pos === "\u540D\u8BCD") return "word";
  const base2 = written.slice(0, -1);
  const isNominal = (form) => genitiveBases.has(form) || lexicalUi.has(form) || dictionary(form)?.pos === "\u540D\u8BCD";
  if (isNominal(base2) || base2.endsWith("\uB4E4") && isNominal(base2.slice(0, -1)) || commonGenitiveEndings.some((ending) => base2.endsWith(ending) && base2.length > ending.length) || ["\uC73C\uB85C", "\uB85C"].some((ending) => base2.endsWith(ending) && isNominal(base2.slice(0, -ending.length)))) return "particle";
  return "ambiguous";
}
var markLong = (form) => form[1] === "\u02D0" ? form : `${form[0]}\u02D0${form.slice(1)}`;
function addLyricVariants(parts, written, annotation, dictionary, neighbors) {
  const [originalReading, alternative] = annotation.reading.split(/\s*\/\s*/u);
  const uiContext = written.length > 1 && written.endsWith("\uC758") && genitiveRole(written, dictionary) === "ambiguous" ? classifyUiInContext(written, neighbors) : null;
  const principal = uiContext?.role === "word" && uiContext.longWord ? markLong(originalReading) : originalReading;
  const positions = [...principal].flatMap((glyph, index) => decompose(glyph) ? [index] : []);
  if (positions.length !== parts.length) return annotation;
  const variants = [{ form: principal, label: "\u539F\u5219\u8BFB\u6CD5" }];
  const principalUsage = /* @__PURE__ */ new Set();
  const explanations = /* @__PURE__ */ new Set();
  const articles = new Set(annotation.article?.split("\u3001").filter(Boolean));
  let source = uiContext?.role === "word" ? uiContext.wordSource ?? annotation.source : annotation.source;
  let truncated = false;
  const reviewed = reviewedAlternatives[annotation.article];
  if (alternative && reviewed) {
    const [mainUsage, alternateUsage, reason] = reviewed;
    principalUsage.add(mainUsage);
    variants.push({ form: alternative, label: "\u5141\u8BB8\u8BFB\u6CD5", usage: alternateUsage });
    explanations.add(reason);
  }
  function allow(index, vowel, article, reason, { detail, condition, mainUsage, uiRole } = {}) {
    explanations.add(reason);
    articles.add(article);
    if (mainUsage) principalUsage.add(mainUsage);
    if (variants.length === limit) {
      truncated = true;
      return;
    }
    const pos = positions[index];
    const eligible = variants.filter((variant) => !variant.changed?.includes(index)).map((variant) => {
      const { onset, coda } = decompose(variant.form[pos]);
      const glyph = compose(onset, vowel, coda);
      const form = variant.form.slice(0, pos) + glyph + variant.form.slice(pos + 1);
      const usage = [variant.usage, `\u7B2C ${index + 1} \u97F3\u8282${detail ?? `\u53EF\u8BFB ${vowel}`}\u3002${condition ?? ""}`].filter(Boolean).join(" ");
      return {
        form,
        label: condition || variant.label === "\u6309\u8BCD\u4E49\u9009\u62E9" ? "\u6309\u8BCD\u4E49\u9009\u62E9" : "\u5141\u8BB8\u8BFB\u6CD5",
        usage,
        uiRole: uiRole ?? variant.uiRole,
        changed: [...variant.changed ?? [], index]
      };
    });
    if (variants.length + eligible.length > limit) truncated = true;
    variants.push(...eligible.slice(0, limit - variants.length));
  }
  parts.forEach(({ syllable: { glyph, onset, vowel } }, index) => {
    const spoken = decompose(principal[positions[index]]);
    const last = index === parts.length - 1;
    if (glyph === "\uC758" && index > 0 && spoken.vowel === "\u3162") {
      const role = last ? uiContext?.role ?? genitiveRole(written, dictionary) : "word";
      if (role !== "word") {
        source = particleSource;
        allow(index, "\u3154", "5", "\u8868\u793A\u6240\u5C5E\u6216\u9650\u5B9A\u7684\u52A9\u8BCD \uC758\uFF0C\u539F\u5219\u8BFB \u3162\uFF0C\u4E5F\u5141\u8BB8\u8BFB \u3154\u3002\u524D\u9762\u6709\u6536\u97F3\u65F6\u6309\u76F8\u5E94\u89C4\u5219\u8FDE\u8BFB\u3002", {
          condition: role === "ambiguous" ? "\u9002\u7528\u4E8E\u8FD9\u91CC\u7684 \uC758 \u8868\u793A\u6240\u5C5E\u6216\u9650\u5B9A\u65F6\u3002" : void 0,
          detail: "\u7684\u52A9\u8BCD\u53EF\u7528 \u3154\uFF08\u53D1\u97F3\u53C2\u8003 e\uFF09\uFF0C\u65E5\u5E38\u53E3\u8BED\u4E2D\u5E38\u542C\u5230",
          mainUsage: "\uC758 \u4FDD\u7559 \u3162\uFF0C\u6240\u6709\u8BED\u4F53\u90FD\u53EF\u7528\u3002",
          uiRole: role === "ambiguous" ? "particle" : void 0
        });
      }
      if (role !== "particle") {
        allow(index, "\u3163", "5", "\u5C5E\u4E8E\u8BCD\u672C\u8EAB\u7684 \uC758\uFF0C\u5728\u7B2C\u4E8C\u4E2A\u6216\u4E4B\u540E\u7684\u97F3\u8282\u4E2D\uFF0C\u539F\u5219\u8BFB \u3162\uFF0C\u4E5F\u5141\u8BB8\u8BFB \u3163\u3002", {
          condition: role === "ambiguous" ? "\u9002\u7528\u4E8E\u8FD9\u91CC\u7684 \uC758 \u5C5E\u4E8E\u8BCD\u672C\u8EAB\u65F6\u3002" : void 0,
          mainUsage: "\uC758 \u4FDD\u7559 \u3162\uFF0C\u6240\u6709\u8BED\u4F53\u90FD\u53EF\u7528\u3002",
          uiRole: role === "ambiguous" ? "word" : void 0
        });
      }
    }
    if (vowel === "\u3156" && spoken.vowel === "\u3156" && onset !== "\u3147" && onset !== "\u3139") {
      allow(index, "\u3154", "5", "\u5199\u4F5C \u3156 \u65F6\uFF0C\uC608\u3001\uB840 \u7CFB\u5217\u4FDD\u7559 \u3156\uFF1B\u5176\u4ED6\u521D\u58F0\u540E\u7684 \u3156 \u4E5F\u53EF\u8BFB \u3154\u3002\u7F57\u9A6C\u5B57\u4FDD\u7559 ye\u3002");
    }
    if (vowel === "\u315A" && spoken.vowel === "\u315A") {
      allow(
        index,
        "\u315E",
        "4",
        "\u315A \u539F\u5219\u4E0A\u8BFB\u5355\u5143\u97F3 [\xF8]\uFF0C\u4E5F\u5141\u8BB8\u8BFB\u53CC\u5143\u97F3 [we]\uFF0C\u53EF\u7528\u97E9\u5B57 \u315E \u5BF9\u7167\u3002\u7F57\u9A6C\u5B57\u4FDD\u7559 oe\u3002",
        { detail: "\u53EF\u8BFB\u53CC\u5143\u97F3 [we]", mainUsage: "\u315A \u8BFB\u5355\u5143\u97F3 [\xF8]\u3002" }
      );
    }
    if (vowel === "\u315F" && spoken.vowel === "\u315F") {
      allow(
        index,
        "\u315F",
        "4",
        "\u315F \u539F\u5219\u4E0A\u8BFB\u5355\u5143\u97F3 [y]\uFF0C\u4E5F\u5141\u8BB8\u8BFB\u53CC\u5143\u97F3 [wi]\u3002\u4E24\u79CD\u8BFB\u6CD5\u7684\u97E9\u5B57\u76F8\u540C\uFF0C\u7F57\u9A6C\u5B57\u90FD\u5199 wi\u3002",
        { detail: "\u53EF\u8BFB\u53CC\u5143\u97F3 [wi]", mainUsage: "\u315F \u8BFB\u5355\u5143\u97F3 [y]\u3002" }
      );
    }
    if (glyph === "\uC5B4" && spoken.vowel === "\u3153" && index > 0 && /^(?:어|어서|어도|어요|어라|어야|어야지|어야만)$/u.test(written.slice(index))) {
      const stem = written.slice(0, index);
      const previous = parts[index - 1].syllable;
      if (!previous.coda && "\u3163\u315A\u315F".includes(previous.vowel) && (eoStems.has(stem) || dictionary(`${stem}\uB2E4`)?.pos === "\u52A8\u8BCD")) {
        allow(index, "\u3155", "22", "\u4EE5 \u3163\u3001\u315A\u3001\u315F \u6536\u5C3E\u7684\u52A8\u8BCD\u8BCD\u5E72\u63A5\u8BCD\u5C3E -\uC5B4 \u65F6\uFF0C\u539F\u5219\u8BFB \u3153\uFF0C\u4E5F\u5141\u8BB8\u8BFB \u3155\u3002");
      }
    }
    if (glyph === "\uC624" && last && (written === "\uC774\uC624" || written === "\uC544\uB2C8\uC624") && spoken.vowel === "\u3157") {
      allow(index, "\u315B", "22", "\uC774\uC624\u3001\uC544\uB2C8\uC624 \u7684\u8BCD\u5C3E -\uC624 \u539F\u5219\u8BFB \u3157\uFF0C\u4E5F\u5141\u8BB8\u8BFB \u315B\u3002");
    }
  });
  if (variants.length === 1) return annotation;
  variants[0].usage = [...principalUsage].join(" ") || "\u6309\u4E66\u5199\u4FDD\u7559\u8FD9\u91CC\u7684\u5143\u97F3\u8BFB\u6CD5\u3002";
  const uiGroups = uiContext?.role === "ambiguous" ? ["particle", "word"].map((role) => ({
    role,
    meaning: role === "particle" ? uiContext.particleMeaning : uiContext.wordMeaning,
    variants: variants.filter((variant) => !variant.uiRole || variant.uiRole === role).map(({ form, usage, uiRole }) => ({
      form: role === "word" && uiContext.longWord ? markLong(form) : form,
      label: uiRole ? "\u5141\u8BB8\u8BFB\u6CD5" : form === principal ? "\u539F\u5219\u8BFB\u6CD5" : "\u5141\u8BB8\u8BFB\u6CD5",
      usage
    }))
  })) : void 0;
  return {
    ...annotation,
    reading: [...new Set(variants.map((variant) => variant.form))].join(" / "),
    uiContext,
    uiGroups,
    variants: variants.map(({ form, label, usage }) => ({ form, label, usage })),
    variantRules: [...explanations],
    variantsTruncated: truncated,
    article: [...articles].join("\u3001"),
    source,
    type: annotation.type || "\u6807\u51C6\u5141\u8BB8\u8BFB\u6CD5"
  };
}

// ../../../../../../private/tmp/hangul-pages-release-tools/src/core/lyrics.js
function analyzeLyrics(text, { readings, dictionary, connected }) {
  return text.split(/\r\n|\n|\r/).map((raw) => {
    const tokens = [];
    for (const part of tokenize(raw)) {
      const previous = tokens.at(-1);
      if (previous && Boolean(previous.parts) === Boolean(part.syllable)) {
        previous.raw += part.raw;
        previous.parts?.push(part);
      } else {
        tokens.push({ raw: part.raw, parts: part.syllable ? [part] : null });
      }
    }
    for (const token of tokens) {
      if (token.parts) token.key = token.parts.map((part) => part.syllable.glyph).join("");
    }
    tokens.forEach((token, index) => {
      if (!token.parts) return;
      const { key: key2 } = token;
      const exact = Object.hasOwn(readings, key2) ? readings[key2] : void 0;
      const word = dictionary(key2);
      if (exact) {
        const [reading, romanization, type, note, article, source] = exact;
        token.annotation = { reading, romanization, type, note, article, ...source ? { source } : {} };
      } else if (word?.pronunciation && word.romanization) {
        token.annotation = { reading: word.pronunciation, romanization: word.romanization };
      } else {
        token.annotation = inferLyricReading(token.parts, key2);
      }
      token.annotation = addLyricVariants(token.parts, key2, token.annotation, dictionary, nearbyLyricWords(tokens, index));
    });
    const phrases = [];
    for (const form of connected) {
      for (let start = 0; start < tokens.length; start++) {
        const match = form.words.every((word, offset) => {
          const index = start + offset * 2;
          return tokens[index]?.key === word && (offset === 0 || /^\s+$/u.test(tokens[index - 1].raw));
        });
        if (match) phrases.push({ ...form, start, end: start + (form.words.length - 1) * 2 });
      }
    }
    for (let start = 0; start + 2 < tokens.length; start++) {
      const [left, separator, right] = tokens.slice(start, start + 3);
      if (!left.annotation || !right.annotation || !/^\s+$/u.test(separator.raw)) continue;
      if (phrases.some((phrase) => phrase.start <= start && phrase.end >= start + 2)) continue;
      const prediction = inferNasalBoundary(left, right);
      if (prediction) phrases.push({ ...prediction, start, end: start + 2 });
    }
    phrases.sort((a, b) => a.start - b.start);
    return { raw, tokens, phrases };
  });
}
function needsLyricBreakdown(token, connectedReadings2) {
  const reading = token.annotation?.reading;
  if (!reading || token.annotation.variants?.length || connectedReadings2.length) return true;
  const withoutLengthOrSpaces = (form) => form.normalize("NFC").replace(/[ː\s]/gu, "");
  const written = withoutLengthOrSpaces(token.key);
  return reading.split("/").some((form) => withoutLengthOrSpaces(form) !== written);
}

// ../../../../../../private/tmp/hangul-pages-release-tools/src/data/lyric-meanings.js
var lyricMeanings = {
  \uADF8\uB0E5: "\u5C31\u90A3\u6837\u3001\u53EA\u662F",
  \uD558\uC5FC\uC5C6\uC774: "\u65E0\u4F11\u6B62\u5730\u3001\u832B\u7136\u5730",
  \uB208\uBB3C\uC774: "\u773C\u6CEA\uFF08\u4E3B\u8BED\uFF09",
  \uC11C\uAE00\uD37C\uC838: "\u53D8\u5F97\u60B2\u4F24",
  \uB124\uAC00: "\u4F60\uFF08\u4E3B\u8BED\uFF09",
  \uB108\uAC00: "\u4F60\uFF08\u4E3B\u8BED\uFF0C\u53E3\u8BED\u5199\u6CD5\uFF09",
  \uB0B4\uAC00: "\u6211\uFF08\u4E3B\u8BED\uFF09",
  \uB5A0\uB098\uAC04: "\u79BB\u53BB\u7684",
  \uB9E4\uC77C: "\u6BCF\u5929",
  \uD63C\uC790: "\u72EC\u81EA",
  \uB0A8\uACA8\uC9C4: "\u88AB\u7559\u4E0B\u7684",
  \uC544\uD514\uC774: "\u75DB\u82E6\uFF08\u4E3B\u8BED\uFF09",
  \uC2EB\uC5B4: "\u8BA8\u538C\u3001\u4E0D\u559C\u6B22",
  \uC790\uAFB8: "\u603B\u662F\u3001\u603B\u4F1A",
  \uB108\uB97C: "\u4F60\uFF08\u5BBE\u8BED\uFF09",
  \uC0AC\uB791\uD55C: "\u7231\u8FC7\u7684",
  \uC7A0\uC774: "\u7761\u610F\uFF08\u4E3B\u8BED\uFF09",
  \uC624\uC9C0\uC54A\uC544: "\u6CA1\u6709\u6765\u3001\u65E0\u6CD5\u5165\u7761\uFF08\u524D\u63A5 \uC7A0\uC774\uFF09",
  \uB54C\uBB38\uC5D0: "\u56E0\u4E3A\u3001\u7531\u4E8E",
  \uC9C0\uB3C5\uD55C: "\u96BE\u71AC\u7684\u3001\u4E25\u91CD\u7684",
  \uD6C4\uC720\uC99D: "\u540E\u9057\u75C7",
  \uB108\uB9CC\uC758: "\u53EA\u5C5E\u4E8E\u4F60\u7684",
  \uB098\uB9CC\uC758: "\u53EA\u5C5E\u4E8E\u6211\u7684",
  \uC6B0\uB9AC\uC758: "\u6211\u4EEC\u7684",
  \uB108\uC758: "\u4F60\u7684",
  \uB098\uC758: "\u6211\u7684",
  \uD765\uC5BC\uAC70\uB824\uBCF4\uB2E4\uAC00: "\u8BD5\u7740\u54FC\u5531\u4E86\u4E00\u4F1A\u513F\uFF0C\u968F\u540E\u2026\u2026",
  \uC2DC\uC791\uD558\uAC8C: "\u5F00\u59CB\u505A\u2026\u2026",
  \uB3FC: "\u884C\u3001\u53EF\u4EE5\u3001\u53D8\u6210",
  \uC88B\uC740: "\u597D\u7684",
  \uAC19\uC544: "\u597D\u50CF\u3001\u76F8\u540C",
  \uAC19\uC774: "\u4E00\u8D77\u3001\u4E00\u6837",
  \uC544\uCE68\uC5D0: "\u5728\u65E9\u4E0A",
  \uB5B4\uC744: "\u7741\u5F00\u65F6\u3001\u5347\u8D77\u65F6\uFF08\u63A5 \uB54C\uFF09",
  \uB5A0\uC624\uB97C: "\u6D6E\u73B0\u7684\u3001\u5347\u8D77\u7684",
  \uAD1C\uD788: "\u65E0\u7F18\u65E0\u6545\u5730",
  \uC124\uB808: "\u5FC3\u52A8\u3001\u6FC0\u52A8",
  \uB4E4\uB5A0: "\u5174\u594B\u3001\u5FC3\u60C5\u96C0\u8DC3",
  \uCC21\uAE0B: "\u7728\u773C\u7684\u6837\u5B50",
  \uBA48\uCD98: "\u505C\u4E0B\u7684",
  \uB4EF\uD574: "\u597D\u50CF\u3001\u4EFF\u4F5B",
  \uC0B4\uBA70\uC2DC: "\u8F7B\u8F7B\u5730",
  \uACE0\uC7A5\uB09C: "\u574F\u4E86\u7684\u3001\u5931\u7075\u7684",
  \uCEE4\uC9C0\uB294: "\u9010\u6E10\u53D8\u5927\u7684",
  \uAC78\uC5C8\uC5B4\uC694: "\u8D70\u4E86\uFF08\u793C\u8C8C\u8BF4\u6CD5\uFF09",
  \uB9CC\uB098\uC694: "\u89C1\u9762\u5427\u3001\u89C1\u9762\uFF08\u793C\u8C8C\u8BF4\u6CD5\uFF09",
  \uBCF4\uACE0: "\u770B\u4E86\u3001\u770B\u7740",
  \uD06C\uACE0: "\u53C8\u9AD8\u53C8\u2026\u2026\u3001\u5927\u800C\u2026\u2026",
  \uD070: "\u5927\u7684\u3001\u9AD8\u7684",
  \uB2EE\uACE0: "\u957F\u5F97\u50CF\u800C\u4E14\u2026\u2026",
  \uC870\uAE08: "\u4E00\u70B9\u513F",
  \uC870\uAE08\uB9CC: "\u53EA\u8981\u4E00\u70B9\u513F",
  \uB9CE\uC774: "\u5F88\u591A\u5730\u3001\u591A\u591A\u5730",
  \uB9D8: "\u5FC3\u3001\u5FC3\u60C5",
  \uB9CE\uACE0: "\u591A\u800C\u4E14\u2026\u2026",
  \uB9D0\uACE0: "\u9664\u4E86\u2026\u2026\u3001\u522B\u2026\u2026",
  \uC774\uD574\uD574\uC8FC\uB294: "\u613F\u610F\u7406\u89E3\u7684",
  \uC815\uB9D0: "\u771F\u7684\u3001\u786E\u5B9E",
  \uBC14\uB77C\uB294: "\u671F\u5F85\u7684",
  \uC5C6\uC5B4\uC694: "\u6CA1\u6709\uFF08\u793C\u8C8C\u8BF4\u6CD5\uFF09",
  \uC788\uB294: "\u6709\u7684\u3001\u5728\u7684",
  \uC788\uB294\uAC70\uC57C: "\u662F\u6709\u7684\u3001\u662F\u5B58\u5728\u7684",
  \uC774\uC720: "\u7406\u7531\u3001\u539F\u56E0",
  \uC65C: "\u4E3A\u4EC0\u4E48",
  \uC5B4\uB5BB\uAC8C: "\u600E\u4E48\u3001\u600E\u6837",
  \uB108\uBB34: "\u592A\u3001\u975E\u5E38",
  \uB610: "\u53C8\u3001\u518D",
  \uB098: "\u6211",
  \uB108: "\u4F60",
  \uC800: "\u6211\uFF08\u8C26\u79F0\uFF09",
  \uC6B0\uB9AC: "\u6211\u4EEC",
  \uADF8\uB300: "\u4F60\uFF08\u5E38\u89C1\u4E8E\u6B4C\u8BCD\uFF09",
  \uB09C: "\u6211\uFF08\uB098\uB294 \u7684\u7F29\u7565\uFF09",
  \uB0A0: "\u6211\uFF08\uB098\uB97C \u7684\u7F29\u7565\uFF09\uFF0C\u4E5F\u53EF\u6307\u65E5\u5B50",
  \uB0B4: "\u6211\u7684",
  \uB124: "\u4F60\u7684\u3001\u662F\u7684",
  \uC774\uC81C: "\u73B0\u5728\u3001\u4ECE\u4ECA\u8D77",
  \uB2E4\uC2DC: "\u91CD\u65B0\u3001\u518D\u6B21",
  \uBC8C\uC368: "\u5DF2\u7ECF",
  \uC544\uC9C1: "\u4ECD\u7136\u3001\u8FD8",
  \uD568\uAED8: "\u4E00\u8D77\u3001\u4E00\u540C",
  \uC601\uC6D0\uD788: "\u6C38\u8FDC",
  \uC5B8\uC81C\uB098: "\u59CB\u7EC8\u3001\u603B\u662F",
  \uC624\uB298\uC740: "\u4ECA\u5929\uFF08\u4F5C\u8BDD\u9898\uFF09",
  \uC624\uB298\uB3C4: "\u4ECA\u5929\u4E5F",
  \uC544\uBB34\uB9AC: "\u65E0\u8BBA\u591A\u4E48",
  \uC798: "\u597D\u597D\u5730\u3001\u64C5\u957F",
  \uC815\uB9D0\uB85C: "\u786E\u5B9E\u3001\u771F\u7684",
  \uD589\uBCF5\uD574: "\u5F88\u5E78\u798F",
  \uBCF4\uACE0\uC2F6\uC5B4: "\u60F3\u89C1\u3001\u60F3\u5FF5",
  \uC0AC\uB791\uD574: "\u6211\u7231\u4F60\u3001\u7231",
  \uC0AC\uB791\uD574\uC694: "\u7231\u4F60\uFF08\u793C\u8C8C\u8BF4\u6CD5\uFF09",
  \uADF8\uB9AC\uC6CC: "\u60F3\u5FF5\u3001\u6000\u5FF5",
  \uADF8\uB9BD\uB2E4: "\u60F3\u5FF5\u3001\u6000\u5FF5",
  \uBCF4\uACE0\uC2F6\uB2E4: "\u60F3\u89C1\u3001\u60F3\u5FF5",
  \uAE30\uB2E4\uB824: "\u7B49\u7740\u3001\u7B49\u4E00\u4E0B",
  \uAE30\uB2E4\uB9B4\uAC8C: "\u6211\u4F1A\u7B49",
  \uAE30\uC5B5\uD574: "\u8BB0\u5F97\u3001\u8BB0\u4F4F",
  \uC78A\uC9C0\uB9C8: "\u522B\u5FD8\u8BB0",
  \uB5A0\uB098\uC9C0\uB9C8: "\u522B\u79BB\u5F00",
  \uB3CC\uC544\uC640: "\u56DE\u6765",
  \uB3CC\uC544\uC624\uBA74: "\u5982\u679C\u56DE\u6765",
  \uC6C3\uC5B4: "\u7B11\u4E00\u7B11",
  \uC6B8\uC9C0\uB9C8: "\u522B\u54ED",
  \uBBFF\uC5B4: "\u76F8\u4FE1",
  \uBCF4\uC5EC: "\u770B\u5F97\u89C1\u3001\u7ED9\u770B",
  \uB4E4\uC5B4\uC918: "\u542C\u6211\u8BF4\u3001\u7B54\u5E94\u6211"
};
var lyricNounMeanings = {
  \uB108: "\u4F60",
  \uB098: "\u6211",
  \uC800: "\u6211\uFF08\u8C26\u79F0\uFF09",
  \uC6B0\uB9AC: "\u6211\u4EEC",
  \uADF8\uB300: "\u4F60\uFF08\u5E38\u89C1\u4E8E\u6B4C\u8BCD\uFF09",
  \uB9D8: "\u5FC3\u3001\u5FC3\u60C5",
  \uD558\uB8E8: "\u4E00\u5929",
  \uAE30\uBD84: "\u5FC3\u60C5",
  \uB208\uBB3C: "\u773C\u6CEA",
  \uC21C\uAC04: "\u77AC\u95F4",
  \uC544\uD514: "\u75DB\u82E6",
  \uC774\uBCC4: "\u79BB\u522B",
  \uAE30\uC5B5: "\u8BB0\u5FC6",
  \uCD94\uC5B5: "\u56DE\u5FC6",
  \uC5B4\uC81C: "\u6628\u5929",
  \uC624\uB298: "\u4ECA\u5929",
  \uB0B4\uC77C: "\u660E\u5929",
  \uCC98\uC74C: "\u6700\u521D\u3001\u7B2C\u4E00\u6B21",
  \uB9C8\uC9C0\uB9C9: "\u6700\u540E",
  \uC544\uCE68: "\u65E9\u6668",
  \uBC24: "\u591C\u665A",
  \uBC14\uB78C: "\u98CE\u3001\u613F\u671B",
  \uD558\uB298: "\u5929\u7A7A",
  \uAE38: "\u9053\u8DEF",
  \uAC70\uB9AC: "\u8857\u9053\u3001\u8DDD\u79BB",
  \uBE5B: "\u5149",
  \uD587\uC0B4: "\u9633\u5149",
  \uB2EC\uBE5B: "\u6708\u5149",
  \uD589\uBCF5: "\u5E78\u798F",
  \uC2AC\uD514: "\u60B2\u4F24",
  \uC57D\uC18D: "\u7EA6\u5B9A",
  \uC815\uB958\uC7A5: "\u8F66\u7AD9\u3001\u7AD9\u70B9",
  \uACF5\uC6D0: "\u516C\u56ED",
  \uBB38: "\u95E8",
  \uC190\uC7A1\uC774: "\u628A\u624B",
  \uBAA9\uC18C\uB9AC: "\u58F0\u97F3\u3001\u55D3\u97F3",
  \uC7A5\uBBF8: "\u73AB\u7470",
  \uBAA9\uAC78\uC774: "\u9879\u94FE",
  \uBC18\uC9C0: "\u6212\u6307",
  \uC2DC\uAC04: "\u65F6\u95F4",
  \uC790\uB9AC: "\u4F4D\u7F6E\u3001\u5EA7\u4F4D",
  \uC774\uC57C\uAE30: "\u6545\u4E8B\u3001\u8C08\u8BDD"
};

// ../../../../../../private/tmp/hangul-pages-release-tools/src/core/lyric-review.js
var particles = ["\uC73C\uB85C\uBD80\uD130", "\uC5D0\uC11C\uBD80\uD130", "\uC5D0\uAC8C\uC11C", "\uD55C\uD14C\uC11C", "\uC73C\uB85C", "\uAE4C\uC9C0", "\uBD80\uD130", "\uC5D0\uAC8C", "\uD55C\uD14C", "\uC5D0\uC11C", "\uCC98\uB7FC", "\uBCF4\uB2E4", "\uB9C8\uB2E4", "\uC774\uB098", "\uB9CC", "\uB3C4", "\uC5D0", "\uC758", "\uB85C", "\uC740", "\uB294", "\uC744", "\uB97C", "\uC774", "\uAC00", "\uACFC", "\uC640"];
var codaOnly = /* @__PURE__ */ new Set(["\uC740", "\uC744", "\uC774", "\uACFC", "\uC774\uB098", "\uC73C\uB85C"]);
var openOnly = /* @__PURE__ */ new Set(["\uB294", "\uB97C", "\uAC00", "\uC640"]);
function lyricGloss(token, dictionary) {
  const { key: text, annotation } = token;
  const context = annotation.uiContext;
  if (context?.role === "word" && context.wordMeaning) return { text: context.wordMeaning, label: "\u6309\u4E0A\u4E0B\u6587\u63A8\u65AD\u7684\u8BCD\u4E49" };
  if (context?.role === "particle" && context.particleMeaning) {
    const base2 = text.slice(0, -1);
    const gloss = lyricNounMeanings[base2] ?? dictionary(base2)?.glossZh;
    if (gloss) return { text: `${gloss}\u7684`, label: "\u6309\u4E0A\u4E0B\u6587\u63A8\u65AD\u7684\u8BCD\u4E49" };
    return null;
  }
  if (context?.role === "ambiguous" && context.wordMeaning) return null;
  const exact = lyricMeanings[text] ?? lyricNounMeanings[text] ?? dictionary(text)?.glossZh;
  if (exact) return { text: exact, label: "\u672C\u5730\u8BCD\u8868\u91CA\u4E49" };
  for (const particle of particles) {
    if (!text.endsWith(particle) || text.length <= particle.length) continue;
    const base2 = text.slice(0, -particle.length);
    const { coda } = decompose(base2.at(-1));
    if (codaOnly.has(particle) && (!coda || particle === "\uC73C\uB85C" && coda === "\u3139") || openOnly.has(particle) && coda || particle === "\uB85C" && coda && coda !== "\u3139") continue;
    const entry = dictionary(base2);
    const gloss = lyricNounMeanings[base2] ?? (entry?.pos === "\u540D\u8BCD" ? entry.glossZh : null);
    if (!gloss) continue;
    return { text: particle === "\uC758" ? `${gloss}\u7684` : gloss, label: `\u6309\u539F\u8BCD ${base2} \u548C\u52A9\u8BCD ${particle} \u63A8\u65AD` };
  }
  return null;
}
function lyricCardId(token) {
  const context = token.annotation.uiContext;
  const role = context?.wordMeaning && context.role !== "ambiguous" ? context.role : "";
  return role ? `${token.key}|${role}` : token.key;
}
function lyricReviewCard(token, meaning) {
  const glossZh = meaning.trim().slice(0, 120);
  if (!token?.parts || !glossZh) return null;
  const { reading, romanization, uiGroups } = token.annotation;
  return {
    id: lyricCardId(token),
    text: token.key,
    glossZh,
    romanization,
    reading: uiGroups ? [...new Set(uiGroups.flatMap((group) => group.variants.map((variant) => variant.form)))].join(" / ") : reading
  };
}

// ../../../../../../private/tmp/hangul-pages-release-tools/src/data/lyric-vocabulary.js
var plain = {
  \uAD1C\uD788: "gwaenhi",
  \uADF8\uB0E5: "geunyang",
  \uADF8\uB7F0: "geureon",
  \uAE30\uB300: "gidae",
  \uD06C\uACE0: "keugo",
  \uD070: "keun",
  \uD0A4: "ki",
  \uB098: "na",
  \uB098\uAC00\uB294: "naganeun",
  \uB09C: "nan",
  \uB0A0: "nal",
  \uB0A8\uACA8\uC9C4: "namgyeojin",
  \uB0B4: "nae",
  \uB0B4\uAC00: "naega",
  \uB124: "ne",
  \uB124\uAC00: "nega",
  \uB108\uB97C: "neoreul",
  \uB2E4: "da",
  \uB2E4\uC774\uC544: "daia",
  \uB3C8: "don",
  \uB4A4: "dwi",
  \uB4E4\uB5A0: "deultteo",
  \uB5A0\uB098\uAC04: "tteonagan",
  \uB5A0\uC624\uB97C: "tteooreul",
  \uB54C: "ttae",
  \uB610: "tto",
  \uB9D0: "mal",
  \uB9D0\uACE0: "malgo",
  \uB9D8: "mam",
  \uB9E4\uC77C: "maeil",
  \uBA48\uCD98: "meomchun",
  \uBC18\uC9C0: "banji",
  \uBC14\uB77C\uB294: "baraneun",
  \uBCF4\uACE0: "bogo",
  \uC0AC\uB791: "sarang",
  \uC0AC\uB791\uD55C: "saranghan",
  \uC0AC\uB78C: "saram",
  \uC0B4\uBA70\uC2DC: "salmyeosi",
  \uC124\uB808: "seolle",
  \uC194\uB85C\uC778: "solloin",
  \uC5EC\uC790: "yeoja",
  \uC774: "i",
  \uC774\uBCA4\uD2B8\uB294: "ibenteuneun",
  \uC774\uC720: "iyu",
  \uC774\uD574\uD574\uC8FC\uB294: "ihaehaejuneun",
  \uC790\uAFB8: "jakku",
  \uC7A5\uBBF8: "jangmi",
  \uC800: "jeo",
  \uC815\uB9D0: "jeongmal",
  \uC870\uAE08: "jogeum",
  \uC870\uAE08\uB9CC: "jogeumman",
  \uD63C\uC790: "honja",
  \uD63C\uC790\uB9CC: "honjaman",
  \uAC70: "geo",
  \uAC70\uC57C: "geoya",
  \uBCC4\uB85C: "byeollo",
  \uAE30\uBD84: "gibun",
  \uB3FC: "dwae",
  \uB178\uB798\uB97C: "noraereul",
  \uD558\uB8E8\uB97C: "harureul",
  \uD765\uC5BC\uAC70\uB824\uBCF4\uB2E4\uAC00: "heungeolgeoryeobodaga"
};
var liaison = {
  \uC544\uCE68\uC5D0: ["\uC544\uCE58\uBA54", "achime", "\u3141"],
  \uB208\uC744: ["\uB204\uB298", "nuneul", "\u3134"],
  \uB208\uBB3C\uC774: ["\uB208\uBB34\uB9AC", "nunmuri", "\u3139"],
  \uB9D8\uC744: ["\uB9C8\uBBC8", "mameul", "\u3141"],
  \uB9D8\uC774: ["\uB9C8\uBBF8", "mami", "\u3141"],
  \uBAA8\uC784\uC5D0: ["\uBAA8\uC774\uBA54", "moime", "\u3141"],
  \uC21C\uAC04\uC744: ["\uC21C\uAC00\uB298", "sunganeul", "\u3134"],
  \uC2DC\uAC04\uC774: ["\uC2DC\uAC00\uB2C8", "sigani", "\u3134"],
  \uC544\uD514\uC774: ["\uC544\uD504\uBBF8", "apeumi", "\u3141"],
  \uC55E\uC5D0\uC120: ["\uC544\uD398\uC120", "apeseon", "\u314D"],
  \uC7A0\uC774: ["\uC790\uBBF8", "jami", "\u3141"],
  \uB54C\uBB38\uC5D0: ["\uB54C\uBB34\uB124", "ttaemune", "\u3134"],
  \uB5B4\uC744: ["\uB5A0\uC4F8", "tteosseul", "\u3146"],
  \uC788\uC744: ["\uC774\uC4F8", "isseul", "\u3146"],
  \uBC16\uC5D0: ["\uBC14\uAED8", "bakke", "\u3132"]
};
var changes = {
  \uAC15\uB3D9\uC6D0: ["\uAC15\uB3D9\uC6D0", "Gang Dong-won", "\u4EBA\u540D\u6807\u6CE8", "\u59D3\u548C\u540D\u5206\u5199\uFF0C\u540D\u7684\u97F3\u8282\u4E4B\u95F4\u53EF\u52A0\u8FDE\u5B57\u7B26\u3002", "", "https://www.korean.go.kr/front/page/pageView.do?page_id=P000150"],
  \uACE0\uC7A5\uB09C: ["\uACE0\uC7A5 \uB09C", "gojang nan", "\u7A7A\u683C\u53C2\u8003", "\u6B4C\u8BCD\u539F\u6837\u4FDD\u7559\u3002\u6309 \uACE0\uC7A5 \u4E0E \uB09C \u5206\u5199\u7F57\u9A6C\u5B57\u3002", ""],
  \uB108\uAC00: ["\uB108\uAC00", "neoga", "\u53E3\u8BED\u5199\u6CD5", "\u6309\u539F\u6587\u5199\u6CD5\u63D0\u4F9B\u8BFB\u97F3\u53C2\u8003\u3002\u6807\u51C6\u4E66\u5199\u7528 \uB124\uAC00\uFF0C\u7F57\u9A6C\u5B57\u662F nega\u3002", "", "https://www.korean.go.kr/front/onlineQna/onlineQnaView.do?qna_seq=331999&mn_id=216"],
  \uB108\uB9CC\uC758: ["\uB108\uB9C8\uB2AC", "neomanui", "\u8FDE\u97F3 \xB7 \u52A9\u8BCD\u8BFB\u6CD5", "\uB9CC \u7684\u6536\u97F3 \u3134 \u8FDE\u5230\u4E0B\u4E00\u97F3\u8282\uFF0C\u56E0\u6B64\u539F\u5219\u8BFB\u97F3\u7684\u672B\u97F3\u8282\u662F \uB2AC\u3002", "13"],
  \uB2EE\uACE0: ["\uB2F4\uAF2C", "damgo", "\u590D\u5408\u6536\u97F3 \xB7 \u7D27\u97F3\u5316", "\u313B \u4FDD\u7559 \u3141\uFF1B\u8BCD\u5C3E \u3131 \u8BFB\u4F5C \u3132\uFF0C\u7F57\u9A6C\u5B57\u4ECD\u5199 g\u3002", "11\u300124"],
  \uB4EF\uD574: ["\uB4DC\uD0DC", "deutae", "\u6536\u97F3\u4EE3\u8868\u97F3 \xB7 \u9001\u6C14\u97F3\u5316", "\u6536\u97F3 \u3145 \u5148\u5F52\u5230 \u3137\uFF0C\u518D\u4E0E \u314E \u5408\u6210 \u314C\u3002", "9\u300112"],
  \uB9CE\uACE0: ["\uB9CC\uCF54", "manko", "\u9001\u6C14\u97F3\u5316", "\u3136 \u4FDD\u7559 \u3134\uFF0C\u5176\u4E2D\u7684 \u314E \u4E0E \u3131 \u5408\u6210 \u314B\u3002", "12"],
  \uBABB\uD558\uB294: ["\uBAA8\uD0C0\uB294", "motaneun", "\u6536\u97F3\u4EE3\u8868\u97F3 \xB7 \u9001\u6C14\u97F3\u5316", "\u3145 \u5148\u5F52\u5230 \u3137\uFF0C\u518D\u4E0E \uD558 \u7684\u521D\u58F0 \u314E \u5408\u6210 \u314C\u3002", "9\u300112"],
  \uBAA9\uAC78\uC774\uB098: ["\uBAA9\uAEBC\uB9AC\uB098", "mokgeorina", "\u7D27\u97F3\u5316 \xB7 \u8FDE\u97F3", "\uBAA9 \u540E\u7684 \u3131 \u8BFB\u4F5C \u3132\uFF1B\uAC78 \u7684 \u3139 \u79FB\u5230\u4E0B\u4E00\u97F3\u8282\u7684\u521D\u58F0\u3002", "13\u300123"],
  \uBC31\uC1A1\uC774: ["\uBC31\uC3ED\uC774", "baek songi", "\u7A7A\u683C\u53C2\u8003 \xB7 \u8FDE\u7EED\u8BFB\u97F3", "\u6309 \uBC31 \uC1A1\uC774 \u5206\u5199\u3002\u8FDE\u8BFB\u65F6\u6536\u97F3 \u3131 \u540E\u7684 \u3145 \u53EF\u8BFB\u6210\u7D27\u97F3\u3002", "23"],
  \uC0B4\uC9DD: ["\uC0B4\uC9DD", "saljjak", "\u62FC\u5199\u81EA\u5E26\u7D27\u97F3", "\uC9DD \u7684\u521D\u58F0\u539F\u672C\u5C31\u662F \u3149\uFF0C\u7F57\u9A6C\u5B57\u4FDD\u7559 jj\u3002", "", "https://www.korean.go.kr/front_eng/roman/roman_01.do"],
  \uC11C\uAE00\uD37C\uC838: ["\uC11C\uAE00\uD37C\uC800", "seogeulpeojeo", "\u5143\u97F3\u53D8\u5316", "\u7528\u8A00\u6D3B\u7528\u4E2D\uFF0C\uC838 \u6807\u51C6\u8BFB\u4F5C \uC800\uFF0C\u7F57\u9A6C\u5B57\u5199 jeo\u3002", "5"],
  \uC2EB\uC5B4: ["\uC2DC\uB7EC", "sireo", "\u314E \u8131\u843D \xB7 \u8FDE\u97F3", "\u3139\u314E \u590D\u5408\u6536\u97F3\u91CC\u7684 \u314E \u8131\u843D\uFF0C\u3139 \u63A5\u5230\u4E0B\u4E00\u97F3\u8282\u3002", "12\u300114"],
  \uC5C6\uC5B4\uC694: ["\uC5C5\uC368\uC694", "eopseoyo", "\u590D\u5408\u6536\u97F3 \xB7 \u8FDE\u97F3", "\u3144 \u7559 \u3142 \u5728\u524D\u4E00\u97F3\u8282\uFF0C\u3145 \u5728\u4E0B\u4E00\u97F3\u8282\u8BFB\u4F5C \u3146\uFF1B\u7F57\u9A6C\u5B57\u5199 s\u3002", "14", "https://korean.go.kr/front/mcfaq/mcfaqView.do?mcfaq_seq=5628&mn_id=207&pageIndex=1"],
  \uC5F0\uC560: ["\uC5EC\uB0B4", "yeonae", "\u8FDE\u97F3", "\u6536\u97F3 \u3134 \u63A5\u5230\u4E0B\u4E00\u97F3\u8282\u7684\u521D\u58F0\u3002", "13"],
  \uC624\uC9C0\uC54A\uC544: ["\uC624\uC9C0 \uC544\uB098", "oji ana", "\u7A7A\u683C\u53C2\u8003 \xB7 \u314E \u8131\u843D", "\u539F\u6587\u4E0D\u52A0\u7A7A\u683C\u3002\u89C4\u8303\u5199\u6CD5\u4E3A \uC624\uC9C0 \uC54A\uC544\uFF0C\uC54A\uC544 \u91CC\u7684 \u314E \u8131\u843D\uFF0C\u3134 \u63A5\u5230\u4E0B\u4E00\u97F3\u8282\u3002", "12\u300114"],
  \uC788\uB294: ["\uC778\uB294", "inneun", "\u6536\u97F3\u4EE3\u8868\u97F3 \xB7 \u9F3B\u97F3\u5316", "\u3146 \u7684\u6536\u97F3\u5148\u5F52\u5230 \u3137\uFF0C\u9047\u5230\u540E\u9762\u7684 \u3134 \u518D\u53D8\u6210 \u3134\u3002", "9\u300118"],
  \uC88B\uC544\uD574\uB780: ["\uC870\uC544\uD574\uB780", "joahaeran", "\u314E \u8131\u843D", "\uC88B \u540E\u63A5\u5143\u97F3\u5F00\u5934\u7684\u8BCD\u5C3E\u65F6\uFF0C\u6536\u97F3 \u314E \u8131\u843D\u3002\u4FDD\u7559\u6B4C\u8BCD\u91CC\u7684\u539F\u8868\u8FBE\u3002", "12"],
  \uC88B\uC740: ["\uC870\uC740", "joeun", "\u314E \u8131\u843D", "\uC88B \u540E\u9762\u7684\u8BCD\u5C3E \uC740 \u4EE5\u5143\u97F3\u5F00\u5934\uFF0C\u6536\u97F3 \u314E \u8131\u843D\u3002", "12"],
  \uC2DC\uC791\uD558\uAC8C: ["\uC2DC\uC790\uCE74\uAC8C", "sijakage", "\u9001\u6C14\u97F3\u5316", "\uC791 \u7684\u6536\u97F3 \u3131 \u4E0E \uD558 \u7684\u521D\u58F0 \u314E \u5408\u6210\u9001\u6C14\u97F3 \u314B\u3002", "12"],
  \uC9C0\uB3C5\uD55C: ["\uC9C0\uB3C4\uCE78", "jidokan", "\u9001\u6C14\u97F3\u5316", "\uB3C5 \u7684\u6536\u97F3 \u3131 \u4E0E \uD55C \u7684\u521D\u58F0 \u314E \u5408\u6210 \u314B\u3002", "12"],
  \uCC21\uAE0B: ["\uCC21\uADFF", "jjinggeut", "\u6536\u97F3\u4EE3\u8868\u97F3", "\u8BCD\u672B \u3145 \u6536\u4F5C \u3137\uFF0C\u7F57\u9A6C\u5B57\u5199 t\u3002", "9", "https://krdict.korean.go.kr/kor/dicSearch/SearchView?ParaWordNo=80156"],
  \uD558\uC5FC\uC5C6\uC774: ["\uD558\uC5EC\uBA49\uC528", "hayeomeopsi", "\u8FDE\u97F3 \xB7 \u590D\u5408\u6536\u97F3", "\uC5FC \u7684 \u3141 \u63A5\u5230\u4E0B\u4E00\u97F3\u8282\uFF1B\u3144 \u7684 \u3142 \u7559\u5728\u6536\u97F3\uFF0C\u3145 \u79FB\u5230\u540E\u4E00\u97F3\u8282\u8BFB\u6210 \u3146\uFF0C\u7F57\u9A6C\u5B57\u4ECD\u5199 s\u3002", "13\u300114", "https://krdict.korean.go.kr/kor/dicSearch/SearchView?ParaWordNo=84013"],
  \uD6C4\uC720\uC99D: ["\uD6C4\u02D0\uC720\uCBE9", "huyujeung", "\u8BCD\u6C47\u4E2D\u7684\u7D27\u97F3", "\u8FD9\u4E2A\u8BCD\u91CC\u7684 \uC99D \u8BFB\u4F5C \uCBE9\u3002\u7F57\u9A6C\u5B57\u4ECD\u5199 j\uFF0C\u4E5F\u4E0D\u6807\u957F\u97F3\u3002", "", "https://www.korean.go.kr/front/page/pageView.do?page_id=P000150"]
};
var lyricVocabulary = {
  ...Object.fromEntries(Object.entries(plain).map(([word, romanization]) => [word, [word, romanization]])),
  ...Object.fromEntries(Object.entries(liaison).map(([word, [reading, romanization, final]]) => [word, [reading, romanization, "\u8FDE\u97F3", `\u6536\u97F3 ${final} \u79FB\u5230\u4E0B\u4E00\u97F3\u8282\u7684\u521D\u58F0\u3002`, "13"]])),
  ...changes
};

// ../../../../../../private/tmp/hangul-pages-release-tools/src/data/lyric-lessons.js
var lyricReadings = {
  ...lyricVocabulary,
  \uAF43\uC774: ["\uAF2C\uCE58", "kkochi", "\u8FDE\u97F3", "\uAF43 \u540E\u63A5\u5143\u97F3\u5F00\u5934\u7684\u52A9\u8BCD \uC774\uFF0C\u539F\u6536\u97F3 \u314A \u79FB\u5230\u4E0B\u4E00\u97F3\u8282\u7684\u521D\u58F0\u3002", "13"],
  \uAC19\uC774: ["\uAC00\uCE58", "gachi", "\u816D\u97F3\u5316", "\u6536\u97F3 \u314C \u4E0E\u540E\u7F00 \uC774 \u7ED3\u5408\uFF0C\u53D8\u6210\u540E\u4E00\u97F3\u8282\u7684\u521D\u58F0 \u314A\u3002", "17"],
  \uBA39\uB294: ["\uBA4D\uB294", "meongneun", "\u9F3B\u97F3\u5316", "\u6536\u97F3 \u3131 \u5728\u521D\u58F0 \u3134 \u524D\u8BFB\u4F5C \u3147\u3002", "18"],
  \uBA39\uB294\uB2E4: ["\uBA4D\uB294\uB2E4", "meongneunda", "\u9F3B\u97F3\u5316", "\u6536\u97F3 \u3131 \u5728\u521D\u58F0 \u3134 \u524D\u8BFB\u4F5C \u3147\u3002", "18"],
  \uC2E0\uB77C: ["\uC2E4\uB77C", "Silla", "\u6D41\u97F3\u5316", "\u3134 \u4E0E\u540E\u9762\u7684 \u3139 \u76F8\u90BB\u65F6\u8BFB\u4F5C \u3139\uFF0C\u7F57\u9A6C\u5B57\u5199 ll\u3002", "20"],
  \uD559\uAD50: ["\uD559\uAF9C", "hakgyo", "\u7D27\u97F3\u5316", "\u6536\u97F3 \u3131 \u540E\u7684 \u3131 \u8BFB\u4F5C \u3132\u3002\u7F57\u9A6C\u5B57\u4ECD\u5199 g\u3002", "23"],
  \uD559\uAD50\uC5D0\uC11C: ["\uD559\uAF9C\uC5D0\uC11C", "hakgyoeseo", "\u7D27\u97F3\u5316", "\uD559\uAD50 \u7684\u7B2C\u4E8C\u4E2A \u3131 \u8BFB\u4F5C \u3132\u3002\u7F57\u9A6C\u5B57\u4ECD\u5199 g\u3002", "23"],
  \uD559\uC0DD: ["\uD559\uC329", "haksaeng", "\u7D27\u97F3\u5316", "\u6536\u97F3 \u3131 \u540E\u7684 \u3145 \u8BFB\u4F5C \u3146\u3002\u7F57\u9A6C\u5B57\u4ECD\u5199 s\u3002", "23"],
  \uCC45\uC0C1: ["\uCC45\uC30D", "chaeksang", "\u7D27\u97F3\u5316", "\u6536\u97F3 \u3131 \u540E\u7684 \u3145 \u8BFB\u4F5C \u3146\u3002\u7F57\u9A6C\u5B57\u4ECD\u5199 s\u3002", "23"],
  \uC57D\uC18D: ["\uC57D\uC3D9", "yaksok", "\u7D27\u97F3\u5316", "\u6536\u97F3 \u3131 \u540E\u7684 \u3145 \u8BFB\u4F5C \u3146\u3002\u7F57\u9A6C\u5B57\u4ECD\u5199 s\u3002", "23"],
  \uC88B\uB2E4: ["\uC870\uD0C0", "jota", "\u9001\u6C14\u97F3\u5316", "\u6536\u97F3 \u314E \u548C\u540E\u4E00\u97F3\u8282\u7684 \u3137 \u5408\u5E76\uFF0C\u8BFB\u6210\u9001\u6C14\u97F3 \u314C\u3002", "12"],
  \uC88B\uC544: ["\uC870\uC544", "joa", "\u314E \u8131\u843D", "\uC88B \u540E\u63A5\u5143\u97F3\u5F00\u5934\u7684\u8BCD\u5C3E \uC544\uFF0C\u6536\u97F3 \u314E \u8131\u843D\u3002", "12"],
  \uAD1C\uCC2E\uB2E4: ["\uAD1C\uCC2C\uD0C0", "gwaenchanta", "\u9001\u6C14\u97F3\u5316", "\u3136 \u4FDD\u7559 \u3134\uFF0C\u91CC\u9762\u7684 \u314E \u4E0E\u540E\u9762\u7684 \u3137 \u5408\u4E3A \u314C\u3002", "12"],
  \uCC45\uC744: ["\uCC44\uAE00", "chaegeul", "\u8FDE\u97F3", "\uCC45 \u540E\u63A5\u5143\u97F3\u5F00\u5934\u7684\u52A9\u8BCD \uC744\uFF0C\u6536\u97F3 \u3131 \u79FB\u5230\u4E0B\u4E00\u97F3\u8282\uFF0C\u7F57\u9A6C\u5B57\u5199 g\u3002", "13"],
  \uC9D1\uC5D0: ["\uC9C0\uBCA0", "jibe", "\u8FDE\u97F3", "\uC9D1 \u540E\u63A5\u5143\u97F3\u5F00\u5934\u7684\u52A9\u8BCD \uC5D0\uFF0C\u6536\u97F3 \u3142 \u79FB\u5230\u4E0B\u4E00\u97F3\u8282\uFF0C\u7F57\u9A6C\u5B57\u5199 b\u3002", "13"],
  \uC77D\uB2E4: ["\uC775\uB530", "ikda", "\u590D\u5408\u6536\u97F3 \xB7 \u7D27\u97F3\u5316", "\u313A \u5728\u8FD9\u91CC\u4FDD\u7559 \u3131\u3002\u540E\u9762\u7684 \u3137 \u8BFB\u4F5C \u3138\uFF0C\u7F57\u9A6C\u5B57\u4ECD\u5199 d\u3002", "11\u300123"],
  \uC549\uB2E4: ["\uC548\uB530", "anda", "\u590D\u5408\u6536\u97F3 \xB7 \u7D27\u97F3\u5316", "\u3135 \u5728\u8FD9\u91CC\u4FDD\u7559 \u3134\u3002\u8BCD\u5C3E\u7684 \u3137 \u8BFB\u4F5C \u3138\uFF0C\u7F57\u9A6C\u5B57\u4ECD\u5199 d\u3002", "10\u300124"],
  \uC5C6\uB2E4: ["\uC5C5\u02D0\uB530", "eopda", "\u590D\u5408\u6536\u97F3 \xB7 \u7D27\u97F3\u5316", "\u3144 \u5728\u8FD9\u91CC\u4FDD\u7559 \u3142\u3002\u540E\u9762\u7684 \u3137 \u8BFB\u4F5C \u3138\uFF0C\u7F57\u9A6C\u5B57\u4ECD\u5199 d\u3002", "10\u300123"],
  \uC788\uB2E4: ["\uC77B\uB530", "itda", "\u6536\u97F3\u4EE3\u8868\u97F3 \xB7 \u7D27\u97F3\u5316", "\u3146 \u5728\u6B64\u5904\u6536\u4F5C \u3137\uFF0C\u540E\u4E00\u4E2A \u3137 \u8BFB\u4F5C \u3138\u3002\u7F57\u9A6C\u5B57\u4ECD\u5199 d\u3002", "9\u300123"],
  \uAF42\uB2E4: ["\uAF33\uB530", "kkotda", "\u6536\u97F3\u4EE3\u8868\u97F3 \xB7 \u7D27\u97F3\u5316", "\u3148 \u5728\u6B64\u5904\u6536\u4F5C \u3137\uFF0C\u540E\u4E00\u4E2A \u3137 \u8BFB\u4F5C \u3138\u3002\u7F57\u9A6C\u5B57\u4ECD\u5199 d\u3002", "9\u300123"],
  \uAF43: ["\uAF33", "kkot", "\u6536\u97F3\u4EE3\u8868\u97F3", "\u5355\u72EC\u5FF5\u65F6\uFF0C\u6536\u97F3 \u314A \u8BFB\u6210 \u3137 \u7684\u6536\u97F3\uFF0C\u7F57\u9A6C\u5B57\u5199 t\u3002", "8\u30019"],
  \uC637: ["\uC62B", "ot", "\u6536\u97F3\u4EE3\u8868\u97F3", "\u5355\u72EC\u5FF5\u65F6\uFF0C\u6536\u97F3 \u3145 \u8BFB\u6210 \u3137 \u7684\u6536\u97F3\uFF0C\u7F57\u9A6C\u5B57\u5199 t\u3002", "8\u30019"],
  \uB0AE: ["\uB09F", "nat", "\u6536\u97F3\u4EE3\u8868\u97F3", "\u5355\u72EC\u5FF5\u65F6\uFF0C\u6536\u97F3 \u3148 \u8BFB\u6210 \u3137 \u7684\u6536\u97F3\uFF0C\u7F57\u9A6C\u5B57\u5199 t\u3002", "8\u30019"],
  \uAC12: ["\uAC11", "gap", "\u590D\u5408\u6536\u97F3", "\u5355\u72EC\u5FF5\u65F6\uFF0C\u3144 \u4FDD\u7559 \u3142\uFF0C\u7F57\u9A6C\u5B57\u5199 p\u3002", "10"],
  \uD68C\uC0AC: ["\uD68C\u02D0\uC0AC / \uD6FC\u02D0\uC0AC", "hoesa", "\u5141\u8BB8\u7684\u5143\u97F3\u8BFB\u6CD5", "\u8FD9\u91CC\u7684 \u315A \u53EF\u4EE5\u8BFB\u4F5C\u5355\u5143\u97F3\uFF0C\u4E5F\u5141\u8BB8\u53CC\u5143\u97F3\u8BFB\u6CD5\u3002\u6807\u51C6\u7F57\u9A6C\u5B57\u5199 oe\u3002", "4"],
  \uC2DC\uACC4: ["\uC2DC\uACC4 / \uC2DC\uAC8C", "sigye", "\u5141\u8BB8\u7684\u5143\u97F3\u8BFB\u6CD5", "\u8FD9\u4E2A\u8BCD\u91CC\u7684 \u3156 \u4E5F\u53EF\u4EE5\u8BFB\u6210 \u3154\u3002\u6807\u51C6\u7F57\u9A6C\u5B57\u4FDD\u7559 ye\u3002", "5"],
  \uBBFC\uC8FC\uC8FC\uC758: ["\uBBFC\uC8FC\uC8FC\uC758", "minjujuui", "\u8BCD\u5185\u7684 \uC758", "", "5"],
  \uAF43\uC78E: ["\uAF30\uB2D9", "kkonnip", "\u3134 \u6DFB\u52A0 \xB7 \u9F3B\u97F3\u5316", "\u590D\u5408\u8BCD\u7684 \uC78E \u524D\u52A0\u5165 \u3134\uFF0C\u82B1\u5B57\u539F\u6536\u97F3 \u314A \u5F52\u5230 \u3137 \u540E\u518D\u540C\u5316\u4E3A \u3134\u3002", "9\u300118\u300129"],
  \uD55C\uC5EC\uB984: ["\uD55C\uB140\uB984", "hannyeoreum", "\u3134 \u6DFB\u52A0", "\u590D\u5408\u8BCD\u540E\u534A\u90E8\u5206 \uC5EC\uB984 \u524D\u6DFB \u3134\u3002", "29"],
  \uBB3C\uC5FF: ["\uBB3C\uB82B", "mullyeot", "\u3134 \u6DFB\u52A0 \xB7 \u6D41\u97F3\u5316", "\u540E\u4E00\u6210\u5206\u5148\u6DFB\u52A0 \u3134\uFF0C\u9047\u5230\u524D\u9762\u7684 \u3139 \u8BFB\u6210 \u3139\uFF1B\u8BCD\u672B \u3145 \u7684\u6536\u97F3\u8BFB\u6210 \u3137\u3002", "9\u300129"],
  \uC19C\uC774\uBD88: ["\uC19C\uB2C8\uBD88", "somnibul", "\u3134 \u6DFB\u52A0", "\uC19C \u4E0E \uC774\uBD88 \u6784\u6210\u590D\u5408\u8BCD\uFF0C\u540E\u4E00\u6210\u5206\u5F00\u5934\u589E\u52A0 \u3134\u3002", "29"],
  \uAC80\uC5F4: ["\uAC80\u02D0\uB148 / \uAC70\u02D0\uBA78", "geomnyeol", "\u53EF\u9009\u7684 \u3134 \u6DFB\u52A0", "", "29"],
  \uAE08\uC735: ["\uAE08\uB289 / \uADF8\uBBB9", "geumnyung", "\u53EF\u9009\u7684 \u3134 \u6DFB\u52A0", "", "29", "https://www.korean.go.kr/front/onlineQna/onlineQnaView.do?mn_id=261&qna_seq=326794"],
  \uB0C7\uAC00: ["\uB0B4\u02D0\uAE4C / \uB0BB\u02D0\uAE4C", "naetga", "\u8FDE\u63A5\u7528\u7684 \u3145", "", "30", "https://www.korean.go.kr/front/mcfaq/mcfaqView.do?mcfaq_seq=9275&mn_id=62&pageIndex=3"],
  \uC0DB\uBCC4: ["\uC0C8\u02D0\uBF10 / \uC0CF\u02D0\uBF10", "saetbyeol", "\u8FDE\u63A5\u7528\u7684 \u3145", "", "30", "https://www.korean.go.kr/front/mcfaq/mcfaqView.do?mcfaq_seq=9275&mn_id=62&pageIndex=3"]
};
var connectedReadings = [
  {
    words: ["\uC788\uC744", "\uAC70\uC57C"],
    reading: "\uC774\uC4F8 \uAEBC\uC57C",
    type: "\u8DE8\u8BCD\u7D27\u97F3\u5316",
    article: "27",
    note: "\u8FDE\u8BFB\u65F6\uFF0C\u5B9A\u8BED\u8BCD\u5C3E -\uC744 \u540E\u7684 \uAC70 \u8BFB\u6210 \uAEBC\u3002\u7F57\u9A6C\u5B57\u9010\u8BCD\u4ECD\u4E3A isseul geoya\u3002"
  },
  {
    words: ["\uC0B4\uC9DD", "\uB2EE\uACE0"],
    reading: "\uC0B4\uC9DD \uB540\uAF2C",
    type: "\u8DE8\u8BCD\u7D27\u97F3\u5316",
    article: "23",
    note: "\u7D27\u63A5\u7740\u5FF5\u65F6\uFF0C\u524D\u8BCD\u7684\u6536\u97F3 \u3131 \u4F7F \uB2EE \u7684\u521D\u58F0 \u3137 \u8BFB\u6210 \u3138\uFF1B\uB2EE\uACE0 \u672C\u8EAB\u4E5F\u6709\u7D27\u97F3\u5316\u3002"
  },
  {
    words: ["\uBC25", "\uBA39\uB294\uB2E4"],
    reading: "\uBC24\uBA4D\uB294\uB2E4",
    type: "\u8DE8\u8BCD\u9F3B\u97F3\u5316",
    article: "18\uFF08\u9644\u5219\uFF09",
    note: "\u8FDE\u7EED\u8BFB\u6210\u4E00\u7EC4\u65F6\uFF0C\uBC25 \u7684\u6536\u97F3 \u3142 \u9047\u5230 \u3141 \u8BFB\u4F5C \u3141\uFF0C\uBA39 \u7684\u6536\u97F3 \u3131 \u9047\u5230 \u3134 \u8BFB\u4F5C \u3147\u3002\u9010\u8BCD\u7F57\u9A6C\u5B57\u4ECD\u5355\u5217\u3002"
  }
];

// ../../../../../../private/tmp/hangul-pages-release-tools/src/core/lexicon.js
function createLexicon(words3) {
  const byId2 = /* @__PURE__ */ new Map();
  const index = /* @__PURE__ */ new Map();
  function add(key2, word, partIndex) {
    if (!index.has(key2)) index.set(key2, /* @__PURE__ */ new Map());
    const matches = index.get(key2);
    if (!matches.has(word.id)) matches.set(word.id, []);
    matches.get(word.id).push(partIndex);
  }
  for (const entry of words3) {
    const word = { ...entry, parts: tokenize(entry.text) };
    byId2.set(word.id, word);
    word.parts.forEach(({ syllable }, partIndex) => {
      if (!syllable) return;
      add(`syllable:${syllable.glyph}`, word, partIndex);
      for (const role of Object.keys(labels)) {
        if (syllable[role]) add(`${role}:${syllable[role]}`, word, partIndex);
      }
    });
  }
  function find({ role = "syllable", glyph, position = "any" }) {
    const matches = index.get(`${role}:${glyph}`);
    if (!matches) return [];
    const found = [];
    for (const [id, indices] of matches) {
      const positions = indices.filter((i) => position === "any" || (position === "first" ? i === 0 : i > 0));
      if (positions.length) found.push({ word: byId2.get(id), positions });
    }
    return found;
  }
  return { find, get: (id) => byId2.get(id), words: [...byId2.values()] };
}

// ../../../../../../private/tmp/hangul-pages-release-tools/src/core/review.js
var letterMatching = ["onset", "vowel"].map((role) => ({
  type: "romanization",
  role,
  pairs: letters[role].map((glyph) => ({ id: glyph, korean: glyph, match: romanizeJamo(role, glyph) || "\u7701\u7565\uFF08\u4E0D\u5199\uFF09" }))
}));
var meanings = (text) => new Set(text.split(/[、，,；;]/u).map((value) => value.trim()));
function makeMatchingQuestion(groups2, eligible, previous, random = Math.random) {
  const available = groups2.map((group2) => ({ ...group2, targets: group2.pairs.filter((pair) => eligible(group2.type, pair.id, group2.source)) })).filter((group2) => group2.targets.length);
  if (!available.length) return null;
  const pick = (items) => items[Math.floor(random() * items.length)];
  const types = [...new Set(available.map((group2) => group2.type))];
  const type = pick(types);
  const categories = available.filter((group2) => group2.type === type);
  const alternatives = categories.filter((group2) => group2.targets.some((pair) => pair.id !== previous));
  const group = pick(alternatives.length ? alternatives : categories);
  const fresh = group.targets.filter((pair) => pair.id !== previous);
  const target = pick(fresh.length ? fresh : group.targets);
  const koreanPrompt = random() < 0.5;
  const side = koreanPrompt ? "match" : "korean";
  const answer = target[side];
  const targetMeanings = meanings(target.match);
  const distractors = [...group.pairs, ...group.distractors ?? []].filter((pair) => pair.korean !== target.korean && ![...meanings(pair.match)].some((meaning) => targetMeanings.has(meaning)));
  const options = [...new Set(distractors.map((pair) => pair[side]))];
  const choices = [answer];
  while (options.length && choices.length < 4) {
    const [choice] = options.splice(Math.floor(random() * options.length), 1);
    choices.splice(Math.floor(random() * (choices.length + 1)), 0, choice);
  }
  const subject = group.role ? `${labels[group.role]}\u5B57\u6BCD` : "\u97E9\u8BED\u5355\u8BCD";
  const match = { romanization: "\u7F57\u9A6C\u97F3", reading: "\u6574\u8BCD\u7F57\u9A6C\u5B57", meaning: "\u4E2D\u6587\u91CA\u4E49" }[type];
  return {
    type,
    id: target.id,
    source: group.source,
    koreanPrompt,
    answer,
    choices,
    prompt: koreanPrompt ? target.korean : target.match,
    instruction: koreanPrompt ? `\u9009\u62E9\u8FD9\u4E2A${subject}\u5BF9\u5E94\u7684${match}\u3002` : `\u9009\u62E9\u4E0E\u8FD9${type === "meaning" ? "\u6761" : "\u4E2A"}${match}\u5339\u914D\u7684${subject}\u3002`
  };
}

// ../../../../../../private/tmp/hangul-pages-release-tools/src/data/jamo.js
var consonantNames = "\uAE30\uC5ED \uC30D\uAE30\uC5ED \uB2C8\uC740 \uB514\uADFF \uC30D\uB514\uADFF \uB9AC\uC744 \uBBF8\uC74C \uBE44\uC74D \uC30D\uBE44\uC74D \uC2DC\uC637 \uC30D\uC2DC\uC637 \uC774\uC751 \uC9C0\uC752 \uC30D\uC9C0\uC752 \uCE58\uC753 \uD0A4\uC754 \uD2F0\uC755 \uD53C\uC756 \uD788\uC757".split(" ");
var vowelNames = "\uC544 \uC560 \uC57C \uC598 \uC5B4 \uC5D0 \uC5EC \uC608 \uC624 \uC640 \uC65C \uC678 \uC694 \uC6B0 \uC6CC \uC6E8 \uC704 \uC720 \uC73C \uC758 \uC774".split(" ");
var tense2 = "\u3132\u3138\u3143\u3146\u3149";
var aspirated2 = "\u314A\u314B\u314C\u314D";
var plain2 = "\u3131\u3137\u3142\u3145\u3148";
var notes = {
  \u3131: "\u5355\u72EC\u5FF5\u8BCD\u65F6\uFF0C\u5F00\u5934\u7684 \u3131 \u901A\u5E38\u662F\u6E05\u97F3\uFF0C\u542C\u8D77\u6765\u53EF\u80FD\u63A5\u8FD1 [k]\u3002\u5143\u97F3\u524D\u7684\u6807\u51C6\u7F57\u9A6C\u5B57\u4ECD\u5199 g\u3002",
  \u3134: "\u820C\u5C16\u62B5\u4F4F\u4E0A\u9F7F\u9F88\uFF0C\u6C14\u6D41\u4ECE\u9F3B\u8154\u901A\u8FC7\u3002",
  \u3137: "\u820C\u5C16\u62B5\u4F4F\u4E0A\u9F7F\u9F88\u540E\u653E\u5F00\u3002\u53EF\u4E0E \u3138\u3001\u314C \u5BF9\u7167\u3002",
  \u3139: "\u5728\u5143\u97F3\u524D\uFF0C\u820C\u5C16\u901A\u5E38\u5FEB\u901F\u8F7B\u89E6\u4E0A\u9F7F\u9F88\u3002\u4F5C\u6536\u97F3\u65F6\u8BFB\u4FA7\u97F3\u3002",
  \u3141: "\u95ED\u53CC\u5507\uFF0C\u6C14\u6D41\u4ECE\u9F3B\u8154\u901A\u8FC7\u3002",
  \u3142: "\u53CC\u5507\u95ED\u5408\u540E\u653E\u5F00\u3002\u53EF\u4E0E \u3143\u3001\u314D \u5BF9\u7167\u3002",
  \u3145: "\u820C\u5C16\u9644\u8FD1\u7559\u51FA\u7A84\u7F1D\uFF0C\u8BA9\u6C14\u6D41\u6469\u64E6\u901A\u8FC7\u3002",
  \u3147: "\u653E\u5728\u97F3\u8282\u5F00\u5934\u65F6\u53EA\u5360\u636E\u521D\u58F0\u4F4D\u7F6E\uFF0C\u5143\u97F3\u524D\u6CA1\u6709\u8F85\u97F3\u97F3\u503C\u3002\u4F5C\u6536\u97F3\u65F6\uFF0C\u4ECE\u9F3B\u8154\u51FA\u58F0\u3002",
  \u3148: "\u5148\u963B\u6321\u6C14\u6D41\uFF0C\u518D\u8BA9\u6C14\u6D41\u7ECF\u7A84\u7F1D\u6469\u64E6\u653E\u51FA\u3002",
  \u314E: "\u6C14\u6D41\u7ECF\u8FC7\u58F0\u95E8\u53D1\u51FA\u6469\u64E6\u97F3\u3002\u4E0E\u76F8\u90BB\u5B57\u6BCD\u7EC4\u5408\u65F6\u8BFB\u97F3\u53EF\u80FD\u53D8\u5316\u3002",
  \u314F: "\u5148\u5F20\u5F00\u5634\uFF0C\u53D1\u97F3\u65F6\u5634\u5507\u4FDD\u6301\u81EA\u7136\u8212\u5C55\u3002",
  \u3153: "\u5634\u5507\u901A\u5E38\u4E0D\u5706\u3002\u53EF\u548C\u5706\u5507\u7684 \u3157 \u5BF9\u7167\u3002",
  \u3157: "\u5706\u5507\uFF0C\u820C\u4F4D\u6BD4 \u315C \u4F4E\u3002\u53EF\u4EE5\u5BF9\u7167 \uC624 \u548C \uC6B0\u3002",
  \u315C: "\u5706\u5507\uFF0C\u820C\u4F4D\u8F83\u9AD8\u3002\u53EF\u4EE5\u5BF9\u7167 \uC6B0 \u548C \uC624\u3002",
  \u3161: "\u820C\u4F4D\u8F83\u9AD8\uFF0C\u5634\u5507\u8212\u5C55\u3002\u53EF\u4EE5\u5BF9\u7167 \uC73C \u548C \uC6B0 \u7684\u5507\u5F62\u3002",
  \u3163: "\u820C\u524D\u90E8\u62AC\u9AD8\uFF0C\u5634\u5507\u8212\u5C55\u3002",
  \u3150: "\u6807\u51C6\u6559\u5B66\u533A\u5206 \u3150 \u4E0E \u3154\u3002\u8BB8\u591A\u73B0\u4EE3\u8BF4\u8BDD\u8005\u7684\u5B9E\u9645\u53D1\u97F3\u5F88\u63A5\u8FD1\u3002",
  \u3154: "\u6807\u51C6\u6559\u5B66\u533A\u5206 \u3154 \u4E0E \u3150\u3002\u5148\u901A\u8FC7\u4E0D\u540C\u8BCD\u4F8B\u8FA8\u8BA4\u62FC\u5199\u3002",
  \u315A: "\u6807\u51C6\u5141\u8BB8\u5355\u5143\u97F3\u8BFB\u6CD5\uFF0C\u4E5F\u5141\u8BB8\u53CC\u5143\u97F3\u8BFB\u6CD5\u3002",
  \u315F: "\u6807\u51C6\u5141\u8BB8\u5355\u5143\u97F3\u8BFB\u6CD5\uFF0C\u4E5F\u5141\u8BB8\u53CC\u5143\u97F3\u8BFB\u6CD5\u3002",
  \u3162: "\u53EF\u5148\u542C\u8BCD\u9996\u7684 \uC758\u3002\u6807\u51C6\u8BFB\u6CD5\u53D7\u5B83\u5728\u8BCD\u4E2D\u7684\u4F4D\u7F6E\u548C\u8BED\u6CD5\u529F\u80FD\u5F71\u54CD\u3002"
};
var components2 = {
  \u3132: "\u3131\u3131",
  \u3138: "\u3137\u3137",
  \u3143: "\u3142\u3142",
  \u3146: "\u3145\u3145",
  \u3149: "\u3148\u3148",
  \u3150: "\u314F\u3163",
  \u3152: "\u3151\u3163",
  \u3154: "\u3153\u3163",
  \u3156: "\u3155\u3163",
  \u3158: "\u3157\u314F",
  \u3159: "\u3157\u314F\u3163",
  \u315A: "\u3157\u3163",
  \u315D: "\u315C\u3153",
  \u315E: "\u315C\u3153\u3163",
  \u315F: "\u315C\u3163",
  \u3162: "\u3161\u3163",
  \u3133: "\u3131\u3145",
  \u3135: "\u3134\u3148",
  \u3136: "\u3134\u314E",
  \u313A: "\u3139\u3131",
  \u313B: "\u3139\u3141",
  \u313C: "\u3139\u3142",
  \u313D: "\u3139\u3145",
  \u313E: "\u3139\u314C",
  \u313F: "\u3139\u314D",
  \u3140: "\u3139\u314E",
  \u3144: "\u3142\u3145"
};
var compoundCodas2 = [..."\u3133\u3135\u3136\u313A\u313B\u313C\u313D\u313E\u313F\u3140\u3144"];
var groups = {
  onset: [
    { name: "\u57FA\u7840\u8F85\u97F3", glyphs: onsets.filter((glyph) => !tense2.includes(glyph)) },
    { name: "\u53CC\u8F85\u97F3", glyphs: onsets.filter((glyph) => tense2.includes(glyph)) }
  ],
  vowel: [
    { name: "\u57FA\u7840\u5143\u97F3", glyphs: vowels.filter((glyph) => !components2[glyph]) },
    { name: "\u590D\u5408\u5B57\u5F62", glyphs: vowels.filter((glyph) => components2[glyph]) }
  ],
  coda: [
    { name: "\u5355\u5B57\u6BCD\u7EC8\u58F0", glyphs: codas.filter((glyph) => glyph && !compoundCodas2.includes(glyph)) },
    { name: "\u590D\u5408\u7EC8\u58F0", glyphs: compoundCodas2 }
  ]
};
function jamoInfo(role, glyph) {
  const group = groups[role].find((entry) => entry.glyphs.includes(glyph));
  const name = role === "vowel" ? vowelNames[vowels.indexOf(glyph)] : consonantNames[onsets.indexOf(glyph)];
  let note = notes[glyph];
  if (role === "coda") {
    note = glyph === "\u3147" ? "\u4F5C\u6536\u97F3\u65F6\uFF0C\u820C\u540E\u90E8\u62AC\u8D77\uFF0C\u6C14\u6D41\u4ECE\u9F3B\u8154\u901A\u8FC7\u3002" : "\u4F4D\u4E8E\u97F3\u8282\u672B\u5C3E\u3002\u6807\u51C6\u53D1\u97F3\u4E2D\u6709\u4E03\u7C7B\u7EC8\u58F0\u4EE3\u8868\u97F3\uFF1A\u3131\u3001\u3134\u3001\u3137\u3001\u3139\u3001\u3141\u3001\u3142\u3001\u3147\u3002\u8FDE\u8BFB\u65F6\u9700\u8981\u7ED3\u5408\u540E\u4E00\u97F3\u8282\u548C\u8BCD\u7684\u7ED3\u6784\u5224\u65AD\u3002";
  } else if (role === "onset" && tense2.includes(glyph)) {
    note = "\u5C5E\u4E8E\u7D27\u97F3\u3002\u628A\u540C\u90E8\u4F4D\u7684\u666E\u901A\u8F85\u97F3\u3001\u7D27\u97F3\u548C\u9001\u6C14\u97F3\u653E\u5728\u5E26\u5143\u97F3\u7684\u97F3\u8282\u4E2D\u5BF9\u7167\u542C\u3002";
  } else if (role === "onset" && aspirated2.includes(glyph)) {
    note = "\u5C5E\u4E8E\u9001\u6C14\u97F3\u3002\u53D1\u97F3\u91CA\u653E\u65F6\u53EF\u611F\u53D7\u5230\u6C14\u6D41\uFF0C\u53EF\u4E0E\u540C\u90E8\u4F4D\u7684\u666E\u901A\u8F85\u97F3\u548C\u7D27\u97F3\u5BF9\u7167\u3002";
  }
  return {
    group: group?.name,
    name,
    parts: [...components2[glyph] ?? ""],
    kind: role === "onset" && plain2.includes(glyph) ? "\u666E\u901A\u97F3" : "",
    note: note ?? "\u542C\u5B8C\u6574\u97F3\u8282\uFF0C\u89C2\u5BDF\u5B57\u5F62\u6216\u5507\u5F62\uFF0C\u518D\u4E0E\u76F8\u8FD1\u7684\u5143\u97F3\u5BF9\u7167\u3002"
  };
}

// ../../../../../../private/tmp/hangul-pages-release-tools/src/data/word-romanization.js
var wordRomanization = {
  \uAC00\uBC29: "gabang",
  \uAC00\uC871: "gajok",
  \uAC00\uB2E4: "gada",
  \uADC0\uAC00: "gwiga",
  \uC0AC\uACFC: "sagwa",
  \uD559\uAD50: "hakgyo",
  \uD559\uC0DD: "haksaeng",
  \uD55C\uAE00: "hangeul",
  \uC548\uB155: "annyeong",
  \uCE5C\uAD6C: "chingu",
  \uC0AC\uB78C: "saram",
  \uC0AC\uB791: "sarang",
  \uC774\uB984: "ireum",
  \uB9C8\uC74C: "maeum",
  \uBC14\uB2E4: "bada",
  \uB098\uBB34: "namu",
  \uC6B0\uC720: "uyu",
  \uC544\uC774: "ai",
  \uC624\uC774: "oi",
  \uBB3C: "mul",
  \uBC25: "bap",
  \uC9D1: "jip",
  \uCC45: "chaek",
  \uBE75: "ppang",
  \uAF43: "kkot",
  \uC637: "ot",
  \uB0AE: "nat",
  \uB208: "nun",
  \uB2EC: "dal",
  \uBCC4: "byeol",
  \uAE30\uCC28: "gicha",
  \uB178\uB798: "norae",
  \uC601\uD654: "yeonghwa",
  \uC804\uD654: "jeonhwa",
  \uCC45\uC0C1: "chaeksang",
  \uC5F0\uD544: "yeonpil",
  \uC758\uC790: "uija",
  \uD68C\uC0AC: "hoesa",
  \uB3FC\uC9C0: "dwaeji",
  \uACFC\uC790: "gwaja",
  \uC2DC\uACC4: "sigye",
  \uADC0: "gwi",
  \uB4A4: "dwi",
  \uBFCC\uB9AC: "ppuri",
  \uB530\uB2E4: "ttada",
  \uC9DC\uB2E4: "jjada",
  \uC4F0\uB2E4: "sseuda",
  \uAF42\uB2E4: "kkotda",
  \uC598\uAE30: "yaegi",
  \uAD1C\uCC2E\uB2E4: "gwaenchanta",
  \uC549\uB2E4: "anda",
  \uC5C6\uB2E4: "eopda",
  \uC77D\uB2E4: "ikda",
  \uAC12: "gap",
  \uAECC: "kkeom",
  \uC694\uB9AC: "yori",
  \uC57D\uC18D: "yaksok",
  \uC6D0: "won",
  \uCF54\uB07C\uB9AC: "kokkiri",
  \uC0B0\uD1A0\uB07C: "santokki",
  \uC138\uC218\uD558\uB2E4: "sesuhada",
  \uCDCC\uC7A5: "chwejang",
  \uC788\uB2E4: "itda"
};

// ../../../../../../private/tmp/hangul-pages-release-tools/src/data/words.js
var entries = [
  ["\uAC00\uBC29", "\u5305", 18259, "\uAC00\uBC29"],
  ["\uAC00\uC871", "\u5BB6\u4EBA", 44487, "\uAC00\uC871"],
  ["\uAC00\uB2E4", "\u53BB", 27500, "\uAC00\uB2E4", "\u52A8\u8BCD"],
  ["\uADC0\uAC00", "\u56DE\u5BB6", 36869, "\uADC0\u02D0\uAC00"],
  ["\uC0AC\uACFC", "\u82F9\u679C", 66371, "\uC0AC\uACFC"],
  ["\uD559\uAD50", "\u5B66\u6821", 73276, "\uD559\uAF9C"],
  ["\uD559\uC0DD", "\u5B66\u751F", 31670, "\uD559\uC329"],
  ["\uD55C\uAE00", "\u97E9\u6587", 91525, "\uD55C\u02D0\uAE00"],
  ["\uC548\uB155", "\u4F60\u597D\u3001\u518D\u89C1\uFF08\u968F\u610F\u7528\u8BED\uFF09", 17298, "\uC548\uB155", "\u611F\u53F9\u8BCD"],
  ["\uCE5C\uAD6C", "\u670B\u53CB", 29742, "\uCE5C\uAD6C"],
  ["\uC0AC\uB78C", "\u4EBA", 58161, "\uC0AC\u02D0\uB78C"],
  ["\uC0AC\uB791", "\u7231", 66649, "\uC0AC\uB791"],
  ["\uC774\uB984", "\u540D\u5B57", 71692, "\uC774\uB984"],
  ["\uB9C8\uC74C", "\u5185\u5FC3\u3001\u5FC3\u610F", 20911, "\uB9C8\uC74C"],
  ["\uBC14\uB2E4", "\u5927\u6D77", 26497, "\uBC14\uB2E4"],
  ["\uB098\uBB34", "\u6811", 32750, "\uB098\uBB34"],
  ["\uC6B0\uC720", "\u725B\u5976", 26890, "\uC6B0\uC720"],
  ["\uC544\uC774", "\u5C0F\u5B69", 62843, "\uC544\uC774"],
  ["\uC624\uC774", "\u9EC4\u74DC", 68059, "\uC624\uC774"],
  ["\uBB3C", "\u6C34", 17596, "\uBB3C"],
  ["\uBC25", "\u7C73\u996D\u3001\u996D", 62683, "\uBC25"],
  ["\uC9D1", "\u5BB6\u3001\u623F\u5B50", 71358, "\uC9D1"],
  ["\uCC45", "\u4E66", 71468, "\uCC45"],
  ["\uBE75", "\u9762\u5305", 23402, "\uBE75"],
  ["\uAF43", "\u82B1", 62838, "\uAF33"],
  ["\uC637", "\u8863\u670D", 30159, "\uC62B"],
  ["\uB0AE", "\u767D\u5929", 64497, "\uB09F"],
  ["\uB208", "\u773C\u775B", 72704, "\uB208"],
  ["\uB2EC", "\u6708\u4EAE", 62266, "\uB2EC"],
  ["\uBCC4", "\u661F\u661F", 58366, "\uBCC4\u02D0"],
  ["\uAE30\uCC28", "\u706B\u8F66", 60632, "\uAE30\uCC28"],
  ["\uB178\uB798", "\u6B4C\u66F2", 20195, "\uB178\uB798"],
  ["\uC601\uD654", "\u7535\u5F71", 71624, "\uC601\uD654"],
  ["\uC804\uD654", "\u7535\u8BDD", 20260, "\uC804\u02D0\uD654"],
  ["\uCC45\uC0C1", "\u4E66\u684C", 72039, "\uCC45\uC30D"],
  ["\uC5F0\uD544", "\u94C5\u7B14", 67785, "\uC5F0\uD544"],
  ["\uC758\uC790", "\u6905\u5B50", 71121, "\uC758\uC790"],
  ["\uD68C\uC0AC", "\u516C\u53F8", 31668, "\uD68C\u02D0\uC0AC / \uD6FC\u02D0\uC0AC"],
  ["\uB3FC\uC9C0", "\u732A", 62269, "\uB3FC\u02D0\uC9C0"],
  ["\uACFC\uC790", "\u997C\u5E72\u3001\u96F6\u98DF", 18286, "\uACFC\uC790"],
  ["\uC2DC\uACC4", "\u949F\u8868", 30190, "\uC2DC\uACC4 / \uC2DC\uAC8C"],
  ["\uADC0", "\u8033\u6735", 60201, "\uADC0"],
  ["\uB4A4", "\u540E\u9762", 67477, "\uB4A4\u02D0"],
  ["\uBFCC\uB9AC", "\u6839", 60318, "\uBFCC\uB9AC"],
  ["\uB530\uB2E4", "\u91C7\u6458", 61395, "\uB530\uB2E4", "\u52A8\u8BCD"],
  ["\uC9DC\uB2E4", "\u54B8", 71578, "\uC9DC\uB2E4", "\u5F62\u5BB9\u8BCD"],
  ["\uC4F0\uB2E4", "\u82E6", 16488, "\uC4F0\uB2E4", "\u5F62\u5BB9\u8BCD"],
  ["\uAF42\uB2E4", "\u63D2\u5165", 14413, "\uAF33\uB530", "\u52A8\u8BCD"],
  ["\uC598\uAE30", "\u6545\u4E8B\u3001\u8C08\u8BDD", 74194, "\uC598\u02D0\uAE30"],
  ["\uAD1C\uCC2E\uB2E4", "\u8FD8\u597D\u3001\u6CA1\u5173\u7CFB", 60097, "\uAD1C\uCC2C\uD0C0", "\u5F62\u5BB9\u8BCD"],
  ["\uC549\uB2E4", "\u5750", 71463, "\uC548\uB530", "\u52A8\u8BCD"],
  ["\uC5C6\uB2E4", "\u6CA1\u6709", 89917, "\uC5C5\u02D0\uB530", "\u5F62\u5BB9\u8BCD"],
  ["\uC77D\uB2E4", "\u8BFB", 68752, "\uC775\uB530", "\u52A8\u8BCD"],
  ["\uAC12", "\u4EF7\u683C", 20178, "\uAC11"],
  ["\uAECC", "\u53E3\u9999\u7CD6", 41635, "\uAECC"],
  ["\uC694\uB9AC", "\u6599\u7406\u3001\u70F9\u996A", 30199, "\uC694\uB9AC"],
  ["\uC57D\uC18D", "\u7EA6\u5B9A", 36695, "\uC57D\uC3D9"],
  ["\uC6D0", "\u97E9\u5143", 27771, "\uC6D0", "\u4F9D\u5B58\u540D\u8BCD"],
  ["\uCF54\uB07C\uB9AC", "\u5927\u8C61", 28148, "\uCF54\uB07C\uB9AC"],
  ["\uC0B0\uD1A0\uB07C", "\u91CE\u5154", 61827, "\uC0B0\uD1A0\uB07C"],
  ["\uC138\uC218\uD558\uB2E4", "\u6D17\u8138", 63549, "\uC138\u02D0\uC218\uD558\uB2E4", "\u52A8\u8BCD"],
  ["\uCDCC\uC7A5", "\u80F0\u817A", 78877, "\uCDCC\u02D0\uC7A5"],
  ["\uC788\uB2E4", "\u6709\u3001\u5B58\u5728", 68797, "\uC77B\uB530", "\u52A8\u8BCD"]
];
var words2 = entries.map(([text, glossZh, sourceId, pronunciation, pos = "\u540D\u8BCD"]) => ({
  id: text,
  text,
  glossZh,
  pos,
  form: "\u8BCD\u5178\u8BCD\u5F62",
  romanization: wordRomanization[text],
  source: "\u97E9\u56FD\u56FD\u7ACB\u56FD\u8BED\u9662\u300A\u97E9\u56FD\u8BED\u57FA\u7840\u8BCD\u5178\u300B",
  sourceUrl: sourceId ? `https://krdict.korean.go.kr/kor/dicSearch/SearchView?ParaWordNo=${sourceId}` : `https://krdict.korean.go.kr/eng/dicMarinerSearch/search?mainSearchWord=${encodeURIComponent(text)}&nation=eng`,
  license: "\u4E2D\u6587\u7B80\u91CA\u4E3A\u9879\u76EE\u81EA\u7F16\u3002\u8BCD\u5178\u6807\u97F3\u5F15\u7528\u91C7\u7528 CC BY-SA 2.0 KR\u3002",
  pronunciation,
  pronunciationStatus: pronunciation ? "\u5DF2\u6838\u5BF9\u8BCD\u5178\u6761\u76EE" : "\u5F85\u6838\u5BF9",
  ruleStatus: "\u672A\u63D0\u4F9B\u901A\u7528\u97F3\u53D8\u63A8\u5BFC"
}));

// ../../../../../../private/tmp/hangul-pages-release-tools/src/data/noun-art.js
var sheets = [
  "\uAC00\uBC29 \uAC00\uC871 \uADC0\uAC00 \uC0AC\uACFC \uD559\uAD50 \uD559\uC0DD \uD55C\uAE00 \uCE5C\uAD6C \uC0AC\uB78C \uC0AC\uB791 \uC774\uB984 \uB9C8\uC74C \uBC14\uB2E4 \uB098\uBB34 \uC6B0\uC720 \uC544\uC774",
  "\uC624\uC774 \uBB3C \uBC25 \uC9D1 \uCC45 \uBE75 \uAF43 \uC637 \uB0AE \uB208 \uB2EC \uBCC4 \uAE30\uCC28 \uB178\uB798 \uC601\uD654 \uC804\uD654",
  "\uCC45\uC0C1 \uC5F0\uD544 \uC758\uC790 \uD68C\uC0AC \uB3FC\uC9C0 \uACFC\uC790 \uC2DC\uACC4 \uADC0 \uB4A4 \uBFCC\uB9AC \uC598\uAE30 \uAC12 \uAECC \uC694\uB9AC \uC57D\uC18D \uC6D0",
  "\uCF54\uB07C\uB9AC \uC0B0\uD1A0\uB07C \uCDCC\uC7A5"
];
var mnemonicAlt = {
  \uAC00\uBC29: "\u4E00\u4E2A\u80CC\u5305",
  \uADC0\uAC00: "\u62FF\u7740\u94A5\u5319\u56DE\u5230\u5BB6\u95E8\u53E3\u7684\u4EBA",
  \uC0AC\uB791: "\u4E24\u53EA\u624B\u6BD4\u51FA\u4E00\u4E2A\u5FC3\u5F62",
  \uC774\uB984: "\u886C\u886B\u4E0A\u7684\u59D3\u540D\u724C",
  \uB9C8\uC74C: "\u4E00\u53CC\u624B\u6367\u7740\u4E00\u9897\u5FC3",
  \uB178\uB798: "\u8033\u673A\u548C\u97F3\u7B26",
  \uC601\uD654: "\u7535\u5F71\u573A\u8BB0\u677F\u548C\u80F6\u7247\u5377",
  \uB4A4: "\u540E\u65B9\u7684\u65B9\u5757\u88AB\u524D\u9762\u7684\u65B9\u5757\u906E\u4F4F\u4E00\u90E8\u5206",
  \uC598\uAE30: "\u7FFB\u5F00\u7684\u6545\u4E8B\u4E66\u548C\u4E24\u4E2A\u5BF9\u8BDD\u6C14\u6CE1",
  \uAC12: "\u4E00\u4E2A\u540A\u724C\u548C\u4E00\u679A\u786C\u5E01",
  \uC57D\uC18D: "\u4E24\u4E2A\u4EBA\u62C9\u94A9\u4F5C\u7EA6\u5B9A",
  \uC6D0: "\u8868\u793A\u97E9\u5143\u7684\u786C\u5E01"
};
var byId = new Map(sheets.flatMap((sheet, sheetIndex) => sheet.split(" ").map((id, index) => [id, {
  file: `noun-sheet-${sheetIndex + 1}.jpg`,
  row: Math.floor(index / 4),
  column: index % 4
}])));
function nounArtFor(word) {
  if (word.pos !== "\u540D\u8BCD" && word.pos !== "\u4F9D\u5B58\u540D\u8BCD") return null;
  const cell = byId.get(word.id);
  return cell ? { ...cell, alt: mnemonicAlt[word.id] ?? word.glossZh } : null;
}

// ../../../../../../private/tmp/hangul-pages-release-tools/src/progress.js
var key = "hangul-decode.v1";
function loadProgress() {
  const empty = { statuses: {}, lyricTexts: {}, favorites: [], reviewWords: [], lyricReview: [], attempts: 0, correct: 0, hints: true };
  try {
    const saved2 = JSON.parse(localStorage.getItem(key));
    return saved2 ? { ...empty, ...saved2 } : empty;
  } catch {
    return empty;
  }
}
function storeProgress(progress2) {
  try {
    localStorage.setItem(key, JSON.stringify(progress2));
    return true;
  } catch {
    return false;
  }
}

// ../../../../../../private/tmp/hangul-pages-release-tools/src/speech.js
var engine = globalThis.speechSynthesis;
var active;
var voice = () => engine?.getVoices().find((item) => item.localService === true && /^ko(?:[-_]|$)/i.test(item.lang));
function watchVoices(callback) {
  engine?.addEventListener("voiceschanged", callback);
  globalThis.addEventListener("focus", callback);
}
function speak(text, announce) {
  const korean = voice();
  if (!korean) {
    announce("\u672C\u8BBE\u5907\u6682\u65E0\u53EF\u7528\u7684\u672C\u5730\u97E9\u8BED\u8BED\u97F3\u3002");
    return;
  }
  engine.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  active = utterance;
  utterance.voice = korean;
  utterance.lang = korean.lang;
  utterance.rate = 0.84;
  utterance.onstart = () => announce(`\u6B63\u5728\u6717\u8BFB ${text}`);
  utterance.onend = () => {
    if (active === utterance) active = void 0;
  };
  utterance.onerror = (event) => {
    if (active !== utterance) return;
    active = void 0;
    if (!["interrupted", "canceled"].includes(event.error)) announce("\u6717\u8BFB\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\u7CFB\u7EDF\u97E9\u8BED\u8BED\u97F3\u3002", true);
  };
  engine.speak(utterance);
}

// ../../../../../../private/tmp/hangul-pages-release-tools/src/app.js
var lexicon = createLexicon(words2);
var reviewPairs = (entries2, field) => entries2.filter((entry) => entry[field]).map((entry) => ({
  id: entry.id,
  korean: entry.text,
  match: entry[field]
}));
var vocabularyPairs = reviewPairs(words2, "glossZh");
var wordReadingPairs = reviewPairs(words2, "romanization");
var app = document.querySelector("#app");
var progress = loadProgress();
var state = {
  soundRule: soundRules[0].id,
  soundExample: soundRules[0].examples[0],
  lyricLine: 0,
  lyricToken: -1,
  lyricPart: 0,
  lyricDraft: void 0,
  glossDraft: void 0,
  importMessage: "",
  page: "letters",
  letterOpen: false,
  role: "onset",
  letter: "\u3131",
  syllable: "\uAC00",
  letterOnly: false,
  position: "any",
  batch: "",
  tailOnset: "\u3131",
  allCombinations: false,
  wordId: "\uAC00\uBC29",
  wordPart: 0,
  vocabularyQuery: "",
  listOnly: false,
  fromCombination: false,
  board: { onset: "\u3131", vowel: "\u314F", coda: "" },
  input: "\uD55C\uAE00",
  inputPart: 0,
  question: null,
  picked: -1,
  practiceType: "mixed",
  practiceScope: "all",
  lastPrompt: ""
};
var romanizationSource = "https://www.korean.go.kr/front_eng/roman/roman_01.do";
var pages = { letters: "\u5B57\u6BCD", build: "\u62FC\u5B57", words: "\u8BCD\u6C47", sounds: "\u97F3\u53D8", review: "\u590D\u4E60", lyrics: "\u6B4C\u8BCD" };
var statuses = ["\u672A\u5B66", "\u5B66\u4E60\u4E2D", "\u5DF2\u638C\u63E1", "\u5F85\u590D\u4E60"];
var statusMarks = ["\u25CB", "\u25D1", "\u2713", "\u21BA"];
var esc = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
})[char]);
var ko = (text, cls = "") => `<span lang="ko" class="${cls}">${esc(text)}</span>`;
var active2 = (value) => `aria-pressed="${Boolean(value)}"`;
var saved = (id) => progress.favorites.includes(id);
var statusFor = (glyph) => progress.statuses[glyph] ?? 0;
var seen = () => [...letters.onset, ...letters.vowel].filter((glyph) => statusFor(glyph) > 0).length;
var say = (message, visible = false) => {
  const node = document.querySelector("#announcement");
  node.textContent = message;
  node.classList.toggle("sr-only", !visible);
  if (visible) setTimeout(() => node.classList.add("sr-only"), 4800);
};
function button(action, value, content, attributes = "") {
  return `<button type="button" data-action="${action}" data-value="${esc(value)}" ${attributes}>${content}</button>`;
}
function audio(text, label = "\u542C\u53D1\u97F3") {
  return button(
    "speak",
    text,
    `<span aria-hidden="true">\u25D6))</span> ${label}`,
    `class="audio" aria-label="${label} ${esc(text)}" ${voice() ? "" : "disabled"}`
  );
}
function speechStatus() {
  return voice() ? "\u8BBE\u5907\u97E9\u8BED\u8BED\u97F3 \xB7 \u5408\u6210\u6717\u8BFB" : "\u5F53\u524D\u8BBE\u5907\u672A\u63D0\u4F9B\u672C\u5730\u97E9\u8BED\u8BED\u97F3";
}
function shell(content) {
  return `<header class="site-header"><div class="header-inner">
    ${button("page", "letters", '<span class="brand-icon" lang="ko">\uD55C</span><span>Hangul<span class="brand-accent">Decode</span><small>\u97E9\u97F3\u62C6\u89E3</small></span>', 'class="brand" aria-label="Hangul Decode \u5B57\u6BCD\u9996\u9875"')}
    <nav aria-label="\u4E3B\u5BFC\u822A">${Object.entries(pages).map(([page, label], i) => button(
    "page",
    page,
    `<span class="nav-icon" aria-hidden="true">${["\u25A6", "\u229E", "\u25A4", "\u21C4", "\u21BB", "\u266A"][i]}</span>${label}`,
    `class="nav-tab" ${state.page === page ? 'aria-current="page"' : ""}`
  )).join("")}</nav>
    ${button("hints", "", `<span class="switch-track" aria-hidden="true"></span><span>\u5B66\u4E60\u63D0\u793A</span>`, `class="hint-toggle" ${active2(progress.hints)}`)}
    </div></header>
    <main id="main" tabindex="-1">${content}</main>
    <footer class="site-footer"><div><strong>Hangul Decode</strong><span>\u97E9\u97F3\u62C6\u89E3 \xB7 \u5B66\u4E60\u8BB0\u5F55\u4FDD\u5B58\u5728\u6B64\u6D4F\u89C8\u5668</span></div>
      <div class="footer-sources"><a href="https://www.korean.go.kr/kornorms/m/m_regltn.do?regltn_code=0002" target="_blank" rel="noopener noreferrer">\u6807\u51C6\u53D1\u97F3\u4F9D\u636E \u2197</a>
    <a href="${romanizationSource}" target="_blank" rel="noopener noreferrer">\u7F57\u9A6C\u5B57\u89C4\u8303 \u2197</a></div></footer>`;
}
function heading(label, title, description, extra = "") {
  return `<section class="page-intro"><div><div class="eyebrow"><span></span>${label}</div>
    <h1>${title}</h1><p>${description}</p></div>${extra}</section>`;
}
function atlas() {
  if (state.letterOpen) return `<div class="letter-study">
    ${button("atlas-back", "", "\u2190 \u8FD4\u56DE\u5B57\u6BCD\u56FE\u8C31", 'class="text-btn"')}
    ${inspector()}</div>`;
  const groupGrid = (role, group) => `<section class="letter-group ${role}">
      <div class="group-heading"><h3>${group.name}</h3><span>${group.glyphs.length} \u4E2A</span></div>
      <div class="letter-grid">${group.glyphs.map((glyph) => {
    const selected = state.role === role && state.letter === glyph;
    const rr = romanizeJamo(role, glyph) || "\u7701\u7565";
    return button(
      "letter",
      `${role}:${glyph}`,
      `${ko(glyph, "tile-glyph")}
          <span class="tile-romanization">${rr}</span>`,
      `class="letter-tile" ${active2(selected)} aria-label="${labels[role]} ${glyph}\uFF0C\u7F57\u9A6C\u5B57 ${rr}"`
    );
  }).join("")}</div></section>`;
  const roles = state.role === "coda" ? ["coda"] : ["onset", "vowel"];
  const library = roles.map((role) => `
    <div class="atlas-section">
      <div class="atlas-label ${role}"><span aria-hidden="true" lang="ko">${{ onset: "\u3131", vowel: "\u314F", coda: "\u3134" }[role]}</span>
        <div><h2>${{ onset: "\u8F85\u97F3", vowel: "\u5143\u97F3", coda: "\u6536\u97F3" }[role]}</h2>
        <p>${{ onset: "19 \u4E2A\u521D\u58F0\u5F62\u5F0F", vowel: "21 \u4E2A\u4E2D\u58F0\u5F62\u5F0F", coda: "27 \u79CD\u975E\u7A7A\u7EC8\u58F0\u5F62\u5F0F" }[role]}</p></div>
        ${role === "onset" ? button("role", "coda", "\u67E5\u770B\u6536\u97F3 \u2197", 'class="text-btn"') : ""}
        ${role === "coda" ? button("role", "onset", "\u2190 \u8FD4\u56DE\u5B57\u6BCD", 'class="text-btn"') : ""}
      </div>${groups[role].map((group) => groupGrid(role, group)).join("")}</div>`).join("");
  return heading(
    "\u97E9\u6587\u8BC6\u5B57\u5DE5\u4F5C\u53F0",
    '\u5B57\u6BCD\u56FE\u8C31<span class="title-dot">\u3002</span>',
    "\u70B9\u9009\u5B57\u6BCD\u5361\u67E5\u770B\u8BE6\u60C5\u3002"
  ) + `<section class="panel atlas atlas-overview" aria-label="\u5B57\u6BCD\u56FE\u8C31">
      <div class="atlas-library ${state.role === "coda" ? "is-coda" : ""}">${library}</div></section>`;
}
function romanizationHint(value, label) {
  if (!progress.hints || !value) return "";
  return `<p class="romanization-hint"><span>${label}</span> <strong>${esc(value)}</strong></p>`;
}
function syllableButton(glyph, selected = false, hasWords = false) {
  const rr = progress.hints ? romanizeSyllable(glyph) : null;
  return button(
    "syllable",
    glyph,
    `${ko(glyph)}${rr ? `<small class="romanization-caption">${rr}</small>` : ""}
    ${hasWords ? '<i class="word-dot" aria-hidden="true"></i>' : ""}`,
    `class="syllable" ${active2(selected)} aria-label="\u97F3\u8282 ${glyph}${rr ? `\uFF0C\u7F57\u9A6C\u5B57 ${rr}` : ""}${hasWords ? "\uFF0C\u6709\u8BCD\u4F8B" : ""}"`
  );
}
function wordRowPronunciation(word) {
  const [reading, , type] = lyricReadings[word.text] ?? [];
  if (type && reading !== word.text) {
    return `<small class="word-sound-hint">${esc(type)} \xB7 ${ko(reading)}</small>`;
  }
  const onset = word.parts[0]?.syllable?.onset;
  return initialSound[onset] ? `<small class="word-sound-hint">\u8BCD\u9996 ${ko(onset)} \u542C\u611F\u8FD1 ${initialSound[onset]}</small>` : "";
}
function resultRows(results, { limit: limit2 = Infinity, showPronunciation = false } = {}) {
  if (!results.length) return '<p class="empty">\u672C\u5730\u8BCD\u8868\u6682\u672A\u6536\u5F55\u7B26\u5408\u6761\u4EF6\u7684\u8BCD\u6C47\u3002\u4F60\u4ECD\u7136\u53EF\u4EE5\u67E5\u770B\u8FD9\u4E2A\u97F3\u8282\u7684\u7EC4\u6210\u3002</p>';
  return `<div class="word-list">${results.slice(0, limit2).map(({ word, positions }) => button(
    "word",
    `${word.id}:${positions.join(",")}`,
    `<span class="word-shape" lang="ko">${word.parts.map(({ raw }, index) => positions.includes(index) ? `<mark>${esc(raw)}</mark>` : esc(raw)).join("")}
        ${progress.hints && word.romanization ? `<small class="romanization-caption">${word.romanization}</small>` : ""}</span>
      <span class="gloss">${esc(word.glossZh)}
        ${showPronunciation && progress.hints ? wordRowPronunciation(word) : ""}</span><span class="row-arrow" aria-hidden="true">\u203A</span>`,
    'class="word-row"'
  )).join("")}</div>`;
}
function positionSelect() {
  return `<select id="position" aria-label="\u8BCD\u4E2D\u5339\u914D\u4F4D\u7F6E">
    ${Object.entries({ any: "\u4EFB\u610F\u4F4D\u7F6E", first: "\u8BCD\u9996", later: "\u8BCD\u4E2D\u6216\u8BCD\u5C3E" }).map(([value, label]) => `<option value="${value}" ${state.position === value ? "selected" : ""}>${label}</option>`).join("")}</select>`;
}
function partsRow(syllable, links = true) {
  return `<div class="parts-row">${Object.keys(labels).map((role) => {
    const glyph = syllable[role];
    const content = `${ko(glyph || "\u2014")}<small>${role === "coda" && !glyph ? "\u65E0\u6536\u97F3" : labels[role]}</small>`;
    return links && glyph ? button("jump-letter", `${role}:${glyph}`, content, 'class="part"') : `<span class="part">${content}</span>`;
  }).join("")}</div>`;
}
function inspector() {
  const { role, letter, syllable, letterOnly, batch, tailOnset, allCombinations, position } = state;
  const info = jamoInfo(role, letter);
  const rr = romanizeJamo(role, letter);
  const combo = combinations(role, letter, { onset: tailOnset, coda: batch });
  const query = letterOnly ? { role, glyph: letter } : { glyph: syllable };
  const results = lexicon.find({ ...query, position });
  const visible = allCombinations ? combo : combo.slice(0, 10);
  const showSelected = combo.includes(syllable) && !visible.includes(syllable) ? [...visible, syllable] : visible;
  const filter = role === "coda" ? selectLetters("tail-onset", "\u7EC4\u5408\u521D\u58F0", "onset", tailOnset) : selectLetters("batch", "\u7EC4\u5408\u7EC8\u58F0", "coda", batch);
  return `<aside class="inspector" id="letter-detail" aria-label="\u5B57\u6BCD\u5B66\u4E60\u8BE6\u60C5" tabindex="-1">
    <section class="letter-hero">
      <div class="hero-art" aria-hidden="true" lang="ko">${letter}</div>
      <div class="hero-top"><span><i></i> \u5F53\u524D\u5B57\u6BCD</span>${info.name ? audio(info.name, "\u542C\u540D\u79F0") : ""}</div>
      <div class="hero-main">${ko(letter, "hero-glyph")}<div>
        <h2>${progress.hints && info.name ? ko(info.name) : labels[role]}</h2>
        <span>${labels[role]} \xB7 ${info.group}${info.kind ? ` \xB7 ${info.kind}` : ""}</span>
      </div></div>
      ${romanizationHint(rr || "\u7701\u7565", role === "coda" ? "\u7F57\u9A6C\u5B57 \xB7 \u97F3\u8282\u672B" : "\u7F57\u9A6C\u5B57")}
      ${progress.hints ? `<p>${info.note}</p>${info.parts.length ? `<div class="hero-components">\u5B57\u5F62\u7EC4\u6210 ${info.parts.map((part) => button("jump-letter", `${role}:${part}`, ko(part), 'class="hero-part"')).join('<span aria-hidden="true"> + </span>')}</div>` : ""}` : ""}
      <div class="hero-bottom"><span>${speechStatus()}</span>${role !== "coda" ? button(
    "status",
    letter,
    `${statusMarks[statusFor(letter)]} ${statuses[statusFor(letter)]}`,
    'class="status-btn" aria-label="\u5207\u6362\u5F53\u524D\u5B57\u6BCD\u5B66\u4E60\u72B6\u6001"'
  ) : ""}</div>
    </section>
    <section class="panel explorer"><div class="section-head"><div><h2>\u7EC4\u5408\u97F3\u8282 <small>${combo.length}</small></h2>
      <p>\u70B9\u51FB\u97F3\u8282\u67E5\u770B\u7EC4\u6210\u548C\u8BCD\u6C47\u3002<span class="legend-dot"></span> \u6709\u8BCD\u4F8B</p></div>${filter}</div>
      <div class="syllable-grid">${showSelected.map((glyph) => syllableButton(glyph, !letterOnly && syllable === glyph, lexicon.find({ glyph }).length)).join("")}</div>
      ${button("toggle-combos", "", allCombinations ? "\u6536\u8D77\u7EC4\u5408 \u2191" : `\u67E5\u770B\u5168\u90E8 ${combo.length} \u4E2A\u7EC4\u5408 \u2193`, 'class="text-btn expand-btn"')}
      ${!letterOnly ? `<div class="mini-composition"><div><h3>${ko(syllable)} \u7684\u7EC4\u6210</h3>${romanizationHint(romanizeSyllable(syllable), "\u5355\u97F3\u8282\u7F57\u9A6C\u5B57")}</div>${audio(syllable)}${partsRow(decompose(syllable))}</div>` : ""}
    </section>
    <section class="panel words-panel" id="combination-words" tabindex="-1" aria-label="\u7EC4\u5408\u8BCD\u6C47"><div class="section-head"><div><h2>\u771F\u5B9E\u8BCD\u6C47 <small>${results.length}</small></h2>
      <p>\u5339\u914D ${ko(query.glyph)} \xB7 ${letterOnly ? labels[role] : "\u5B8C\u6574\u97F3\u8282"}</p></div>${positionSelect()}</div>
      <div class="scope-buttons">${button("scope", "syllable", "\u6309\u97F3\u8282", active2(!letterOnly))}
        ${button("scope", "letter", "\u6309\u5B57\u6BCD", active2(letterOnly))}</div>
      ${resultRows(results, { limit: 5, showPronunciation: true })}
      ${results.length > 5 ? button("more-words", "", `\u67E5\u770B\u5168\u90E8 ${results.length} \u4E2A\u8BCD \u2192`, 'class="text-btn expand-btn"') : ""}
    </section>
    </aside>`;
}
function selectLetters(id, label, role, current) {
  return `<select id="${id}" aria-label="${label}">${letters[role].map((glyph) => `<option value="${glyph}" ${glyph === current ? "selected" : ""}>${glyph ? `${id === "batch" ? "\u6536\u97F3 " : ""}${glyph}` : "\u65E0\u6536\u97F3"}</option>`).join("")}</select>`;
}
function inputParts(parts, selected, action) {
  return parts.map(({ raw, syllable }, index) => syllable ? button(action, index, ko(syllable.glyph), `class="syllable" ${active2(index === selected)} aria-label="\u7B2C ${index + 1} \u9879 ${syllable.glyph}"`) : `<span class="raw-char">${esc(raw)}</span>`).join("");
}
function builder() {
  const { onset, vowel, coda } = state.board;
  const glyph = compose(onset, vowel, coda);
  const parts = tokenize(state.input);
  const inputSyllable = parts[state.inputPart]?.syllable;
  return heading(
    "\u7EC4\u5408\u4E0E\u62C6\u89E3",
    '\u62FC\u5B57\u5DE5\u4F5C\u53F0<span class="title-dot">\u3002</span>',
    "\u81EA\u7531\u7EC4\u5408\u521D\u58F0\u3001\u4E2D\u58F0\u548C\u7EC8\u58F0\uFF0C\u6216\u8005\u8F93\u5165\u97E9\u6587\u770B\u770B\u5B83\u7684\u7ED3\u6784\u3002"
  ) + `<div class="workspace tool-workspace"><div class="panel tool-panel"><h2>\u81EA\u7531\u7EC4\u5408</h2>
      ${Object.keys(labels).map((role) => `<section class="board-group"><div class="group-heading"><h3>${labels[role]}</h3><span>${role === "coda" ? "\u53EF\u9009" : "\u5FC5\u9009"}</span></div>
        <div class="syllable-grid board-grid">${letters[role].map((part) => button(
    "board",
    `${role}:${part}`,
    part ? ko(part) : "\u65E0\u6536\u97F3",
    `class="syllable ${part ? "" : "wide"}" ${active2(state.board[role] === part)} aria-label="${labels[role]} ${part || "\u65E0"}"`
  )).join("")}</div></section>`).join("")}
    </div>
    <div class="inspector">
      <section class="panel tool-panel board-output"><h2>\u7EC4\u5408\u7ED3\u679C</h2><div class="result-glyph">${ko(glyph)}${romanizationHint(romanizeSyllable(glyph), "\u5355\u97F3\u8282\u7F57\u9A6C\u5B57")}</div>
        ${partsRow(decompose(glyph))}<div class="action-line">${audio(glyph)}
        ${button("lookup-syllable", glyph, "\u67E5\u770B\u5339\u914D\u8BCD\u6C47 \u2192", 'class="primary"')}</div><p class="media-state">${speechStatus()}</p></section>
      <section class="panel tool-panel"><h2>\u8F93\u5165\u5E76\u62C6\u5B57</h2>
        <form id="decode-form"><label for="decode">\u97E9\u6587\u5355\u5B57\u6216\u77ED\u8BCD</label><div class="form-row">
          <input id="decode" name="decode" maxlength="80" value="${esc(state.input)}" autocomplete="off" spellcheck="false" placeholder="\u4F8B\u5982 \uD55C\uAE00">
          <button type="submit" class="primary">\u62C6\u89E3</button></div></form>
        <div class="input-parts" aria-label="\u8F93\u5165\u5185\u5BB9">${inputParts(parts, state.inputPart, "input-part")}</div>
        ${inputSyllable ? `${romanizationHint(romanizeSyllable(inputSyllable.glyph), "\u5355\u97F3\u8282\u7F57\u9A6C\u5B57")}${partsRow(inputSyllable)}${button("lookup-syllable", inputSyllable.glyph, "\u67E5\u770B\u5339\u914D\u8BCD\u6C47 \u2192", 'class="text-btn expand-btn"')}` : '<p class="empty">\u8BF7\u8F93\u5165\u73B0\u4EE3\u97E9\u6587\u97F3\u8282\u3002\u72EC\u7ACB\u5B57\u6BCD\u3001\u6807\u70B9\u548C\u5176\u4ED6\u5B57\u7B26\u4F1A\u4FDD\u7559\u539F\u6837\u3002</p>'}</section>
    </div></div>`;
}
function nounIllustration(word) {
  const illustration = nounArtFor(word);
  if (!illustration) return "";
  const { file, row, column, alt } = illustration;
  return `<div class="noun-art noun-art-row-${row} noun-art-column-${column}">
    <img src="./${file}" alt="${esc(alt)}" width="1024" height="1024" decoding="async">
    </div>`;
}
var initialSound = { \u3131: "[k]", \u3137: "[t]", \u3142: "[p]", \u3148: "[t\u0255]" };
function initialSoundNote(syllable) {
  const onset = syllable?.onset;
  const sound = initialSound[onset];
  if (!progress.hints || !sound) return "";
  return `<aside class="lyric-change"><h3>\u8BCD\u9996 ${onset} \u7684\u542C\u611F</h3>
    <div class="sound-comparison">
      <div class="sound-before"><small>\u539F\u5199\u6CD5</small><p><mark>${ko(onset)}</mark></p></div>
      <div class="sound-after"><small>\u8BCD\u9996\u542C\u611F</small><p><mark>${sound}</mark></p></div>
    </div>
    <p>\u5355\u72EC\u5FF5\u8BCD\u65F6\uFF0C\u5F00\u5934\u7684 ${onset} \u901A\u5E38\u662F\u6E05\u97F3\u3002\u6807\u51C6\u7F57\u9A6C\u5B57\u4ECD\u5199 <strong>${romanizeJamo("onset", onset)}</strong>\u3002</p>
    <a href="https://www.asha.org/siteassets/uploadedfiles/koreanphonemicinventory.pdf" target="_blank" rel="noopener noreferrer">\u97E9\u8BED\u53D1\u97F3\u53C2\u8003 \u2197</a></aside>`;
}
function vocabulary() {
  const current = lexicon.get(state.wordId);
  const text = state.vocabularyQuery.trim().normalize("NFC").toLowerCase();
  const query = state.lookup;
  const results = query ? lexicon.find(query) : lexicon.words.filter((entry) => !text || entry.text.includes(text) || entry.glossZh.includes(text)).map((word) => ({ word, positions: [] }));
  const syllable = current?.parts[state.wordPart]?.syllable;
  const isSelected = current && !state.listOnly;
  const [reading, , type, note, article, source] = lyricReadings[current?.text] ?? [];
  const change = article ? { reading, type, note, article, source } : null;
  return heading("\u4ECE\u97F3\u8282\u5230\u8BCD\u4E49", '\u8BCD\u6C47\u7D22\u5F15<span class="title-dot">\u3002</span>', "\u4ECE\u771F\u5B9E\u8BCD\u6C47\u56DE\u770B\u6BCF\u4E2A\u97F3\u8282\uFF0C\u9010\u5B57\u8FA8\u8BA4\u521D\u58F0\u3001\u4E2D\u58F0\u548C\u7EC8\u58F0\u3002") + `<div class="workspace tool-workspace vocabulary"><section class="panel tool-panel"><div class="section-head">
    <div><h2>${query ? `\u5339\u914D ${ko(query.glyph)}` : "\u5165\u95E8\u8BCD\u8868"} <small>${results.length}</small></h2>
    <p>\u6309\u6559\u5B66\u7F16\u6392\u987A\u5E8F\u6392\u5217</p></div>${query ? button("clear-lookup", "", "\u67E5\u770B\u5168\u90E8\u8BCD\u6C47", 'class="text-btn"') : ""}</div>
    <form id="word-search"><label for="word-query">\u67E5\u627E\u97E9\u6587\u6216\u4E2D\u6587\u91CA\u4E49</label><div class="form-row">
      <input id="word-query" name="query" value="${esc(state.vocabularyQuery)}" maxlength="80" placeholder="\u4F8B\u5982 \u4E66 \u6216 \uCC45">
      <button type="submit" class="primary">\u67E5\u627E</button></div></form>
    ${resultRows(results, { showPronunciation: state.fromCombination })}</section>
    <section class="panel tool-panel word-detail" id="word-detail" tabindex="-1" aria-label="\u8BCD\u6761\u8BE6\u60C5">
      ${state.fromCombination ? button(
    "return-combinations",
    "",
    '<span aria-hidden="true">\u2190</span> \u8FD4\u56DE\u7EC4\u5408',
    'class="text-btn return-combinations"'
  ) : ""}
      <div class="section-head"><h2>\u8BCD\u6761\u8BE6\u60C5</h2>${isSelected ? button(
    "favorite",
    current.id,
    saved(current.id) ? "\u2605 \u5DF2\u6536\u85CF" : "\u2606 \u6536\u85CF",
    `class="text-btn" ${active2(saved(current.id))}`
  ) : ""}</div>
    ${isSelected ? `<div class="word-identity"><div>
        <div class="input-parts word-parts" aria-label="\u70B9\u51FB\u5355\u5B57\u62C6\u89E3">${inputParts(current.parts, state.wordPart, "word-part")}</div>
        ${romanizationHint(current.romanization, "\u8BCD\u6761\u7F57\u9A6C\u5B57")}
        <div class="definition">${esc(current.glossZh)} <span>${current.pos} \xB7 ${current.form}</span></div>
      </div>${nounIllustration(current)}</div>
      ${progress.hints && change ? soundChange(change, current.text) : ""}
      ${initialSoundNote(current.parts[0]?.syllable)}
      ${progress.hints ? `<div class="pronunciation"><h3>\u8BCD\u5178\u6807\u97F3 ${current.pronunciation ? ko(current.pronunciation) : "\u5F85\u6838\u5BF9"}</h3>
        <p>${current.pronunciationStatus}${current.pronunciation?.includes("\u02D0") ? " \xB7 \u02D0 \u8868\u793A\u957F\u97F3" : ""}</p></div>` : ""}
      ${syllable ? romanizationHint(romanizeSyllable(syllable.glyph), `${syllable.glyph} \xB7 \u5355\u97F3\u8282\u7F57\u9A6C\u5B57`) + partsRow(syllable) + button("lookup-syllable", syllable.glyph, "\u627E\u542B\u6B64\u97F3\u8282\u7684\u8BCD \u2192", 'class="text-btn expand-btn"') : ""}
      <div class="action-line">${audio(current.text)}<span class="media-state">${speechStatus()}</span></div>
      <p class="source"><a href="${current.sourceUrl}" target="_blank" rel="noopener noreferrer">${current.source} \u2197</a>
      <br>\u4E2D\u6587\u7B80\u91CA\u4E3A\u81EA\u7F16${current.pronunciation ? ' \xB7 \u8BCD\u5178\u6807\u97F3 <a href="https://creativecommons.org/licenses/by-sa/2.0/kr/" target="_blank" rel="noopener noreferrer">CC BY-SA 2.0 KR</a>' : ""}</p>` : '<p class="empty">\u9009\u62E9\u4E00\u4E2A\u8BCD\u67E5\u770B\u4E2D\u6587\u91CA\u4E49\u3001\u8BCD\u5178\u6807\u97F3\u548C\u9010\u5B57\u7ED3\u6784\u3002</p>'}</section></div>`;
}
function makeQuestion() {
  state.picked = -1;
  const lyricGroups = [
    { type: "reading", pairs: reviewPairs(progress.lyricReview, "romanization"), distractors: wordReadingPairs },
    { type: "meaning", pairs: reviewPairs(progress.lyricReview, "glossZh"), distractors: vocabularyPairs }
  ].map((group) => ({ ...group, source: "lyrics" }));
  const groups2 = state.practiceScope === "lyrics" ? lyricGroups : [...letterMatching, { type: "meaning", pairs: vocabularyPairs }, ...lyricGroups];
  const selected = groups2.filter((group) => state.practiceType === "mixed" || state.practiceType === group.type);
  const eligible = (type, id, source) => state.practiceScope !== "review" || (source === "lyrics" ? progress.lyricReview.find((card) => card.id === id)?.missed?.includes(type) : type === "romanization" ? [1, 3].includes(statusFor(id)) : saved(id) || progress.reviewWords.includes(id));
  state.question = makeMatchingQuestion(selected, eligible, state.lastPrompt);
  state.lastPrompt = state.question?.id ?? "";
}
function review() {
  const q = state.question;
  const favorites = progress.favorites.map((id) => lexicon.get(id)).filter(Boolean);
  const needsReview = [...letters.onset, ...letters.vowel].filter((glyph) => statusFor(glyph) === 3);
  const reviewWords = progress.reviewWords.map((id) => lexicon.get(id)).filter(Boolean);
  const lyricCard = q?.source === "lyrics" && progress.lyricReview.find((card) => card.id === q.id);
  const choiceText = (value) => q.koreanPrompt ? esc(value) : ko(value);
  const progressCard = `<div class="progress-card"><div><span class="progress-icon" aria-hidden="true">\u2197</span>
    <span><small>\u5B57\u6BCD\u5B66\u4E60\u8FDB\u5EA6</small><strong>${seen()} <span>/ 40</span></strong></span></div>
    <progress aria-label="\u5DF2\u5F00\u59CB\u5B66\u4E60\u7684\u5B57\u6BCD" value="${seen()}" max="40"></progress></div>`;
  return heading("\u8BC6\u522B\u4E0E\u5DE9\u56FA", '\u590D\u4E60\u7EC3\u4E60<span class="title-dot">\u3002</span>', "\u7EC3\u4E60\u7F57\u9A6C\u97F3\u4E0E\u97E9\u5B57\u3001\u97E9\u8BED\u5355\u8BCD\u4E0E\u4E2D\u6587\u91CA\u4E49\u7684\u53CC\u5411\u5339\u914D\u3002", progressCard) + `<div class="workspace tool-workspace"><section class="panel tool-panel practice">
      <div class="section-head"><div><h2>\u5339\u914D\u6D4B\u8BD5</h2><p>\u7D2F\u8BA1\u7B54\u5BF9 ${progress.correct} / ${progress.attempts} \u9898</p></div>
        <select id="practice-scope" aria-label="\u7EC3\u4E60\u8303\u56F4"><option value="all">\u5168\u90E8\u9898\u76EE</option>
        <option value="review" ${state.practiceScope === "review" ? "selected" : ""}>\u5B66\u4E60\u4E2D\u3001\u9519\u9898\u53CA\u6536\u85CF</option>
        <option value="lyrics" ${state.practiceScope === "lyrics" ? "selected" : ""}>\u6B4C\u8BCD\u8BCD\u7EC4</option></select></div>
      <div class="scope-buttons">${Object.entries({ mixed: "\u6DF7\u5408", ...state.practiceScope !== "lyrics" ? { romanization: "\u7F57\u9A6C\u97F3 \u2194 \u97E9\u5B57" } : {}, reading: "\u8BCD\u8BED\u8BFB\u97F3", meaning: "\u97E9\u8BED\u8BCD \u2194 \u4E2D\u6587\u91CA\u4E49" }).map(([type, label]) => button("practice-type", type, label, active2(type === state.practiceType))).join("")}</div>
      ${q ? `<p class="practice-instruction">${q.instruction}</p><div class="practice-prompt">${q.koreanPrompt ? ko(q.prompt) : esc(q.prompt)}</div>
        <div class="answer-grid">${q.choices.map((choice, i) => button("answer", i, choiceText(choice), `class="answer
           ${state.picked >= 0 && choice === q.answer ? "correct" : ""}
           ${state.picked === i && choice !== q.answer ? "incorrect" : ""}" ${state.picked >= 0 ? 'aria-disabled="true"' : ""}`)).join("")}</div>
        ${state.picked >= 0 ? `<div class="action-line"><p role="status">${q.choices[state.picked] === q.answer ? "\u7B54\u5BF9\u4E86\uFF01" : `\u6B63\u786E\u7B54\u6848\u662F ${choiceText(q.answer)}\u3002\u5DF2\u52A0\u5165\u5F85\u590D\u4E60\u3002`}</p>
          ${button("next", "", "\u4E0B\u4E00\u9898 \u2192", 'class="primary"')}</div>
          ${lyricCard ? `<p class="media-state">\u97E9\u5B57\u8BFB\u97F3 ${ko(lyricCard.reading)} \xB7 \u7F57\u9A6C\u5B57 ${esc(lyricCard.romanization)} \xB7 ${esc(lyricCard.glossZh)}</p>
            <div class="action-line">${audio(lyricCard.text, "\u542C\u8FD9\u4E2A\u8BCD")}</div>` : ""}` : ""}` : `<p class="empty">${state.practiceScope === "lyrics" || state.practiceType === "reading" ? "\u5F53\u524D\u6CA1\u6709\u53EF\u7EC3\u4E60\u7684\u6B4C\u8BCD\u8BCD\u6761\u3002\u53EF\u4ECE\u6B4C\u8BCD\u8BE6\u60C5\u52A0\u5165\u8BCD\u7EC4\u3002" : "\u5F53\u524D\u8303\u56F4\u6CA1\u6709\u53EF\u7EC3\u4E60\u7684\u9898\u76EE\u3002\u53EF\u4EE5\u5207\u6362\u5230\u300C\u5168\u90E8\u9898\u76EE\u300D\u3002"}</p>`}</section>
      <div class="inspector"><section class="panel tool-panel"><h2>\u6B4C\u8BCD\u8BCD\u7EC4 <small>${progress.lyricReview.length}</small></h2>
        ${progress.lyricReview.length ? `<ul class="lyric-review-list">${progress.lyricReview.map((card) => `<li>
          <span><strong>${ko(card.text)}</strong> <small>${esc(card.romanization)}</small><span class="lyric-review-meaning">${esc(card.glossZh)}</span></span>
          ${button("remove-lyric-card", card.id, "\u79FB\u51FA", `class="text-btn" aria-label="\u79FB\u51FA ${esc(card.text)}"`)}</li>`).join("")}</ul>` : '<p class="empty">\u5728\u6B4C\u8BCD\u8BE6\u60C5\u91CC\u6DFB\u52A0\u8BCD\u8BED\uFF0C\u5C31\u80FD\u5728\u8FD9\u91CC\u590D\u4E60\u8BFB\u97F3\u548C\u4E2D\u6587\u610F\u601D\u3002</p>'}</section>
      <section class="panel tool-panel"><h2>\u5F85\u590D\u4E60\u5B57\u6BCD</h2>
        ${needsReview.length ? `<div class="syllable-grid">${needsReview.map((glyph) => button("jump-letter", `${letters.onset.includes(glyph) ? "onset" : "vowel"}:${glyph}`, ko(glyph), 'class="syllable"')).join("")}</div>` : '<p class="empty">\u6682\u65F6\u6CA1\u6709\u5F85\u590D\u4E60\u7684\u5B57\u6BCD\u3002</p>'}</section>
      <section class="panel tool-panel"><h2>\u5F85\u590D\u4E60\u8BCD\u6C47 <small>${reviewWords.length}</small></h2>
        ${reviewWords.length ? resultRows(reviewWords.map((word) => ({ word, positions: [] }))) : '<p class="empty">\u7B54\u9519\u7684\u8BCD\u4F1A\u51FA\u73B0\u5728\u8FD9\u91CC\u3002</p>'}</section>
      <section class="panel tool-panel"><h2>\u6536\u85CF\u8BCD\u6C47 <small>${favorites.length}</small></h2>
      ${favorites.length ? resultRows(favorites.map((word) => ({ word, positions: [] }))) : '<p class="empty">\u5728\u8BCD\u6761\u8BE6\u60C5\u70B9\u300C\u6536\u85CF\u300D\uFF0C\u53EF\u5728\u8FD9\u91CC\u91CD\u770B\u3002</p>'}</section></div></div>`;
}
var readingSource = "https://www.korean.go.kr/kornorms/m/m_regltn.do?regltn_code=0002";
var lyricText = () => progress.lyricTexts.custom ?? "";
var lyricAnalysis = () => analyzeLyrics(lyricText(), {
  readings: lyricReadings,
  dictionary: lexicon.get,
  connected: connectedReadings
});
function soundLetters(rows, side) {
  return `<div class="sound-letters">${rows.map((row) => {
    const item = row[side];
    return `<span class="sound-syllable" role="group" aria-label="${item.glyph} \u5B57\u6BCD\u7EC4\u6210">
      ${item.letters.map(({ glyph, role, changed }) => changed ? `<mark aria-label="${labels[role]} ${glyph}\uFF0C\u6709\u53D8\u5316">${ko(glyph)}</mark>` : ko(glyph)).join("")}</span>`;
  }).join("")}</div>`;
}
function soundComparison(original, reading, readingLabel) {
  return compareSounds(original, reading).map(({ variant, rows }) => {
    const column = (side, label, form) => `<div class="sound-${side}">
      <small>${label}</small><p class="sound-pair">${ko(form)}</p>
      <p class="sound-syllable-romanization"><span>\u9010\u97F3\u8282\u7F57\u9A6C\u5B57</span> ${syllableReadingGuide(form).map((item) => item.romanization).join(" \xB7 ")}</p>
      ${soundLetters(rows, side)}</div>`;
    return `<div class="sound-comparison">${column("before", "\u539F\u5199\u6CD5", original)}
      ${column("after", readingLabel, variant)}</div>`;
  }).join("");
}
function soundChange(change, original, showType = true) {
  return `<div class="lyric-change">${showType ? `<h3>${change.type}</h3>` : ""}
    <p>${change.note}</p>
    ${soundComparison(original, change.reading, change.words ? "\u8FDE\u7EED\u8BFB\u97F3" : "\u8BFB\u97F3\u5BF9\u7167")}
    ${change.article ? `<a href="${readingSource}" target="_blank" rel="noopener noreferrer">\u6807\u51C6\u53D1\u97F3\u6CD5\u7B2C ${change.article} \u9879 \u2197</a>` : ""}
    ${change.source ? `<a href="${change.source}" target="_blank" rel="noopener noreferrer">\u56FD\u7ACB\u56FD\u8BED\u9662\u53C2\u8003 \u2197</a>` : ""}</div>`;
}
function sounds() {
  const rule = soundRules.find((entry) => entry.id === state.soundRule);
  const original = state.soundExample;
  const phrase = connectedReadings.find((entry) => entry.words.join(" ") === original);
  const [line] = analyzeLyrics(original, { readings: lyricReadings, dictionary: lexicon.get, connected: [] });
  const change = phrase ?? line.tokens[0]?.annotation;
  return heading(
    "\u4ECE\u62FC\u5199\u5230\u53D1\u97F3",
    '\u97F3\u53D8<span class="title-dot">\u3002</span>',
    "\u5148\u4E86\u89E3\u97F3\u53D8\u53D1\u751F\u7684\u6761\u4EF6\uFF0C\u518D\u770B\u5B57\u6BCD\u600E\u4E48\u53D8\u3002"
  ) + `<div class="workspace sound-workspace"><section class="panel tool-panel"><h2>\u97F3\u53D8\u89C4\u5F8B</h2>
    <div class="sound-rules" role="group" aria-label="\u9009\u62E9\u97F3\u53D8\u89C4\u5F8B">${soundRules.map((entry) => button("sound-rule", entry.id, entry.title, `class="sound-example" ${active2(entry === rule)}`)).join("")}</div></section>
    <section class="panel tool-panel" id="sound-rule-detail" tabindex="-1" aria-label="\u89C4\u5F8B\u8BF4\u660E">
      <h2>${rule.title}</h2>
      <dl class="sound-rule-description">
        <dt>\u4EC0\u4E48\u65F6\u5019\u53D1\u751F</dt><dd>${rule.when}</dd>
        <dt>\u5B57\u6BCD\u600E\u4E48\u53D8</dt><dd>${rule.effect}</dd>
      </dl>
      <section id="sound-example-detail" tabindex="-1" aria-label="\u4F8B\u8BCD\u5BF9\u7167">
        <h3>\u770B\u4F8B\u5B50</h3>
        <div class="sound-examples" role="group" aria-label="\u9009\u62E9\u4F8B\u5B50">${rule.examples.map((example) => button("sound-example", example, ko(example), `class="sound-example" ${active2(example === original)}`)).join("")}</div>
        <p class="media-state">\u6A59\u8272\u6807\u53D8\u5316\u524D\u7684\u5B57\u6BCD\uFF0C\u7EFF\u8272\u6807\u53D8\u5316\u540E\u7684\u5B57\u6BCD\u3002\u300C\u2014\u300D\u8868\u793A\u8BE5\u4F4D\u7F6E\u6CA1\u6709\u5B57\u6BCD\u3002</p>
        ${change.variants ? `<div class="lyric-change">
          ${change.variantRules.map((explanation) => `<p>${esc(explanation)}</p>`).join("")}
          ${pronunciationVariants(original, change)}
          <a href="${readingSource}" target="_blank" rel="noopener noreferrer">\u6807\u51C6\u53D1\u97F3\u6CD5\u7B2C ${change.article} \u9879 \u2197</a>
          </div>` : `${change.romanization ? `<p class="romanization-hint">\u6807\u51C6\u7F57\u9A6C\u5B57 <strong>${change.romanization}</strong></p>` : ""}
          ${soundChange(change, original, change.type !== rule.title)}`}
      </section></section></div>`;
}
function readingGuide(text, showIsolated = false) {
  return `<div class="reading-guide">${syllableReadingGuide(text).map((item) => `<span>${ko(showIsolated ? item.reading : item.glyph)}<small>${item.romanization}</small></span>`).join("")}</div>`;
}
function lyricRomanizationLabel(annotation) {
  if (annotation.inferred) return "\u89C4\u5219\u63A8\u8BFB\u7F57\u9A6C\u5B57";
  return annotation.type === "\u53E3\u8BED\u5199\u6CD5" ? "\u539F\u6587\u8BFB\u97F3\u53C2\u8003" : "\u6807\u51C6\u6574\u8BCD\u7F57\u9A6C\u5B57";
}
function inferredReadingNote(annotation) {
  return annotation?.inferred && progress.hints ? '<p class="lyric-inferred-note">\u89C4\u5219\u63A8\u8BFB \xB7 \u6309\u8FD9\u4E2A\u8BCD\u5757\u7684\u62FC\u5199\u4F30\u8BA1\u3002\u590D\u5408\u8BCD\u3001\u4F8B\u5916\u3001\u8DE8\u8BCD\u8FDE\u8BFB\u548C\u5531\u6CD5\u53EF\u80FD\u4E0D\u540C\u3002</p>' : "";
}
function uiContextNote(context) {
  if (!context) return "";
  const { role, wordCue, particleCue, wordMeaning, particleMeaning } = context;
  if (role === "ambiguous") {
    const reason = wordCue && particleCue ? `${ko(wordCue)} \u652F\u6301\u6574\u8BCD\u89E3\u91CA\uFF0C${ko(particleCue)} \u652F\u6301\u52A9\u8BCD\u89E3\u91CA\u3002\u4E24\u79CD\u60C5\u51B5\u90FD\u4FDD\u7559\u3002` : "\u8FD9\u4E00\u5904\u7684\u76F8\u90BB\u8BCD\u4E0D\u8DB3\u4EE5\u5224\u65AD\u8BCD\u4E49\u3002\u53EF\u4EE5\u5BF9\u7167\u4E0B\u65B9\u4E24\u79CD\u60C5\u51B5\u3002";
    return `<p class="ui-context-note"><strong>\u4E0A\u4E0B\u6587\u672A\u786E\u5B9A</strong> ${reason}</p>`;
  }
  const label = role === "particle" ? "\u66F4\u53EF\u80FD\u662F\u52A9\u8BCD" : "\u66F4\u53EF\u80FD\u5C5E\u4E8E\u8BCD\u672C\u8EAB";
  const cue = role === "particle" ? particleCue : wordCue;
  const meaning = role === "particle" ? particleMeaning : wordMeaning;
  return `<p class="ui-context-note"><strong>${label}</strong> \u6839\u636E\u76F8\u90BB\u8BCD ${ko(cue)}\uFF0C\u8FD9\u91CC\u503E\u5411\u6309\u300C${esc(meaning)}\u300D\u7406\u89E3\u3002</p>`;
}
function pronunciationVariants(original, annotation) {
  const variantContent = ({ form, label, usage }) => {
    const [{ rows }] = compareSounds(original, form);
    return `<small>${esc(label)}</small>
      <p class="variant-reading">[${ko(form)}]</p>${soundLetters(rows, "after")}
      <p class="variant-usage">${esc(usage)}</p>`;
  };
  return `<div class="sound-comparison pronunciation-variants" role="group" aria-label="\u6807\u51C6\u8BFB\u97F3\u5BF9\u7167">
    ${annotation.uiGroups ? annotation.uiGroups.map(({ role, meaning, variants }) => `<div class="sound-after">
      <h4>${role === "particle" ? "\u4F5C\u52A9\u8BCD" : "\u5C5E\u4E8E\u8BCD\u672C\u8EAB"}</h4>
      ${meaning ? `<p class="variant-usage">${esc(meaning)}</p>` : ""}
      ${variants.map((variant) => `<div class="variant-in-group">${variantContent(variant)}</div>`).join("")}
      ${role === "word" && annotation.uiContext.wordSource ? `<a href="${annotation.uiContext.wordSource}" target="_blank" rel="noopener noreferrer">\u8BCD\u5178\u8BFB\u97F3 \u2197</a>` : ""}</div>`).join("") : annotation.variants.map((variant) => `<div class="sound-after">${variantContent(variant)}</div>`).join("")}</div>
    ${annotation.variantsTruncated ? '<p class="media-state">\u8FD9\u4E2A\u8BCD\u5757\u8FD8\u6709\u5176\u4ED6\u8BFB\u6CD5\u7EC4\u5408\uFF0C\u9875\u9762\u5C55\u793A\u524D 8 \u79CD\u3002</p>' : ""}
    ${romanizationHint(annotation.romanization, annotation.inferred ? "\u6309\u6807\u51C6\u7F57\u9A6C\u5B57\u89C4\u8303\u63A8\u5199" : annotation.article?.split("\u3001").includes("30") ? "\u6807\u51C6\u7F57\u9A6C\u5B57" : "\u6807\u51C6\u7F57\u9A6C\u5B57\uFF08\u6309\u539F\u5219\u8BFB\u6CD5\uFF09")}`;
}
function pronunciationLesson(original, annotation) {
  const hasChange = annotation?.type && annotation.reading !== original;
  const steps = hasChange ? annotation.steps ?? pronunciationSteps[original] ?? [{
    form: annotation.reading,
    reason: annotation.note
  }] : [];
  let previous = original;
  const changes2 = steps.filter(({ reason }) => reason).map(({ before: stepBefore, form, reason }) => {
    const before = stepBefore ?? previous;
    previous = form;
    return `<div class="pronunciation-transition">
      ${soundComparison(before, form, "\u8FD9\u4E00\u6B65\u7684\u8BFB\u97F3")}
      <p>${reason}</p></div>`;
  }).join("");
  return `<ol class="pronunciation-steps">
    <li><h3>\u539F\u5B57\u9010\u4E2A\u8BFB</h3><p>\u539F\u5199\u6CD5 ${ko(original)}</p>
      ${readingGuide(original, true)}
      <p class="media-state">\u628A\u6BCF\u4E2A\u5B57\u5206\u5F00\u5FF5\u65F6\u7684\u97E9\u5B57\u8BFB\u97F3\u548C\u5355\u97F3\u8282\u7F57\u9A6C\u5B57\u3002</p></li>
    <li><h3>\u97F3\u53D8\u4E0E\u539F\u56E0</h3>
      ${uiContextNote(annotation.uiContext)}
      ${annotation.variants || steps.length ? `<p><strong>${annotation.type}</strong></p>
      ${annotation.variantRules?.map((rule) => `<p>${esc(rule)}</p>`).join("") ?? ""}
      ${annotation.variants ? `${annotation.note ? `<p>${annotation.note}</p>` : ""}${annotation.steps?.length ? changes2 : ""}` : changes2}
      ${annotation.note && annotation.inferred && !annotation.variants ? `<p>${annotation.note}</p>` : ""}
      ${annotation.article ? `<a href="${readingSource}" target="_blank" rel="noopener noreferrer">\u6807\u51C6\u53D1\u97F3\u6CD5\u7B2C ${annotation.article} \u9879 \u2197</a>` : ""}
      ${annotation.source ? `<a href="${annotation.source}" target="_blank" rel="noopener noreferrer">\u56FD\u7ACB\u56FD\u8BED\u9662\u53C2\u8003 \u2197</a>` : ""}` : annotation?.note ? `<p>${annotation.note}</p>` : annotation ? "<p>\u8FD9\u7EC4\u6807\u6CE8\u6CA1\u6709\u663E\u793A\u8BCD\u5185\u97F3\u53D8\u3002\u6574\u53E5\u8FDE\u8BFB\u4ECD\u9700\u7ED3\u5408\u4E0A\u4E0B\u6587\u3002</p>" : ""}</li>
    ${annotation?.reading ? `<li><h3>\u6574\u8BCD\u8BFB\u97F3</h3>${annotation.variants ? pronunciationVariants(original, annotation) : `<p>${ko(annotation.reading)}</p>${romanizationHint(annotation.romanization, lyricRomanizationLabel(annotation))}`}</li>` : ""}
    </ol>`;
}
var importVersion = 0;
async function importLyricFile(file) {
  const version = ++importVersion;
  try {
    if (file.size > lyricFileLimit) throw new Error("\u6B4C\u8BCD\u6587\u4EF6\u4E0D\u80FD\u8D85\u8FC7 64 KB\u3002");
    const text = readLyricText(await file.arrayBuffer(), file.name);
    if (version !== importVersion) return;
    state.lyricDraft = text;
    state.importMessage = "\u5DF2\u8BFB\u53D6\u6587\u4EF6\u3002\u8BF7\u6838\u5BF9\u4E0B\u65B9\u6B4C\u8BCD\uFF0C\u518D\u70B9\u300C\u4FDD\u5B58\u5E76\u5206\u6790\u300D\u3002";
  } catch (error) {
    if (version !== importVersion) return;
    state.importMessage = error.message;
  }
  if (state.page === "lyrics") render();
}
function lyrics() {
  const original = lyricText();
  const lines = lyricAnalysis();
  const line = lines[state.lyricLine];
  const token = line?.tokens[state.lyricToken];
  const part = token?.parts?.[state.lyricPart]?.syllable;
  const annotation = token?.annotation;
  const hints = progress.hints;
  const changesInLine = line?.phrases.filter(({ start, end }) => state.lyricToken >= start && state.lyricToken <= end) ?? [];
  const unpack = token?.parts && needsLyricBreakdown(token, changesInLine);
  return heading(
    "\u9010\u884C\u8BA4\u8BFB",
    '\u6B4C\u8BCD\u5B66\u4E60<span class="title-dot">\u3002</span>',
    "\u70B9\u9009\u6B4C\u8BCD\u4E2D\u7684\u8BCD\uFF0C\u67E5\u770B\u8BFB\u97F3\u548C\u4E2D\u6587\u91CA\u4E49\uFF0C\u4E5F\u53EF\u4EE5\u52A0\u5165\u590D\u4E60\u3002"
  ) + `<div class="${original ? "workspace tool-workspace" : "lyric-upload-only"}"><section class="panel tool-panel lyric-sheet">
      <h2>\u5BFC\u5165\u6B4C\u8BCD</h2>
      <form id="lyric-form" method="post">
        <div class="lyric-import"><label for="lyric-file">\u9009\u62E9\u672C\u5730\u6B4C\u8BCD\u6587\u4EF6\uFF08UTF-8 TXT \u6216 LRC\uFF09</label>
          <input id="lyric-file" type="file" accept=".txt,.lrc,text/plain">
          <p class="media-state">\u6B4C\u8BCD\u5728\u6B64\u6D4F\u89C8\u5668\u4E2D\u4FDD\u5B58\u548C\u5206\u6790\u3002LRC \u6309\u6B4C\u8BCD\u884C\u8BFB\u53D6\u3002</p>
          ${state.importMessage ? `<p role="status">${esc(state.importMessage)}</p>` : ""}</div>
        <label for="lyric-input">\u4E5F\u53EF\u4EE5\u7C98\u8D34\u6B4C\u8BCD</label>
        <textarea id="lyric-input" name="lyrics" rows="6" maxlength="${lyricLimit}" spellcheck="false" placeholder="\u6BCF\u884C\u4E00\u6BB5\u6B4C\u8BCD\u2026">${esc(state.lyricDraft ?? original)}</textarea>
        <button class="primary" type="submit">\u4FDD\u5B58\u5E76\u5206\u6790</button></form>
      ${original ? `<div id="lyric-lines" class="lyric-lines" tabindex="-1" aria-label="\u9010\u884C\u6B4C\u8BCD">
        ${lines.map(({ raw, tokens, phrases }, lineIndex) => raw.trim() ? `<div class="lyric-line">
          <div class="lyric-line-text">${tokens.map((item, tokenIndex) => item.parts ? button(
    "lyric-token",
    `${lineIndex}:${tokenIndex}`,
    `${ko(item.raw)}
              ${hints ? `<small>${item.annotation.romanization}</small>
                ${item.annotation.inferred ? '<small class="lyric-token-type">\u89C4\u5219\u63A8\u8BFB</small>' : item.annotation.type ? `<small class="lyric-token-type">${item.annotation.type}</small>` : ""}` : ""}`,
    `class="lyric-token ${hints && item.annotation?.type ? "has-change" : ""}"
              ${active2(state.lyricLine === lineIndex && state.lyricToken === tokenIndex)}`
  ) : `<span class="lyric-raw">${esc(item.raw)}</span>`).join("")}</div>
          ${hints && phrases.length ? `<div class="lyric-line-notes">${phrases.map((phrase) => soundChange(phrase, tokens.slice(phrase.start, phrase.end + 1).map((item) => item.raw).join(""))).join("")}</div>` : ""}
          </div>` : '<div class="lyric-break" aria-hidden="true"></div>').join("")}</div>` : ""}</section>
      ${original ? `<section class="panel tool-panel lyric-detail" id="lyric-detail" aria-label="\u6B4C\u8BCD\u8BCD\u8BED\u62C6\u89E3" tabindex="-1">
        <h2>${token?.parts && !unpack ? "\u6574\u8BCD\u8BFB\u97F3" : "\u8BCD\u8BED\u62C6\u89E3"}</h2>
        ${token?.parts ? `<div class="action-line">${audio(token.key, "\u6717\u8BFB\u8FD9\u4E2A\u8BCD")}
          <span class="media-state">${speechStatus()}</span></div>${lyricTranslation(token)}` : ""}
        ${inferredReadingNote(annotation)}
        ${unpack ? `<div class="input-parts word-parts">${inputParts(token.parts, state.lyricPart, "lyric-part")}</div>
          ${hints ? `${pronunciationLesson(token.key, annotation)}
            ${changesInLine.map((phrase) => soundChange(
    phrase,
    line.tokens.slice(phrase.start, phrase.end + 1).map((item) => item.raw).join("")
  )).join("")}
            ${initialSoundNote(token.parts[0]?.syllable)}` : ""}
          ${part ? romanizationHint(romanizeSyllable(part.glyph), "\u5355\u97F3\u8282\u7F57\u9A6C\u5B57") + partsRow(part, false) : ""}` : token?.parts ? `<p class="lyric-word-reading">${ko(hints ? annotation.reading : token.raw)}</p>
            ${romanizationHint(annotation.romanization, lyricRomanizationLabel(annotation))}
            ${hints && annotation.note ? `<p class="media-state">${annotation.note}</p>` : ""}
            ${initialSoundNote(token.parts[0]?.syllable)}` : '<p class="empty">\u70B9\u9009\u5DE6\u4FA7\u8BCD\u8BED\u67E5\u770B\u8BFB\u97F3\u3002\u6709\u97F3\u53D8\u65F6\uFF0C\u53EF\u4EE5\u7EE7\u7EED\u9010\u5B57\u62C6\u89E3\u3002</p>'}
      </section>` : ""}</div>`;
}
function lyricTranslation(token) {
  const existing = progress.lyricReview.find((card) => card.id === lyricCardId(token));
  const suggestion = lyricGloss(token, lexicon.get);
  const status = existing ? "\u5DF2\u52A0\u5165\u6B4C\u8BCD\u8BCD\u7EC4\u3002\u53EF\u4EE5\u6309\u8FD9\u53E5\u6B4C\u8BCD\u66F4\u65B0\u91CA\u4E49\u3002" : suggestion?.label ?? "\u672C\u5730\u8BCD\u8868\u672A\u80FD\u786E\u5B9A\u8BCD\u4E49\uFF0C\u53EF\u4EE5\u624B\u52A8\u586B\u5199\u3002";
  return `<form id="lyric-gloss-form" method="post" class="lyric-translation">
    <label for="lyric-gloss">${ko(token.key)} \u7684\u4E2D\u6587\u91CA\u4E49</label>
    <input id="lyric-gloss" name="gloss" maxlength="120" value="${esc(state.glossDraft ?? existing?.glossZh ?? suggestion?.text ?? "")}"
      placeholder="\u586B\u5199\u4E2D\u6587\u610F\u601D" required aria-describedby="lyric-gloss-note">
    <p id="lyric-gloss-note" class="media-state">${esc(status)}</p>
    <div class="action-line"><button type="submit" class="${existing ? "text-btn" : "primary"}">${existing ? "\u66F4\u65B0\u91CA\u4E49" : "\u52A0\u5165\u6B4C\u8BCD\u8BCD\u7EC4"}</button>
      ${existing ? button("practice-lyrics", "", "\u590D\u4E60\u6B4C\u8BCD\u8BCD\u7EC4 \u2192", 'class="text-btn"') : ""}</div>
    </form>`;
}
function resetLyricSelection() {
  const lines = lyricAnalysis();
  state.lyricLine = lines.findIndex((line) => line.tokens.some((token) => token.parts));
  state.lyricToken = lines[state.lyricLine]?.tokens.findIndex((token) => token.parts) ?? -1;
  state.lyricPart = 0;
  state.glossDraft = void 0;
}
var views = { letters: atlas, build: builder, words: vocabulary, review, lyrics, sounds };
var mobile = () => matchMedia("(max-width: 760px)").matches;
var storageFailed = false;
function save() {
  if (!storeProgress(progress) && !storageFailed) {
    storageFailed = true;
    say("\u6D4F\u89C8\u5668\u7981\u7528\u4E86\u672C\u5730\u5B58\u50A8\uFF0C\u5B66\u4E60\u8BB0\u5F55\u4F1A\u5728\u5173\u95ED\u9875\u9762\u65F6\u6E05\u9664\u3002", true);
  }
}
function render({ focus, previous = document.activeElement } = {}) {
  const isButton = previous?.matches("button[data-action]");
  const key2 = isButton && previous.dataset;
  const currentId = previous?.id;
  const draft = document.querySelector("#decode")?.value;
  const queryDraft = document.querySelector("#word-query")?.value;
  app.innerHTML = shell(views[state.page]());
  if (draft !== void 0 && document.querySelector("#decode") && key2?.action !== "input-part" && draft !== state.input) document.querySelector("#decode").value = draft;
  if (queryDraft !== void 0 && document.querySelector("#word-query") && !["clear-lookup", "lookup-syllable", "more-words"].includes(key2?.action)) {
    document.querySelector("#word-query").value = queryDraft;
  }
  if (focus) {
    const target = document.querySelector(focus);
    target?.focus({ preventScroll: true });
    if (focus === "#word-detail" || focus === "#lyric-detail" || focus === "#lyric-lines" || focus === "#sound-example-detail" || focus === "#sound-rule-detail") target?.scrollIntoView({ block: "start" });
    if (focus === "#combination-words" || focus === '.letter-tile[aria-pressed="true"]') target?.scrollIntoView({ block: "center" });
    if (focus === "#letter-detail") window.scrollTo(0, 0);
  } else if (key2) [...app.querySelectorAll("button[data-action]")].find((el) => el.dataset.action === key2.action && el.dataset.value === key2.value)?.focus({ preventScroll: true });
  else if (currentId) document.getElementById(currentId)?.focus({ preventScroll: true });
}
function selectLetter(role, letter) {
  if (!letters[role]?.includes(letter) || !letter) return;
  Object.assign(state, { role, letter, letterOnly: false, position: "any", batch: "", tailOnset: "\u3131", allCombinations: false });
  resetSyllable();
  if (role !== "coda" && !statusFor(letter)) {
    progress.statuses[letter] = 1;
    save();
  }
}
function resetSyllable() {
  const combo = combinations(state.role, state.letter, { onset: state.tailOnset, coda: state.batch });
  state.syllable = combo.find((glyph) => lexicon.find({ glyph }).length) ?? combo[0];
}
function showWord(id, positions = []) {
  const word = lexicon.get(id);
  Object.assign(state, {
    page: "words",
    wordId: id,
    wordPart: positions[0] ?? word.parts.findIndex((part) => part.syllable),
    listOnly: false
  });
}
function runLookup(query) {
  state.lookup = query;
  state.vocabularyQuery = "";
  state.page = "words";
  state.listOnly = true;
}
app.addEventListener("click", (event) => {
  const control = event.target.closest("button[data-action]");
  if (!control) return;
  const { action, value } = control.dataset;
  const [left, right] = value.split(":");
  let focus;
  switch (action) {
    case "page":
      state.fromCombination = false;
      if (state.page !== value || value === "letters" && state.letterOpen) focus = "#main";
      if (value === "letters") state.letterOpen = false;
      state.page = value;
      if (value === "lyrics" && state.lyricToken < 0) resetLyricSelection();
      if (value === "review" && !state.question) makeQuestion();
      if (value === "words") state.lookup = void 0;
      break;
    case "lyric-token":
      state.lyricLine = Number(left);
      state.lyricToken = Number(right);
      state.lyricPart = 0;
      state.glossDraft = void 0;
      if (mobile()) focus = "#lyric-detail";
      break;
    case "lyric-part":
      state.lyricPart = Number(value);
      break;
    case "sound-rule":
      state.soundRule = value;
      state.soundExample = soundRules.find((rule) => rule.id === value).examples[0];
      if (mobile()) focus = "#sound-rule-detail";
      break;
    case "sound-example":
      state.soundExample = value;
      if (mobile()) focus = "#sound-example-detail";
      break;
    case "role":
      selectLetter(value, letters[value].find(Boolean));
      focus = "#main";
      break;
    case "atlas-back":
      state.letterOpen = false;
      focus = '.letter-tile[aria-pressed="true"]';
      break;
    case "letter":
      selectLetter(left, right);
      state.letterOpen = true;
      focus = "#letter-detail";
      say(`\u5DF2\u9009\u62E9${labels[left]} ${right}\uFF0C\u53EF\u67E5\u770B\u97F3\u8282\u4E0E\u8BCD\u6C47\u3002`);
      break;
    case "jump-letter":
      if (left === "coda" && !right) return;
      state.page = "letters";
      state.letterOpen = true;
      state.fromCombination = false;
      selectLetter(left, right);
      focus = "#letter-detail";
      break;
    case "syllable":
      state.syllable = value;
      state.letterOnly = false;
      say(`\u5DF2\u9009\u62E9\u97F3\u8282 ${value}\uFF0C\u627E\u5230 ${lexicon.find({ glyph: value, position: state.position }).length} \u4E2A\u8BCD\u3002`);
      break;
    case "toggle-combos":
      state.allCombinations = !state.allCombinations;
      break;
    case "scope":
      state.letterOnly = value === "letter";
      break;
    case "hints":
      progress.hints = !progress.hints;
      save();
      break;
    case "status":
      progress.statuses[value] = (statusFor(value) + 1) % statuses.length;
      say(`${value}\uFF1A${statuses[statusFor(value)]}`);
      save();
      break;
    case "speak":
      speak(value, say);
      return;
    case "word": {
      const positions = right ? right.split(",").map(Number) : [];
      if (state.page === "letters") {
        state.fromCombination = true;
        state.lookup = {
          role: state.letterOnly ? state.role : "syllable",
          glyph: state.letterOnly ? state.letter : state.syllable,
          position: state.position
        };
      }
      if (state.page === "review") state.lookup = void 0;
      showWord(left, positions);
      focus = "#word-detail";
      break;
    }
    case "word-part":
      state.wordPart = Number(value);
      break;
    case "input-part":
      state.inputPart = Number(value);
      break;
    case "board":
      state.board[left] = right;
      break;
    case "favorite":
      progress.favorites = saved(value) ? progress.favorites.filter((id2) => id2 !== value) : [...progress.favorites, value];
      save();
      break;
    case "return-combinations":
      state.page = "letters";
      state.letterOpen = true;
      state.fromCombination = false;
      focus = "#combination-words";
      break;
    case "more-words":
      state.fromCombination = true;
      runLookup({ role: state.letterOnly ? state.role : "syllable", glyph: state.letterOnly ? state.letter : state.syllable, position: state.position });
      focus = "#main";
      break;
    case "lookup-syllable":
      runLookup({ glyph: value });
      focus = "#main";
      break;
    case "clear-lookup":
      state.lookup = void 0;
      state.vocabularyQuery = "";
      break;
    case "practice-type":
      state.practiceType = value;
      makeQuestion();
      break;
    case "practice-lyrics":
      state.page = "review";
      state.practiceScope = "lyrics";
      state.practiceType = "mixed";
      makeQuestion();
      focus = "#main";
      break;
    case "remove-lyric-card":
      progress.lyricReview = progress.lyricReview.filter((card) => card.id !== value);
      if (state.question?.source === "lyrics" && state.question.id === value) makeQuestion();
      save();
      break;
    case "next":
      makeQuestion();
      focus = ".practice .answer";
      break;
    case "answer":
      if (!state.question || state.picked >= 0) return;
      state.picked = Number(value);
      progress.attempts++;
      const { choices, answer, type, id, source } = state.question;
      const correct = choices[state.picked] === answer;
      if (correct) progress.correct++;
      if (source === "lyrics") {
        const card = progress.lyricReview.find((entry) => entry.id === id);
        const missed = card.missed ?? [];
        card.missed = correct ? missed.filter((task) => task !== type) : [.../* @__PURE__ */ new Set([...missed, type])];
      } else if (type === "romanization") {
        if (!correct) progress.statuses[id] = 3;
        else if (!statusFor(id)) progress.statuses[id] = 1;
      } else if (correct) {
        progress.reviewWords = progress.reviewWords.filter((word) => word !== id);
      } else if (!progress.reviewWords.includes(id)) {
        progress.reviewWords.push(id);
      }
      save();
      break;
    default:
      return;
  }
  render({ focus, previous: control });
  if (focus === "#main") window.scrollTo(0, 0);
});
app.addEventListener("change", ({ target }) => {
  switch (target.id) {
    case "lyric-file":
      if (target.files[0]) void importLyricFile(target.files[0]);
      return;
    case "position":
      state.position = target.value;
      break;
    case "batch":
      state.batch = target.value;
      resetSyllable();
      break;
    case "tail-onset":
      state.tailOnset = target.value;
      resetSyllable();
      break;
    case "practice-scope":
      state.practiceScope = target.value;
      if (target.value === "lyrics" && state.practiceType === "romanization") state.practiceType = "mixed";
      makeQuestion();
      break;
    default:
      return;
  }
  render();
});
app.addEventListener("input", ({ target }) => {
  if (target.id === "lyric-gloss") state.glossDraft = target.value;
  if (target.id !== "lyric-input") return;
  importVersion++;
  state.lyricDraft = target.value;
  state.importMessage = "";
});
app.addEventListener("submit", (event) => {
  event.preventDefault();
  const form = new FormData(event.target);
  if (event.target.id === "lyric-gloss-form") {
    const token = lyricAnalysis()[state.lyricLine]?.tokens[state.lyricToken];
    const card = lyricReviewCard(token, form.get("gloss"));
    if (!card) {
      say("\u8BF7\u586B\u5199\u4E2D\u6587\u91CA\u4E49\u3002", true);
      document.querySelector("#lyric-gloss")?.focus();
      return;
    }
    const existing = progress.lyricReview.find((entry) => entry.id === card.id);
    if (existing) Object.assign(existing, card);
    else progress.lyricReview.push(card);
    if (state.question?.source === "lyrics" && state.question.id === card.id) state.question = null;
    state.glossDraft = void 0;
    save();
    render({ focus: "#lyric-gloss" });
    say(existing ? "\u5DF2\u66F4\u65B0\u4E2D\u6587\u91CA\u4E49\u3002" : "\u5DF2\u52A0\u5165\u6B4C\u8BCD\u8BCD\u7EC4\u3002", true);
    return;
  }
  if (event.target.id === "lyric-form") {
    const text = form.get("lyrics").slice(0, lyricLimit);
    progress.lyricTexts.custom = text.trim() ? text : "";
    state.lyricDraft = void 0;
    importVersion++;
    state.importMessage = "";
    resetLyricSelection();
    save();
    render({ focus: text.trim() ? "#lyric-lines" : "#lyric-input" });
  }
  if (event.target.id === "decode-form") {
    state.input = form.get("decode");
    state.inputPart = tokenize(state.input).findIndex((part) => part.syllable);
    render({ focus: state.inputPart < 0 ? "#decode" : ".input-parts button" });
  }
  if (event.target.id === "word-search") {
    state.lookup = void 0;
    state.vocabularyQuery = form.get("query");
    state.listOnly = true;
    render({ focus: "#word-query" });
  }
});
var availableVoice = Boolean(voice());
watchVoices(() => {
  const available = Boolean(voice());
  if (available === availableVoice) return;
  availableVoice = available;
  render();
});
render();
