export interface CallTraceItem {
  id: number;
  depth: number;
  name: string;
  argsText: string;
  returnText: string;
}

export interface PythonRunResult {
  success: boolean;
  output: string[];
  callTrace: CallTraceItem[];
  error?: {
    type: string;
    line?: number;
    message: string;
  };
}

type PyValue =
  | number
  | string
  | boolean
  | null
  | PyList
  | PyTuple
  | PyDict
  | PyFunction
  | PyBuiltin;

interface PyList {
  __type: "list";
  items: PyValue[];
}

interface PyTuple {
  __type: "tuple";
  items: PyValue[];
}

interface PyDict {
  __type: "dict";
  entries: Map<string, PyValue>;
}

interface PyParam {
  name: string;
  defaultExpr?: string;
  isVarArgs?: boolean;
}

interface PyFunction {
  __type: "function";
  name: string;
  params: PyParam[];
  body: Stmt[];
  closure: Scope;
}

interface PyBuiltin {
  __type: "builtin";
  name: string;
  fn: (args: PyValue[], kwargs: Record<string, PyValue>) => PyValue;
}

class Scope {
  vars: Map<string, PyValue> = new Map();
  globalsDeclared: Set<string> = new Set();
  parent: Scope | null;

  constructor(parent: Scope | null = null) {
    this.parent = parent;
  }

  getRoot(): Scope {
    return this.parent ? this.parent.getRoot() : this;
  }

  get(name: string): PyValue | undefined {
    if (this.globalsDeclared.has(name)) {
      return this.getRoot().vars.get(name);
    }
    if (this.vars.has(name)) return this.vars.get(name);
    if (this.parent) return this.parent.get(name);
    return undefined;
  }

  has(name: string): boolean {
    if (this.globalsDeclared.has(name)) {
      return this.getRoot().vars.has(name);
    }
    if (this.vars.has(name)) return true;
    if (this.parent) return this.parent.has(name);
    return false;
  }

  set(name: string, value: PyValue): void {
    if (this.globalsDeclared.has(name)) {
      this.getRoot().vars.set(name, value);
      return;
    }
    this.vars.set(name, value);
  }
}

class PyRuntimeError extends Error {
  errorType: string;
  line?: number;
  constructor(errorType: string, message: string, line?: number) {
    super(message);
    this.errorType = errorType;
    this.line = line;
  }
}

class ReturnSignal {
  value: PyValue;
  constructor(value: PyValue) {
    this.value = value;
  }
}

class BreakSignal {}
class ContinueSignal {}

type Stmt =
  | { kind: "expr"; line: number; expr: string }
  | { kind: "assign"; line: number; targets: string; op: string; expr: string }
  | { kind: "return"; line: number; expr: string | null }
  | { kind: "pass"; line: number }
  | { kind: "break"; line: number }
  | { kind: "continue"; line: number }
  | { kind: "global"; line: number; names: string[] }
  | { kind: "def"; line: number; name: string; params: PyParam[]; body: Stmt[] }
  | {
      kind: "if";
      line: number;
      branches: { cond: string | null; body: Stmt[] }[];
    }
  | { kind: "for"; line: number; target: string; iterExpr: string; body: Stmt[] }
  | { kind: "while"; line: number; cond: string; body: Stmt[] };

function isPyList(v: PyValue): v is PyList {
  return typeof v === "object" && v !== null && "__type" in v && v.__type === "list";
}

function isPyTuple(v: PyValue): v is PyTuple {
  return typeof v === "object" && v !== null && "__type" in v && v.__type === "tuple";
}

function isPyDict(v: PyValue): v is PyDict {
  return typeof v === "object" && v !== null && "__type" in v && v.__type === "dict";
}

function isPyFunction(v: PyValue): v is PyFunction {
  return typeof v === "object" && v !== null && "__type" in v && v.__type === "function";
}

function isPyBuiltin(v: PyValue): v is PyBuiltin {
  return typeof v === "object" && v !== null && "__type" in v && v.__type === "builtin";
}

function isTruthy(v: PyValue): boolean {
  if (v === null || v === false) return false;
  if (v === true) return true;
  if (typeof v === "number") return v !== 0;
  if (typeof v === "string") return v.length > 0;
  if (isPyList(v) || isPyTuple(v)) return v.items.length > 0;
  if (isPyDict(v)) return v.entries.size > 0;
  return true;
}

function formatRepr(v: PyValue): string {
  if (v === null) return "None";
  if (v === true) return "True";
  if (v === false) return "False";
  if (typeof v === "number") return Number.isInteger(v) ? String(v) : String(v);
  if (typeof v === "string") return `'${v}'`;
  if (isPyList(v)) return `[${v.items.map(formatRepr).join(", ")}]`;
  if (isPyTuple(v)) {
    if (v.items.length === 1) return `(${formatRepr(v.items[0])},)`;
    return `(${v.items.map(formatRepr).join(", ")})`;
  }
  if (isPyDict(v)) {
    const parts: string[] = [];
    v.entries.forEach((val, key) => {
      parts.push(`'${key}': ${formatRepr(val)}`);
    });
    return `{${parts.join(", ")}}`;
  }
  if (isPyFunction(v)) return `<function ${v.name}>`;
  if (isPyBuiltin(v)) return `<built-in function ${v.name}>`;
  return String(v);
}

function formatStr(v: PyValue): string {
  if (typeof v === "string") return v;
  return formatRepr(v);
}

function pyEquals(a: PyValue, b: PyValue): boolean {
  if (a === b) return true;
  if (typeof a === "boolean" && typeof b === "number") return (a ? 1 : 0) === b;
  if (typeof a === "number" && typeof b === "boolean") return a === (b ? 1 : 0);
  if (isPyList(a) && isPyList(b)) {
    return (
      a.items.length === b.items.length &&
      a.items.every((item, idx) => pyEquals(item, b.items[idx]))
    );
  }
  if (isPyTuple(a) && isPyTuple(b)) {
    return (
      a.items.length === b.items.length &&
      a.items.every((item, idx) => pyEquals(item, b.items[idx]))
    );
  }
  return false;
}

function stripComment(line: string): string {
  let inSingle = false;
  let inDouble = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === "\\" && (inSingle || inDouble)) {
      i++;
      continue;
    }
    if (ch === "'" && !inDouble) inSingle = !inSingle;
    else if (ch === '"' && !inSingle) inDouble = !inDouble;
    else if (ch === "#" && !inSingle && !inDouble) {
      return line.slice(0, i);
    }
  }
  return line;
}

function splitTopLevel(
  text: string,
  delimiter: string,
  maxSplits = Infinity
): string[] {
  const result: string[] = [];
  let depthParen = 0;
  let depthBracket = 0;
  let depthBrace = 0;
  let inSingle = false;
  let inDouble = false;
  let start = 0;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === "\\" && (inSingle || inDouble)) {
      i++;
      continue;
    }
    if (ch === "'" && !inDouble) inSingle = !inSingle;
    else if (ch === '"' && !inSingle) inDouble = !inDouble;
    else if (!inSingle && !inDouble) {
      if (ch === "(") depthParen++;
      else if (ch === ")") depthParen--;
      else if (ch === "[") depthBracket++;
      else if (ch === "]") depthBracket--;
      else if (ch === "{") depthBrace++;
      else if (ch === "}") depthBrace--;
      else if (
        depthParen === 0 &&
        depthBracket === 0 &&
        depthBrace === 0 &&
        text.startsWith(delimiter, i) &&
        result.length < maxSplits
      ) {
        result.push(text.slice(start, i));
        start = i + delimiter.length;
        i += delimiter.length - 1;
      }
    }
  }
  result.push(text.slice(start));
  return result;
}

function findAssignmentOperator(
  stmtText: string
): { left: string; op: string; right: string } | null {
  const ops = ["+=", "-=", "*=", "//=", "/=", "%=", "="];
  let depthParen = 0;
  let depthBracket = 0;
  let depthBrace = 0;
  let inSingle = false;
  let inDouble = false;

  for (let i = 0; i < stmtText.length; i++) {
    const ch = stmtText[i];
    if (ch === "\\" && (inSingle || inDouble)) {
      i++;
      continue;
    }
    if (ch === "'" && !inDouble) inSingle = !inSingle;
    else if (ch === '"' && !inSingle) inDouble = !inDouble;
    else if (!inSingle && !inDouble) {
      if (ch === "(") depthParen++;
      else if (ch === ")") depthParen--;
      else if (ch === "[") depthBracket++;
      else if (ch === "]") depthBracket--;
      else if (ch === "{") depthBrace++;
      else if (ch === "}") depthBrace--;
      else if (depthParen === 0 && depthBracket === 0 && depthBrace === 0) {
        for (const op of ops) {
          if (stmtText.startsWith(op, i)) {
            // Avoid ==, !=, <=, >=
            if (op === "=") {
              const prev = stmtText[i - 1];
              const next = stmtText[i + 1];
              if (prev === "!" || prev === "<" || prev === ">" || prev === "=" || next === "=") {
                continue;
              }
            }
            return {
              left: stmtText.slice(0, i).trim(),
              op,
              right: stmtText.slice(i + op.length).trim(),
            };
          }
        }
      }
    }
  }
  return null;
}

interface LogicalLine {
  lineNumber: number;
  indent: number;
  text: string;
}

function preprocessLines(code: string): LogicalLine[] {
  const rawLines = code.replace(/\r\n/g, "\n").split("\n");
  const logical: LogicalLine[] = [];

  let buffer = "";
  let bufferStartLine = 0;
  let bufferIndent = 0;
  let parenBalance = 0;

  const countBalance = (s: string) => {
    let inSingle = false;
    let inDouble = false;
    let delta = 0;
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      if (ch === "\\" && (inSingle || inDouble)) {
        i++;
        continue;
      }
      if (ch === "'" && !inDouble) inSingle = !inSingle;
      else if (ch === '"' && !inSingle) inDouble = !inDouble;
      else if (!inSingle && !inDouble) {
        if (ch === "(" || ch === "[" || ch === "{") delta++;
        else if (ch === ")" || ch === "]" || ch === "}") delta--;
      }
    }
    return delta;
  };

  for (let i = 0; i < rawLines.length; i++) {
    const lineNo = i + 1;
    const withoutComment = stripComment(rawLines[i]).replace(/\s+$/, "");
    if (parenBalance === 0) {
      if (withoutComment.trim() === "") continue;
      const expanded = withoutComment.replace(/^\t+/, (tabs) => "    ".repeat(tabs.length));
      const match = expanded.match(/^(\s*)(.*)$/);
      const indent = match ? match[1].length : 0;
      const text = match ? match[2] : expanded.trim();
      const delta = countBalance(text);
      if (delta > 0) {
        buffer = text;
        bufferStartLine = lineNo;
        bufferIndent = indent;
        parenBalance = delta;
      } else {
        logical.push({ lineNumber: lineNo, indent, text });
      }
    } else {
      const trimmed = withoutComment.trim();
      buffer += " " + trimmed;
      parenBalance += countBalance(trimmed);
      if (parenBalance <= 0) {
        logical.push({
          lineNumber: bufferStartLine,
          indent: bufferIndent,
          text: buffer.trim(),
        });
        buffer = "";
        parenBalance = 0;
      }
    }
  }

  if (parenBalance > 0) {
    throw new PyRuntimeError(
      "SyntaxError",
      "괄호 (, [, { 중 닫히지 않은 것이 있어요.",
      bufferStartLine
    );
  }

  return logical;
}

function parseParams(raw: string, line: number): PyParam[] {
  if (raw.trim() === "") return [];
  const parts = splitTopLevel(raw, ",");
  const params: PyParam[] = [];
  let seenDefault = false;

  for (const rawPart of parts) {
    const part = rawPart.trim();
    if (!part) continue;
    if (part.startsWith("*")) {
      const name = part.slice(1).trim();
      if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(name)) {
        throw new PyRuntimeError("SyntaxError", `매개변수 이름 '${part}'이 올바르지 않아요.`, line);
      }
      params.push({ name, isVarArgs: true });
      continue;
    }
    const eqIdx = part.indexOf("=");
    if (eqIdx !== -1) {
      const name = part.slice(0, eqIdx).trim();
      const defaultExpr = part.slice(eqIdx + 1).trim();
      if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(name)) {
        throw new PyRuntimeError("SyntaxError", `매개변수 이름 '${name}'이 올바르지 않아요.`, line);
      }
      if (!defaultExpr) {
        throw new PyRuntimeError("SyntaxError", `'${name}=' 뒤에 기본값을 적어주세요.`, line);
      }
      seenDefault = true;
      params.push({ name, defaultExpr });
    } else {
      if (seenDefault) {
        throw new PyRuntimeError(
          "SyntaxError",
          "기본값이 없는 매개변수는 기본값이 있는 매개변수보다 앞에 와야 해요.",
          line
        );
      }
      if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(part)) {
        throw new PyRuntimeError("SyntaxError", `매개변수 이름 '${part}'이 올바르지 않아요.`, line);
      }
      params.push({ name: part });
    }
  }
  return params;
}

function findHeaderColon(text: string): number {
  let depthParen = 0;
  let depthBracket = 0;
  let depthBrace = 0;
  let inSingle = false;
  let inDouble = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === "\\" && (inSingle || inDouble)) {
      i++;
      continue;
    }
    if (ch === "'" && !inDouble) inSingle = !inSingle;
    else if (ch === '"' && !inSingle) inDouble = !inDouble;
    else if (!inSingle && !inDouble) {
      if (ch === "(") depthParen++;
      else if (ch === ")") depthParen--;
      else if (ch === "[") depthBracket++;
      else if (ch === "]") depthBracket--;
      else if (ch === "{") depthBrace++;
      else if (ch === "}") depthBrace--;
      else if (ch === ":" && depthParen === 0 && depthBracket === 0 && depthBrace === 0) {
        return i;
      }
    }
  }
  return -1;
}

function parseBlock(
  lines: LogicalLine[],
  startIndex: number,
  expectedIndent: number
): { stmts: Stmt[]; nextIndex: number } {
  const stmts: Stmt[] = [];
  let idx = startIndex;

  while (idx < lines.length) {
    const current = lines[idx];
    if (current.indent < expectedIndent) {
      break;
    }
    if (current.indent > expectedIndent) {
      throw new PyRuntimeError(
        "IndentationError",
        `${current.lineNumber}번째 줄의 들여쓰기 간격이 맞지 않아요.`,
        current.lineNumber
      );
    }

    const text = current.text;
    const lineNo = current.lineNumber;

    // def
    if (text.startsWith("def ") || text === "def") {
      const colonIdx = findHeaderColon(text);
      if (colonIdx === -1 || text.slice(colonIdx + 1).trim() !== "") {
        throw new PyRuntimeError(
          "SyntaxError",
          "함수 정의(def) 끝에는 콜론(:)을 붙여야 해요.",
          lineNo
        );
      }
      const sig = text.slice(4, colonIdx).trim();
      const match = sig.match(/^([a-zA-Z_][a-zA-Z0-9_]*)\s*\((.*)\)$/);
      if (!match) {
        throw new PyRuntimeError(
          "SyntaxError",
          "def 함수이름(매개변수): 형식으로 작성해 주세요.",
          lineNo
        );
      }
      const fnName = match[1];
      const params = parseParams(match[2], lineNo);

      if (idx + 1 >= lines.length || lines[idx + 1].indent <= expectedIndent) {
        throw new PyRuntimeError(
          "IndentationError",
          `${lineNo}번째 줄 def 다음에는 들여쓰기한 코드가 와야 해요.`,
          lineNo + 1
        );
      }
      const childIndent = lines[idx + 1].indent;
      const parsedBody = parseBlock(lines, idx + 1, childIndent);
      stmts.push({ kind: "def", line: lineNo, name: fnName, params, body: parsedBody.stmts });
      idx = parsedBody.nextIndex;
      continue;
    }

    // if / elif / else
    if (text.startsWith("if ") || text.startsWith("if(")) {
      const colonIdx = findHeaderColon(text);
      if (colonIdx === -1) {
        throw new PyRuntimeError("SyntaxError", "if 조건문 끝에 콜론(:)이 필요해요.", lineNo);
      }
      const cond = text.slice(2, colonIdx).trim();
      if (idx + 1 >= lines.length || lines[idx + 1].indent <= expectedIndent) {
        throw new PyRuntimeError(
          "IndentationError",
          "if 문 아래에는 들여쓰기한 코드가 필요해요.",
          lineNo + 1
        );
      }
      const childIndent = lines[idx + 1].indent;
      const firstBody = parseBlock(lines, idx + 1, childIndent);
      const branches: { cond: string | null; body: Stmt[] }[] = [
        { cond, body: firstBody.stmts },
      ];
      idx = firstBody.nextIndex;

      while (idx < lines.length && lines[idx].indent === expectedIndent) {
        const nextText = lines[idx].text;
        const nextLineNo = lines[idx].lineNumber;
        if (nextText.startsWith("elif ") || nextText.startsWith("elif(")) {
          const cIdx = findHeaderColon(nextText);
          if (cIdx === -1) {
            throw new PyRuntimeError(
              "SyntaxError",
              "elif 조건문 끝에 콜론(:)이 필요해요.",
              nextLineNo
            );
          }
          const elifCond = nextText.slice(4, cIdx).trim();
          if (idx + 1 >= lines.length || lines[idx + 1].indent <= expectedIndent) {
            throw new PyRuntimeError(
              "IndentationError",
              "elif 문 아래에는 들여쓰기한 코드가 필요해요.",
              nextLineNo + 1
            );
          }
          const elifBody = parseBlock(lines, idx + 1, lines[idx + 1].indent);
          branches.push({ cond: elifCond, body: elifBody.stmts });
          idx = elifBody.nextIndex;
        } else if (nextText.startsWith("else:") || nextText === "else :") {
          if (idx + 1 >= lines.length || lines[idx + 1].indent <= expectedIndent) {
            throw new PyRuntimeError(
              "IndentationError",
              "else 문 아래에는 들여쓰기한 코드가 필요해요.",
              nextLineNo + 1
            );
          }
          const elseBody = parseBlock(lines, idx + 1, lines[idx + 1].indent);
          branches.push({ cond: null, body: elseBody.stmts });
          idx = elseBody.nextIndex;
          break;
        } else {
          break;
        }
      }

      stmts.push({ kind: "if", line: lineNo, branches });
      continue;
    }

    // for
    if (text.startsWith("for ")) {
      const colonIdx = findHeaderColon(text);
      if (colonIdx === -1) {
        throw new PyRuntimeError("SyntaxError", "for 반복문 끝에 콜론(:)이 필요해요.", lineNo);
      }
      const header = text.slice(4, colonIdx).trim();
      const inParts = splitTopLevel(header, " in ", 1);
      if (inParts.length !== 2) {
        throw new PyRuntimeError(
          "SyntaxError",
          "for 변수 in 반복할것: 형태로 작성해 주세요.",
          lineNo
        );
      }
      if (idx + 1 >= lines.length || lines[idx + 1].indent <= expectedIndent) {
        throw new PyRuntimeError(
          "IndentationError",
          "for 반복문 아래에는 들여쓰기한 코드가 필요해요.",
          lineNo + 1
        );
      }
      const forBody = parseBlock(lines, idx + 1, lines[idx + 1].indent);
      stmts.push({
        kind: "for",
        line: lineNo,
        target: inParts[0].trim(),
        iterExpr: inParts[1].trim(),
        body: forBody.stmts,
      });
      idx = forBody.nextIndex;
      continue;
    }

    // while
    if (text.startsWith("while ") || text.startsWith("while(")) {
      const colonIdx = findHeaderColon(text);
      if (colonIdx === -1) {
        throw new PyRuntimeError("SyntaxError", "while 반복문 끝에 콜론(:)이 필요해요.", lineNo);
      }
      const cond = text.slice(5, colonIdx).trim();
      if (idx + 1 >= lines.length || lines[idx + 1].indent <= expectedIndent) {
        throw new PyRuntimeError(
          "IndentationError",
          "while 반복문 아래에는 들여쓰기한 코드가 필요해요.",
          lineNo + 1
        );
      }
      const whileBody = parseBlock(lines, idx + 1, lines[idx + 1].indent);
      stmts.push({ kind: "while", line: lineNo, cond, body: whileBody.stmts });
      idx = whileBody.nextIndex;
      continue;
    }

    if (text.startsWith("elif ") || text.startsWith("else:")) {
      throw new PyRuntimeError(
        "SyntaxError",
        "elif나 else 앞에 짝이 되는 if 문이 없어요.",
        lineNo
      );
    }

    // return
    if (text === "return" || text.startsWith("return ")) {
      const expr = text === "return" ? null : text.slice(7).trim();
      stmts.push({ kind: "return", line: lineNo, expr });
      idx++;
      continue;
    }

    if (text === "pass") {
      stmts.push({ kind: "pass", line: lineNo });
      idx++;
      continue;
    }
    if (text === "break") {
      stmts.push({ kind: "break", line: lineNo });
      idx++;
      continue;
    }
    if (text === "continue") {
      stmts.push({ kind: "continue", line: lineNo });
      idx++;
      continue;
    }
    if (text.startsWith("global ")) {
      const names = text
        .slice(7)
        .split(",")
        .map((n) => n.trim())
        .filter(Boolean);
      stmts.push({ kind: "global", line: lineNo, names });
      idx++;
      continue;
    }

    // Assignment or Expression
    const assign = findAssignmentOperator(text);
    if (assign) {
      stmts.push({
        kind: "assign",
        line: lineNo,
        targets: assign.left,
        op: assign.op,
        expr: assign.right,
      });
    } else {
      stmts.push({ kind: "expr", line: lineNo, expr: text });
    }
    idx++;
  }

  return { stmts, nextIndex: idx };
}

// --- Expression Evaluator ---
type ExprToken =
  | { type: "number"; value: number }
  | { type: "string"; value: string; isFString?: boolean }
  | { type: "ident"; value: string }
  | { type: "op"; value: string }
  | { type: "punct"; value: string };

function tokenizeExpr(expr: string, line: number): ExprToken[] {
  const tokens: ExprToken[] = [];
  let i = 0;

  while (i < expr.length) {
    const ch = expr[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }

    // f-string
    if ((ch === "f" || ch === "F") && (expr[i + 1] === '"' || expr[i + 1] === "'")) {
      const quote = expr[i + 1];
      i += 2;
      let str = "";
      let closed = false;
      while (i < expr.length) {
        if (expr[i] === "\\") {
          const next = expr[i + 1];
          if (next === "n") str += "\n";
          else if (next === "t") str += "\t";
          else str += next ?? "";
          i += 2;
          continue;
        }
        if (expr[i] === quote) {
          closed = true;
          i++;
          break;
        }
        str += expr[i++];
      }
      if (!closed) {
        throw new PyRuntimeError("SyntaxError", "문자열 따옴표가 닫히지 않았어요.", line);
      }
      tokens.push({ type: "string", value: str, isFString: true });
      continue;
    }

    // Normal string
    if (ch === '"' || ch === "'") {
      const quote = ch;
      i++;
      let str = "";
      let closed = false;
      while (i < expr.length) {
        if (expr[i] === "\\") {
          const next = expr[i + 1];
          if (next === "n") str += "\n";
          else if (next === "t") str += "\t";
          else str += next ?? "";
          i += 2;
          continue;
        }
        if (expr[i] === quote) {
          closed = true;
          i++;
          break;
        }
        str += expr[i++];
      }
      if (!closed) {
        throw new PyRuntimeError("SyntaxError", "문자열 따옴표가 닫히지 않았어요.", line);
      }
      tokens.push({ type: "string", value: str });
      continue;
    }

    // Number
    if (/[0-9]/.test(ch) || (ch === "." && /[0-9]/.test(expr[i + 1] ?? ""))) {
      let numStr = "";
      while (i < expr.length && /[0-9._]/.test(expr[i])) {
        if (expr[i] !== "_") numStr += expr[i];
        i++;
      }
      const val = Number(numStr);
      if (Number.isNaN(val)) {
        throw new PyRuntimeError("SyntaxError", `숫자 '${numStr}'을 읽을 수 없어요.`, line);
      }
      tokens.push({ type: "number", value: val });
      continue;
    }

    // Identifier / keyword
    if (/[a-zA-Z_]/.test(ch)) {
      let ident = "";
      while (i < expr.length && /[a-zA-Z0-9_]/.test(expr[i])) {
        ident += expr[i++];
      }
      if (["and", "or", "not", "in", "is", "if", "else"].includes(ident)) {
        tokens.push({ type: "op", value: ident });
      } else {
        tokens.push({ type: "ident", value: ident });
      }
      continue;
    }

    // Multi-char operators
    const twoChar = expr.slice(i, i + 2);
    if (["**", "//", "==", "!=", "<=", ">="].includes(twoChar)) {
      tokens.push({ type: "op", value: twoChar });
      i += 2;
      continue;
    }

    if ("+-*/%<>".includes(ch)) {
      tokens.push({ type: "op", value: ch });
      i++;
      continue;
    }

    if ("()[]{},:.=".includes(ch)) {
      tokens.push({ type: "punct", value: ch });
      i++;
      continue;
    }

    throw new PyRuntimeError("SyntaxError", `예상치 못한 문자 '${ch}'가 있어요.`, line);
  }

  return tokens;
}

export function runPythonCode(code: string): PythonRunResult {
  const output: string[] = [];
  const callTrace: CallTraceItem[] = [];
  let traceCounter = 0;
  let stepCount = 0;
  let callDepth = 0;
  const MAX_STEPS = 6000;
  const MAX_DEPTH = 45;

  const globalScope = new Scope(null);

  const installBuiltins = (scope: Scope) => {
    const addBuiltin = (
      name: string,
      fn: (args: PyValue[], kwargs: Record<string, PyValue>) => PyValue
    ) => {
      scope.set(name, { __type: "builtin", name, fn });
    };

    addBuiltin("print", (args, kwargs) => {
      const sep = kwargs.sep !== undefined ? formatStr(kwargs.sep) : " ";
      const lineText = args.map(formatStr).join(sep);
      output.push(lineText);
      return null;
    });

    addBuiltin("len", (args) => {
      if (args.length !== 1) {
        throw new PyRuntimeError("TypeError", "len()에는 인자 1개가 필요해요.");
      }
      const v = args[0];
      if (typeof v === "string") return v.length;
      if (isPyList(v) || isPyTuple(v)) return v.items.length;
      if (isPyDict(v)) return v.entries.size;
      throw new PyRuntimeError("TypeError", "len()을 사용할 수 없는 자료형이에요.");
    });

    addBuiltin("range", (args) => {
      let start = 0;
      let stop = 0;
      let step = 1;
      if (args.length === 1) {
        stop = Number(args[0]);
      } else if (args.length === 2) {
        start = Number(args[0]);
        stop = Number(args[1]);
      } else if (args.length === 3) {
        start = Number(args[0]);
        stop = Number(args[1]);
        step = Number(args[2]);
      } else {
        throw new PyRuntimeError("TypeError", "range() 인자 개수가 올바르지 않아요.");
      }
      if (step === 0) {
        throw new PyRuntimeError("ValueError", "range()의 step은 0이 될 수 없어요.");
      }
      const items: PyValue[] = [];
      if (step > 0) {
        for (let x = start; x < stop && items.length < 2000; x += step) items.push(x);
      } else {
        for (let x = start; x > stop && items.length < 2000; x += step) items.push(x);
      }
      return { __type: "list", items };
    });

    const extractIterable = (v: PyValue, fnName: string): PyValue[] => {
      if (isPyList(v) || isPyTuple(v)) return v.items;
      if (typeof v === "string") return v.split("");
      throw new PyRuntimeError("TypeError", `${fnName}()에 반복 가능한 값을 넣어주세요.`);
    };

    addBuiltin("sum", (args) => {
      if (args.length < 1) throw new PyRuntimeError("TypeError", "sum()에 리스트를 넣어주세요.");
      const items = extractIterable(args[0], "sum");
      let total = typeof args[1] === "number" ? args[1] : 0;
      for (const item of items) {
        if (typeof item !== "number") {
          throw new PyRuntimeError("TypeError", "sum()은 숫자만 더할 수 있어요.");
        }
        total += item;
      }
      return total;
    });

    addBuiltin("max", (args) => {
      const items = args.length === 1 ? extractIterable(args[0], "max") : args;
      if (items.length === 0) throw new PyRuntimeError("ValueError", "max() 값이 비어 있어요.");
      return items.reduce((a, b) => ((a as number) > (b as number) ? a : b));
    });

    addBuiltin("min", (args) => {
      const items = args.length === 1 ? extractIterable(args[0], "min") : args;
      if (items.length === 0) throw new PyRuntimeError("ValueError", "min() 값이 비어 있어요.");
      return items.reduce((a, b) => ((a as number) < (b as number) ? a : b));
    });

    addBuiltin("abs", (args) => {
      if (typeof args[0] !== "number") {
        throw new PyRuntimeError("TypeError", "abs()에는 숫자를 넣어주세요.");
      }
      return Math.abs(args[0]);
    });

    addBuiltin("round", (args) => {
      if (typeof args[0] !== "number") {
        throw new PyRuntimeError("TypeError", "round()에는 숫자를 넣어주세요.");
      }
      const digits = typeof args[1] === "number" ? args[1] : 0;
      const factor = Math.pow(10, digits);
      return Math.round(args[0] * factor) / factor;
    });

    addBuiltin("int", (args) => {
      const val = parseInt(String(args[0] ?? 0), 10);
      if (Number.isNaN(val)) throw new PyRuntimeError("ValueError", "정수로 바꿀 수 없는 값이에요.");
      return val;
    });

    addBuiltin("float", (args) => {
      const val = parseFloat(String(args[0] ?? 0));
      if (Number.isNaN(val)) throw new PyRuntimeError("ValueError", "실수로 바꿀 수 없는 값이에요.");
      return val;
    });

    addBuiltin("str", (args) => (args.length === 0 ? "" : formatStr(args[0])));
    addBuiltin("bool", (args) => (args.length === 0 ? false : isTruthy(args[0])));

    addBuiltin("type", (args) => {
      const v = args[0];
      if (v === null) return "<class 'NoneType'>";
      if (typeof v === "boolean") return "<class 'bool'>";
      if (typeof v === "number") return Number.isInteger(v) ? "<class 'int'>" : "<class 'float'>";
      if (typeof v === "string") return "<class 'str'>";
      if (isPyList(v)) return "<class 'list'>";
      if (isPyTuple(v)) return "<class 'tuple'>";
      if (isPyDict(v)) return "<class 'dict'>";
      if (isPyFunction(v) || isPyBuiltin(v)) return "<class 'function'>";
      return "<class 'object'>";
    });

    addBuiltin("list", (args) => {
      if (args.length === 0) return { __type: "list", items: [] };
      return { __type: "list", items: [...extractIterable(args[0], "list")] };
    });

    addBuiltin("sorted", (args) => {
      const items = [...extractIterable(args[0], "sorted")];
      items.sort((a, b) => ((a as number) < (b as number) ? -1 : (a as number) > (b as number) ? 1 : 0));
      return { __type: "list", items };
    });

    addBuiltin("enumerate", (args) => {
      const items = extractIterable(args[0], "enumerate");
      const start = typeof args[1] === "number" ? args[1] : 0;
      return {
        __type: "list",
        items: items.map((item, idx) => ({
          __type: "tuple",
          items: [start + idx, item],
        })),
      };
    });
  };

  installBuiltins(globalScope);

  const callFunction = (
    fnVal: PyValue,
    posArgs: PyValue[],
    kwargs: Record<string, PyValue>,
    line: number
  ): PyValue => {
    if (isPyBuiltin(fnVal)) {
      return fnVal.fn(posArgs, kwargs);
    }
    if (!isPyFunction(fnVal)) {
      throw new PyRuntimeError(
        "TypeError",
        "함수가 아닌 값 뒤에 ()를 붙여 호출할 수 없어요.",
        line
      );
    }
    if (callDepth >= MAX_DEPTH) {
      throw new PyRuntimeError(
        "RecursionError",
        "함수가 자기 자신을 너무 많이 호출해서(재귀 한도 초과) 안전하게 멈췄어요.",
        line
      );
    }

    const fnScope = new Scope(fnVal.closure);
    const regularParams = fnVal.params.filter((p) => !p.isVarArgs);
    const varArgsParam = fnVal.params.find((p) => p.isVarArgs);

    if (!varArgsParam && posArgs.length > regularParams.length) {
      throw new PyRuntimeError(
        "TypeError",
        `${fnVal.name}() 함수는 최대 ${regularParams.length}개의 인자를 받는데 ${posArgs.length}개가 들어왔어요.`,
        line
      );
    }

    // Bind positional args
    for (let i = 0; i < regularParams.length; i++) {
      const param = regularParams[i];
      if (i < posArgs.length) {
        if (param.name in kwargs) {
          throw new PyRuntimeError(
            "TypeError",
            `${fnVal.name}()의 '${param.name}' 인자가 중복 전달되었어요.`,
            line
          );
        }
        fnScope.set(param.name, posArgs[i]);
      } else if (param.name in kwargs) {
        fnScope.set(param.name, kwargs[param.name]);
        delete kwargs[param.name];
      } else if (param.defaultExpr !== undefined) {
        fnScope.set(param.name, evalExprString(param.defaultExpr, fnVal.closure, line));
      } else {
        throw new PyRuntimeError(
          "TypeError",
          `${fnVal.name}() 함수에 필수 인자 '${param.name}'이(가) 빠졌어요.`,
          line
        );
      }
    }

    const leftoverKw = Object.keys(kwargs);
    if (leftoverKw.length > 0) {
      throw new PyRuntimeError(
        "TypeError",
        `${fnVal.name}()에는 '${leftoverKw[0]}'이라는 매개변수가 없어요.`,
        line
      );
    }

    if (varArgsParam) {
      const extra = posArgs.slice(regularParams.length);
      fnScope.set(varArgsParam.name, { __type: "tuple", items: extra });
    }

    const argDisplay: string[] = [];
    for (const p of regularParams) {
      argDisplay.push(`${p.name}=${formatRepr(fnScope.get(p.name) ?? null)}`);
    }
    if (varArgsParam) {
      argDisplay.push(`*${varArgsParam.name}=${formatRepr(fnScope.get(varArgsParam.name) ?? null)}`);
    }

    const traceEntry: CallTraceItem = {
      id: ++traceCounter,
      depth: callDepth,
      name: fnVal.name,
      argsText: argDisplay.join(", "),
      returnText: "None",
    };
    if (callTrace.length < 80) {
      callTrace.push(traceEntry);
    }

    callDepth++;
    let returnVal: PyValue = null;
    try {
      execBlock(fnVal.body, fnScope);
    } catch (sig) {
      if (sig instanceof ReturnSignal) {
        returnVal = sig.value;
      } else {
        callDepth--;
        throw sig;
      }
    }
    callDepth--;
    traceEntry.returnText = formatRepr(returnVal);
    return returnVal;
  };

  const evalExprString = (exprStr: string, scope: Scope, line: number): PyValue => {
    const tokens = tokenizeExpr(exprStr, line);
    let pos = 0;

    const peek = () => tokens[pos];
    const consume = () => tokens[pos++];
    const matchOp = (op: string) => {
      const t = peek();
      if (t && t.type === "op" && t.value === op) {
        pos++;
        return true;
      }
      return false;
    };
    const matchPunct = (p: string) => {
      const t = peek();
      if (t && t.type === "punct" && t.value === p) {
        pos++;
        return true;
      }
      return false;
    };

    const parseTopLevel = (): PyValue => {
      const first = parseTernary();
      if (peek()?.type === "punct" && peek().value === ",") {
        const items: PyValue[] = [first];
        while (matchPunct(",")) {
          if (!peek() || (peek().type === "punct" && peek().value === ")")) break;
          items.push(parseTernary());
        }
        return { __type: "tuple", items };
      }
      return first;
    };

    const parseTernary = (): PyValue => {
      const val = parseOr();
      if (matchOp("if")) {
        const cond = parseOr();
        if (!matchOp("else")) {
          throw new PyRuntimeError("SyntaxError", "조건부 표현식에 else가 필요해요.", line);
        }
        const alt = parseTernary();
        return isTruthy(cond) ? val : alt;
      }
      return val;
    };

    const parseOr = (): PyValue => {
      let left = parseAnd();
      while (matchOp("or")) {
        const right = parseAnd();
        left = isTruthy(left) ? left : right;
      }
      return left;
    };

    const parseAnd = (): PyValue => {
      let left = parseNot();
      while (matchOp("and")) {
        const right = parseNot();
        left = isTruthy(left) ? right : left;
      }
      return left;
    };

    const parseNot = (): PyValue => {
      if (matchOp("not")) {
        return !isTruthy(parseNot());
      }
      return parseComparison();
    };

    const parseComparison = (): PyValue => {
      let left = parseAddSub();
      const compOps = ["==", "!=", "<", "<=", ">", ">=", "in", "is"];
      let result: boolean | null = null;

      while (true) {
        const t = peek();
        let op = "";
        if (t && t.type === "op" && compOps.includes(t.value)) {
          pos++;
          op = t.value;
          if (op === "is" && matchOp("not")) op = "is not";
        } else if (
          t &&
          t.type === "op" &&
          t.value === "not" &&
          tokens[pos + 1]?.type === "op" &&
          tokens[pos + 1]?.value === "in"
        ) {
          pos += 2;
          op = "not in";
        } else {
          break;
        }

        const right = parseAddSub();
        let ok = false;
        if (op === "==") ok = pyEquals(left, right);
        else if (op === "!=") ok = !pyEquals(left, right);
        else if (op === "<") ok = (left as number) < (right as number);
        else if (op === "<=") ok = (left as number) <= (right as number);
        else if (op === ">") ok = (left as number) > (right as number);
        else if (op === ">=") ok = (left as number) >= (right as number);
        else if (op === "is") ok = left === right;
        else if (op === "is not") ok = left !== right;
        else if (op === "in" || op === "not in") {
          let found = false;
          if (typeof right === "string" && typeof left === "string") {
            found = right.includes(left);
          } else if (isPyList(right) || isPyTuple(right)) {
            found = right.items.some((item) => pyEquals(item, left));
          } else if (isPyDict(right) && typeof left === "string") {
            found = right.entries.has(left);
          }
          ok = op === "in" ? found : !found;
        }

        result = result === null ? ok : result && ok;
        left = right;
      }

      return result === null ? left : result;
    };

    const parseAddSub = (): PyValue => {
      let left = parseMulDiv();
      while (peek()?.type === "op" && (peek().value === "+" || peek().value === "-")) {
        const op = consume().value;
        const right = parseMulDiv();
        if (op === "+") {
          if (typeof left === "string" && typeof right === "string") {
            left = left + right;
          } else if (isPyList(left) && isPyList(right)) {
            left = { __type: "list", items: [...left.items, ...right.items] };
          } else if (typeof left === "number" && typeof right === "number") {
            left = left + right;
          } else {
            throw new PyRuntimeError(
              "TypeError",
              `서로 더할 수 없는 자료형이에요 (${formatRepr(left)} + ${formatRepr(right)}).`,
              line
            );
          }
        } else {
          if (typeof left === "number" && typeof right === "number") {
            left = left - right;
          } else {
            throw new PyRuntimeError("TypeError", "뺄셈은 숫자끼리만 할 수 있어요.", line);
          }
        }
      }
      return left;
    };

    const parseMulDiv = (): PyValue => {
      let left = parseUnary();
      while (true) {
        const tok = peek();
        if (
          !tok ||
          tok.type !== "op" ||
          !["*", "/", "//", "%"].includes(tok.value)
        ) {
          break;
        }
        const op = tok.value;
        consume();
        const right = parseUnary();
        if (op === "*") {
          if (typeof left === "string" && typeof right === "number") {
            left = left.repeat(Math.max(0, Math.floor(right)));
          } else if (typeof left === "number" && typeof right === "string") {
            left = right.repeat(Math.max(0, Math.floor(left)));
          } else if (typeof left === "number" && typeof right === "number") {
            left = left * right;
          } else {
            throw new PyRuntimeError("TypeError", "곱셈을 수행할 수 없는 자료형이에요.", line);
          }
        } else {
          if (typeof left !== "number" || typeof right !== "number") {
            throw new PyRuntimeError("TypeError", "나눗셈/나머지 연산은 숫자만 가능해요.", line);
          }
          if (right === 0) {
            throw new PyRuntimeError("ZeroDivisionError", "0으로 나눌 수 없어요.", line);
          }
          if (op === "/") left = left / right;
          else if (op === "//") left = Math.floor(left / right);
          else if (op === "%") left = ((left % right) + right) % right;
        }
      }
      return left;
    };

    const parseUnary = (): PyValue => {
      if (matchOp("-")) {
        const val = parseUnary();
        if (typeof val !== "number") {
          throw new PyRuntimeError("TypeError", "음수 부호는 숫자 앞에만 쓸 수 있어요.", line);
        }
        return -val;
      }
      if (matchOp("+")) {
        return Number(parseUnary());
      }
      return parsePower();
    };

    const parsePower = (): PyValue => {
      const base = parsePostfix();
      if (matchOp("**")) {
        const exp = parseUnary();
        if (typeof base !== "number" || typeof exp !== "number") {
          throw new PyRuntimeError("TypeError", "거듭제곱(**)은 숫자에만 사용할 수 있어요.", line);
        }
        return Math.pow(base, exp);
      }
      return base;
    };

    const parsePostfix = (): PyValue => {
      let val = parseAtom();

      while (true) {
        if (matchPunct("(")) {
          const posArgs: PyValue[] = [];
          const kwargs: Record<string, PyValue> = {};
          while (peek() && !(peek().type === "punct" && peek().value === ")")) {
            const cur = peek();
            const next = tokens[pos + 1];
            if (
              cur &&
              cur.type === "ident" &&
              next &&
              next.type === "punct" &&
              next.value === "="
            ) {
              const kwName = cur.value;
              pos += 2;
              kwargs[kwName] = parseTernary();
            } else {
              if (Object.keys(kwargs).length > 0) {
                throw new PyRuntimeError(
                  "SyntaxError",
                  "키워드 인자(이름=값) 뒤에 위치 인자를 쓸 수 없어요.",
                  line
                );
              }
              posArgs.push(parseTernary());
            }
            if (!matchPunct(",")) break;
          }
          if (!matchPunct(")")) {
            throw new PyRuntimeError("SyntaxError", "함수 호출 괄호 ')'가 빠졌어요.", line);
          }
          val = callFunction(val, posArgs, kwargs, line);
        } else if (matchPunct("[")) {
          const indexVal = parseTernary();
          if (!matchPunct("]")) {
            throw new PyRuntimeError("SyntaxError", "대괄호 ']'가 닫히지 않았어요.", line);
          }
          if (typeof indexVal === "number") {
            if (typeof val === "string") {
              const i = indexVal < 0 ? val.length + indexVal : indexVal;
              if (i < 0 || i >= val.length) {
                throw new PyRuntimeError("IndexError", "문자열 범위를 벗어난 인덱스예요.", line);
              }
              val = val[i];
            } else if (isPyList(val) || isPyTuple(val)) {
              const i = indexVal < 0 ? val.items.length + indexVal : indexVal;
              if (i < 0 || i >= val.items.length) {
                throw new PyRuntimeError("IndexError", "리스트 범위를 벗어난 인덱스예요.", line);
              }
              val = val.items[i];
            } else {
              throw new PyRuntimeError("TypeError", "인덱스로 접근할 수 없는 자료형이에요.", line);
            }
          } else if (isPyDict(val) && typeof indexVal === "string") {
            if (!val.entries.has(indexVal)) {
              throw new PyRuntimeError("KeyError", `딕셔너리에 '${indexVal}' 키가 없어요.`, line);
            }
            val = val.entries.get(indexVal) ?? null;
          } else {
            throw new PyRuntimeError("TypeError", "올바르지 않은 인덱스예요.", line);
          }
        } else if (matchPunct(".")) {
          const attrTok = consume();
          if (!attrTok || attrTok.type !== "ident") {
            throw new PyRuntimeError("SyntaxError", "점(.) 뒤에 메서드 이름을 적어주세요.", line);
          }
          const methodName = attrTok.value;
          const target = val;
          val = {
            __type: "builtin",
            name: methodName,
            fn: (args) => {
              if (typeof target === "string") {
                if (methodName === "upper") return target.toUpperCase();
                if (methodName === "lower") return target.toLowerCase();
                if (methodName === "strip") return target.trim();
                if (methodName === "split") {
                  const sep = typeof args[0] === "string" ? args[0] : /\s+/;
                  return { __type: "list", items: target.trim().split(sep) };
                }
                if (methodName === "replace") {
                  return target.replaceAll(String(args[0] ?? ""), String(args[1] ?? ""));
                }
                if (methodName === "join" && (isPyList(args[0]) || isPyTuple(args[0]))) {
                  return args[0].items.map(formatStr).join(target);
                }
              }
              if (isPyList(target)) {
                if (methodName === "append") {
                  target.items.push(args[0] ?? null);
                  return null;
                }
                if (methodName === "pop") {
                  return target.items.pop() ?? null;
                }
                if (methodName === "count") {
                  return target.items.filter((it) => pyEquals(it, args[0] ?? null)).length;
                }
              }
              throw new PyRuntimeError(
                "AttributeError",
                `'${methodName}' 메서드를 사용할 수 없어요.`,
                line
              );
            },
          };
        } else {
          break;
        }
      }
      return val;
    };

    const parseAtom = (): PyValue => {
      const t = peek();
      if (!t) {
        throw new PyRuntimeError("SyntaxError", "표현식이 완성되지 않았어요.", line);
      }

      if (t.type === "number") {
        pos++;
        return t.value;
      }

      if (t.type === "string") {
        pos++;
        if (t.isFString) {
          return t.value.replace(/\{([^{}]+)\}/g, (_, inner) => {
            const innerVal = evalExprString(inner.trim(), scope, line);
            return formatStr(innerVal);
          });
        }
        return t.value;
      }

      if (t.type === "ident") {
        pos++;
        if (t.value === "True") return true;
        if (t.value === "False") return false;
        if (t.value === "None") return null;

        if (!scope.has(t.value)) {
          throw new PyRuntimeError(
            "NameError",
            `'${t.value}' 이름의 변수나 함수를 찾을 수 없어요.`,
            line
          );
        }
        return scope.get(t.value) ?? null;
      }

      if (matchPunct("(")) {
        if (matchPunct(")")) return { __type: "tuple", items: [] };
        const inner = parseTopLevel();
        if (!matchPunct(")")) {
          throw new PyRuntimeError("SyntaxError", "괄호 ')'가 닫히지 않았어요.", line);
        }
        return inner;
      }

      if (matchPunct("[")) {
        const items: PyValue[] = [];
        while (peek() && !(peek().type === "punct" && peek().value === "]")) {
          items.push(parseTernary());
          if (!matchPunct(",")) break;
        }
        if (!matchPunct("]")) {
          throw new PyRuntimeError("SyntaxError", "대괄호 ']'가 닫히지 않았어요.", line);
        }
        return { __type: "list", items };
      }

      if (matchPunct("{")) {
        const entries = new Map<string, PyValue>();
        while (peek() && !(peek().type === "punct" && peek().value === "}")) {
          const k = parseTernary();
          if (!matchPunct(":")) {
            throw new PyRuntimeError("SyntaxError", "딕셔너리에 ':'가 필요해요.", line);
          }
          const v = parseTernary();
          entries.set(formatStr(k), v);
          if (!matchPunct(",")) break;
        }
        if (!matchPunct("}")) {
          throw new PyRuntimeError("SyntaxError", "중괄호 '}'가 닫히지 않았어요.", line);
        }
        return { __type: "dict", entries };
      }

      throw new PyRuntimeError("SyntaxError", "표현식을 해석할 수 없어요.", line);
    };

    const val = parseTopLevel();
    if (pos < tokens.length) {
      throw new PyRuntimeError("SyntaxError", "표현식 뒤에 해석할 수 없는 코드가 남아 있어요.", line);
    }
    return val;
  };

  const assignTarget = (targetExpr: string, value: PyValue, scope: Scope, line: number) => {
    const parts = splitTopLevel(targetExpr, ",").map((s) => s.trim()).filter(Boolean);
    if (parts.length > 1) {
      const items = isPyList(value) || isPyTuple(value) ? value.items : null;
      if (!items || items.length !== parts.length) {
        throw new PyRuntimeError(
          "ValueError",
          `변수 개수(${parts.length})와 값의 개수가 맞지 않아요.`,
          line
        );
      }
      parts.forEach((p, idx) => assignTarget(p, items[idx], scope, line));
      return;
    }

    const name = parts[0];
    if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(name)) {
      throw new PyRuntimeError("SyntaxError", `'${name}'에는 값을 저장할 수 없어요.`, line);
    }
    scope.set(name, value);
  };

  const execBlock = (stmts: Stmt[], scope: Scope) => {
    for (const stmt of stmts) {
      stepCount++;
      if (stepCount > MAX_STEPS) {
        throw new PyRuntimeError(
          "TimeoutError",
          "코드 실행 횟수가 너무 많아서(무한 반복 가능성) 안전하게 멈췄어요.",
          stmt.line
        );
      }

      switch (stmt.kind) {
        case "pass":
          break;
        case "break":
          throw new BreakSignal();
        case "continue":
          throw new ContinueSignal();
        case "global":
          stmt.names.forEach((n) => scope.globalsDeclared.add(n));
          break;
        case "return": {
          const val = stmt.expr !== null ? evalExprString(stmt.expr, scope, stmt.line) : null;
          throw new ReturnSignal(val);
        }
        case "def": {
          const fnObj: PyFunction = {
            __type: "function",
            name: stmt.name,
            params: stmt.params,
            body: stmt.body,
            closure: scope,
          };
          scope.set(stmt.name, fnObj);
          break;
        }
        case "expr": {
          evalExprString(stmt.expr, scope, stmt.line);
          break;
        }
        case "assign": {
          const rightVal = evalExprString(stmt.expr, scope, stmt.line);
          if (stmt.op === "=") {
            assignTarget(stmt.targets, rightVal, scope, stmt.line);
          } else {
            const targetName = stmt.targets.trim();
            if (!scope.has(targetName)) {
              throw new PyRuntimeError(
                "NameError",
                `'${targetName}' 변수가 아직 정의되지 않았어요.`,
                stmt.line
              );
            }
            const cur = scope.get(targetName) ?? 0;
            let next: PyValue;
            if (stmt.op === "+=") {
              if (typeof cur === "string" && typeof rightVal === "string") next = cur + rightVal;
              else if (typeof cur === "number" && typeof rightVal === "number")
                next = cur + rightVal;
              else
                throw new PyRuntimeError("TypeError", "+= 연산을 할 수 없는 자료형이에요.", stmt.line);
            } else if (typeof cur === "number" && typeof rightVal === "number") {
              if (stmt.op === "-=") next = cur - rightVal;
              else if (stmt.op === "*=") next = cur * rightVal;
              else if (stmt.op === "/=") next = cur / rightVal;
              else if (stmt.op === "//=") next = Math.floor(cur / rightVal);
              else if (stmt.op === "%=") next = ((cur % rightVal) + rightVal) % rightVal;
              else next = rightVal;
            } else {
              throw new PyRuntimeError("TypeError", "숫자 연산에만 사용할 수 있어요.", stmt.line);
            }
            scope.set(targetName, next);
          }
          break;
        }
        case "if": {
          for (const branch of stmt.branches) {
            if (branch.cond === null || isTruthy(evalExprString(branch.cond, scope, stmt.line))) {
              execBlock(branch.body, scope);
              break;
            }
          }
          break;
        }
        case "for": {
          const iterVal = evalExprString(stmt.iterExpr, scope, stmt.line);
          let items: PyValue[] = [];
          if (isPyList(iterVal) || isPyTuple(iterVal)) items = iterVal.items;
          else if (typeof iterVal === "string") items = iterVal.split("");
          else {
            throw new PyRuntimeError(
              "TypeError",
              "for 문 뒤에는 리스트, 문자열, range() 등 반복 가능한 값이 와야 해요.",
              stmt.line
            );
          }

          for (const item of items) {
            assignTarget(stmt.target, item, scope, stmt.line);
            try {
              execBlock(stmt.body, scope);
            } catch (sig) {
              if (sig instanceof BreakSignal) break;
              if (sig instanceof ContinueSignal) continue;
              throw sig;
            }
          }
          break;
        }
        case "while": {
          while (isTruthy(evalExprString(stmt.cond, scope, stmt.line))) {
            stepCount++;
            if (stepCount > MAX_STEPS) {
              throw new PyRuntimeError(
                "TimeoutError",
                "while 반복문이 너무 오래 실행되어(무한 반복 가능성) 멈췄어요.",
                stmt.line
              );
            }
            try {
              execBlock(stmt.body, scope);
            } catch (sig) {
              if (sig instanceof BreakSignal) break;
              if (sig instanceof ContinueSignal) continue;
              throw sig;
            }
          }
          break;
        }
      }
    }
  };

  try {
    const lines = preprocessLines(code);
    const { stmts } = parseBlock(lines, 0, 0);
    execBlock(stmts, globalScope);
    return {
      success: true,
      output,
      callTrace,
    };
  } catch (err) {
    if (err instanceof PyRuntimeError) {
      return {
        success: false,
        output,
        callTrace,
        error: {
          type: err.errorType,
          line: err.line,
          message: err.message,
        },
      };
    }
    return {
      success: false,
      output,
      callTrace,
      error: {
        type: "Error",
        message: err instanceof Error ? err.message : "코드를 실행하는 중 문제가 발생했어요.",
      },
    };
  }
}
