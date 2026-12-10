/**
 * A small syntax highlighter for the four languages the Home editor shows. It
 * runs only on the server, at build time: the client receives ready-made tokens
 * and ships no highlighting code.
 */
export type TokenKind = "text" | "comment" | "string" | "keyword" | "tag" | "attr" | "fn" | "number" | "punct" | "var";

export type Token = [kind: TokenKind, text: string];

export type Line = {
  tokens: Token[];
  /** The preview element this line produces, if any. */
  part?: string;
};

export type Language = "twig" | "liquid" | "php" | "tsx";

type Rule = [TokenKind, RegExp];

const STRING = /"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`/y;
const NUMBER = /\b\d+(?:\.\d+)?\b/y;
const PUNCT = /[{}()[\];,.<>=+\-*/!?:|&%]/y;

const markup: Rule[] = [
  ["comment", /\{#[\s\S]*?#\}/y],
  ["punct", /\{\{-?|-?\}\}|\{%-?|-?%\}/y],
  ["tag", /<\/?[a-zA-Z][\w-]*|\/?>/y],
  ["attr", /[a-zA-Z_][\w-]*(?==)/y],
  ["string", STRING],
  ["keyword", /\b(?:if|else|endif|for|in|endfor|assign|schema|endschema|limit)\b/y],
  ["number", NUMBER],
  ["var", /[a-zA-Z_][\w-]*/y],
  ["punct", PUNCT],
];

const RULES: Record<Language, Rule[]> = {
  twig: markup,
  liquid: markup,
  php: [
    ["comment", /\/\*[\s\S]*?\*\/|\/\/.*|^\s*\*.*|\/\*\*.*/y],
    ["tag", /<\?php/y],
    ["string", STRING],
    ["keyword", /\b(?:function|if|return|float|echo|else)\b/y],
    ["var", /\$\w+/y],
    ["fn", /\b[a-zA-Z_]\w*(?=\s*\()/y],
    ["number", NUMBER],
    ["text", /[a-zA-Z_]\w*/y],
    ["punct", PUNCT],
  ],
  tsx: [
    ["comment", /\/\/.*|\/\*[\s\S]*?\*\//y],
    ["string", STRING],
    ["keyword", /\b(?:import|from|export|function|const|return|type|as)\b/y],
    ["tag", /<\/?[a-zA-Z][\w.]*(?=[\s/>])|<\/?>|\/>/y],
    ["fn", /\b[a-zA-Z_]\w*(?=\s*\()/y],
    ["attr", /\b[a-zA-Z_]\w*(?==\{|=")/y],
    ["number", NUMBER],
    ["var", /\b[A-Z]\w*/y],
    ["text", /[a-zA-Z_]\w*/y],
    ["punct", PUNCT],
  ],
};

function tokenize(line: string, rules: Rule[]): Token[] {
  const out: Token[] = [];
  const push = (kind: TokenKind, text: string) => {
    const last = out[out.length - 1];
    if (last && last[0] === kind) last[1] += text;
    else out.push([kind, text]);
  };
  let i = 0;
  while (i < line.length) {
    let matched = false;
    for (const [kind, re] of rules) {
      re.lastIndex = i;
      const m = re.exec(line);
      if (m && m[0]) {
        push(kind, m[0]);
        i += m[0].length;
        matched = true;
        break;
      }
    }
    if (!matched) push("text", line[i++]);
  }
  return out;
}

/**
 * Source lines may end with `@@part` to tie them to a preview element; the marker
 * is removed from what is shown.
 */
export function highlight(source: string, language: Language): Line[] {
  const rules = RULES[language];
  return source.split("\n").map((raw) => {
    const m = raw.match(/\s*@@([\w-]+)\s*$/);
    const text = m ? raw.slice(0, m.index) : raw;
    return { tokens: tokenize(text, rules), ...(m ? { part: m[1] } : {}) };
  });
}
