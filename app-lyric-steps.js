import { basicInitials, basicVowels, cardTopics, cardWords, wordCardLevel } from "./recognition-cards.js";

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

const lyricLimit = 6000;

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
var tenseOnsets = { \u3131: "\u3132", \u3137: "\u3138", \u3142: "\u3143", \u3145: "\u3146", \u3148: "\u3149" };
function romanizeDictionaryWord(word, pronunciation) {
  const spelling = [...word].map(decompose);
  const reading = pronunciation.split("/")[0].replaceAll("\u02D0", "").trim();
  const spoken = [...reading].map(decompose);
  if (spoken.length !== spelling.length || spoken.some((item) => !item) || spelling.some((item) => !item)) return null;
  return spoken.map(({ onset, vowel, coda }, index) => {
    const original = spelling[index];
    const linkedS = onset === "\u3146" && original.onset === "\u3147" && ["\u3133", "\u313D", "\u3144"].includes(spelling[index - 1]?.coda);
    const initial = linkedS ? "\u3145" : tenseOnsets[original.onset] === onset ? original.onset : onset;
    const medial = "\u3156\u315A\u315F\u3162".includes(original.vowel) ? original.vowel : vowel;
    const liquid = initial === "\u3139" && spoken[index - 1]?.coda === "\u3139";
    const nextWritten = spelling[index + 1];
    const linkingS = coda === "" && original.coda === "\u3145" && nextWritten && tenseOnsets[nextWritten.onset] === spoken[index + 1].onset;
    return (liquid ? "l" : initials[initial]) + medials[medial] + (linkingS ? "t" : finals[coda]);
  }).join("");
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
  const lexicalLong = uiContext?.longWord || originalReading[1] === "\u02D0";
  const principal = uiContext?.role === "word" && lexicalLong ? markLong(originalReading) : uiContext && uiContext.role !== "word" ? originalReading.replaceAll("\u02D0", "") : originalReading;
  const positions = [...principal].flatMap((glyph, index) => decompose(glyph) ? [index] : []);
  if (positions.length !== parts.length) return annotation;
  const variants = [{ form: principal, label: "\u539F\u5219\u8BFB\u6CD5" }];
  const principalUsage = /* @__PURE__ */ new Set();
  const explanations = /* @__PURE__ */ new Set();
  const articles = new Set(annotation.article?.split("\u3001").filter(Boolean));
  let source2 = uiContext?.role === "word" ? uiContext.wordSource ?? annotation.source : annotation.source;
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
        source2 = particleSource;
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
      form: role === "word" && lexicalLong ? markLong(form) : form,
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
    source: source2,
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
        const [reading, romanization, type, note, article, source2] = exact;
        token.annotation = { reading, romanization, type, note, article, ...source2 ? { source: source2 } : {} };
      } else if (word?.pronunciation && word.romanization) {
        token.annotation = {
          reading: word.pronunciation,
          romanization: word.romanization,
          ...word.romanizationInferred ? { romanizationInferred: true } : {}
        };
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
function spellingPairs(entries) {
  return entries.flatMap(({ id, text, romanization, glossZh, theme }) => {
    if (!romanization?.trim() || !glossZh?.trim()) return [];
    const parts = tokenize(text);
    if (!parts.length || parts.some((part) => !part.syllable)) return [];
    return [{
      id, match: romanization, gloss: glossZh, theme, syllableCount: parts.length,
      korean: parts.map((part) => part.syllable.glyph).join("")
    }];
  });
}

function spelledSyllable({ onset, vowel, coda }) {
  return compose(onset, vowel, coda ?? "");
}

function spellingAnswer(slots) {
  if (!slots.length || slots.some((slot) => slot.coda === undefined)) return null;
  const syllables = slots.map(spelledSyllable);
  return syllables.every(Boolean) ? syllables.join("") : null;
}

function reviewItemKey({ type, id, source }) {
  return `${type}:${source ?? "letters"}:${id}`;
}

function makeReviewQuestion(groups2, eligible, previous, random = Math.random) {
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
  if (type === "spelling") {
    return {
      type, id: target.id, source: group.source, answer: target.korean,
      prompt: target.match, gloss: target.gloss, syllableCount: target.syllableCount,
      instruction: "根据罗马字和中文释义拼写韩文。每个音节选择初声、中声和收音。"
    };
  }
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

// ../../../../../../private/tmp/hangul-pages-release-tools/src/data/curated-words.js
var curatedWordEntries = [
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

// ../../../../../../private/tmp/hangul-pages-release-tools/src/data/common-words.js
var curatedThemes = {
  "\uAC00\uBC29": "daily",
  "\uAC00\uC871": "people",
  "\uAC00\uB2E4": "actions",
  "\uADC0\uAC00": "daily",
  "\uC0AC\uACFC": "food",
  "\uD559\uAD50": "study",
  "\uD559\uC0DD": "study",
  "\uD55C\uAE00": "conversation",
  "\uC548\uB155": "people",
  "\uCE5C\uAD6C": "people",
  "\uC0AC\uB78C": "people",
  "\uC0AC\uB791": "feelings",
  "\uC774\uB984": "daily",
  "\uB9C8\uC74C": "feelings",
  "\uBC14\uB2E4": "nature",
  "\uB098\uBB34": "nature",
  "\uC6B0\uC720": "food",
  "\uC544\uC774": "people",
  "\uC624\uC774": "food",
  "\uBB3C": "food",
  "\uBC25": "food",
  "\uC9D1": "daily",
  "\uCC45": "conversation",
  "\uBE75": "food",
  "\uAF43": "nature",
  "\uC637": "shopping",
  "\uB0AE": "time",
  "\uB208": "health",
  "\uB2EC": "time",
  "\uBCC4": "nature",
  "\uAE30\uCC28": "travel",
  "\uB178\uB798": "leisure",
  "\uC601\uD654": "leisure",
  "\uC804\uD654": "conversation",
  "\uCC45\uC0C1": "study",
  "\uC5F0\uD544": "study",
  "\uC758\uC790": "daily",
  "\uD68C\uC0AC": "study",
  "\uB3FC\uC9C0": "nature",
  "\uACFC\uC790": "food",
  "\uC2DC\uACC4": "daily",
  "\uADC0": "health",
  "\uB4A4": "travel",
  "\uBFCC\uB9AC": "nature",
  "\uB530\uB2E4": "actions",
  "\uC9DC\uB2E4": "food",
  "\uC4F0\uB2E4": "food",
  "\uAF42\uB2E4": "daily",
  "\uC598\uAE30": "conversation",
  "\uAD1C\uCC2E\uB2E4": "feelings",
  "\uC549\uB2E4": "actions",
  "\uC5C6\uB2E4": "people",
  "\uC77D\uB2E4": "conversation",
  "\uAC12": "shopping",
  "\uAECC": "daily",
  "\uC694\uB9AC": "food",
  "\uC57D\uC18D": "people",
  "\uC6D0": "time",
  "\uCF54\uB07C\uB9AC": "nature",
  "\uC0B0\uD1A0\uB07C": "nature",
  "\uC138\uC218\uD558\uB2E4": "daily",
  "\uCDCC\uC7A5": "health",
  "\uC788\uB2E4": "feelings"
};
var commonWordEntries = [
  ["\uAC83", "\u4E1C\u897F\u3001\u4E8B\u3001\u7684\u3001(\u67D0\u4EBA)\u7684", 62835, "\uAC77", "\u4F9D\u5B58\u540D\u8BCD", "grammar"],
  ["\uD558\uB2E4", "\u505A\u3001\u5E72\u3001\u4F5C\u3001\u7F6E\u529E", 73277, "\uD558\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uB418\uB2E4", "\u6210\u4E3A\u3001\u53D8\u4E3A", 89858, "\uB418\uB2E4 / \uB488\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uC218", "\u53EF\u4EE5\u3001\u53EF\u80FD", 15615, "\uC218", "\u4F9D\u5B58\u540D\u8BCD", "grammar"],
  ["\uB098", "\u6211", 60931, "\uB098", "\u4EE3\u8BCD", "conversation"],
  ["\uADF8", "\u90A3\u4E2A", 43883, "\uADF8", "\u51A0\u5F62\u8BCD", "conversation"],
  ["\uC54A\uB2E4", "\u4E0D", 71581, "\uC548\uD0C0", "\u8F85\u52A9\u52A8\u8BCD", "grammar"],
  ["\uC6B0\uB9AC", "\u6211\u4EEC\u3001\u54B1\u4EEC", 17182, "\uC6B0\uB9AC", "\u4EE3\u8BCD", "conversation"],
  ["\uC774", "\u8FD9\u3001\u8FD9\u4E2A", 71687, "\uC774", "\u51A0\u5F62\u8BCD", "conversation"],
  ["\uC544\uB2C8\uB2E4", "\u4E0D\u662F\u3001\u975E\u3001\u4E0D\u662F\u2026\u2026\u5417\uFF1F", 26878, "\uC544\uB2C8\uB2E4", "\u5F62\u5BB9\u8BCD", "grammar"],
  ["\uBCF4\uB2E4", "\u770B\u3001\u89C2\u770B\u3001\u89C2\u8D4F", 61190, "\uBCF4\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uB54C", "\u65F6\u3001\u65F6\u5019\u3001\u987F\u3001\u5403\u996D\u65F6\u95F4", 74123, "\uB54C", "\u540D\u8BCD", "time"],
  ["\uAC19\uB2E4", "\u76F8\u540C\u3001\u4E00\u6837\u3001\u4E00\u81F4\u3001\u76F8\u4F3C\u3001\u5982\u540C", 62076, "\uAC07\uB530", "\u5F62\u5BB9\u8BCD", "feelings"],
  ["\uB144", "\u5E74", 26823, "\uB144", "\u4F9D\u5B58\u540D\u8BCD", "time"],
  ["\uD55C", "\u4E00\u3001\u4E00\u4E2A", 73278, "\uD55C", "\u51A0\u5F62\u8BCD", "time"],
  ["\uB9D0", "\u58F0\u3001\u58F0\u97F3\u3001\u8BDD\u3001\u8BED\u8A00", 27260, "\uB9D0\u02D0", "\u540D\u8BCD", "conversation"],
  ["\uC77C", "\u4E8B\u60C5\u3001\u5DE5\u4F5C", 91895, "\uC77C\u02D0", "\u540D\u8BCD", "daily"],
  ["\uB54C\uBB38", "\u56E0\u4E3A\u3001\u7531\u4E8E", 64555, "\uB54C\uBB38", "\u4F9D\u5B58\u540D\u8BCD", "daily"],
  ["\uB9D0\uD558\uB2E4", "\u8BF4\u3001\u8BB2\u3001\u4ECB\u7ECD", 62103, "\uB9D0\u02D0\uD558\uB2E4", "\u52A8\u8BCD", "conversation"],
  ["\uADF8\uB7EC\uB098", "\u4F46\u662F\u3001\u53EF\u662F\u3001\u7136\u800C", 62263, "\uADF8\uB7EC\uB098", "\u526F\u8BCD", "grammar"],
  ["\uC624\uB2E4", "\u6765\u3001\u6765\u5230\u3001\u52A0\u5165", 69514, "\uC624\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uC54C\uB2E4", "\u77E5\u9053\u3001\u660E\u767D\u3001\u8BA4\u8BC6", 89445, "\uC54C\u02D0\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uADF8\uB807\uB2E4", "\u90A3\u6837\u3001\u5C31\u90A3\u6837", 61178, "\uADF8\uB7EC\uD0C0", "\u5F62\u5BB9\u8BCD", "conversation"],
  ["\uD06C\uB2E4", "\u5927\u3001\u9AD8\u3001\u957F\u3001\u58EE\u9614\u3001\u80A5", 66586, "\uD06C\uB2E4", "\u5F62\u5BB9\u8BCD", "feelings"],
  ["\uB610", "\u53C8\u3001\u8FD8", 51887, "\uB610", "\u526F\u8BCD", "grammar"],
  ["\uB9CE\uB2E4", "\u591A\u3001\u4E30\u5BCC\u3001\u5F3A", 69295, "\uB9CC\u02D0\uD0C0", "\u5F62\u5BB9\u8BCD", "time"],
  ["\uC548", "\u4E0D", 71372, "\uC548", "\u526F\u8BCD", "grammar"],
  ["\uC88B\uB2E4", "\u597D\u3001\u7F8E\u3001\u4F18\u826F\u3001\u4F18\u7F8E\u3001\u5584", 79033, "\uC870\u02D0\uD0C0", "\u5F62\u5BB9\u8BCD", "feelings"],
  ["\uB354", "\u518D\u3001\u591A\u3001\u66F4\u3001\u66F4\u52A0", 26829, "\uB354", "\u526F\u8BCD", "time"],
  ["\uBC1B\uB2E4", "\u6536\u5230\u3001\u5F97\u5230\u3001\u6536\u3001\u6536\u53D6\u3001\u5F81\u6536", 66636, "\uBC1B\uB530", "\u52A8\u8BCD", "actions"],
  ["\uADF8\uAC83", "\u90A3\u4E2A", 31953, "\uADF8\uAC77", "\u4EE3\u8BCD", "conversation"],
  ["\uB098\uC624\uB2E4", "\u51FA\u3001\u51FA\u6765\u3001\u957F\u51FA", 62233, "\uB098\uC624\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uADF8\uB9AC\uACE0", "\u800C\u4E14\u3001\u5E76\u4E14\u3001\u51B5\u4E14", 62240, "\uADF8\uB9AC\uACE0", "\u526F\u8BCD", "grammar"],
  ["\uBB38\uC81C", "\u9898\u3001\u95EE\u9898", 66246, "\uBB38\u02D0\uC81C", "\u540D\u8BCD", "study"],
  ["\uC0B4\uB2E4", "\u6D3B\u3001\u6D3B\u7740\u3001\u751F\u5B58\u3001\u751F\u6D3B\u3001\u8FC7\u6D3B", 69579, "\uC0B4\u02D0\uB2E4", "\u52A8\u8BCD", "daily"],
  ["\uC800", "\u6211", 44506, "\uC800", "\u4EE3\u8BCD", "conversation"],
  ["\uBABB\uD558\uB2E4", "\u6CA1\u80FD", 26838, "\uBAA8\u02D0\uD0C0\uB2E4", "\u8F85\u52A9\u52A8\u8BCD", "grammar"],
  ["\uC0DD\uAC01\uD558\uB2E4", "\u60F3\u3001\u601D\u8003\u3001\u56DE\u60F3", 66376, "\uC0DD\uAC00\uCE74\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uBAA8\uB974\uB2E4", "\u4E0D\u77E5\u9053\u3001\u4E0D\u8BA4\u8BC6\u3001\u4E0D\u61C2\u3001\u4E0D\u4F1A", 29712, "\uBAA8\u02D0\uB974\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uC18D", "\u91CC\u3001\u5185\u3001\u91CC\u8FB9\u3001\u91CC\u9762\u3001\u91CC\u5934", 71278, "\uC18D\u02D0", "\u540D\u8BCD", "travel"],
  ["\uB9CC\uB4E4\uB2E4", "\u5236\u4F5C\u3001\u505A\u3001\u5236\u9020\u3001\u7F16\u3001\u7F16\u5236", 60317, "\uB9CC\uB4E4\uB2E4", "\u52A8\u8BCD", "food"],
  ["\uB450", "\u4E24", 71458, "\uB450\u02D0", "\u51A0\u5F62\u8BCD", "time"],
  ["\uC55E", "\u524D\u3001\u524D\u9762\u3001\u524D\u5934", 88648, "\uC555", "\u540D\u8BCD", "travel"],
  ["\uC5B4\uB5A4", "\u4EC0\u4E48\u6837\u7684\u3001\u600E\u4E48\u6837\u7684\u3001\u54EA\u4E00\u4E2A", 17185, "\uC5B4\uB5A4", "\u51A0\u5F62\u8BCD", "conversation"],
  ["\uC798", "\u6B63\u786E\u5730\u3001\u5584\u826F\u5730\u3001\u5F88\u597D\u5730\u3001\u4E86\u4E0D\u8D77\u5730", 58939, "\uC798", "\u526F\u8BCD", "grammar"],
  ["\uBA39\uB2E4", "\u5403\u3001\u559D", 58272, "\uBA39\uB530", "\u52A8\u8BCD", "food"],
  ["\uC0DD\uAC01", "\u60F3\u3001\u601D\u8003\u3001\u56DE\u60F3\u3001\u8BB0\u5FC6", 58162, "\uC0DD\uAC01", "\u540D\u8BCD", "feelings"],
  ["\uC5B4\uB5BB\uB2E4", "\u600E\u4E48\u6837", 70482, "\uC5B4\uB5A0\uD0C0", "\u5F62\u5BB9\u8BCD", "conversation"],
  ["\uBA85", "\u4E2A\u3001\u540D", 70812, "\uBA85", "\u4F9D\u5B58\u540D\u8BCD", "time"],
  ["\uB2E4\uC2DC", "\u518D\u3001\u518D\u6B21\u3001\u91CD\u65B0", 62539, "\uB2E4\uC2DC", "\u526F\u8BCD", "time"],
  ["\uB2E4\uB978", "\u5176\u4ED6\u3001\u522B\u7684", 64530, "\uB2E4\uB978", "\u51A0\u5F62\u8BCD", "feelings"],
  ["\uC774\uB7F0", "\u8FD9\u6837\u7684", 17869, "\uC774\uB7F0", "\u51A0\u5F62\u8BCD", "conversation"],
  ["\uC5EC\uC790", "\u5973\u5B50\u3001\u5973\u4EBA\u3001\u5973\u6027", 27369, "\uC5EC\uC790", "\u540D\u8BCD", "people"],
  ["\uAC1C", "\u4E2A", 22784, "\uAC1C", "\u4F9D\u5B58\u540D\u8BCD", "time"],
  ["\uB4E3\uB2E4", "\u542C", 74104, "\uB4E3\uB530", "\u52A8\u8BCD", "actions"],
  ["\uB2E4", "\u5168\u3001\u90FD\u3001\u5FEB\u3001\u5C31\u8981", 58176, "\uB2E4\u02D0", "\u526F\u8BCD", "time"],
  ["\uC880", "\u4E00\u70B9\u70B9\u3001\u6709\u4E00\u70B9\u3001\u4E00\u4F1A\u513F", 75798, "\uC880", "\u526F\u8BCD", "grammar"],
  ["\uB4E4\uB2E4", "\u8FDB\u53BB\u3001\u8FDB\u5165\u3001\u7167\u5C04\u8FDB\u6765\u3001\u6DA8\u3001\u8D77", 71686, "\uB4E4\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uC2F6\uB2E4", "\u8981\u3001\u60F3\u3001\u89C9\u5F97", 62657, "\uC2ED\uB530", "\u8F85\u52A9\u5F62\u5BB9\u8BCD", "grammar"],
  ["\uAC00\uC9C0\uB2E4", "\u6301\u3001\u5E26\u3001\u6234\u3001\u62E5\u6709\u3001\u5F97\u5230", 65234, "\uAC00\uC9C0\uB2E4", "\u52A8\u8BCD", "feelings"],
  ["\uD568\uAED8", "\u4E00\u8D77\u3001\u5171\u540C\u3001\u4E0E\u5171\u3001\u540C\u65F6", 72465, "\uD568\uAED8", "\u526F\u8BCD", "people"],
  ["\uB9CE\uC774", "\u591A", 66030, "\uB9C8\u02D0\uB2C8", "\u526F\u8BCD", "time"],
  ["\uC2DC\uAC04", "\u65F6\u95F4", 62841, "\uC2DC\uAC04", "\u540D\u8BCD", "time"],
  ["\uB108", "\u4F60", 64390, "\uB108", "\u4EE3\u8BCD", "people"],
  ["\uC8FC\uB2E4", "\u7ED9\u4E88\u3001\u7ED9", 82136, "\uC8FC\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uB098\uB2E4", "\u957F\u51FA\u3001\u53D1\u3001\u751F\u3001\u88AB\u5F00\u51FA\u3001\u88AB\u5F00\u8F9F", 62210, "\uB098\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uC774\uB807\uB2E4", "\u8FD9\u6837", 71157, "\uC774\uB7EC\uD0C0", "\u5F62\u5BB9\u8BCD", "conversation"],
  ["\uC5B4\uBA38\uB2C8", "\u6BCD\u4EB2\u3001\u5988\u5988", 74361, "\uC5B4\uBA38\uB2C8", "\u540D\u8BCD", "people"],
  ["\uBB50", "\u4EC0\u4E48", 84991, "\uBB50\u02D0", "\u4EE3\u8BCD", "conversation"],
  ["\uB2E4\uC74C", "\u4E0B\u9762\u3001\u4E0B\u4E00\u4E2A", 64531, "\uB2E4\uC74C", "\u540D\u8BCD", "time"],
  ["\uB204\uAD6C", "\u8C01\u3001\u8C01\u90FD\u3001\u65E0\u8BBA\u662F\u8C01", 62078, "\uB204\uAD6C", "\u4EE3\u8BCD", "conversation"],
  ["\uC804", "\u4EE5\u524D\u3001\u524D", 17301, "\uC804", "\u540D\u8BCD", "time"],
  ["\uACF3", "\u5730\u65B9\u3001\u5730\u533A\u3001\u5904", 18661, "\uACE7", "\u540D\u8BCD", "travel"],
  ["\uC5EC\uB7EC", "\u591A\u4E2A\u3001\u8BB8\u591A\u3001\u591A\u79CD", 17300, "\uC5EC\uB7EC", "\u51A0\u5F62\u8BCD", "time"],
  ["\uD558\uB098", "\u4E00", 20279, "\uD558\uB098", "\u6570\u8BCD", "time"],
  ["\uC704", "\u4E0A\u3001\u9876", 71462, "\uC704", "\u540D\u8BCD", "travel"],
  ["\uC6B4\uB3D9", "\u8FD0\u52A8", 69521, "\uC6B4\u02D0\uB3D9", "\u540D\u8BCD", "leisure"],
  ["\uAC00\uC7A5", "\u6700", 26795, "\uAC00\uC7A5", "\u526F\u8BCD", "time"],
  ["\uC2DC\uC791\uD558\uB2E4", "\u5F00\u59CB", 66567, "\uC2DC\u02D0\uC790\uCE74\uB2E4", "\u52A8\u8BCD", "time"],
  ["\uBC14\uB85C", "\u7B14\u76F4\u5730\u3001\u7167\u5B9E\u3001\u5982\u5B9E", 64744, "\uBC14\uB85C", "\u526F\u8BCD", "feelings"],
  ["\uC5B4\uB290", "\u67D0", 62822, "\uC5B4\uB290", "\u51A0\u5F62\u8BCD", "conversation"],
  ["\uADF8\uB798\uC11C", "\u56E0\u6B64\u3001\u6240\u4EE5", 61169, "\uADF8\uB798\uC11C", "\u526F\u8BCD", "grammar"],
  ["\uBB34\uC5C7", "\u4EC0\u4E48", 17199, "\uBB34\uC5BB", "\u4EE3\u8BCD", "conversation"],
  ["\uBAA8\uB4E0", "\u5168\u3001\u6240\u6709", 70813, "\uBAA8\u02D0\uB4E0", "\u51A0\u5F62\u8BCD", "time"],
  ["\uBC88", "\u4E2A\u3001\u6B21\u3001\u904D", 26846, "\uBC88", "\u4F9D\u5B58\u540D\u8BCD", "time"],
  ["\uADF8\uAC70", "\u90A3\u4E2A", 62251, "\uADF8\uAC70", "\u4EE3\u8BCD", "conversation"],
  ["\uB3C8", "\u94B1\u3001\u91D1\u94B1\u3001\u94B1\u5E01\u3001\u94B1\u6B3E\u3001\u4EF7\u94B1", 17204, "\uB3C8\u02D0", "\u540D\u8BCD", "shopping"],
  ["\uADF8\uB7F0\uB370", "\u53EF\u662F\u3001\u53EF\u3001\u4F46\u662F", 70717, "\uADF8\uB7F0\uB370", "\u526F\u8BCD", "grammar"],
  ["\uB0A0", "\u5929\u3001\u65E5\u3001\u767D\u5929", 62254, "\uB0A0", "\u540D\u8BCD", "time"],
  ["\uC5EC\uAE30", "\u8FD9\u91CC\u3001\u8FD9\u513F\u3001\u8FD9", 17863, "\uC5EC\uAE30", "\u4EE3\u8BCD", "conversation"],
  ["\uBAA8\uB450", "\u90FD\u3001\u5168\u3001\u4E00\u5171", 28135, "\uBAA8\uB450", "\u526F\u8BCD", "time"],
  ["\uD6C4", "\u540E\u3001\u4EE5\u540E\u3001\u4E4B\u540E\u3001\u4E8B\u540E\u3001\u8FC7\u540E", 62885, "\uD6C4\u02D0", "\u540D\u8BCD", "time"],
  ["\uC544\uBC84\uC9C0", "\u7236\u4EB2\u3001\u7238\u7238", 71343, "\uC544\uBC84\uC9C0", "\u540D\u8BCD", "people"],
  ["\uB0A8\uC790", "\u7537\u5B50\u3001\u7537\u4EBA\u3001\u7537\u5B50\u6C49", 60865, "\uB0A8\uC790", "\u540D\u8BCD", "people"],
  ["\uC5B4\uB514", "\u54EA\u91CC\u3001\u54EA\u513F\u3001\u4E00\u4E2A\u5730\u65B9", 60319, "\uC5B4\uB514", "\u4EE3\u8BCD", "conversation"],
  ["\uBAB8", "\u8EAB\u4F53\u3001\u8EAB\u5B50\u3001\u4E3B\u4F53\u3001\u8EAF\u5E72", 74138, "\uBAB8", "\u540D\u8BCD", "health"],
  ["\uC5BC\uAD74", "\u8138\u3001\u9762\u5B54\u3001\u8138\u90E8\u3001\u5BB9\u8C8C", 17183, "\uC5BC\uAD74", "\u540D\u8BCD", "health"],
  ["\uB4E4\uC5B4\uAC00\uB2E4", "\u8FDB\u3001\u8FDB\u53BB\u3001\u901A\u3001\u63A5\u4E0A", 67877, "\uB4DC\uB7EC\uAC00\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uC65C", "\u4E3A\u4EC0\u4E48", 67848, "\uC65C\u02D0", "\u526F\u8BCD", "conversation"],
  ["\uB9D0\uB2E4", "\u4E0D\u518D\u505A\u3001\u505C\u6B62\u3001\u7ED3\u679C", 72580, "\uB9D0\u02D0\uB2E4", "\u8F85\u52A9\u52A8\u8BCD", "grammar"],
  ["\uB2E4\uB974\uB2E4", "\u4E0D\u540C\u3001\u4E0D\u4E00\u81F4\u3001\u4E0E\u4F17\u4E0D\u540C\u3001\u975E\u540C\u4E00\u822C", 26824, "\uB2E4\uB974\uB2E4", "\u5F62\u5BB9\u8BCD", "feelings"],
  ["\uB9CC\uB098\uB2E4", "\u4EA4\u6C47\u3001\u89C1\u9762\u3001\u76F8\u9022", 66591, "\uB9CC\uB098\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uB0B4\uB2E4", "\u5F00\u3001\u94BB\u3001\u6253\u3001\u5212", 89906, "\uB0B4\u02D0\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uC774\uAC83", "\u8FD9\u4E2A", 44878, "\uC774\uAC77", "\u4EE3\u8BCD", "conversation"],
  ["\uC774\uBC88", "\u8FD9\u6B21\u3001\u8FD9\u56DE", 29737, "\uC774\uBC88", "\u540D\u8BCD", "time"],
  ["\uAE38", "\u8DEF\u3001\u9053\u3001\u9053\u8DEF\u3001\u822A\u8DEF", 59251, "\uAE38", "\u540D\u8BCD", "travel"],
  ["\uC0DD\uD65C", "\u751F\u6D3B", 74183, "\uC0DD\uD65C", "\u540D\u8BCD", "daily"],
  ["\uC9C0\uAE08", "\u73B0\u5728\u3001\u5F53\u524D\u3001\u773C\u4E0B", 62522, "\uC9C0\uAE08", "\u540D\u8BCD", "time"],
  ["\uC0AC\uC774", "\u95F4\u3001\u4E4B\u95F4\u3001\u95F4\u8DDD\u3001\u2026\u2026\u7684\u65F6\u5019", 61187, "\uC0AC\uC774", "\u540D\u8BCD", "travel"],
  ["\uC6B0\uB9AC\uB098\uB77C", "\u6211\u4EEC\u56FD\u5BB6\u3001\u6211\u56FD", 70403, "\uC6B0\uB9AC\uB098\uB77C", "\u540D\u8BCD", "travel"],
  ["\uCC98\uC74C", "\u7B2C\u4E00\u6B21\u3001\u521D\u6B21", 17170, "\uCC98\uC74C", "\u540D\u8BCD", "time"],
  ["\uC190", "\u624B\u3001\u624B\u6307", 17608, "\uC190", "\u540D\u8BCD", "health"],
  ["\uBA87", "\u51E0\u3001\u591A\u5C11", 66236, "\uBA77", "\u51A0\u5F62\u8BCD", "conversation"],
  ["\uADF8\uB54C", "\u90A3\u65F6\u3001\u90A3\u65F6\u5019", 29683, "\uADF8\uB54C", "\u540D\u8BCD", "time"],
  ["\uCC3E\uB2E4", "\u5BFB\u3001\u89C5\u3001\u8BBF\u3001\u5BFB\u627E\u3001\u67E5", 57320, "\uCC2F\uB530", "\u52A8\u8BCD", "actions"],
  ["\uC2DC", "\u70B9\u3001\u70B9\u949F\u3001\u65F6\u3001\u65F6\u5019", 65108, "\uC2DC", "\u4F9D\u5B58\u540D\u8BCD", "time"],
  ["\uB098\uAC00\uB2E4", "\u51FA\u3001\u51FA\u53BB\u3001\u4E0A\u3001\u4E0A\u524D", 71456, "\uB098\uAC00\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uC774\uC57C\uAE30", "\u6545\u4E8B\u3001\u804A\u5929\u3001\u8BF4\u8BDD", 60321, "\uC774\uC57C\uAE30", "\u540D\u8BCD", "conversation"],
  ["\uC0AC\uB2E4", "\u4E70\u3001\u8D2D\u4E70\u3001\u8BA4\u53EF", 49419, "\uC0AC\uB2E4", "\u52A8\u8BCD", "shopping"],
  ["\uC544\uC9C1", "\u5C1A\u672A\u3001\u8FD8\u3001\u4ECD\u7136", 71254, "\uC544\uC9C1", "\u526F\u8BCD", "time"],
  ["\uC7A1\uB2E4", "\u6293\u3001\u63EA\u3001\u6355", 70378, "\uC7A1\uB530", "\u52A8\u8BCD", "actions"],
  ["\uAC19\uC774", "\u4E00\u8D77\u3001\u4E00\u540C\u3001\u4E00\u5757\u513F\u3001\u5171\u540C", 26799, "\uAC00\uCE58", "\u526F\u8BCD", "people"],
  ["\uC120\uC0DD\uB2D8", "\u8001\u5E08\u3001\u6559\u5E08\u3001\u5148\u751F", 62818, "\uC120\uC0DD\uB2D8", "\u540D\u8BCD", "study"],
  ["\uC11C\uB2E4", "\u7AD9\u3001\u7AD9\u7ACB\u3001\u7ACB\u8D77\u6765\u3001\u7AD6\u8D77\u6765", 68756, "\uC11C\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uC5ED\uC0AC", "\u5386\u53F2", 62515, "\uC5ED\uC2F8", "\u540D\u8BCD", "study"],
  ["\uC774\uC81C", "\u73B0\u5728\u3001\u4ECA\u540E", 61172, "\uC774\uC81C", "\u526F\u8BCD", "time"],
  ["\uBB3C\uB860", "\u5F53\u7136\u3001\u4E0D\u7528\u8BF4", 62600, "\uBB3C\uB860", "\u526F\u8BCD", "grammar"],
  ["\uB3D9\uC548", "\u671F\u95F4", 70749, "\uB3D9\uC548", "\u540D\u8BCD", "time"],
  ["\uC77C\uC5B4\uB098\uB2E4", "\u8D77\u3001\u8D77\u6765\u3001\u8D77\u5E8A", 71696, "\uC774\uB7EC\uB098\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uC2DC\uC7A5", "\u5E02\u573A", 17193, "\uC2DC\u02D0\uC7A5", "\u540D\u8BCD", "shopping"],
  ["\uB123\uB2E4", "\u653E\u8FDB\u3001\u88C5\u8FDB\u3001\u653E\u5165\u3001\u52A0\u5165", 64509, "\uB108\u02D0\uD0C0", "\u52A8\u8BCD", "actions"],
  ["\uC911\uC694\uD558\uB2E4", "\u91CD\u8981", 91873, "\uC911\u02D0\uC694\uD558\uB2E4", "\u5F62\u5BB9\u8BCD", "feelings"],
  ["\uBB34\uC2A8", "\u4EC0\u4E48", 66237, "\uBB34\uC2A8", "\u51A0\u5F62\u8BCD", "conversation"],
  ["\uC5B4\uB835\uB2E4", "\u96BE\u3001\u4E0D\u5BB9\u6613\u3001\u8270\u96BE\u3001\u56F0\u96BE", 62232, "\uC5B4\uB835\uB530", "\u5F62\u5BB9\u8BCD", "feelings"],
  ["\uD798", "\u529B\u91CF\u3001\u529B\u6C14\u3001\u652F\u6301\u3001\u63F4\u52A9", 28633, "\uD798", "\u540D\u8BCD", "health"],
  ["\uB108\uBB34", "\u592A", 28183, "\uB108\uBB34", "\u526F\u8BCD", "grammar"],
  ["\uB098\uB77C", "\u56FD\u3001\u56FD\u5BB6\u3001\u4E61", 29699, "\uB098\uB77C", "\u540D\u8BCD", "travel"],
  ["\uBD80\uB974\uB2E4", "\u53EB\u3001\u70B9", 57304, "\uBD80\uB974\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uC790\uB9AC", "\u4F4D\u7F6E\u3001\u4F4D\u5B50\u3001\u5730\u65B9\u3001\u5370\u8BB0\u3001\u75A4\u75D5", 60332, "\uC790\uB9AC", "\u540D\u8BCD", "travel"],
  ["\uC8FD\uB2E4", "\u6B7B\u3001\u706D", 20851, "\uC8FD\uB530", "\u52A8\u8BCD", "daily"],
  ["\uCABD", "\u8FB9\u3001\u65B9", 58147, "\uCABD", "\u4F9D\u5B58\u540D\u8BCD", "feelings"],
  ["\uC5C4\uB9C8", "\u5988\u5988", 67098, "\uC5C4\uB9C8", "\u540D\u8BCD", "people"],
  ["\uB0B4\uB9AC\uB2E4", "\u4E0B\u3001\u843D\u3001\u5782\u4E0B\u3001\u964D\u4E34", 73353, "\uB0B4\uB9AC\uB2E4", "\u52A8\u8BCD", "nature"],
  ["\uC27D\uB2E4", "\u5BB9\u6613\u3001\u7B80\u5355\u3001\u8F7B\u6613\u3001\u5E73\u5E38", 66314, "\uC27D\u02D0\uB530", "\u5F62\u5BB9\u8BCD", "feelings"],
  ["\uD544\uC694\uD558\uB2E4", "\u5FC5\u9700\u3001\u5FC5\u8981", 46945, "\uD53C\uB8CC\uD558\uB2E4", "\u5F62\u5BB9\u8BCD", "feelings"],
  ["\uC0DD\uAE30\uB2E4", "\u6709\u3001\u51FA\u73B0\u3001\u62E5\u6709", 67898, "\uC0DD\uAE30\uB2E4", "\u52A8\u8BCD", "people"],
  ["\uC0AC\uC6A9\uD558\uB2E4", "\u4F7F\u7528\u3001\u7528\u3001\u5E94\u7528\u3001\u96C7\u4F63", 61643, "\uC0AC\u02D0\uC6A9\uD558\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uB0A8\uD3B8", "\u4E08\u592B\u3001\u8001\u516C", 31919, "\uB0A8\uD3B8", "\u540D\u8BCD", "people"],
  ["\uB4E4\uC5B4\uC624\uB2E4", "\u8FDB\u3001\u8FDB\u6765\u3001\u8FDB\u8D26", 74105, "\uB4DC\uB7EC\uC624\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uBC16", "\u5916\u3001\u5916\u8FB9\u3001\u8868\u3001\u8868\u9762", 17878, "\uBC15", "\u540D\u8BCD", "travel"],
  ["\uC791\uB2E4", "\u5C0F\u3001\u77EE\u3001\u7626", 69513, "\uC791\u02D0\uB530", "\u5F62\u5BB9\u8BCD", "feelings"],
  ["\uD0C0\uB2E4", "\u4E58\u3001\u4E58\u5750\u3001\u6CBF\u7740", 17160, "\uD0C0\uB2E4", "\u52A8\u8BCD", "travel"],
  ["\uB300\uD559", "\u5927\u5B66\u3001\u5B66\u9662", 61281, "\uB300\u02D0\uD559", "\u540D\u8BCD", "study"],
  ["\uAC00\uC6B4\uB370", "\u4E2D\u95F4\u3001\u6B63\u4E2D\u3001\u4E2D\u592E", 44486, "\uAC00\uC6B4\uB370", "\u540D\u8BCD", "travel"],
  ["\uBCF4\uB0B4\uB2E4", "\u9001\u3001\u5BC4\u3001\u6D3E\u53BB\u3001\u9001\u53BB\u3001\u6D3E\u9063", 66375, "\uBCF4\uB0B4\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uC544\uC8FC", "\u975E\u5E38\u3001\u6781\u5176\u3001\u5F88\u3001\u5B8C\u5168\u3001\u6C38\u8FDC", 72484, "\uC544\uC8FC", "\u526F\u8BCD", "grammar"],
  ["\uBC24", "\u591C\u3001\u591C\u95F4", 74178, "\uBC24", "\u540D\u8BCD", "time"],
  ["\uB192\uB2E4", "\u9AD8\u3001\u9AD8\u8FDC", 64523, "\uB189\uB530", "\u5F62\u5BB9\u8BCD", "feelings"],
  ["\uBA3C\uC800", "\u5148", 54840, "\uBA3C\uC800", "\u526F\u8BCD", "time"],
  ["\uB2E4\uB2C8\uB2E4", "\u5E38\u53BB\u3001\u987A\u4FBF\u53BB\u3001\u53BB\u4E00\u8D9F", 29702, "\uB2E4\uB2C8\uB2E4", "\u52A8\u8BCD", "daily"],
  ["\uC5BC\uB9C8\uB098", "\u591A\u4E48\u3001\u591A\u5C11", 67316, "\uC5BC\uB9C8\uB098", "\u526F\u8BCD", "time"],
  ["\uC5F4\uB2E4", "\u5F00\u3001\u53EC\u5F00\u3001\u4E3E\u884C", 66574, "\uC5F4\u02D0\uB2E4", "\u52A8\u8BCD", "daily"],
  ["\uBA38\uB9AC", "\u5934\u3001\u5934\u8111\u3001\u8111\u5B50", 66234, "\uBA38\uB9AC", "\u540D\u8BCD", "health"],
  ["\uBB3B\uB2E4", "\u95EE\u3001\u8FFD\u7A76", 69471, "\uBB3B\u02D0\uB530", "\u52A8\u8BCD", "conversation"],
  ["\uAC70\uAE30", "\u90A3\u513F\u3001\u90A3\u8FB9\u3001\u90A3\u91CC", 62258, "\uAC70\uAE30", "\u4EE3\u8BCD", "conversation"],
  ["\uC544\uB4E4", "\u513F\u5B50", 20240, "\uC544\uB4E4", "\u540D\u8BCD", "people"],
  ["\uC544", "\u54A6\u3001\u54C7", 16247, "\uC544", "\u611F\u53F9\u8BCD", "feelings"],
  ["\uAE30\uB2E4\uB9AC\uB2E4", "\u7B49\u3001\u7B49\u5F85", 62264, "\uAE30\uB2E4\uB9AC\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uBD84", "\u4F4D", 27780, "\uBD84", "\u4F9D\u5B58\u540D\u8BCD", "time"],
  ["\uACE7", "\u9A6C\u4E0A\u3001\u5C31\u3001\u5373\u5C06", 26802, "\uACE7", "\u526F\u8BCD", "time"],
  ["\uC624\uB298", "\u4ECA\u5929\u3001\u4ECA\u65E5\u3001\u73B0\u5728", 68206, "\uC624\uB298", "\u540D\u8BCD", "time"],
  ["\uC11C\uB85C", "\u4E92\u76F8\u3001\u76F8\u4E92\u3001\u5F7C\u6B64", 66374, "\uC11C\uB85C", "\u526F\u8BCD", "people"],
  ["\uC774\uAC70", "\u8FD9\u4E2A", 71128, "\uC774\uAC70", "\u4EE3\u8BCD", "conversation"],
  ["\uBC29", "\u623F\u95F4", 29724, "\uBC29", "\u540D\u8BCD", "daily"],
  ["\uC544\uCE68", "\u65E9\u4E0A\u3001\u65E9\u6668\u3001\u65E9\u996D\u3001\u65E9\u9910", 27368, "\uC544\uCE68", "\u540D\u8BCD", "time"],
  ["\uC6C3\uB2E4", "\u7B11\u3001\u53D1\u7B11", 71461, "\uC6B7\u02D0\uB530", "\u52A8\u8BCD", "actions"],
  ["\uB5A0\uB098\uB2E4", "\u53BB\u5F80\u3001\u524D\u5F80\u3001\u79BB\u5F00\u3001\u79BB\u53BB", 53746, "\uB5A0\uB098\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uADF8\uB798", "\u597D\u5427\u3001\u662F\u3001\u771F\u7684", 27656, "\uADF8\uB798", "\u611F\u53F9\u8BCD", "feelings"],
  ["\uC544\uB984\uB2F5\uB2E4", "\u7F8E\u4E3D\u3001\u6F02\u4EAE\u3001\u7F8E\u597D", 71290, "\uC544\uB984\uB2F5\uB530", "\u5F62\u5BB9\u8BCD", "feelings"],
  ["\uB05D", "\u5C3D\u5934\u3001\u6700\u540E\u3001\u7EC8\u3001\u5934\u3001\u7AEF", 48072, "\uB04B", "\u540D\u8BCD", "time"],
  ["\uC785", "\u5634\u3001\u53E3\u3001\u5634\u5507", 62276, "\uC785", "\u540D\u8BCD", "health"],
  ["\uD544\uC694", "\u5FC5\u8981\u3001\u9700\u8981", 72405, "\uD53C\uB8CC", "\u540D\u8BCD", "feelings"],
  ["\uD558\uB298", "\u5929\u7A7A\u3001\u4E0A\u5E1D", 20311, "\uD558\uB298", "\u540D\u8BCD", "nature"],
  ["\uC815\uB9D0", "\u771F\u7684", 61174, "\uC815\u02D0\uB9D0", "\u526F\u8BCD", "grammar"],
  ["\uC785\uB2E4", "\u7A7F\u3001\u906D\u53D7\u3001\u8D1F", 17174, "\uC785\uB530", "\u52A8\u8BCD", "shopping"],
  ["\uB124", "\u662F\u3001\u662F\u7684\u3001\u54CE\u3001\u884C", 17294, "\uB124", "\u611F\u53F9\u8BCD", "feelings"],
  ["\uADF8\uB9BC", "\u753B\u513F\u3001\u7ED8\u753B\u3001\u753B\u4F5C\u3001\u56FE\u753B", 29687, "\uADF8\u02D0\uB9BC", "\u540D\u8BCD", "leisure"],
  ["\uB9C8\uC2DC\uB2E4", "\u559D\u3001\u996E\u3001\u5438\u3001\u547C\u5438", 64682, "\uB9C8\uC2DC\uB2E4", "\u52A8\u8BCD", "food"],
  ["\uCE58\uB2E4", "\u6253\u3001\u6572\u3001\u51FB\u3001\u62CD\u6253\u3001\u9F13", 57323, "\uCE58\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uD63C\uC790", "\u72EC\u81EA\u3001\u5355\u72EC", 30207, "\uD63C\uC790", "\u540D\u8BCD", "people"],
  ["\uAD50\uC218", "\u6559\u6388\u3001\u6559\u5B66\u3001\u8BB2\u6388", 31684, "\uAD50\u02D0\uC218", "\u540D\u8BCD", "study"],
  ["\uC220", "\u9152", 65157, "\uC220", "\u540D\u8BCD", "food"],
  ["\uB05D\uB098\uB2E4", "\u7ED3\u675F\u3001\u5B8C\u6210\u3001\u5B8C", 34734, "\uB048\uB098\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uB3CC\uC544\uC624\uB2E4", "\u56DE\u3001\u56DE\u6765\u3001\u5F52\u6765\u3001\u8F6E\u5230", 66268, "\uB3C4\uB77C\uC624\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uC544\uBE60", "\u7238\u7238", 26148, "\uC544\uBE60", "\u540D\u8BCD", "people"],
  ["\uAC00\uC2B4", "\u80F8\u3001\u80F8\u90E8\u3001\u80F8\u524D", 62908, "\uAC00\uC2B4", "\u540D\u8BCD", "health"],
  ["\uAE38\uB2E4", "\u957F\u3001\u4E45", 26808, "\uAE38\u02D0\uB2E4", "\u5F62\u5BB9\u8BCD", "feelings"],
  ["\uB9DB", "\u5473\u3001\u5473\u9053\u3001\u6C14\u606F\u3001\u6C14\u6C1B\u3001\u6ECB\u5473", 66228, "\uB9CF", "\u540D\u8BCD", "food"],
  ["\uB9E4\uC6B0", "\u975E\u5E38\u3001\u6781\u5176\u3001\u5F88", 61510, "\uB9E4\uC6B0", "\u526F\u8BCD", "grammar"],
  ["\uC624\uB974\uB2E4", "\u4E0A\u3001\u767B\u3001\u6500\u767B\u3001\u767B\u4E0A\u3001\u5347\u8FC1", 69518, "\uC624\uB974\uB2E4", "\u52A8\u8BCD", "grammar"],
  ["\uC74C\uC2DD", "\u996E\u98DF\u3001\u996D\u83DC\u3001\u98DF\u7269\u3001\u98DF\u54C1", 71114, "\uC74C\u02D0\uC2DD", "\u540D\u8BCD", "food"],
  ["\uAF2D", "\u4E00\u5B9A\u3001\u5FC5\u5B9A\u3001\u51C6\u3001\u6574", 48064, "\uAF2D", "\u526F\u8BCD", "grammar"],
  ["\uC694\uC998", "\u6700\u8FD1\u3001\u8FD1\u6765\u3001\u8FD9\u9635\u5B50", 20250, "\uC694\uC998", "\u540D\u8BCD", "time"],
  ["\uACC4\uD68D", "\u8BA1\u5212\u3001\u7B79\u5212", 23324, "\uACC4\u02D0\uD68D / \uAC8C\u02D0\uD6FD", "\u540D\u8BCD", "feelings"],
  ["\uC5BC\uB9C8", "\u591A\u5C11", 29750, "\uC5BC\uB9C8", "\u540D\u8BCD", "conversation"],
  ["\uACC4\uC18D", "\u7EE7\u7EED\u3001\u6301\u7EED\u3001\u63A5\u7740\u8FDB\u884C", 17695, "\uACC4\u02D0\uC18D / \uAC8C\u02D0\uC18D", "\u526F\u8BCD", "time"],
  ["\uC544\uB0B4", "\u59BB\u5B50\u3001\u7231\u4EBA\u3001\u8001\u5A46", 30196, "\uC544\uB0B4", "\u540D\u8BCD", "people"],
  ["\uC138", "\u4E09", 17194, "\uC138\u02D0", "\u51A0\u5F62\u8BCD", "time"],
  ["\uB193\uB2E4", "\u677E\u3001\u677E\u5F00\u3001\u505C\u6B62\u3001\u505C\u4E0B\u3001\u653E\u5F03", 89534, "\uB178\uD0C0", "\u52A8\u8BCD", "actions"],
  ["\uCC28", "\u8336\u3001\u8336\u6C34", 61117, "\uCC28", "\u540D\u8BCD", "food"],
  ["\uB180\uB2E4", "\u73A9\u800D\u3001\u73A9\u4E50\u3001\u8D4B\u95F2\u3001\u8D4B\u95F2\u5728\u5BB6\u3001\u5931\u4E1A", 88353, "\uB180\u02D0\uB2E4", "\u52A8\u8BCD", "leisure"],
  ["\uB3C4\uC2DC", "\u90FD\u5E02\u3001\u57CE\u5E02", 70743, "\uB3C4\uC2DC", "\u540D\u8BCD", "travel"],
  ["\uB098\uC774", "\u5E74\u9F84\u3001\u5E74\u7EAA\u3001\u5C81\u6570", 60486, "\uB098\uC774", "\u540D\u8BCD", "time"],
  ["\uBC14\uAFB8\uB2E4", "\u6362\u3001\u66F4\u6362\u3001\u8C03\u6362\u3001\u7FFB\u8BD1", 17198, "\uBC14\uAFB8\uB2E4", "\u52A8\u8BCD", "conversation"],
  ["\uC88B\uC544\uD558\uB2E4", "\u559C\u6B22\u3001\u7231\u5403\u3001\u7231\u559D", 27929, "\uC870\u02D0\uC544\uD558\uB2E4", "\u52A8\u8BCD", "feelings"],
  ["\uADF8\uB9AC\uB2E4", "\u753B\u3001\u63CF\u5199\u3001\u63CF\u7ED8", 57277, "\uADF8\u02D0\uB9AC\uB2E4", "\u52A8\u8BCD", "leisure"],
  ["\uBC30\uC6B0\uB2E4", "\u5B66\u3001\u5B66\u4E60", 62088, "\uBC30\uC6B0\uB2E4", "\u52A8\u8BCD", "study"],
  ["\uC606", "\u65C1\u3001\u65C1\u8FB9\u3001\u9644\u8FD1", 20243, "\uC5FD", "\u540D\u8BCD", "travel"],
  ["\uC5B4", "\u54A6\u3001\u54C7", 26153, "\uC5B4", "\u611F\u53F9\u8BCD", "feelings"],
  ["\uC544\uB798", "\u4E0B\u3001\u4E0B\u9762\u3001\u4F4E\u3001\u5C0F", 71288, "\uC544\uB798", "\u540D\u8BCD", "travel"],
  ["\uADF8\uB7FC", "\u90A3\u4E48\u3001\u90A3\u6837\u7684\u8BDD\u3001\u65E2\u7136\u90A3\u6837", 60346, "\uADF8\uB7FC", "\u526F\u8BCD", "grammar"],
  ["\uBC30", "\u809A\u5B50\u3001\u8179\u90E8", 20211, "\uBC30", "\u540D\u8BCD", "health"],
  ["\uC0B0", "\u5C71", 20954, "\uC0B0", "\u540D\u8BCD", "nature"],
  ["\uC0C8", "\u65B0\u7684", 17884, "\uC0C8", "\u51A0\u5F62\u8BCD", "feelings"],
  ["\uD558\uC9C0\uB9CC", "\u53EF\u662F\u3001\u4F46\u662F", 72412, "\uD558\uC9C0\uB9CC", "\u526F\u8BCD", "grammar"],
  ["\uBB38", "\u95E8\u3001\u8DEF\u3001\u6E20\u9053\u3001\u9014\u5F84", 43832, "\uBB38", "\u540D\u8BCD", "daily"],
  ["\uADF8\uB3D9\uC548", "\u8FD1\u6765\u3001\u8FD9\u6BB5\u65F6\u95F4", 60236, "\uADF8\uB3D9\uC548", "\u540D\u8BCD", "time"],
  ["\uAC11\uC790\uAE30", "\u7A81\u7136\u3001\u5FFD\u7136\u3001\u731B\u5730\u3001\u4E00\u4E0B\u5B50", 26797, "\uAC11\uC9DC\uAE30", "\u526F\u8BCD", "people"],
  ["\uBC14\uB78C", "\u98CE\u3001\u6C14", 85627, "\uBC14\uB78C", "\u540D\u8BCD", "nature"],
  ["\uC798\uD558\uB2E4", "\u597D\u3001\u68D2", 70073, "\uC798\uD558\uB2E4", "\u52A8\u8BCD", "feelings"],
  ["\uD798\uB4E4\uB2E4", "\u7D2F\u3001\u8D39\u529B\u3001\u8D39\u52B2\u3001\u8F9B\u82E6\u3001\u7528\u529B", 91737, "\uD798\uB4E4\uB2E4", "\u5F62\u5BB9\u8BCD", "feelings"],
  ["\uACF5\uBD80", "\u5B66\u4E60\u3001\u8BFB\u4E66", 36672, "\uACF5\uBD80", "\u540D\u8BCD", "study"],
  ["\uC5B8\uB2C8", "\u59D0\u59D0\u3001\u5927\u59D0", 31971, "\uC5B8\uB2C8", "\u540D\u8BCD", "people"],
  ["\uBD88", "\u706B\u3001\u706B\u707E", 61154, "\uBD88", "\u540D\u8BCD", "daily"],
  ["\uD559\uB144", "\u5B66\u5E74\u3001\u5E74\u7EA7", 31671, "\uD56D\uB144", "\u540D\u8BCD", "time"],
  ["\uC2E0\uBB38", "\u62A5\u7EB8", 65337, "\uC2E0\uBB38", "\u540D\u8BCD", "conversation"],
  ["\uC774\uD574\uD558\uB2E4", "\u7406\u89E3\u3001\u9886\u609F", 69534, "\uC774\u02D0\uD574\uD558\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uB3CC\uC544\uAC00\uB2E4", "\u8F6C\u3001\u8F6C\u52A8\u3001\u53D8\u6210", 74103, "\uB3C4\uB77C\uAC00\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uAE30\uBD84", "\u5FC3\u60C5\u3001\u6C14\u6C1B", 20192, "\uAE30\uBD84", "\u540D\u8BCD", "feelings"],
  ["\uAFC8", "\u68A6\u3001\u68A6\u60F3", 57279, "\uAFC8", "\u540D\u8BCD", "daily"],
  ["\uD560\uBA38\uB2C8", "\u5976\u5976\u3001\u59E5\u59E5", 27375, "\uD560\uBA38\uB2C8", "\u540D\u8BCD", "people"],
  ["\uD68C\uC758", "\u4F1A\u3001\u4F1A\u8BAE", 73244, "\uD68C\u02D0\uC758 / \uD6FC\u02D0\uC774", "\u540D\u8BCD", "study"],
  ["\uC774\uC57C\uAE30\uD558\uB2E4", "\u8C08\u5230\u3001\u8C08\u53CA\u3001\u804A\u5929\u3001\u8C08\u8BDD", 17179, "\uC774\uC57C\uAE30\uD558\uB2E4", "\u52A8\u8BCD", "conversation"],
  ["\uC790\uB2E4", "\u7761\u3001\u7761\u89C9\u3001\u505C\u3001\u505C\u6B62", 69511, "\uC790\uB2E4", "\u52A8\u8BCD", "daily"],
  ["\uAC77\uB2E4", "\u8D70\u3001\u884C\u8D70\u3001\u6B65\u884C\u3001\u8D70\u4E0A", 29667, "\uAC77\u02D0\uB530", "\u52A8\u8BCD", "actions"],
  ["\uC774\uB54C", "\u8FD9\u65F6\u3001\u6B64\u65F6", 71134, "\uC774\uB54C", "\u540D\u8BCD", "time"],
  ["\uBB3C\uAC74", "\u4E1C\u897F\u3001\u7269\u54C1\u3001\u7269\u4EF6\u3001\u4EBA\u7269", 66247, "\uBB3C\uAC74", "\u540D\u8BCD", "shopping"],
  ["\uBC1C", "\u8DB3\u3001\u811A\u3001\u5668\u5177\u7684\u811A", 67886, "\uBC1C", "\u540D\u8BCD", "health"],
  ["\uBE68\uB9AC", "\u5FEB\u3001\u8D76\u5FEB", 57305, "\uBE68\uB9AC", "\u526F\u8BCD", "feelings"],
  ["\uC2DC\uC791\uB418\uB2E4", "\u88AB\u5F00\u59CB\u3001\u5F00\u59CB", 66566, "\uC2DC\u02D0\uC791\uB664\uB2E4 / \uC2DC\u02D0\uC791\uB6D4\uB2E4", "\u52A8\u8BCD", "time"],
  ["\uB458", "\u4E8C", 34869, "\uB458\u02D0", "\u6570\u8BCD", "time"],
  ["\uC124\uBA85\uD558\uB2E4", "\u8BF4\u660E", 65117, "\uC124\uBA85\uD558\uB2E4", "\u52A8\u8BCD", "conversation"],
  ["\uC0B4", "\u5C81", 67887, "\uC0B4", "\u4F9D\u5B58\u540D\u8BCD", "time"],
  ["\uC74C\uC545", "\u97F3\u4E50", 71115, "\uC73C\uB9C9", "\u540D\u8BCD", "leisure"],
  ["\uC544\uD504\uB2E4", "\u75BC\u3001\u75DB\u3001\u4E0D\u8212\u670D", 62239, "\uC544\uD504\uB2E4", "\u5F62\u5BB9\u8BCD", "feelings"],
  ["\uC801\uB2E4", "\u5C11\u3001\u5C0F\u3001\u6B20\u7F3A", 62051, "\uC801\u02D0\uB530", "\u5F62\u5BB9\u8BCD", "grammar"],
  ["\uBE44", "\u96E8", 36681, "\uBE44", "\u540D\u8BCD", "nature"],
  ["\uACE0\uD5A5", "\u6545\u4E61\u3001\u5BB6\u4E61\u3001\u5BB6\u56ED", 27364, "\uACE0\uD5A5", "\u540D\u8BCD", "travel"],
  ["\uB180\uB77C\uB2E4", "\u60CA\u5413\u3001\u5403\u60CA\u3001\u60CA\u5947\u3001\u60CA\u8BB6", 61607, "\uB180\u02D0\uB77C\uB2E4", "\u52A8\u8BCD", "feelings"],
  ["\uC6B8\uB2E4", "\u54ED\u3001\u54ED\u6CE3\u3001\u557C\u3001\u9E23\u3001\u568E\u53EB", 69523, "\uC6B8\u02D0\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uC740\uD589", "\u94F6\u884C\u3001\u5E93", 71109, "\uC740\uD589", "\u540D\u8BCD", "shopping"],
  ["\uC9C0\uB0B4\uB2E4", "\u5EA6\u65E5\u3001\u751F\u6D3B\u3001\u76F8\u5904\u3001\u4EA4\u5F80", 17173, "\uC9C0\u02D0\uB0B4\uB2E4", "\u52A8\u8BCD", "daily"],
  ["\uACB0\uD63C", "\u7ED3\u5A5A", 31665, "\uACB0\uD63C", "\u540D\u8BCD", "people"],
  ["\uB3D9\uC0DD", "\u5F1F\u5F1F\u3001\u59B9\u59B9", 70748, "\uB3D9\uC0DD", "\u540D\u8BCD", "people"],
  ["\uC608", "\u662F\u3001\u5509\u3001\u884C", 73966, "\uC608\u02D0", "\u611F\u53F9\u8BCD", "feelings"],
  ["\uC624\uD6C4", "\u4E0B\u5348\u3001\u5348\u540E\u3001\u540E\u534A\u5929\u3001\u540E\u534A\u54CD", 67457, "\uC624\u02D0\uD6C4", "\u540D\u8BCD", "time"],
  ["\uBE60\uB974\uB2E4", "\u5FEB\u3001\u8FC5\u901F\u3001\u5FEB\u901F", 68755, "\uBE60\uB974\uB2E4", "\u5F62\u5BB9\u8BCD", "feelings"],
  ["\uC544\uAE30", "\u5C0F\u5B69\u3001\u5A74\u513F\u3001\u5B9D\u5B9D\u3001\u4E56\u4E56", 20235, "\uC544\uAE30", "\u540D\u8BCD", "people"],
  ["\uC544\uC800\uC528", "\u53D4\u53D4\u3001\u53D4\u7236\u3001\u5927\u53D4", 26237, "\uC544\uC800\uC528", "\u540D\u8BCD", "people"],
  ["\uC61B\uB0A0", "\u53E4\u3001\u53E4\u4EE3\u3001\u8FC7\u53BB\u3001\u6614\u65E5", 57273, "\uC60C\u02D0\uB0A0", "\u540D\u8BCD", "time"],
  ["\uC774\uACF3", "\u8FD9\u91CC\u3001\u8FD9\u513F\u3001\u8FD9", 71130, "\uC774\uACE7", "\u4EE3\u8BCD", "conversation"],
  ["\uB538", "\u5973\u513F", 30210, "\uB538", "\u540D\u8BCD", "people"],
  ["\uB9C8\uC9C0\uB9C9", "\u6700\u540E\u3001\u6700\u7EC8\u3001\u672B\u4E86", 28843, "\uB9C8\uC9C0\uB9C9", "\u540D\u8BCD", "time"],
  ["\uBCD1\uC6D0", "\u533B\u9662", 62271, "\uBCD1\u02D0\uC6D0", "\u540D\u8BCD", "health"],
  ["\uACBD\uCC30", "\u8B66\u65B9\u3001\u8B66\u5BDF\u5F53\u5C40\u3001\u8B66\u5BDF", 25949, "\uACBD\u02D0\uCC30", "\u540D\u8BCD", "travel"],
  ["\uC800\uB141", "\u508D\u665A\u3001\u665A\u996D\u3001\u665A\u9910", 71220, "\uC800\uB141", "\u540D\u8BCD", "time"],
  ["\uADF8\uB7EC\uBA74", "\u90A3\u4E48\u3001\u90A3\u6837\u7684\u8BDD", 58276, "\uADF8\uB7EC\uBA74", "\u526F\u8BCD", "grammar"],
  ["\uB113\uB2E4", "\u5BBD\u655E\u3001\u5BBD\u9614\u3001\u5BBD\u5E7F\u3001\u5BBD", 64511, "\uB110\uB530", "\u5F62\u5BB9\u8BCD", "feelings"],
  ["\uC2DC\uD5D8", "\u8003\u8BD5\u3001\u6D4B\u8BD5", 20233, "\uC2DC\uD5D8", "\u540D\u8BCD", "study"],
  ["\uC7A0", "\u89C9\u3001\u7761\u7720\u3001\u7761", 70078, "\uC7A0", "\u540D\u8BCD", "daily"],
  ["\uAC74\uAC15", "\u5065\u5EB7", 36670, "\uAC74\u02D0\uAC15", "\u540D\u8BCD", "health"],
  ["\uAC00\uAE5D\uB2E4", "\u8FD1\u3001\u4EB2\u8FD1\u3001\u5BC6\u5207", 65200, "\uAC00\uAE5D\uB530", "\u5F62\u5BB9\u8BCD", "feelings"],
  ["\uAC74\uBB3C", "\u5EFA\u7B51\u3001\u5EFA\u7B51\u7269", 28029, "\uAC74\u02D0\uBB3C", "\u540D\u8BCD", "daily"],
  ["\uC678\uAD6D", "\u5916\u56FD", 68121, "\uC678\u02D0\uAD6D / \uC6E8\u02D0\uAD6D", "\u540D\u8BCD", "travel"],
  ["\uBC11", "\u4E0B\u9762\u3001\u5E95\u4E0B\u3001\u5C0F", 66592, "\uBBFF", "\u540D\u8BCD", "travel"],
  ["\uC5B4\uB978", "\u6210\u5E74\u4EBA\u3001\u5927\u4EBA\u3001\u957F\u8F88\u3001\u957F\u8005", 72574, "\uC5B4\u02D0\uB978", "\u540D\u8BCD", "people"],
  ["\uD314\uB2E4", "\u5356\u3001\u51FA\u552E", 71482, "\uD314\uB2E4", "\u52A8\u8BCD", "shopping"],
  ["\uC5F4\uC2EC\uD788", "\u8BA4\u771F\u5730", 67512, "\uC5F4\uC538\uD788", "\u526F\u8BCD", "study"],
  ["\uC77C\uD558\uB2E4", "\u505A\u4E8B\u3001\u5DE5\u4F5C", 57309, "\uC77C\u02D0\uD558\uB2E4", "\u52A8\u8BCD", "daily"],
  ["\uC870\uAE08", "\u4E00\u70B9\u70B9\u3001\u7A0D\u5FAE\u3001\u7565\u5FAE\u3001\u7247\u523B\u3001\u4E00\u4F1A\u513F", 61176, "\uC870\uAE08", "\u540D\u8BCD", "time"],
  ["\uC62C\uB77C\uAC00\uB2E4", "\u4E0A\u3001\u4E0A\u53BB\u3001\u4E0A\u4EAC\u3001\u8FDB\u4EAC", 89867, "\uC62C\uB77C\uAC00\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uADF8\uB0A0", "\u90A3\u5929\u3001\u90A3\u65E5", 36674, "\uADF8\uB0A0", "\u540D\u8BCD", "time"],
  ["\uC790\uC8FC", "\u5E38\u5E38\u3001\u7ECF\u5E38", 71199, "\uC790\uC8FC", "\u526F\u8BCD", "time"],
  ["\uB2F4\uBC30", "\u70DF\u8349\u3001\u70DF\u3001\u9999\u70DF", 63662, "\uB2F4\u02D0\uBC30", "\u540D\u8BCD", "food"],
  ["\uD560\uC544\uBC84\uC9C0", "\u7237\u7237\u3001\u59E5\u7237", 74121, "\uD558\uB77C\uBC84\uC9C0", "\u540D\u8BCD", "people"],
  ["\uD0DC\uC5B4\uB098\uB2E4", "\u8BDE\u751F\u3001\u51FA\u751F\u3001\u964D\u751F", 72180, "\uD0DC\uC5B4\uB098\uB2E4", "\u52A8\u8BCD", "daily"],
  ["\uBC8C\uC368", "\u5DF2\u7ECF\u3001\u65E9\u5C31\u3001\u65E9\u5DF2", 58977, "\uBC8C\uC368", "\u526F\u8BCD", "time"],
  ["\uD658\uC790", "\u60A3\u8005\u3001\u75C5\u4EBA", 31669, "\uD658\u02D0\uC790", "\u540D\u8BCD", "health"],
  ["\uC7AC\uBBF8\uC788\uB2E4", "\u6709\u8DA3\u3001\u6709\u610F\u601D", 71212, "\uC7AC\uBBF8\uC77B\uB530", "\u5F62\u5BB9\u8BCD", "feelings"],
  ["\uAC00\uB974\uCE58\uB2E4", "\u6559\u3001\u6559\u6388\u3001\u4F20\u6388\u3001\u6307\u6B63\u3001\u6559\u5BFC", 62255, "\uAC00\uB974\uCE58\uB2E4", "\u52A8\u8BCD", "study"],
  ["\uB300\uD654", "\u804A\u5929\u3001\u5BF9\u8BDD", 64562, "\uB300\u02D0\uD654", "\u540D\u8BCD", "conversation"],
  ["\uC62C\uD574", "\u4ECA\u5E74", 67842, "\uC62C\uD574", "\u540D\u8BCD", "time"],
  ["\uD615", "\u54E5\u3001\u54E5\u54E5", 20286, "\uD615", "\u540D\u8BCD", "people"],
  ["\uBA40\uB2E4", "\u8FDC\u3001\u4E45\u3001\u4E45\u8FDC", 26833, "\uBA40\u02D0\uB2E4", "\u5F62\u5BB9\u8BCD", "feelings"],
  ["\uC7A0\uC2DC", "\u6682\u65F6\u3001\u4E00\u4F1A\u513F", 26895, "\uC7A0\u02D0\uC2DC", "\u526F\u8BCD", "time"],
  ["\uC0AC\uC9C4", "\u7167\u7247\u3001\u76F8\u7247", 28030, "\uC0AC\uC9C4", "\u540D\u8BCD", "leisure"],
  ["\uC81C\uC77C", "\u7B2C\u4E00", 58278, "\uC81C\u02D0\uC77C", "\u540D\u8BCD", "grammar"],
  ["\uC544\uB9C8", "\u4E5F\u8BB8", 71248, "\uC544\uB9C8", "\u526F\u8BCD", "grammar"],
  ["\uC598\uAE30\uD558\uB2E4", "\u8BF4\u3001\u8BB2\u3001\u8BF4\u8BDD\u3001\u804A\u5929", 74202, "\uC598\u02D0\uAE30\uD558\uB2E4", "\u52A8\u8BCD", "conversation"],
  ["\uB2E4\uB9AC", "\u817F\u3001\u4E0B\u80A2\u3001\u817F\u513F", 62840, "\uB2E4\uB9AC", "\u540D\u8BCD", "health"],
  ["\uC544\uBB34", "\u4EFB\u4F55\u3001\u4EC0\u4E48", 71327, "\uC544\u02D0\uBB34", "\u51A0\u5F62\u8BCD", "conversation"],
  ["\uD56D\uC0C1", "\u603B\u3001\u603B\u662F\u3001\u8001\u3001\u8001\u662F\u3001\u7ECF\u5E38", 83162, "\uD56D\uC0C1", "\u526F\u8BCD", "time"],
  ["\uD574", "\u592A\u9633\u3001\u5E74", 72468, "\uD574", "\u540D\u8BCD", "nature"],
  ["\uC783\uB2E4", "\u4E22\u3001\u4E22\u5931\u3001\u9057\u5931\u3001\u5931\u53BB", 17177, "\uC77C\uD0C0", "\u52A8\u8BCD", "daily"],
  ["\uBE44\uC2B7\uD558\uB2E4", "\u7C7B\u4F3C\u3001\u76F8\u4F3C\u3001\u76F8\u8FD1\u3001\u597D\u50CF\u3001\u4EFF\u4F5B", 65864, "\uBE44\uC2A4\uD0C0\uB2E4", "\u5F62\u5BB9\u8BCD", "feelings"],
  ["\uC0AC\uB791\uD558\uB2E4", "\u7231", 62743, "\uC0AC\uB791\uD558\uB2E4", "\u52A8\u8BCD", "feelings"],
  ["\uC5EC\uB984", "\u590F\u3001\u590F\u5929\u3001\u590F\u5B63", 67701, "\uC5EC\uB984", "\u540D\u8BCD", "time"],
  ["\uC2EB\uB2E4", "\u8BA8\u538C\u3001\u4E0D\u613F\u610F\u3001\u4E0D\u60F3", 57271, "\uC2E4\uD0C0", "\u5F62\u5BB9\u8BCD", "feelings"],
  ["\uADF8\uB7EC\uB2C8\uAE4C", "\u56E0\u6B64\u3001\u6240\u4EE5\u3001\u600E\u4E48\u8BF4\u5462", 58609, "\uADF8\uB7EC\uB2C8\uAE4C", "\u526F\u8BCD", "grammar"],
  ["\uC5B8\uC81C\uB098", "\u4E00\u76F4\u3001\u603B\u662F\u3001\u4F55\u65F6", 67285, "\uC5B8\u02D0\uC81C\uB098", "\u526F\u8BCD", "time"],
  ["\uC790\uB3D9\uCC28", "\u6C7D\u8F66", 70799, "\uC790\uB3D9\uCC28", "\u540D\u8BCD", "travel"],
  ["\uAC1C\uC6D4", "\u4E2A\u6708", 17304, "\uAC1C\uC6D4", "\u4F9D\u5B58\u540D\u8BCD", "time"],
  ["\uC5B4\uB9B0\uC774", "\u5C0F\u5B69\u3001\u513F\u7AE5", 36698, "\uC5B4\uB9AC\uB2C8", "\u540D\u8BCD", "people"],
  ["\uACF5\uBD80\uD558\uB2E4", "\u5B66\u4E60\u3001\u8BFB\u4E66", 23394, "\uACF5\uBD80\uD558\uB2E4", "\u52A8\u8BCD", "study"],
  ["\uB2E6\uB2E4", "\u64E6\u3001\u62ED\u3001\u5237", 60316, "\uB2E5\uB530", "\u52A8\u8BCD", "daily"],
  ["\uB9D0\uC500", "\u8BDD", 27365, "\uB9D0\u02D0\uC500", "\u540D\u8BCD", "conversation"],
  ["\uB208\uBB3C", "\u773C\u6CEA\u3001\u6CEA\u6C34", 55290, "\uB208\uBB3C", "\u540D\u8BCD", "health"],
  ["\uC544\uB2C8", "\u4E0D\u3001\u6CA1\u3001\u4E0D\u662F", 65980, "\uC544\uB2C8", "\u526F\u8BCD", "conversation"],
  ["\uC8FC\uC778", "\u4E3B\u4EBA\u3001\u7269\u4E3B\u3001\u4E3B\u4EBA\u516C", 62520, "\uC8FC\uC778", "\u540D\u8BCD", "shopping"],
  ["\uBC18", "\u4E00\u534A\u3001\u534A", 57623, "\uBC18\u02D0", "\u540D\u8BCD", "time"],
  ["\uC5B4\uB5A0\uD558\uB2E4", "\u600E\u4E48\u6837", 72244, "\uC5B4\uB5A0\uD558\uB2E4", "\u5F62\u5BB9\u8BCD", "conversation"],
  ["\uAC00\uB054", "\u5076\u5C14\u3001\u6709\u65F6\u3001\u65F6\u800C\u3001\u95F4\u6216", 65204, "\uAC00\uB054", "\u526F\u8BCD", "time"],
  ["\uC9E7\uB2E4", "\u77ED", 71363, "\uC9E4\uB530", "\u5F62\u5BB9\u8BCD", "feelings"],
  ["\uACE0\uB9D9\uB2E4", "\u611F\u8C22\u3001\u611F\u6FC0", 20041, "\uACE0\u02D0\uB9D9\uB530", "\u5F62\u5BB9\u8BCD", "feelings"],
  ["\uADF8\uACF3", "\u90A3\u513F\u3001\u90A3\u8FB9\u3001\u90A3\u91CC", 17207, "\uADF8\uACE7", "\u4EE3\u8BCD", "conversation"],
  ["\uBC14\uC058\uB2E4", "\u5FD9\u3001\u5FD9\u788C\u3001\u7D27\u5F20\u3001\u5306\u5FD9\u3001\u6025\u5FD9", 66248, "\uBC14\uC058\uB2E4", "\u5F62\u5BB9\u8BCD", "people"],
  ["\uB098\uC058\uB2E4", "\u4E0D\u826F\u3001\u574F\u3001\u7CDF\u7CD5\u3001\u4E0D\u597D", 26816, "\uB098\uC058\uB2E4", "\u5F62\u5BB9\u8BCD", "feelings"],
  ["\uC794", "\u676F\u3001\u676F\u5B50\u3001\u9152\u676F", 17371, "\uC794", "\u540D\u8BCD", "time"],
  ["\uC5B8\uC81C", "\u4EC0\u4E48\u65F6\u5019\u3001\u54EA\u5929\u3001\u54EA\u4F1A\u513F", 17856, "\uC5B8\u02D0\uC81C", "\u526F\u8BCD", "conversation"],
  ["\uB0B4\uB824\uC624\uB2E4", "\u4E0B\u6765\u3001\u4E0B\u3001\u56DE", 64559, "\uB0B4\uB824\uC624\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uC190\uB2D8", "\u5BA2\u3001\u5BA2\u4EBA\u3001\u987E\u5BA2", 71279, "\uC190\uB2D8", "\u540D\u8BCD", "shopping"],
  ["\uC218\uC5C5", "\u6388\u8BFE\u3001\u8BB2\u8BFE", 64597, "\uC218\uC5C5", "\u540D\u8BCD", "study"],
  ["\uACA8\uC6B8", "\u51AC\u5929\u3001\u51AC\u5B63", 64367, "\uACA8\uC6B8", "\u540D\u8BCD", "time"],
  ["\uCE35", "\u5C42", 20264, "\uCE35", "\u540D\u8BCD", "daily"],
  ["\uC7A5", "\u5F20\u3001\u679A\u3001\u7EB8", 29607, "\uC7A5", "\u4F9D\u5B58\u540D\u8BCD", "time"],
  ["\uC2DD\uC0AC", "\u7528\u9910\u3001\u5C31\u9910\u3001\u9910", 29596, "\uC2DD\uC2F8", "\u540D\u8BCD", "food"],
  ["\uC548\uB2E4", "\u62B1\u3001\u6402", 72225, "\uC548\u02D0\uB530", "\u52A8\u8BCD", "actions"],
  ["\uC78A\uB2E4", "\u5FD8\u3001\u5FD8\u8BB0\u3001\u5FD8\u5374", 70067, "\uC77B\uB530", "\u52A8\u8BCD", "actions"],
  ["\uC53B\uB2E4", "\u6D17\u3001\u5237\u3001\u64E6\u62ED", 17191, "\uC52F\uB530", "\u52A8\u8BCD", "daily"],
  ["\uB2A6\uB2E4", "\u665A\u3001\u8FDF\u3001\u7F13\u6162", 64526, "\uB297\uB530", "\u5F62\u5BB9\u8BCD", "time"],
  ["\uD3B8\uC9C0", "\u4FE1\u3001\u4E66\u4FE1\u3001\u4FE1\u4EF6", 24147, "\uD3B8\u02D0\uC9C0", "\u540D\u8BCD", "conversation"],
  ["\uD314", "\u81C2\u3001\u80F3\u818A\u3001\u673A\u68B0\u624B\u81C2", 32794, "\uD314", "\u540D\u8BCD", "health"],
  ["\uC124\uBA85", "\u8BF4\u660E", 65116, "\uC124\uBA85", "\u540D\u8BCD", "conversation"],
  ["\uBD04", "\u6625\u3001\u6625\u5929\u3001\u6625\u5B63\u3001\u7F8E\u597D\u672A\u6765", 20219, "\uBD04", "\u540D\u8BCD", "time"],
  ["\uB0AE\uB2E4", "\u4F4E\u3001\u77EE\u3001\u4F4E\u6D3C", 58155, "\uB09F\uB530", "\u5F62\u5BB9\u8BCD", "feelings"],
  ["\uC5B4\uAE68", "\u80A9\u3001\u80A9\u8180\u3001\u8863\u80A9\u90E8", 29970, "\uC5B4\uAE68", "\u540D\u8BCD", "health"],
  ["\uBD80\uBD80", "\u592B\u59BB\u3001\u592B\u5987", 32206, "\uBD80\uBD80", "\u540D\u8BCD", "people"],
  ["\uC624\uB798", "\u597D\u4E45\u3001\u5F88\u4E45", 57308, "\uC624\uB798", "\u526F\u8BCD", "time"],
  ["\uC5EC\uD589", "\u65C5\u884C\u3001\u65C5\u6E38\u3001\u6E38\u884C", 28026, "\uC5EC\uD589", "\u540D\u8BCD", "travel"],
  ["\uACF5", "\u7403", 19496, "\uACF5\u02D0", "\u540D\u8BCD", "leisure"],
  ["\uC624\uC6D4", "\u4E94\u6708", 62516, "\uC624\u02D0\uC6D4", "\u540D\u8BCD", "time"],
  ["\uC26C\uB2E4", "\u4F11\u606F\u3001\u6B47\u3001\u6B47\u606F", 71280, "\uC26C\u02D0\uB2E4", "\u52A8\u8BCD", "leisure"],
  ["\uC624\uBE60", "\u54E5\u54E5\u3001\u5927\u54E5", 68006, "\uC624\uBE60", "\u540D\u8BCD", "people"],
  ["\uC990\uAC81\uB2E4", "\u6109\u5FEB\u3001\u6B22\u4E50\u3001\u6B22\u5FEB", 62101, "\uC990\uAC81\uB530", "\u5F62\u5BB9\u8BCD", "feelings"],
  ["\uC0AC\uC6D4", "\u56DB\u6708", 20228, "\uC0AC\u02D0\uC6D4", "\u540D\u8BCD", "time"],
  ["\uC2F8\uC6B0\uB2E4", "\u6253\u67B6\u3001\u4E89\u6597\u3001\u8F83\u91CF", 29732, "\uC2F8\uC6B0\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uC608\uC058\uB2E4", "\u6F02\u4EAE\u3001\u597D\u770B\u3001\u8BA8\u4EBA\u559C\u6B22", 89697, "\uC608\u02D0\uC058\uB2E4", "\u5F62\u5BB9\u8BCD", "feelings"],
  ["\uB098\uC911", "\u540E\u6765\u3001\u4EE5\u540E\u3001\u4E4B\u540E", 62275, "\uB098\u02D0\uC911", "\u540D\u8BCD", "time"],
  ["\uB9DB\uC788\uB2E4", "\u597D\u5403\u3001\u53EF\u53E3\u3001\u9999", 70811, "\uB9C8\uB51B\uB530 / \uB9C8\uC2E3\uB530", "\u5F62\u5BB9\u8BCD", "food"],
  ["\uBA70\uCE60", "\u54EA\u5929\u3001\u51E0\u5929", 36676, "\uBA70\uCE60", "\u540D\u8BCD", "conversation"],
  ["\uC791\uB144", "\u53BB\u5E74", 30184, "\uC7A5\uB144", "\u540D\u8BCD", "time"],
  ["\uB0B4\uB824\uAC00\uB2E4", "\u4E0B\u53BB\u3001\u4E0B\u884C\u3001\u4E0B", 63723, "\uB0B4\uB824\uAC00\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uC4F0\uB808\uAE30", "\u5783\u573E\u3001\u5E9F\u7269", 29590, "\uC4F0\uB808\uAE30", "\u540D\u8BCD", "daily"],
  ["\uACE0\uAE30", "\u8089\u3001\u9C7C", 31685, "\uACE0\uAE30", "\u540D\u8BCD", "food"],
  ["\uAC00\uC838\uC624\uB2E4", "\u5E26\u6765\u3001\u62FF\u6765\u3001\u53D6\u6765", 53818, "\uAC00\uC800\uC624\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uB0A8\uB140", "\u7537\u5973", 60628, "\uB0A8\uB140", "\u540D\u8BCD", "people"],
  ["\uC900\uBE44", "\u51C6\u5907", 86434, "\uC900\u02D0\uBE44", "\u540D\u8BCD", "daily"],
  ["\uAD6C\uC6D4", "\u4E5D\u6708", 20190, "\uAD6C\uC6D4", "\u540D\u8BCD", "time"],
  ["\uB9D1\uB2E4", "\u6E05\u6F88\u3001\u660E\u6F88\u3001\u6674\u6717\u3001\u660E\u6717", 66031, "\uB9C9\uB530", "\u5F62\u5BB9\u8BCD", "nature"],
  ["\uC720\uC6D4", "\u516D\u6708", 70633, "\uC720\uC6D4", "\u540D\u8BCD", "time"],
  ["\uD5C8\uB9AC", "\u8170", 30201, "\uD5C8\uB9AC", "\u540D\u8BCD", "health"],
  ["\uB300\uB2F5\uD558\uB2E4", "\u5E94\u7B54\u3001\u56DE\u5E94\u3001\u56DE\u590D\u3001\u56DE\u7B54\u3001\u89E3\u7B54", 85938, "\uB300\u02D0\uB2E4\uD30C\uB2E4", "\u52A8\u8BCD", "conversation"],
  ["\uBC97\uB2E4", "\u8131\u4E0B\u3001\u6458\u4E0B\u3001\u5378\u4E0B\u3001\u653E\u4E0B\u3001\u89E3\u4E0B", 58494, "\uBC8B\uB530", "\u52A8\u8BCD", "shopping"],
  ["\uC900\uBE44\uD558\uB2E4", "\u51C6\u5907", 86437, "\uC900\u02D0\uBE44\uD558\uB2E4", "\u52A8\u8BCD", "daily"],
  ["\uB3D5\uB2E4", "\u5E2E\u3001\u5E2E\u52A9\u3001\u63F4\u52A9\u3001\u6551\u6D4E\u3001\u6276\u6301", 17203, "\uB3D5\u02D0\uB530", "\u52A8\u8BCD", "actions"],
  ["\uC0AC\uC7A5", "\u8001\u677F\u3001\u603B\u7ECF\u7406", 61274, "\uC0AC\uC7A5", "\u540D\u8BCD", "study"],
  ["\uC0BC\uC6D4", "\u4E09\u6708", 61884, "\uC0AC\uBB58", "\u540D\u8BCD", "time"],
  ["\uADF8\uB807\uC9C0\uB9CC", "\u5373\u4FBF\u662F\u90A3\u6837\u3001\u4F46\u662F", 70718, "\uADF8\uB7EC\uCE58\uB9CC", "\u526F\u8BCD", "grammar"],
  ["\uD0A4", "\u8EAB\u9AD8\u3001\u8EAB\u957F\u3001\u4E2A\u5B50\u3001\u4E2A\u513F\u3001\u4E2A\u5934\u513F", 20269, "\uD0A4", "\u540D\u8BCD", "feelings"],
  ["\uAC71\uC815", "\u62C5\u5FC3\u3001\u5FE7\u8651\u3001\u62C5\u5FE7\u3001\u6570\u843D\u3001\u8D23\u9A82", 17232, "\uAC71\uCA61", "\u540D\u8BCD", "feelings"],
  ["\uACB0\uD63C\uD558\uB2E4", "\u7ED3\u5A5A", 17314, "\uACB0\uD63C\uD558\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uB204\uB098", "\u59D0\u59D0", 32205, "\uB204\u02D0\uB098", "\u540D\u8BCD", "people"],
  ["\uC9C8\uBB38", "\u63D0\u95EE", 63663, "\uC9C8\uBB38", "\u540D\u8BCD", "conversation"],
  ["\uADFC\uCC98", "\u9644\u8FD1\u3001\u8FD1\u5904", 62061, "\uADFC\u02D0\uCC98", "\u540D\u8BCD", "travel"],
  ["\uBD80\uBAA8\uB2D8", "\u7236\u6BCD", 62272, "\uBD80\uBAA8\uB2D8", "\u540D\u8BCD", "people"],
  ["\uB9C8\uB9AC", "\u53EA\u3001\u5934\u3001\u6761", 51771, "\uB9C8\uB9AC", "\u4F9D\u5B58\u540D\u8BCD", "time"],
  ["\uBE44\uD589\uAE30", "\u98DE\u673A", 15679, "\uBE44\uD589\uAE30", "\u540D\u8BCD", "travel"],
  ["\uB728\uAC81\uB2E4", "\u70EB\u3001\u70ED\u3001\u53D1\u70E7", 66027, "\uB728\uAC81\uB530", "\u5F62\u5BB9\u8BCD", "feelings"],
  ["\uC77C\uCC0D", "\u65E9\u65E9\u513F\u3001\u53CA\u65E9", 26226, "\uC77C\uCC0D", "\u526F\u8BCD", "time"],
  ["\uCC0D\uB2E4", "\u76D6\u3001\u5370\u3001\u8638", 63320, "\uCC0D\uB530", "\u52A8\u8BCD", "leisure"],
  ["\uAC00\uBCCD\uB2E4", "\u8F7B\u3001\u8F7B\u677E\u3001\u7B80\u5355", 26788, "\uAC00\uBCCD\uB530", "\u5F62\u5BB9\u8BCD", "feelings"],
  ["\uC624\uC804", "\u4E0A\u5348\u3001\u5348\u524D", 20246, "\uC624\u02D0\uC804", "\u540D\u8BCD", "time"],
  ["\uAC00\uAC8C", "\u5E97\u3001\u5E97\u94FA\u3001\u5546\u5E97", 17287, "\uAC00\u02D0\uAC8C", "\u540D\u8BCD", "shopping"],
  ["\uC778\uC0AC", "\u95EE\u5019\u3001\u6253\u62DB\u547C\u3001\u4ECB\u7ECD", 66311, "\uC778\uC0AC", "\u540D\u8BCD", "people"],
  ["\uC18C\uAE08", "\u76D0\u3001\u54B8\u76D0", 61167, "\uC18C\uAE08", "\u540D\u8BCD", "food"],
  ["\uC790\uC804\uAC70", "\u81EA\u884C\u8F66", 62517, "\uC790\uC804\uAC70", "\u540D\u8BCD", "travel"],
  ["\uBAA9", "\u8116\u5B50\u3001\u9888\u3001\u5589\u5499\u3001\u55D3\u5B50\u3001\u54BD\u5589", 89861, "\uBAA9", "\u540D\u8BCD", "health"],
  ["\uD53C\uC6B0\uB2E4", "\u5F00\u3001\u70B9\u71C3", 73272, "\uD53C\uC6B0\uB2E4", "\u52A8\u8BCD", "nature"],
  ["\uAD50\uD1B5", "\u4EA4\u901A\u3001\u8054\u7CFB\u3001\u4F20\u9012\u3001\u6C9F\u901A", 64469, "\uAD50\uD1B5", "\u540D\u8BCD", "travel"],
  ["\uAC70\uB9AC", "\u5927\u8857\u3001\u8857\u5934\u3001\u9A6C\u8DEF", 20187, "\uAC70\uB9AC", "\u540D\u8BCD", "travel"],
  ["\uBD88\uB2E4", "\u522E\u3001\u5439\u3001\u98CE\u884C", 74179, "\uBD88\u02D0\uB2E4", "\u52A8\u8BCD", "nature"],
  ["\uAC00\uC744", "\u79CB\u5929\u3001\u79CB\u5B63", 32204, "\uAC00\uC744", "\u540D\u8BCD", "time"],
  ["\uC190\uAC00\uB77D", "\u624B\u6307", 55504, "\uC190\uAE4C\uB77D", "\u540D\u8BCD", "food"],
  ["\uB0A0\uC528", "\u5929\u6C14", 60630, "\uB0A0\uC528", "\u540D\u8BCD", "nature"],
  ["\uB3D9\uBB3C", "\u52A8\u7269", 70747, "\uB3D9\u02D0\uBB3C", "\u540D\u8BCD", "nature"],
  ["\uC758\uC0AC", "\u533B\u751F", 20256, "\uC758\uC0AC", "\u540D\u8BCD", "study"],
  ["\uAC74\uAC15\uD558\uB2E4", "\u5065\u5EB7", 17317, "\uAC74\u02D0\uAC15\uD558\uB2E4", "\u5F62\u5BB9\u8BCD", "health"],
  ["\uC5EC\uB7EC\uBD84", "\u8BF8\u4F4D\u3001\u5404\u4F4D\u3001\u5927\u5BB6", 28028, "\uC5EC\uB7EC\uBD84", "\u4EE3\u8BCD", "conversation"],
  ["\uC65C\uB0D0\uD558\uBA74", "\u56E0\u4E3A", 67850, "\uC65C\uB0D0\uD558\uBA74", "\u526F\u8BCD", "grammar"],
  ["\uB3C4\uCC29\uD558\uB2E4", "\u5230\u8FBE", 70745, "\uB3C4\u02D0\uCC28\uCE74\uB2E4", "\u52A8\u8BCD", "travel"],
  ["\uBCD1", "\u75C5", 62694, "\uBCD1\u02D0", "\u540D\u8BCD", "health"],
  ["\uB530\uB73B\uD558\uB2E4", "\u6696\u548C\u3001\u6E29\u6696\u3001\u70ED\u60C5", 57297, "\uB530\uB728\uD0C0\uB2E4", "\u5F62\u5BB9\u8BCD", "nature"],
  ["\uCD95\uAD6C", "\u8DB3\u7403", 36700, "\uCD95\uAFB8", "\u540D\u8BCD", "leisure"],
  ["\uBC1D\uB2E4", "\u4EAE\u3001\u660E\u4EAE", 62105, "\uBC15\uB530", "\u5F62\u5BB9\u8BCD", "feelings"],
  ["\uC7A5\uC18C", "\u573A\u6240\u3001\u5730\u70B9", 30185, "\uC7A5\uC18C", "\u540D\u8BCD", "travel"],
  ["\uCF54", "\u9F3B\u3001\u9F3B\u5B50\u3001\u9F3B\u6D95", 46814, "\uCF54", "\u540D\u8BCD", "health"],
  ["\uACE0\uB4F1\uD559\uAD50", "\u9AD8\u4E2D", 23380, "\uACE0\uB4F1\uD559\uAF9C", "\u540D\u8BCD", "study"],
  ["\uAD50\uC2E4", "\u6559\u5BA4\u3001\u73ED", 64472, "\uAD50\u02D0\uC2E4", "\u540D\u8BCD", "study"],
  ["\uBCF5\uC7A1\uD558\uB2E4", "\u590D\u6742\u3001\u7E41\u6742\u3001\u6DF7\u4E71\u3001\u6DF7\u6742\u3001\u51CC\u4E71", 66274, "\uBCF5\uC9DC\uD30C\uB2E4", "\u5F62\u5BB9\u8BCD", "travel"],
  ["\uC0C9", "\u8272\u3001\u8272\u5F69\u3001\u6027\u8D28", 20231, "\uC0C9", "\u540D\u8BCD", "feelings"],
  ["\uB611\uAC19\uB2E4", "\u5B8C\u5168\u4E00\u6837\u3001\u5B8C\u5168\u76F8\u540C\u3001\u4E00\u6A21\u4E00\u6837\u3001\u5F88\u76F8\u4F3C", 70801, "\uB611\uAE53\uB530", "\u5F62\u5BB9\u8BCD", "feelings"],
  ["\uB9D0\uC500\uD558\uB2E4", "\u8BF4\u3001\u8BF4\u8BDD", 17200, "\uB9D0\u02D0\uC500\uD558\uB2E4", "\u52A8\u8BCD", "conversation"],
  ["\uBCF4\uD1B5", "\u666E\u901A\u3001\u4E00\u822C", 62800, "\uBCF4\u02D0\uD1B5", "\u540D\u8BCD", "feelings"],
  ["\uC2DD\uB2F9", "\u98DF\u5802\u3001\u996D\u5E97\u3001\u9910\u5385", 36693, "\uC2DD\uB545", "\u540D\u8BCD", "food"],
  ["\uC18C\uAC1C\uD558\uB2E4", "\u4ECB\u7ECD\u3001\u63A8\u8350", 84999, "\uC18C\uAC1C\uD558\uB2E4", "\u52A8\u8BCD", "conversation"],
  ["\uC885\uC774", "\u7EB8\u3001\u7EB8\u7247", 75802, "\uC885\uC774", "\u540D\u8BCD", "study"],
  ["\uC7AC\uBBF8", "\u5174\u8DA3\u3001\u8DA3\u5473\u3001\u610F\u601D\u3001\u5F00\u5FC3", 75754, "\uC7AC\uBBF8", "\u540D\u8BCD", "feelings"],
  ["\uB5A1", "\u7CD5\u3001\u7CD5\u997C\u3001\u7CD5\u70B9\u3001\u4E71\u9E21\u7A9D\u3001\u9E21\u7A9D", 20199, "\uB5A1", "\u540D\u8BCD", "food"],
  ["\uB05D\uB0B4\uB2E4", "\u7ED3\u675F\u3001\u5B8C\u6210\u3001\u5B8C", 29692, "\uB048\uB0B4\uB2E4", "\u52A8\u8BCD", "people"],
  ["\uB300\uB2F5", "\u5E94\u7B54\u3001\u56DE\u5E94\u3001\u56DE\u590D\u3001\u56DE\u7B54\u3001\u89E3\u7B54", 64540, "\uB300\u02D0\uB2F5", "\u540D\u8BCD", "conversation"],
  ["\uCDA4", "\u821E\u8E48", 29542, "\uCDA4", "\u540D\u8BCD", "leisure"],
  ["\uB4DC\uB9AC\uB2E4", "\u81F4\u3001\u5448\u3001\u732E\u3001\u5949\u4E0A\u3001\u9053", 61168, "\uB4DC\uB9AC\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uAE68\uB057\uD558\uB2E4", "\u6D01\u51C0\u3001\u5E72\u51C0\u3001\u7EAF\u51C0\u3001\u6674\u6717", 60323, "\uAE68\uB044\uD0C0\uB2E4", "\u5F62\u5BB9\u8BCD", "daily"],
  ["\uBB3C\uC5B4\uBCF4\uB2E4", "\u95EE\u3001\u6253\u542C", 69473, "\uBB34\uB7EC\uBCF4\uB2E4", "\u52A8\u8BCD", "conversation"],
  ["\uBBF8\uC548\uD558\uB2E4", "\u62B1\u6B49\u3001\u6127\u759A\u3001\u4E0D\u597D\u610F\u601D\u3001\u8FC7\u610F\u4E0D\u53BB\u3001\u5BF9\u4E0D\u8D77", 67883, "\uBBF8\uC548\uD558\uB2E4", "\u5F62\u5BB9\u8BCD", "feelings"],
  ["\uACFC\uC77C", "\u6C34\u679C", 18264, "\uACFC\u02D0\uC77C", "\u540D\u8BCD", "food"],
  ["\uBC15\uBB3C\uAD00", "\u535A\u7269\u9986", 36677, "\uBC29\uBB3C\uAD00", "\u540D\u8BCD", "leisure"],
  ["\uADF8\uB987", "\u7897\u3001\u5668\u76BF\u3001\u6C14\u91CF\u3001\u624D\u80FD\u3001\u4EBA\u7269", 31674, "\uADF8\uB97B", "\u540D\u8BCD", "food"],
  ["\uBC29\uD559", "\u653E\u5047", 20207, "\uBC29\u02D0\uD559", "\u540D\u8BCD", "study"],
  ["\uB0A8\uCABD", "\u5357\u4FA7\u3001\u5357\u8FB9\u3001\u5357\u65B9", 63619, "\uB0A8\uCABD", "\u540D\u8BCD", "travel"],
  ["\uC0C9\uAE54", "\u989C\u8272\u3001\u8272\u5F69\u3001\u7279\u8272\u3001\u4E2A\u6027", 57307, "\uC0C9\uAE54", "\u540D\u8BCD", "feelings"],
  ["\uC720\uBA85\uD558\uB2E4", "\u6709\u540D\u3001\u77E5\u540D\u3001\u8457\u540D", 29716, "\uC720\u02D0\uBA85\uD558\uB2E4", "\u5F62\u5BB9\u8BCD", "feelings"],
  ["\uC678\uAD6D\uC778", "\u5916\u56FD\u4EBA", 26210, "\uC678\u02D0\uAD6C\uAE34 / \uC6E8\u02D0\uAD6C\uAE34", "\u540D\u8BCD", "people"],
  ["\uBD80\uC778", "\u592B\u4EBA\u3001\u4EE4\u592B\u4EBA", 62505, "\uBD80\uC778", "\u540D\u8BCD", "people"],
  ["\uB6F0\uB2E4", "\u8DD1\u3001\u5954\u8DD1\u3001\u5F53\u3001\u6D3B\u52A8\u3001\u5954\u6CE2", 74124, "\uB6F0\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uC219\uC81C", "\u4F5C\u4E1A\u3001\u8BFE\u9898", 65226, "\uC219\uCA68", "\u540D\u8BCD", "study"],
  ["\uC6B0\uC0B0", "\u96E8\u4F1E", 71103, "\uC6B0\u02D0\uC0B0", "\u540D\u8BCD", "shopping"],
  ["\uCDA5\uB2E4", "\u51B7", 72146, "\uCDA5\uB530", "\u5F62\u5BB9\u8BCD", "nature"],
  ["\uBB34\uAC81\uB2E4", "\u91CD\u3001\u6C89\u3001\u91CD\u5927\u3001\u6C89\u91CD", 58159, "\uBB34\uAC81\uB530", "\u5F62\u5BB9\u8BCD", "feelings"],
  ["\uCE68\uB300", "\u5E8A\u3001\u5E8A\u94FA", 36702, "\uCE68\u02D0\uB300", "\u540D\u8BCD", "daily"],
  ["\uC78E", "\u53F6\u5B50\u3001\u53F6\u3001\u7247", 70793, "\uC785", "\u540D\u8BCD", "nature"],
  ["\uCC9C\uCC9C\uD788", "\u6162\u6162\u5730\u3001\u7F13\u6162\u5730\u3001\u4ECE\u7F13\u3001\u6162\u6162", 26902, "\uCC9C\u02D0\uCC9C\uD788", "\u526F\u8BCD", "feelings"],
  ["\uC800\uAE30", "\u90A3\u91CC\u3001\u90A3\u513F", 71218, "\uC800\uAE30", "\u4EE3\u8BCD", "conversation"],
  ["\uAD50\uD68C", "\u6559\u4F1A\u3001\u6559\u5802", 64370, "\uAD50\u02D0\uD68C / \uAD50\u02D0\uD6FC", "\u540D\u8BCD", "leisure"],
  ["\uD654", "\u706B\u3001\u6C14", 74134, "\uD654\u02D0", "\u540D\u8BCD", "feelings"],
  ["\uB3C4\uC11C\uAD00", "\u56FE\u4E66\u9986", 40295, "\uB3C4\uC11C\uAD00", "\u540D\u8BCD", "study"],
  ["\uC120\uBB3C", "\u793C\u7269", 36685, "\uC120\u02D0\uBB3C", "\u540D\u8BCD", "people"],
  ["\uC544\uC8FC\uBA38\uB2C8", "\u5A76\u5A76\u3001\u5927\u5A76\u3001\u4F2F\u6BCD\u3001\u963F\u59E8\u3001\u5927\u5AC2", 89820, "\uC544\uC8FC\uBA38\uB2C8", "\u540D\u8BCD", "people"],
  ["\uC704\uD5D8", "\u5371\u9669", 61283, "\uC704\uD5D8", "\u540D\u8BCD", "travel"],
  ["\uC9C0\uD558", "\u5730\u4E0B\u3001\u9EC4\u6CC9", 62524, "\uC9C0\uD558", "\u540D\u8BCD", "daily"],
  ["\uC9C0\uD558\uCCA0", "\u5730\u94C1\u3001\u5730\u4E0B\u94C1\u9053", 71490, "\uC9C0\uD558\uCCA0", "\u540D\u8BCD", "travel"],
  ["\uC0AC\uBB34\uC2E4", "\u529E\u516C\u5BA4", 61202, "\uC0AC\u02D0\uBB34\uC2E4", "\u540D\u8BCD", "study"],
  ["\uAC15", "\u6C5F\u3001\u6CB3", 30203, "\uAC15", "\u540D\u8BCD", "nature"],
  ["\uBE44\uC2F8\uB2E4", "\u8D35\u3001\u6446\u67B6\u5B50\u3001\u62FF\u67B6\u5B50\u3001\u67B6\u5B50\u5927", 66318, "\uBE44\uC2F8\uB2E4", "\u5F62\u5BB9\u8BCD", "shopping"],
  ["\uC67C\uCABD", "\u5DE6\u8FB9", 30191, "\uC67C\u02D0\uCABD / \uC6EC\u02D0\uCABD", "\u540D\u8BCD", "travel"],
  ["\uC2DC\uC6D0\uD558\uB2E4", "\u51C9\u723D\u3001\u51C9\u5FEB\u3001\u723D\u53E3\u3001\u6E05\u723D", 71281, "\uC2DC\uC6D0\uD558\uB2E4", "\u5F62\u5BB9\u8BCD", "food"],
  ["\uC7A1\uC9C0", "\u6742\u5FD7", 62518, "\uC7A1\uCC0C", "\u540D\u8BCD", "conversation"],
  ["\uB301", "\u5E9C\u3001\u8D35\u5E9C\u3001\u4EE4\u592B\u4EBA", 64392, "\uB301", "\u540D\u8BCD", "daily"],
  ["\uBC18\uAC11\uB2E4", "\u9AD8\u5174\u3001\u5F00\u5FC3\u3001\u559C\u60A6", 70861, "\uBC18\uAC11\uB530", "\u5F62\u5BB9\u8BCD", "feelings"],
  ["\uB2E4\uB140\uC624\uB2E4", "\u53BB\u4E00\u8D9F\u3001\u53BB\u4E86\u8D9F\u3001\u53BB\u4E00\u4E0B", 64529, "\uB2E4\uB140\uC624\uB2E4", "\u52A8\u8BCD", "daily"],
  ["\uC774\uCABD", "\u8FD9\u8FB9\u3001\u6211\u8FD9\u8FB9", 71694, "\uC774\uCABD", "\u4EE3\u8BCD", "feelings"],
  ["\uC5F0\uC2B5", "\u6F14\u4E60\u3001\u64CD\u7EC3", 26887, "\uC5F0\u02D0\uC2B5", "\u540D\u8BCD", "study"],
  ["\uC624\uB978\uCABD", "\u53F3\u4FA7\u3001\u53F3\u8FB9", 17252, "\uC624\uB978\uCABD", "\u540D\u8BCD", "travel"],
  ["\uC9C0\uB3C4", "\u5730\u56FE", 57319, "\uC9C0\uB3C4", "\u540D\u8BCD", "study"],
  ["\uD654\uC7A5\uC2E4", "\u6D17\u624B\u95F4\u3001\u536B\u751F\u95F4", 30211, "\uD654\uC7A5\uC2E4", "\u540D\u8BCD", "daily"],
  ["\uB300\uD559\uC0DD", "\u5927\u5B66\u751F", 66320, "\uB300\u02D0\uD559\uC329", "\u540D\u8BCD", "study"],
  ["\uB2EB\uB2E4", "\u5173\u3001\u76D6\u3001\u5408\u3001\u5173\u95E8\u3001\u7ED3\u675F", 57289, "\uB2EB\uB530", "\u52A8\u8BCD", "actions"],
  ["\uC0DD\uC77C", "\u751F\u65E5\u3001\u751F\u8FB0", 63220, "\uC0DD\uC77C", "\u540D\u8BCD", "people"],
  ["\uAC78\uC5B4\uAC00\uB2E4", "\u8D70\u53BB\u3001\u8D70\u8FC7\u53BB\u3001\u8D70\u8FC7\u3001\u7ECF\u8FC7", 32042, "\uAC70\uB7EC\uAC00\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uBC31\uD654\uC810", "\u767E\u8D27\u5546\u5E97", 26844, "\uBC30\uCF70\uC810", "\u540D\u8BCD", "shopping"],
  ["\uC548\uB155\uD558\uB2E4", "\u5E73\u5B89\u3001\u5B89\u5B81\u3001\u5B89\u597D", 72523, "\uC548\uB155\uD558\uB2E4", "\u5F62\u5BB9\u8BCD", "people"],
  ["\uCD9C\uBC1C\uD558\uB2E4", "\u51FA\u53D1\u3001\u59CB\u4E8E\u3001\u8D77\u6B65", 72141, "\uCD9C\uBC1C\uD558\uB2E4", "\u52A8\u8BCD", "travel"],
  ["\uACE0\uC591\uC774", "\u732B", 18779, "\uACE0\uC591\uC774", "\u540D\u8BCD", "nature"],
  ["\uC911\uD559\uAD50", "\u521D\u4E2D", 30212, "\uC911\uD559\uAF9C", "\u540D\u8BCD", "study"],
  ["\uD770\uC0C9", "\u767D\u8272", 62883, "\uD78C\uC0C9", "\u540D\u8BCD", "feelings"],
  ["\uAC00\uC218", "\u6B4C\u624B", 62256, "\uAC00\uC218", "\u540D\u8BCD", "study"],
  ["\uC57D", "\u706B\u3001\u6C14\u3001\u5473\u3001\u52B2\u513F", 14292, "\uC57D", "\u540D\u8BCD", "grammar"],
  ["\uC800\uCABD", "\u90A3\u8FB9\u3001\u90A3\u4F4D", 75761, "\uC800\uCABD", "\u4EE3\u8BCD", "conversation"],
  ["\uCC3D\uBB38", "\u7A97\u3001\u7A97\u6237", 71809, "\uCC3D\uBB38", "\u540D\u8BCD", "daily"],
  ["\uD45C", "\u7968\u3001\u5238\u3001\u9009\u7968", 71353, "\uD45C", "\u540D\u8BCD", "travel"],
  ["\uAC70\uC6B8", "\u955C\u5B50\u3001\u5199\u7167", 59325, "\uAC70\uC6B8", "\u540D\u8BCD", "daily"],
  ["\uC704\uD5D8\uD558\uB2E4", "\u5371\u9669", 69909, "\uC704\uD5D8\uD558\uB2E4", "\u5F62\u5BB9\u8BCD", "feelings"],
  ["\uC878\uC5C5\uD558\uB2E4", "\u6BD5\u4E1A", 91755, "\uC870\uB7EC\uD30C\uB2E4", "\u52A8\u8BCD", "study"],
  ["\uBD80\uC5CC", "\u53A8\u623F", 62273, "\uBD80\uC5B5", "\u540D\u8BCD", "food"],
  ["\uBD81\uCABD", "\u5317\u8FB9\u3001\u5317\u65B9", 59309, "\uBD81\uCABD", "\u540D\u8BCD", "travel"],
  ["\uC8FC", "\u6CE8\u3001\u6CE8\u91CA", 90815, "\uC8FC\u02D0", "\u540D\u8BCD", "conversation"],
  ["\uB2E8\uC5B4", "\u5355\u8BCD\u3001\u8BCD\u6C47", 57287, "\uB2E4\uB108", "\u540D\u8BCD", "conversation"],
  ["\uB3C4\uC640\uC8FC\uB2E4", "\u5E2E\u5FD9\u3001\u5E2E\u52A9", 70744, "\uB3C4\uC640\uC8FC\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uC2E0\uBC1C", "\u978B", 30213, "\uC2E0\uBC1C", "\u540D\u8BCD", "shopping"],
  ["\uAE40\uCE58", "\u8F9B\u5947", 28818, "\uAE40\uCE58", "\u540D\u8BCD", "food"],
  ["\uB0A0\uB2E4", "\u98DE\u3001\u98DE\u884C\u3001\u98DE\u7FD4\u3001\u98DE\u9A70", 61530, "\uB0A0\uB2E4", "\u52A8\u8BCD", "nature"],
  ["\uC124\uD0D5", "\u7CD6\u3001\u7802\u7CD6", 62507, "\uC124\uD0D5", "\u540D\u8BCD", "food"],
  ["\uC2F8\uB2E4", "\u4FBF\u5B9C\u3001\u8D31\u3001\u6D3B\u8BE5\u3001\u8BE5", 29718, "\uC2F8\uB2E4", "\u5F62\u5BB9\u8BCD", "shopping"],
  ["\uCE7C", "\u5200", 26905, "\uCE7C", "\u540D\u8BCD", "food"],
  ["\uC2AC\uD504\uB2E4", "\u60B2\u4F24\u7684\u3001\u4F24\u5FC3\u7684", 65103, "\uC2AC\uD504\uB2E4", "\u5F62\u5BB9\u8BCD", "feelings"],
  ["\uADF9\uC7A5", "\u5267\u573A\u3001\u620F\u9662", 31667, "\uADF9\uC9F1", "\u540D\u8BCD", "leisure"],
  ["\uC544\uC90C\uB9C8", "\u963F\u59E8\u3001\u5927\u5988", 72485, "\uC544\uC90C\uB9C8", "\u540D\u8BCD", "people"],
  ["\uCD94\uB2E4", "\u8DF3", 17161, "\uCD94\uB2E4", "\u52A8\u8BCD", "leisure"],
  ["\uCF1C\uB2E4", "\u70B9\u7740\u3001\u6253\u7740\u3001\u5F00\u3001\u6253\u5F00\u3001\u53D1\u52A8", 72168, "\uCF1C\uB2E4", "\u52A8\u8BCD", "daily"],
  ["\uACF5\uD56D", "\u673A\u573A", 25620, "\uACF5\uD56D", "\u540D\u8BCD", "travel"],
  ["\uAD70\uC778", "\u519B\u4EBA", 62241, "\uAD6C\uB2CC", "\u540D\u8BCD", "travel"],
  ["\uC544\uB2C8\uC694", "\u4E0D\u662F\u3001\u4E0D\u7528", 17189, "\uC544\uB2C8\uC694", "\u611F\u53F9\u8BCD", "feelings"],
  ["\uCE58\uB9C8", "\u88D9\u3001\u88D9\u5B50", 57331, "\uCE58\uB9C8", "\u540D\u8BCD", "shopping"],
  ["\uAE4E\uB2E4", "\u524A\u3001\u526A", 57278, "\uAE4D\uB530", "\u52A8\u8BCD", "shopping"],
  ["\uCCAD\uC18C", "\u6253\u626B\u3001\u6E05\u626B\u3001\u626B\u9664", 32789, "\uCCAD\uC18C", "\u540D\u8BCD", "daily"],
  ["\uAC71\uC815\uD558\uB2E4", "\u62C5\u5FC3\u3001\u5FE7\u8651\u3001\u62C5\u5FE7", 60091, "\uAC71\uCA61\uD558\uB2E4", "\u52A8\u8BCD", "feelings"],
  ["\uAD6C\uB984", "\u4E91\u3001\u4E91\u5F69", 64487, "\uAD6C\uB984", "\u540D\u8BCD", "nature"],
  ["\uB044\uB2E4", "\u7184\u706D\u3001\u5173", 73443, "\uB044\uB2E4", "\u52A8\u8BCD", "daily"],
  ["\uACC4\uC808", "\u5B63\u8282\u3001\u5B63", 22537, "\uACC4\u02D0\uC808 / \uAC8C\u02D0\uC808", "\u540D\u8BCD", "nature"],
  ["\uC6B4\uB3D9\uC7A5", "\u8FD0\u52A8\u573A\u3001\u4F53\u80B2\u573A", 26891, "\uC6B4\u02D0\uB3D9\uC7A5", "\u540D\u8BCD", "leisure"],
  ["\uB3D9\uCABD", "\u4E1C\u8FB9\u3001\u4E1C\u65B9", 63642, "\uB3D9\uCABD", "\u540D\u8BCD", "travel"],
  ["\uC783\uC5B4\uBC84\uB9AC\uB2E4", "\u4E22\u3001\u4E22\u5931\u3001\u9057\u5931\u3001\u5931\u53BB", 68753, "\uC774\uB7EC\uBC84\uB9AC\uB2E4", "\u52A8\u8BCD", "daily"],
  ["\uC870\uC6A9\uD558\uB2E4", "\u5B89\u9759\u3001\u6587\u9759", 58167, "\uC870\uC6A9\uD558\uB2E4", "\u5F62\u5BB9\u8BCD", "feelings"],
  ["\uD55C\uBCF5", "\u97E9\u670D", 48061, "\uD55C\u02D0\uBCF5", "\u540D\u8BCD", "shopping"],
  ["\uBC14\uC9C0", "\u88E4\u5B50", 66249, "\uBC14\uC9C0", "\u540D\u8BCD", "shopping"],
  ["\uC2EB\uC5B4\uD558\uB2E4", "\u8BA8\u538C\u3001\u4E0D\u613F\u610F", 64963, "\uC2DC\uB7EC\uD558\uB2E4", "\u52A8\u8BCD", "feelings"],
  ["\uD53C\uACE4\uD558\uB2E4", "\u75B2\u5026\u3001\u75B2\u60EB\u3001\u56F0", 60291, "\uD53C\uACE4\uD558\uB2E4", "\u5F62\u5BB9\u8BCD", "feelings"],
  ["\uC548\uACBD", "\u773C\u955C", 31484, "\uC548\u02D0\uACBD", "\u540D\u8BCD", "shopping"],
  ["\uC57D\uC18D\uD558\uB2E4", "\u7EA6\u5B9A\u3001\u7EA6\u597D", 71584, "\uC57D\uC3D8\uCE74\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uCDE8\uBBF8", "\u7231\u597D\u3001\u55DC\u597D\u3001\u8DA3\u5473\u3001\u5174\u8DA3\u3001\u60C5\u8DA3", 72149, "\uCDE8\u02D0\uBBF8", "\u540D\u8BCD", "leisure"],
  ["\uB365\uB2E4", "\u70ED\u3001\u6691\u3001\u6E29\u3001\u70ED\u4E4E\u4E4E", 44484, "\uB365\u02D0\uB530", "\u5F62\u5BB9\u8BCD", "nature"],
  ["\uAD6C\uACBD", "\u89C2\u770B\u3001\u89C2\u8D4F\u3001\u770B\u70ED\u95F9\u3001\u770B\u5934\u3001\u770B\u70B9", 64484, "\uAD6C\u02D0\uACBD", "\u540D\u8BCD", "leisure"],
  ["\uADF8\uBD84", "\u90A3\u4F4D", 60635, "\uADF8\uBD84", "\u4EE3\u8BCD", "conversation"],
  ["\uC2E0\uB2E4", "\u7A7F", 17192, "\uC2E0\u02D0\uB530", "\u52A8\u8BCD", "shopping"],
  ["\uC0DD\uC120", "\u9C9C\u9C7C\u3001\u6D3B\u9C7C\u3001\u9C7C", 26850, "\uC0DD\uC120", "\u540D\u8BCD", "food"],
  ["\uC9C0\uC6B0\uB2E4", "\u64E6\u53BB\u3001\u6D88\u9664\u3001\u6253\u6D88\u3001\u62B9\u6389", 17802, "\uC9C0\uC6B0\uB2E4", "\u52A8\u8BCD", "daily"],
  ["\uC878\uC5C5", "\u6BD5\u4E1A", 31842, "\uC870\uB7FD", "\u540D\u8BCD", "study"],
  ["\uB2ED", "\u9E21", 30202, "\uB2E5", "\u540D\u8BCD", "nature"],
  ["\uB9E5\uC8FC", "\u5564\u9152", 30216, "\uB9E5\uCB48", "\u540D\u8BCD", "food"],
  ["\uAD50\uACFC\uC11C", "\u6559\u79D1\u4E66\u3001\u6559\u6750\u3001\u8303\u672C\u3001\u699C\u6837", 28629, "\uAD50\u02D0\uACFC\uC11C / \uAD50\u02D0\uAF48\uC11C", "\u540D\u8BCD", "study"],
  ["\uC218\uC601", "\u6E38\u6CF3", 64611, "\uC218\uC601", "\u540D\u8BCD", "leisure"],
  ["\uC78A\uC5B4\uBC84\uB9AC\uB2E4", "\u5FD8\u6389", 89801, "\uC774\uC800\uBC84\uB9AC\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uC2DD\uD0C1", "\u9910\u684C", 26869, "\uC2DD\uD0C1", "\u540D\u8BCD", "daily"],
  ["\uACF5\uC6D0", "\u516C\u56ED", 31849, "\uACF5\uC6D0", "\u540D\u8BCD", "leisure"],
  ["\uADF8\uCABD", "\u90A3\u8FB9\u3001\u90A3\u91CC", 17206, "\uADF8\uCABD", "\u4EE3\u8BCD", "conversation"],
  ["\uC11C\uCABD", "\u897F\u8FB9\u3001\u897F\u9762", 65559, "\uC11C\uCABD", "\u540D\u8BCD", "travel"],
  ["\uACBD\uCC30\uC11C", "\u8B66\u5BDF\u7F72\u3001\u8B66\u5BDF\u5C40\u3001\u516C\u5B89\u5C40", 25960, "\uACBD\u02D0\uCC30\uC368", "\u540D\u8BCD", "study"],
  ["\uAD6C\uB450", "\u76AE\u978B", 26805, "\uAD6C\uB450", "\u540D\u8BCD", "shopping"],
  ["\uC5EC\uD559\uC0DD", "\u5973\u5B66\u751F\u3001\u5973\u751F", 58152, "\uC5EC\uD559\uC329", "\u540D\u8BCD", "study"],
  ["\uB0C9\uC7A5\uACE0", "\u51B0\u7BB1", 31524, "\uB0C9\u02D0\uC7A5\uACE0", "\u540D\u8BCD", "daily"],
  ["\uAC10\uAE30", "\u611F\u5192", 28635, "\uAC10\u02D0\uAE30", "\u540D\u8BCD", "health"],
  ["\uACB0\uD63C\uC2DD", "\u5A5A\u793C", 31666, "\uACB0\uD63C\uC2DD", "\u540D\u8BCD", "people"],
  ["\uB178\uB798\uD558\uB2E4", "\u5531\u6B4C\u3001\u6B4C\u5531\u3001\u9E23\u53EB\u3001\u557C\u9E23", 64513, "\uB178\uB798\uD558\uB2E4", "\u52A8\u8BCD", "leisure"],
  ["\uC6B4\uC804", "\u9A7E\u9A76\u3001\u64CD\u7EB5\u3001\u5F00", 69304, "\uC6B4\u02D0\uC804", "\u540D\u8BCD", "travel"],
  ["\uBAA9\uC695", "\u6D17\u6FA1\u3001\u6C90\u6D74", 28643, "\uBAA8\uAD51", "\u540D\u8BCD", "daily"],
  ["\uC804\uD654\uBC88\uD638", "\u7535\u8BDD\u53F7\u7801", 58153, "\uC804\u02D0\uD654\uBC88\uD638", "\u540D\u8BCD", "conversation"],
  ["\uC9C0\uAC11", "\u94B1\u5305\u3001\u94B1\u5939\u3001\u94B1\u888B", 31502, "\uC9C0\uAC11", "\u540D\u8BCD", "shopping"],
  ["\uAC78\uC5B4\uC624\uB2E4", "\u8D70\u6765\u3001\u8D70\u8FC7\u6765\u3001\u8D70", 64368, "\uAC70\uB7EC\uC624\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uBAA8\uC790", "\u5E3D\u5B50", 69297, "\uBAA8\uC790", "\u540D\u8BCD", "shopping"],
  ["\uC5ED", "\u9A7F\u3001\u7AD9", 70724, "\uC5ED", "\u540D\u8BCD", "travel"],
  ["\uC778\uC0AC\uD558\uB2E4", "\u95EE\u5019\u3001\u6253\u62DB\u547C\u3001\u9053\u8C22\u3001\u81F4\u610F", 17178, "\uC778\uC0AC\uD558\uB2E4", "\u52A8\u8BCD", "people"],
  ["\uC5EC\uAD8C", "\u62A4\u7167", 70992, "\uC5EC\uAFD8", "\u540D\u8BCD", "travel"],
  ["\uC5F4\uC1E0", "\u94A5\u5319\u3001\u5173\u952E", 26888, "\uC5F4\u02D0\uC42C / \uC5F4\u02D0\uC49C", "\u540D\u8BCD", "daily"],
  ["\uC218\uBC15", "\u897F\u74DC", 29555, "\uC218\u02D0\uBC15", "\u540D\u8BCD", "food"],
  ["\uB300\uD559\uAD50", "\u5927\u5B66", 66319, "\uB300\u02D0\uD559\uAF9C", "\u540D\u8BCD", "study"],
  ["\uB3FC\uC9C0\uACE0\uAE30", "\u732A\u8089", 89811, "\uB3FC\u02D0\uC9C0\uACE0\uAE30", "\u540D\u8BCD", "food"],
  ["\uC548\uB155\uD788", "\u5E73\u5B89\u5730\u3001\u5B89\u5B81\u5730", 28415, "\uC548\uB155\uD788", "\u526F\u8BCD", "people"],
  ["\uC218\uAC74", "\u6BDB\u5DFE", 26856, "\uC218\u02D0\uAC74", "\u540D\u8BCD", "daily"],
  ["\uC591\uBCF5", "\u897F\u88C5", 73257, "\uC591\uBCF5", "\u540D\u8BCD", "shopping"],
  ["\uC7A0\uC790\uB2E4", "\u7761\u89C9\u3001\u7761\u7720\u3001\u79EF\u538B\u3001\u95F2\u7F6E", 57314, "\uC7A0\uC790\uB2E4", "\u52A8\u8BCD", "daily"],
  ["\uC813\uAC00\uB77D", "\u7B77\u5B50\u3001\u7B77", 77501, "\uC800\uAE4C\uB77D / \uC807\uAE4C\uB77D", "\u540D\u8BCD", "food"],
  ["\uAE30\uC219\uC0AC", "\u5BBF\u820D", 18273, "\uAE30\uC219\uC2F8", "\u540D\u8BCD", "study"],
  ["\uC0B0\uCC45", "\u6563\u6B65", 62506, "\uC0B0\u02D0\uCC45", "\u540D\u8BCD", "leisure"],
  ["\uC6B4\uB3D9\uD558\uB2E4", "\u8FD0\u52A8", 69522, "\uC6B4\u02D0\uB3D9\uD558\uB2E4", "\u52A8\u8BCD", "leisure"],
  ["\uB2EC\uB2E4", "\u751C\u3001\u7518\u751C\u3001\u9999\u3001\u9999\u751C", 62741, "\uB2EC\uB2E4", "\u5F62\u5BB9\u8BCD", "food"],
  ["\uCCAD\uC18C\uD558\uB2E4", "\u6253\u626B\u3001\u6E05\u626B\u3001\u626B\u9664", 32790, "\uCCAD\uC18C\uD558\uB2E4", "\u52A8\u8BCD", "shopping"],
  ["\uB4F1\uC0B0", "\u767B\u5C71", 40293, "\uB4F1\uC0B0", "\u540D\u8BCD", "leisure"],
  ["\uC911\uD559\uC0DD", "\u521D\u4E2D\u751F", 62521, "\uC911\uD559\uC329", "\u540D\u8BCD", "study"],
  ["\uD734\uC77C", "\u4F11\u606F\u65E5\u3001\u516C\u4F11\u65E5\u3001\u5047\u65E5", 73252, "\uD734\uC77C", "\u540D\u8BCD", "leisure"],
  ["\uB2EC\uB825", "\u65E5\u5386", 60489, "\uB2EC\uB825", "\u540D\u8BCD", "daily"],
  ["\uC18C\uD48D", "\u8FDC\u8DB3\u3001\u90CA\u6E38\u3001\u91CE\u6E38", 26854, "\uC18C\uD48D", "\u540D\u8BCD", "leisure"],
  ["\uCDA4\uCD94\uB2E4", "\u8DF3\u821E\u3001\u624B\u821E\u8DB3\u8E48", 72145, "\uCDA4\uCD94\uB2E4", "\u52A8\u8BCD", "leisure"],
  ["\uACF5\uCC45", "\u7B14\u8BB0\u672C", 15252, "\uACF5\uCC45", "\u540D\u8BCD", "study"],
  ["\uC11C\uC810", "\u4E66\u5E97", 24163, "\uC11C\uC810", "\u540D\u8BCD", "study"],
  ["\uC591\uB9D0", "\u889C\u5B50", 62513, "\uC591\uB9D0", "\u540D\u8BCD", "shopping"],
  ["\uCD08\uB300\uD558\uB2E4", "\u9080\u8BF7\u3001\u62DB\u5F85", 17163, "\uCD08\uB300\uD558\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uC5F0\uC2B5\uD558\uB2E4", "\u7EC3\u4E60\u3001\u6392\u7EC3\u3001\u6F14\u4E60", 67535, "\uC5F0\u02D0\uC2A4\uD30C\uB2E4", "\u52A8\u8BCD", "study"],
  ["\uACBD\uCE58", "\u98CE\u666F\u3001\u666F\u8272", 26024, "\uACBD\uCE58", "\u540D\u8BCD", "leisure"],
  ["\uB0A8\uD559\uC0DD", "\u7537\u5B66\u751F\u3001\u7537\u751F", 58151, "\uB0A8\uD559\uC329", "\u540D\u8BCD", "study"],
  ["\uC2DD\uC0AC\uD558\uB2E4", "\u7528\u9910\u3001\u5403\u996D", 17855, "\uC2DD\uC2F8\uD558\uB2E4", "\u52A8\u8BCD", "food"],
  ["\uC6B0\uCCB4\uAD6D", "\u90AE\u5C40", 31486, "\uC6B0\uCCB4\uAD6D", "\u540D\u8BCD", "travel"],
  ["\uB300\uC0AC\uAD00", "\u5927\u4F7F\u9986", 27805, "\uB300\u02D0\uC0AC\uAD00", "\u540D\u8BCD", "travel"],
  ["\uC5EC\uD589\uD558\uB2E4", "\u65C5\u884C\u3001\u65C5\u6E38", 30209, "\uC5EC\uD589\uD558\uB2E4", "\u52A8\u8BCD", "leisure"],
  ["\uC815\uB958\uC7A5", "\u8F66\u7AD9", 62519, "\uC815\uB274\uC7A5", "\u540D\u8BCD", "travel"],
  ["\uB9F5\uB2E4", "\u8FA3\u3001\u6CFC\u8FA3\u3001\u6BD2\u8FA3", 74131, "\uB9F5\uB530", "\u5F62\u5BB9\u8BCD", "food"],
  ["\uC5EC\uB3D9\uC0DD", "\u59B9\u59B9", 71002, "\uC5EC\uB3D9\uC0DD", "\u540D\u8BCD", "people"],
  ["\uD734\uC9C0", "\u5E9F\u7EB8\u3001\u536B\u751F\u7EB8\u3001\u624B\u7EB8", 44797, "\uD734\uC9C0", "\u540D\u8BCD", "daily"],
  ["\uD0DC\uAD8C\uB3C4", "\u8DC6\u62F3\u9053", 58168, "\uD0DC\uAFD8\uB3C4", "\u540D\u8BCD", "leisure"],
  ["\uBE44\uB204", "\u80A5\u7682\u3001\u9999\u7682", 60409, "\uBE44\uB204", "\u540D\u8BCD", "daily"],
  ["\uC138\uC218", "\u6D17\u8138", 63547, "\uC138\u02D0\uC218", "\u540D\u8BCD", "daily"],
  ["\uCC0C\uAC1C", "\u6D53\u6C64\u3001\u6C64\u3001\u9505", 26901, "\uCC0C\uAC1C", "\u540D\u8BCD", "food"],
  ["\uC7A1\uC218\uC2DC\uB2E4", "\u5403", 71205, "\uC7A1\uC464\uC2DC\uB2E4", "\u52A8\u8BCD", "food"],
  ["\uACC4\uB780", "\u9E21\u86CB", 15355, "\uACC4\uB780 / \uAC8C\uB780", "\u540D\u8BCD", "food"],
  ["\uCD08\uB300", "\u9080\u8BF7\u3001\u62DB\u5F85", 72125, "\uCD08\uB300", "\u540D\u8BCD", "people"],
  ["\uC0AC\uC804", "\u8F9E\u5178\u3001\u8BCD\u5178", 61329, "\uC0AC\uC804", "\u540D\u8BCD", "study"],
  ["\uC2E4\uB840", "\u5931\u793C", 26872, "\uC2E4\uB840", "\u540D\u8BCD", "people"],
  ["\uC57D\uAD6D", "\u836F\u5E97", 28647, "\uC57D\uAFB9", "\u540D\u8BCD", "health"],
  ["\uAC04\uD638\uC0AC", "\u62A4\u58EB", 31450, "\uAC04\uD638\uC0AC", "\u540D\u8BCD", "study"],
  ["\uACE0\uB4F1\uD559\uC0DD", "\u9AD8\u4E2D\u751F", 23381, "\uACE0\uB4F1\uD559\uC329", "\u540D\u8BCD", "study"],
  ["\uB2ED\uACE0\uAE30", "\u9E21\u8089", 62268, "\uB2E5\uAF2C\uAE30", "\u540D\u8BCD", "food"],
  ["\uC21F\uAC00\uB77D", "\u52FA\u5B50\u3001\u52FA\u513F\u3001\u6C64\u5319\u3001\u8C03\u7FB9\u3001\u52FA", 65154, "\uC21F\uAE4C\uB77D", "\u540D\u8BCD", "food"],
  ["\uCE58\uC57D", "\u7259\u818F", 26903, "\uCE58\uC57D", "\u540D\u8BCD", "daily"],
  ["\uC6B4\uC804\uD558\uB2E4", "\u9A7E\u9A76\u3001\u64CD\u7EB5", 69313, "\uC6B4\u02D0\uC804\uD558\uB2E4", "\u52A8\u8BCD", "travel"],
  ["\uB538\uAE30", "\u8349\u8393", 70787, "\uB538\u02D0\uAE30", "\u540D\u8BCD", "food"],
  ["\uCE6B\uC194", "\u7259\u5237", 31504, "\uCE58\uC3E0 / \uCE5F\uC3E0", "\u540D\u8BCD", "daily"],
  ["\uD3EC\uB3C4", "\u8461\u8404", 62808, "\uD3EC\uB3C4", "\u540D\u8BCD", "food"],
  ["\uC138\uD0C1\uAE30", "\u6D17\u8863\u673A", 77632, "\uC138\u02D0\uD0C1\uB07C", "\u540D\u8BCD", "daily"],
  ["\uB0A8\uB3D9\uC0DD", "\u5F1F\u5F1F", 26820, "\uB0A8\uB3D9\uC0DD", "\u540D\u8BCD", "people"],
  ["\uB3C4\uCC29", "\u5230\u8FBE", 64543, "\uB3C4\u02D0\uCC29", "\u540D\u8BCD", "travel"],
  ["\uC6B4\uB3D9\uD654", "\u8FD0\u52A8\u978B", 22460, "\uC6B4\u02D0\uB3D9\uD654", "\u540D\u8BCD", "shopping"],
  ["\uCD08\uB4F1\uD559\uAD50", "\u5C0F\u5B66", 32791, "\uCD08\uB4F1\uD559\uAF9C", "\u540D\u8BCD", "study"],
  ["\uCCAD\uBC14\uC9C0", "\u725B\u4ED4\u88E4", 30117, "\uCCAD\uBC14\uC9C0", "\u540D\u8BCD", "shopping"],
  ["\uD734\uC9C0\uD1B5", "\u5E9F\u7EB8\u7BD3\u3001\u5E9F\u7EB8\u6876\u3001\u5783\u573E\u7BD3\u3001\u5783\u573E\u6876", 31509, "\uD734\uC9C0\uD1B5", "\u540D\u8BCD", "daily"],
  ["\uCE60\uD310", "\u9ED1\u677F", 18796, "\uCE60\uD310", "\u540D\u8BCD", "study"],
  ["\uC9C0\uC6B0\uAC1C", "\u6A61\u76AE\u64E6\u3001\u677F\u64E6", 71488, "\uC9C0\uC6B0\uAC1C", "\u540D\u8BCD", "study"],
  ["\uC218\uC601\uC7A5", "\u6E38\u6CF3\u573A\u3001\u6E38\u6CF3\u6C60", 26858, "\uC218\uC601\uC7A5", "\u540D\u8BCD", "leisure"],
  ["\uAC08\uBE44", "\u6392\u9AA8\u3001\u808B\u6392\u3001\u6392\u9AA8\u8089\u3001\u808B\u9AA8", 57275, "\uAC08\uBE44", "\u540D\u8BCD", "food"],
  ["\uC7A5\uBBF8", "\u73AB\u7470\u3001\u8537\u8587", 31498, "\uC7A5\uBBF8", "\u540D\u8BCD", "nature"],
  ["\uC120\uBB3C\uD558\uB2E4", "\u9001\u793C\u7269", 63131, "\uC120\u02D0\uBB3C\uD558\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uC694\uB9AC\uD558\uB2E4", "\u70F9\u996A\u3001\u6446\u5E03", 9471, "\uC694\uB9AC\uD558\uB2E4", "\u52A8\u8BCD", "food"],
  ["\uB9DB\uC5C6\uB2E4", "\u4E0D\u597D\u5403\u3001\u6CA1\u5473\u9053\u3001\u65E0\u5473", 29721, "\uB9C8\uB365\uB530", "\u5F62\u5BB9\u8BCD", "food"],
  ["\uC2E4\uB840\uD558\uB2E4", "\u4E0D\u793C\u8C8C\u3001\u5931\u793C\u3001\u5931\u656C", 66284, "\uC2E4\uB840\uD558\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uC0AC\uD0D5", "\u7CD6\u3001\u7CD6\u679C\u3001\u7CD6\u5757", 57306, "\uC0AC\uD0D5", "\u540D\u8BCD", "food"],
  ["\uBB38\uD654", "\u6587\u5316", 71460, "\uBB38\uD654", "\u540D\u8BCD", "leisure"],
  ["\uC815\uB3C4", "\u7A0B\u5EA6\u3001\u9650\u5EA6", 70876, "\uC815\uB3C4", "\u540D\u8BCD", "grammar"],
  ["\uBCF4\uC774\uB2E4", "\u8BA9\u770B\u89C1\u3001\u663E\u9732\u3001\u9732\u51FA", 62091, "\uBCF4\uC774\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uC0AC\uC2E4", "\u4E8B\u5B9E\u3001\u4E8B\u5B9E\u4E0A\u3001\u5176\u5B9E", 71275, "\uC0AC\u02D0\uC2E4", "\u540D\u8BCD", "daily"],
  ["\uC138\uACC4", "\u4E16\u754C", 62444, "\uC138\u02D0\uACC4 / \uC138\u02D0\uAC8C", "\u540D\u8BCD", "travel"],
  ["\uC5EC\uC131", "\u5973\u6027\u3001\u9634\u6027", 67727, "\uC5EC\uC131", "\u540D\u8BCD", "people"],
  ["\uAD00\uACC4", "\u5173\u7CFB\u3001\u6709\u5173", 21898, "\uAD00\uACC4 / \uAD00\uAC8C", "\u540D\u8BCD", "people"],
  ["\uB098\uD0C0\uB098\uB2E4", "\u51FA\u73B0\u3001\u9732\u9762\u3001\u663E\u793A\u3001\u5C55\u73B0", 62286, "\uB098\uD0C0\uB098\uB2E4", "\u52A8\u8BCD", "daily"],
  ["\uBC29\uBC95", "\u65B9\u6CD5\u3001\u529E\u6CD5", 65531, "\uBC29\uBC95", "\u540D\u8BCD", "daily"],
  ["\uAC16\uB2E4", "\u6301\u3001\u5E26\u3001\u6234\u3001\u62E5\u6709\u3001\u5F97\u5230", 29738, "\uAC07\uB530", "\u52A8\u8BCD", "daily"],
  ["\uD2B9\uD788", "\u7279\u522B\u3001\u5C24\u5176\u3001\u5C24\u4E3A", 71300, "\uD2B8\uD0A4", "\u526F\u8BCD", "grammar"],
  ["\uAD50\uC721", "\u6559\u80B2\u3001\u57F9\u8BAD", 55289, "\uAD50\u02D0\uC721", "\u540D\u8BCD", "study"],
  ["\uC608\uC220", "\u827A\u672F", 70565, "\uC608\u02D0\uC220", "\u540D\u8BCD", "leisure"],
  ["\uC9D3\uB2E4", "\u505A\u3001\u9020\u3001\u5EFA\u3001\u914D\u3001\u6293", 66585, "\uC9C7\u02D0\uB530", "\u52A8\u8BCD", "daily"],
  ["\uC774\uC720", "\u7406\u7531", 62386, "\uC774\u02D0\uC720", "\u540D\u8BCD", "daily"],
  ["\uB610\uB294", "\u6216\u3001\u6216\u8005\u3001\u8981\u4E48", 52121, "\uB610\uB294", "\u526F\u8BCD", "grammar"],
  ["\uC138\uC0C1", "\u5929\u4E0B\u3001\u4E16\u754C\u3001\u4E16\u4E0A\u3001\u4E16\u95F4", 62441, "\uC138\u02D0\uC0C1", "\u540D\u8BCD", "travel"],
  ["\uB450\uB2E4", "\u6401\u3001\u653E\u7F6E\u3001\u6446\u653E\u3001\u653E\u3001\u5904\u4E8E", 67470, "\uB450\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uC9C0\uBC29", "\u5730\u533A\u3001\u5730\u65B9", 71323, "\uC9C0\uBC29", "\u540D\u8BCD", "travel"],
  ["\uBD80\uBD84", "\u90E8\u5206", 65853, "\uBD80\uBD84", "\u540D\u8BCD", "grammar"],
  ["\uB5A8\uC5B4\uC9C0\uB2E4", "\u6389\u3001\u4E0B\u964D\u3001\u843D\u5165\u3001\u9677\u5165", 89796, "\uB5A0\uB7EC\uC9C0\uB2E4", "\u52A8\u8BCD", "daily"],
  ["\uB098\uB204\uB2E4", "\u5206\u4E3A\u3001\u5206\u6210\u3001\u5206\u7C7B\u3001\u533A\u5206", 29749, "\uB098\uB204\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uC774\uC6A9\uD558\uB2E4", "\u4F7F\u7528\u3001\u5229\u7528", 70751, "\uC774\u02D0\uC6A9\uD558\uB2E4", "\u52A8\u8BCD", "daily"],
  ["\uC911\uC2EC", "\u4E2D\u5FC3\u3001\u6B63\u4E2D\u3001\u6838\u5FC3", 62389, "\uC911\uC2EC", "\u540D\u8BCD", "travel"],
  ["\uC5ED\uC2DC", "\u4E5F\u3001\u679C\u7136", 67372, "\uC5ED\uC528", "\u526F\u8BCD", "grammar"],
  ["\uC560", "\u5B69\u5B50\u3001\u5C0F\u5B69", 73967, "\uC560\u02D0", "\u540D\u8BCD", "people"],
  ["\uB545", "\u9646\u5730\u3001\u5927\u9646\u3001\u56FD\u571F\u3001\u9886\u571F\u3001\u7586\u57DF", 30206, "\uB545", "\u540D\u8BCD", "nature"],
  ["\uC5BB\uB2E4", "\u5F97\u5230\u3001\u767D\u5F97\u3001\u53D6\u5F97\u3001\u535A\u5F97\u3001\u83B7\u5F97", 73863, "\uC5BB\u02D0\uB530", "\u52A8\u8BCD", "actions"],
  ["\uC790\uC5F0", "\u81EA\u7136", 62392, "\uC790\uC5F0", "\u540D\u8BCD", "nature"],
  ["\uB9DE\uB2E4", "\u6B63\u786E\u3001\u5BF9\u3001\u4E2D", 66231, "\uB9CF\uB530", "\u52A8\u8BCD", "actions"],
  ["\uAC78\uB9AC\uB2E4", "\u88AB\u6302\u3001\u62F4\u3001\u9501", 86940, "\uAC78\uB9AC\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uC9C0\uD0A4\uB2E4", "\u5B88\u62A4\u3001\u4FDD\u536B\u3001\u5B88\u536B", 29754, "\uC9C0\uD0A4\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uBC14\uB77C\uBCF4\uB2E4", "\u671B\u3001\u770B\u3001\u5BA1\u89C6", 64743, "\uBC14\uB77C\uBCF4\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uC77C\uBD80", "\u4E00\u90E8\u5206", 62599, "\uC77C\uBD80", "\u540D\u8BCD", "grammar"],
  ["\uACE0\uAC1C", "\u5934\u3001\u8111\u888B", 62501, "\uACE0\uAC1C", "\u540D\u8BCD", "health"],
  ["\uC138\uC6B0\uB2E4", "\u6276\u8D77\u3001\u4F7F\u7AD9\u7ACB\u3001\u7ACB\u8D77\u3001\u633A\u8D77", 58163, "\uC138\uC6B0\uB2E4", "\u52A8\u8BCD", "daily"],
  ["\uBBFF\uB2E4", "\u4FE1\u3001\u76F8\u4FE1\u3001\u4FE1\u8D56\u3001\u4F9D\u9760", 69478, "\uBBFF\uB530", "\u52A8\u8BCD", "actions"],
  ["\uB0B3\uB2E4", "\u751F\u3001\u9020\u6210\u3001\u917F\u6210", 64391, "\uB098\u02D0\uD0C0", "\u52A8\u8BCD", "actions"],
  ["\uAD6D\uB0B4", "\u56FD\u5185", 60099, "\uAD81\uB0B4", "\u540D\u8BCD", "travel"],
  ["\uB9C8\uC744", "\u6751\u5B50\u3001\u6751\u5E84", 61099, "\uB9C8\uC744", "\u540D\u8BCD", "daily"],
  ["\uBC29\uD5A5", "\u65B9\u5411\u3001\u601D\u8DEF", 65533, "\uBC29\uD5A5", "\u540D\u8BCD", "travel"],
  ["\uB300\uD68C", "\u5927\u4F1A\u3001\u6BD4\u8D5B\u3001\u5927\u8D5B", 61306, "\uB300\u02D0\uD68C / \uB300\u02D0\uD6FC", "\u540D\u8BCD", "people"],
  ["\uBAA9\uC18C\uB9AC", "\u55D3\u97F3\u3001\u58F0\u97F3\u3001\u610F\u89C1", 69464, "\uBAA9\uC3D8\uB9AC", "\u540D\u8BCD", "health"],
  ["\uC6C0\uC9C1\uC774\uB2E4", "\u52A8\u3001\u79FB\u52A8\u3001\u52A8\u5F39", 58166, "\uC6C0\uC9C0\uAE30\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uB178\uB825", "\u52AA\u529B\u3001\u4E0B\u5DE5\u592B", 62400, "\uB178\uB825", "\u540D\u8BCD", "daily"],
  ["\uC804\uD600", "\u5168\u7136", 75769, "\uC804\uD600", "\u526F\u8BCD", "grammar"],
  ["\uC790\uC2DD", "\u5B50\u5973\u3001\u5B9D\u5B9D", 49308, "\uC790\uC2DD", "\u540D\u8BCD", "people"],
  ["\uB3CC\uB9AC\uB2E4", "\u8F6C\u3001\u65CB\u8F6C\u3001\u8FD0\u8F6C\u3001\u5F00\u52A8", 71457, "\uB3CC\uB9AC\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uBAA8\uC73C\uB2E4", "\u96C6\u3001\u805A\u3001\u805A\u96C6\u3001\u6536\u96C6\u3001\u6536\u85CF", 74137, "\uBAA8\uC73C\uB2E4", "\u52A8\u8BCD", "shopping"],
  ["\uC0AC\uC5C5", "\u4E8B\u4E1A\u3001\u751F\u610F\u3001\u975E\u76C8\u5229\u4E8B\u4E1A", 62048, "\uC0AC\u02D0\uC5C5", "\u540D\u8BCD", "shopping"],
  ["\uD480\uB2E4", "\u89E3\u5F00\u3001\u89E3\u3001\u62C6\u5F00\u3001\u6253\u5F00", 29761, "\uD480\uB2E4", "\u52A8\u8BCD", "daily"],
  ["\uBC14\uB77C\uB2E4", "\u671F\u5F85\u3001\u76FC\u671B\u3001\u60F3\u8981", 58156, "\uBC14\uB77C\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uCD5C\uACE0", "\u6700\u9AD8\u3001\u6700\u3001\u6700\u4F73", 47976, "\uCD5C\u02D0\uACE0 / \uCDCC\u02D0\uACE0", "\u540D\u8BCD", "grammar"],
  ["\uC18C\uC124", "\u5C0F\u8BF4\u3001\u5C0F\u8BF4\u4E66", 32185, "\uC18C\u02D0\uC124", "\u540D\u8BCD", "leisure"],
  ["\uBAA8\uC774\uB2E4", "\u88AB\u96C6\u3001\u88AB\u805A\u3001\u88AB\u805A\u96C6\u3001\u88AB\u6536\u96C6\u3001\u88AB\u6536\u85CF", 91162, "\uBAA8\uC774\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uC2DC\uBBFC", "\u5E02\u6C11\u3001\u516C\u6C11", 71099, "\uC2DC\u02D0\uBBFC", "\u540D\u8BCD", "travel"],
  ["\uB358\uC9C0\uB2E4", "\u6295\u3001\u63B7\u3001\u6254\u3001\u6251\u5411\u3001\u6295\u5411", 66324, "\uB358\uC9C0\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uAE30\uC790", "\u8BB0\u8005", 61280, "\uAE30\uC790", "\u540D\u8BCD", "study"],
  ["\uC8FC\uB85C", "\u4E3B\u8981", 91767, "\uC8FC\uB85C", "\u526F\u8BCD", "grammar"],
  ["\uD6E8\uC52C", "\u66F4\u52A0\u3001\u8FDC\u8FDC\u5730", 73250, "\uD6E8\uC52C", "\u526F\u8BCD", "grammar"],
  ["\uC8FC\uBCC0", "\u5468\u56F4\u3001\u5468\u8FB9", 61415, "\uC8FC\uBCC0", "\u540D\u8BCD", "travel"],
  ["\uC57D\uAC04", "\u7A0D\u5FAE\u3001\u6709\u4E9B", 90070, "\uC57D\uAE50", "\u526F\u8BCD", "grammar"],
  ["\uACF5\uC7A5", "\u5382\u3001\u5DE5\u5382", 62411, "\uACF5\uC7A5", "\u540D\u8BCD", "shopping"],
  ["\uC990\uAE30\uB2E4", "\u4EAB\u53D7\u3001\u559C\u6B22\u3001\u7231", 91878, "\uC990\uAE30\uB2E4", "\u52A8\u8BCD", "leisure"],
  ["\uBCC0\uD558\uB2E4", "\u53D8\u3001\u6539\u53D8\u3001\u53D8\u6210", 58881, "\uBCC0\u02D0\uD558\uB2E4", "\u52A8\u8BCD", "health"],
  ["\uC0AC\uACE0", "\u4E8B\u6545", 66370, "\uC0AC\u02D0\uACE0", "\u540D\u8BCD", "travel"],
  ["\uC544\uBB34\uB9AC", "\u600E\u4E48\u3001\u591A\u4E48", 71338, "\uC544\u02D0\uBB34\uB9AC", "\u526F\u8BCD", "grammar"],
  ["\uB9DE\uCD94\uB2E4", "\u914D\u3001\u7EC4\u88C5\u3001\u62FC\u3001\u6BD4\u8F83\u3001\u5BF9", 74127, "\uB9CF\uCD94\uB2E4", "\u52A8\u8BCD", "daily"],
  ["\uC300", "\u7C73\u3001\u5927\u7C73", 62094, "\uC300", "\u540D\u8BCD", "food"],
  ["\uBC84\uB9AC\uB2E4", "\u6254\u3001\u4E22\u3001\u6539\u6389\u3001\u6452\u5F03", 65570, "\uBC84\uB9AC\uB2E4", "\u52A8\u8BCD", "daily"],
  ["\uBD99\uC774\uB2E4", "\u7C98\u3001\u8D34\u3001\u7C98\u8D34\u3001\u70B9\u3001\u70B9\u7740", 60293, "\uBD80\uCE58\uB2E4", "\u52A8\u8BCD", "daily"],
  ["\uB3C4\uC6C0", "\u5E2E\u52A9\u3001\u5E2E\u5FD9\u3001\u63F4\u52A9", 64542, "\uB3C4\uC6C0", "\u540D\u8BCD", "people"],
  ["\uBE60\uC9C0\uB2E4", "\u6389\u8FDB\u3001\u843D\u5165\u3001\u9677\u5165\u3001\u9677\u4E8E\u3001\u5904\u4E8E", 71273, "\uBE60\u02D0\uC9C0\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uACBD\uAE30", "\u7ADE\u6280\u3001\u6BD4\u8D5B\u3001\u7ADE\u8D5B", 60094, "\uACBD\u02D0\uAE30", "\u540D\u8BCD", "leisure"],
  ["\uB0A8\uC131", "\u7537\u6027\u3001\u9633\u6027", 28806, "\uB0A8\uC131", "\u540D\u8BCD", "people"],
  ["\uC8FC\uC704", "\u5468\u56F4\u3001\u56DB\u5468", 66583, "\uC8FC\uC704", "\u540D\u8BCD", "travel"],
  ["\uC7AC\uB8CC", "\u6750\u6599", 71211, "\uC7AC\uB8CC", "\u540D\u8BCD", "food"],
  ["\uC790\uC720", "\u81EA\u7531", 62415, "\uC790\uC720", "\u540D\u8BCD", "people"],
  ["\uBC14\uB00C\uB2E4", "\u88AB\u6362\u3001\u88AB\u66F4\u6362\u3001\u88AB\u8C03\u6362\u3001\u88AB\u7FFB\u8BD1", 61179, "\uBC14\uB00C\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uC2EC\uD558\uB2E4", "\u4E25\u91CD", 65046, "\uC2EC\u02D0\uD558\uB2E4", "\u5F62\u5BB9\u8BCD", "grammar"],
  ["\uC790\uB77C\uB2E4", "\u751F\u957F\u3001\u6210\u957F", 66317, "\uC790\uB77C\uB2E4", "\u52A8\u8BCD", "nature"],
  ["\uBC18\uB4DC\uC2DC", "\u4E00\u5B9A\u3001\u5FC5\u987B", 56794, "\uBC18\uB4DC\uC2DC", "\u526F\u8BCD", "grammar"],
  ["\uAEBC\uB0B4\uB2E4", "\u62FF\u51FA\u3001\u638F\u51FA\u3001\u53D6\u51FA\u3001\u8BF4\u51FA\u3001\u5F00\u53E3", 62265, "\uAEBC\u02D0\uB0B4\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uC644\uC804\uD788", "\u5B8C\u5168\u5730\u3001\u5B8C\u7F8E\u5730\u3001\u5F7B\u5E95\u5730", 67847, "\uC644\uC804\uD788", "\u526F\u8BCD", "grammar"],
  ["\uC804\uD558\uB2E4", "\u6D41\u4F20\u3001\u8F6C\u4EA4", 75767, "\uC804\uD558\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uBCC4\uB85C", "\u7279\u522B\u3001\u683C\u5916", 58301, "\uBCC4\uB85C", "\u526F\u8BCD", "grammar"],
  ["\uC815\uD558\uB2E4", "\u5B9A\u3001\u9009\u5B9A\u3001\u89C4\u5B9A", 29767, "\uC815\u02D0\uD558\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uC120\uC218", "\u9009\u624B\u3001\u8FD0\u52A8\u5458\u3001\u597D\u624B\u3001\u9AD8\u624B", 62050, "\uC120\u02D0\uC218", "\u540D\u8BCD", "study"],
  ["\uC778\uAE30", "\u4EBA\u6C14", 70758, "\uC778\uB07C", "\u540D\u8BCD", "leisure"],
  ["\uB2EC\uB9AC\uB2E4", "\u8DD1\u3001\u5954\u8DD1\u3001\u5FEB\u8DD1\u3001\u5954\u9A70\u3001\u75BE\u9A70", 66321, "\uB2EC\uB9AC\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uC2DC\uD0A4\uB2E4", "\u8BA9\u3001\u53EB\u3001\u70B9", 29769, "\uC2DC\uD0A4\uB2E4", "\u52A8\u8BCD", "food"],
  ["\uAD6D\uC81C", "\u56FD\u9645", 58597, "\uAD6D\uCA68", "\u540D\u8BCD", "travel"],
  ["\uC704\uCE58", "\u4F4D\u7F6E\u3001\u4F4D\u4E8E", 69947, "\uC704\uCE58", "\u540D\u8BCD", "travel"],
  ["\uAC00\uACA9", "\u4EF7\u683C\u3001\u4EF7\u94B1", 62450, "\uAC00\uACA9", "\u540D\u8BCD", "shopping"],
  ["\uC6D0\uD558\uB2E4", "\u5E0C\u671B\u3001\u60F3\u8981", 69570, "\uC6D0\u02D0\uD558\uB2E4", "\u52A8\u8BCD", "actions"],
  ["\uBAA8\uC784", "\u805A\u4F1A\u3001\u534F\u4F1A\u3001\u7EC4\u7EC7\u3001\u56E2\u4F53", 61519, "\uBAA8\uC784", "\u540D\u8BCD", "people"],
  ["\uC774\uC6C3", "\u90BB\u3001\u6BD4\u90BB\u3001\u90BB\u5C45\u3001\u90BB\u91CC", 31487, "\uC774\uC6B7", "\u540D\u8BCD", "people"],
  ["\uC0C1\uD488", "\u5546\u54C1", 83175, "\uC0C1\uD488", "\u540D\u8BCD", "shopping"],
  ["\uC0C8\uB85C", "\u65B0\u3001\u91CD\u65B0", 67896, "\uC0C8\uB85C", "\u526F\u8BCD", "people"],
  ["\uD0A4\uC6B0\uB2E4", "\u517B\u3001\u6269\u5927\u3001\u58EE\u5927\u3001\u53D1\u5C55", 66587, "\uD0A4\uC6B0\uB2E4", "\u52A8\u8BCD", "nature"],
  ["\uC5B4\uC6B8\uB9AC\uB2E4", "\u5171\u540C\u3001\u534F\u8C03\u3001\u6253\u6210\u4E00\u7247", 67048, "\uC5B4\uC6B8\uB9AC\uB2E4", "\u52A8\u8BCD", "people"],
  ["\uBE7C\uB2E4", "\u62BD\u3001\u62D4\u3001\u51CF\u3001\u6263\u3001\u9664", 85714, "\uBE7C\u02D0\uB2E4", "\u52A8\u8BCD", "health"],
  ["\uB4F1", "\u80CC\u3001\u810A\u80CC\u3001\u80CC\u90E8", 62455, "\uB4F1", "\u540D\u8BCD", "health"],
  ["\uC9C1\uC7A5", "\u5DE5\u4F5C\u5355\u4F4D\u3001\u804C\u573A\u3001\u804C\u4E1A\u3001\u5DE5\u4F5C", 58297, "\uC9C1\uC9F1", "\u540D\u8BCD", "study"],
  ["\uACC4\uC18D\uB418\uB2E4", "\u7EE7\u7EED\u3001\u6301\u7EED\u3001\u63A5\u8FDE", 17698, "\uACC4\u02D0\uC18D\uB664\uB2E4 / \uAC8C\u02D0\uC18D\uB6D4\uB2E4", "\u52A8\u8BCD", "people"],
  ["\uB178\uC778", "\u8001\u4EBA\u3001\u8001\u5E74\u4EBA", 63641, "\uB178\u02D0\uC778", "\u540D\u8BCD", "people"],
  ["\uBC8C\uB2E4", "\u8D5A\u3001\u6323\u3001\u8282\u7701\u3001\u7701\u4E0B\u3001\u8D62\u5F97", 59096, "\uBC8C\u02D0\uB2E4", "\u52A8\u8BCD", "shopping"],
  ["\uC370\uB2E4", "\u5207\u3001\u952F", 29774, "\uC370\u02D0\uB2E4", "\u52A8\u8BCD", "food"],
  ["\uADF8\uB7EC\uBBC0\uB85C", "\u56E0\u6B64\u3001\u6240\u4EE5", 36276, "\uADF8\uB7EC\uBBC0\uB85C", "\u526F\u8BCD", "grammar"],
  ["\uB9CC\uC57D", "\u4E07\u4E00\u3001\u5982\u679C\u3001\u5047\u82E5", 28779, "\uB9C8\u02D0\uB0D1", "\u540D\u8BCD", "grammar"],
  ["\uC655", "\u738B", 66307, "\uC655", "\u540D\u8BCD", "travel"],
  ["\uC810\uC810", "\u8D8A\u6765\u8D8A", 70871, "\uC810\u02D0\uC810", "\u526F\u8BCD", "grammar"],
  ["\uADF8\uCE58\uB2E4", "\u505C\u6B62\u3001\u7ED3\u675F\u3001\u4F7F\u7ED3\u675F\u3001\u4F7F\u505C\u6B62", 29775, "\uADF8\uCE58\uB2E4", "\u52A8\u8BCD", "nature"],
  ["\uBB34\uCC99", "\u975E\u5E38\u3001\u5F88", 55175, "\uBB34\uCC99", "\u526F\u8BCD", "grammar"],
  ["\uB180\uC774", "\u6E38\u620F\u3001\u73A9\u800D", 62830, "\uB178\uB9AC", "\u540D\u8BCD", "leisure"],
  ["\uC9C1\uC6D0", "\u804C\u5458\u3001\u804C\u5DE5", 62466, "\uC9C0\uAD8C", "\u540D\u8BCD", "study"],
  ["\uBC18\uB300", "\u53CD\u3001\u76F8\u53CD\u3001\u53CD\u5BF9", 69484, "\uBC18\u02D0\uB300", "\u540D\u8BCD", "travel"],
  ["\uBD80\uC871\uD558\uB2E4", "\u4E0D\u8DB3\u3001\u7F3A\u4E4F\u3001\u4E0D\u591F\u3001\u6B20\u7F3A\u3001\u4E0D\u4F73", 59849, "\uBD80\uC870\uCE74\uB2E4", "\u5F62\u5BB9\u8BCD", "grammar"],
  ["\uBE4C\uB9AC\uB2E4", "\u501F\u3001\u501F\u52A9", 17824, "\uBE4C\uB9AC\uB2E4", "\u52A8\u8BCD", "shopping"],
  ["\uB9C9\uD788\uB2E4", "\u88AB\u5835\u4F4F\u3001\u53D7\u963B\u3001\u88AB\u5835\u3001\u88AB\u56F4", 29777, "\uB9C8\uD0A4\uB2E4", "\u52A8\u8BCD", "travel"],
  ["\uD574\uC678", "\u6D77\u5916\u3001\u56FD\u5916", 62481, "\uD574\u02D0\uC678 / \uD574\u02D0\uC6E8", "\u540D\u8BCD", "travel"],
  ["\uB540", "\u6C57\u3001\u6C57\u6C34", 50523, "\uB540", "\u540D\u8BCD", "health"],
  ["\uB053\uC774\uB2E4", "\u716E\u6CB8\u3001\u70E7\u5F00\u3001\u716E\u3001\u70E7", 59474, "\uB044\uB9AC\uB2E4", "\u52A8\u8BCD", "food"],
  ["\uBA48\uCD94\uB2E4", "\u505C\u3001\u6B62", 46133, "\uBA48\uCD94\uB2E4", "\u52A8\u8BCD", "travel"],
  ["\uBC14\uB974\uB2E4", "\u7CCA\u3001\u6D82\u3001\u62B9", 62652, "\uBC14\uB974\uB2E4", "\u52A8\u8BCD", "health"],
  ["\uACE0\uCE58\uB2E4", "\u4FEE\u8865\u3001\u7EF4\u4FEE\u3001\u6CBB\u7597\u3001\u533B\u6CBB", 18381, "\uACE0\uCE58\uB2E4", "\u52A8\u8BCD", "health"],
  ["\uAC80\uC0AC", "\u68C0\u67E5", 17236, "\uAC80\uC0AC", "\u540D\u8BCD", "health"],
  ["\uC2DC\uACE8", "\u4E61\u4E0B\u3001\u519C\u6751\u3001\u4E61\u6751\u3001\u8001\u5BB6", 62488, "\uC2DC\uACE8", "\u540D\u8BCD", "travel"],
  ["\uCE58\uB8CC", "\u6CBB\u7597", 83170, "\uCE58\uB8CC", "\u540D\u8BCD", "health"],
  ["\uBB34\uB98E", "\u819D\u76D6", 55313, "\uBB34\uB985", "\u540D\u8BCD", "health"],
  ["\uB299\uB2E4", "\u8001\u3001\u8870\u8001\u3001\u5E74\u8FC8\u3001\u82CD\u8001", 63500, "\uB291\uB530", "\u52A8\u8BCD", "health"],
  ["\uC785\uC220", "\u5634\u5507", 75753, "\uC785\uC46C", "\u540D\u8BCD", "health"],
  ["\uC911\uAC04", "\u4E2D\u95F4\u3001\u4E2D\u3001\u4E2D\u6863\u3001\u4E2D\u7B49", 82141, "\uC911\uAC04", "\u540D\u8BCD", "travel"],
  ["\uBCF6\uB2E4", "\u7092\u3001\u6298\u78E8\u3001\u6298\u817E", 59753, "\uBCF5\uB530", "\u52A8\u8BCD", "food"],
  ["\uAD00\uAD11", "\u65C5\u6E38\u3001\u89C2\u5149", 22128, "\uAD00\uAD11", "\u540D\u8BCD", "leisure"],
  ["\uC218\uC220", "\u624B\u672F\u3001\u5F00\u5200", 65022, "\uC218\uC220", "\u540D\u8BCD", "health"],
  ["\uC2DD\uD488", "\u98DF\u54C1", 66277, "\uC2DD\uD488", "\u540D\u8BCD", "food"],
  ["\uC0C1\uCC98", "\u4F24\u53E3\u3001\u4F24\u3001\u4F24\u75D5\u3001\u521B\u4F24", 62979, "\uC0C1\uCC98", "\u540D\u8BCD", "health"],
  ["\uC8FC\uBD80", "\u4E3B\u5987\u3001\u5BB6\u5EAD\u4E3B\u5987", 91769, "\uC8FC\uBD80", "\u540D\u8BCD", "study"],
  ["\uD53C\uB2E4", "\u5F00\u3001\u71C3\u70E7", 73270, "\uD53C\uB2E4", "\u52A8\u8BCD", "nature"],
  ["\uB3C4\uB85C", "\u9053\u8DEF\u3001\u516C\u8DEF", 47886, "\uB3C4\u02D0\uB85C", "\u540D\u8BCD", "travel"],
  ["\uD53C", "\u8840\u3001\u8840\u6DB2\u3001\u8840\u8109\u3001\u8840\u7EDF", 73269, "\uD53C", "\u540D\u8BCD", "health"],
  ["\uACC4\uC0B0", "\u8BA1\u7B97\u3001\u6253\u7B97\u3001\u8BA1\u5212", 26229, "\uACC4\u02D0\uC0B0 / \uAC8C\u02D0\uC0B0", "\u540D\u8BCD", "shopping"],
  ["\uC57D\uD558\uB2E4", "\u5F31\u3001\u5C0F\u3001\u7FB8\u5F31\u3001\u5355\u8584", 71619, "\uC57C\uCE74\uB2E4", "\u5F62\u5BB9\u8BCD", "health"],
  ["\uACF5\uBB34\uC6D0", "\u516C\u52A1\u5458", 23113, "\uACF5\uBB34\uC6D0", "\u540D\u8BCD", "travel"],
  ["\uAD7D\uB2E4", "\u70E4\u3001\u70E7\u70E4\u3001\u70E7", 60102, "\uAD7D\u02D0\uB530", "\u52A8\u8BCD", "food"],
  ["\uAE30\uB984", "\u6CB9", 40022, "\uAE30\uB984", "\u540D\u8BCD", "food"],
  ["\uC11E\uB2E4", "\u63BA\u52A0\u3001\u6DF7\u5408\u3001\u5939\u6742\u3001\u5939\u5E26", 71123, "\uC11D\uB530", "\u52A8\u8BCD", "food"],
  ["\uD654\uC7A5\uD488", "\u5316\u5986\u54C1", 73232, "\uD654\uC7A5\uD488", "\u540D\u8BCD", "shopping"],
  ["\uC12C", "\u5C9B\u3001\u5C9B\u5C7F", 65099, "\uC12C\u02D0", "\u540D\u8BCD", "nature"],
  ["\uBC29\uC1A1\uAD6D", "\u5E7F\u64AD\u7535\u53F0\u3001\u7535\u89C6\u53F0", 63693, "\uBC29\u02D0\uC1A1\uAD6D", "\u540D\u8BCD", "study"],
  ["\uC785\uD559", "\u5165\u5B66", 70792, "\uC774\uD30D", "\u540D\u8BCD", "study"],
  ["\uB9CC\uD654", "\u6F2B\u753B", 53033, "\uB9CC\u02D0\uD654", "\u540D\u8BCD", "leisure"],
  ["\uB07C\uB2E4", "\u63D2\u3001\u5939\u3001\u6396\u3001\u63D2\u8FDB\u3001\u5939\u5165", 61097, "\uB07C\uB2E4", "\u52A8\u8BCD", "shopping"],
  ["\uC5EC\uAE30\uC800\uAE30", "\u5230\u5904\u3001\u8FD9\u91CC\u90A3\u91CC", 70994, "\uC5EC\uAE30\uC800\uAE30", "\u540D\u8BCD", "travel"],
  ["\uC548\uC804", "\u5B89\u5168", 71373, "\uC548\uC804", "\u540D\u8BCD", "travel"],
  ["\uACE0\uCD94", "\u8FA3\u6912\u3001\u5C0F\u9E21\u9E21", 18366, "\uACE0\uCD94", "\u540D\u8BCD", "food"],
  ["\uD638\uB791\uC774", "\u8001\u864E\u3001\u731B\u864E", 74128, "\uD638\u02D0\uB791\uC774", "\u540D\u8BCD", "nature"],
  ["\uC785\uAD6C", "\u5165\u53E3", 92072, "\uC785\uAFB8", "\u540D\u8BCD", "travel"],
  ["\uBC30\uC6B0", "\u6F14\u5458", 58204, "\uBC30\uC6B0", "\u540D\u8BCD", "leisure"],
  ["\uCF69", "\u5927\u8C46\u3001\u9EC4\u8C46", 72171, "\uCF69", "\u540D\u8BCD", "food"],
  ["\uD600", "\u820C\u5934", 74125, "\uD600", "\u540D\u8BCD", "health"],
  ["\uAC74\uB108\uB2E4", "\u8FC7\u3001\u8DE8\u8FC7\u3001\u6E21\u8FC7\u3001\u4F20\u3001\u4F20\u64AD", 53853, "\uAC74\u02D0\uB108\uB2E4", "\u52A8\u8BCD", "travel"],
  ["\uB09A\uC2DC", "\u9493\u94A9\u3001\u9C7C\u94A9\u3001\u9493\u5177", 56098, "\uB099\uC528", "\u540D\u8BCD", "leisure"],
  ["\uC694\uAE08", "\u8D39\u7528\u3001\u6536\u8D39\u3001\u8D44\u8D39", 67863, "\uC694\u02D0\uAE08", "\u540D\u8BCD", "shopping"],
  ["\uC74C\uB8CC", "\u996E\u6599", 71112, "\uC74C\u02D0\uB1E8", "\u540D\u8BCD", "food"],
  ["\uD604\uAE08", "\u73B0\u91D1\u3001\u73B0\u6B3E\u3001\u73B0\u949E\u3001\u73B0\u94B1", 73071, "\uD604\u02D0\uAE08", "\u540D\u8BCD", "shopping"],
  ["\uC120\uD0DD", "\u9009\u62E9", 63164, "\uC120\u02D0\uD0DD", "\u540D\u8BCD", "shopping"],
  ["\uC8FC\uBA38\uB2C8", "\u53E3\u888B\u3001\u888B\u5B50\u3001\u8863\u888B\u3001\u8863\u515C", 75803, "\uC8FC\uBA38\uB2C8", "\u540D\u8BCD", "shopping"],
  ["\uAE30\uC628", "\u6C14\u6E29", 38103, "\uAE30\uC628", "\u540D\u8BCD", "nature"],
  ["\uC220\uC9D1", "\u9152\u5BB6\u3001\u9152\u9986\u3001\u9152\u5427", 65380, "\uC220\uCC1D", "\u540D\u8BCD", "food"],
  ["\uD48D\uACBD", "\u98CE\u666F\u3001\u98CE\u5149\u3001\u666F\u8272\u3001\u666F\u81F4\u3001\u60C5\u666F", 72392, "\uD48D\uACBD", "\u540D\u8BCD", "leisure"],
  ["\uBD80\uC7A5", "\u90E8\u957F", 59737, "\uBD80\uC7A5", "\u540D\u8BCD", "study"],
  ["\uC18C", "\u725B", 64289, "\uC18C", "\u540D\u8BCD", "nature"],
  ["\uB2EC\uAC40", "\u9E21\u86CB", 60487, "\uB2EC\uAC40", "\u540D\u8BCD", "food"],
  ["\uC131\uC801", "\u6210\u7EE9", 64457, "\uC131\uC801", "\u540D\u8BCD", "study"],
  ["\uC774\uB9C8", "\u989D\u3001\u524D\u989D\u3001\u989D\u5934", 71693, "\uC774\uB9C8", "\u540D\u8BCD", "health"],
  ["\uC885\uC5C5\uC6D0", "\u5458\u5DE5", 91757, "\uC885\uC5B4\uBDA0", "\u540D\u8BCD", "shopping"],
  ["\uD734\uAC00", "\u4F11\u5047\u3001\u5EA6\u5047\u3001\u653E\u5047\u3001\u5047\u671F", 73251, "\uD734\uAC00", "\u540D\u8BCD", "leisure"],
  ["\uC5F4\uCC28", "\u5217\u8F66", 67586, "\uC5F4\uCC28", "\u540D\u8BCD", "travel"],
  ["\uBC00\uAC00\uB8E8", "\u9762\u3001\u9762\u7C89", 57411, "\uBC00\uAE4C\uB8E8", "\u540D\u8BCD", "food"],
  ["\uBC14\uAE65", "\u5916\u3001\u5916\u9762\u3001\u5916\u8FB9", 56330, "\uBC14\uAE53", "\u540D\u8BCD", "travel"],
  ["\uBD09\uD22C", "\u4FE1\u5C01", 59756, "\uBD09\uD22C", "\u540D\u8BCD", "study"],
  ["\uAC89", "\u5916\u9762\u3001\u8868\u9762\u3001\u8868\u3001\u5916\u8868", 31329, "\uAC77", "\u540D\u8BCD", "travel"],
  ["\uC18C\uC8FC", "\u97E9\u56FD\u70E7\u9152\u3001\u70E7\u9152", 81672, "\uC18C\uC8FC", "\u540D\u8BCD", "food"],
  ["\uC190\uBC14\uB2E5", "\u624B\u638C", 63968, "\uC190\uBE60\uB2E5", "\u540D\u8BCD", "health"],
  ["\uC720\uD559", "\u7559\u5B66", 70244, "\uC720\uD559", "\u540D\u8BCD", "study"],
  ["\uB053\uB2E4", "\u6CB8\u817E\u3001\u5F00\u3001\u53D1\u70E7\u3001\u53D1\u70EB\u3001\u8FC7\u70ED", 62282, "\uB04C\uD0C0", "\u52A8\u8BCD", "food"],
  ["\uCD9C\uBC1C", "\u51FA\u53D1\u3001\u8D77\u6B65", 72140, "\uCD9C\uBC1C", "\u540D\u8BCD", "travel"],
  ["\uD2BC\uD2BC\uD558\uB2E4", "\u7ED3\u5B9E\u3001\u575A\u786C\u3001\u5F3A\u58EE\u3001\u575A\u56FA", 71480, "\uD2BC\uD2BC\uD558\uB2E4", "\u5F62\u5BB9\u8BCD", "health"],
  ["\uD587\uBE5B", "\u9633\u5149\u3001\u65E5\u5149\u3001\u95EE\u4E16\u3001\u9762\u4E16", 72476, "\uD574\uC097 / \uD57B\uC097", "\u540D\u8BCD", "nature"],
  ["\uBC14\uB2F7\uAC00", "\u6D77\u8FB9\u3001\u6D77\u6EE8", 56428, "\uBC14\uB2E4\uAE4C / \uBC14\uB2EB\uAE4C", "\u540D\u8BCD", "nature"],
  ["\uC539\uB2E4", "\u5480\u56BC\u3001\u56BC\u3001\u8BF4\u574F\u8BDD\u3001\u56BC\u820C", 65972, "\uC539\uB530", "\u52A8\u8BCD", "food"],
  ["\uC775\uB2E4", "\u719F\u3001\u6210\u719F", 63510, "\uC775\uB530", "\u52A8\u8BCD", "food"],
  ["\uC11C\uB958", "\u6587\u4EF6\u3001\u6750\u6599", 62870, "\uC11C\uB958", "\u540D\u8BCD", "study"],
  ["\uCC44\uC18C", "\u83DC\u3001\u852C\u83DC", 72036, "\uCC44\u02D0\uC18C", "\u540D\u8BCD", "food"],
  ["\uAC04\uC7A5", "\u9171\u6CB9", 70704, "\uAC04\uC7A5", "\u540D\u8BCD", "food"],
  ["\uAD50\uD658", "\u8C03\u6362\u3001\u4EA4\u6362\u3001\u4E92\u6362\u3001\u4EA4\u6D41", 37628, "\uAD50\uD658", "\u540D\u8BCD", "shopping"],
  ["\uB2E4\uCE58\uB2E4", "\u53D7\u4F24\u3001\u8D1F\u4F24\u3001\u5F04\u4F24\u3001\u53D7\u523A\u6FC0\u3001\u4F24\u611F\u60C5", 73400, "\uB2E4\uCE58\uB2E4", "\u52A8\u8BCD", "health"],
  ["\uC545\uAE30", "\u4E50\u5668", 71368, "\uC545\uB07C", "\u540D\u8BCD", "leisure"],
  ["\uD654\uAC00", "\u753B\u5BB6", 73228, "\uD654\u02D0\uAC00", "\u540D\u8BCD", "leisure"],
  ["\uAD6C\uACBD\uD558\uB2E4", "\u89C2\u770B\u3001\u89C2\u8D4F\u3001\u770B\u70ED\u95F9\u3001\u89C1\u3001\u63A5\u89E6", 62355, "\uAD6C\u02D0\uACBD\uD558\uB2E4", "\u52A8\u8BCD", "leisure"],
  ["\uC57C\uCC44", "\u852C\u83DC", 90066, "\uC57C\u02D0\uCC44", "\u540D\u8BCD", "food"],
  ["\uD314\uB9AC\uB2E4", "\u88AB\u5356\u6389\u3001\u88AB\u5356\u51FA\u3001\u88AB\u5356", 71483, "\uD314\uB9AC\uB2E4", "\u52A8\u8BCD", "shopping"],
  ["\uB300\uD559\uC6D0", "\u7814\u7A76\u751F\u9662", 66290, "\uB300\u02D0\uD558\uAD8C", "\u540D\u8BCD", "study"],
  ["\uBCC0\uD638\uC0AC", "\u5F8B\u5E08", 58560, "\uBCC0\u02D0\uD638\uC0AC", "\u540D\u8BCD", "travel"],
  ["\uB2F9\uADFC", "\u80E1\u841D\u535C", 49463, "\uB2F9\uADFC", "\u540D\u8BCD", "food"],
  ["\uBC18\uCC2C", "\u83DC\u3001\u83DC\u80B4", 57641, "\uBC18\uCC2C", "\u540D\u8BCD", "food"],
  ["\uC548\uCABD", "\u91CC\u8FB9\u3001\u91CC\u5934\u3001\u4EE5\u5185\u3001\u5185", 73063, "\uC548\uCABD", "\u540D\u8BCD", "travel"],
  ["\uC138\uB2E4", "\u5F3A\u3001\u731B\u3001\u5927", 64132, "\uC138\u02D0\uB2E4", "\u5F62\u5BB9\u8BCD", "health"],
  ["\uD30C", "\u8471\u3001\u5927\u8471", 71303, "\uD30C", "\u540D\u8BCD", "food"],
  ["\uD559\uC6D0", "\u5B66\u9662\u3001\u5B66\u6821\u3001\u8865\u4E60\u73ED\u3001\u57F9\u8BAD\u73ED", 72425, "\uD558\uAD8C", "\u540D\u8BCD", "study"],
  ["\uC720\uCE58\uC6D0", "\u5E7C\u513F\u56ED", 70222, "\uC720\uCE58\uC6D0", "\u540D\u8BCD", "study"],
  ["\uC804\uACF5", "\u4E13\u4E1A\u3001\u4E13\u653B\u3001\u4E3B\u4FEE", 70828, "\uC804\uACF5", "\u540D\u8BCD", "study"],
  ["\uAC10\uC790", "\u9A6C\u94C3\u85AF\u3001\u571F\u8C46", 85863, "\uAC10\uC790", "\u540D\u8BCD", "food"],
  ["\uAD50\uD1B5\uC0AC\uACE0", "\u4EA4\u901A\u4E8B\u6545", 35968, "\uAD50\uD1B5\uC0AC\uACE0", "\u540D\u8BCD", "travel"],
  ["\uC6D4\uAE09", "\u6708\u85AA\u3001\u6708\u5DE5\u8D44", 69619, "\uC6D4\uAE09", "\u540D\u8BCD", "shopping"],
  ["\uC720\uD589", "\u6D41\u884C\u3001\u65F6\u5C1A\u3001\u65F6\u9AE6", 70900, "\uC720\uD589", "\u540D\u8BCD", "leisure"],
  ["\uBB3C\uACE0\uAE30", "\u9C7C", 56181, "\uBB3C\uAF2C\uAE30", "\u540D\u8BCD", "nature"],
  ["\uC5BC\uC74C", "\u51B0\u3001\u51BB\u4F24", 67327, "\uC5B4\uB984", "\u540D\u8BCD", "food"],
  ["\uC810\uC218", "\u5206\u6570\u3001\u79CD\u6570", 70866, "\uC810\uC464 / \uC810\uC218", "\u540D\u8BCD", "study"],
  ["\uD1B5\uC7A5", "\u5B58\u6298", 71295, "\uD1B5\uC7A5", "\u540D\u8BCD", "shopping"],
  ["\uBB34", "\u841D\u535C", 54831, "\uBB34\u02D0", "\u540D\u8BCD", "food"],
  ["\uCE58\uB8CC\uD558\uB2E4", "\u6CBB\u7597", 72154, "\uCE58\uB8CC\uD558\uB2E4", "\u52A8\u8BCD", "health"],
  ["\uAD6D", "\u6C64\u3001\u6C64\u6C34\u3001\u6C64\u6C41", 36778, "\uAD6D", "\u540D\u8BCD", "food"],
  ["\uBBF8\uC220\uAD00", "\u7F8E\u672F\u9986", 56220, "\uBBF8\u02D0\uC220\uAD00", "\u540D\u8BCD", "leisure"],
  ["\uC0C1", "\u5956\u3001\u5956\u8D4F", 62113, "\uC0C1", "\u540D\u8BCD", "study"],
  ["\uC2DD\uB2E4", "\u51C9\u3001\u6D88\u9000\u3001\u51CF\u9000", 30204, "\uC2DD\uB530", "\u52A8\u8BCD", "food"],
  ["\uB178\uB798\uBC29", "\u7EC3\u6B4C\u623F\u3001\u7EC3\u6B4C\u5385", 40105, "\uB178\uB798\uBC29", "\u540D\u8BCD", "leisure"],
  ["\uB9E4\uB2E4", "\u7CFB\u3001\u7ED1\u3001\u6253", 26487, "\uB9E4\u02D0\uB2E4", "\u52A8\u8BCD", "shopping"],
  ["\uBA38\uB9AC\uCE74\uB77D", "\u53D1\u4E1D", 55381, "\uBA38\uB9AC\uCE74\uB77D", "\u540D\u8BCD", "health"],
  ["\uAC08\uC544\uC785\uB2E4", "\u6362\u3001\u6362\u7A7F", 53830, "\uAC00\uB77C\uC785\uB530", "\u52A8\u8BCD", "shopping"],
  ["\uBC30\uCD94", "\u767D\u83DC", 58433, "\uBC30\u02D0\uCD94", "\u540D\u8BCD", "food"],
  ["\uB3C5\uC11C", "\u8BFB\u4E66", 48896, "\uB3C5\uC368", "\u540D\u8BCD", "leisure"],
  ["\uC811\uC2DC", "\u789F\u5B50\u3001\u789F", 70874, "\uC811\uC528", "\u540D\u8BCD", "food"],
  ["\uD638\uC218", "\u6E56\u3001\u6E56\u6CCA", 73225, "\uD638\uC218", "\u540D\u8BCD", "nature"],
  ["\uAC74\uB108\uAC00\uB2E4", "\u8FC7\u3001\u8DE8\u8FC7\u3001\u6E21\u8FC7\u3001\u53BB", 60092, "\uAC74\u02D0\uB108\uAC00\uB2E4", "\u52A8\u8BCD", "travel"],
  ["\uC785\uD559\uD558\uB2E4", "\u5165\u5B66", 68785, "\uC774\uD30C\uCE74\uB2E4", "\u52A8\u8BCD", "study"],
  ["\uAE40", "\u6742\u8349", 45118, "\uAE40\u02D0", "\u540D\u8BCD", "nature"],
  ["\uB3D9\uC804", "\u786C\u5E01\u3001\u94A2\u955A\u3001\u94DC\u94B1", 48655, "\uB3D9\uC804", "\u540D\u8BCD", "shopping"],
  ["\uD1A0\uB07C", "\u5154\u3001\u5154\u5B50", 89388, "\uD1A0\uB07C", "\u540D\u8BCD", "nature"],
  ["\uBC1C\uAC00\uB77D", "\u811A\u8DBE", 56554, "\uBC1C\uAE4C\uB77D", "\u540D\u8BCD", "health"],
  ["\uC778\uD615", "\u5A03\u5A03", 70776, "\uC778\uD615", "\u540D\u8BCD", "leisure"],
  ["\uC804\uCCA0", "\u8F7B\u8F68", 70836, "\uC804\u02D0\uCCA0", "\u540D\u8BCD", "travel"],
  ["\uC2DD\uBE75", "\u5410\u53F8\u9762\u5305", 65318, "\uC2DD\uBE75", "\u540D\u8BCD", "food"],
  ["\uCC2C\uBB3C", "\u51B7\u6C34\u3001\u51B0\u6C34", 71464, "\uCC2C\uBB3C", "\u540D\u8BCD", "food"],
  ["\uD0DC\uD48D", "\u53F0\u98CE", 72181, "\uD0DC\uD48D", "\u540D\u8BCD", "nature"],
  ["\uB0C4\uBE44", "\u5C0F\u9505\u3001\u6C64\u9505\u3001\u94DD\u9505", 41163, "\uB0C4\uBE44", "\u540D\u8BCD", "food"],
  ["\uBC40", "\u86C7", 58639, "\uBC40\u02D0", "\u540D\u8BCD", "nature"],
  ["\uB41C\uC7A5", "\u5927\u9171", 48241, "\uB41C\u02D0\uC7A5 / \uB48C\u02D0\uC7A5", "\u540D\u8BCD", "food"],
  ["\uC720\uD589\uD558\uB2E4", "\u6D41\u884C\u3001\u65F6\u5C1A\u3001\u65F6\u9AE6", 62366, "\uC720\uD589\uD558\uB2E4", "\u52A8\u8BCD", "leisure"],
  ["\uD55C\uC794", "\u4E00\u676F\u3001\u4E00\u76C5", 72462, "\uD55C\uC794", "\u540D\u8BCD", "food"],
  ["\uC18D\uC637", "\u5185\u8863", 64274, "\uC18C\u02D0\uACE7", "\u540D\u8BCD", "shopping"],
  ["\uBA4B", "\u98CE\u59FF\u3001\u98CE\u5EA6\u3001\u6C14\u8D28\u3001\u98CE\u91C7\u3001\u97F5\u5473", 54982, "\uBA3F", "\u540D\u8BCD", "shopping"],
  ["\uC8FC\uBB38\uD558\uB2E4", "\u8BA2\u8D2D\u3001\u9884\u5B9A\u3001\u4E0B\u5355\u3001\u8981\u6C42", 91768, "\uC8FC\u02D0\uBB38\uD558\uB2E4", "\u52A8\u8BCD", "shopping"],
  ["\uC8FC\uC0AC", "\u6CE8\u5C04", 91770, "\uC8FC\u02D0\uC0AC", "\u540D\u8BCD", "health"],
  ["\uB450\uBD80", "\u8C46\u8150", 45275, "\uB450\uBD80", "\u540D\u8BCD", "food"],
  ["\uC624\uB978\uC190", "\u53F3\u624B", 68100, "\uC624\uB978\uC190", "\u540D\u8BCD", "health"],
  ["\uD750\uB9AC\uB2E4", "\u6A21\u7CCA\u3001\u6A21\u6A21\u7CCA\u7CCA\u3001\u6655\u4E4E\u4E4E\u3001\u53D8\u6D51\u6D4A\u3001\u6D51", 89184, "\uD750\uB9AC\uB2E4", "\u5F62\u5BB9\u8BCD", "nature"],
  ["\uACE0\uCD94\uC7A5", "\u97E9\u5F0F\u8FA3\u6912\u9171", 18359, "\uACE0\uCD94\uC7A5", "\u540D\u8BCD", "food"],
  ["\uAD6D\uC218", "\u9762\u3001\u9762\u6761", 38579, "\uAD6D\uC464", "\u540D\u8BCD", "food"],
  ["\uBC18\uC9C0", "\u6212\u6307", 57661, "\uBC18\uC9C0", "\u540D\u8BCD", "shopping"],
  ["\uC2DD\uCD08", "\u98DF\u918B", 65326, "\uC2DD\uCD08", "\u540D\u8BCD", "food"],
  ["\uC2E0\uD63C\uC5EC\uD589", "\u871C\u6708\u65C5\u884C\u3001\u871C\u6708\u65C5\u6E38", 66281, "\uC2E0\uD63C\uB140\uD589", "\u540D\u8BCD", "leisure"],
  ["\uC785\uC6D0", "\u4F4F\u9662", 70791, "\uC774\uBDA0", "\u540D\u8BCD", "health"],
  ["\uB450\uD1B5", "\u5934\u75DB\u3001\u5934\u75BC", 48344, "\uB450\uD1B5", "\u540D\u8BCD", "health"],
  ["\uD55C\uC794\uD558\uB2E4", "\u559D\u4E00\u676F", 62372, "\uD55C\uC794\uD558\uB2E4", "\u52A8\u8BCD", "food"],
  ["\uAC00\uC694", "\u6B4C\u8C23", 63794, "\uAC00\uC694", "\u540D\u8BCD", "leisure"],
  ["\uAC10\uC0C1", "\u611F\u60F3\u3001\u611F\u53D7", 14239, "\uAC10\u02D0\uC0C1", "\u540D\u8BCD", "leisure"],
  ["\uACF5\uC9DC", "\u767D\u3001\u514D\u8D39", 24126, "\uACF5\uC9DC", "\u540D\u8BCD", "shopping"],
  ["\uBAA8\uAE30", "\u868A\u5B50", 55757, "\uBAA8\u02D0\uAE30", "\u540D\u8BCD", "nature"],
  ["\uC67C\uC190", "\u5DE6\u624B", 67861, "\uC67C\u02D0\uC190 / \uC6EC\u02D0\uC190", "\u540D\u8BCD", "health"],
  ["\uC785\uC6D0\uD558\uB2E4", "\u4F4F\u9662", 62373, "\uC774\uBDA0\uD558\uB2E4", "\u52A8\u8BCD", "health"],
  ["\uC7A5\uB09C\uAC10", "\u73A9\u5177", 71207, "\uC7A5\uB09C\uAE5C", "\u540D\u8BCD", "leisure"],
  ["\uC74C\uB8CC\uC218", "\u996E\u7528\u6C34\u3001\u996E\u6599", 71113, "\uC74C\u02D0\uB1E8\uC218", "\u540D\u8BCD", "food"],
  ["\uAD00\uAD11\uC9C0", "\u666F\u533A\u3001\u666F\u70B9\u3001\u65C5\u6E38\u80DC\u5730", 22397, "\uAD00\uAD11\uC9C0", "\u540D\u8BCD", "leisure"],
  ["\uBC30\uB2EC", "\u914D\u9001\u3001\u6295\u9012\u3001\u9001\u8D27", 58797, "\uBC30\u02D0\uB2EC", "\u540D\u8BCD", "shopping"],
  ["\uAE30\uCE68", "\u54B3\u55FD\u3001\u5E72\u54B3", 38465, "\uAE30\uCE68", "\u540D\u8BCD", "health"],
  ["\uCC0C\uB2E4", "\u53D1\u80D6\u3001\u957F\u8198", 62375, "\uCC0C\uB2E4", "\u52A8\u8BCD", "health"],
  ["\uC878\uB2E4", "\u6253\u76F9\u513F\u3001\u6253\u778C\u7761", 63501, "\uC878\u02D0\uB2E4", "\u52A8\u8BCD", "health"],
  ["\uD560\uC778", "\u6253\u6298\u3001\u6298\u6263\u3001\u4F18\u60E0\u3001\u51CF\u4EF7\u3001\u964D\u4EF7", 72464, "\uD558\uB9B0", "\u540D\u8BCD", "shopping"],
  ["\uC190\uC218\uAC74", "\u624B\u5E15\u3001\u624B\u7EE2", 65102, "\uC190\uC464\uAC74", "\u540D\u8BCD", "shopping"],
  ["\uC791\uC544\uC9C0\uB2E4", "\u53D8\u5C0F", 71201, "\uC790\uAC00\uC9C0\uB2E4", "\u52A8\u8BCD", "health"],
  ["\uBAB8\uC0B4", "\u6D51\u8EAB\u96BE\u53D7\u3001\u8FC7\u52B3\u800C\u75C5", 54741, "\uBAB8\uC0B4", "\u540D\u8BCD", "health"],
  ["\uC74C\uC545\uAC00", "\u97F3\u4E50\u5BB6", 71117, "\uC73C\uB9C9\uAE4C", "\u540D\u8BCD", "leisure"],
  ["\uCE58\uACFC", "\u7259\u79D1", 72153, "\uCE58\uAF48", "\u540D\u8BCD", "health"],
  ["\uC0AC\uC9C4\uAE30", "\u7167\u76F8\u673A\u3001\u76F8\u673A", 66655, "\uC0AC\uC9C4\uAE30", "\u540D\u8BCD", "leisure"],
  ["\uD574\uC678\uC5EC\uD589", "\u6D77\u5916\u65C5\u884C\u3001\u5883\u5916\u6E38", 72474, "\uD574\u02D0\uC678\uC5EC\uD589 / \uD574\u02D0\uC6E8\uC5EC\uD589", "\u540D\u8BCD", "leisure"],
  ["\uC7AC\uCC44\uAE30", "\u6253\u55B7\u568F", 24966, "\uC7AC\uCC44\uAE30", "\u540D\u8BCD", "health"],
  ["\uB18D\uAD6C", "\u7BEE\u7403", 28323, "\uB18D\uAD6C", "\u540D\u8BCD", "leisure"],
  ["\uBAA9\uAC78\uC774", "\u9879\u94FE", 16150, "\uBAA9\uAEBC\uB9AC", "\u540D\u8BCD", "shopping"],
  ["\uCC45\uBC29", "\u4E66\u5E97", 24922, "\uCC45\uBE75", "\u540D\u8BCD", "shopping"],
  ["\uC7A5\uAC11", "\u624B\u5957", 24764, "\uC7A5\u02D0\uAC11", "\u540D\u8BCD", "shopping"],
  ["\uB3D9\uBB3C\uC6D0", "\u52A8\u7269\u56ED", 14804, "\uB3D9\u02D0\uBB34\uB908", "\u540D\u8BCD", "leisure"]
];

// ../../../../../../private/tmp/hangul-pages-release-tools/src/data/words.js
var source = "\u97E9\u56FD\u56FD\u7ACB\u56FD\u8BED\u9662\u300A\u97E9\u56FD\u8BED\u57FA\u7840\u8BCD\u5178\u300B";
var license = "CC BY-SA 2.0 KR";
var ruleStatus = "\u672A\u63D0\u4F9B\u901A\u7528\u97F3\u53D8\u63A8\u5BFC";
var dictionaryUrl = (id) => `https://krdict.korean.go.kr/chn/dicSearch/SearchView?ParaWordNo=${id}`;
var curatedWords = curatedWordEntries.map(([text, glossZh, sourceId, pronunciation, pos = "\u540D\u8BCD"]) => ({
  id: text,
  text,
  glossZh,
  pos,
  form: "\u8BCD\u5178\u8BCD\u5F62",
  romanization: wordRomanization[text],
  theme: curatedThemes[text],
  source,
  sourceUrl: sourceId ? dictionaryUrl(sourceId) : `https://krdict.korean.go.kr/eng/dicMarinerSearch/search?mainSearchWord=${encodeURIComponent(text)}&nation=eng`,
  license: "\u4E2D\u6587\u7B80\u91CA\u4E3A\u9879\u76EE\u81EA\u7F16\u3002\u8BCD\u5178\u6807\u97F3\u5F15\u7528\u91C7\u7528 CC BY-SA 2.0 KR\u3002",
  pronunciation,
  pronunciationStatus: pronunciation ? "\u5DF2\u6838\u5BF9\u8BCD\u5178\u6761\u76EE" : "\u5F85\u6838\u5BF9",
  ruleStatus
}));
var words2 = [...curatedWords, ...commonWordEntries.map(([text, glossZh, sourceId, pronunciation, pos, theme]) => ({
  id: text,
  text,
  glossZh,
  pos,
  theme,
  form: "\u8BCD\u5178\u8BCD\u5F62",
  source,
  sourceUrl: dictionaryUrl(sourceId),
  license,
  romanization: romanizeDictionaryWord(text, pronunciation),
  romanizationInferred: true,
  pronunciation,
  pronunciationStatus: "\u56FD\u7ACB\u56FD\u8BED\u9662\u8BCD\u5178\u6807\u97F3",
  ruleStatus
}))];

// ../../../../../../private/tmp/hangul-pages-release-tools/src/data/word-themes.js
var wordThemes = {
  conversation: "\u65E5\u5E38\u6C9F\u901A",
  people: "\u4EBA\u7269\u4E0E\u5173\u7CFB",
  daily: "\u751F\u6D3B\u4E0E\u5BB6\u5C45",
  food: "\u9910\u996E\u4E0E\u98DF\u7269",
  shopping: "\u8D2D\u7269\u4E0E\u670D\u9970",
  travel: "\u51FA\u884C\u4E0E\u5730\u70B9",
  study: "\u5B66\u6821\u4E0E\u5DE5\u4F5C",
  health: "\u8EAB\u4F53\u4E0E\u5065\u5EB7",
  nature: "\u81EA\u7136\u4E0E\u5929\u6C14",
  leisure: "\u5174\u8DA3\u4E0E\u6587\u5316",
  time: "\u65F6\u95F4\u4E0E\u6570\u91CF",
  feelings: "\u60C5\u7EEA\u4E0E\u63CF\u8FF0",
  actions: "\u5E38\u7528\u52A8\u4F5C",
  grammar: "\u8FDE\u63A5\u4E0E\u529F\u80FD\u8BCD"
};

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
  const empty = { statuses: {}, lyricTexts: {}, favorites: [], reviewWords: [], lyricReview: [], reviewItems: [], recognizedCards: [], attempts: 0, correct: 0, hints: true };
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
var reviewPairs = (entries, field) => entries.filter((entry) => entry[field]).map((entry) => ({
  id: entry.id,
  korean: entry.text,
  match: entry[field],
  theme: entry.theme
}));
var vocabularyPairs = reviewPairs(words2, "glossZh");
var wordReadingPairs = reviewPairs(words2, "romanization");
const wordSpellingPairs = spellingPairs(words2);
const practiceTypes = {
  romanization: "罗马音 ↔ 韩字", spelling: "拼写", reading: "词语读音",
  meaning: "韩语词 ↔ 中文释义", mixed: "混合"
};
const spellingRoles = ["onset", "vowel", "coda"];
const spellingLabels = { onset: "初声（辅音）", vowel: "中声（元音）", coda: "收音（终声）" };
var themeCounts = Object.fromEntries(Object.keys(wordThemes).map((theme) => [theme, words2.filter((word) => word.theme === theme).length]));
var wordPageSize = 24;
var app = document.querySelector("#app");
var progress = loadProgress();
const linkedPages = { "#guide": "guide", "#cards": "cards" };
var state = {
  soundRule: soundRules[0].id,
  soundExample: soundRules[0].examples[0],
  lyricLine: 0,
  lyricToken: -1,
  lyricPart: 0,
  lyricInlineOpen: false,
  lyricDraft: void 0,
  glossDraft: void 0,
  page: linkedPages[location.hash] ?? "letters",
  recognition: { mode: "letters", letterLevel: "all", wordLevel: "all", topic: "all", index: 0, flipped: false },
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
  wordTheme: "all",
  wordPage: 0,
  vocabularyQuery: "",
  listOnly: false,
  fromCombination: false,
  board: { onset: "\u3131", vowel: "\u314F", coda: "" },
  input: "\uD55C\uAE00",
  inputPart: 0,
  question: null,
  picked: -1,
  answerCorrect: null,
  spelling: null,
  reviewListOpen: false,
  practiceType: "mixed",
  practiceScope: "all",
  practiceTheme: Object.keys(wordThemes)[0],
  lastPrompt: ""
};
var romanizationSource = "https://www.korean.go.kr/front_eng/roman/roman_01.do";
const pages = {
  letters: { label: "字母", icon: "▦" },
  cards: { label: "认字卡", icon: "▣" },
  words: { label: "词汇", icon: "▤" },
  sounds: { label: "音变", icon: "⇄" },
  review: { label: "复习", icon: "↻" },
  lyrics: { label: "歌词", icon: "♪" },
  build: { label: "拼字", icon: "⊞" },
  guide: { label: "指南", icon: "ⓘ" }
};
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
function audio(text, label = "\u542C\u53D1\u97F3", accessibleLabel = `${label} ${text}`) {
  return button(
    "speak",
    text,
    `<span aria-hidden="true">\u25D6))</span> ${label}`,
    `class="audio" aria-label="${esc(accessibleLabel)}" ${voice() ? "" : "disabled"}`
  );
}
function speechStatus() {
  return voice() ? "\u8BBE\u5907\u97E9\u8BED\u8BED\u97F3 \xB7 \u5408\u6210\u6717\u8BFB" : "\u5F53\u524D\u8BBE\u5907\u672A\u63D0\u4F9B\u672C\u5730\u97E9\u8BED\u8BED\u97F3";
}
let visitCount = "_";
async function refreshVisitCount() {
  try {
    const response = await fetch("https://raw.githubusercontent.com/citrusX/hangul-decode/traffic-data/visits.json", {
      cache: "no-cache", credentials: "omit", referrerPolicy: "no-referrer",
    });
    if (!response.ok) return;
    const { visits } = await response.json();
    if (!Number.isSafeInteger(visits) || visits < 0) return;
    visitCount = visits.toLocaleString("zh-CN");
    const count = document.querySelector("#site-visit-count");
    if (count) count.textContent = visitCount;
  } catch {
    // Retain the last displayed value if the public count is temporarily unavailable.
  }
}

function shell(content) {
  return `<header class="site-header"><div class="header-inner">
    ${button("page", "letters", '<img class="brand-icon" src="./gasadecode-mark.png" alt="" width="48" height="48"><span>Gasa<span class="brand-accent">Decode</span><small>歌词拆解</small></span>', 'class="brand" aria-label="GasaDecode 字母首页"')}
    <nav aria-label="\u4E3B\u5BFC\u822A">${Object.entries(pages).map(([page, { label, icon }]) => button(
    "page",
    page,
    `<span class="nav-icon" aria-hidden="true">${icon}</span>${label}`,
    `class="nav-tab" ${state.page === page ? 'aria-current="page"' : ""}`
  )).join("")}</nav>
    ${button("hints", "", `<span class="switch-track" aria-hidden="true"></span><span>\u5B66\u4E60\u63D0\u793A</span>`, `class="hint-toggle" ${active2(progress.hints)}`)}
    </div></header>
    <main id="main" tabindex="-1">${content}</main>
    <footer class="site-footer"><div><strong>GasaDecode</strong><span>歌词拆解 · \u5B66\u4E60\u8BB0\u5F55\u4FDD\u5B58\u5728\u6B64\u6D4F\u89C8\u5668</span></div>
      <div class="footer-sources"><a href="https://www.korean.go.kr/kornorms/m/m_regltn.do?regltn_code=0002" target="_blank" rel="noopener noreferrer">\u6807\u51C6\u53D1\u97F3\u4F9D\u636E \u2197</a>
    <a href="${romanizationSource}" target="_blank" rel="noopener noreferrer">\u7F57\u9A6C\u5B57\u89C4\u8303 \u2197</a></div><p class="site-singalong">有<span id="site-visit-count">${visitCount}</span>个人在学唱歌🎵</p></footer>`;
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
  const principal = word.pronunciation?.split(" / ")[0];
  if (principal && principal.replaceAll("\u02D0", "") !== word.text) return `<small class="word-sound-hint">\u8BCD\u5178\u8BFB\u97F3 ${ko(principal)}</small>`;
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
  const results = query ? lexicon.find(query) : lexicon.words.filter((entry) => (state.wordTheme === "all" || entry.theme === state.wordTheme) && (!text || entry.text.includes(text) || entry.glossZh.includes(text))).map((word) => ({ word, positions: [] }));
  const pageCount = Math.max(1, Math.ceil(results.length / wordPageSize));
  const page = Math.min(state.wordPage, pageCount - 1);
  const theme = wordThemes[state.wordTheme];
  const syllable = current?.parts[state.wordPart]?.syllable;
  const isSelected = current && !state.listOnly;
  const [reading, , type, note, article, source2] = lyricReadings[current?.text] ?? [];
  const change = article ? { reading, type, note, article, source: source2 } : current?.pronunciation && current.pronunciation.split(" / ").some((form) => form.replaceAll("\u02D0", "") !== current.text) ? { reading: current.pronunciation, type: "\u5199\u6CD5\u4E0E\u8BFB\u97F3\u5BF9\u7167", note: "\u4EE5\u4E0B\u6309\u97E9\u56FD\u56FD\u7ACB\u56FD\u8BED\u9662\u8BCD\u5178\u6807\u97F3\u663E\u793A\uFF0C\u53D8\u5316\u7684\u5B57\u6BCD\u5DF2\u6807\u51FA\u3002" } : null;
  return heading("\u4ECE\u97F3\u8282\u5230\u8BCD\u4E49", '\u5E38\u7528\u8BCD\u6C47<span class="title-dot">\u3002</span>', `\u6309\u4E3B\u9898\u5B66 ${words2.length.toLocaleString("zh-CN")} \u4E2A\u97E9\u8BED\u5E38\u7528\u8BCD\uFF0C\u4E5F\u53EF\u4EE5\u6309\u97E9\u6587\u6216\u4E2D\u6587\u641C\u7D22\u3002`) + `${query ? "" : `<section class="panel tool-panel vocabulary-topics"><h2>\u6309\u4E3B\u9898\u5B66\u4E60</h2>
      <div class="scope-buttons" role="group" aria-label="\u8BCD\u6C47\u4E3B\u9898">${[["all", "\u5168\u90E8\u8BCD\u6C47"], ...Object.entries(wordThemes)].map(([id, label]) => button("word-theme", id, `${label} <small>${themeCounts[id] ?? words2.length}</small>`, active2(state.wordTheme === id))).join("")}</div></section>`}
    <div class="workspace tool-workspace vocabulary"><section class="panel tool-panel" id="vocabulary-list" tabindex="-1"><div class="section-head">
    <div><h2>${query ? `\u5339\u914D ${ko(query.glyph)}` : theme ?? "\u5168\u90E8\u8BCD\u6C47"} <small>${results.length}</small></h2></div>
    ${query ? button("clear-lookup", "", "\u67E5\u770B\u5168\u90E8\u8BCD\u6C47", 'class="text-btn"') : theme ? button("practice-theme", state.wordTheme, "\u7EC3\u4E60\u672C\u4E3B\u9898 \u2192", 'class="text-btn"') : ""}</div>
    <form id="word-search"><label for="word-query">\u67E5\u627E\u97E9\u6587\u6216\u4E2D\u6587\u91CA\u4E49</label><div class="form-row">
      <input id="word-query" name="query" value="${esc(state.vocabularyQuery)}" maxlength="80" placeholder="\u4F8B\u5982 \u4E66 \u6216 \uCC45">
      <button type="submit" class="primary">\u67E5\u627E</button></div></form>
    ${resultRows(results.slice(page * wordPageSize, (page + 1) * wordPageSize), { showPronunciation: state.fromCombination })}
    ${pageCount > 1 ? `<div class="word-pagination" aria-label="\u8BCD\u6C47\u5206\u9875">
      ${button("word-page", page - 1, "\u4E0A\u4E00\u9875", `class="text-btn" ${page === 0 ? "disabled" : ""}`)}
      <span>\u7B2C ${page + 1} / ${pageCount} \u9875</span>
      ${button("word-page", page + 1, "\u4E0B\u4E00\u9875", `class="text-btn" ${page === pageCount - 1 ? "disabled" : ""}`)}</div>` : ""}</section>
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
        ${romanizationHint(current.romanization, current.romanizationInferred ? "\u8BCD\u6761\u7F57\u9A6C\u5B57\uFF08\u6309\u8BCD\u5178\u6807\u97F3\u63A8\u5199\uFF09" : "\u8BCD\u6761\u7F57\u9A6C\u5B57")}
        <div class="definition">${esc(current.glossZh)} <span>${current.pos} \xB7 ${current.form}</span></div>
      </div>${nounIllustration(current)}</div>
      ${progress.hints && change ? soundChange(change, current.text) : ""}
      ${initialSoundNote(current.parts[0]?.syllable)}
      ${progress.hints ? `<div class="pronunciation"><h3>\u8BCD\u5178\u6807\u97F3 ${current.pronunciation ? ko(current.pronunciation) : "\u5F85\u6838\u5BF9"}</h3>
        <p>${current.pronunciationStatus}${current.pronunciation?.includes("\u02D0") ? " \xB7 \u02D0 \u8868\u793A\u957F\u97F3" : ""}</p></div>` : ""}
      ${syllable ? romanizationHint(romanizeSyllable(syllable.glyph), `${syllable.glyph} \xB7 \u5355\u97F3\u8282\u7F57\u9A6C\u5B57`) + partsRow(syllable) + button("lookup-syllable", syllable.glyph, "\u627E\u542B\u6B64\u97F3\u8282\u7684\u8BCD \u2192", 'class="text-btn expand-btn"') : ""}
      <div class="action-line">${audio(current.text)}<span class="media-state">${speechStatus()}</span></div>
      <p class="source"><a href="${current.sourceUrl}" target="_blank" rel="noopener noreferrer">${current.source} \u2197</a>
      <br>${current.romanizationInferred ? "\u4E2D\u6587\u91CA\u4E49\u4E0E\u6807\u97F3\u6458\u81EA\u8BCD\u5178" : "\u4E2D\u6587\u7B80\u91CA\u4E3A\u81EA\u7F16 \xB7 \u8BCD\u5178\u6807\u97F3"} \xB7 <a href="https://creativecommons.org/licenses/by-sa/2.0/kr/" target="_blank" rel="noopener noreferrer">CC BY-SA 2.0 KR</a></p>` : '<p class="empty">\u9009\u62E9\u4E00\u4E2A\u8BCD\u67E5\u770B\u4E2D\u6587\u91CA\u4E49\u3001\u8BCD\u5178\u6807\u97F3\u548C\u9010\u5B57\u7ED3\u6784\u3002</p>'}</section></div>`;
}
function makeQuestion() {
  state.picked = -1;
  state.answerCorrect = null;
  const lyricGroups = [
    { type: "reading", pairs: reviewPairs(progress.lyricReview, "romanization"), distractors: wordReadingPairs },
    { type: "meaning", pairs: reviewPairs(progress.lyricReview, "glossZh"), distractors: vocabularyPairs },
    { type: "spelling", pairs: spellingPairs(progress.lyricReview) }
  ].map((group) => ({ ...group, source: "lyrics" }));
  const vocabularyGroups = [
    { type: "reading", pairs: wordReadingPairs },
    { type: "meaning", pairs: vocabularyPairs },
    { type: "spelling", pairs: wordSpellingPairs }
  ].map((group) => ({ ...group, source: "vocabulary", pairs: state.practiceScope === "theme"
    ? group.pairs.filter((pair) => pair.theme === state.practiceTheme) : group.pairs }));
  const groups = state.practiceScope === "lyrics" ? lyricGroups
    : ["vocabulary", "theme"].includes(state.practiceScope) ? vocabularyGroups
      : [...letterMatching, ...vocabularyGroups, ...lyricGroups];
  const selected = groups.filter((group) => state.practiceType === "mixed" || state.practiceType === group.type);
  const pinned = new Set(progress.reviewItems.map(reviewItemKey));
  function eligible(type, id, source) {
    const manuallySaved = pinned.has(reviewItemKey({ type, id, source }));
    if (state.practiceScope === "saved") return manuallySaved;
    if (state.practiceScope !== "review" || manuallySaved) return true;
    if (source === "lyrics") return progress.lyricReview.find((card) => card.id === id)?.missed?.includes(type);
    if (type === "romanization") return [1, 3].includes(statusFor(id));
    return saved(id) || progress.reviewWords.includes(id);
  }
  state.question = makeReviewQuestion(selected, eligible, state.lastPrompt);
  state.lastPrompt = state.question?.id ?? "";
  state.spelling = state.question?.type === "spelling" ? {
    slots: Array.from({ length: state.question.syllableCount }, () => ({})),
    index: 0, role: "onset"
  } : null;
}

function spellingBoard() {
  const { slots, index, role } = state.spelling;
  const done = state.answerCorrect !== null;
  const current = slots[index];
  return `<div class="spelling-slots" role="group" aria-label="拼写音节">
    ${slots.map((slot, i) => {
      const preview = spelledSyllable(slot) ?? [slot.onset, slot.vowel, slot.coda].filter(Boolean).join("");
      return button("spelling-slot", i, preview ? ko(preview) : String(i + 1),
        `class="spelling-slot" ${active2(i === index)} aria-label="第 ${i + 1} 个音节，${esc(preview || "未填写")}" ${done ? "disabled" : ""}`);
    }).join("")}</div>
    ${done ? "" : `<div class="spelling-editor">
      <p class="media-state">第 ${index + 1} / ${slots.length} 个音节。没有收音时请选择「无收音」。</p>
      <div class="scope-buttons" role="group" aria-label="选择字母位置">
        ${spellingRoles.map((part) => button("spelling-role", part, spellingLabels[part], active2(part === role))).join("")}
      </div>
      <div class="spelling-keys" role="group" aria-label="${spellingLabels[role]}">
        ${letters[role].map((glyph) => button("spelling-key", glyph, glyph ? ko(glyph) : "无收音",
          `class="spelling-key${glyph ? "" : " spelling-key-empty"}" ${active2(current[role] === glyph)}`)).join("")}
      </div>
      <div class="action-line">${button("spelling-submit", "", "提交拼写",
        `id="spelling-submit" class="primary" ${spellingAnswer(slots) === null ? "disabled" : ""}`)}</div>
    </div>`}`;
}

function selectSpellingKey(glyph) {
  const { slots, index, role } = state.spelling;
  slots[index][role] = glyph;
  if (role !== "coda") {
    state.spelling.role = spellingRoles[spellingRoles.indexOf(role) + 1];
    return ".spelling-key";
  }
  if (spellingAnswer(slots) !== null) return "#spelling-submit";
  const next = slots.findIndex((slot, i) => i > index && spellingAnswer([slot]) === null);
  const unfinished = next === -1 ? slots.findIndex((slot) => spellingAnswer([slot]) === null) : next;
  state.spelling.index = unfinished;
  state.spelling.role = spellingRoles.find((part) => slots[unfinished][part] === undefined);
  return ".spelling-key";
}

function savedQuestionList() {
  const items = progress.reviewItems;
  return `<section class="panel tool-panel">
    <div class="section-head"><h2>复习列表 <small>${items.length}</small></h2>
      ${items.length ? button("toggle-review-list", "", state.reviewListOpen ? "收起" : "查看",
        `class="text-btn" aria-expanded="${state.reviewListOpen}" aria-controls="saved-review-items"`) : ""}</div>
    ${items.length ? `<div id="saved-review-items" ${state.reviewListOpen ? "" : "hidden"}>
      <ul class="lyric-review-list">${items.map((item) => {
        const word = item.source === "lyrics" ? progress.lyricReview.find((card) => card.id === item.id) : lexicon.get(item.id);
        const label = practiceTypes[item.type];
        const text = word?.text ?? item.id;
        return `<li><span><strong>${ko(text)}</strong> <small>${label}</small></span>
          ${button("remove-review-item", reviewItemKey(item), "移出", `class="text-btn" aria-label="移出 ${esc(text)} 的${label}练习"`)}</li>`;
      }).join("")}</ul></div>` : '<p class="empty">练习时点「加入复习列表」，可在「我的复习列表」范围单独练习。</p>'}</section>`;
}

function removeReviewItem(key) {
  progress.reviewItems = progress.reviewItems.filter((item) => reviewItemKey(item) !== key);
  if (state.practiceScope === "saved" && state.question && reviewItemKey(state.question) === key) makeQuestion();
}

function recordReviewAnswer(correct) {
  const { type, id, source } = state.question;
  state.answerCorrect = correct;
  progress.attempts++;
  if (correct) progress.correct++;
  if (source === "lyrics") {
    const card = progress.lyricReview.find((entry) => entry.id === id);
    const missed = card.missed ?? [];
    card.missed = correct ? missed.filter((task) => task !== type) : [...new Set([...missed, type])];
  } else if (type === "romanization") {
    if (!correct) progress.statuses[id] = 3;
    else if (!statusFor(id)) progress.statuses[id] = 1;
  } else if (correct) {
    progress.reviewWords = progress.reviewWords.filter((word) => word !== id);
  } else if (!progress.reviewWords.includes(id)) {
    progress.reviewWords.push(id);
  }
  save();
}

function review() {
  const q = state.question;
  const favorites = progress.favorites.map((id) => lexicon.get(id)).filter(Boolean);
  const needsReview = [...letters.onset, ...letters.vowel].filter((glyph) => statusFor(glyph) === 3);
  const reviewWords = progress.reviewWords.map((id) => lexicon.get(id)).filter(Boolean);
  const lyricCard = q?.source === "lyrics" && progress.lyricReview.find((card) => card.id === q.id);
  const answerWord = lyricCard || q?.source === "vocabulary" && lexicon.get(q.id);
  const lettersAvailable = !["lyrics", "vocabulary", "theme"].includes(state.practiceScope);
  const choiceText = (value) => q.koreanPrompt ? esc(value) : ko(value);
  const isPinned = q && progress.reviewItems.some((item) => reviewItemKey(item) === reviewItemKey(q));
  const isSpelling = q?.type === "spelling";
  const emptyMessage = {
    saved: "这一题型的复习列表为空。切换到「全部题目」，再把想重练的题目加入列表。",
    lyrics: "当前没有可练习的歌词词条。可从歌词详情加入词组。"
  }[state.practiceScope] ?? "当前范围没有可练习的题目。可以切换到「全部题目」。";
  const progressCard = `<div class="progress-card"><div><span class="progress-icon" aria-hidden="true">\u2197</span>
    <span><small>\u5B57\u6BCD\u5B66\u4E60\u8FDB\u5EA6</small><strong>${seen()} <span>/ 40</span></strong></span></div>
    <progress aria-label="\u5DF2\u5F00\u59CB\u5B66\u4E60\u7684\u5B57\u6BCD" value="${seen()}" max="40"></progress></div>`;
  return heading("\u8BC6\u522B\u4E0E\u5DE9\u56FA", '\u590D\u4E60\u7EC3\u4E60<span class="title-dot">\u3002</span>', "练习字母、词语读音、中文释义和韩语拼写。", progressCard) + `<div class="workspace tool-workspace"><section class="panel tool-panel practice">
      <div class="section-head"><div><h2>考核练习</h2><p>\u7D2F\u8BA1\u7B54\u5BF9 ${progress.correct} / ${progress.attempts} \u9898</p></div>
        <select id="practice-scope" aria-label="\u7EC3\u4E60\u8303\u56F4"><option value="all">\u5168\u90E8\u9898\u76EE</option>
        <option value="review" ${state.practiceScope === "review" ? "selected" : ""}>\u5B66\u4E60\u4E2D\u3001\u9519\u9898\u53CA\u6536\u85CF</option>
        <option value="saved" ${state.practiceScope === "saved" ? "selected" : ""}>我的复习列表（${progress.reviewItems.length}）</option>
        <option value="vocabulary" ${state.practiceScope === "vocabulary" ? "selected" : ""}>\u5E38\u7528\u8BCD ${words2.length.toLocaleString("zh-CN")}</option>
        <option value="theme" ${state.practiceScope === "theme" ? "selected" : ""}>\u6309\u8BCD\u6C47\u4E3B\u9898</option>
        <option value="lyrics" ${state.practiceScope === "lyrics" ? "selected" : ""}>\u6B4C\u8BCD\u8BCD\u7EC4</option></select></div>
      ${state.practiceScope === "theme" ? `<label class="practice-theme" for="practice-theme">\u8BCD\u6C47\u4E3B\u9898 <select id="practice-theme">
        ${Object.entries(wordThemes).map(([id, label]) => `<option value="${id}" ${id === state.practiceTheme ? "selected" : ""}>${label}\uFF08${themeCounts[id]}\uFF09</option>`).join("")}</select></label>` : ""}
      <div class="scope-buttons">${Object.entries(practiceTypes)
        .filter(([type]) => lettersAvailable || type !== "romanization")
        .map(([type, label]) => button("practice-type", type, label, active2(type === state.practiceType))).join("")}</div>
      ${q ? `<div class="practice-question-head">
          <p tabindex="-1" class="practice-instruction">${q.instruction}</p>
          ${button("save-review-item", "", isPinned ? "✓ 已加入复习列表" : "＋ 加入复习列表",
            `class="text-btn review-save" ${active2(isPinned)}`)}
        </div><div class="practice-prompt">${q.koreanPrompt ? ko(q.prompt) : esc(q.prompt)}
          ${isSpelling ? `<p class="spelling-gloss">${esc(q.gloss)}</p>` : ""}
          ${answerWord ? `<div class="practice-prompt-audio">
            ${state.answerCorrect !== null && !q.koreanPrompt ? ko(answerWord.text, "practice-prompt-word") : ""}
            ${audio(answerWord.text, "听这个词", "听这个词")}</div>` : ""}</div>
        ${isSpelling ? spellingBoard() : `<div class="answer-grid">${q.choices.map((choice, i) => button("answer", i,
          choiceText(choice), `class="answer
           ${state.picked >= 0 && choice === q.answer ? "correct" : ""}
           ${state.picked === i && choice !== q.answer ? "incorrect" : ""}" ${state.picked >= 0 ? 'aria-disabled="true"' : ""}`)).join("")}</div>`}
        ${state.answerCorrect !== null ? `<div class="action-line"><p role="status">${state.answerCorrect
          ? "答对了！" : `正确答案是 ${choiceText(q.answer)}。已加入待复习。`}</p>
          ${button("next", "", "下一题 →", 'class="primary"')}</div>
          ${answerWord ? `<p class="media-state">韩字读音 ${ko(answerWord.reading ?? answerWord.pronunciation)} · 罗马字 ${esc(answerWord.romanization)} · ${esc(answerWord.glossZh)}</p>` : ""}` : ""}`
        : `<p class="empty">${emptyMessage}</p>`}</section>
      <div class="inspector">${savedQuestionList()}<section class="panel tool-panel"><h2>\u6B4C\u8BCD\u8BCD\u7EC4 <small>${progress.lyricReview.length}</small></h2>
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
  if (annotation.inferred || annotation.romanizationInferred) return "\u89C4\u5219\u63A8\u8BFB\u7F57\u9A6C\u5B57";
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
    ${romanizationHint(annotation.romanization, annotation.inferred || annotation.romanizationInferred ? "\u6309\u6807\u51C6\u7F57\u9A6C\u5B57\u89C4\u8303\u63A8\u5199" : annotation.article?.split("\u3001").includes("30") ? "\u6807\u51C6\u7F57\u9A6C\u5B57" : "\u6807\u51C6\u7F57\u9A6C\u5B57\uFF08\u6309\u539F\u5219\u8BFB\u6CD5\uFF09")}`;
}
function pronunciationLesson(original, annotation, syllableDetail, connectedDetails) {
  const hasChange = annotation.reading.split(" / ").some((form) => form.replaceAll("\u02D0", "") !== original);
  const steps = hasChange && annotation.type ? annotation.steps ?? pronunciationSteps[original] ?? [{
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
    <li><h3>\u539F\u9010\u5B57\u8BFB\u6CD5</h3><p>\u539F\u5199\u6CD5 ${ko(original)}</p>
      ${readingGuide(original, true)}
      <p class="media-state">\u628A\u6BCF\u4E2A\u5B57\u5206\u5F00\u5FF5\u65F6\u7684\u97E9\u5B57\u8BFB\u97F3\u548C\u5355\u97F3\u8282\u7F57\u9A6C\u5B57\u3002</p>${syllableDetail}</li>
    <li><h3>\u97F3\u53D8\u540E\u6574\u8BCD\u8BFB\u97F3</h3>${annotation.variants ? pronunciationVariants(original, annotation) : `<p>${ko(annotation.reading)}</p>${romanizationHint(annotation.romanization, lyricRomanizationLabel(annotation))}`}</li>
    <li><h3>\u97F3\u53D8\u4E0E\u539F\u56E0</h3>
      ${uiContextNote(annotation.uiContext)}
      ${annotation.variants || steps.length ? `<p><strong>${annotation.type}</strong></p>
      ${annotation.variantRules?.map((rule) => `<p>${esc(rule)}</p>`).join("") ?? ""}
      ${annotation.variants ? `${annotation.note ? `<p>${annotation.note}</p>` : ""}${annotation.steps?.length ? changes2 : ""}` : changes2}
      ${annotation.note && annotation.inferred && !annotation.variants ? `<p>${annotation.note}</p>` : ""}
      ${annotation.article ? `<a href="${readingSource}" target="_blank" rel="noopener noreferrer">\u6807\u51C6\u53D1\u97F3\u6CD5\u7B2C ${annotation.article} \u9879 \u2197</a>` : ""}
      ${annotation.source ? `<a href="${annotation.source}" target="_blank" rel="noopener noreferrer">\u56FD\u7ACB\u56FD\u8BED\u9662\u53C2\u8003 \u2197</a>` : ""}` : annotation.note ? `<p>${annotation.note}</p>` : hasChange ? `<p>\u4E0B\u9762\u5BF9\u7167\u539F\u5199\u6CD5\u4E0E\u8BCD\u5178\u6807\u97F3\u3002</p>${soundComparison(original, annotation.reading, "\u8BCD\u5178\u8BFB\u97F3")}` : "<p>\u5355\u72EC\u5FF5\u65F6\uFF0C\u6574\u8BCD\u8BFB\u97F3\u4FDD\u6301\u539F\u6837\u3002\u8FDE\u8BFB\u65F6\u53EF\u53C2\u8003\u8FD9\u91CC\u7684\u8DE8\u8BCD\u6807\u6CE8\u3002</p>"}
      ${connectedDetails}</li>
    </ol>`;
}
function lyricDetail(token, line, inline) {
  const part = token?.parts?.[state.lyricPart]?.syllable;
  const annotation = token?.annotation;
  const hints = progress.hints;
  const changesInLine = line?.phrases.filter(({ start, end }) => state.lyricToken >= start && state.lyricToken <= end) ?? [];
  const unpack = token?.parts && needsLyricBreakdown(token, changesInLine);
  const pronunciation = token?.parts ? `<div class="action-line">${audio(token.key, "\u6717\u8BFB\u8FD9\u4E2A\u8BCD")}
    <span class="media-state">${speechStatus()}</span></div>` : "";
  const translation = token?.parts ? lyricTranslation(token) : "";
  const reading = token?.parts ? ko(hints ? annotation.reading : token.raw) : "";
  const romanization = token?.parts ? romanizationHint(annotation.romanization, lyricRomanizationLabel(annotation)) : "";
  const overview = inline && token?.parts ? `<div class="lyric-reading-overview">
    <span class="lyric-reading-label">${hints ? "\u97E9\u5B57\u8BFB\u97F3" : "\u539F\u5199\u6CD5"}</span>
    ${hints && annotation.uiGroups ? annotation.uiGroups.map(({ role, variants }) => `<p class="lyric-possible-reading">
      <small>${role === "particle" ? "\u4F5C\u52A9\u8BCD" : "\u5C5E\u4E8E\u8BCD\u672C\u8EAB"}</small> ${ko([...new Set(variants.map((item) => item.form))].join(" / "))}</p>`).join("") : `<p class="lyric-word-reading">${reading}</p>`}${romanization}</div>` : "";
  const syllableDetail = unpack ? `<div class="input-parts word-parts">${inputParts(token.parts, state.lyricPart, "lyric-part")}</div>
    ${part ? romanizationHint(romanizeSyllable(part.glyph), "\u5355\u97F3\u8282\u7F57\u9A6C\u5B57") + partsRow(part, false) : ""}` : "";
  const breakdown = `${inferredReadingNote(annotation)}${unpack ? hints ? pronunciationLesson(
    token.key,
    annotation,
    syllableDetail,
    changesInLine.map((phrase) => soundChange(
      phrase,
      line.tokens.slice(phrase.start, phrase.end + 1).map((item) => item.raw).join("")
    )).join("") + initialSoundNote(token.parts[0]?.syllable)
  ) : syllableDetail : token?.parts ? `${inline ? "" : `<p class="lyric-word-reading">${reading}</p>${romanization}`}
      ${hints && annotation.note ? `<p class="media-state">${annotation.note}</p>` : ""}
      ${initialSoundNote(token.parts[0]?.syllable)}` : '<p class="empty">\u70B9\u9009\u6B4C\u8BCD\u4E2D\u7684\u97E9\u8BED\u8BCD\u8BED\u67E5\u770B\u8BFB\u97F3\u548C\u91CA\u4E49\u3002</p>'}`;
  const selection = `${state.lyricLine}:${state.lyricToken}`;
  const wasOpen = app.querySelector(`#lyric-breakdown[data-selection="${selection}"]`)?.open;
  return `<section class="panel tool-panel lyric-detail${inline ? " lyric-detail-inline" : ""}" id="lyric-detail" aria-label="\u6B4C\u8BCD\u8BCD\u8BED\u62C6\u89E3" tabindex="-1">
    <div class="section-head"><h2>${inline && token?.parts ? ko(token.key) : token?.parts && !unpack ? "\u6574\u8BCD\u8BFB\u97F3" : "\u8BCD\u8BED\u62C6\u89E3"}</h2>
      ${inline ? button("close-lyric-detail", "", "\u6536\u8D77\u5206\u6790", 'class="text-btn"') : ""}</div>
    ${pronunciation}
    ${inline ? `${overview}${translation}${breakdown.trim() ? `<details id="lyric-breakdown" class="lyric-breakdown"
      data-selection="${selection}" ${wasOpen ? "open" : ""}>
      <summary id="lyric-breakdown-toggle">\u8BE6\u7EC6\u62C6\u5B57\u4E0E\u97F3\u53D8</summary>${breakdown}</details>` : ""}` : `${translation}${breakdown}`}
  </section>`;
}
function lyricLineContent({ raw, tokens, phrases }, lineIndex, inline, detail) {
  if (!raw.trim()) return '<div class="lyric-break" aria-hidden="true"></div>';
  const selected = lineIndex === state.lyricLine ? state.lyricToken : -1;
  const hints = progress.hints;
  return `<div class="lyric-line"><div class="lyric-line-text">${tokens.map((item, tokenIndex) => {
    const pressed = tokenIndex === selected && (!inline || state.lyricInlineOpen);
    return item.parts ? button(
      "lyric-token",
      `${lineIndex}:${tokenIndex}`,
      `${ko(item.raw)}
      ${hints ? `<small>${item.annotation.romanization}</small>
        ${item.annotation.inferred ? '<small class="lyric-token-type">\u89C4\u5219\u63A8\u8BFB</small>' : item.annotation.type ? `<small class="lyric-token-type">${item.annotation.type}</small>` : ""}` : ""}`,
      `class="lyric-token ${hints && item.annotation?.type ? "has-change" : ""}"
      ${inline ? `aria-expanded="${pressed}"` : active2(pressed)} ${pressed ? 'aria-controls="lyric-detail"' : ""}`
    ) : `<span class="lyric-raw">${esc(item.raw)}</span>`;
  }).join("")}</div>
    ${inline && selected >= 0 ? detail : ""}
    ${!inline && hints && phrases.length ? `<div class="lyric-line-notes">${phrases.map((phrase) => soundChange(phrase, tokens.slice(phrase.start, phrase.end + 1).map((item) => item.raw).join(""))).join("")}</div>` : ""}
  </div>`;
}
function lyrics() {
  const original = lyricText();
  const lines = lyricAnalysis();
  const line = lines[state.lyricLine];
  const token = line?.tokens[state.lyricToken];
  const inline = lyricPortrait.matches;
  const detail = original && (!inline || state.lyricInlineOpen) ? lyricDetail(token, line, inline) : "";
  return heading(
    "\u9010\u884C\u8BA4\u8BFB",
    '\u6B4C\u8BCD\u5B66\u4E60<span class="title-dot">\u3002</span>',
    "\u70B9\u9009\u6B4C\u8BCD\u4E2D\u7684\u8BCD\uFF0C\u67E5\u770B\u8BFB\u97F3\u548C\u4E2D\u6587\u91CA\u4E49\uFF0C\u4E5F\u53EF\u4EE5\u52A0\u5165\u590D\u4E60\u3002"
  ) + `<div class="${original ? "workspace tool-workspace lyric-workspace" : "lyric-paste-only"}"><section class="panel tool-panel lyric-sheet">
      <h2>粘贴歌词</h2>
      <form id="lyric-form" method="post">
        <label for="lyric-input">歌词正文</label>
        <textarea id="lyric-input" name="lyrics" rows="6" maxlength="${lyricLimit}" spellcheck="false"
          aria-describedby="lyric-paste-note" placeholder="在这里粘贴韩文歌词，每段按原文换行。">${esc(state.lyricDraft ?? original)}</textarea>
        <p id="lyric-paste-note" class="media-state">原文由你粘贴提供，最多 6000 字符。歌词在当前浏览器中保存和分析。</p>
        <div class="action-line"><button class="primary" type="submit">保存并分析</button></div>
      </form>
      ${original ? `<div id="lyric-lines" class="lyric-lines" tabindex="-1" aria-label="\u9010\u884C\u6B4C\u8BCD">
        ${lines.map((item, index) => lyricLineContent(item, index, inline, detail)).join("")}</div>` : ""}</section>
      ${inline ? "" : detail}</div>`;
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
  state.lyricInlineOpen = false;
  state.glossDraft = void 0;
}
const recognitionLetterLevels = { all: "全部字母", basic: "基础字母", more: "扩展字母" };
const recognitionWordLevels = { all: "全部难度", open: "无收音", coda: "常见收音", advanced: "进阶组合与音变" };

const letterCards = ["basic", "more"].flatMap((level) => [
  ["onset", basicInitials], ["vowel", basicVowels]
].flatMap(([role, basics]) => letters[role]
  .filter((glyph) => basics.includes(glyph) === (level === "basic"))
  .map((glyph) => ({
    id: `letter:${role}:${glyph}`,
    text: glyph,
    level,
    name: jamoInfo(role, glyph).name,
    role: role === "onset" ? "初声 · 辅音" : "中声 · 元音",
    romanization: romanizeJamo(role, glyph),
    sample: role === "onset" ? compose(glyph, "ㅏ") : compose("ㅇ", glyph)
  }))));

const wordCards = cardWords.map((card) => {
  const word = lexicon.get(card.text);
  const reading = card.reading || word?.pronunciation ||
    analyzeLyrics(card.text, { readings: lyricReadings, dictionary: lexicon.get, connected: [] })[0].tokens[0].annotation.reading;
  const changed = reading.replaceAll("ː", "").split(/\s*\/\s*/u).some((form) => form !== card.text);
  return {
    ...card,
    romanization: romanizeDictionaryWord(card.text, reading),
    reading: changed ? reading : "",
    level: wordCardLevel([...card.text].map(decompose), changed),
    sourceUrl: card.sourceId ? dictionaryUrl(card.sourceId) : word?.sourceUrl
  };
});

function currentRecognitionDeck() {
  const { mode, topic, letterLevel, wordLevel } = state.recognition;
  if (mode === "letters") return letterCards.filter((card) => letterLevel === "all" || card.level === letterLevel);
  const levels = wordLevel === "all" ? ["open", "coda", "advanced"] : [wordLevel];
  return levels.flatMap((level) => wordCards.filter((card) =>
    card.level === level && (topic === "all" || card.topic === topic)
  ));
}

function recognitionCards() {
  const { mode, index, flipped, topic, wordLevel, letterLevel } = state.recognition;
  const lettersMode = mode === "letters";
  const deck = currentRecognitionDeck();
  const card = deck[index];
  const known = new Set(progress.recognizedCards);
  const knownCount = deck.filter((item) => known.has(item.id)).length;
  const filter = (id, label, options, selected) => `<label class="recognition-filter" for="${id}">${label}
    <select id="${id}">${Object.entries(options).map(([value, text]) =>
      `<option value="${value}" ${value === selected ? "selected" : ""}>${text}</option>`).join("")}</select></label>`;
  const cardBody = !card || !flipped ? "" : lettersMode
    ? `<span class="recognition-answer"><span>${ko(card.name)} · ${esc(card.romanization || "不写")}</span>
        <small>${card.role} · 示例 ${ko(card.sample)}</small></span>`
    : `<span class="recognition-answer"><span class="recognition-illustration" aria-hidden="true">${card.icon}</span>
        <strong>${esc(card.gloss)}</strong><small>罗马字 ${esc(card.romanization)}
          ${card.reading ? ` · 读音 ${ko(card.reading)}` : ""}</small></span>`;
  return heading("初学认读", '认字卡<span class="title-dot">。</span>', "先看韩字，想一想怎么读，再翻面看答案。") +
    `<div class="recognition-workspace">
      <section class="panel tool-panel recognition-options" aria-label="选择卡组">
        <div class="scope-buttons" role="group" aria-label="选择卡片类型">
          ${button("recognition-mode", "letters", `字母卡 ${letterCards.length}`, active2(lettersMode))}
          ${button("recognition-mode", "words", `生活词卡 ${wordCards.length}`, active2(!lettersMode))}
        </div>
        ${lettersMode ? filter("recognition-level", "字母范围", recognitionLetterLevels, letterLevel) :
          filter("recognition-topic", "主题", { all: "全部主题", ...cardTopics }, topic) +
          filter("recognition-level", "拼读难度", recognitionWordLevels, wordLevel)}
        <div class="recognition-progress"><p>本组已认识 <strong>${knownCount} / ${deck.length}</strong></p>
          <progress aria-label="本组已认识的卡片" value="${knownCount}" max="${deck.length || 1}"></progress></div>
      </section>
      <section class="panel tool-panel recognition-study" aria-label="认字练习">
        ${card ? `<p class="recognition-position" role="status">第 ${index + 1} 张 / ${deck.length}</p>
          ${button("recognition-flip", "", `
            <span class="recognition-glyph">${ko(card.text)}</span>
            ${cardBody}<span class="recognition-flip-label">${flipped ? "点击盖回" : "点击翻面"}</span>`,
            `id="recognition-card" class="recognition-card${flipped ? " is-flipped" : ""}"`)}
          ${flipped ? `<div class="recognition-answer-actions">
            ${lettersMode ? audio(card.name, "听名称") + audio(card.sample, "听示例") : audio(card.text, "听发音")}
            ${button("recognition-known", "", known.has(card.id) ? "✓ 已认识" : "标记认识了", `class="text-btn" ${active2(known.has(card.id))}`)}
          </div>${card.sourceUrl ? `<a class="recognition-source" href="${esc(card.sourceUrl)}" target="_blank" rel="noopener noreferrer">查词典 ↗</a>` : ""}` : ""}
          <div class="recognition-navigation">
            ${button("recognition-step", -1, "← 上一张", `class="text-btn" ${index === 0 ? "disabled" : ""}`)}
            ${button("recognition-step", 1, index === deck.length - 1 ? "从头练习 ↻" : "下一张 →", `class="primary" ${deck.length === 1 ? "disabled" : ""}`)}
          </div>` : '<p class="empty">这组暂时没有卡片，可以换一个主题或难度。</p>'}
      </section>
    </div>`;
}

function guide() {
  const open = (page, label) => button("page", page, label, 'class="text-btn guide-link"');
  return heading(
    "GasaDecode",
    '使用指南<span class="title-dot">。</span>',
    "第一次学韩文，可以先用一个字母找到一个词。也可以直接粘贴想学的歌词。"
  ) + `<div class="guide-content">
    <section class="panel tool-panel guide-start" aria-labelledby="guide-start-title">
      <div>
        <h2 id="guide-start-title">第一次打开，从字母找到一个词</h2>
        <ol>
          <li>进入「字母」，点 ${ko("ㄱ")}。字母卡上的 <strong>g</strong> 是这里显示的罗马字。</li>
          <li>在「组合音节」点 ${ko("가")}，然后在「真实词汇」找 ${ko("가방")}（包）。</li>
          <li>打开词条，点 ${ko("방")} 看它由 ${ko("ㅂ")}、${ko("ㅏ")}、${ko("ㅇ")} 组成。再点「返回组合」，继续看其他词。</li>
        </ol>
        ${button("page", "letters", "打开字母图谱 →", 'class="primary"')}
      </div>
      <p class="guide-example" aria-label="从字母到词再拆字">${ko("ㄱ")}<span aria-hidden="true">→</span>${ko("가")}<span aria-hidden="true">→</span>${ko("가방")}<span aria-hidden="true">→</span>${ko("방")}</p>
    </section>
    <div class="guide-grid">
      <section class="panel tool-panel">
        <h2>用认字卡开始</h2>
        <p>在「认字卡」先看韩字，试着读出来，再翻面听发音。字母卡给出字母名称和例音节，生活词卡会显示图示和一个常用中文义项。</p>
        <p>可以按主题和拼读难度选词。点「标记认识了」，浏览器会记下本组的学习进度。</p>
        ${open("cards", "打开认字卡 →")}
      </section>
      <section class="panel tool-panel">
        <h2>拼字与拆字</h2>
        <p>进入「拼字」，依次选初声（开头的辅音）、中声（元音）和终声（收音）。试试 ${ko("ㅎ")} ＋ ${ko("ㅏ")} ＋ ${ko("ㄴ")}，组合结果是 ${ko("한")}。音节没有终声时，选「无收音」。</p>
        <p>想倒过来拆字，在「输入并拆字」填 ${ko("한글")}，点「拆解」后逐个选音节。</p>
        ${open("build", "打开拼字 →")}
      </section>
      <section class="panel tool-panel">
        <h2>查词与记词</h2>
        <p>进入「词汇」，按主题浏览本站精选的 <strong>${words2.length.toLocaleString("zh-CN")} 个常用词</strong>，或用韩文、中文搜索。点进词条看释义、标音和逐字结构，点「听发音」可朗读。</p>
        <p>想留住某个词，可以在词条详情点「收藏」。之后在「复习」页的「收藏词汇」里找它。</p>
        ${open("words", "打开词汇 →")}
      </section>
      <section class="panel tool-panel">
        <h2>看懂音变</h2>
        <p>进入「音变」，先选一条规律，读「什么时候发生」和「字母怎么变」，再点例词。橙色标原写法里受影响的字母，绿色标实际读音里变化后的字母。</p>
        <p>罗马字用于辅助认读。想看具体哪些音发生变化，优先对照两边的韩字。</p>
        ${open("sounds", "打开音变 →")}
      </section>
      <section class="panel tool-panel">
        <h2>用自己的歌词练习</h2>
        <p>进入「歌词」，把想学的韩文贴进「歌词正文」，点「保存并分析」。也可以先复制这句练习：${ko("오늘은 책을 읽어요.")}</p>
        <p>点任一韩语词。竖屏在词所在行下方看详情，横屏在右侧看。可以朗读、看韩字读音和罗马字。有音变时，详细说明会列出原逐字读法、音变后整词读音及原因。</p>
        <p>核对或补填中文释义后，点「加入歌词词组」，就能在复习里练这个词。标为「规则推读」的读音是根据拼写估计的，演唱时可能不同。</p>
        ${open("lyrics", "打开歌词 →")}
      </section>
      <section class="panel tool-panel">
        <h2>复习与保存题目</h2>
        <p>进入「复习」，先选范围，例如「全部题目」「按词汇主题」或「歌词词组」，再选字母匹配、拼写、词语读音、中文释义匹配或混合练习。</p>
        <p>做拼写题时，根据罗马字和中文释义逐个拼音节。每个音节都要确定收音，没有就选「无收音」。提交前可以点回任意音节修改。</p>
        <p>遇到想重练的题，点「加入复习列表」。之后在范围里选「我的复习列表」即可集中练习。</p>
        ${open("review", "打开复习 →")}
      </section>
      <section class="panel tool-panel">
        <h2>学习提示与记录</h2>
        <p>顶部的「学习提示」默认开启，会显示更多罗马字、标音和音变说明。关掉后可以先试着自己读，字母首页的罗马字和题目仍会显示。</p>
        <p>歌词、收藏和复习记录保存在当前浏览器。换设备或换浏览器后，记录仍留在原浏览器里。清除网站数据会移除这些记录。朗读使用设备提供的韩语语音。</p>
      </section>
    </div>
    <section class="panel tool-panel guide-sources" aria-labelledby="guide-sources-title">
      <h2 id="guide-sources-title">学习素材来源与收录范围</h2>
      <dl class="guide-source-list">
        <div>
          <dt>初学认字卡</dt>
          <dd>本站按生活场景整理 ${wordCards.length} 张入门词卡，另有 ${letterCards.length} 张字母卡。词卡采用单义项短释与表情图示，读音优先参考下列词典资料。课内词量和分级由本站按拼读难度编排。</dd>
        </div>
        <div>
          <dt>常用词库</dt>
          <dd>目前收录 <strong>${words2.length.toLocaleString("zh-CN")} 个词条，分为 ${Object.keys(wordThemes).length} 个学习主题</strong>。这是 GasaDecode 从学习资料中挑选整理的词库。选词参考韩国国立国语院 2003 年发布的《韩国语学习用词汇表》（原表 5,965 词，韩国公共著作物许可 KOGL 第 1 类）。词条和标音主要来自该院《韩国语基础词典》。中文释义包含本站编写的简释和从韩汉词典摘录、缩写的释义。引用及改编的词典文本采用 CC BY-SA 2.0 KR，具体词条的出处可在词汇详情查看。</dd>
          <dd class="guide-source-links"><a href="https://www.korean.go.kr/front/etcData/etcDataView.do?etc_seq=71&amp;mn_id=207" target="_blank" rel="noopener noreferrer">韩国语学习用词汇表 ↗</a>
            <a href="https://krdict.korean.go.kr/chn/mainAction" target="_blank" rel="noopener noreferrer">韩国语基础词典 · 韩汉版 ↗</a>
            <a href="https://krdict.korean.go.kr/chn/kboardPolicy/copyRightTermsInfo" target="_blank" rel="noopener noreferrer">词典版权声明 ↗</a>
            <a href="https://creativecommons.org/licenses/by-sa/2.0/kr/" target="_blank" rel="noopener noreferrer">CC BY-SA 2.0 KR ↗</a></dd>
        </div>
        <div>
          <dt>字母、读音与音变</dt>
          <dd>字母图谱展示 ${letters.onset.length + letters.vowel.length} 个现代韩文字母形式，包括 ${letters.onset.length} 个初声和 ${letters.vowel.length} 个中声。整词罗马字按韩国国立国语院的《韩国语罗马字表记法》整理，音变说明参考该院《标准发音法》。网页使用设备提供的韩语合成语音朗读。</dd>
          <dd class="guide-source-links"><a href="${readingSource}" target="_blank" rel="noopener noreferrer">标准发音法 ↗</a>
            <a href="${romanizationSource}" target="_blank" rel="noopener noreferrer">韩国语罗马字表记法 ↗</a></dd>
        </div>
        <div>
          <dt>歌词和练习文本</dt>
          <dd>歌词原文由你粘贴提供，指南里的练习句由本站编写。歌词中的中文释义来自本地词表、规则推断或你手动填写的内容。超出词库覆盖范围的词，网页仍可尝试按拼写推读。没有合适的中文释义时，可以自己补填。</dd>
        </div>
      </dl>
    </section>
  </div>`;
}
var views = { letters: atlas, build: builder, words: vocabulary, review, lyrics, sounds, cards: recognitionCards, guide };
var mobile = () => matchMedia("(max-width: 760px)").matches;
var lyricPortrait = matchMedia("(orientation: portrait)");
lyricPortrait.addEventListener("change", () => {
  if (state.page === "lyrics" && lyricText()) render();
});
var storageFailed = false;
function save() {
  if (!storeProgress(progress) && !storageFailed) {
    storageFailed = true;
    say("\u6D4F\u89C8\u5668\u7981\u7528\u4E86\u672C\u5730\u5B58\u50A8\uFF0C\u5B66\u4E60\u8BB0\u5F55\u4F1A\u5728\u5173\u95ED\u9875\u9762\u65F6\u6E05\u9664\u3002", true);
  }
}
function render({ focus, previous = document.activeElement, keepPosition = false } = {}) {
  const pageHash = Object.keys(linkedPages).find((hash) => linkedPages[hash] === state.page);
  if (pageHash && location.hash !== pageHash) {
    history.replaceState(null, "", pageHash);
  } else if (!pageHash && linkedPages[location.hash]) {
    history.replaceState(null, "", location.pathname + location.search);
  }
  const isButton = previous?.matches("button[data-action]");
  const key2 = isButton && previous.dataset;
  const currentId = previous?.id;
  const previousTop = keepPosition ? previous?.getBoundingClientRect().top : undefined;
  const draft = document.querySelector("#decode")?.value;
  const queryDraft = document.querySelector("#word-query")?.value;
  app.innerHTML = shell(views[state.page]());
  if (draft !== void 0 && document.querySelector("#decode") && key2?.action !== "input-part" && draft !== state.input) document.querySelector("#decode").value = draft;
  if (queryDraft !== void 0 && document.querySelector("#word-query") && !["clear-lookup", "lookup-syllable", "more-words", "word-theme"].includes(key2?.action)) {
    document.querySelector("#word-query").value = queryDraft;
  }
  if (focus) {
    const target = document.querySelector(focus);
    target?.focus({ preventScroll: true });
    if (focus === "#word-detail" || focus === "#lyric-lines" || focus === "#sound-example-detail" || focus === "#sound-rule-detail") target?.scrollIntoView({ block: "start" });
    if (focus === "#vocabulary-list") target?.scrollIntoView({ block: "start" });
    if (focus === "#combination-words" || focus === '.letter-tile[aria-pressed="true"]') target?.scrollIntoView({ block: "center" });
    if (focus === "#letter-detail") window.scrollTo(0, 0);
  } else if (key2) {
    const target = [...app.querySelectorAll("button[data-action]")].find((el) =>
      el.dataset.action === key2.action && el.dataset.value === key2.value);
    target?.focus({ preventScroll: true });
    if (target && previousTop !== undefined) {
      const offset = target.getBoundingClientRect().top - previousTop;
      // Removing a detail above this word can move it even without a scroll to the panel.
      if (Math.abs(offset) > 1) window.scrollBy({ top: offset, behavior: "instant" });
    }
  } else if (currentId) document.getElementById(currentId)?.focus({ preventScroll: true });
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
  state.wordPage = 0;
  state.vocabularyQuery = "";
  state.page = "words";
  state.listOnly = true;
}
window.addEventListener("hashchange", () => {
  const page = linkedPages[location.hash];
  if (!page || page === state.page) return;
  state.page = page;
  render({ focus: "#main" });
  window.scrollTo(0, 0);
});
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
      if (value === "words") {
        state.lookup = void 0;
        state.wordPage = 0;
      }
      break;
    case "recognition-mode":
      Object.assign(state.recognition, { mode: value, index: 0, flipped: false });
      break;
    case "recognition-flip":
      state.recognition.flipped = !state.recognition.flipped;
      break;
    case "recognition-step": {
      const deck = currentRecognitionDeck();
      state.recognition.index = (state.recognition.index + Number(value) + deck.length) % deck.length;
      state.recognition.flipped = false;
      focus = "#recognition-card";
      break;
    }
    case "recognition-known": {
      const card = currentRecognitionDeck()[state.recognition.index];
      if (progress.recognizedCards.includes(card.id)) {
        progress.recognizedCards = progress.recognizedCards.filter((id) => id !== card.id);
      } else {
        progress.recognizedCards.push(card.id);
      }
      save();
      break;
    }
    case "lyric-token": {
      const sameWord = state.lyricLine === Number(left) && state.lyricToken === Number(right);
      state.lyricLine = Number(left);
      state.lyricToken = Number(right);
      if (!sameWord) {
        state.lyricPart = 0;
        state.glossDraft = void 0;
      }
      state.lyricInlineOpen = !(lyricPortrait.matches && sameWord && state.lyricInlineOpen);
      break;
    }
    case "close-lyric-detail":
      state.lyricInlineOpen = false;
      focus = `.lyric-token[data-value="${state.lyricLine}:${state.lyricToken}"]`;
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
        state.wordPage = 0;
        state.lookup = {
          role: state.letterOnly ? state.role : "syllable",
          glyph: state.letterOnly ? state.letter : state.syllable,
          position: state.position
        };
      }
      if (state.page === "review") {
        state.lookup = void 0;
        state.wordPage = 0;
        state.wordTheme = "all";
        state.vocabularyQuery = "";
      }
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
      state.wordTheme = "all";
      state.wordPage = 0;
      break;
    case "word-theme": {
      state.wordTheme = value;
      state.wordPage = 0;
      state.vocabularyQuery = "";
      const firstWord = words2.find((word) => value === "all" || word.theme === value);
      if (firstWord) showWord(firstWord.id);
      break;
    }
    case "word-page":
      state.wordPage = Number(value);
      focus = "#vocabulary-list";
      break;
    case "practice-theme":
      state.page = "review";
      state.practiceScope = "theme";
      state.practiceTheme = value;
      state.practiceType = "mixed";
      makeQuestion();
      focus = "#main";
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
      progress.reviewItems = progress.reviewItems.filter((item) => item.source !== "lyrics" || item.id !== value);
      if (state.question?.source === "lyrics" && state.question.id === value) makeQuestion();
      save();
      break;
    case "toggle-review-list":
      state.reviewListOpen = !state.reviewListOpen;
      break;
    case "save-review-item": {
      if (!state.question) return;
      const { type, id, source } = state.question;
      const item = { type, id, source: source ?? "letters" };
      const itemKey = reviewItemKey(item);
      if (progress.reviewItems.some((entry) => reviewItemKey(entry) === itemKey)) {
        removeReviewItem(itemKey);
        say("已移出复习列表。");
      } else {
        progress.reviewItems.push(item);
        say("已加入复习列表。");
      }
      save();
      break;
    }
    case "remove-review-item":
      removeReviewItem(value);
      save();
      break;
    case "next":
      makeQuestion();
      focus = ".practice-instruction";
      break;
    case "spelling-slot": {
      if (!state.spelling || state.answerCorrect !== null) return;
      const index = Number(value);
      if (!state.spelling.slots[index]) return;
      state.spelling.index = index;
      state.spelling.role = spellingRoles.find((role) => state.spelling.slots[index][role] === undefined) ?? "onset";
      break;
    }
    case "spelling-role":
      if (!state.spelling || state.answerCorrect !== null || !spellingRoles.includes(value)) return;
      state.spelling.role = value;
      break;
    case "spelling-key":
      if (!state.spelling || state.answerCorrect !== null || !letters[state.spelling.role].includes(value)) return;
      focus = selectSpellingKey(value);
      break;
    case "spelling-submit": {
      if (!state.spelling || state.answerCorrect !== null) return;
      const answer = spellingAnswer(state.spelling.slots);
      if (answer === null) return;
      recordReviewAnswer(answer === state.question.answer);
      focus = '.practice [data-action="next"]';
      break;
    }
    case "answer": {
      const choices = state.question?.choices;
      const picked = Number(value);
      if (!choices || !Object.hasOwn(choices, picked) || state.answerCorrect !== null) return;
      state.picked = picked;
      recordReviewAnswer(choices[picked] === state.question.answer);
      break;
    }
    default:
      return;
  }
  render({ focus, previous: control, keepPosition: action === "lyric-token" && lyricPortrait.matches });
  if (focus === "#main") window.scrollTo(0, 0);
});
app.addEventListener("change", ({ target }) => {
  switch (target.id) {
    case "recognition-level":
      if (state.recognition.mode === "letters") state.recognition.letterLevel = target.value;
      else state.recognition.wordLevel = target.value;
      Object.assign(state.recognition, { index: 0, flipped: false });
      break;
    case "recognition-topic":
      Object.assign(state.recognition, { topic: target.value, index: 0, flipped: false });
      break;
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
      if (target.value === "saved") state.reviewListOpen = false;
      if (["lyrics", "vocabulary", "theme"].includes(target.value) && state.practiceType === "romanization") state.practiceType = "mixed";
      makeQuestion();
      break;
    case "practice-theme":
      state.practiceTheme = target.value;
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
  state.lyricDraft = target.value;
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
    state.wordPage = 0;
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
if (location.hostname === "citrusx.github.io" && location.pathname.startsWith("/hangul-decode/")) {
  void refreshVisitCount();
  setInterval(refreshVisitCount, 60 * 60 * 1000);
}
/*! @license CC BY-SA 2.0 Korea for Korean Basic Dictionary extracts and adaptations.
 * Author: National Institute of Korean Language. https://krdict.korean.go.kr/
 * https://creativecommons.org/licenses/by-sa/2.0/kr/
 * Hangul Decode selected headwords, shortened Chinese glosses and grouped entries.
 * Selection also consults NIKL's Korean learning vocabulary list (2003, KOGL Type 1).
 * https://www.korean.go.kr/front_eng/down/down_02V.do?etc_seq=71
 */
