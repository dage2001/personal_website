const Qn = { 1: "a", 2: "b", 3: "c", 4: "d", 5: "e", 6: "_Q", 7: "Q", 8: "com" }, zn = { 1: "in", 6: "_Q", 7: "Q", 8: "com" }, qn = { 1: "CLK", 6: "Phi2", 7: "Phi1", 8: "com" }, Hn = { 1: "D", 3: "CLK", 4: "PRE", 5: "CLR", 6: "_Q", 7: "Q", 8: "com" }, Wn = { 1: "in", 2: "in-", 6: "_Q", 7: "Q", 8: "com" }, Xn = { 1: "a", 2: "b", 3: "c", 4: "d", 5: "e", 6: "_Q", 7: "Q", 8: "com" }, $n = { 1: "a", 2: "b", 7: "Q", 8: "com" }, Kn = { 1: "S", 2: "R", 6: "_Q", 7: "Q", 8: "com" }, Yn = { 1: "a", 2: "b", 3: "c", 4: "d", 5: "e", 6: "_Q", 7: "Q", 8: "com" }, Zn = { 1: "FM", 2: "AM", 6: "COS", 7: "SIN", 8: "com" }, Jn = { 1: "invin", 2: "noninvin", 3: "mult+", 4: "mult-", 5: "-V", 6: "+V", 7: "out", 8: "com" }, eo = { 1: "in+", 2: "in-", 3: "CLK", 4: "S/H", 7: "out", 8: "com" }, to = { 1: "invin", 2: "noninvin", 7: "out", 8: "com" }, An = {
  AND: Qn,
  BUF: zn,
  COUNTER: qn,
  DFLOP: Hn,
  SCHMITT: Wn,
  OR: Xn,
  PHASEDET: $n,
  SRFLOP: Kn,
  XOR: Yn,
  MODULATOR: Zn,
  OTA: Jn,
  SAMPLEHOLD: eo,
  VARISTOR: to
}, no = "A B C D E F G H I J K L M O Q R S T U V W X Z @ & Ö", Ye = (t) => t.toLowerCase(), Jt = (t) => t === void 0 || t.includes("=") || /^(?:off|on)$/i.test(t), oo = (t) => t.replace(/^\(/, "").replace(/\)$/, "").split(/[\s,]+/).filter(Boolean);
function ro(t, e) {
  const n = (b) => e[Ye(b || "")] || Object.entries(e).find(([m]) => m.startsWith(Ye(b || "") + "."))?.[1], i = t[0][0].toUpperCase();
  let r = [], a = [], c = "", s = "", l = [], o = [], d = 0, g = "", f = "", u = "", h = !0;
  if ("RLC".includes(i))
    r = ["A", "B"], s = Ye(i) + "_v";
  else if ("DVIB".includes(i))
    r = ["+", "-"], s = i === "D" ? "d_v" : i === "B" ? "spice_b" : Ye(i);
  else if (i === "Q") {
    r = ["C", "B", "E"], !n(t[4]) && (n(t[5]) || !Jt(t[5]) && !/^[+\-\d.{'"]/.test(t[5])) && r.push("S"), c = t[r.length + 1] || "";
    const b = n(c)?.type;
    h = ["NPN", "PNP"].includes(b), s = h ? (r.length === 3 ? "q_" : "spice_q4_") + Ye(b) : "spice_q" + r.length;
  } else if (i === "M") {
    const b = n(t[4]), m = n(t[5]), y = b?.type === "VDMOS" || !m && (!t[5] || Jt(t[5]));
    r = y ? ["D", "G", "S"] : ["D", "G", "S", "B"], c = t[r.length + 1] || "";
    const k = n(c), N = k?.type;
    if (y && k && N !== "VDMOS") throw Error("Monolithic NMOS/PMOS requires a bulk terminal; three-terminal form requires VDMOS.");
    if (!y && N === "VDMOS") throw Error("VDMOS requires exactly D/G/S terminals.");
    h = ["NMOS", "PMOS", "VDMOS"].includes(N);
    let M = null, C = k;
    const A = /* @__PURE__ */ new Set();
    for (; C && !A.has(C.name) && (A.add(C.name), M = /\bpchan(?:\s*=\s*([+\-\d.e]+))?/i.exec(C.raw), !M); )
      C = n(C.baseModel);
    const L = N === "PMOS" || N === "VDMOS" && M && (M[1] === void 0 || Number(M[1]) >= 0.5);
    s = h ? "spice_" + (L ? "pmos" : "nmos") + (y ? "3" : "") : "spice_m";
  } else if ("JZ".includes(i)) {
    c = t[4] || "";
    const b = n(c)?.type, m = i === "Z" && ["NIGBT", "PIGBT"].includes(b);
    r = m ? ["C", "G", "E"] : ["D", "G", "S"], h = i === "J" ? ["NJF", "PJF"].includes(b) : ["NMF", "PMF", "NIGBT", "PIGBT"].includes(b), s = "spice_" + (m ? "igbt" : i === "J" ? "jfet" : "mesfet") + "_" + (/^P/.test(b || "") ? "p" : "n");
  } else if ("EFGH".includes(i)) {
    r = ["+", "-"], s = "spice_" + Ye(i);
    let b = 3, m = /^poly\s*\(\s*(\d+)\s*\)$/i.exec(t[b] || "");
    if (/^poly$/i.test(t[b] || "") && (m = /^\(\s*(\d+)\s*\)$/.exec(t[++b] || ""), !m))
      throw Error("POLY requires a dimension.");
    if (m) {
      const y = Number(m[1]);
      if (y > 128) throw Error("POLY supports at most 128 controlling variables.");
      let k = b + 1, N = [];
      const M = "EG".includes(i), C = y * (M ? 2 : 1);
      for (; N.length < C && k < t.length; ) N.push(...oo(t[k++]));
      if (N.length !== C || k >= t.length) throw Error("POLY control count or coefficient list is incomplete.");
      if (M) {
        for (let A = 0; A < y; A++) r.push("C" + (A + 1) + "+", "C" + (A + 1) + "-");
        a = [t[1], t[2], ...N];
      } else l = N;
      d = k, g = "POLY(" + y + ") " + (M ? "" : N.join(" ") + " "), f = "POLY", M && (s = "spice_device");
    } else /^(?:value|vol|cur|table|laplace|[VI]\s*=)/i.test(t[3] || "") || t[3]?.startsWith("{") ? f = "BEHAVIORAL" : "EG".includes(i) ? (r.push("C+", "C-"), f = /\blaplace\s*=/i.test(t.slice(5).join(" ")) ? "LAPLACE" : /\btable\s*=/i.test(t.slice(5).join(" ")) ? "TABLE" : "LINEAR") : (l = [t[3]], d = 4, g = t[3] + " ");
    u = { E: "VCVS", G: "VCCS", F: "CCCS", H: "CCVS" }[i] + (f ? " · " + f : "");
  } else if (i === "S")
    r = ["A", "B", "C+", "C-"], c = t[5] || "", s = "spice_device", u = "Voltage switch";
  else if (i === "W")
    r = ["A", "B"], l = [t[3]], c = t[4] || "", d = 3, s = "spice_device", u = "Current switch";
  else if ("TO".includes(i))
    r = ["L+", "L-", "R+", "R-"], i === "O" && (c = t[5] || ""), s = "spice_device", u = i === "T" ? "Transmission line" : "Lossy line";
  else if (i === "U")
    r = ["N1", "N2", "COM"], c = t[4] || "", s = "spice_device", u = "Distributed RC";
  else if (i === "A")
    r = Array.from({ length: 8 }, (b, m) => "P" + (m + 1)), s = "spice_device", u = t[9] || "A function";
  else if (i === "K") {
    if (t.length < 4) throw Error("Mutual coupling requires at least two inductors and a coefficient.");
    if (o = t.slice(1, -1), o.some((b) => !/^L/i.test(b.split(":").at(-1)))) throw Error("K references must name inductors.");
    d = t.length - 1, s = "spice_coupling", u = "Magnetic coupling", g = o.join(" ") + " · k=";
  } else if (i === "@")
    r = ["IN", "OUT"], s = "spice_device", u = "FRA";
  else if (i === "&")
    r = ["O+", "O-", "I+", "I-"], s = "spice_device", u = "FRA probe";
  else if (i === "Ö")
    r = ["OUT", "V+", "V-", "IN-", "IN+"], s = "spice_device", u = "Transconductance";
  else throw Error("Unknown LTspice element prefix: " + i);
  if (d || (d = r.length + 1), a.length || (a = t.slice(1, r.length + 1)), a.length !== r.length) throw Error("Incomplete terminal list: expected " + r.length + " nodes.");
  if (t.length <= d && !["&", "Ö"].includes(i)) throw Error("Missing value, model, or expression after " + r.length + " terminals.");
  if (a.some((b) => /[=()]/.test(b) && !/^\{[\s\S]*\}$/.test(b))) throw Error("Invalid terminal token; check terminal count.");
  if (i === "B" && !/\b[VIPR]\s*=/i.test(t.slice(d).join(" "))) throw Error("Behavioral source requires V=, I=, R= or P=.");
  if (i === "B" && /^R\s*=/i.test(t.slice(d).join(" ")) && (s = "spice_br"), i === "D" && (c = t[3] || ""), i === "@") {
    const b = t.slice(d).join(" ");
    for (const m of b.matchAll(/\b(refnode|intnode)\s*=\s*(\{[^}]*\}|"[^"]*"|[^\s]+)/gi))
      r.push(m[1].toUpperCase()), a.push(m[2]);
  }
  if (i === "A" && !t[9]) throw Error("A element requires eight terminals followed by its function name.");
  if (l.some((b) => !b)) throw Error("Missing controlling voltage source.");
  const p = r.map((b, m) => i === "A" && An[(t[9] || "").toUpperCase()]?.[String(m + 1)] || b);
  return { kind: i, pins: r, nodeTokens: a, pinLabels: p, model: c, type: s, controlSource: l[0] || "", controlSources: l, coupledInductors: o, value: g + t.slice(d).join(" "), sourceMode: f, symbol: u, polarityKnown: h };
}
const io = no, so = new Set(io.split(" ")), Pt = () => /* @__PURE__ */ Object.create(null), Le = (t) => t.toLowerCase();
function _t(t) {
  const e = [], n = [];
  let i = "", r = 0, a = "";
  for (let c = 0; c < t.length; c++) {
    const s = t[c];
    if (a) {
      i += s, s === a && t[c - 1] !== "\\" && (a = "");
      continue;
    }
    if (s === '"' || s === "'") {
      a = s, i += s;
      continue;
    }
    if (!r && (s === ";" || s === "$" && (!c || /\s/.test(t[c - 1])))) break;
    if ("({".includes(s) && (n.push(s), r++), ")}".includes(s) && (r--, n.pop() !== (s === ")" ? "(" : "{")))
      throw Error("Unbalanced expression delimiters.");
    /\s/.test(s) && !r ? (i && e.push(i), i = "") : i += s;
  }
  if (r || a) throw Error("Unclosed expression or quoted string.");
  return i && e.push(i), e;
}
function ao(t, e = {}) {
  const n = [], i = [], r = [], a = Object.assign(Pt(), e.models), c = Pt(), s = (m, y, k) => n.push({ severity: m, line: y, message: k });
  if (typeof t != "string") throw TypeError("Netlist must be a string.");
  if (t.length > 16e6) throw Error("Expanded netlist exceeds 16 MB.");
  const l = [];
  t.replace(/^\uFEFF/, "").split(/\r?\n/).forEach((m, y) => {
    const k = m.trim();
    !k || k.startsWith("*") || (k.startsWith("+") ? l.length ? l.at(-1).text += " " + k.slice(1).trim() : s("error", y + 1, "Continuation has no preceding statement.") : l.push({ line: y + 1, text: k }));
  });
  for (const m of l) {
    try {
      m.tokens = _t(m.text);
    } catch (k) {
      s("error", m.line, k.message), m.tokens = [];
    }
    const y = m.tokens;
    if (/^\.model$/i.test(y[0] || ""))
      if (y.length < 3) s("error", m.line, ".model requires a name and device type.");
      else {
        const k = /^ako:(.+)$/i.exec(y[2]), N = k && y[3] && !y[3].startsWith("(") ? y[3].split("(")[0].toUpperCase() : "";
        a[Le(y[1])] = { name: y[1], type: k ? N : y[2].split("(")[0].toUpperCase(), baseModel: k?.[1] || "", raw: m.text };
      }
  }
  const o = /* @__PURE__ */ new Set();
  function d(m) {
    const y = a[Le(m)];
    if (!y) return "";
    if (y.type) return y.type;
    if (o.has(Le(m))) throw Error("Circular AKO model inheritance: " + m);
    return o.add(Le(m)), y.type = d(y.baseModel), o.delete(Le(m)), y.type;
  }
  for (const m of Object.values(a)) if (m.baseModel && !m.type)
    try {
      d(m.name);
    } catch (y) {
      s("error", 0, y.message);
    }
  let g = "", f = 0, u = !1, h = !1;
  const p = /* @__PURE__ */ new Set(), b = /* @__PURE__ */ new Set([".title", ".model", ".param", ".func", ".tran", ".ac", ".dc", ".op", ".options", ".option", ".ic", ".nodeset", ".save", ".probe", ".print", ".plot", ".meas", ".measure", ".temp", ".step", ".global", ".backanno", ".width", ".four", ".noise", ".pz", ".tf", ".sens"]);
  for (const { line: m, text: y, tokens: k } of l) {
    if (!k.length) continue;
    const N = Le(k[0]);
    if (h) {
      s("warning", m, "Statement after .end is not rendered: " + y);
      continue;
    }
    if (N === ".control") {
      u = !0, s("warning", m, ".control script retained but not executed or rendered.");
      continue;
    }
    if (N === ".endc") {
      u = !1;
      continue;
    }
    if (u) continue;
    if (N === ".subckt") {
      f++, s("error", m, "Use parseHierarchy() for subcircuit definitions.");
      continue;
    }
    if (N === ".ends") {
      f ? f-- : s("error", m, "Unmatched .ends.");
      continue;
    }
    if (f) continue;
    if (N === ".end") {
      h = !0;
      continue;
    }
    if (N.startsWith(".")) {
      i.push({ line: m, text: y }), N === ".title" ? g = k.slice(1).join(" ") : [".protect", ".unprotect", ".prot", ".unprot"].includes(N) ? s("error", m, "Protected/encrypted model bodies cannot be expanded. Provide an unencrypted definition.") : [".if", ".elseif", ".else", ".endif", ".connect", ".alias"].includes(N) ? s("error", m, "Topology-changing directive is unsupported: " + y) : b.has(N) || s("warning", m, "Directive retained but not resolved: " + y);
      continue;
    }
    const M = k[0][0].toUpperCase();
    if (!so.has(M)) {
      m === 1 && !/\d/.test(k[0]) && k.length > 1 && M !== "X" ? (g = y, s("warning", m, "First line treated as a SPICE title; use .title for an unambiguous title.")) : s("warning", m, `Unsupported ${M} device was not rendered: ${y}`);
      continue;
    }
    const C = M === "M" || M === "Q" ? 5 : 4;
    if (m === 1 && !/\d/.test(k[0]) && (k.length < C || M === "T" && !/\b(?:zo|z0)\s*=/i.test(y))) {
      g = y, s("info", m, "SPICE title: " + y);
      continue;
    }
    try {
      if (p.has(N)) throw Error("Duplicate component name (SPICE names are case insensitive).");
      const A = ro(k, a), { pins: L, nodeTokens: S, ...v } = A;
      A.polarityKnown || s("warning", m, `${k[0]}: model polarity unknown; explicit ${L.join("/")} terminals retained.`);
      const V = Pt();
      L.forEach((K, $) => {
        const Y = Le(S[$]);
        c[Y] || (c[Y] = { name: Y, displayName: k[$ + 1], bit: Object.keys(c).length + 2, terminals: [] }), c[Y].terminals.push({ component: k[0], pin: K }), V[K] = Y;
      }), r.push({ ...v, name: k[0], terminals: V, line: m, raw: y }), p.add(N);
    } catch (A) {
      s("error", m, `${k[0]}: ${A.message} Statement: ${y}`);
    }
  }
  f && s("error", 0, "Unclosed .subckt definition."), u && s("error", 0, "Unclosed .control block."), r.length || s("error", 0, "No supported components to render."), r.length > 300 && s("error", 0, "Phase 1 supports up to 300 components per drawing.");
  for (const m of r) {
    for (const y of m.controlSources || []) !y.includes(":") && !r.some((k) => Le(k.name) === Le(y) && k.kind === "V") && s("error", m.line, `${m.name}: controlling voltage source ${y} was not found.`);
    for (const y of m.coupledInductors || []) !y.includes(":") && !r.some((k) => Le(k.name) === Le(y) && k.kind === "L") && s("error", m.line, `${m.name}: coupled inductor ${y} was not found.`);
    (m.kind === "B" || m.type === "spice_b") && s("info", m.line, `${m.name}: expression retained verbatim; V()/I() references are dependencies, not electrical terminals.`);
  }
  return { title: g, components: r, nodes: c, models: a, directives: i, diagnostics: n };
}
const He = (t) => t.replace(/^['"]|['"]$/g, "").replace(/\\/g, "/").replace(/^\.\//, "").toLowerCase(), en = (t) => He(t).split("/").at(-1);
function lo(t, { files: e = {}, filename: n = "input.cir" } = {}) {
  const i = new Map(e instanceof Map ? e : Object.entries(e)), r = [], a = [], c = [];
  let s = 0;
  const l = (d, g) => {
    const f = He(g).split("/").slice(0, -1).concat(He(d)).join("/"), u = [...i].filter(([p]) => He(p) === He(d) || He(p) === f);
    if (u.length === 1) return u[0];
    const h = [...i].filter(([p]) => en(p) === en(d));
    if (h.length !== 1) throw Error(h.length ? "Ambiguous library filename: " + d : "Missing library " + d + ". Add this file using Upload.");
    return h[0];
  };
  function o(d, g, f = "", u = []) {
    const h = He(g) + ":" + f.toLowerCase();
    if (u.includes(h)) throw Error("Circular library include: " + [...u, h].join(" → "));
    if (u.length > 32) throw Error("Library nesting exceeds 32 levels.");
    const p = [], b = /^\s*\.endl\b/im.test(d);
    let m = !f;
    const y = (N, M) => {
      if (s += N.length, s > 16e6) throw Error("Expanded library input exceeds 16 MB.");
      c.push(N), a.push({ file: g, line: M + 1 });
    };
    if (d.replace(/^\uFEFF/, "").split(/\r?\n/).forEach((N, M) => {
      const C = N.trim();
      if (/^\.lib\b/i.test(C) && b) {
        const A = _t(C);
        if (A.length === 2 && !/[.\\/]/.test(A[1])) {
          p.push(A[1].toLowerCase()), A[1].toLowerCase() === f.toLowerCase() && (m = !0), y("* Library section " + A[1], M);
          return;
        }
      }
      if (/^\.endl\b/i.test(C)) {
        p.pop(), y("* End library section", M);
        return;
      }
      if (f && p.length && !p.includes(f.toLowerCase())) {
        y("* Unselected library section", M);
        return;
      }
      if (/^\.(?:include|inc|lib)\b/i.test(C))
        try {
          const A = _t(C);
          if (!A[1]) throw Error("Include requires a filename.");
          const [L, S] = l(A[1], g);
          y("* Included " + L, M), o(S, L, A[2] || "", [...u, h]);
        } catch (A) {
          r.push({ severity: "error", line: M + 1, source: g, message: A.message }), y("* Unresolved include", M);
        }
      else y(N, M);
    }), !m) throw Error("Library section " + f + " not found in " + g);
  }
  try {
    o(t, n);
  } catch (d) {
    r.push({ severity: "error", line: 0, source: n, message: d.message });
  }
  return { source: c.join(`
`), origins: a, diagnostics: r };
}
function co(t) {
  const e = [], n = /* @__PURE__ */ new Map(), i = [0], r = [];
  t.split(/\r?\n/).forEach((s, l) => {
    const o = s.trim();
    /^\.subckt\b/i.test(o) && (i.push(l + 1), n.set(l + 1, [])), i.at(-1) ? n.get(i.at(-1)).push({ raw: s, line: l + 1 }) : e[l] = s, /^\.ends\b/i.test(o) && i.length > 1 && i.pop();
  });
  const a = tn(Array.from({ length: t.split(/\r?\n/).length }, (s, l) => e[l] || "").join(`
`));
  r.push(...a.diagnostics);
  const c = /* @__PURE__ */ new Map();
  for (const [s, l] of n) {
    const o = tn(l.map((d) => d.raw).join(`
`));
    c.set(s, o.layout), r.push(...o.diagnostics.map((d) => ({ ...d, line: l[d.line - 1]?.line || s })));
  }
  return { layout: a.layout, scopes: c, diagnostics: r };
}
function tn(t) {
  const e = [], n = [];
  let i = !1, r = !1, a = 0;
  if (t.split(/\r?\n/).forEach((y, k) => {
    const N = y.trim();
    if (/^\*\s*@layout\s+begin\b/i.test(N)) {
      (r || i) && e.push({ severity: "error", line: k + 1, message: "Only one @layout block is allowed." }), /^\*\s*@layout\s+begin\s+v1\s*$/i.test(N) || e.push({ severity: "error", line: k + 1, message: "Expected @layout begin v1." }), r = !0, i = !0, a = k + 1;
      return;
    }
    if (/^\*\s*@layout\s+end\s*$/i.test(N)) {
      i || e.push({ severity: "error", line: k + 1, message: "Unexpected @layout end." }), i = !1;
      return;
    }
    i && (N.startsWith("*") ? n.push(N.slice(1).trim()) : e.push({ severity: "error", line: k + 1, message: "Every @layout line must be a SPICE * comment." }));
  }), i && e.push({ severity: "error", line: a, message: "Unclosed @layout block." }), !r) return { layout: null, diagnostics: e };
  const c = n.join(" "), s = c.match(/[A-Za-z_@][\w./%:@-]*|\d+|[{}]|\S/g) || [], l = [], o = [], d = [], g = [];
  let f = 0, u = 0, h = 10;
  const p = () => s[f++], b = () => {
    const y = p();
    if (!y || !/^[A-Za-z_@][\w./%:@-]*$/.test(y)) throw Error("Expected layout identifier, got " + y);
    return y;
  };
  function m(y) {
    if (l.length >= 256) throw Error("Layout description exceeds 256 groups.");
    const k = y ? b() : "@row" + u++, N = p();
    if (!["row", "column", "classic"].includes(N)) throw Error("Expected row, column or classic.");
    if (p() !== "{") throw Error("Expected { after " + N);
    const M = { id: k, direction: N, members: [] };
    for (l.push(M); f < s.length && s[f] !== "}"; )
      s[f] === "group" ? (p(), M.members.push(m(!0))) : ["row", "column"].includes(s[f]) ? M.members.push(m(!1)) : M.members.push(b());
    if (p() !== "}") throw Error("Unclosed group " + k);
    if (!M.members.length) throw Error("Empty layout group " + k);
    return k;
  }
  try {
    for (; f < s.length; )
      if (s[f] === "group")
        p(), m(!0);
      else if (["row", "column"].includes(s[f])) m(!1);
      else if (s[f] === "face") {
        p();
        const S = b(), v = p();
        if (!["left", "right"].includes(v)) throw Error("Expected face left or right.");
        if (g.some((V) => V.device.toLowerCase() === S.toLowerCase())) throw Error("Duplicate face device.");
        g.push({ device: S, side: v });
      } else if (s[f] === "pair") {
        p();
        const S = p();
        if (!["mirror", "differential", "vbe", "darlington", "sziklai", "cascode", "current-limit", "push-pull"].includes(S)) throw Error("Unknown pair kind. Expected mirror, differential, vbe, darlington, sziklai, cascode, current-limit or push-pull.");
        if (p() !== "{") throw Error("Expected { after pair kind.");
        const v = [];
        for (; f < s.length && s[f] !== "}"; ) v.push(b());
        if (p() !== "}" || !v.length) throw Error("Empty or unclosed pair.");
        if (d.length >= 256) throw Error("Layout description exceeds 256 pairs.");
        d.push({ kind: S, members: v });
      } else if (s[f] === "priority-cap") {
        if (p(), h = Number(p()), !Number.isInteger(h) || h < 3 || h > 64) throw Error("priority-cap must be an integer from 3 to 64.");
      } else if (p() === "place") {
        const S = b(), v = p(), V = b();
        if (!["left-of", "above"].includes(v)) throw Error("Expected left-of or above.");
        o.push({ a: S, relation: v, b: V });
      } else throw Error("Unknown layout instruction near " + s[f - 1]);
    const y = /* @__PURE__ */ new Set();
    for (const S of l) {
      const v = S.id.toLowerCase();
      if (y.has(v)) throw Error("Duplicate layout group " + S.id);
      y.add(v);
    }
    const k = /* @__PURE__ */ new Set(), N = /* @__PURE__ */ new Set(), M = new Map(l.map((S) => [S.id.toLowerCase(), S])), C = (S) => {
      if (k.has(S)) throw Error("Circular layout group " + S);
      if (!N.has(S)) {
        k.add(S);
        for (const v of M.get(S).members) M.has(v.toLowerCase()) && C(v.toLowerCase());
        k.delete(S), N.add(S);
      }
    };
    for (const S of M.keys()) C(S);
    const A = /* @__PURE__ */ new Map();
    for (const S of o) {
      if (S.a.toLowerCase() === S.b.toLowerCase()) throw Error("Self-relative layout constraint.");
      A.has(S.a.toLowerCase()) || A.set(S.a.toLowerCase(), []), A.get(S.a.toLowerCase()).push(S.b.toLowerCase());
    }
    k.clear(), N.clear();
    const L = (S) => {
      if (k.has(S)) throw Error("Circular place constraints.");
      if (!N.has(S)) {
        k.add(S);
        for (const v of A.get(S) || []) L(v);
        k.delete(S), N.add(S);
      }
    };
    for (const S of A.keys()) L(S);
  } catch (y) {
    e.push({ severity: "error", line: a, message: "Layout description: " + y.message });
  }
  return { layout: { version: 1, priorityCap: h, groups: l, relations: o, pairs: d, faces: g }, diagnostics: e };
}
function uo(t, e) {
  const n = e.focus ? t.ir.scopes[t.contexts[e.focus].scopeId].layoutDescription : null;
  let i = e.focus ? n : t.ir.layoutDescription;
  if (!i) return null;
  if (n) {
    const u = new Set(n.groups.map((p) => p.id.toLowerCase())), h = (p) => u.has(p.toLowerCase()) ? p : e.components.find((m) => m.synthetic && m.value.toLowerCase() === p.toLowerCase())?.name || e.focus + "/" + p;
    i = { ...n, groups: n.groups.map((p) => ({ ...p, members: p.members.map(h) })), relations: n.relations.map((p) => ({ ...p, a: h(p.a), b: h(p.b) })), faces: (n.faces || []).map((p) => ({ ...p, device: h(p.device) })), pairs: (n.pairs || []).map((p) => ({ ...p, members: p.members.map(h) })) };
  }
  const r = new Map(i.groups.map((u) => [u.id.toLowerCase(), u])), a = Object.values(t.contexts).flatMap((u) => u.devices.map((h) => h.name)), c = new Set([...Object.keys(t.contexts), ...a, ...e.components.map((u) => u.name)].map((u) => u.toLowerCase()));
  for (const u of r.values()) if (c.has((n ? e.focus + "/" + u.id : u.id).toLowerCase())) throw Error("Layout group name conflicts with a circuit instance/device: " + u.id);
  for (const u of r.values()) for (const h of u.members) if (!r.has(h.toLowerCase()) && !c.has(h.toLowerCase())) throw Error("Unknown @layout instance/device: " + h);
  for (const u of i.relations) for (const h of [u.a, u.b]) if (!r.has(h.toLowerCase()) && !c.has(h.toLowerCase())) throw Error("Unknown @layout place target: " + h);
  const s = (i.pairs || []).map((u) => ({ ...u, members: u.members.map((h) => {
    const p = e.components.find((b) => b.name.toLowerCase() === h.toLowerCase());
    if (!p || p.synthetic || p.block) throw Error("Unknown or non-visible @layout pair device: " + h);
    return p.name;
  }) })), l = (i.faces || []).map((u) => {
    const h = e.components.find((p) => p.name.toLowerCase() === u.device.toLowerCase());
    if (!h || !["Q", "M", "J", "Z"].includes(h.kind)) throw Error("Unknown or unsupported @layout face device: " + u.device);
    return { ...u, device: h.name };
  }), o = /* @__PURE__ */ new Map(), d = [], g = new Set(Object.keys(t.contexts).map((u) => u.toLowerCase()));
  for (const u of i.groups) {
    const h = [];
    for (const p of u.members) {
      if (r.has(p.toLowerCase())) {
        h.push({ group: p });
        continue;
      }
      for (const b of e.components) if (b.name.toLowerCase() === p.toLowerCase() || b.name.toLowerCase().startsWith(p.toLowerCase() + "/")) {
        if (o.has(b.name)) throw Error("Overlapping @layout membership: " + b.name);
        o.set(b.name, u.id), h.push({ cell: b.name, ...g.has(p.toLowerCase()) ? { instance: p } : {} });
      }
    }
    d.push({ id: u.id, direction: u.direction, members: h });
  }
  const f = /* @__PURE__ */ new Set();
  for (const u of d) for (const h of u.members) if (h.group) {
    const p = h.group.toLowerCase();
    if (f.has(p)) throw Error("Layout group has multiple parents: " + h.group);
    f.add(p);
  }
  return { version: 1, priorityCap: i.priorityCap, groups: d, relations: i.relations, pairs: s, faces: l };
}
const tt = () => /* @__PURE__ */ Object.create(null), Ie = (t) => t.toLowerCase();
function Mn(t) {
  const e = tt();
  for (let n = 0; n < t.length; n++) {
    const i = t[n];
    if (/^params?:$/i.test(i)) continue;
    const r = /^([a-z_][\w.$]*)(?:=([\s\S]*))?$/i.exec(i);
    if (!r) throw Error("Expected named parameter assignment, got: " + i);
    const a = Ie(r[1]);
    let c = r[2];
    if (c === void 0) {
      const s = /^=([\s\S]*)$/.exec(t[++n] || "");
      if (!s) throw Error("Expected = after parameter " + a);
      c = s[1];
    }
    if (c || (c = t[++n]), !c || /^params?:$/i.test(c)) throw Error("Missing value for parameter " + a);
    if (Object.hasOwn(e, a)) throw Error("Duplicate parameter: " + a);
    e[a] = c;
  }
  return e;
}
function nn(t) {
  const e = t.findIndex((n, i) => /^params?:$/i.test(n) || n.includes("=") || t[i + 1] === "=");
  return e < 0 ? [t, tt()] : [t.slice(0, e), Mn(t.slice(e))];
}
function on(t, e = {}) {
  if (typeof t != "string") throw TypeError("Netlist must be a string.");
  if (t.length > 2e6) throw Error("Netlist exceeds the limit of 2 MB.");
  const n = lo(t, e);
  t = n.source;
  const i = co(t), r = [...n.diagnostics, ...i.diagnostics], a = tt(), c = /* @__PURE__ */ new Set(["0"]), s = (y, k, N) => r.push({ severity: y, line: k, message: N }), l = (y, k, N, M = [], C = tt(), A = 0) => {
    const L = { id: y, name: k, parent: N, ports: M, defaults: C, parameters: tt(), definitions: tt(), devices: [], instances: [], directives: [], line: A, statements: [], layoutDescription: i.scopes.get(A) || null };
    return a[y] = L, L;
  }, o = l("root", "Top", null), d = [o], g = [];
  let f = !1, u = !1;
  t.replace(/^\uFEFF/, "").split(/\r?\n/).forEach((y, k) => {
    const N = y.trim();
    !N || N.startsWith("*") || (N.startsWith("+") ? g.length ? g.at(-1).text += " " + N.slice(1).trim() : s("error", k + 1, "Continuation has no preceding statement.") : g.push({ text: N, line: k + 1 }));
  });
  for (const { text: y, line: k } of g)
    try {
      const N = _t(y);
      if (!N.length) continue;
      const M = Ie(N[0]), C = d.at(-1);
      if (u) {
        s("warning", k, "Statement after .end is not rendered: " + y);
        continue;
      }
      if (M === ".control") {
        f = !0, s("warning", k, ".control script retained but not executed or rendered.");
        continue;
      }
      if (M === ".endc") {
        f = !1;
        continue;
      }
      if (f) continue;
      if (M === ".subckt") {
        if (N.length < 2) throw Error(".SUBCKT requires a name.");
        const [A, L] = nn(N.slice(2)), S = Ie(N[1]);
        if (Object.hasOwn(C.definitions, S)) throw Error("Duplicate subcircuit definition: " + N[1]);
        const v = A.map(Ie);
        if (new Set(v).size !== A.length || v.includes("0")) throw Error("Subcircuit formal ports must be unique and cannot be ground 0.");
        if (A.some((K) => /[{}()=]/.test(K))) throw Error("Invalid formal port.");
        if (d.length > 64) throw Error("Definition nesting exceeds 64 levels.");
        const V = C.id + "/" + encodeURIComponent(S);
        C.definitions[S] = V, d.push(l(V, N[1], C.id, A, L, k));
        continue;
      }
      if (M === ".ends") {
        if (d.length === 1) throw Error("Unmatched .ENDS.");
        if (N[1] && Ie(N[1]) !== Ie(C.name)) throw Error(".ENDS name does not match " + C.name);
        d.pop();
        continue;
      }
      if (M === ".end") {
        if (d.length > 1) throw Error(".END inside a subcircuit; expected .ENDS.");
        u = !0;
        continue;
      }
      if (M === ".param") {
        const A = Mn(N.slice(1));
        for (const [L, S] of Object.entries(A)) {
          if (Object.hasOwn(C.parameters, L)) throw Error("Repeated .param assignment requires simulator ordering semantics: " + L);
          C.parameters[L] = S;
        }
      }
      if (M === ".global") {
        if (N.length < 2) throw Error(".GLOBAL requires nodes.");
        for (const A of N.slice(1)) c.add(Ie(A));
      }
      if (M.startsWith(".") && C.directives.push({ line: k, text: y }), M.startsWith("x")) {
        const [A, L] = nn(N.slice(1));
        if (!A.length) throw Error("X instance requires a subcircuit name.");
        const S = /;§pnba\s+(.+)$/i.exec(y)?.[1].split(")");
        C.instances.push({ name: N[0], nodes: A.slice(0, -1).map(Ie), definitionName: A.at(-1), definitionId: null, parameters: L, line: k, raw: y, pinNames: S });
      } else C.statements.push({ line: k, text: y });
    } catch (N) {
      s("error", k, N.message + " Statement: " + y);
    }
  d.length > 1 && s("error", d.at(-1).line, "Unclosed .SUBCKT " + d.at(-1).name), f && s("error", 0, "Unclosed .control block.");
  function h(y, k) {
    for (; y; ) {
      if (Object.hasOwn(y.definitions, Ie(k))) return y.definitions[Ie(k)];
      y = a[y.parent];
    }
    return null;
  }
  for (const y of Object.values(a)) {
    const k = [...y.statements[0]?.line === 1 ? [] : [{ line: 0, text: "* Scope" }], ...y.statements], N = ao(k.map((C) => C.text).join(`
`), { models: a[y.parent]?.models });
    y.devices = N.components.map((C) => ({ ...C, line: k[C.line - 1]?.line || y.line })), y.models = N.models, y === o && (o.title = N.title), r.push(...N.diagnostics.filter((C) => !C.message.includes("No supported components to render.") && !C.message.includes("300 components")).map((C) => ({ ...C, line: k[C.line - 1]?.line || y.line })));
    const M = new Set(y.devices.map((C) => Ie(C.name)));
    for (const C of y.instances)
      if (M.has(Ie(C.name)) && s("error", C.line, "Duplicate instance/device name: " + C.name), M.add(Ie(C.name)), C.definitionId = h(y, C.definitionName), !C.definitionId && !/^\{[\s\S]*\}$/.test(C.definitionName)) s("error", C.line, "Undefined subcircuit: " + C.definitionName + " in " + C.name);
      else if (C.definitionId) {
        const A = a[C.definitionId];
        A.ports.length !== C.nodes.length && s("error", C.line, `${C.name}: ${A.name} expects ${A.ports.length} ports; got ${C.nodes.length}.`);
      }
  }
  for (const y of Object.values(a)) delete y.statements;
  const p = /* @__PURE__ */ new Set(), b = /* @__PURE__ */ new Set();
  function m(y, k = []) {
    if (p.has(y)) {
      s("error", a[y].line, "Circular subcircuit reference: " + [...k, a[y].name].join(" → "));
      return;
    }
    if (!b.has(y)) {
      if (p.add(y), k.length >= 64) {
        s("error", a[y].line, "Subcircuit dependency nesting exceeds 64 levels."), p.delete(y), b.add(y);
        return;
      }
      for (const N of a[y].instances) N.definitionId && m(N.definitionId, [...k, a[y].name]);
      p.delete(y), b.add(y);
    }
  }
  for (const y of Object.keys(a)) m(y);
  !o.devices.length && !o.instances.length && s("error", 0, "No supported components or instances to render.");
  for (const y of r) !y.source && y.line && n.origins[y.line - 1] && (y.source = n.origins[y.line - 1].file, y.line = n.origins[y.line - 1].line);
  return { kind: "HierarchicalCircuit", version: 2, rootId: "root", title: o.title || "", scopes: a, globals: [...c], diagnostics: r, layoutDescription: i.layout };
}
const we = () => /* @__PURE__ */ Object.create(null), Je = (t, e) => [...t, e].map((n) => encodeURIComponent(n)).join("/"), Ct = (t, e) => Je(t.map((n) => n.toLowerCase()), e.toLowerCase());
function fo(t, e = []) {
  const n = we(), i = (r) => n[r] || (n[r] = { name: r, displayName: r.split("/").map((a) => decodeURIComponent(a)).join("/"), bit: Object.keys(n).length + 2, terminals: [] });
  for (const r of t) for (const [a, c] of Object.entries(r.terminals)) i(c).terminals.push({ component: r.name, pin: a });
  for (const r of e) i(r);
  return n;
}
function po(t) {
  if (t.diagnostics.some((e) => e.severity === "error")) {
    const e = Error("Fix the parser errors below before generating.");
    throw e.diagnostics = t.diagnostics, e;
  }
}
const rn = (t) => /^(?:\{[\s\S]*\}|'[\s\S]*')$/.test(t) ? t.slice(1, -1) : t, ho = new RegExp("(?<![\\w.$])[a-z_][\\w.$]*", "gi");
function At(t, e, n = (r) => r, i = (r) => r) {
  const r = [];
  t = t.replace(/"(?:\\.|[^"\\])*"/g, (c) => (r.push(c), "@@" + (r.length - 1) + "@@")), t = t.replace(/\b(V|I[bcedgsx]?)\s*\(([^()]*)\)/gi, (c, s, l) => {
    const o = l.split(",").map((g) => g.trim());
    if (o.some((g) => !g || /[\s{}+*()]/.test(g))) throw Error("Unsupported dynamic voltage/current reference: " + c);
    const d = s.toUpperCase() + "(" + o.map((g) => s.toLowerCase() === "v" ? n(g) : i(g, s)).join(",") + ")";
    return r.push(d), "@@" + (r.length - 1) + "@@";
  });
  let a = t.length;
  return t = t.replace(ho, (c, s, l) => {
    if (l.slice(s + c.length).trimStart().startsWith("(")) return c;
    const o = e(c.toLowerCase());
    if (o === void 0) return c;
    if (a += o.length + 2, a > 1e5) throw Error("Expanded parameter expression exceeds 100000 characters.");
    return "(" + o + ")";
  }), t.replace(/@@(\d+)@@/g, (c, s) => r[Number(s)]);
}
function mo(t, e, n, i) {
  const r = { ...e, ...n }, a = we(), c = /* @__PURE__ */ new Set(), s = we();
  for (const [o, d] of Object.entries(i)) s[o] = At(rn(d), (g) => t[g]);
  function l(o) {
    if (Object.hasOwn(s, o)) return s[o];
    if (Object.hasOwn(a, o)) return a[o];
    if (!Object.hasOwn(r, o)) return t[o];
    if (c.has(o)) {
      if (Object.hasOwn(t, o)) return t[o];
      throw Error("Circular parameter dependency: " + [...c, o].join(" → "));
    }
    return c.add(o), a[o] = At(rn(r[o]), l), c.delete(o), a[o];
  }
  for (const o of Object.keys(r)) l(o);
  return Object.assign(we(), t, a, s);
}
function Qt(t, e, n, i) {
  let r = "";
  for (let l = 0; l < t.length; ) {
    const o = t[l];
    if (o !== "{" && o !== "'") {
      r += o, l++;
      continue;
    }
    const d = l++;
    let g = 1, f = "";
    for (; l < t.length && g; l++) {
      if (o === "'") {
        t[l] === "'" && (g = 0);
        continue;
      }
      if (f) {
        t[l] === f && (f = "");
        continue;
      }
      if (t[l] === '"' || t[l] === "'") {
        f = t[l];
        continue;
      }
      t[l] === "{" && g++, t[l] === "}" && g--;
    }
    if (g) throw Error("Unclosed parameter expression.");
    r += o + At(t.slice(d + 1, l - 1), (u) => e[u], n, i) + (o === "{" ? "}" : "'");
  }
  const a = [];
  let c = 0, s = "";
  for (let l = 0; l < r.length; l++) {
    const o = r[l];
    if (s) {
      o === s && r[l - 1] !== "\\" && (s = "");
      continue;
    }
    if (o === '"' || o === "'") {
      s = o;
      continue;
    }
    if ("({".includes(o) && c++, ")}".includes(o) && c--, !c && (l === 0 || /\s/.test(r[l - 1]))) {
      const d = /^([a-z_][\w.$]*)\s*=(?!=)/i.exec(r.slice(l));
      d && (a.push({ start: l, end: l + d[0].length, key: d[1].toLowerCase() }), l += d[0].length - 1);
    }
  }
  if (a.length) {
    let l = r.slice(0, a[0].start);
    a.forEach((o, d) => {
      const g = a[d + 1]?.start ?? r.length, f = r.slice(o.end, g);
      l += r.slice(o.start, o.end) + (f.includes("{") || ["refnode", "intnode"].includes(o.key) ? f : At(f, (u) => e[u], n, i));
    }), r = l;
  } else Object.hasOwn(e, t.toLowerCase()) && (r = "{" + e[t.toLowerCase()] + "}");
  return r;
}
class go {
  /**
   * @callback HookCallback
   * @this {*|Jsep} this
   * @param {Jsep} env
   * @returns: void
   */
  /**
   * Adds the given callback to the list of callbacks for the given hook.
   *
   * The callback will be invoked when the hook it is registered for is run.
   *
   * One callback function can be registered to multiple hooks and the same hook multiple times.
   *
   * @param {string|object} name The name of the hook, or an object of callbacks keyed by name
   * @param {HookCallback|boolean} callback The callback function which is given environment variables.
   * @param {?boolean} [first=false] Will add the hook to the top of the list (defaults to the bottom)
   * @public
   */
  add(e, n, i) {
    if (typeof arguments[0] != "string")
      for (let r in arguments[0])
        this.add(r, arguments[0][r], arguments[1]);
    else
      (Array.isArray(e) ? e : [e]).forEach(function(r) {
        this[r] = this[r] || [], n && this[r][i ? "unshift" : "push"](n);
      }, this);
  }
  /**
   * Runs a hook invoking all registered callbacks with the given environment variables.
   *
   * Callbacks will be invoked synchronously and in the order in which they were registered.
   *
   * @param {string} name The name of the hook.
   * @param {Object<string, any>} env The environment variables of the hook passed to all callbacks registered.
   * @public
   */
  run(e, n) {
    this[e] = this[e] || [], this[e].forEach(function(i) {
      i.call(n && n.context ? n.context : n, n);
    });
  }
}
class bo {
  constructor(e) {
    this.jsep = e, this.registered = {};
  }
  /**
   * @callback PluginSetup
   * @this {Jsep} jsep
   * @returns: void
   */
  /**
   * Adds the given plugin(s) to the registry
   *
   * @param {object} plugins
   * @param {string} plugins.name The name of the plugin
   * @param {PluginSetup} plugins.init The init function
   * @public
   */
  register(...e) {
    e.forEach((n) => {
      if (typeof n != "object" || !n.name || !n.init)
        throw new Error("Invalid JSEP plugin format");
      this.registered[n.name] || (n.init(this.jsep), this.registered[n.name] = n);
    });
  }
}
class U {
  /**
   * @returns {string}
   */
  static get version() {
    return "1.6.0";
  }
  /**
   * @returns {string}
   */
  static toString() {
    return "JavaScript Expression Parser (JSEP) v" + U.version;
  }
  // ==================== CONFIG ================================
  /**
   * @method addUnaryOp
   * @param {string} op_name The name of the unary op to add
   * @returns {Jsep}
   */
  static addUnaryOp(e) {
    return U.max_unop_len = Math.max(e.length, U.max_unop_len), U.unary_ops[e] = 1, U;
  }
  /**
   * @method jsep.addBinaryOp
   * @param {string} op_name The name of the binary op to add
   * @param {number} precedence The precedence of the binary op (can be a float). Higher number = higher precedence
   * @param {boolean} [isRightAssociative=false] whether operator is right-associative
   * @returns {Jsep}
   */
  static addBinaryOp(e, n, i) {
    return U.max_binop_len = Math.max(e.length, U.max_binop_len), U.binary_ops[e] = n, i ? U.right_associative.add(e) : U.right_associative.delete(e), U;
  }
  /**
   * @method addIdentifierChar
   * @param {string} char The additional character to treat as a valid part of an identifier
   * @returns {Jsep}
   */
  static addIdentifierChar(e) {
    return U.additional_identifier_chars.add(e), U;
  }
  /**
   * @method addLiteral
   * @param {string} literal_name The name of the literal to add
   * @param {*} literal_value The value of the literal
   * @returns {Jsep}
   */
  static addLiteral(e, n) {
    return U.literals[e] = n, U;
  }
  /**
   * @method removeUnaryOp
   * @param {string} op_name The name of the unary op to remove
   * @returns {Jsep}
   */
  static removeUnaryOp(e) {
    return delete U.unary_ops[e], e.length === U.max_unop_len && (U.max_unop_len = U.getMaxKeyLen(U.unary_ops)), U;
  }
  /**
   * @method removeAllUnaryOps
   * @returns {Jsep}
   */
  static removeAllUnaryOps() {
    return U.unary_ops = {}, U.max_unop_len = 0, U;
  }
  /**
   * @method removeIdentifierChar
   * @param {string} char The additional character to stop treating as a valid part of an identifier
   * @returns {Jsep}
   */
  static removeIdentifierChar(e) {
    return U.additional_identifier_chars.delete(e), U;
  }
  /**
   * @method removeBinaryOp
   * @param {string} op_name The name of the binary op to remove
   * @returns {Jsep}
   */
  static removeBinaryOp(e) {
    return delete U.binary_ops[e], e.length === U.max_binop_len && (U.max_binop_len = U.getMaxKeyLen(U.binary_ops)), U.right_associative.delete(e), U;
  }
  /**
   * @method removeAllBinaryOps
   * @returns {Jsep}
   */
  static removeAllBinaryOps() {
    return U.binary_ops = {}, U.max_binop_len = 0, U;
  }
  /**
   * @method removeLiteral
   * @param {string} literal_name The name of the literal to remove
   * @returns {Jsep}
   */
  static removeLiteral(e) {
    return delete U.literals[e], U;
  }
  /**
   * @method removeAllLiterals
   * @returns {Jsep}
   */
  static removeAllLiterals() {
    return U.literals = {}, U;
  }
  // ==================== END CONFIG ============================
  /**
   * @returns {string}
   */
  get char() {
    return this.expr.charAt(this.index);
  }
  /**
   * @returns {number}
   */
  get code() {
    return this.expr.charCodeAt(this.index);
  }
  /**
   * @param {string} expr a string with the passed in express
   * @returns Jsep
   */
  constructor(e) {
    this.expr = e, this.index = 0;
  }
  /**
   * static top-level parser
   * @returns {jsep.Expression}
   */
  static parse(e) {
    return new U(e).parse();
  }
  /**
   * Get the longest key length of any object
   * @param {object} obj
   * @returns {number}
   */
  static getMaxKeyLen(e) {
    return Math.max(0, ...Object.keys(e).map((n) => n.length));
  }
  /**
   * `ch` is a character code in the next three functions
   * @param {number} ch
   * @returns {boolean}
   */
  static isDecimalDigit(e) {
    return e >= 48 && e <= 57;
  }
  /**
   * Returns the precedence of a binary operator or `0` if it isn't a binary operator. Can be float.
   * @param {string} op_val
   * @returns {number}
   */
  static binaryPrecedence(e) {
    return U.binary_ops[e] || 0;
  }
  /**
   * Looks for start of identifier
   * @param {number} ch
   * @returns {boolean}
   */
  static isIdentifierStart(e) {
    return e >= 65 && e <= 90 || // A...Z
    e >= 97 && e <= 122 || // a...z
    e >= 128 && !U.binary_ops[String.fromCharCode(e)] || // any non-ASCII that is not an operator
    U.additional_identifier_chars.has(String.fromCharCode(e));
  }
  /**
   * @param {number} ch
   * @returns {boolean}
   */
  static isIdentifierPart(e) {
    return U.isIdentifierStart(e) || U.isDecimalDigit(e);
  }
  /**
   * throw error at index of the expression
   * @param {string} message
   * @throws
   */
  throwError(e) {
    const n = new Error(e + " at character " + this.index);
    throw n.index = this.index, n.description = e, n;
  }
  /**
   * Run a given hook
   * @param {string} name
   * @param {jsep.Expression|false} [node]
   * @returns {?jsep.Expression}
   */
  runHook(e, n) {
    if (U.hooks[e]) {
      const i = { context: this, node: n };
      return U.hooks.run(e, i), i.node;
    }
    return n;
  }
  /**
   * Runs a given hook until one returns a node
   * @param {string} name
   * @returns {?jsep.Expression}
   */
  searchHook(e) {
    if (U.hooks[e]) {
      const n = { context: this };
      return U.hooks[e].find(function(i) {
        return i.call(n.context, n), n.node;
      }), n.node;
    }
  }
  /**
   * Push `index` up to the next non-space character
   */
  gobbleSpaces() {
    let e = this.code;
    for (; e === U.SPACE_CODE || e === U.TAB_CODE || e === U.LF_CODE || e === U.CR_CODE; )
      e = this.expr.charCodeAt(++this.index);
    this.runHook("gobble-spaces");
  }
  /**
   * Top-level method to parse all expressions and returns compound or single node
   * @returns {jsep.Expression}
   */
  parse() {
    this.runHook("before-all");
    const e = this.gobbleExpressions(), n = e.length === 1 ? e[0] : {
      type: U.COMPOUND,
      body: e
    };
    return this.runHook("after-all", n);
  }
  /**
   * top-level parser (but can be reused within as well)
   * @param {number} [untilICode]
   * @returns {jsep.Expression[]}
   */
  gobbleExpressions(e) {
    let n = [], i, r;
    for (; this.index < this.expr.length; )
      if (i = this.code, i === U.SEMCOL_CODE || i === U.COMMA_CODE)
        this.index++;
      else if (r = this.gobbleExpression())
        n.push(r);
      else if (this.index < this.expr.length) {
        if (i === e)
          break;
        this.throwError('Unexpected "' + this.char + '"');
      }
    return n;
  }
  /**
   * The main parsing function.
   * @returns {?jsep.Expression}
   */
  gobbleExpression() {
    const e = this.searchHook("gobble-expression") || this.gobbleBinaryExpression();
    return this.gobbleSpaces(), this.runHook("after-expression", e);
  }
  /**
   * Search for the operation portion of the string (e.g. `+`, `===`)
   * Start by taking the longest possible binary operations (3 characters: `===`, `!==`, `>>>`)
   * and move down from 3 to 2 to 1 character until a matching binary operation is found
   * then, return that binary operation
   * @returns {string|boolean}
   */
  gobbleBinaryOp() {
    this.gobbleSpaces();
    let e = this.expr.substr(this.index, U.max_binop_len), n = e.length;
    for (; n > 0; ) {
      if (U.binary_ops.hasOwnProperty(e) && (!U.isIdentifierStart(this.code) || this.index + e.length < this.expr.length && !U.isIdentifierPart(this.expr.charCodeAt(this.index + e.length))))
        return this.index += n, e;
      e = e.substr(0, --n);
    }
    return !1;
  }
  /**
   * This function is responsible for gobbling an individual expression,
   * e.g. `1`, `1+2`, `a+(b*2)-Math.sqrt(2)`
   * @returns {?jsep.BinaryExpression}
   */
  gobbleBinaryExpression() {
    let e, n, i, r, a, c, s, l, o;
    if (c = this.gobbleToken(), !c || (n = this.gobbleBinaryOp(), !n))
      return c;
    for (a = { value: n, prec: U.binaryPrecedence(n), right_a: U.right_associative.has(n) }, s = this.gobbleToken(), s || this.throwError("Expected expression after " + n), r = [c, a, s]; n = this.gobbleBinaryOp(); ) {
      if (i = U.binaryPrecedence(n), i === 0) {
        this.index -= n.length;
        break;
      }
      a = { value: n, prec: i, right_a: U.right_associative.has(n) }, o = n;
      const d = (g) => a.right_a && g.right_a ? i > g.prec : i <= g.prec;
      for (; r.length > 2 && d(r[r.length - 2]); )
        s = r.pop(), n = r.pop().value, c = r.pop(), e = {
          type: U.BINARY_EXP,
          operator: n,
          left: c,
          right: s
        }, r.push(e);
      e = this.gobbleToken(), e || this.throwError("Expected expression after " + o), r.push(a, e);
    }
    for (l = r.length - 1, e = r[l]; l > 1; )
      e = {
        type: U.BINARY_EXP,
        operator: r[l - 1].value,
        left: r[l - 2],
        right: e
      }, l -= 2;
    return e;
  }
  /**
   * An individual part of a binary expression:
   * e.g. `foo.bar(baz)`, `1`, `"abc"`, `(a % 2)` (because it's in parenthesis)
   * @returns {boolean|jsep.Expression}
   */
  gobbleToken() {
    let e, n, i, r;
    if (this.gobbleSpaces(), r = this.searchHook("gobble-token"), r)
      return this.runHook("after-token", r);
    if (e = this.code, U.isDecimalDigit(e) || e === U.PERIOD_CODE)
      return this.gobbleNumericLiteral();
    if (e === U.SQUOTE_CODE || e === U.DQUOTE_CODE)
      r = this.gobbleStringLiteral();
    else if (e === U.OBRACK_CODE)
      r = this.gobbleArray();
    else {
      for (n = this.expr.substr(this.index, U.max_unop_len), i = n.length; i > 0; ) {
        if (U.unary_ops.hasOwnProperty(n) && (!U.isIdentifierStart(this.code) || this.index + n.length < this.expr.length && !U.isIdentifierPart(this.expr.charCodeAt(this.index + n.length)))) {
          this.index += i;
          const a = this.gobbleToken();
          return a || this.throwError("missing unaryOp argument"), this.runHook("after-token", {
            type: U.UNARY_EXP,
            operator: n,
            argument: a,
            prefix: !0
          });
        }
        n = n.substr(0, --i);
      }
      U.isIdentifierStart(e) ? (r = this.gobbleIdentifier(), U.literals.hasOwnProperty(r.name) ? r = {
        type: U.LITERAL,
        value: U.literals[r.name],
        raw: r.name
      } : r.name === U.this_str && (r = { type: U.THIS_EXP })) : e === U.OPAREN_CODE && (r = this.gobbleGroup());
    }
    return r ? (r = this.gobbleTokenProperty(r), this.runHook("after-token", r)) : this.runHook("after-token", !1);
  }
  /**
   * Gobble properties of of identifiers/strings/arrays/groups.
   * e.g. `foo`, `bar.baz`, `foo['bar'].baz`
   * It also gobbles function calls:
   * e.g. `Math.acos(obj.angle)`
   * @param {jsep.Expression} node
   * @returns {jsep.Expression}
   */
  gobbleTokenProperty(e) {
    this.gobbleSpaces();
    let n = this.code;
    for (; n === U.PERIOD_CODE || n === U.OBRACK_CODE || n === U.OPAREN_CODE || n === U.QUMARK_CODE; ) {
      let i;
      if (n === U.QUMARK_CODE) {
        if (this.expr.charCodeAt(this.index + 1) !== U.PERIOD_CODE)
          break;
        i = !0, this.index += 2, this.gobbleSpaces(), n = this.code;
      }
      this.index++, n === U.OBRACK_CODE ? (e = {
        type: U.MEMBER_EXP,
        computed: !0,
        object: e,
        property: this.gobbleExpression()
      }, e.property || this.throwError('Unexpected "' + this.char + '"'), this.gobbleSpaces(), n = this.code, n !== U.CBRACK_CODE && this.throwError("Unclosed ["), this.index++) : n === U.OPAREN_CODE ? e = {
        type: U.CALL_EXP,
        arguments: this.gobbleArguments(U.CPAREN_CODE),
        callee: e
      } : (n === U.PERIOD_CODE || i) && (i && this.index--, this.gobbleSpaces(), e = {
        type: U.MEMBER_EXP,
        computed: !1,
        object: e,
        property: this.gobbleIdentifier()
      }), i && (e.optional = !0), this.gobbleSpaces(), n = this.code;
    }
    return e;
  }
  /**
   * Parse simple numeric literals: `12`, `3.4`, `.5`. Do this by using a string to
   * keep track of everything in the numeric literal and then calling `parseFloat` on that string
   * @returns {jsep.Literal}
   */
  gobbleNumericLiteral() {
    let e = "", n, i;
    for (; U.isDecimalDigit(this.code); )
      e += this.expr.charAt(this.index++);
    if (this.code === U.PERIOD_CODE)
      for (e += this.expr.charAt(this.index++); U.isDecimalDigit(this.code); )
        e += this.expr.charAt(this.index++);
    if (n = this.char, n === "e" || n === "E") {
      for (e += this.expr.charAt(this.index++), n = this.char, (n === "+" || n === "-") && (e += this.expr.charAt(this.index++)); U.isDecimalDigit(this.code); )
        e += this.expr.charAt(this.index++);
      U.isDecimalDigit(this.expr.charCodeAt(this.index - 1)) || this.throwError("Expected exponent (" + e + this.char + ")");
    }
    return i = this.code, U.isIdentifierStart(i) ? this.throwError("Variable names cannot start with a number (" + e + this.char + ")") : (i === U.PERIOD_CODE || e.length === 1 && e.charCodeAt(0) === U.PERIOD_CODE) && this.throwError("Unexpected period"), {
      type: U.LITERAL,
      value: parseFloat(e),
      raw: e
    };
  }
  /**
   * Parses a string literal, staring with single or double quotes with basic support for escape codes
   * e.g. `"hello world"`, `'this is\nJSEP'`
   * @returns {jsep.Literal}
   */
  gobbleStringLiteral() {
    let e = "";
    const n = this.index, i = this.expr.charAt(this.index++);
    let r = !1;
    for (; this.index < this.expr.length; ) {
      let a = this.expr.charAt(this.index++);
      if (a === i) {
        r = !0;
        break;
      } else if (a === "\\")
        switch (a = this.expr.charAt(this.index++), a) {
          case "n":
            e += `
`;
            break;
          case "r":
            e += "\r";
            break;
          case "t":
            e += "	";
            break;
          case "b":
            e += "\b";
            break;
          case "f":
            e += "\f";
            break;
          case "v":
            e += "\v";
            break;
          default:
            e += a;
        }
      else
        e += a;
    }
    return r || this.throwError('Unclosed quote after "' + e + '"'), {
      type: U.LITERAL,
      value: e,
      raw: this.expr.substring(n, this.index)
    };
  }
  /**
   * Gobbles only identifiers
   * e.g.: `foo`, `_value`, `$x1`
   * Also, this function checks if that identifier is a literal:
   * (e.g. `true`, `false`, `null`) or `this`
   * @returns {jsep.Identifier}
   */
  gobbleIdentifier() {
    let e = this.code, n = this.index;
    for (U.isIdentifierStart(e) ? this.index++ : this.throwError("Unexpected " + this.char); this.index < this.expr.length && (e = this.code, U.isIdentifierPart(e)); )
      this.index++;
    return {
      type: U.IDENTIFIER,
      name: this.expr.slice(n, this.index)
    };
  }
  /**
   * Gobbles a list of arguments within the context of a function call
   * or array literal. This function also assumes that the opening character
   * `(` or `[` has already been gobbled, and gobbles expressions and commas
   * until the terminator character `)` or `]` is encountered.
   * e.g. `foo(bar, baz)`, `my_func()`, or `[bar, baz]`
   * @param {number} termination
   * @returns {jsep.Expression[]}
   */
  gobbleArguments(e) {
    const n = [];
    let i = !1, r = 0;
    for (; this.index < this.expr.length; ) {
      this.gobbleSpaces();
      let a = this.code;
      if (a === e) {
        i = !0, this.index++, e === U.CPAREN_CODE && r && r >= n.length && this.throwError("Unexpected token " + String.fromCharCode(e));
        break;
      } else if (a === U.COMMA_CODE) {
        if (this.index++, r++, r !== n.length) {
          if (e === U.CPAREN_CODE)
            this.throwError("Unexpected token ,");
          else if (e === U.CBRACK_CODE)
            for (let c = n.length; c < r; c++)
              n.push(null);
        }
      } else if (n.length !== r && r !== 0)
        this.throwError("Expected comma");
      else {
        const c = this.gobbleExpression();
        (!c || c.type === U.COMPOUND) && this.throwError("Expected comma"), n.push(c);
      }
    }
    return i || this.throwError("Expected " + String.fromCharCode(e)), n;
  }
  /**
   * Responsible for parsing a group of things within parentheses `()`
   * that have no identifier in front (so not a function call)
   * This function assumes that it needs to gobble the opening parenthesis
   * and then tries to gobble everything within that parenthesis, assuming
   * that the next thing it should see is the close parenthesis. If not,
   * then the expression probably doesn't have a `)`
   * @returns {boolean|jsep.Expression}
   */
  gobbleGroup() {
    this.index++;
    let e = this.gobbleExpressions(U.CPAREN_CODE);
    if (this.code === U.CPAREN_CODE)
      return this.index++, e.length === 1 ? e[0] : e.length ? {
        type: U.SEQUENCE_EXP,
        expressions: e
      } : !1;
    this.throwError("Unclosed (");
  }
  /**
   * Responsible for parsing Array literals `[1, 2, 3]`
   * This function assumes that it needs to gobble the opening bracket
   * and then tries to gobble the expressions as arguments.
   * @returns {jsep.ArrayExpression}
   */
  gobbleArray() {
    return this.index++, {
      type: U.ARRAY_EXP,
      elements: this.gobbleArguments(U.CBRACK_CODE)
    };
  }
}
const yo = new go();
Object.assign(U, {
  hooks: yo,
  plugins: new bo(U),
  // Node Types
  // ----------
  // This is the full set of types that any JSEP node can be.
  // Store them here to save space when minified
  COMPOUND: "Compound",
  SEQUENCE_EXP: "SequenceExpression",
  IDENTIFIER: "Identifier",
  MEMBER_EXP: "MemberExpression",
  LITERAL: "Literal",
  THIS_EXP: "ThisExpression",
  CALL_EXP: "CallExpression",
  UNARY_EXP: "UnaryExpression",
  BINARY_EXP: "BinaryExpression",
  ARRAY_EXP: "ArrayExpression",
  TAB_CODE: 9,
  LF_CODE: 10,
  CR_CODE: 13,
  SPACE_CODE: 32,
  PERIOD_CODE: 46,
  // '.'
  COMMA_CODE: 44,
  // ','
  SQUOTE_CODE: 39,
  // single quote
  DQUOTE_CODE: 34,
  // double quotes
  OPAREN_CODE: 40,
  // (
  CPAREN_CODE: 41,
  // )
  OBRACK_CODE: 91,
  // [
  CBRACK_CODE: 93,
  // ]
  QUMARK_CODE: 63,
  // ?
  SEMCOL_CODE: 59,
  // ;
  COLON_CODE: 58,
  // :
  // Operations
  // ----------
  // Use a quickly-accessible map to store all of the unary operators
  // Values are set to `1` (it really doesn't matter)
  unary_ops: {
    "-": 1,
    "!": 1,
    "~": 1,
    "+": 1
  },
  // Also use a map for the binary operations but set their values to their
  // binary precedence for quick reference (higher number = higher precedence)
  // see [Order of operations](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Operator_Precedence)
  binary_ops: {
    "||": 1,
    "??": 1,
    "&&": 2,
    "|": 3,
    "^": 4,
    "&": 5,
    "==": 6,
    "!=": 6,
    "===": 6,
    "!==": 6,
    "<": 7,
    ">": 7,
    "<=": 7,
    ">=": 7,
    "<<": 8,
    ">>": 8,
    ">>>": 8,
    "+": 9,
    "-": 9,
    "*": 10,
    "/": 10,
    "%": 10,
    "**": 11
  },
  // sets specific binary_ops as right-associative
  right_associative: /* @__PURE__ */ new Set(["**"]),
  // Additional valid identifier chars, apart from a-z, A-Z and 0-9 (except on the starting char)
  additional_identifier_chars: /* @__PURE__ */ new Set(["$", "_"]),
  // Literals
  // ----------
  // Store the values to return for the various literals we may encounter
  literals: {
    true: !0,
    false: !1,
    null: null
  },
  // Except for `this`, which is special. This could be changed to something like `'self'` as well
  this_str: "this"
});
U.max_unop_len = U.getMaxKeyLen(U.unary_ops);
U.max_binop_len = U.getMaxKeyLen(U.binary_ops);
const it = (t) => new U(t).parse(), wo = Object.getOwnPropertyNames(class {
});
Object.getOwnPropertyNames(U).filter((t) => !wo.includes(t) && it[t] === void 0).forEach((t) => {
  it[t] = U[t];
});
it.Jsep = U;
const xo = "ConditionalExpression";
var vo = {
  name: "ternary",
  init(t) {
    t.hooks.add("after-expression", function(n) {
      if (n.node && this.code === t.QUMARK_CODE) {
        this.index++;
        const i = n.node, r = this.gobbleExpression();
        if (r || this.throwError("Expected expression"), this.gobbleSpaces(), this.code === t.COLON_CODE) {
          this.index++;
          const a = this.gobbleExpression();
          if (a || this.throwError("Expected expression"), n.node = {
            type: xo,
            test: i,
            consequent: r,
            alternate: a
          }, i.operator && t.binary_ops[i.operator] <= 0.9) {
            let c = i;
            for (; c.right.operator && t.binary_ops[c.right.operator] <= 0.9; )
              c = c.right;
            n.node.test = c.right, c.right = n.node, n.node = i;
          }
        } else
          this.throwError("Expected :");
      }
    });
  }
};
it.plugins.register(vo);
const Eo = "ConditionalExpression";
var So = {
  name: "ternary",
  init(t) {
    t.hooks.add("after-expression", function(n) {
      if (n.node && this.code === t.QUMARK_CODE) {
        this.index++;
        const i = n.node, r = this.gobbleExpression();
        if (r || this.throwError("Expected expression"), this.gobbleSpaces(), this.code === t.COLON_CODE) {
          this.index++;
          const a = this.gobbleExpression();
          if (a || this.throwError("Expected expression"), n.node = {
            type: Eo,
            test: i,
            consequent: r,
            alternate: a
          }, i.operator && t.binary_ops[i.operator] <= 0.9) {
            let c = i;
            for (; c.right.operator && t.binary_ops[c.right.operator] <= 0.9; )
              c = c.right;
            n.node.test = c.right, c.right = n.node, n.node = i;
          }
        } else
          this.throwError("Expected :");
      }
    });
  }
};
it.plugins.register(So);
const No = { t: 1e12, g: 1e9, k: 1e3, m: 1e-3, u: 1e-6, µ: 1e-6, μ: 1e-6, n: 1e-9, p: 1e-12, f: 1e-15 }, sn = { abs: Math.abs, sqrt: Math.sqrt, exp: Math.exp, ln: Math.log, log: Math.log, log10: Math.log10, sin: Math.sin, cos: Math.cos, tan: Math.tan, asin: Math.asin, acos: Math.acos, atan: Math.atan, atan2: Math.atan2, sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh, min: Math.min, max: Math.max, ceil: Math.ceil, floor: Math.floor, round: Math.round, int: Math.trunc, sgn: Math.sign, pow: Math.pow, pwr: (t, e) => Math.abs(t) ** e, mod: (t, e) => t % e, limit: (t, e, n) => Math.min(Math.max(t, e), n) }, Oe = (t) => Number(t) > 0.5;
function gt(t, e = {}) {
  const n = /* @__PURE__ */ new Set();
  let i = 0;
  function r(s) {
    return s = String(s).trim(), /^\{[\s\S]*\}$/.test(s) && (s = s.slice(1, -1)), s = s.replace(new RegExp(`"(?:\\\\.|[^"\\\\])*"|'(?:\\\\.|[^'\\\\])*'|(?<![\\w.])(?:\\d+(?:\\.\\d*)?|\\.\\d+)(?:e[+-]?\\d+)?[a-zµμΩ]*\\d*[a-zµμΩ]*(?![\\w.])`, "gi"), (l) => {
      if (l[0] === '"' || l[0] === "'") return l;
      const [, o, d, g] = /^((?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?)([a-zµμΩ]*)(\d*)[a-zµμΩ]*$/i.exec(l), f = d.toLowerCase(), u = f.startsWith("meg") ? 1e6 : f.startsWith("mil") ? 254e-7 : No[f[0]] || 1;
      return "(" + (g ? +(o + (o.includes(".") ? "" : ".") + g) : Number(o)) * u + ")";
    }), a(it(s));
  }
  function a(s) {
    if (++i > 1e4) throw Error("Structural expression is too complex.");
    if (s.type === "Literal") return s.value;
    if (s.type === "Identifier") {
      const l = s.name.toLowerCase();
      if (l === "pi") return Math.PI;
      if (l === "e") return Math.E;
      if (!Object.hasOwn(e, l)) throw Error("Undefined structural parameter: " + s.name);
      if (n.has(l)) throw Error("Circular structural parameter: " + l);
      n.add(l);
      const o = r(e[l]);
      return n.delete(l), o;
    }
    if (s.type === "ConditionalExpression") return Oe(a(s.test)) ? a(s.consequent) : a(s.alternate);
    if (s.type === "UnaryExpression") {
      const l = a(s.argument);
      if (s.operator === "-") return -l;
      if (s.operator === "+") return +l;
      if (s.operator === "!" || s.operator === "~") return !Oe(l);
    }
    if (s.type === "BinaryExpression") {
      const l = a(s.left);
      if (s.operator === "&&") return Oe(l) && Oe(a(s.right));
      if (s.operator === "||") return Oe(l) || Oe(a(s.right));
      const o = a(s.right);
      switch (s.operator) {
        case "+":
          return l + o;
        case "-":
          return l - o;
        case "*":
          return l * o;
        case "/":
          return l / o;
        case "**":
          return l ** o;
        case "%":
          return l % o;
        case "^":
          return Oe(l) !== Oe(o);
        case "&":
          return Oe(l) && Oe(o);
        case "|":
          return Oe(l) || Oe(o);
        case ">":
          return l > o;
        case "<":
          return l < o;
        case ">=":
          return l >= o;
        case "<=":
          return l <= o;
        case "==":
        case "===":
          return l === o;
        case "!=":
        case "!==":
          return l !== o;
      }
    }
    if (s.type === "CallExpression" && s.callee.type === "Identifier") {
      const l = s.callee.name.toLowerCase();
      if (l === "if") {
        if (s.arguments.length !== 3) throw Error("if() needs three arguments.");
        return Oe(a(s.arguments[0])) ? a(s.arguments[1]) : a(s.arguments[2]);
      }
      if (Object.hasOwn(sn, l)) return sn[l](...s.arguments.map(a));
    }
    throw Error("Unsupported structural expression. No JavaScript execution is allowed.");
  }
  const c = r(t);
  if (typeof c == "number" && !Number.isFinite(c)) throw Error("Structural expression is not finite.");
  return c;
}
function Mt(t, { isolate: e = "" } = {}) {
  po(t);
  const n = we(), i = /* @__PURE__ */ new Map();
  let r = 0, a = 0;
  function c(s, l, o, d, g, f, u) {
    if (l.length > 64) throw Error("Instance nesting exceeds 64 levels.");
    if (++r > 2e3) throw Error("Elaboration exceeds 2000 instances.");
    const h = t.scopes[s], p = l.length ? Je(l.slice(0, -1), l.at(-1)) : "", b = we();
    if (e && p === e && (o = we()), u.some((C) => C.scopeId === s)) throw Error("Circular subcircuit reference at " + p);
    const m = mo(d, h.defaults, h.parameters, g);
    function y(C) {
      if (/^\{[\s\S]*\}$/.test(C)) {
        const L = gt(C, m);
        C = String(typeof L == "boolean" ? Number(L) : L);
      }
      /^"[\s\S]*"$/.test(C) && (C = C.slice(1, -1));
      const A = C.toLowerCase();
      return Object.hasOwn(o, A) ? o[A] : t.globals.includes(A) ? Ct([], A) : b[A] || (b[A] = Ct(l, A));
    }
    const k = { id: p, path: l, scopeId: s, name: f?.name || "Top", definition: h.name, ports: h.ports.map((C) => ({ name: C, node: y(C) })), params: m, nodes: b, models: we(), devices: [], children: [], raw: f?.raw || "", line: f?.line || 0 };
    n[p] = k, i.set(p, y);
    const N = [...u, k];
    function M(C) {
      if (!C) return "";
      let A = h;
      for (; A; ) {
        if (A.directives.some((L) => new RegExp("^\\.model\\s+" + C.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?:\\.\\d+)?(?:\\s|$)", "i").test(L.text))) {
          const L = [...N].reverse().find((S) => S.scopeId === A.id);
          return Je(L?.path || [], C.toLowerCase());
        }
        A = t.scopes[A.parent];
      }
      return C;
    }
    for (const C of h.directives.filter((A) => /^\.model\b/i.test(A.text))) {
      const A = /^\.model\s+(\S+)/i.exec(C.text)?.[1];
      if (!A) continue;
      const L = M(A), S = h.models[A.toLowerCase()], v = Qt(C.text, m, y, (V) => Je(l, V));
      k.models[L] = { ...S, name: L, raw: v.replace(/^(\.model\s+)\S+/i, (V, K) => K + L), instanceId: p, parameters: m };
    }
    for (const C of h.devices) {
      if (++a > 3e3) throw Error("Elaboration exceeds 3000 primitive devices.");
      const A = we();
      for (const [S, v] of Object.entries(C.terminals)) A[S] = y(v);
      const L = M(C.model);
      k.devices.push({ ...C, name: Je(l, C.name), localName: C.name, instanceId: p, terminals: A, model: L, parameters: m });
    }
    for (const C of h.instances) {
      let A = C.definitionId;
      if (!A) {
        const V = String(gt(C.definitionName, m)).toLowerCase();
        let K = h;
        for (; K && !A; )
          A = K.definitions[V], K = t.scopes[K.parent];
        if (!A) throw Error("Undefined selected subcircuit: " + V);
      }
      const L = t.scopes[A], S = we();
      if (L.ports.length !== C.nodes.length) throw Error(C.name + ": expected " + L.ports.length + " ports; got " + C.nodes.length);
      L.ports.forEach((V, K) => {
        S[V.toLowerCase()] = y(C.nodes[K]);
      });
      const v = c(A, [...l, C.name], S, m, C.parameters, C, N);
      C.pinNames?.length === v.ports.length && v.ports.forEach((V, K) => {
        V.label = C.pinNames[K];
      }), k.children.push(v);
    }
    return k;
  }
  try {
    let g = function(f, u) {
      const h = u.split(":");
      if (h.length === 1) return { owner: f, name: u };
      const p = h.pop();
      for (const b of [[...f.path, ...h], h]) {
        const m = l.get(b.map(encodeURIComponent).join("/").toLowerCase());
        if (m) return { owner: m, name: p };
      }
      throw Error("Unknown hierarchical reference: " + u);
    };
    const s = c(t.rootId, [], we(), we(), we(), null, []), l = new Map(Object.values(n).map((f) => [f.id.toLowerCase(), f])), o = Object.assign(we(), ...Object.values(n).map((f) => f.models)), d = (f) => o[f] || Object.entries(o).find(([u]) => u.startsWith(f + "."))?.[1];
    for (const f of Object.values(n)) for (const u of f.devices) {
      const h = t.scopes[f.scopeId].devices.find((m) => m.name === u.localName), p = (m) => {
        const y = g(f, m);
        return i.get(y.owner.id)(y.name);
      }, b = (m, y = "", k = "") => {
        const N = g(f, m), M = N.owner.devices.find((C) => C.localName.toLowerCase() === N.name.toLowerCase());
        if (y.toLowerCase() === "ix") {
          const C = N.owner.ports.find((A, L) => A.name.toLowerCase() === N.name.toLowerCase() || String(L + 1) === N.name);
          if (C) return N.owner.id + ":" + C.name;
        }
        if (!M) {
          if (k) throw Error(u.name + ": referenced " + k + " device " + m + " was not found.");
          return Je(N.owner.path, N.name);
        }
        if (k && M.kind !== k) throw Error(u.name + ": " + m + " must be a " + k + " device.");
        return M.name;
      };
      if (u.value = Qt(h.value, f.params, p, b), h.model && (u.value = u.value.replace(h.model, u.model)), u.kind === "M" && Object.keys(u.terminals).length === 3) {
        let m = d(u.model), y = !1;
        const k = /* @__PURE__ */ new Set();
        for (; m?.type === "VDMOS" && !k.has(m.name); ) {
          k.add(m.name);
          const N = /\bpchan(?:\s*=\s*(\{[^}]*\}|[^\s)]+))?/i.exec(m.raw);
          if (N) {
            y = N[1] === void 0 || Number(gt(N[1], m.parameters)) >= 0.5;
            break;
          }
          const M = m.name.includes("/") ? m.name.slice(0, m.name.lastIndexOf("/") + 1) : "";
          m = d(M + (m.baseModel || "").toLowerCase()) || d((m.baseModel || "").toLowerCase());
        }
        k.size && (u.type = "spice_" + (y ? "pmos3" : "nmos3"));
      }
      u.controlSources = (h.controlSources || []).map((m) => b(m, "", "V")), u.controlSource = u.controlSources[0] || "", u.coupledInductors = (h.coupledInductors || []).map((m) => b(m, "", "L"));
      for (const m of /* @__PURE__ */ new Set([...h.controlSources || [], ...h.coupledInductors || []])) {
        const y = m.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        u.value = u.value.replace(new RegExp("(?<![\\w./%])" + y + "(?![\\w.$])", "g"), () => b(m));
      }
    }
    return { kind: "ElaboratedHierarchy", ir: t, root: s, contexts: n };
  } catch (s) {
    throw s.diagnostics = [...t.diagnostics, { severity: "error", line: 0, message: s.message }], s;
  }
}
function ot(t) {
  return [...t.devices, ...t.children.flatMap(ot)];
}
function ut(t) {
  return JSON.stringify(t.map((e) => [e.name, e.kind, Object.entries(e.terminals).sort(), e.value, e.model, e.controlSource, e.controlSources || [], e.coupledInductors || []]).sort((e, n) => e[0].localeCompare(n[0])));
}
function Xt(t, e = {}) {
  const n = new Map(t.components.map((S) => [S.name, S])), i = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map(), a = [], c = (S, v) => JSON.stringify([S, v].sort()), s = (S) => e[S]?.potential !== null && e[S]?.potential !== void 0;
  for (const S of t.components) {
    for (const [P, F] of Object.entries(S.terminals))
      i.has(F) || i.set(F, []), i.get(F).push({ device: S.name, pin: P });
    if (S.kind === "R") {
      const P = Object.values(S.terminals);
      if (P.length === 2 && P[0] !== P[1]) {
        const F = c(...P);
        r.has(F) || r.set(F, []), r.get(F).push(S);
      }
    }
    const v = S.kind === "Q" ? "bjt" : ["M", "J", "Z"].includes(S.kind) ? "fet" : null, V = v === "bjt" ? /_(npn|pnp)$/.exec(S.type)?.[1] : /_(nmos|pmos|jfet_n|jfet_p|mesfet_n|mesfet_p)$/.exec(S.type)?.[1];
    if (!v || !V) continue;
    const K = S.terminals, $ = K[v === "bjt" ? "B" : "G"], Y = K[v === "bjt" ? "C" : "D"], te = K[v === "bjt" ? "E" : "S"];
    [$, Y, te].some((P) => P === void 0) || $ === te || Y === te || a.push({ id: S.name, family: v, polarity: V, control: $, drain: Y, source: te, body: S.kind === "M" ? K.B : void 0 });
  }
  const l = [], o = /* @__PURE__ */ new Set(), d = (S, v, V, K, $, Y = "basic", te = [], P = "high") => {
    const F = [.../* @__PURE__ */ new Set([...v, ...te])], J = JSON.stringify([S, Y, [...F].sort()]);
    o.has(J) || (o.add(J), l.push({ id: "motif" + l.length, kind: S, variant: Y, transistors: v, members: F, roles: V, nets: K, evidence: $, confidence: P }));
  }, g = (S, v) => S.family === v.family && S.polarity === v.polarity, f = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Map(), h = /* @__PURE__ */ new Map(), p = new Map(a.map((S) => [S.id, S])), b = (S, v, V) => {
    S.has(v) || S.set(v, []), S.get(v).push(V);
  }, m = (S, v) => JSON.stringify([S.family, S.polarity, v]);
  for (const S of a)
    b(f, m(S, S.control), S), b(u, m(S, S.source), S), S.family === "bjt" && (i.get(S.source) || []).some((v) => {
      const V = p.get(v.device);
      return V && V.family === "bjt" && !g(S, V) && V.source === S.source;
    }) && b(h, m(S, S.drain), S);
  const y = (S) => [{ node: S.source, resistor: null }, ...(i.get(S.source) || []).flatMap((v) => {
    const V = n.get(v.device);
    if (V.kind !== "R") return [];
    const K = Object.values(V.terminals).find(($) => $ !== S.source);
    return K !== void 0 && K !== S.control && K !== S.drain ? [{ node: K, resistor: V.name }] : [];
  })];
  for (const S of a) S.control === S.drain && d("diode-connected", [S.id], { reference: S.id }, { control: S.control, return: S.source }, ["control-drain-short", S.family]);
  for (const S of a) {
    const v = f.get(m(S, S.control));
    if (v.filter((P) => P.control === P.drain).length > 1) continue;
    let V = null;
    if (S.control !== S.drain && S.family === "bjt" && (V = (f.get(m(S, S.drain)) || []).find((P) => P.id !== S.id && g(P, S) && P.control === S.drain && P.source === S.control && s(P.drain))), S.control !== S.drain && !V) continue;
    const K = y(S), $ = [];
    let Y = null, te = [];
    for (const P of v) {
      if (P.id === S.id || P.id === V?.id || P.drain === S.drain || P.drain === P.control) continue;
      const F = K.flatMap((J) => y(P).filter((X) => J.node === X.node).map((X) => ({ node: J.node, rs: [J.resistor, X.resistor].filter(Boolean) }))).find((J) => Y === null || J.node === Y);
      F && (Y = F.node, $.push(P.id), te.push(...F.rs));
    }
    if ($.length) {
      const P = $.every((F) => p.get(F).body === S.body);
      d("current-mirror", [S.id, ...$, ...V ? [V.id] : []], { reference: S.id, outputs: $, ...V ? { helper: V.id } : {} }, { control: S.control, return: Y }, ["same-polarity", "shared-control", V ? "emitter-follower-reference" : "diode-reference", te.length ? "resistive-common-return" : "shared-return", P ? "compatible-bodies" : "different-body-connections"], V ? "assisted" : te.length ? "degenerated" : "basic", [...te, ...V ? [V.id] : []], P ? "high" : "medium");
    }
  }
  const k = [], N = /* @__PURE__ */ new Set(), M = (S, v) => {
    const V = JSON.stringify([S.id, v.id].sort());
    N.has(V) || (N.add(V), k.push([S, v]));
  };
  for (const S of u.values()) if (!s(S[0].source)) {
    const v = S.filter((V) => V.control !== V.drain);
    v.length === 2 ? M(...v) : v.length > 2 && new Set(v.map((V) => V.control)).size > 1 && d("differential-pair", v.map((V) => V.id), { inputs: v.map((V) => V.id) }, { tail: v[0].source }, ["shared-tail", "multi-input-tail"], "multi-input", [], "medium");
  }
  for (const S of h.values()) for (let v = 0; v < S.length; v++) for (let V = v + 1; V < S.length; V++) M(S[v], S[V]);
  for (const [S, v] of k) {
    if (S.control === v.control || S.control === S.drain || v.control === v.drain) continue;
    if (S.source === v.source && S.drain !== v.drain && !s(S.source)) {
      const $ = (i.get(S.source) || []).some((te) => te.device !== S.id && te.device !== v.id), Y = u.get(m(S, S.source)).length === 2;
      d("differential-pair", [S.id, v.id], { inputs: [S.id, v.id] }, { tail: S.source }, ["same-polarity", "distinct-controls", "shared-tail", $ ? "tail-bias-connection" : "unbiased-tail", Y ? "two-input-tail" : "multi-input-tail"], "basic", [], $ && Y && S.body === v.body ? "high" : "medium");
    }
    if (S.family !== "bjt" || S.drain !== v.drain || S.source === v.source) continue;
    const V = a.filter(($) => $.family === "bjt" && $.polarity !== S.polarity && $.source === S.source), K = a.filter(($) => $.family === "bjt" && $.polarity !== S.polarity && $.source === v.source);
    for (const $ of V) for (const Y of K) $.id !== Y.id && $.control === Y.control && $.drain !== Y.drain && $.control !== $.drain && Y.control !== Y.drain && d("differential-pair", [S.id, v.id, $.id, Y.id], { inputs: [S.id, v.id], commonBase: [$.id, Y.id] }, { inputCollectors: S.drain, bias: $.control }, ["same-polarity-inputs", "distinct-controls", "complementary-emitter-pairs", "shared-common-base"], "complementary-common-base");
  }
  for (const S of a) if (S.family === "bjt" && S.control !== S.drain) {
    const v = r.get(c(S.drain, S.control)) || [], V = r.get(c(S.control, S.source)) || [];
    v.length === 1 && V.length === 1 && d("vbe-multiplier", [S.id], { transistor: S.id, collectorResistor: v[0].name, emitterResistor: V[0].name }, { control: S.control, collector: S.drain, emitter: S.source }, ["collector-base-resistor", "base-emitter-resistor"], "basic", [v[0].name, V[0].name]);
  }
  const C = a.filter((S) => S.family === "bjt"), A = /* @__PURE__ */ new Map();
  for (const S of C) b(A, S.control, S);
  const L = (S) => (i.get(S) || []).filter((v) => p.has(v.device));
  for (const S of C) if (S.control !== S.drain) {
    for (const v of A.get(S.source) || []) if (v.id !== S.id && g(S, v) && v.drain === S.control && v.source !== S.drain) {
      const V = r.get(c(S.source, v.source)) || [];
      V.length === 1 && d("current-limit-pair", [S.id, v.id], { driver: S.id, output: v.id, senseResistor: V[0].name }, { sense: S.source, drive: S.control, output: v.source }, ["same-polarity", "emitter-to-base", "base-to-collector", "emitter-sense-resistor"], "emitter-sense", [V[0].name]);
    }
    for (const v of A.get(S.source) || []) v.id !== S.id && g(S, v) && v.control !== v.drain && S.drain === v.drain && v.source !== S.control && d("darlington-pair", [S.id, v.id], { driver: S.id, output: v.id }, { link: S.source, collector: S.drain }, ["same-polarity", "shared-collector", "emitter-to-base"], "basic", [], (A.get(S.source) || []).length === 1 ? "high" : "medium");
    for (const v of A.get(S.drain) || []) v.id !== S.id && !g(S, v) && v.control !== v.drain && S.source === v.drain && v.source !== S.control && L(S.drain).length === 2 && d("sziklai-pair", [S.id, v.id], { driver: S.id, output: v.id }, { link: S.drain, feedback: S.source }, ["opposite-polarity", "collector-to-base", "emitter-to-collector", "unambiguous-drive-node"]);
    for (const v of i.get(S.drain) || []) {
      const V = p.get(v.device);
      !V || V.family !== "bjt" || V.id === S.id || !g(S, V) || V.source !== S.drain || s(S.drain) || V.control === S.control || V.control === V.drain || V.drain === S.source || L(S.drain).length !== 2 || d("cascode-pair", [S.id, V.id], { driver: S.id, output: V.id }, { link: S.drain }, ["same-polarity", "collector-to-emitter", "distinct-controls", "unambiguous-internal-node"]);
    }
  }
  for (const S of C.filter((v) => v.polarity === "npn" && s(v.drain))) for (const v of C.filter((V) => V.polarity === "pnp" && s(V.drain))) {
    if (e[S.drain].potential <= e[v.drain].potential) continue;
    const V = y(S).flatMap((K) => y(v).filter(($) => K.node === $.node && !s(K.node)).map(($) => ({ node: K.node, rs: [K.resistor, $.resistor].filter(Boolean) })))[0];
    V && d("push-pull-pair", [S.id, v.id], { upper: S.id, lower: v.id }, { output: V.node }, ["complementary-polarity", "ordered-collector-supplies", V.rs.length ? "resistive-common-output" : "shared-emitter-output"], "emitter-follower", V.rs);
  }
  return l;
}
function $t(t, e, n = (i) => i) {
  const i = (r) => Array.isArray(r) ? r.map(e) : e(r);
  return t.map((r) => ({ ...r, members: r.members.map(e), transistors: r.transistors.map(e), roles: Object.fromEntries(Object.entries(r.roles).map(([a, c]) => [a, i(c)])), nets: Object.fromEntries(Object.entries(r.nets).map(([a, c]) => [a, n(c)])) }));
}
function ko(t, e, n) {
  const i = [], r = /* @__PURE__ */ new Set(), a = new Map(t.components.map((c) => [c.name, c]));
  for (const c of n) {
    if (new Set(c.members).size !== c.members.length) throw Error("Duplicate @layout pair member.");
    const s = c.members.map((f) => a.get(f));
    if (s.some((f) => !f)) throw Error("Unknown @layout pair device.");
    const l = { mirror: "current-mirror", differential: "differential-pair", vbe: "vbe-multiplier", darlington: "darlington-pair", sziklai: "sziklai-pair", cascode: "cascode-pair", "current-limit": "current-limit-pair", "push-pull": "push-pull-pair" }[c.kind], o = c.kind === "differential" && s.length === 2 ? t.components.filter((f) => !c.members.includes(f.name) && Object.values(f.terminals).includes(s[0].terminals.E ?? s[0].terminals.S)) : [], d = Xt({ ...t, components: [...s, ...o] }, e), g = d.find((f) => f.kind === l && f.confidence === "high" && c.members.every((u) => f.members.includes(u)));
    if (!g) throw Error("Invalid @layout pair " + c.kind + " { " + c.members.join(" ") + " }: electrical structure does not match.");
    for (const f of d.filter((u) => u === g || u.kind === "diode-connected" && u.members.every((h) => g.members.includes(h)))) {
      const u = JSON.stringify([f.kind, [...f.members].sort()]);
      r.has(u) || (r.add(u), i.push({ ...f, id: "motif" + i.length, origin: "annotation" }));
    }
  }
  return i;
}
function _o(t, e, n = Xt(t, e)) {
  const i = /* @__PURE__ */ new Map(), r = t.components.filter((f) => f.kind === "R"), a = t.components.filter((f) => f.kind === "Q"), c = new Map(t.components.map((f) => [f.name, f])), s = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map(), o = (f) => Object.values(f.terminals), d = (f, u, h) => {
    f && i.set(f.name, { reverse: o(f)[0] !== u, reason: h });
  };
  for (const f of a) {
    const { C: u, B: h, E: p } = f.terminals, b = f.type.endsWith("pnp"), m = f.type.endsWith("npn");
    !b && !m || (s.has(p) || s.set(p, []), s.get(p).push(f), u === h && e[p]?.potential !== null && e[p]?.potential !== void 0 && l.set(u, { potential: e[p].potential }));
  }
  for (const f of n) if (f.kind === "vbe-multiplier" && f.confidence === "high") {
    const u = c.get(f.roles.transistor), h = u.type.endsWith("pnp"), p = c.get(h ? f.roles.emitterResistor : f.roles.collectorResistor), b = c.get(h ? f.roles.collectorResistor : f.roles.emitterResistor);
    d(p, u.terminals[h ? "E" : "C"], "recognized VBE multiplier"), d(b, u.terminals.B, "recognized VBE multiplier");
  }
  for (const f of r) {
    const [u, h] = o(f), p = l.get(u), b = l.get(h);
    p && b && p.potential !== b.potential && d(f, p.potential > b.potential ? u : h, "diode-connected bias reference");
  }
  const g = /* @__PURE__ */ new Map();
  for (const f of r) {
    const u = o(f);
    if (!u.some((h) => e[h]?.potential !== null && e[h]?.potential !== void 0))
      for (const h of u)
        g.has(h) || g.set(h, []), g.get(h).push(f);
  }
  for (const [f, u] of g)
    if (!(u.length > 12))
      for (const h of u) for (const p of u) {
        if (h === p) continue;
        const b = o(h).find((N) => N !== f), m = o(p).find((N) => N !== f), y = s.get(b)?.find((N) => N.type.endsWith("npn")), k = s.get(m)?.find((N) => N.type.endsWith("pnp"));
        y && k && (d(h, b, "complementary emitter output"), d(p, f, "complementary emitter output"));
      }
  return i;
}
function Co(t) {
  const e = t.components.filter((a) => a.kind === "Q"), n = /* @__PURE__ */ new Map(), i = new Set(t.components.filter((a) => a.kind === "R").map((a) => Object.values(a.terminals).sort().join("|"))), r = /* @__PURE__ */ new Set();
  for (const a of e) {
    const c = a.terminals.E;
    n.has(c) || n.set(c, []), n.get(c).push(a);
  }
  for (const a of e) {
    const { B: c, C: s, E: l } = a.terminals;
    if (c === l || !i.has([c, l].sort().join("|"))) continue;
    const o = n.get(c) || [];
    if (!(o.length > 16))
      for (const d of o) {
        if (d === a) continue;
        if (d.terminals.B === s) {
          r.add(a.name);
          break;
        }
        const g = n.get(d.terminals.B) || [];
        if (g.length <= 16 && g.some((f) => f !== a && f !== d && f.terminals.B === s)) {
          r.add(a.name);
          break;
        }
      }
  }
  return r;
}
const bt = 22;
function zt(t) {
  const e = String(t).split("/").at(-1);
  let n;
  try {
    n = decodeURIComponent(e);
  } catch {
    n = e;
  }
  return n === "0" ? "ret" : /^(IN|OUT|IO|PWR|RET|BIAS|FB|N)_/i.exec(n)?.[1].toLowerCase() || "unknown";
}
const vt = (t) => ["pwr", "ret", "bias"].includes(t), Ao = (t) => String(t).split("/").at(-1).toLowerCase(), On = (t) => ({ vdd: "pwr", vcc: "pwr", vee: "ret", vss: "ret" })[Ao(t)] || "unknown", an = (t) => {
  const e = zt(t);
  return e !== "unknown" ? e : { in: "in", input: "in", out: "out", output: "out" }[String(t).toLowerCase()] || On(t);
};
function Mo(t) {
  const e = /* @__PURE__ */ new Map(), n = [], i = (c, s, l) => {
    e.has(c) || e.set(c, []), e.get(c).push({ node: s, delta: l });
  };
  for (const c of t)
    if (c.kind === "V")
      try {
        let s = c.value.trim();
        const l = /\bRser\s*=\s*(\{[^}]*\}|\([^)]*\)|[^\s]+)/i.exec(s);
        if (l && Number(gt(l[1], c.parameters)) !== 0 || (s = s.replace(/\bRser\s*=\s*(\{[^}]*\}|\([^)]*\)|[^\s]+)/i, "").trim(), /\b(?:PULSE|PWL|SINE|SIN|EXP|SFFM|AM|TRNOISE|Rpar|Cpar)\b/i.test(s))) continue;
        const o = /^(?:DC\s+)?(\{[^}]*\}|\S+)(?:\s+AC\s+[^\s]+(?:\s+[^\s]+)?)?$/i.exec(s);
        if (!o) continue;
        const d = gt(o[1], c.parameters);
        if (typeof d != "number" || !Number.isFinite(d)) continue;
        i(c.terminals["-"], c.terminals["+"], d), i(c.terminals["+"], c.terminals["-"], -d);
      } catch {
      }
  const r = /* @__PURE__ */ Object.create(null), a = /* @__PURE__ */ new Set();
  for (const c of ["0", ...e.keys()]) {
    if (a.has(c)) continue;
    const s = /* @__PURE__ */ new Map([[c, 0]]), l = [c];
    a.add(c);
    let o = !1;
    for (let d = 0; d < l.length; d++) for (const g of e.get(l[d]) || []) {
      const f = s.get(l[d]) + g.delta;
      s.has(g.node) ? Math.abs(s.get(g.node) - f) > 1e-8 * Math.max(1, Math.abs(f)) && (o = !0) : (s.set(g.node, f), a.add(g.node), l.push(g.node));
    }
    o && n.push({ severity: "warning", message: "Layout: inconsistent ideal DC voltage constraints; conflicting potentials are not used." });
    for (const [d, g] of s) r[d] = { value: g, reference: c, known: c === "0" && !o, consistent: !o };
  }
  return { nodes: r, diagnostics: n };
}
function Oo(t, e, n = null) {
  const i = Mo(ot(e.localScope ? t.contexts[e.focus] : t.root)), r = /* @__PURE__ */ Object.create(null), a = /* @__PURE__ */ Object.create(null);
  for (const d of Object.values(e.nodes)) {
    const g = zt(d.name), f = On(d.name);
    r[d.name] = { role: g !== "unknown" ? g : f, roleSource: g !== "unknown" ? "node-name" : f !== "unknown" ? "legacy-rail-name" : "unknown", potential: i.nodes[d.name]?.known ? i.nodes[d.name].value : null };
  }
  if (e.localScope) for (const d of e.interfaceBindings) {
    const g = r[d.local], f = an(d.port);
    g && g.potential === null && ["pwr", "ret"].includes(f) && (g.potential = f === "pwr" ? 1 : /^(?:ret_)?(?:gnd|ground|0)$/i.test(d.port) ? 0 : -1, g.potentialSource = "symbolic-port-order");
  }
  const c = n?.pairs?.length ? ko(e, r, n.pairs) : Xt(e, r), s = _o(e, r, c), l = Co(e), o = (d, g, f) => {
    const u = { role: r[f].role, roleSource: r[f].roleSource }, h = d.block?.ports.find((m) => m.pin === g);
    if (h?.implicit || !d.block && !d.synthetic) return u;
    const p = d.synthetic ? d.value : h?.name || h?.label, b = an(p);
    return b !== "unknown" ? { role: b, roleSource: zt(p) !== "unknown" ? "formal-prefix" : "legacy-interface-name" } : vt(u.role) ? { ...u, roleSource: "bound-rail" } : { role: "unknown", roleSource: "unknown" };
  };
  for (const d of e.components) {
    const g = Object.fromEntries(Object.entries(d.terminals).map(([L, S]) => [L, { ...r[S], ...o(d, L, S) }])), f = Object.values(g), u = ["r_v", "spice_br", "l_v", "c_v", "d_v"].includes(d.type), h = u && !s.has(d.name) && f.length === 2 && f.every((L) => !vt(L.role) && (L.potential === null || L.role !== "unknown")), p = d.terminals["+"], b = d.terminals["-"], m = [p, b].filter((L) => L && L !== "0"), y = d.kind === "V" && m.some((L) => vt(r[L]?.role)) && !m.some((L) => ["in", "out", "io", "fb"].includes(r[L]?.role)) && [p, b].every((L) => i.nodes[L]?.known), k = p === "0" ? b : p, N = Object.keys(d.terminals), M = (L) => vt(L.role) ? L.potential !== null ? L.potential > 0 ? "high" : "low" : L.role === "ret" ? "low" : "high" : "signal";
    let C = !1;
    N.length === 2 && (d.kind === "V" && f.every((L) => L.potential !== null) ? C = f[0].potential < f[1].potential : d.terminals[N[0]] === "0" ? C = !0 : d.terminals[N[1]] === "0" ? C = !1 : f.every((L) => L.potential !== null) ? C = f[0].potential < f[1].potential : C = M(f[0]) === "low" || M(f[1]) === "high" && M(f[0]) === "signal"), s.has(d.name) && (C = s.get(d.name).reverse);
    const A = d.synthetic ? "" : d.name.startsWith(e.focus + "/") ? d.name.slice(e.focus.length + 1) : d.name;
    a[d.name] = { version: bt, kind: d.kind, polarity: d.type.endsWith("pnp") ? "p" : d.type.endsWith("npn") ? "n" : null, currentLimiter: l.has(d.name), orientationReason: s.get(d.name)?.reason || null, owner: A.includes("/") ? A.slice(0, A.lastIndexOf("/")) : "", passive: u, source: ["V", "I", "E", "F", "G", "H"].includes(d.kind) || d.kind === "B" && !u, ports: g, horizontal: h, orientation: h ? "horizontal" : C ? "vertical-reversed" : "vertical", flexible: N.length === 2 && (u || ["V", "I", "B", "F", "H"].includes(d.kind)), supply: !!y, voltage: y ? i.nodes[k].value : null };
  }
  return { version: bt, nodes: r, cells: a, motifs: c, diagnostics: i.diagnostics };
}
function In(t, e) {
  const n = e.ports.map((r, a) => ({ pin: "P" + a, name: r.name, label: r.label || r.name, node: r.node, implicit: !1 })), i = new Set(ot(e).flatMap((r) => Object.values(r.terminals)));
  for (const r of n) i.has(r.node) || (r.unused = !0);
  for (const r of t.ir.globals) {
    const a = Ct([], r);
    i.has(a) && !n.some((c) => c.node === a) && n.push({ pin: "G" + n.length, label: r === "0" ? "⏚ 0" : "global: " + r, node: a, implicit: !0 });
  }
  return n;
}
function We(t, { mode: e = "hierarchical", expanded: n = /* @__PURE__ */ new Set(), focus: i = "" } = {}) {
  const r = t, a = t.contexts[i];
  if (!a) throw Error("Unknown instance: " + i);
  i && (t = Mt(t.ir, { isolate: i }));
  const c = t.contexts[i];
  if (!c) throw Error("Unknown instance: " + i);
  const s = [], l = [];
  function o(h) {
    l.push(...Object.values(h.nodes), ...h.ports.map((b) => b.node));
    const p = [...h.devices.map((b) => ({ line: b.line, device: b })), ...h.children.map((b) => ({ line: b.line, child: b }))].sort((b, m) => b.line - m.line);
    for (const b of p) {
      if (b.device) {
        const N = b.device;
        s.push({ ...N, layoutLabel: [...h.path.slice(c.path.length), N.localName].join("/") });
        continue;
      }
      const m = b.child;
      if (e === "flat" || n.has(m.id)) {
        o(m);
        continue;
      }
      const y = In(t, m), k = we();
      y.forEach((N) => {
        k[N.pin] = N.node;
      }), s.push({ name: m.id, kind: "X", type: "spice_subckt", terminals: k, value: m.definition, raw: m.raw, line: m.line, instanceId: m.id, layoutLabel: m.path.slice(c.path.length).join("/"), block: { definitionId: m.scopeId, ports: y, parameters: m.params } });
    }
  }
  o(c);
  for (const [h, p] of c.ports.entries()) s.push({ name: "@port/" + i + "/" + h, kind: "PORT", type: "spice_port", terminals: { A: p.node }, layoutLabel: p.name, value: p.name, raw: "Interface port " + p.name, synthetic: !0 });
  if (s.length > 1500) throw Error("This sheet exceeds 1500 symbols. Collapse instances or open a subcircuit.");
  const d = Object.assign(we(), ...Object.values(t.contexts).map((h) => h.models)), g = { title: i || t.ir.title, components: s, nodes: fo(s, l), models: d, diagnostics: t.ir.diagnostics, mode: e, focus: i, localScope: !!i };
  g.interfaceBindings = c.ports.map((h, p) => ({ port: h.name, local: h.node, parent: a.ports[p].node }));
  const f = /* @__PURE__ */ new Map();
  for (const h of a.ports)
    f.has(h.node) || f.set(h.node, []), f.get(h.node).push(h.name);
  g.interfaceAliases = [...f].filter(([, h]) => h.length > 1).map(([h, p]) => ({ node: h, ports: p })), g.topology = Io(r, g);
  const u = uo(t, g);
  return g.layout = Oo(t, g, u), g.layout.description = u, g;
}
function Io(t, e) {
  const n = ot(t.contexts[e.focus]);
  e.localScope && (t = Mt(t.ir, { isolate: e.focus }));
  const i = [], r = /* @__PURE__ */ new Set();
  for (const s of e.components)
    if (!s.synthetic)
      if (s.kind === "X") {
        const l = t.contexts[s.instanceId];
        if (!l) throw Error("Projection contains an unknown block.");
        const o = In(t, l);
        if (JSON.stringify(Object.entries(s.terminals)) !== JSON.stringify(o.map((d) => [d.pin, d.node]))) throw Error("Block interface topology mismatch: " + s.name);
        i.push(...ot(l));
      } else i.push(s);
  for (const s of i) {
    if (r.has(s.name)) throw Error("Projection duplicates " + s.name);
    r.add(s.name);
  }
  const a = ut(i), c = ot(t.contexts[e.focus]);
  if (a !== ut(c)) throw Error("Projection lost or changed electrical devices/connections.");
  if (e.localScope) {
    const s = new Map(e.interfaceBindings.map((d) => [d.local, d.parent])), l = (d) => s.get(d) ?? d, o = i.map((d) => ({ ...d, terminals: Object.fromEntries(Object.entries(d.terminals).map(([g, f]) => [g, l(f)])), value: Qt(d.value, {}, l, (g) => g) }));
    if (ut(o) !== ut(n)) throw Error("Local sheet does not reproduce instance topology when its boundary is bound.");
  }
  return { verified: !0, leafCount: i.length, signature: a, boundSignature: ut(n), boundaryVerified: !0 };
}
function ze(t) {
  const e = we(), n = we();
  for (const i of t.components) {
    const r = we(), a = we();
    for (const [c, s] of Object.entries(i.terminals))
      r[c] = [t.nodes[s].bit], a[c] = "input";
    e[i.name] = { type: i.type, port_directions: a, connections: r, parameters: {}, attributes: { ref: i.name, displayRef: i.layoutLabel || i.name, value: i.value, spice: i.raw } }, e[i.name].spiceLayout = t.layout?.cells[i.name], i.block && (e[i.name].spiceBlock = { ports: i.block.ports.map((c) => ({ pin: c.pin, label: c.label })), definitionId: i.block.definitionId }), (i.type === "spice_device" || i.type === "spice_coupling") && (e[i.name].spiceSymbol = { label: i.symbol || i.kind, ports: Object.keys(i.terminals).map((c, s) => ({ pin: c, label: i.pinLabels?.[s] || c })), references: i.coupledInductors?.length ? i.coupledInductors : i.controlSources || [] });
  }
  for (const i of Object.values(t.nodes)) n[i.name] = { hide_name: 0, bits: [i.bit], attributes: {} };
  if (t.nodes[0]) {
    let i = "__ground";
    for (; Object.hasOwn(e, i); ) i += "_";
    e[i] = { type: "gnd", connections: { A: [t.nodes[0].bit] }, port_directions: { A: "input" }, attributes: { name: "0" }, parameters: {} };
  }
  return { modules: { circuit: { attributes: { top: 1 }, ports: {}, cells: e, netnames: n, spiceMotifs: $t(t.layout?.motifs || [], (i) => i, (i) => t.nodes[i].bit), spiceLayoutDescription: t.layout?.description || null } } };
}
function To(t) {
  const e = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map(), i = {}, r = (o) => (n.has(o) || n.set(o, n.size + 2), n.get(o));
  Object.entries(t.modules.circuit.cells).forEach(([o, d], g) => {
    const f = "c" + g;
    e.set(f, o);
    const u = Object.fromEntries(Object.entries(d.connections).map(([h, p]) => [h, p.map(r)]));
    i[f] = { type: d.type, connections: u, port_directions: d.port_directions, attributes: { displayRef: d.attributes.displayRef || d.attributes.ref || "", value: d.attributes.value || "", name: d.attributes.name || "" } }, d.spiceBlock && (i[f].spiceBlock = d.spiceBlock), d.spiceSymbol && (i[f].spiceSymbol = d.spiceSymbol), d.spiceLayout && (i[f].spiceLayout = d.spiceLayout);
  });
  const a = new Map([...e].map(([o, d]) => [d, o])), c = t.modules.circuit.spiceLayoutDescription, s = c ? { ...c, faces: (c.faces || []).map((o) => ({ ...o, device: a.get(o.device) })), pairs: (c.pairs || []).map((o) => ({ ...o, members: o.members.map((d) => a.get(d)) })), groups: c.groups.map((o) => ({ ...o, members: o.members.map((d) => d.cell ? { ...d, cell: a.get(d.cell) } : d) })), relations: c.relations.map((o) => ({ ...o, a: a.get(o.a) || o.a, b: a.get(o.b) || o.b })) } : null, l = $t(t.modules.circuit.spiceMotifs || [], (o) => a.get(o), r);
  return { netlist: { modules: { circuit: { attributes: { top: 1 }, ports: {}, cells: i, spiceMotifs: l, spiceLayoutDescription: s } } }, ids: e, bits: new Map([...n].map(([o, d]) => [d, o])) };
}
const qe = /* @__PURE__ */ new Map();
async function ft(t, e) {
  const n = To(t), i = /* @__PURE__ */ new Map();
  for (const [o, d] of Object.entries(n.netlist.modules.circuit.cells)) {
    if (!["r_v", "l_v", "c_v", "d_v", "q_npn", "q_pnp", "spice_nmos", "spice_pmos", "spice_m", "i", "v"].includes(d.type)) continue;
    const g = d.attributes.value.trim();
    !g || g.length > (e.detailed ? 32 : 24) || /[\r\n]/.test(g) || (i.set(o, g), d.attributes.value = "VALUE");
  }
  const r = JSON.stringify([n.netlist, e]);
  let a = qe.get(r);
  a ? (qe.delete(r), qe.set(r, a)) : (a = await Lo(n.netlist, e), a.svg.length < 1e6 && (qe.set(r, a), qe.size > 20 && qe.delete(qe.keys().next().value)));
  const c = new DOMParser().parseFromString(a.svg, "image/svg+xml");
  if (c.querySelector("parsererror")) throw Error("Renderer produced invalid SVG.");
  for (const [o, d] of i) {
    const f = c.getElementById("cell_" + o)?.querySelector("text[data-layout-label]:not(.ref)");
    if (!f) throw Error("Missing value label for " + n.ids.get(o));
    f.textContent = d;
  }
  for (const o of c.querySelectorAll("[id],[class]")) {
    const d = o.getAttribute("id");
    d?.startsWith("cell_") && n.ids.has(d.slice(5)) && o.setAttribute("id", "cell_" + n.ids.get(d.slice(5)));
    const g = o.getAttribute("class");
    g && o.setAttribute("class", g.split(/\s+/).map((f) => f.startsWith("cell_") && n.ids.has(f.slice(5)) ? "cell_" + n.ids.get(f.slice(5)) : /^net_\d+$/.test(f) && n.bits.has(Number(f.slice(4))) ? "net_" + n.bits.get(Number(f.slice(4))) : f).join(" "));
  }
  const s = a.drawing ? structuredClone(a.drawing) : null, l = c.querySelector("#spice-layout-report");
  if (l) {
    const o = JSON.parse(l.textContent), d = (g) => n.ids.get(g) || g;
    o.mirroredTransistors = (o.mirroredTransistors || []).map(d), o.orientationDevicesTested = (o.orientationDevicesTested || []).map(d), o.recognizedMotifs = $t(o.recognizedMotifs || [], d, (g) => n.bits.get(g) ?? g), o.inputAttachments = (o.inputAttachments || []).map(d), o.mirroredInputPorts = (o.mirroredInputPorts || []).map(d);
    for (const g of [...o.flippedPairs || [], ...o.pairOrientationTrials || []]) g.members = g.members.map(d);
    for (const g of o.pairCompactions || [])
      g.members = g.members.map(d), g.moved = d(g.moved);
    for (const g of o.pairConstraints || []) g.members = g.members.map(d);
    for (const g of o.pairProximity || []) g.members = g.members.map(d);
    for (const g of o.motifMeasurements || [])
      g.members = g.members.map(d), g.interlopers && (g.interlopers = g.interlopers.map(d));
    for (const g of o.voltageRails || []) g.bit !== void 0 && (g.bit = n.bits.get(g.bit) ?? g.bit);
    l.textContent = JSON.stringify(o);
  }
  if (s) {
    for (const o of s.components) {
      o.id = n.ids.get(o.id) || o.id;
      for (const d of o.ports) d.bit = n.bits.get(d.bit) ?? d.bit;
    }
    for (const o of s.segments) o.bit = n.bits.get(o.bit) ?? o.bit;
  }
  return { svg: new XMLSerializer().serializeToString(c.documentElement), drawing: s };
}
function Lo(t, e) {
  const n = new Worker(new URL(
    /* @vite-ignore */
    "" + new URL("render-worker-B39aJC-B.js", import.meta.url).href,
    import.meta.url
  ), { type: "module" });
  return new Promise((i, r) => {
    const a = (l, o) => {
      clearTimeout(s), n.terminate(), l ? r(Error(l)) : i(o);
    }, c = Object.keys(t.modules.circuit.cells).length > 300 ? 6e4 : 3e4, s = setTimeout(() => a("Layout timed out. Open a subcircuit sheet or collapse instances."), c);
    n.onmessage = ({ data: l }) => a(l.error, { svg: l.svg, drawing: l.drawing }), n.onerror = (l) => a(l.message || "Layout worker failed."), n.postMessage({ netlist: t, settings: e });
  });
}
const Ro = `* RLC low-pass filter
* Classic capacitor-output series-RLC topology, with a 1k output load.
* Reference: https://circuits.mit.edu/S26/psets/12/series_filters
* Component values are illustrative, not copied from a reference design.
.title RLC low-pass filter
V1 in 0 AC 1
R1 in n1 50
L1 n1 out 10u
C1 out 0 100n
Rload out 0 1k
.ac dec 100 1k 10Meg
.end
`, Po = `* Voltage-divider biased common-emitter amplifier.
* Topology reference: Analog Devices, Single Transistor Amplifier Stages, 9.2.
* https://wiki.analog.com/university/courses/electronics/text/chapter-9
V1 vcc 0 12
V2 in 0 SINE(0 10m 1k) AC 1
C1 in b 1u
R1 vcc b 47k
R2 b 0 10k
RC vcc c 4.7k
RE e 0 1k
CE e 0 100u
Q1 c b e 2N3904
.model 2N3904 NPN(IS=6.7f BF=200 VAF=100)
.tran 5m
.end
`, Do = `* Common-collector voltage follower; independently chosen example values.
* Topology reference: Analog Devices, Single Transistor Amplifier Stages, 9.4.
* https://wiki.analog.com/university/courses/electronics/text/chapter-9
V1 vcc 0 12
V2 in 0 SINE(0 10m 1k)
CIN in b 1u
R1 vcc b 100k
R2 b 0 100k
Q1 vcc b e QN
RE e 0 2.2k
COUT e out 1u
RL out 0 10k
.model QN NPN(BF=150)
.end
`, Bo = `* Unity-gain Sallen-Key second-order low-pass filter.\r
* Topology: TI SLOA024B, section 3 (Analysis of the Sallen-Key Architecture).\r
* https://www.ti.com/lit/an/sloa024b/sloa024b.pdf\r
* Equal 10k resistors and 10n capacitors: ideal f0=1.59kHz, Q=0.5.\r
* Example component values; LM741_TL is a 20-BJT topology model, not a fitted device model.\r
* LM741_TL pin order: non-inverting, inverting, V+, V-, output, offset-null 1, offset-null 5.\r
.title Sallen-Key low-pass with transistor-level 741\r
VCC PWR_VCC 0 15\r
VEE RET_VEE 0 -15\r
VIN IN_SIG 0 AC 1 SIN(0 100m 100)\r
R1 IN_SIG N_FILTER 10k\r
R2 N_FILTER N_NONINV 10k\r
C1 N_FILTER OUT_SIG 10n\r
C2 N_NONINV 0 10n\r
XU1 N_NONINV OUT_SIG PWR_VCC RET_VEE OUT_SIG N_NULL_XU1_1 N_NULL_XU1_5 LM741_TL\r
RL OUT_SIG 0 100k\r
.ac dec 40 10 100k\r
.tran 20u 20m\r
* Self-contained transistor-level definition follows.\r
* 741-style transistor-level teaching circuit, transcribed from the TI LM741\r
* internal schematic supplied with the viewer discussion (datasheet section 7.2).\r
* https://www.ti.com/lit/ds/symlink/lm741.pdf\r
* Independent SPICE transcription; not the manufacturer's behavioral macromodel.\r
* Generic BJT parameters below illustrate topology; not a calibrated LM741 model.\r
* Interface order: IN+ (3), IN- (2), V+ (7), V- (4), OUT (6), NULL (1), NULL (5).\r
* The source diagram repeats Q15 and leaves the VBE multiplier unnumbered:\r
* Q16 denotes the gain input follower; Q18 denotes the VBE multiplier here.\r
.subckt LM741_TL IN_P IN_N PWR_VCC RET_VEE OUT_SIG IO_NULL1 IO_NULL5\r
* Local visual constraints apply only when this instance sheet is opened.\r
* @layout begin v1\r
* pair differential { Q1 Q2 Q3 Q4 }\r
* pair mirror { Q5 Q6 Q7 R1 R2 }\r
* pair mirror { Q8 Q9 }\r
* pair mirror { Q11 Q10 R4 }\r
* pair mirror { Q12 Q13 }\r
* pair vbe { Q18 R7 R8 }\r
* pair darlington { Q16 Q17 }\r
* pair current-limit { Q14 Q15 R9 }\r
* pair push-pull { Q14 Q20 R9 R10 }\r
* face Q7 right\r
* face Q16 left\r
* face Q17 left\r
* face Q18 left\r
* face Q22 left\r
* face Q14 right\r
* face Q15 left\r
* face Q20 left\r
* group SUPPLY row { PWR_VCC }\r
* group CORE row {\r
*   group INPUT classic { IN_P IN_N Q1 Q2 Q3 Q4 Q5 Q6 Q7 Q8 Q9 R1 R2 R3 IO_NULL1 IO_NULL5 }\r
*   group BIAS classic { Q10 Q11 Q12 R4 R5 }\r
*   group GAIN classic { Q16 Q17 Q18 Q22 R7 R8 R11 R12 C1 }\r
*   group OUTPUT classic { Q13 Q14 Q15 Q20 R9 R10 OUT_SIG }\r
* }\r
* group RETURN row { RET_VEE }\r
* place SUPPLY above CORE\r
* place CORE above RETURN\r
* @layout end\r
* Differential input and active-load mirror.\r
Q1 N_INPUT_COL IN_P N_INPUT_EP Q741_N\r
Q2 N_INPUT_COL IN_N N_INPUT_EN Q741_N\r
Q3 N_MIRROR_LEFT N_PNP_BASE N_INPUT_EP Q741_P\r
Q4 N_GAIN_IN N_PNP_BASE N_INPUT_EN Q741_P\r
Q5 N_MIRROR_LEFT N_MIRROR_BASE IO_NULL1 Q741_N\r
Q6 N_GAIN_IN N_MIRROR_BASE IO_NULL5 Q741_N\r
Q7 PWR_VCC N_MIRROR_LEFT N_MIRROR_BASE Q741_N\r
Q8 N_INPUT_COL N_INPUT_COL PWR_VCC Q741_P\r
Q9 N_PNP_BASE N_INPUT_COL PWR_VCC Q741_P\r
R1 IO_NULL1 RET_VEE 1k\r
R2 IO_NULL5 RET_VEE 1k\r
R3 N_MIRROR_BASE RET_VEE 50k\r
* Self-biased current reference. No ideal current sources.\r
Q10 N_PNP_BASE N_BIAS_LOW N_BIAS_EMIT Q741_N\r
Q11 N_BIAS_LOW N_BIAS_LOW RET_VEE Q741_N\r
Q12 N_BIAS_HIGH N_BIAS_HIGH PWR_VCC Q741_P\r
Q13 N_DRIVE_HIGH N_BIAS_HIGH PWR_VCC Q741_P\r
R4 N_BIAS_EMIT RET_VEE 5k\r
R5 N_BIAS_HIGH N_BIAS_LOW 39k\r
* Darlington voltage-gain stage and Miller compensation.\r
Q16 N_DRIVE_LOW N_GAIN_IN N_GAIN_BASE Q741_N\r
Q17 N_DRIVE_LOW N_GAIN_BASE N_GAIN_EMIT Q741_N\r
Q18 N_DRIVE_HIGH N_CLASS_AB N_DRIVE_LOW Q741_N\r
R7 N_DRIVE_HIGH N_CLASS_AB 4.5k\r
R8 N_CLASS_AB N_DRIVE_LOW 7.5k\r
R11 N_GAIN_EMIT RET_VEE 50\r
R12 N_GAIN_BASE RET_VEE 50k\r
C1 N_GAIN_IN N_DRIVE_HIGH 30p\r
* Complementary emitter followers and protection transistors.\r
Q14 PWR_VCC N_DRIVE_HIGH N_OUTPUT_HIGH Q741_N\r
Q15 N_DRIVE_HIGH N_OUTPUT_HIGH OUT_SIG Q741_N\r
Q20 RET_VEE N_DRIVE_LOW N_OUTPUT_LOW Q741_P\r
Q22 N_GAIN_IN N_GAIN_EMIT RET_VEE Q741_N\r
R9 N_OUTPUT_HIGH OUT_SIG 25\r
R10 OUT_SIG N_OUTPUT_LOW 50\r
.ends LM741_TL\r
.model Q741_N NPN(IS=10f BF=200 BR=2 VAF=100 CJE=2p CJC=1p TF=350p)\r
.model Q741_P PNP(IS=10f BF=50 BR=4 VAF=50 CJE=1p CJC=2p TF=30n)\r
\r
.end\r
`, jo = `* Classic three-op-amp instrumentation amplifier, arranged in nested stages.\r
* Topology and resistor ratios: TI SBOA282A (Three Op Amp Instrumentation Amplifier).\r
* https://www.ti.com/lit/an/sboa282a/sboa282a.pdf\r
* Adaptation: 741-style transistor models replace the reference design's TLV171 devices.\r
* Rf=10k, Rg=2.21k; unity-gain difference stage. Ideal overall gain=10.05.\r
* Open XINA -> XINPUT / XDIFF -> XU1 / XU2 / XU3 to inspect each transistor-level IC circuit.\r
* LM741_TL pin order: non-inverting, inverting, V+, V-, output, offset-null 1, offset-null 5.\r
.title Three-op-amp instrumentation amplifier\r
VCC PWR_VCC 0 15\r
VEE RET_VEE 0 -15\r
VIP IN_P 0 SIN(0 25m 100) AC 0.5\r
VIN IN_N 0 SIN(0 25m 100 0 0 180) AC 0.5 180\r
XINA IN_P IN_N OUT_SIG PWR_VCC RET_VEE INA3\r
RL OUT_SIG 0 100k\r
CP PWR_VCC 0 100n\r
CN RET_VEE 0 100n\r
\r
.subckt INA3 IN_P IN_N OUT_SIG PWR_VCC RET_VEE\r
XINPUT IN_P IN_N N_BUFFER_P N_BUFFER_N PWR_VCC RET_VEE INPUT_PAIR\r
XDIFF N_BUFFER_P N_BUFFER_N OUT_SIG PWR_VCC RET_VEE DIFFERENCE\r
.ends INA3\r
\r
.subckt INPUT_PAIR IN_P IN_N OUT_P OUT_N PWR_VCC RET_VEE\r
XU1 IN_P N_INV_P PWR_VCC RET_VEE OUT_P N_NULL_XU1_1 N_NULL_XU1_5 LM741_TL\r
XU2 IN_N N_INV_N PWR_VCC RET_VEE OUT_N N_NULL_XU2_1 N_NULL_XU2_5 LM741_TL\r
RF1 OUT_P N_INV_P 10k\r
RF2 OUT_N N_INV_N 10k\r
RG N_INV_P N_INV_N 2.21k\r
.ends INPUT_PAIR\r
\r
.subckt DIFFERENCE IN_P IN_N OUT_SIG PWR_VCC RET_VEE\r
R1 IN_N N_INV 10k\r
R2 OUT_SIG N_INV 10k\r
R3 IN_P N_NONINV 10k\r
R4 N_NONINV 0 10k\r
XU3 N_NONINV N_INV PWR_VCC RET_VEE OUT_SIG N_NULL_XU3_1 N_NULL_XU3_5 LM741_TL\r
.ends DIFFERENCE\r
\r
.ac dec 40 1 100k\r
.tran 20u 40m\r
* Self-contained transistor-level definition follows.\r
* 741-style transistor-level teaching circuit, transcribed from the TI LM741\r
* internal schematic supplied with the viewer discussion (datasheet section 7.2).\r
* https://www.ti.com/lit/ds/symlink/lm741.pdf\r
* Independent SPICE transcription; not the manufacturer's behavioral macromodel.\r
* Generic BJT parameters below illustrate topology; not a calibrated LM741 model.\r
* Interface order: IN+ (3), IN- (2), V+ (7), V- (4), OUT (6), NULL (1), NULL (5).\r
* The source diagram repeats Q15 and leaves the VBE multiplier unnumbered:\r
* Q16 denotes the gain input follower; Q18 denotes the VBE multiplier here.\r
.subckt LM741_TL IN_P IN_N PWR_VCC RET_VEE OUT_SIG IO_NULL1 IO_NULL5\r
* Local visual constraints apply only when this instance sheet is opened.\r
* @layout begin v1\r
* pair differential { Q1 Q2 Q3 Q4 }\r
* pair mirror { Q5 Q6 Q7 R1 R2 }\r
* pair mirror { Q8 Q9 }\r
* pair mirror { Q11 Q10 R4 }\r
* pair mirror { Q12 Q13 }\r
* pair vbe { Q18 R7 R8 }\r
* pair darlington { Q16 Q17 }\r
* pair current-limit { Q14 Q15 R9 }\r
* pair push-pull { Q14 Q20 R9 R10 }\r
* face Q7 right\r
* face Q16 left\r
* face Q17 left\r
* face Q18 left\r
* face Q22 left\r
* face Q14 right\r
* face Q15 left\r
* face Q20 left\r
* group SUPPLY row { PWR_VCC }\r
* group CORE row {\r
*   group INPUT classic { IN_P IN_N Q1 Q2 Q3 Q4 Q5 Q6 Q7 Q8 Q9 R1 R2 R3 IO_NULL1 IO_NULL5 }\r
*   group BIAS classic { Q10 Q11 Q12 R4 R5 }\r
*   group GAIN classic { Q16 Q17 Q18 Q22 R7 R8 R11 R12 C1 }\r
*   group OUTPUT classic { Q13 Q14 Q15 Q20 R9 R10 OUT_SIG }\r
* }\r
* group RETURN row { RET_VEE }\r
* place SUPPLY above CORE\r
* place CORE above RETURN\r
* @layout end\r
* Differential input and active-load mirror.\r
Q1 N_INPUT_COL IN_P N_INPUT_EP Q741_N\r
Q2 N_INPUT_COL IN_N N_INPUT_EN Q741_N\r
Q3 N_MIRROR_LEFT N_PNP_BASE N_INPUT_EP Q741_P\r
Q4 N_GAIN_IN N_PNP_BASE N_INPUT_EN Q741_P\r
Q5 N_MIRROR_LEFT N_MIRROR_BASE IO_NULL1 Q741_N\r
Q6 N_GAIN_IN N_MIRROR_BASE IO_NULL5 Q741_N\r
Q7 PWR_VCC N_MIRROR_LEFT N_MIRROR_BASE Q741_N\r
Q8 N_INPUT_COL N_INPUT_COL PWR_VCC Q741_P\r
Q9 N_PNP_BASE N_INPUT_COL PWR_VCC Q741_P\r
R1 IO_NULL1 RET_VEE 1k\r
R2 IO_NULL5 RET_VEE 1k\r
R3 N_MIRROR_BASE RET_VEE 50k\r
* Self-biased current reference. No ideal current sources.\r
Q10 N_PNP_BASE N_BIAS_LOW N_BIAS_EMIT Q741_N\r
Q11 N_BIAS_LOW N_BIAS_LOW RET_VEE Q741_N\r
Q12 N_BIAS_HIGH N_BIAS_HIGH PWR_VCC Q741_P\r
Q13 N_DRIVE_HIGH N_BIAS_HIGH PWR_VCC Q741_P\r
R4 N_BIAS_EMIT RET_VEE 5k\r
R5 N_BIAS_HIGH N_BIAS_LOW 39k\r
* Darlington voltage-gain stage and Miller compensation.\r
Q16 N_DRIVE_LOW N_GAIN_IN N_GAIN_BASE Q741_N\r
Q17 N_DRIVE_LOW N_GAIN_BASE N_GAIN_EMIT Q741_N\r
Q18 N_DRIVE_HIGH N_CLASS_AB N_DRIVE_LOW Q741_N\r
R7 N_DRIVE_HIGH N_CLASS_AB 4.5k\r
R8 N_CLASS_AB N_DRIVE_LOW 7.5k\r
R11 N_GAIN_EMIT RET_VEE 50\r
R12 N_GAIN_BASE RET_VEE 50k\r
C1 N_GAIN_IN N_DRIVE_HIGH 30p\r
* Complementary emitter followers and protection transistors.\r
Q14 PWR_VCC N_DRIVE_HIGH N_OUTPUT_HIGH Q741_N\r
Q15 N_DRIVE_HIGH N_OUTPUT_HIGH OUT_SIG Q741_N\r
Q20 RET_VEE N_DRIVE_LOW N_OUTPUT_LOW Q741_P\r
Q22 N_GAIN_IN N_GAIN_EMIT RET_VEE Q741_N\r
R9 N_OUTPUT_HIGH OUT_SIG 25\r
R10 OUT_SIG N_OUTPUT_LOW 50\r
.ends LM741_TL\r
.model Q741_N NPN(IS=10f BF=200 BR=2 VAF=100 CJE=2p CJC=1p TF=350p)\r
.model Q741_P PNP(IS=10f BF=50 BR=4 VAF=50 CJE=1p CJC=2p TF=30n)\r
\r
.end\r
`, et = {
  filter: { source: Ro, description: "Series R–L / shunt C low-pass with a resistive load; illustrative component values.", url: "https://circuits.mit.edu/S26/psets/12/series_filters", reference: "MIT 6.200, Series RLC: Filters" },
  amplifier: { source: Po, description: "Voltage-divider biased common-emitter amplifier.", url: "https://wiki.analog.com/university/courses/electronics/text/chapter-9", reference: "Analog Devices, chapter 9.2" },
  follower: { source: Do, description: "Common-collector emitter follower.", url: "https://wiki.analog.com/university/courses/electronics/text/chapter-9", reference: "Analog Devices, chapter 9.4" },
  sallen: { source: Bo, description: "Unity-gain Sallen–Key low-pass. Expand XU1 to inspect the 20-transistor 741-style teaching circuit.", url: "https://www.ti.com/lit/an/sloa024b/sloa024b.pdf", reference: "TI SLOA024B" },
  instrumentation: { source: jo, description: "Three-op-amp instrumentation amplifier. Open XINA → XINPUT / XDIFF → XU1 / XU2 / XU3 to inspect each transistor-level 741 circuit.", url: "https://www.ti.com/lit/an/sboa282a/sboa282a.pdf", reference: "TI SBOA282A topology, adapted with LM741" }
}, st = (t) => t.replace(/\\/g, "/").replace(/^\.\//, "").toLowerCase(), ln = (t) => st(t).split("/").at(-1);
function cn(t) {
  const e = [];
  for (const n of t.split(/\r?\n/)) {
    const i = /^\s*\.(include|inc|lib)\s+(?:"([^"]+)"|'([^']+)'|([^\s;$]+))/i.exec(n);
    if (i) {
      const r = i[2] || i[3] || i[4];
      (i[1].toLowerCase() !== "lib" || /[.\\/]/.test(r) || /^\s*\.lib\s+(?:"[^"]+"|'[^']+'|\S+)\s+[^;$\s]/i.test(n)) && e.push(st(r));
    }
  }
  return e;
}
function Uo(t, e, n = []) {
  if (/\.(spiceproj|json)$/i.test(t) || /^\s*\{/.test(e) && /"format"\s*:\s*"spice-viewer-project"/.test(e)) return "project";
  if (n.some((s) => s === st(t) || ln(s) === ln(t)) || /\.(lib|sub|mod|inc)$/i.test(t)) return "library";
  let i = 0, r = !1, a = !1, c = !1;
  for (const [s, l] of e.split(/\r?\n/).entries()) {
    const o = l.trim();
    if (!(!o || o.startsWith("*") || o.startsWith("+")) && !(s === 0 && !o.startsWith(".") && !/^\S*[\d_]\S*\s/.test(o))) {
      if (/^\.subckt\b/i.test(o)) {
        r = !0, i++;
        continue;
      }
      if (/^\.ends\b/i.test(o)) {
        i = Math.max(0, i - 1);
        continue;
      }
      i || (/^\.(model|param|func)\b/i.test(o) && (r = !0), /^\.(tran|ac|dc|op|tf|noise|pz|sens|four|meas)\b/i.test(o) && (c = !0), /^[RLCVIQMDJZEFGHBXSWTKOUAPY]\S*\s+\S+\s+\S+(?:\s+\S+)?/i.test(o) && !o.startsWith(".") && (a = !0));
    }
  }
  return r && !a && !c ? "library" : a || c || /\.(cir|sp|spice|net)$/i.test(t) ? "netlist" : "unknown";
}
function Vo(t, e = "") {
  if (!t.length) return { files: [], needsChoice: !1 };
  const n = /* @__PURE__ */ new Set();
  for (const c of t) {
    const s = st(c.name);
    if (!s || ["__proto__", "constructor", "prototype"].includes(s) || n.has(s)) throw Error("Duplicate or invalid upload filename: " + c.name);
    n.add(s);
  }
  const i = [...cn(e), ...t.flatMap((c) => cn(c.text))], r = t.map((c) => ({ ...c, kind: Uo(c.name, c.text, i) }));
  if (r.filter((c) => c.kind === "project").length && r.length !== 1) throw Error("Open one project file by itself. Projects already contain their libraries.");
  return { files: r, needsChoice: r.some((c) => c.kind === "unknown") || r.filter((c) => c.kind === "netlist").length > 1 };
}
function dn(t) {
  const e = t.filter((i) => i.kind === "netlist"), n = t.filter((i) => i.kind === "project");
  if (e.length > 1) throw Error("Choose one main netlist; mark the other files as libraries.");
  if (t.some((i) => !["netlist", "library", "project"].includes(i.kind))) throw Error("Choose a role for each file.");
  if (n.length && t.length !== 1) throw Error("Open one project file by itself.");
  for (const i of t) if (new TextEncoder().encode(i.text).length > (i.kind === "project" ? 32 * 1024 * 1024 : i.kind === "library" ? 16e6 : 2e6)) throw Error(i.name + ": " + (i.kind === "library" ? "Library exceeds 16 MB." : i.kind === "project" ? "Project exceeds 32 MB." : "Netlist exceeds 2 MB."));
  return { project: n[0], netlist: e[0], libraries: t.filter((i) => i.kind === "library") };
}
function Go(t) {
  const e = new Uint8Array(t);
  if (e[0] === 255 && e[1] === 254 || e[1] === 0) return new TextDecoder("utf-16le").decode(e);
  if (e[0] === 254 && e[1] === 255 || e[0] === 0) return new TextDecoder("utf-16be").decode(e);
  try {
    return new TextDecoder("utf-8", { fatal: !0 }).decode(e);
  } catch {
    return new TextDecoder("windows-1252").decode(e);
  }
}
async function Fo(t) {
  return Go(await t.arrayBuffer());
}
const Qo = [
  ["#dae8f1", "#c3daec", "#b7d2e5", "#9abddd", "#7ea8d1", "#5d8bbf", "#3f72aa", "#23598f", "#073a68"],
  ["#def1ef", "#c9eae9", "#c2e6e6", "#a8dddd", "#8bd1d3", "#6fc3c6", "#57b0b6", "#3f9b9e", "#157579"],
  ["#e3f0e6", "#cde5d5", "#c3e0ce", "#aed6be", "#96c8ad", "#7db898", "#65a583", "#519370", "#31714e"],
  ["#fef0d3", "#fde7b5", "#fce2a5", "#fcdc91", "#fbd276", "#f9c65c", "#f4bb49", "#eaaa36", "#de9419"],
  ["#fde7d7", "#fddbc2", "#fcd1b0", "#fbc39a", "#f7b381", "#f6a168", "#f19055", "#e87b42", "#ca5625"],
  ["#fce3df", "#fdd2cc", "#fbc6be", "#fbb8ad", "#f8a698", "#f38f7f", "#ed7e72", "#df6861", "#bc4b4d"],
  ["#f2e6ea", "#ebd7e0", "#e6ccd9", "#dbbbca", "#cea7bc", "#c091ab", "#b07b99", "#9f6887", "#774566"],
  ["#ebe8f1", "#d4d1e4", "#cac6df", "#bab5d4", "#a39ec7", "#8d89ba", "#7a77af", "#5f5f95", "#454778"],
  ["#ede4db", "#e0d6cc", "#d4c8bc", "#cbbbae", "#b6a496", "#a28f80", "#8e7b6a", "#7d6a5b", "#55473c"],
  ["#eaebed", "#dedee0", "#d4d4d6", "#c1c1c1", "#a9adb0", "#979b9e", "#818588", "#666a6d", "#3a3e3f"]
].flat(), Kt = "#292b29", Ot = [.../* @__PURE__ */ new Set(["#f6a168", "#65a583", "#5d8bbf", "#c091ab", ...[5, 6, 7, 8, 4, 3, 2, 1, 0].flatMap((t) => [4, 2, 0, 6, 1, 3, 5, 7, 8, 9].map((e) => Qo[e * 9 + t]))])], un = (t) => /^#[\da-f]{6}$/i.test(t), fn = "spice-node-colors-v1";
function Tn(t) {
  let e = 2166136261;
  for (let n = 0; n < t.length; n++) e = Math.imul(e ^ t.charCodeAt(n), 16777619);
  return t.length + ":" + (e >>> 0);
}
class zo {
  constructor() {
    this.sourceId = "", this.auto = !1, this.manual = /* @__PURE__ */ new Map(), this.assigned = /* @__PURE__ */ new Map();
  }
  setSource(e) {
    const n = Tn(e);
    n !== this.sourceId && (this.sourceId = n, this.manual.clear(), this.assigned.clear());
  }
  color(e) {
    return this.manual.has(e) ? this.manual.get(e) : this.auto ? (this.assigned.has(e) || this.assigned.set(e, Ot[this.assigned.size % Ot.length]), this.assigned.get(e)) : Kt;
  }
  set(e, n) {
    if (!un(n)) throw Error("Invalid node color.");
    for (const i of e) this.manual.set(i, n.toLowerCase());
  }
  reset() {
    this.auto = !1, this.manual.clear(), this.assigned.clear();
  }
  restore(e) {
    if (!(!e || typeof e.sourceId != "string")) {
      this.sourceId = e.sourceId, this.auto = e.auto === !0;
      for (const n of ["manual", "assigned"]) this[n] = new Map((Array.isArray(e[n]) ? e[n] : []).filter((i) => Array.isArray(i) && typeof i[0] == "string" && un(i[1])));
    }
  }
  snapshot() {
    return { sourceId: this.sourceId, auto: this.auto, manual: [...this.manual], assigned: [...this.assigned] };
  }
}
function qo(t, e, n) {
  const i = new Map(e.map((r) => [r.name, n.color(r.name)]));
  for (const r of t.children) if (["line", "path", "polyline", "circle"].includes(r.localName) && r.hasAttribute("data-net")) {
    const a = i.get(r.getAttribute("data-net"));
    if (!a) continue;
    r.style.setProperty("stroke", a, "important"), r.localName === "circle" && r.style.setProperty("fill", a, "important");
  }
}
function Ho(t, e) {
  const n = new zo(), i = /* @__PURE__ */ new Set();
  let r = [], a = !1;
  try {
    n.restore(JSON.parse(sessionStorage.getItem(fn) || "null"));
  } catch {
  }
  const c = () => {
    try {
      sessionStorage.setItem(fn, JSON.stringify(n.snapshot()));
    } catch {
    }
  }, s = () => {
    const f = t("node-search").value.trim().toLowerCase();
    return r.filter((u) => !f || [u.name, u.displayName, ...u.terminals.map((h) => h.component + "." + h.pin)].some((h) => h.toLowerCase().includes(f)));
  };
  function l() {
    const f = s(), u = f.filter((h) => i.has(h.name)).length;
    t("node-count").textContent = `${f.length} / ${r.length} nodes · ${i.size} selected`, t("node-all").checked = !!f.length && u === f.length, t("node-all").indeterminate = u > 0 && u < f.length, t("node-auto").checked = n.auto;
    for (const h of ["node-apply", "node-clear"]) t(h).disabled = !a || !i.size;
    t("node-all").disabled = !a || !f.length;
  }
  function o() {
    t("nets").replaceChildren(...s().map((f) => {
      const u = document.createElement("tr");
      u.dataset.node = f.name;
      const h = document.createElement("td"), p = document.createElement("input");
      p.type = "checkbox", p.checked = i.has(f.name), p.disabled = !a, p.setAttribute("aria-label", "Select node " + f.displayName), p.onchange = () => {
        p.checked ? i.add(f.name) : i.delete(f.name), l();
      }, h.append(p);
      const b = document.createElement("td");
      b.textContent = f.displayName;
      const m = document.createElement("td"), y = document.createElement("input");
      y.type = "color", y.value = n.color(f.name), y.disabled = !a, y.setAttribute("aria-label", "Wire color for " + f.displayName), y.onchange = () => {
        n.set([f.name], y.value), d();
      }, m.append(y);
      const k = document.createElement("td");
      return k.textContent = f.terminals.map((N) => N.component + "." + N.pin).join(", "), u.append(h, b, m, k), u;
    })), l();
  }
  function d() {
    for (const f of r) n.color(f.name);
    o(), c(), e(n, r);
  }
  t("node-search").oninput = o, t("node-all").onchange = () => {
    for (const f of s()) t("node-all").checked ? i.add(f.name) : i.delete(f.name);
    o();
  }, t("node-auto").onchange = () => {
    n.auto = t("node-auto").checked, d();
  }, t("node-apply").onclick = () => {
    n.set(i, t("node-color").value), d();
  }, t("node-clear").onclick = () => {
    n.set(i, Kt), d();
  }, t("node-reset").onclick = () => {
    n.reset(), d();
  };
  function g(f) {
    a = f;
    for (const u of t("node-panel").querySelectorAll("input,button")) u.disabled = !a;
    l();
  }
  return { snapshot: () => n.snapshot(), restore(f) {
    n.restore(f), i.clear(), d();
  }, setCircuit(f, u, h = !1) {
    const p = n.sourceId;
    h ? n.sourceId = Tn(u) : n.setSource(u), p !== n.sourceId && i.clear(), r = Object.values(f?.nodes || {});
    const b = new Set(r.map((m) => m.name));
    for (const m of i) b.has(m) || i.delete(m);
    for (const m of r) n.color(m.name);
    a = !!f, o(), g(a), c(), e(n, r);
  }, setEnabled: g };
}
function Wo(t) {
  const e = (P) => t.querySelector("#spice-" + P), n = new AbortController(), i = n.signal, r = { editor: e("editor-panel"), details: e("details-panel"), info: e("info-panel") }, a = Object.fromEntries(Object.keys(r).map((P) => [P, t.querySelector(`[data-window-handle="${P}"]`)])), c = { editor: !0, details: !0, info: !0 }, s = { editor: !0, details: !0, info: !0 }, l = [], o = { editor: {}, details: {}, info: {} }, d = [];
  let g = !1, f = !1, u = null, h = null, p = null, b = null;
  function m(P, F) {
    s[P] = F, r[P].dataset.pinned = String(F);
    const J = e("pin-" + P), X = { editor: "netlist", details: "details", info: "messages" }[P], ie = P === "info" ? "bottom edge" : P === "details" ? "lower left" : "left edge", se = F ? `Unpin ${X} from ${ie}` : `Pin ${X} to ${ie}`;
    if (J.setAttribute("aria-pressed", String(F)), J.setAttribute("aria-label", se), J.title = se, F) for (const oe of ["left", "top", "right", "bottom", "width", "height"]) r[P].style.removeProperty(oe);
    g && requestAnimationFrame(S);
  }
  for (const P of Object.keys(r)) m(P, !0);
  const y = () => t.dispatchEvent(new CustomEvent("spice:workspacechange", { detail: { fullscreen: g, panels: { ...c } } })), k = (P, F, J, X = {}) => P.addEventListener(F, J, { ...X, signal: i });
  function N(P, F) {
    c[P] = F, r[P].hidden = g && !F, requestAnimationFrame(S), y();
  }
  function M(P, F = e("details-content")) {
    const J = document.createComment("workspace return");
    P.before(J), l.push({ node: P, anchor: J }), F === e("details-content") ? F.prepend(P) : F.append(P);
  }
  function C(P) {
    const F = P.getBoundingClientRect(), J = t.getBoundingClientRect();
    return { x: F.left - J.left, y: F.top - J.top, w: F.width, h: F.height, width: J.width, height: J.height };
  }
  function A(P, F, J) {
    const X = C(P), ie = parseFloat(getComputedStyle(t).getPropertyValue("--spice-window-top")) || 100, se = Math.max(8, Math.min(F, X.width - X.w - 8)), oe = Math.max(8, Math.min(ie, X.height - X.h - 8)), Te = Math.max(oe, Math.min(J, X.height - X.h - 8));
    P.style.left = Math.round(se) + "px", P.style.top = Math.round(Te) + "px", P.style.right = "auto", P.style.bottom = "auto";
  }
  function L() {
    if (!g || !s.info || r.info.hidden) return;
    const P = t.getBoundingClientRect(), F = P.width <= 600 ? 8 : 12, J = P.width <= 600 ? F : Math.max(F, ...["editor", "details"].filter((se) => s[se] && !r[se].hidden).map((se) => r[se].getBoundingClientRect().right - P.left + 12)), X = Math.min(J, Math.max(F, P.width - 160 - F)), ie = r.info;
    for (const [se, oe] of Object.entries({ left: Math.round(X) + "px", right: F + "px", width: "auto" })) ie.style[se] !== oe && (ie.style[se] = oe);
  }
  function S() {
    if (g) {
      L();
      for (const [P, F] of Object.entries(r)) if (!F.hidden && !s[P]) {
        const J = C(F);
        A(F, J.x, J.y);
      }
    }
  }
  function v() {
    for (const P of Object.values(r))
      for (const F of ["left", "top", "right", "bottom", "width", "height", "z-index"]) P.style.removeProperty(F);
    for (const P of Object.keys(r))
      m(P, !0), N(P, !0);
    requestAnimationFrame(S);
  }
  function V() {
    if (g) return;
    g = !0, u = document.activeElement, h = { x: window.scrollX, y: window.scrollY, html: document.documentElement.style.overflow, body: document.body.style.overflow }, b = document.createComment("workspace mount"), t.before(b), document.body.append(t);
    for (const F of document.body.children) F !== t && (d.push({ node: F, inert: F.inert }), F.inert = !0);
    document.documentElement.style.overflow = "hidden", document.body.style.overflow = "hidden", t.classList.add("spice-is-fullscreen"), e("fullscreen").setAttribute("aria-pressed", "true");
    for (const F of Object.keys(r))
      o[F].base = r[F].style.cssText, o[F].floating && (r[F].style.cssText = o[F].floating), r[F].setAttribute("role", "dialog"), r[F].setAttribute("aria-modal", "false"), r[F].setAttribute("aria-labelledby", "spice-" + F + "-title"), a[F].tabIndex = 0, a[F].title = "Drag to move; arrow keys move the window", N(F, c[F]);
    for (const F of ["selection-actions", "selection", "hierarchy-panel"]) M(e(F));
    const P = e("workspace-strip");
    for (const F of ["hierarchy-bar", "canvas-toolbar", "edit-toolbar"]) {
      if (P.childElementCount) {
        const J = document.createElement("span");
        J.className = "spice-tool-divider", J.setAttribute("role", "separator"), J.setAttribute("aria-orientation", "vertical"), P.append(J);
      }
      M(F === "hierarchy-bar" ? t.querySelector(".spice-hierarchy-bar") : e(F), P);
    }
    M(e("generate"), e("workspace-bar")), e("workspace-bar").insertBefore(e("generate"), e("workspace-fixed-divider")), requestAnimationFrame(S), e("exit-fullscreen").focus({ preventScroll: !0 }), y();
  }
  function K() {
    if (g) {
      g = !1, p = null, t.classList.remove("spice-is-fullscreen"), t.removeAttribute("data-native-fullscreen"), e("fullscreen").setAttribute("aria-pressed", "false");
      for (const { node: P, anchor: F } of l.splice(0))
        F.before(P), F.remove();
      e("workspace-strip").replaceChildren();
      for (const P of Object.keys(r)) {
        o[P].floating = r[P].style.cssText, r[P].style.cssText = o[P].base, r[P].hidden = !1;
        for (const F of ["role", "aria-modal", "aria-labelledby"]) r[P].removeAttribute(F);
        a[P].removeAttribute("tabindex"), a[P].removeAttribute("title");
      }
      b && (b.before(t), b.remove(), b = null);
      for (const { node: P, inert: F } of d.splice(0)) P.inert = F;
      h && (document.documentElement.style.overflow = h.html, document.body.style.overflow = h.body, window.scrollTo(h.x, h.y)), u?.focus?.({ preventScroll: !0 }), y();
    }
  }
  async function $() {
    V(), t.dataset.nativeFullscreen = "false";
  }
  async function Y() {
    if (f = !1, document.fullscreenElement === t)
      try {
        await document.exitFullscreen();
      } catch {
        f = !0;
        return;
      }
    K();
  }
  k(e("fullscreen"), "click", () => g ? Y() : $()), k(e("exit-fullscreen"), "click", Y), k(e("reset-windows"), "click", v);
  for (const P of Object.keys(r)) {
    k(e("pin-" + P), "click", () => {
      const X = C(r[P]);
      m(P, !s[P]), s[P] || (r[P].style.width = X.w + "px", r[P].style.height = X.h + "px", A(r[P], X.x, X.y)), y();
    }), k(e("close-" + P), "click", () => {
      N(P, !1), e("reset-windows").focus({ preventScroll: !0 });
    }), k(r[P], "pointerdown", () => {
      if (g) {
        for (const X of Object.values(r)) X.style.zIndex = "20";
        r[P].style.zIndex = "30";
      }
    }, { capture: !0 });
    const F = a[P];
    k(F, "pointerdown", (X) => {
      if (!g || X.button !== 0 || X.target.closest("button,input,select,textarea,a,label")) return;
      X.preventDefault();
      const ie = C(r[P]);
      m(P, !1), r[P].style.width = ie.w + "px", r[P].style.height = ie.h + "px", A(r[P], ie.x, ie.y), p = { id: P, pointer: X.pointerId, x: X.clientX, y: X.clientY, left: ie.x, top: ie.y }, F.setPointerCapture(X.pointerId);
    }), k(F, "pointermove", (X) => {
      p?.id === P && p.pointer === X.pointerId && A(r[P], p.left + X.clientX - p.x, p.top + X.clientY - p.y);
    });
    const J = () => {
      p = null;
    };
    k(F, "pointerup", J), k(F, "pointercancel", J), k(F, "lostpointercapture", J), k(F, "keydown", (X) => {
      if (!g || X.target !== F || !X.key.startsWith("Arrow")) return;
      X.preventDefault();
      const ie = C(r[P]), se = X.shiftKey ? 32 : 8;
      m(P, !1), r[P].style.width = ie.w + "px", r[P].style.height = ie.h + "px", A(r[P], ie.x + ({ ArrowLeft: -se, ArrowRight: se }[X.key] || 0), ie.y + ({ ArrowUp: -se, ArrowDown: se }[X.key] || 0));
    });
  }
  k(document, "fullscreenchange", () => {
    g && f && document.fullscreenElement !== t && (f = !1, K());
  }), k(document, "keydown", (P) => {
    g && P.altKey && P.key === "Escape" && (P.preventDefault(), P.stopImmediatePropagation(), Y());
  }, { capture: !0 }), k(window, "resize", S);
  const te = new ResizeObserver(S);
  for (const P of Object.values(r)) te.observe(P);
  return { enter: $, exit: Y, showPanel: N, reset: v, destroy() {
    Y(), n.abort(), te.disconnect();
  } };
}
const Tt = (t) => !t.decoration || t.selectable === !0;
function pn(t, e, n) {
  const i = Math.min(e.x, n.x), r = Math.max(e.x, n.x), a = Math.min(e.y, n.y), c = Math.max(e.y, n.y), s = n.x < e.x, l = 1e-3;
  return t.filter((o) => Tt(o) && (s ? o.x <= r + l && o.x + o.width >= i - l && o.y <= c + l && o.y + o.height >= a - l : o.x >= i - l && o.x + o.width <= r + l && o.y >= a - l && o.y + o.height <= c + l)).map((o) => o.id);
}
function Xo(t, e, n, i) {
  const r = new Set(e), a = t.filter((b) => r.has(b.id) && Tt(b)), c = n.startsWith("space-");
  if (a.length < (c ? 3 : 2)) throw Error(c ? "Select at least three components." : "Select at least two components.");
  const s = ["left", "right", "center-x", "space-x"].includes(n), l = ["top", "bottom", "center-y", "space-y"].includes(n);
  if (!s && !l) throw Error("Unknown arrangement.");
  const o = s ? "x" : "y", d = s ? "width" : "height", g = Math.min(...a.map((b) => b[o])), f = Math.max(...a.map((b) => b[o] + b[d])), u = /* @__PURE__ */ new Map();
  if (c) {
    const b = [...a].sort((M, C) => M[o] - C[o] || M.id.localeCompare(C.id)), m = b.at(-1), y = m[o] + m[d] - b[0][o], k = (y - b.reduce((M, C) => M + C[d], 0)) / (a.length - 1);
    if (k < -1e-3) throw Error("Not enough space for non-overlapping equal gaps. Move the outer components farther apart.");
    let N = b[0][o];
    for (const M of b)
      u.set(M.id, N), N += M[d] + k;
  } else for (const b of a) u.set(b.id, ["left", "top"].includes(n) ? g : ["right", "bottom"].includes(n) ? f - b[d] : (g + f - b[d]) / 2);
  let h = !1;
  return { moves: a.map((b) => {
    const m = u.get(b.id) - b[o], y = Math.round(m / i) * i;
    return Math.abs(y - m) > 1e-3 && (h = !0), { id: b.id, dx: s ? y : 0, dy: l ? y : 0 };
  }), rounded: h };
}
const $o = (t) => "@manual-group/" + t;
function qt(t, e = []) {
  const n = new Set(t);
  for (const i of e) if (i.members.some((r) => n.has(r))) for (const r of i.members) n.add(r);
  return n;
}
function Et(t, e = []) {
  const n = new Set(t);
  return e.find((i) => i.members.length === n.size && i.members.every((r) => n.has(r)));
}
function Ge(t, e = []) {
  const n = new Map(t.map((a) => [a.id, a])), i = new Set(e.flatMap((a) => a.members)), r = t.filter((a) => !i.has(a.id)).map((a) => ({ ...a, members: [a.id] }));
  for (const a of e) {
    const c = a.members.map((o) => n.get(o));
    if (c.some((o) => !o)) throw Error("Unknown manual group member.");
    const s = Math.min(...c.map((o) => o.x)), l = Math.min(...c.map((o) => o.y));
    r.push({ id: $o(a.id), groupId: a.id, members: [...a.members], x: s, y: l, width: Math.max(...c.map((o) => o.x + o.width)) - s, height: Math.max(...c.map((o) => o.y + o.height)) - l, ports: [] });
  }
  return r;
}
function nt(t, e = []) {
  if (!e.length) return !1;
  const n = Ge(t, e);
  return n.some((i, r) => n.slice(r + 1).some((a) => (i.groupId || a.groupId) && i.x < a.x + a.width - 1e-3 && i.x + i.width > a.x + 1e-3 && i.y < a.y + a.height - 1e-3 && i.y + i.height > a.y + 1e-3));
}
function Ln(t, e) {
  if (t === void 0) return;
  if (!Array.isArray(t) || t.length > 5e3) throw Error("Invalid project: invalid manual groups.");
  const n = /* @__PURE__ */ new Set(), i = /* @__PURE__ */ new Set(), r = new Map(e.map((a) => [a.id, a]));
  for (const a of t) {
    if (!a || typeof a.id != "string" || !/^[a-zA-Z0-9_-]{1,100}$/.test(a.id) || n.has(a.id) || !Array.isArray(a.members) || a.members.length < 2) throw Error("Invalid project: invalid manual group identity.");
    n.add(a.id);
    for (const c of a.members) {
      const s = r.get(c);
      if (!s || !Tt(s) || i.has(c)) throw Error("Invalid project: missing or duplicate manual group member.");
      i.add(c);
    }
  }
}
const ce = 1e-3, ue = (t) => Math.round(t.x * 1e3) + "," + Math.round(t.y * 1e3), be = (t, e) => Math.abs(t - e) < ce, Ce = (t, e) => be(e.a.x, e.b.x) ? be(t.x, e.a.x) && t.y >= Math.min(e.a.y, e.b.y) - ce && t.y <= Math.max(e.a.y, e.b.y) + ce : be(t.y, e.a.y) && t.x >= Math.min(e.a.x, e.b.x) - ce && t.x <= Math.max(e.a.x, e.b.x) + ce, Ko = (t) => Math.abs(t.a.x - t.b.x) + Math.abs(t.a.y - t.b.y), Yo = (t, e) => Math.max(t.a.x, t.b.x) > e.x + ce && Math.min(t.a.x, t.b.x) < e.x + e.width - ce && Math.max(t.a.y, t.b.y) > e.y + ce && Math.min(t.a.y, t.b.y) < e.y + e.height - ce;
function Dt(t) {
  const e = [];
  for (const n of t)
    if (!(e.length && ue(e.at(-1)) === ue(n))) {
      for (; e.length > 1 && (be(e.at(-2).x, e.at(-1).x) && be(e.at(-1).x, n.x) || be(e.at(-2).y, e.at(-1).y) && be(e.at(-1).y, n.y)); ) e.pop();
      e.push({ ...n });
    }
  return e;
}
class wt {
  constructor(e, { step: n = 8, segments: i = e.segments } = {}) {
    this.step = n, this.components = structuredClone(e.components), this.segments = structuredClone(i), this.seed = structuredClone(this.segments), this.initial = JSON.stringify(this.components), this.base = { width: e.width, height: e.height }, this.undoStack = [], this.redoStack = [], this.cache = null;
  }
  pins() {
    return this.pinCache || (this.pinCache = this.components.flatMap((e) => e.ports.map((n) => ({ ...n, owner: e.id, id: e.id + "." + n.pin }))));
  }
  snapshot() {
    return structuredClone({ components: this.components, segments: this.segments, ...this.labelOverrides?.length ? { labelOverrides: this.labelOverrides } : {}, ...this.manualGroups?.length ? { manualGroups: this.manualGroups } : {} });
  }
  restore(e) {
    this.components = structuredClone(e.components), this.segments = structuredClone(e.segments), this.labelOverrides = structuredClone(e.labelOverrides || []), this.manualGroups = structuredClone(e.manualGroups || []), this.cache = null, this.pinCache = null;
  }
  remember(e = this.snapshot()) {
    this.undoStack.push(e), this.undoStack.length > 60 && this.undoStack.shift(), this.redoStack = [], this.cache = null, this.pinCache = null;
  }
  undo() {
    this.undoStack.length && (this.redoStack.push(this.snapshot()), this.restore(this.undoStack.pop()));
  }
  redo() {
    this.redoStack.length && (this.undoStack.push(this.snapshot()), this.restore(this.redoStack.pop()));
  }
  clear() {
    this.remember(), this.segments = [];
  }
  remove(e) {
    this.segments[e] && (this.remember(), this.segments.splice(e, 1));
  }
  onGrid(e) {
    return be(e.x / this.step, Math.round(e.x / this.step)) && be(e.y / this.step, Math.round(e.y / this.step));
  }
  snap(e) {
    return { x: Math.round(e.x / this.step) * this.step, y: Math.round(e.y / this.step) * this.step };
  }
  validSegment(e, n) {
    if (!this.onGrid(e.a) || !this.onGrid(e.b) || !be(e.a.x, e.b.x) && !be(e.a.y, e.b.y)) return !1;
    const i = this.pins();
    if (i.some((r) => r.bit !== n && Ce(r, e)) || this.segments.some((r) => r.bit !== n && (Ce(e.a, r) || Ce(e.b, r) || Ce(r.a, e) || Ce(r.b, e)))) return !1;
    for (const r of this.components) if (Yo(e, r) && !i.filter((c) => c.owner === r.id && c.bit === n).some((c) => c.side === "NORTH" ? be(e.a.x, c.x) && be(e.b.x, c.x) && Math.max(e.a.y, e.b.y) <= c.y + ce : c.side === "SOUTH" ? be(e.a.x, c.x) && be(e.b.x, c.x) && Math.min(e.a.y, e.b.y) >= c.y - ce : c.side === "WEST" ? be(e.a.y, c.y) && be(e.b.y, c.y) && Math.max(e.a.x, e.b.x) <= c.x + ce : c.side === "EAST" ? be(e.a.y, c.y) && be(e.b.y, c.y) && Math.min(e.a.x, e.b.x) >= c.x - ce : !1))
      return !1;
    return !0;
  }
  addPath(e, n) {
    const i = Dt(n), r = i.slice(1).map((a, c) => ({ bit: e, a: i[c], b: a })).filter((a) => Ko(a) > ce);
    if (!r.length) return !1;
    if (r.some((a) => !this.validSegment(a, e))) throw Error("Route blocked by a component or another node.");
    return this.remember(), this.segments.push(...r), !0;
  }
  move(e, n, i) {
    if (this.manualGroups?.length) return this.moveMany([{ id: e, dx: n, dy: i }]);
    if (n = Math.round(n / this.step) * this.step, i = Math.round(i / this.step) * this.step, !n && !i) return;
    const r = this.snapshot(), a = this.components.find((l) => l.id === e);
    if (!a) return;
    const c = a.ports.map((l) => ({ ...l }));
    this.segments = this.segments.filter((l) => !c.some((o) => o.bit === l.bit && (ue(o) === ue(l.a) || ue(o) === ue(l.b)))), a.x += n, a.y += i;
    for (const l of a.ports)
      l.x += n, l.y += i;
    if (this.pinCache = null, this.components.some((l) => l !== a && a.x < l.x + l.width - ce && a.x + a.width > l.x + ce && a.y < l.y + l.height - ce && a.y + a.height > l.y + ce) || this.segments.some((l) => !this.validSegment(l, l.bit)) || a.ports.some((l) => this.pins().some((o) => o.owner !== e && o.bit !== l.bit && ue(o) === ue(l))))
      throw this.restore(r), Error("Drop blocked: a component or another node occupies that position.");
    this.remember(r);
  }
  moveMany(e) {
    const n = new Map(e.map((o) => [o.id, { ...o }]));
    for (const o of this.manualGroups || []) {
      const d = o.members.map((f) => n.get(f)).filter(Boolean);
      if (!d.length) continue;
      const g = d[0];
      if (d.some((f) => f.dx !== g.dx || f.dy !== g.dy)) throw Error("Grouped components must move together.");
      for (const f of o.members) n.set(f, { id: f, dx: g.dx, dy: g.dy });
    }
    e = [...n.values()];
    const i = new Map(e.map((o) => [o.id, { dx: Math.round(o.dx / this.step) * this.step, dy: Math.round(o.dy / this.step) * this.step }]).filter(([, o]) => o.dx || o.dy)), r = this.components.filter((o) => i.has(o.id));
    if (!r.length) return !1;
    const a = this.snapshot(), c = r.flatMap((o) => o.ports);
    this.segments = this.segments.filter((o) => !c.some((d) => d.bit === o.bit && Ce(d, o)));
    for (const o of r) {
      const d = i.get(o.id);
      o.x += d.dx, o.y += d.dy;
      for (const g of o.ports)
        g.x += d.dx, g.y += d.dy;
    }
    this.pinCache = null, this.cache = null;
    const s = this.pins();
    if (r.some((o) => this.components.some((d) => d !== o && o.x < d.x + d.width - ce && o.x + o.width > d.x + ce && o.y < d.y + d.height - ce && o.y + o.height > d.y + ce)) || nt(this.components, this.manualGroups) || s.some((o) => !this.onGrid(o) || s.some((d) => d.owner !== o.owner && d.bit !== o.bit && ue(d) === ue(o))) || this.segments.some((o) => !this.validSegment(o, o.bit)))
      throw this.restore(a), Error("Arrangement blocked: a component, manual group or another node occupies the target position.");
    return this.remember(a), !0;
  }
  transform(e, n) {
    const i = this.manualGroups?.find((u) => u.members.includes(e));
    if (i) return this.transformGroup(i.id, n);
    const r = this.components.find((u) => u.id === e);
    if (!r) return;
    const a = this.snapshot(), c = r.width, s = r.height, l = n === "rotate" ? [0, 1, -1, 0, s, 0] : n === "mirror-x" ? [1, 0, 0, -1, 0, s] : n === "mirror-y" ? [-1, 0, 0, 1, c, 0] : null;
    if (!l) throw Error("Unknown transform.");
    const o = r.ports.map((u) => ({ ...u })), d = (u) => ({ x: l[0] * u.x + l[2] * u.y + l[4], y: l[1] * u.x + l[3] * u.y + l[5] });
    this.segments = this.segments.filter((u) => !o.some((h) => h.bit === u.bit && (ue(h) === ue(u.a) || ue(h) === ue(u.b))));
    const g = n === "rotate" ? { NORTH: "EAST", EAST: "SOUTH", SOUTH: "WEST", WEST: "NORTH" } : n === "mirror-x" ? { NORTH: "SOUTH", SOUTH: "NORTH" } : { EAST: "WEST", WEST: "EAST" };
    for (const u of r.ports) {
      const h = d({ x: u.x - r.x, y: u.y - r.y });
      u.x = r.x + h.x, u.y = r.y + h.y, u.side = g[u.side] || u.side;
    }
    const f = r.editorMatrix || [1, 0, 0, 1, 0, 0];
    if (r.editorMatrix = [l[0] * f[0] + l[2] * f[1], l[1] * f[0] + l[3] * f[1], l[0] * f[2] + l[2] * f[3], l[1] * f[2] + l[3] * f[3], l[0] * f[4] + l[2] * f[5] + l[4], l[1] * f[4] + l[3] * f[5] + l[5]], n === "rotate" && (r.width = s, r.height = c), this.pinCache = null, nt(this.components, this.manualGroups) || r.ports.some((u) => !this.onGrid(u)) || this.components.some((u) => u !== r && r.x < u.x + u.width - ce && r.x + r.width > u.x + ce && r.y < u.y + u.height - ce && r.y + r.height > u.y + ce) || this.segments.some((u) => !this.validSegment(u, u.bit)) || r.ports.some((u) => this.pins().some((h) => h.owner !== e && h.bit !== u.bit && ue(h) === ue(u))))
      throw this.restore(a), Error("Transform blocked: a component or wire occupies that position.");
    this.remember(a);
  }
  group(e) {
    const n = [...qt(e, this.manualGroups)], i = (this.manualGroups || []).filter((c) => !c.members.some((s) => n.includes(s)));
    if (n.length < 2) throw Error("Select at least two components to group.");
    let r = 1;
    for (; i.some((c) => c.id === "g" + r); ) r++;
    const a = { id: "g" + r, members: n };
    if (i.push(a), Ln(i, this.components), nt(this.components, i)) throw Error("Group box overlaps an unselected component or another group. Include it in the selection or move it away.");
    return this.remember(), this.manualGroups = i, a;
  }
  ungroup(e) {
    const n = new Set(e), i = (this.manualGroups || []).filter((r) => !r.members.some((a) => n.has(a)));
    return i.length === (this.manualGroups || []).length ? !1 : (this.remember(), this.manualGroups = i, !0);
  }
  transformGroup(e, n) {
    const i = this.manualGroups?.find((u) => u.id === e);
    if (!i) return;
    const r = Ge(this.components, [i]).find((u) => u.groupId === e), a = n === "rotate" ? [0, 1, -1, 0, r.height, 0] : n === "mirror-x" ? [1, 0, 0, -1, 0, r.height] : n === "mirror-y" ? [-1, 0, 0, 1, r.width, 0] : null;
    if (!a) throw Error("Unknown group transform.");
    const c = this.snapshot(), s = this.components.filter((u) => i.members.includes(u.id)), l = s.flatMap((u) => u.ports);
    this.segments = this.segments.filter((u) => !l.some((h) => h.bit === u.bit && Ce(h, u)));
    const o = (u) => ({ x: r.x + a[0] * (u.x - r.x) + a[2] * (u.y - r.y) + a[4], y: r.y + a[1] * (u.x - r.x) + a[3] * (u.y - r.y) + a[5] }), d = n === "rotate" ? { NORTH: "EAST", EAST: "SOUTH", SOUTH: "WEST", WEST: "NORTH" } : n === "mirror-x" ? { NORTH: "SOUTH", SOUTH: "NORTH" } : { EAST: "WEST", WEST: "EAST" };
    for (const u of s) {
      const h = u.width, p = u.height, b = [o(u), o({ x: u.x + h, y: u.y + p })], m = Math.min(...b.map((M) => M.x)), y = Math.min(...b.map((M) => M.y)), k = o(u), N = u.editorMatrix || [1, 0, 0, 1, 0, 0];
      u.editorMatrix = [a[0] * N[0] + a[2] * N[1], a[1] * N[0] + a[3] * N[1], a[0] * N[2] + a[2] * N[3], a[1] * N[2] + a[3] * N[3], a[0] * N[4] + a[2] * N[5] + k.x - m, a[1] * N[4] + a[3] * N[5] + k.y - y];
      for (const M of u.ports) {
        const C = o(M);
        M.x = C.x, M.y = C.y, M.side = d[M.side] || M.side;
      }
      u.x = m, u.y = y, n === "rotate" && (u.width = p, u.height = h);
    }
    this.pinCache = null, this.cache = null;
    const g = this.pins();
    if (s.some((u) => this.components.some((h) => h !== u && u.x < h.x + h.width - ce && u.x + u.width > h.x + ce && u.y < h.y + h.height - ce && u.y + u.height > h.y + ce)) || nt(this.components, this.manualGroups) || g.some((u) => !this.onGrid(u) || g.some((h) => h.bit !== u.bit && ue(h) === ue(u))) || this.segments.some((u) => !this.validSegment(u, u.bit)))
      throw this.restore(c), Error("Group transform blocked by a component, wire or another node.");
    this.remember(c);
  }
  connectivity() {
    if (this.cache) return this.cache;
    const e = /* @__PURE__ */ new Map();
    for (const i of this.pins())
      e.has(i.bit) || e.set(i.bit, { pins: [], segments: [] }), e.get(i.bit).pins.push(i);
    for (const i of this.segments)
      e.has(i.bit) || e.set(i.bit, { pins: [], segments: [] }), e.get(i.bit).segments.push(i);
    const n = [];
    for (const [i, r] of e) {
      const a = /* @__PURE__ */ new Map(), c = (d) => {
        a.has(ue(d)) || a.set(ue(d), d);
      };
      r.pins.forEach(c);
      for (const d of r.segments)
        c(d.a), c(d.b);
      for (let d = 0; d < r.segments.length; d++) for (let g = d + 1; g < r.segments.length; g++) {
        const f = r.segments[d], u = r.segments[g];
        if (be(f.a.x, f.b.x) === be(u.a.x, u.b.x)) continue;
        const h = be(f.a.x, f.b.x) ? f : u, p = h === f ? u : f, b = { x: h.a.x, y: p.a.y };
        Ce(b, h) && Ce(b, p) && c(b);
      }
      const s = new Map([...a.keys()].map((d) => [d, d])), l = (d) => {
        let g = d;
        for (; s.get(g) !== g; ) g = s.get(g);
        for (; d !== g; ) {
          const f = s.get(d);
          s.set(d, g), d = f;
        }
        return g;
      };
      for (const d of r.segments) {
        const g = [...a.values()].filter((f) => Ce(f, d));
        for (const f of g.slice(1)) s.set(l(ue(f)), l(ue(g[0])));
      }
      const o = /* @__PURE__ */ new Map();
      for (const d of r.pins) {
        const g = l(ue(d));
        o.has(g) || o.set(g, { pins: [], points: [] }), o.get(g).pins.push(d);
      }
      for (const d of a.values()) {
        const g = l(ue(d));
        o.has(g) && o.get(g).points.push(d);
      }
      n.push({ bit: i, islands: [...o.values()], points: [...a.values()], segments: r.segments });
    }
    return this.cache = n, n;
  }
  airwires() {
    const e = [];
    for (const { bit: n, islands: i } of this.connectivity()) {
      if (i.length < 2) continue;
      const r = /* @__PURE__ */ new Set([0]);
      for (; r.size < i.length; ) {
        let a;
        for (const c of r) for (let s = 0; s < i.length; s++) if (!r.has(s)) for (const l of i[c].points) for (const o of i[s].points) {
          const d = (l.x - o.x) ** 2 + (l.y - o.y) ** 2;
          (!a || d < a.d) && (a = { bit: n, a: l, b: o, d, j: s });
        }
        e.push(a), r.add(a.j);
      }
    }
    return e;
  }
  bounds() {
    const e = [-20, this.base.width + 20], n = [-20, this.base.height + 20];
    for (const a of this.components)
      e.push(a.x - 20, a.x + a.width + 20), n.push(a.y - 20, a.y + a.height + 20);
    for (const a of this.segments)
      e.push(a.a.x - 20, a.b.x + 20), n.push(a.a.y - 20, a.b.y + 20);
    const i = Math.min(...e), r = Math.min(...n);
    return { x: i, y: r, w: Math.max(...e) - i, h: Math.max(...n) - r };
  }
  drawing() {
    const e = this.bounds();
    return { version: 1, width: e.w, height: e.h, components: structuredClone(this.components.filter((n) => !n.decoration)), segments: structuredClone(this.segments), ...this.labelOverrides?.length ? { labelOverrides: structuredClone(this.labelOverrides) } : {}, ...this.manualGroups?.length ? { manualGroups: structuredClone(this.manualGroups) } : {} };
  }
  findPath(e, n, i) {
    if (!this.onGrid(n) || !this.onGrid(i)) return null;
    const r = (M) => M.slice(1).every((C, A) => this.validSegment({ a: M[A], b: C }, e));
    for (const M of [[n, i], [n, { x: i.x, y: n.y }, i], [n, { x: n.x, y: i.y }, i]]) {
      const C = Dt(M);
      if (r(C)) return C;
    }
    const a = this.step, c = this.bounds(), s = Math.floor(Math.min(c.x, n.x, i.x) / a) - 5, l = Math.ceil(Math.max(c.x + c.w, n.x, i.x) / a) + 5, o = Math.floor(Math.min(c.y, n.y, i.y) / a) - 5, d = Math.ceil(Math.max(c.y + c.h, n.y, i.y) / a) + 5, g = { x: n.x / a, y: n.y / a, dir: -1, cost: 0, key: n.x / a + "," + n.y / a + ",-1" }, f = [g], u = /* @__PURE__ */ new Map([[g.key, 0]]), h = /* @__PURE__ */ new Map(), p = /* @__PURE__ */ new Map([[g.key, g]]), b = [[1, 0], [-1, 0], [0, 1], [0, -1]], m = (M) => Math.abs(M.x - i.x / a) + Math.abs(M.y - i.y / a);
    let y = null, k = 0;
    for (; f.length && k++ < 3e4; ) {
      let M = 0;
      for (let A = 1; A < f.length; A++) f[A].cost + m(f[A]) < f[M].cost + m(f[M]) && (M = A);
      const C = f.splice(M, 1)[0];
      if (C.cost === u.get(C.key)) {
        if (C.x === i.x / a && C.y === i.y / a) {
          y = C;
          break;
        }
        for (let A = 0; A < 4; A++) {
          const L = C.x + b[A][0], S = C.y + b[A][1];
          if (L < s || L > l || S < o || S > d) continue;
          const v = { x: L, y: S, dir: A, key: L + "," + S + "," + A, cost: C.cost + 1 + (C.dir !== -1 && C.dir !== A ? 3 : 0) };
          v.cost >= (u.get(v.key) ?? 1 / 0) || !this.validSegment({ a: { x: C.x * a, y: C.y * a }, b: { x: L * a, y: S * a } }, e) || (u.set(v.key, v.cost), h.set(v.key, C.key), p.set(v.key, v), f.push(v));
        }
      }
    }
    if (!y) return null;
    const N = [];
    for (let M = y; M; M = p.get(h.get(M.key))) N.push({ x: M.x * a, y: M.y * a });
    return Dt(N.reverse());
  }
  async autoRoute(e = () => !1) {
    const n = this.snapshot();
    if (this.remember(n), !this.segments.length && JSON.stringify(this.components) === this.initial) {
      this.segments = structuredClone(this.seed), this.cache = null;
      return;
    }
    const i = /* @__PURE__ */ new Set();
    let r = 0;
    for (; !e() && r++ < Math.max(20, this.pins().length * 2); ) {
      const a = this.airwires().find((s) => !i.has(s.bit + ":" + ue(s.a) + ":" + ue(s.b)));
      if (!a) break;
      const c = this.findPath(a.bit, a.a, a.b);
      c ? (this.segments.push(...c.slice(1).map((s, l) => ({ bit: a.bit, a: c[l], b: s }))), this.cache = null) : i.add(a.bit + ":" + ue(a.a) + ":" + ue(a.b)), r % 3 === 0 && await new Promise((s) => setTimeout(s, 0));
    }
    this.redoStack = [];
  }
}
const Rn = ["rectangle", "rounded", "circle", "triangle"], Zo = [1, 0, 0, 1, 0, 0];
function Yt(t, e) {
  if (!e.blockShape) return t;
  const n = !!e.editorMatrix?.[1], i = n ? e.height : e.width, r = n ? e.width : e.height;
  if (!t.isBlock || !Rn.includes(e.blockShape) || [i, r].some((c) => c < 48 || c > 8192 || c % 4)) throw Error("Invalid block shape or size.");
  const a = t.ports.map((c) => ({ ...c }));
  for (const c of ["NORTH", "SOUTH", "WEST", "EAST"]) {
    const s = c === "WEST" || c === "EAST", l = s ? "y" : "x", o = s ? r : i, d = a.filter((g) => g.side === c).sort((g, f) => g[l] - f[l]);
    if (o < Math.min(s ? t.height : t.width, 16 * (d.length + 1))) throw Error("Block too small for its pins.");
    d.forEach((g, f) => {
      o !== (s ? t.height : t.width) && (g[l] = t[l] + 4 * Math.round(o * (f + 1) / (d.length + 1) / 4)), s ? g.x = t.x + (c === "WEST" ? 0 : i) : g.y = t.y + (c === "NORTH" ? 0 : r);
    });
  }
  return { ...t, width: i, height: r, ports: a, blockShape: e.blockShape };
}
function Jo(t, e) {
  const n = t.pins().filter((r) => r.owner !== e.id), i = [];
  for (const r of t.connectivity()) {
    const a = e.ports.filter((f) => f.bit === r.bit);
    if (!a.length) {
      i.push(...r.segments);
      continue;
    }
    const c = (f, u) => f.x === u.x && f.y === u.y, s = (f) => f.x + "," + f.y, l = [], o = /* @__PURE__ */ new Map();
    for (const f of r.segments) {
      const u = r.points.filter((h) => Ce(h, f)).sort((h, p) => h.x - p.x || h.y - p.y);
      for (let h = 1; h < u.length; h++) {
        const p = u[h - 1], b = u[h], m = { a: p, b, bit: f.bit, original: f };
        l.push(m);
        for (const y of [p, b])
          o.has(s(y)) || o.set(s(y), []), o.get(s(y)).push(m);
      }
    }
    const d = /* @__PURE__ */ new Set(), g = /* @__PURE__ */ new Set();
    for (const f of a) {
      let u = f, h;
      for (; !n.some((p) => p.bit === r.bit && c(p, u)); ) {
        const p = (o.get(s(u)) || []).filter((m) => m !== h);
        if (p.length !== 1) break;
        const b = p[0];
        if (h && h.a.x === h.b.x != (b.a.x === b.b.x)) break;
        d.add(b), g.add(b.original), h = b, u = c(b.a, u) ? b.b : b.a;
      }
    }
    for (const f of r.segments) g.has(f) || i.push(f);
    for (const f of l) if (g.has(f.original) && !d.has(f)) {
      const { a: u, b: h, bit: p } = f;
      i.push({ a: { x: u.x, y: u.y }, b: { x: h.x, y: h.y }, bit: p });
    }
  }
  return i;
}
function er(t, e, n, i, r) {
  const a = t.components.find((m) => m.id === n);
  if (!a || !e?.isBlock) throw Error("Select a subcircuit.");
  if ((a.blockShape || "rounded") === r && ["x", "y", "width", "height"].every((m) => i[m] === void 0 || a[m] === i[m])) return !1;
  const c = { ...a, ...i, blockShape: r }, s = Yt(e, c), [l, o, d, g] = a.editorMatrix || Zo, f = l < 0 || d < 0 ? c.width : 0, u = o < 0 || g < 0 ? c.height : 0;
  a.editorMatrix && (c.editorMatrix = [l, o, d, g, f, u]), c.ports = s.ports.map((m) => {
    const y = m.x - e.x, k = m.y - e.y;
    return { ...m, x: c.x + l * y + d * k + f, y: c.y + o * y + g * k + u, side: a.ports.find((N) => N.pin === m.pin).side };
  });
  const h = t.components.map((m) => m === a ? c : m), p = Jo(t, a), b = new wt({ components: h, segments: p }, { step: t.step });
  if (h.some((m) => m !== c && c.x < m.x + m.width && m.x < c.x + c.width && c.y < m.y + m.height && m.y < c.y + c.height) || nt(h, t.manualGroups) || p.some((m) => !b.validSegment(m, m.bit)) || c.ports.some((m) => !b.onGrid(m) || b.pins().some((y) => y.bit !== m.bit && y.x === m.x && y.y === m.y)))
    throw Error("Block resize blocked by a component, group or wire.");
  return t.remember(), t.components = h, t.segments = p, !0;
}
const tr = "http://www.w3.org/2000/svg";
function rt(t, e) {
  const n = document.createElementNS(tr, t);
  for (const [i, r] of Object.entries(e)) n.setAttribute(i, r);
  return n;
}
const nr = ['<rect x="3" y="4" width="18" height="16"/>', '<rect x="3" y="4" width="18" height="16" rx="5"/>', '<circle cx="12" cy="12" r="9"/>', '<path d="M5 3 21 12 5 21Z"/>'];
function or(t, e) {
  if (!e.blockShape) return;
  const n = e.width, i = e.height, r = n / 2, a = i / 2, c = r - 4, s = a - 4, [l, o] = e.editorMatrix || [1, 0], d = e.blockShape === "triangle", g = e.blockShape === "circle", f = Math.min(c, s), u = [[1, 0], [-1, 1], [-1, -1]].map(([b, m]) => [r + c * (l * b - o * m), a + s * (o * b + l * m)]), h = d ? rt("polygon", { points: u.map((b) => b.join(",")).join(" ") }) : g ? rt("circle", { cx: r, cy: a, r: f }) : rt("rect", { x: 4, y: 4, width: n - 8, height: i - 8, rx: e.blockShape === "rounded" ? 8 : 0 });
  h.setAttribute("class", "subckt-body"), t.querySelector(".subckt-body")?.remove(), t.prepend(h);
  const p = [...t.querySelectorAll("g")].filter((b) => b.hasAttribute("s:pid"));
  for (const b of e.ports) {
    const m = b.x - e.x, y = b.y - e.y, k = m - r, N = y - a, M = k / c, C = N / s, A = g ? f / Math.hypot(k, N) : d ? 1 / Math.max(-l * M - o * C, l * M + o * C + 2 * Math.abs(-o * M + l * C)) : 0, L = A ? r + A * k : Math.max(4, Math.min(n - 4, m)), S = A ? a + A * N : Math.max(4, Math.min(i - 4, y)), v = p.find(($) => $.getAttribute("s:pid") === b.pin), V = t.querySelector('[data-pin-lead="' + CSS.escape(b.pin) + '"]'), K = t.querySelector('[data-grid-pin-label="' + CSS.escape(b.pin) + '"]');
    if (v.setAttribute("s:x", m), v.setAttribute("s:y", y), v.setAttribute("s:position", { WEST: "left", EAST: "right", NORTH: "top", SOUTH: "bottom" }[b.side]), V.setAttribute("d", "M" + m + " " + y + " L" + L + " " + S), V.setAttribute("data-inner-x", L), V.setAttribute("data-inner-y", S), h.after(V), t.append(v), K) {
      K.style.paintOrder = "stroke", K.style.stroke = "#fff", K.style.strokeWidth = "2.5px";
      const $ = b.side === "WEST", Y = b.side === "EAST";
      K.setAttribute("x", $ ? 10 : Y ? n - 10 : m), K.setAttribute("y", $ || Y ? y - 4 : b.side === "NORTH" ? 17 : i - 9), K.setAttribute("text-anchor", $ ? "start" : Y ? "end" : "middle");
    }
  }
}
function rr(t, e, n, i, r, a) {
  const c = document.createElement("div");
  c.id = "spice-shape-menu", c.setAttribute("role", "toolbar"), c.setAttribute("aria-label", "Block shape"), c.hidden = !0, e("app").append(c);
  let s = null;
  const l = () => {
    c.hidden = !0;
  };
  function o(b, m) {
    const { scene: y, n: k, base: N } = n();
    if (l(), !!k) {
      try {
        er(y, N, k.id, b, m) && a("Symbol updated. Detached pin connections are shown as flywires.");
      } catch (M) {
        a(M.message, { severity: "warning" });
      }
      r();
    }
  }
  Rn.forEach((b, m) => {
    const y = document.createElement("button");
    y.type = "button", y.dataset.shape = b, y.title = ["Rectangle", "Rounded rectangle", "Circle", "Triangle"][m], y.setAttribute("aria-label", y.title), y.className = "spice-icon-button", y.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round">' + nr[m] + "</svg>", y.onclick = () => {
      o({}, b), t.focus({ preventScroll: !0 });
    }, c.append(y);
  });
  function d() {
    l(), s = null, delete t.dataset.isolating;
  }
  function g() {
    d();
    const { svg: b, n: m, active: y } = n();
    if (!b) return;
    for (const M of b.querySelectorAll("[data-block-active]")) M.removeAttribute("data-block-active");
    if (!y || !m) return;
    t.dataset.isolating = "true", b.getElementById("cell_" + m.id).dataset.blockActive = "true";
    const k = rt("g", { "data-editor-overlay": "true", "data-block-handles": "true", fill: "white", stroke: "#36775b" });
    k.append(rt("rect", { x: m.x, y: m.y, width: m.width, height: m.height, fill: "none", "stroke-dasharray": "4 3", "vector-effect": "non-scaling-stroke" }));
    const N = 10 / Math.hypot(b.getScreenCTM().a, b.getScreenCTM().b);
    for (const M of ["nw", "n", "ne", "e", "se", "s", "sw", "w"]) {
      const C = m.x + m.width * (M.includes("w") ? 0 : M.includes("e") ? 1 : 0.5), A = m.y + m.height * (M.includes("n") ? 0 : M.includes("s") ? 1 : 0.5);
      k.append(rt("rect", { x: C - N / 2, y: A - N / 2, width: N, height: N, "data-resize": M, "vector-effect": "non-scaling-stroke", style: "cursor:" + M + "-resize", "pointer-events": "all" }));
    }
    b.append(k);
  }
  const f = (b, m) => new DOMPoint(b.clientX, b.clientY).matrixTransform(m.getScreenCTM().inverse()), u = (b) => {
    b.preventDefault(), b.stopImmediatePropagation();
  };
  function h(b) {
    const { n: m } = n(), y = b.target.closest("[data-instance]")?.dataset.editorComponent;
    return !m && y ? i(y) : m && !y && !b.target.dataset.resize && i(""), y && y === n().n?.id;
  }
  t.addEventListener("pointerdown", (b) => {
    const { active: m, n: y, svg: k } = n();
    if (!m || b.shiftKey || b.button !== 0) return;
    u(b), l(), t.focus({ preventScroll: !0 });
    const N = b.target.dataset.resize;
    if (!N || !y) {
      h(b);
      return;
    }
    s = { dir: N, start: f(b, k), pointer: b.pointerId }, t.setPointerCapture(b.pointerId);
  }, !0), t.addEventListener("pointermove", (b) => {
    if (!s || b.pointerId !== s.pointer) return;
    u(b);
    const { n: m, svg: y, scene: k } = n(), N = f(b, y), { dir: M, start: C } = s, A = k.snap({ x: N.x - C.x, y: N.y - C.y }), L = m.x + (M.includes("w") ? Math.min(A.x, m.width - 48) : 0), S = m.y + (M.includes("n") ? Math.min(A.y, m.height - 48) : 0), v = Math.max(48, m.width + m.x - L + (M.includes("e") ? A.x : 0)), V = Math.max(48, m.height + m.y - S + (M.includes("s") ? A.y : 0));
    s.box = { x: L, y: S, width: v, height: V }, y.querySelector("[data-block-handles]").setAttribute("transform", "translate(" + L + " " + S + ") scale(" + v / m.width + " " + V / m.height + ") translate(" + -m.x + " " + -m.y + ")");
  }, !0), t.addEventListener("pointerup", (b) => {
    if (!s || s.pointer !== b.pointerId) return;
    u(b);
    const { box: m } = s;
    s = null, m && o(m, n().n.blockShape || "rounded");
  }, !0), t.addEventListener("pointercancel", () => {
    s && r();
  }, !0), t.addEventListener("contextmenu", (b) => {
    if (n().active && (u(b), !!h(b))) {
      c.hidden = !1;
      for (const m of c.children) m.setAttribute("aria-pressed", String(m.dataset.shape === (n().n.blockShape || "rounded")));
      c.style.left = Math.min(innerWidth - c.offsetWidth - 8, b.clientX) + "px", c.style.top = Math.min(innerHeight - c.offsetHeight - 8, b.clientY) + "px";
    }
  }), document.addEventListener("pointerdown", (b) => {
    c.contains(b.target) || l();
  }, !0), document.addEventListener("keydown", (b) => {
    b.key === "Escape" && !c.hidden && !b.altKey && (u(b), l(), t.focus({ preventScroll: !0 }));
  }, !0);
  function p() {
    const { svg: b, active: m } = n();
    if (!m || !b || s) return;
    const y = b.getScreenCTM(), k = 10 / Math.hypot(y.a, y.b);
    for (const N of b.querySelectorAll("[data-resize]")) {
      const M = (+N.getAttribute("width") - k) / 2;
      N.setAttribute("x", +N.getAttribute("x") + M), N.setAttribute("y", +N.getAttribute("y") + M), N.setAttribute("width", k), N.setAttribute("height", k);
    }
  }
  return new ResizeObserver(p).observe(t), window.addEventListener("resize", l), e("app").addEventListener("spice:workspacechange", l), { overlay: g, reset: d, rescale: p };
}
const ir = `<svg
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <circle cx="12" cy="12" r="10" />
  <path d="m9 12 2 2 4-4" />
</svg>
`, Lt = (t, e) => encodeURIComponent(t) + ":" + e;
function Pn(t) {
  if (t === void 0) return;
  if (!Array.isArray(t) || t.length > 2e4) throw Error("Invalid project: invalid label overrides.");
  const e = /* @__PURE__ */ new Set();
  for (const n of t) {
    if (!n || ["hidden", "automatic"].some((r) => n[r] !== void 0 && typeof n[r] != "boolean") || typeof n.owner != "string" || !Number.isSafeInteger(n.index) || n.index < 0 || n.id !== Lt(n.owner, n.index) || e.has(n.id) || typeof n.text != "string" || n.text.length > 2e4 || /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(n.text) || ![n.x, n.y].every((r) => Number.isFinite(r) && Math.abs(r) <= 1e6)) throw Error("Invalid project: invalid label identity, text or position.");
    e.add(n.id);
    const i = n.orientation;
    if (!Array.isArray(i) || i.length !== 4 || !i.every((r) => [-1, 0, 1].includes(r)) || i[0] ** 2 + i[1] ** 2 !== 1 || i[2] ** 2 + i[3] ** 2 !== 1 || i[0] * i[2] + i[1] * i[3] !== 0) throw Error("Invalid project: label transform must be a rotation or mirror.");
  }
}
function sr(t, e) {
  const n = { rotate: [0, 1, -1, 0], "mirror-x": [1, 0, 0, -1], "mirror-y": [-1, 0, 0, 1] }[e];
  if (!n) throw Error("Unknown label transform.");
  const i = t.orientation;
  return { ...t, orientation: [n[0] * i[0] + n[2] * i[1], n[1] * i[0] + n[3] * i[1], n[0] * i[2] + n[2] * i[3], n[1] * i[2] + n[3] * i[3]].map((r) => r || 0) };
}
const ar = "http://www.w3.org/2000/svg";
function Rt(t) {
  const e = /* @__PURE__ */ new Map();
  return [...t.querySelectorAll("text")].filter((n) => !n.closest("defs")).map((n) => {
    const i = n.closest('g[id^="cell_"]')?.id.slice(5) || "", r = e.get(i) || 0;
    return e.set(i, r + 1), { node: n, owner: i, index: r, id: Lt(i, r) };
  });
}
function Ht(t, e) {
  Pn(e);
  const n = new Set(Rt(t).map((i) => i.id));
  for (const i of e || []) if (!n.has(i.id)) throw Error("Invalid project: unknown label " + i.id);
}
function lr() {
  let t = null, e = /* @__PURE__ */ new Map(), n = [], i = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map(), a = !1, c = /* @__PURE__ */ new Set(), s = /* @__PURE__ */ new Map();
  const l = (u, h) => {
    const p = document.createElementNS(ar, u);
    for (const [b, m] of Object.entries(h)) p.setAttribute(b, m);
    return p;
  };
  function o() {
    for (const u of e.values()) if (u.node.isConnected) {
      for (const h of [...u.node.attributes]) u.node.removeAttribute(h.name);
      for (const [h, p] of u.attributes) u.node.setAttribute(h, p);
      u.node.textContent = u.text;
    }
    t?.querySelector("[data-label-hit-layer]")?.remove(), e.clear(), n = [];
  }
  function d(u) {
    const h = u.getBBox(), p = t.getCTM().inverse().multiply(u.getCTM()), b = [[h.x, h.y], [h.x + h.width, h.y], [h.x, h.y + h.height], [h.x + h.width, h.y + h.height]].map(([k, N]) => new DOMPoint(k, N).matrixTransform(p)), m = Math.min(...b.map((k) => k.x)), y = Math.min(...b.map((k) => k.y));
    return { x: m, y, width: Math.max(...b.map((k) => k.x)) - m, height: Math.max(...b.map((k) => k.y)) - y };
  }
  function g(u, h) {
    h.automatic || (u.node.textContent = h.text);
    const p = u.node.getBBox(), [b, m, y, k] = h.orientation, N = i.get(h.owner) || { x: 0, y: 0 }, M = [0, b * p.width, y * p.height, b * p.width + y * p.height], C = [0, m * p.width, k * p.height, m * p.width + k * p.height], A = new DOMMatrix([b, m, y, k, N.x + h.x - Math.min(...M) - b * p.x - y * p.y, N.y + h.y - Math.min(...C) - m * p.x - k * p.y]), L = t.getCTM().inverse().multiply(u.node.parentElement.getCTM()), S = new DOMMatrix([L.a, L.b, L.c, L.d, L.e, L.f]), v = S.inverse().multiply(A);
    u.node.setAttribute("transform", "matrix(" + [v.a, v.b, v.c, v.d, v.e, v.f].join(" ") + ")");
  }
  function f() {
    if (t?.querySelector("[data-label-hit-layer]")?.remove(), s.clear(), !a || !t) return;
    const u = l("g", { "data-label-hit-layer": "true", "data-editor-overlay": "true" });
    for (const p of n) {
      const b = l("rect", { x: p.x - 2, y: p.y - 2, width: Math.max(8, p.width) + 4, height: Math.max(12, p.height) + 4, fill: c.has(p.id) ? "#507d9c" : "transparent", "fill-opacity": c.has(p.id) ? 0.12 : 0, stroke: "#507d9c", "stroke-opacity": c.has(p.id) ? 1 : 0.35, "stroke-width": c.has(p.id) ? 1.5 : 0.7, "stroke-dasharray": c.has(p.id) ? "none" : "3 3", "vector-effect": "non-scaling-stroke", "pointer-events": "all", "data-editor-label": p.id, ...c.has(p.id) ? { "data-selected-label": p.id } : {} });
      s.set(p.id, b), u.append(b);
    }
    const h = t.querySelector("[data-airwires]");
    h ? t.insertBefore(u, h) : t.append(u);
  }
  return {
    reset: o,
    layout(u, h, p, b, m) {
      t = u, i = new Map(h.map((y) => [y.id, y])), r = new Map((p || []).map((y) => [y.id, y])), a = b, c = m, e.clear(), n = [];
      for (const y of Rt(t)) {
        if (y.node.closest("[data-view-hidden]")) continue;
        const k = d(y.node), N = i.get(y.owner) || { x: 0, y: 0 }, M = { ...y, attributes: [...y.node.attributes].map((A) => [A.name, A.value]), text: y.node.textContent, record: { id: y.id, owner: y.owner, index: y.index, automatic: !0, text: y.node.textContent, x: k.x - N.x, y: k.y - N.y, orientation: [1, 0, 0, 1] } };
        e.set(y.id, M);
        const C = r.get(y.id);
        C && g(M, C), y.node.dataset.labelId = y.id, n.push({ id: y.id, ...d(y.node), ports: [] });
      }
      if (a) for (const y of c) e.has(y) || c.delete(y);
      return f(), { x: Math.min(0, ...n.map((y) => y.x)), y: Math.min(0, ...n.map((y) => y.y)), right: Math.max(0, ...n.map((y) => y.x + y.width)), bottom: Math.max(0, ...n.map((y) => y.y + y.height)) };
    },
    nodes: () => n,
    record(u) {
      const h = e.get(u);
      if (!h) throw Error("Label no longer exists.");
      const p = structuredClone(r.get(u) || h.record);
      return p.automatic && (p.text = h.text), p;
    },
    preview(u) {
      const h = new Set(u.map((p) => p.id));
      for (const p of u) {
        const b = e.get(p.id);
        if (b) {
          const m = this.record(p.id);
          g(b, { ...m, x: m.x + p.dx, y: m.y + p.dy });
        }
      }
      n = n.map((p) => {
        if (!h.has(p.id)) return p;
        const b = { ...p, ...d(e.get(p.id).node) }, m = s.get(p.id);
        if (m) for (const [y, k] of Object.entries({ x: b.x - 2, y: b.y - 2, width: Math.max(8, b.width) + 4, height: Math.max(12, b.height) + 4 })) m.setAttribute(y, k);
        return b;
      });
    }
  };
}
const Dn = "spice-viewer-project", Bn = 5, jn = 32 * 1024 * 1024, le = (t) => {
  throw Error("Invalid project: " + t);
}, Re = (t) => t && typeof t == "object" && !Array.isArray(t), $e = (t) => Number.isFinite(t) && Math.abs(t) <= 1e6, mt = (t) => Re(t) && $e(t.x) && $e(t.y), Ve = (t, e) => Math.abs(t - e) < 1e-3, Xe = (t, e, n) => JSON.stringify([t, e, { font: n.font, fontSize: n.fontSize, color: n.color, gridSize: n.gridSize, detailed: n.detailed, conventional: n.conventional }]);
function hn(t) {
  return Re(t) && mt(t) && $e(t.w) && $e(t.h) && t.w > 0 && t.h > 0;
}
function mn(t) {
  (!Re(t) || !["Arial", "Helvetica", "Times New Roman", "monospace"].includes(t.font) || !Number.isInteger(t.fontSize) || t.fontSize < 8 || t.fontSize > 24 || ![0, 4].includes(t.gridSize) || typeof t.detailed != "boolean" || typeof t.conventional != "boolean" || t.color !== "#292b29") && le("unsupported drawing settings.");
}
function Un(t) {
  new TextEncoder().encode(t).length > jn && le("file exceeds 32 MB.");
  let e;
  try {
    e = JSON.parse(t);
  } catch {
    le("expected a JSON project file.");
  }
  (!Re(e) || e.format !== Dn) && le("unrecognized file format."), [1, 2, 3, 4, Bn].includes(e.version) || le("unsupported project version " + e.version + "."), e.layoutRulesVersion !== bt && le("layout version differs; this project requires layout rules v" + e.layoutRulesVersion + "."), (typeof e.source != "string" || e.source.length > 2e6 || typeof e.focus != "string") && le("missing netlist or sheet."), (!Re(e.libraries) || Object.entries(e.libraries).some(([i, r]) => !i || ["__proto__", "constructor", "prototype"].includes(i) || typeof r != "string")) && le("invalid libraries."), mn(e.settings), e.display !== void 0 && (!Re(e.display) || ![0, 1, 2, 3, 4].includes(e.display.verbosity) || ["bulk", "sources", "unused"].some((i) => typeof e.display[i] != "boolean")) && le("invalid visibility options."), (![4, 8, 16].includes(e.displayGridStep) || ["showGrid", "interactive", "flywire"].some((i) => typeof e[i] != "boolean") || !hn(e.view)) && le("invalid display settings."), e.labelEditing !== void 0 && typeof e.labelEditing != "boolean" && le("invalid label editing mode."), (!Re(e.colors) || typeof e.colors.sourceId != "string" || typeof e.colors.auto != "boolean" || ["manual", "assigned"].some((i) => !Array.isArray(e.colors[i]) || e.colors[i].some((r) => !Array.isArray(r) || r.length !== 2 || typeof r[0] != "string" || !/^#[\da-f]{6}$/i.test(r[1])))) && le("invalid node colors."), (!Array.isArray(e.sheets) || e.sheets.length > 1e3) && le("invalid saved sheets.");
  const n = /* @__PURE__ */ new Set();
  for (const i of e.sheets) {
    (!Re(i) || typeof i.scope != "string" || typeof i.topology != "string") && le("invalid sheet identity."), mn(i.settings);
    const r = Xe(i.scope, i.topology, i.settings);
    n.has(r) && le("duplicate sheet."), n.add(r), (i.settings.gridSize !== 4 || !i.settings.conventional) && le("saved manual scenes require the fixed 4-unit grid."), i.view !== void 0 && !hn(i.view) && le("invalid sheet viewport."), i.templateSource !== void 0 && (typeof i.templateSource != "string" || !i.templateSource || i.templateSource === i.scope || i.templateSource.length > 1e4) && le("invalid layout template source."), Vn(i.snapshot);
  }
  return e;
}
function cr(t) {
  const e = { ...t, format: Dn, version: Bn, layoutRulesVersion: bt, createdAt: (/* @__PURE__ */ new Date()).toISOString() }, n = JSON.stringify(e, null, 2);
  return Un(n), n;
}
function Vn(t) {
  (!Re(t) || !Array.isArray(t.components) || !Array.isArray(t.segments) || t.components.length > 1e4 || t.segments.length > 5e4) && le("invalid scene size."), Pn(t.labelOverrides), Ln(t.manualGroups, t.components);
  const e = /* @__PURE__ */ new Set();
  for (const n of t.components) {
    (!Re(n) || typeof n.id != "string" || e.has(n.id) || !mt(n) || !$e(n.width) || !$e(n.height) || n.width < 0 || n.height < 0 || !Array.isArray(n.ports) || n.ports.length > 2e3) && le("invalid component geometry."), e.add(n.id);
    const i = /* @__PURE__ */ new Set();
    for (const r of n.ports)
      (!mt(r) || typeof r.pin != "string" || i.has(r.pin) || !Number.isInteger(r.bit) || !["NORTH", "SOUTH", "EAST", "WEST"].includes(r.side)) && le("invalid pin."), i.add(r.pin);
    n.editorMatrix !== void 0 && (!Array.isArray(n.editorMatrix) || n.editorMatrix.length !== 6 || !n.editorMatrix.every($e)) && le("invalid symbol transform.");
  }
  for (const n of t.segments) (!Re(n) || !Number.isInteger(n.bit) || !mt(n.a) || !mt(n.b) || !Ve(n.a.x, n.b.x) && !Ve(n.a.y, n.b.y)) && le("wire must be orthogonal.");
}
function yt(t, e, n) {
  Vn(e);
  const i = new Map(t.components.map((l) => [l.id, l]));
  i.size !== e.components.length && le("component count changed.");
  const r = e.components.map((l) => {
    const o = i.get(l.id);
    l.blockShape !== void 0 && (!o?.isBlock || !l.blockShape) && le("invalid block shape.");
    const d = Yt(o, l);
    (!d || !!d.decoration != !!l.decoration || d.ports.length !== l.ports.length) && le("component identity changed: " + l.id);
    const g = l.editorMatrix || [1, 0, 0, 1, 0, 0], [f, u, h, p] = g;
    (![f, u, h, p].every((y) => [-1, 0, 1].includes(y)) || f * f + u * u !== 1 || h * h + p * p !== 1 || f * h + u * p !== 0) && le("symbol transform must be a rotation or mirror.");
    const b = [[0, 0], [d.width, 0], [0, d.height], [d.width, d.height]].map(([y, k]) => ({ x: f * y + h * k + g[4], y: u * y + p * k + g[5] }));
    (!Ve(Math.min(...b.map((y) => y.x)), 0) || !Ve(Math.min(...b.map((y) => y.y)), 0) || !Ve(Math.max(...b.map((y) => y.x)), l.width) || !Ve(Math.max(...b.map((y) => y.y)), l.height)) && le("symbol dimensions changed: " + l.id);
    const m = l.ports.map((y) => {
      const k = d.ports.find((C) => C.pin === y.pin);
      (!k || k.bit !== y.bit || !Ve(y.x, l.x + f * (k.x - d.x) + h * (k.y - d.y) + g[4]) || !Ve(y.y, l.y + u * (k.x - d.x) + p * (k.y - d.y) + g[5])) && le("pin connectivity or position changed: " + l.id + "." + y.pin);
      const N = { NORTH: [0, -1], SOUTH: [0, 1], EAST: [1, 0], WEST: [-1, 0] }[k.side], M = Object.entries({ NORTH: [0, -1], SOUTH: [0, 1], EAST: [1, 0], WEST: [-1, 0] }).find(([, C]) => C[0] === f * N[0] + h * N[1] && C[1] === u * N[0] + p * N[1])?.[0];
      return y.side !== M && le("pin direction changed."), { ...k, x: y.x, y: y.y, side: M };
    });
    return { ...d, x: l.x, y: l.y, width: l.width, height: l.height, ports: m, ...l.editorMatrix ? { editorMatrix: [...g] } : {} };
  }), a = new wt({ ...t, components: r, segments: e.segments }, { step: n });
  nt(r, e.manualGroups) && le("manual group boxes overlap other components or groups.");
  for (let l = 0; l < r.length; l++) for (let o = l + 1; o < r.length; o++) {
    const d = r[l], g = r[o];
    d.x < g.x + g.width - 1e-3 && d.x + d.width > g.x + 1e-3 && d.y < g.y + g.height - 1e-3 && d.y + d.height > g.y + 1e-3 && le("component symbols overlap.");
  }
  const c = new Set(a.pins().map((l) => l.bit));
  (a.pins().some((l) => !a.onGrid(l)) || a.segments.some((l) => !c.has(l.bit) || !a.validSegment(l, l.bit))) && le("off-grid wire, symbol collision or short circuit.");
  const s = /* @__PURE__ */ new Map();
  for (const l of a.pins()) {
    const o = l.x + "," + l.y;
    s.has(o) && s.get(o) !== l.bit && le("different nodes share a pin position."), s.set(o, l.bit);
  }
  return { ...a.snapshot(), ...e.labelOverrides?.length ? { labelOverrides: structuredClone(e.labelOverrides) } : {}, ...e.manualGroups?.length ? { manualGroups: structuredClone(e.manualGroups) } : {} };
}
const dr = "http://www.w3.org/2000/svg", pe = (t, e = {}) => {
  const n = document.createElementNS(dr, t);
  for (const [i, r] of Object.entries(e)) n.setAttribute(i, r);
  return n;
}, ur = (t, e) => Math.abs(t.x - e.x) < 1e-3 && Math.abs(t.y - e.y) < 1e-3;
function kt(t, e, n, i) {
  const r = structuredClone(e), a = new Set(n.components.filter((l) => l.block).map((l) => l.name));
  for (const l of r.components) {
    a.has(l.id) && (l.isBlock = !0);
    const o = t.getElementById("cell_" + l.id);
    for (const d of l.ports) {
      const g = [...o.children].find((f) => f.getAttribute("s:pid") === d.pin);
      d.side = { top: "NORTH", bottom: "SOUTH", left: "WEST", right: "EAST" }[g?.getAttribute("s:position")] || d.side;
    }
  }
  for (const [l, o] of Object.entries(i.modules.circuit.cells)) if (o.attributes.name === "0") {
    const d = t.getElementById("cell_" + l), g = d?.transform.baseVal.consolidate().matrix;
    d && g && r.components.push({ id: l, decoration: !0, selectable: !0, x: g.e, y: g.f, width: +d.getAttribute("s:width"), height: +d.getAttribute("s:height"), ports: [...d.children].filter((f) => f.hasAttribute("s:pid")).map((f) => ({ pin: f.getAttribute("s:pid"), x: g.e + Number(f.getAttribute("s:x")), y: g.f + Number(f.getAttribute("s:y")), bit: o.connections[f.getAttribute("s:pid")][0], side: "NORTH" })) });
  }
  const c = new Map(Object.values(n.nodes).map((l) => [l.name, l.bit])), s = [...t.children].filter((l) => l.localName === "line" && l.hasAttribute("data-net")).map((l) => ({ bit: c.get(l.dataset.net), a: { x: +l.getAttribute("x1"), y: +l.getAttribute("y1") }, b: { x: +l.getAttribute("x2"), y: +l.getAttribute("y2") } }));
  return { ...r, segments: s };
}
function fr(t, e, { changed: n, inspect: i, getNetColor: r, report: a, applyLayoutTemplate: c }) {
  let s = null, l = null, o = !1, d = !1, g = null, f = null, u = null, h = null, p = /* @__PURE__ */ new Set(), b = 0, m = "", y = 8, k = /* @__PURE__ */ new Map(), N = /* @__PURE__ */ new Map(), M = /* @__PURE__ */ new Map(), C = !1, A = null, L = null, S = null, v = null, V = "";
  const K = lr();
  let $ = "", Y = /* @__PURE__ */ new Map(), te = /* @__PURE__ */ new Map();
  const P = (x) => new DOMPoint(x.clientX, x.clientY).matrixTransform(l.getScreenCTM().inverse()), F = (x) => s.snap(P(x)), J = (x) => r?.(x) || Ot[Number(x) % Ot.length], X = (x, { severity: _ = "info", log: I = !0 } = {}) => {
    e("editor-status").textContent = x, I && a?.({ message: x, severity: _, category: "Tools" });
  };
  function ie() {
    return { unrouted: s?.airwires().length || 0, wires: s?.segments.length || 0, editing: o, routing: d, selectedComponents: C ? [] : [...p], selectedLabels: C ? [...p] : [], labelEditing: C };
  }
  const se = [], oe = [], Te = (x) => C ? x ? oe : se : x ? s.redoStack : s.undoStack;
  let Ne = /* @__PURE__ */ new Map();
  const ke = () => o && !C && !!s && e("edit-tool").value === "symbol", ve = rr(t, e, () => {
    const x = [...p][0];
    return { scene: s, svg: l, active: ke(), base: Ne.get(x), n: s?.components.find((_) => _.id === x && _.isBlock) };
  }, (x) => {
    p = new Set(x ? [x] : []), Z();
  }, Z, X);
  function Ee() {
    const x = !!s, _ = d || !!$, I = s && !C && Et(p, s.manualGroups), R = e("layout-brush"), W = p.size === 1 && Y.has([...p][0]);
    R.disabled = !o || !x || d || C || !$ && (!W || e("edit-tool").value !== "select"), R.setAttribute("aria-pressed", String(!!$)), R.title = $ ? "Exit layout format brush (Escape)" : "Copy the selected subcircuit's internal layout", e("group").disabled = !o || !x || _ || C || p.size < 2, e("group").setAttribute("aria-pressed", String(!!I)), e("group").title = I ? "Ungroup selected components (Ctrl+G or Ctrl+Shift+G)" : "Group selected components (Ctrl+G)", e("group").setAttribute("aria-label", e("group").title);
    for (const Q of ["interactive", "flywire", "auto-route"]) e(Q).disabled = !l || (Q === "interactive" ? d : _) || C && Q !== "interactive";
    e("label-edit").disabled = !l || _, e("label-delete").disabled = !x || _ || !C || !p.size, e("label-reset-all").disabled = !x || _ || !C || !s?.labelOverrides?.length, e("edit-tool").disabled = !x || _;
    for (const Q of document.querySelectorAll("[data-editor-mode]"))
      Q.disabled = !l || _ || C && ["route", "erase"].includes(Q.dataset.editorMode), Q.setAttribute("aria-pressed", String(o && Q.dataset.editorMode === e("edit-tool").value));
    if (e("block-edit").disabled = !x || _ || C || !Y.size, ke()) for (const Q of ["flywire", "auto-route", "group"]) e(Q).disabled = !0;
    const j = C ? p.size : s ? Ge(s.components, s.manualGroups).filter((Q) => Q.members.some((ee) => p.has(ee))).length : 0;
    for (const Q of document.querySelectorAll("[data-editor-arrange]")) Q.disabled = !o || !x || _ || j < (Q.dataset.editorArrange.startsWith("space-") ? 3 : 2);
    e("wire-undo").disabled = !x || _ || !Te(!1).length, e("wire-redo").disabled = !x || _ || !Te(!0).length, t.classList.toggle("spice-editing", o), t.dataset.toolMode = $ ? "layout-brush" : o ? e("edit-tool").value : "none", t.dataset.labelEditing = String(o && C);
  }
  function at(x) {
    const _ = JSON.stringify(JSON.parse(m)[2]);
    return [...te].find(([I]) => {
      const R = JSON.parse(I);
      return R[0] === x && JSON.stringify(R[2]) === _;
    })?.[1];
  }
  function Qe() {
    for (const I of l.querySelectorAll("[data-brush-dimmed]"))
      I.style.removeProperty("opacity"), I.removeAttribute("data-brush-dimmed");
    const x = pe("g", { "data-editor-overlay": "true", "data-layout-brush-layer": "true", "pointer-events": "none" });
    if ($) {
      for (const I of [...l.children]) I.hasAttribute("data-net") && (I.style.opacity = ".18", I.setAttribute("data-brush-dimmed", "true"));
      for (const I of s.components) {
        if (!Y.has(I.id)) {
          const W = l.getElementById("cell_" + I.id);
          W.style.opacity = ".18", W.setAttribute("data-brush-dimmed", "true");
          continue;
        }
        const R = I.id === $;
        x.append(pe("rect", { x: I.x - 4, y: I.y - 4, width: I.width + 8, height: I.height + 8, fill: "none", stroke: R ? "#507d9c" : "#65a583", "stroke-width": 2, "vector-effect": "non-scaling-stroke", "data-brush-block": I.id }));
      }
    }
    const _ = new DOMParser().parseFromString(ir, "image/svg+xml").documentElement;
    for (const I of s.components) {
      const R = Y.has(I.id) && at(Y.get(I.id));
      if (!R) continue;
      const W = pe("g", { "data-layout-template-applied": I.id, transform: "translate(" + (I.x + I.width - 12) + "," + (I.y - 12) + ") scale(.75)", stroke: "#367757", "stroke-width": 2, fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round" }), j = pe("title");
      j.textContent = "Layout copied from " + R, W.append(j, pe("circle", { cx: 12, cy: 12, r: 12, fill: "white", stroke: "none" }), ...[..._.children].map((Q) => Q.cloneNode(!0))), x.append(W);
    }
    D(x);
  }
  function De() {
    if (!s || d || C) return;
    if ($) {
      $ = "", Z(), X("Layout format brush cancelled.");
      return;
    }
    const x = p.size === 1 && [...p][0];
    !o || e("edit-tool").value !== "select" || !Y.has(x) || ($ = x, g = null, f = null, u = null, Z(), X("Choose a target subcircuit block. Escape exits the layout format brush."));
  }
  async function _e(x) {
    if (d || x === $) return;
    const _ = $, I = b;
    d = !0, Ee(), X("Checking subcircuit structures…");
    try {
      if (await c(Y.get(_), Y.get(x), () => I === b && $ === _), I !== b) return;
      d = !1, Z(), X("Layout applied from " + _ + " to " + x + ".");
    } catch (R) {
      if (I !== b) return;
      d = !1, Z(), X(R.message, { severity: "error" });
    }
  }
  function xt(x, _) {
    const I = M.get(x.id);
    if (I && (_.replaceChildren(...I.children.map((R) => R.cloneNode(!0))), x.editorMatrix)) {
      const R = x.editorMatrix, W = pe("g", { transform: "matrix(" + R.join(" ") + ")", "data-editor-glyph": "true" });
      W.append(..._.childNodes);
      for (const j of W.querySelectorAll("text")) j.remove();
      _.append(W);
      for (const [j, Q] of I.labels.entries()) {
        const ee = Q.node.cloneNode(!0);
        ee.removeAttribute("transform");
        let B = R[0] * Q.x + R[2] * Q.y + R[4], z = R[1] * Q.x + R[3] * Q.y + R[5];
        if (x.ports.length === 2 && I.labels.length === 2) {
          const ne = Math.abs(x.ports[0].y - x.ports[1].y) < 1e-3;
          B = ne ? x.width / 2 : x.ports[0].x - x.x + 20, z = ne ? x.ports[0].y - x.y - 26 + j * 16 : x.height / 2 - 8 + j * 16, ee.setAttribute("text-anchor", ne ? "middle" : "start");
        }
        ee.setAttribute("x", B), ee.setAttribute("y", z), _.append(ee);
      }
    }
  }
  function E(x) {
    if (x === "symbol") {
      if (!Y.size || C) return;
      ke() ? (x = "select", p.clear()) : (p.size !== 1 || !Y.has([...p][0])) && p.clear();
    } else ke() && p.clear();
    if ($ = "", S = null, g = null, u = null, f = null, A = null, L = null, C && ["route", "erase"].includes(x)) {
      X("Components and wires are locked in label mode.", { severity: "warning" });
      return;
    }
    if (C && ["rotate", "mirror-x", "mirror-y"].includes(x) && p.size) {
      ae([...p].map((_) => sr(K.record(_), x))), X(x + " applied to " + p.size + " label(s).");
      return;
    }
    if (!C && ["rotate", "mirror-x", "mirror-y"].includes(x) && Et(p, s.manualGroups)) {
      try {
        s.transformGroup(Et(p, s.manualGroups).id, x), Z(), X("Manual group " + x + " applied.");
      } catch (_) {
        X(_.message, { severity: "error" });
      }
      return;
    }
    if (["rotate", "mirror-x", "mirror-y"].includes(x) && p.size === 1) {
      try {
        s.transform([...p][0], x), Z(), X(x + " applied to " + [...p][0] + ".");
      } catch (_) {
        X(_.message, { severity: "error" });
      }
      return;
    }
    e("edit-tool").value = x, s ? (Z(), X("Tool: " + x + ".")) : Ee();
  }
  function w() {
    if (!s) return;
    const x = ie();
    X(`${p.size ? p.size + " selected · " : ""}${x.unrouted} connection${x.unrouted === 1 ? "" : "s"} unrouted · ${x.wires} wire segments${d ? " · Auto-routing…" : ""}`, { log: !1 }), Ee(), n(s.drawing(), x, s.bounds());
    const _ = s.snapshot();
    if (N.has(m) && JSON.stringify(N.get(m)) !== JSON.stringify(_)) {
      const [I, , R] = JSON.parse(m);
      for (const W of te.keys()) {
        const [j, , Q] = JSON.parse(W);
        (I === j || I.startsWith(j + "/")) && JSON.stringify(R) === JSON.stringify(Q) && te.delete(W);
      }
    }
    N.set(m, _);
  }
  function D(x) {
    const _ = l.querySelector("[data-airwires]");
    _ ? l.insertBefore(x, _) : l.append(x);
  }
  function T() {
    if (l?.querySelector("[data-route-preview]")?.remove(), l?.querySelector("[data-route-guides]")?.remove(), !l) return;
    if (o && e("edit-tool").value === "route" && h) {
      const I = t.getBoundingClientRect(), R = l.getScreenCTM().inverse(), W = new DOMPoint(I.left, I.top).matrixTransform(R), j = new DOMPoint(I.right, I.bottom).matrixTransform(R), Q = pe("g", { "data-route-guides": "true", "data-editor-overlay": "true", "pointer-events": "none", stroke: "#507d9c", "stroke-opacity": 0.65, "stroke-width": 0.8, "stroke-dasharray": "5 4" });
      Q.append(pe("line", { x1: W.x, y1: h.y, x2: j.x, y2: h.y, "vector-effect": "non-scaling-stroke" }), pe("line", { x1: h.x, y1: W.y, x2: h.x, y2: j.y, "vector-effect": "non-scaling-stroke" })), D(Q);
    }
    if (!g) return;
    const x = [...g.points];
    if (h) {
      const I = x.at(-1);
      x.push({ x: h.x, y: I.y }, h);
    }
    const _ = pe("g", { "data-route-preview": "true", "data-waypoints": g.checkpoints.length, "data-editor-overlay": "true", "pointer-events": "none" });
    _.append(pe("polyline", { points: x.map((I) => I.x + "," + I.y).join(" "), fill: "none", stroke: J(g.bit), "stroke-width": 1.6, "stroke-dasharray": "4 3", "vector-effect": "non-scaling-stroke" })), D(_);
  }
  function re() {
    if (l?.querySelector("[data-selection-box]")?.remove(), !u || !l) return;
    const x = u.start, _ = u.end, I = _.x < x.x;
    D(pe("rect", { x: Math.min(x.x, _.x), y: Math.min(x.y, _.y), width: Math.abs(x.x - _.x), height: Math.abs(x.y - _.y), fill: I ? "#4c9675" : "#507d9c", "fill-opacity": 0.12, stroke: I ? "#4c9675" : "#507d9c", "stroke-dasharray": I ? "5 3" : "none", "stroke-width": 1, "vector-effect": "non-scaling-stroke", "data-selection-box": I ? "crossing" : "window", "data-editor-overlay": "true", "pointer-events": "none" }));
  }
  function Z() {
    if (!l || !s) return;
    for (const j of l.querySelectorAll("[data-editor-body-hit]")) j.remove();
    for (const j of [...l.children]) (j.hasAttribute("data-editor-overlay") || j.hasAttribute("data-airwires") || j.hasAttribute("data-manual-state") || j.hasAttribute("data-net") && ["line", "circle", "path", "polyline"].includes(j.localName)) && j.remove();
    for (const j of s.components) {
      const Q = l.getElementById("cell_" + j.id);
      Q && (Q.style.removeProperty("opacity"), xt(j, Q), or(Q, j), Q.setAttribute("s:width", j.width), Q.setAttribute("s:height", j.height), Q.setAttribute("transform", `translate(${j.x},${j.y})`), Q.dataset.editorComponent = j.id, o && !C && Q.prepend(pe("rect", { x: 0, y: 0, width: j.width, height: j.height, fill: "transparent", stroke: "none", "pointer-events": "all", "data-editor-body-hit": "true", "data-editor-overlay": "true" })));
    }
    if (o && !d && !C && !ke()) {
      const j = pe("g", { "data-editor-overlay": "true", "data-manual-group-layer": "true" });
      for (const Q of Ge(s.components, s.manualGroups).filter((ee) => ee.groupId)) {
        const ee = Q.members.every((B) => p.has(B));
        j.append(pe("rect", { x: Q.x, y: Q.y, width: Q.width, height: Q.height, fill: "transparent", stroke: ee ? "#507d9c" : "#89958c", "stroke-width": ee ? 1.5 : 0.8, "stroke-dasharray": "5 3", "vector-effect": "non-scaling-stroke", "pointer-events": ["route", "erase"].includes(e("edit-tool").value) ? "none" : "all", "data-editor-group": Q.groupId }));
      }
      l.insertBefore(j, l.querySelector('g[id^="cell_"]'));
    }
    const x = l.querySelector('g[id^="cell_"]'), _ = pe("g", { "data-editor-overlay": "true", class: "spice-wire-hit-layer" }), I = pe("g", { "data-editor-overlay": "true", class: "spice-pin-layer" });
    for (const [j, Q] of s.segments.entries()) {
      const ee = pe("line", { x1: Q.a.x, y1: Q.a.y, x2: Q.b.x, y2: Q.b.y, class: "net_" + Q.bit, "data-net": k.get(Q.bit) || String(Q.bit), "stroke-width": 1.4 });
      ee.append(pe("title")), ee.firstChild.textContent = "Node " + (k.get(Q.bit) || Q.bit), l.insertBefore(ee, x), ee.setAttribute("data-segment-index", j), o && !C && ["route", "erase"].includes(e("edit-tool").value) && _.append(pe("line", { x1: Q.a.x, y1: Q.a.y, x2: Q.b.x, y2: Q.b.y, "data-editor-wire": j, stroke: "transparent", "stroke-width": 9, "vector-effect": "non-scaling-stroke", "pointer-events": "stroke" }));
    }
    for (const j of s.connectivity()) for (const Q of j.points) {
      const ee = /* @__PURE__ */ new Set();
      for (const B of j.segments) Ce(Q, B) && (Math.min(B.a.x, B.b.x) < Q.x - 1e-3 && ee.add("w"), Math.max(B.a.x, B.b.x) > Q.x + 1e-3 && ee.add("e"), Math.min(B.a.y, B.b.y) < Q.y - 1e-3 && ee.add("n"), Math.max(B.a.y, B.b.y) > Q.y + 1e-3 && ee.add("s"));
      (ee.size >= 3 || ee.size >= 2 && j.islands.some((B) => B.pins.some((z) => ur(Q, z)))) && l.insertBefore(pe("circle", { cx: Q.x, cy: Q.y, r: 2, class: "net_" + j.bit, "data-net": k.get(j.bit) || String(j.bit), fill: J(j.bit) }), x);
    }
    if (o && !C && !ke()) {
      for (const j of s.components.filter((Q) => p.has(Q.id))) _.append(pe("rect", { x: j.x - 3, y: j.y - 3, width: j.width + 6, height: j.height + 6, fill: "none", stroke: "#507d9c", "stroke-dasharray": "3 3", "stroke-width": 1, "vector-effect": "non-scaling-stroke", "pointer-events": "none", "data-selected-component": j.id }));
      for (const j of s.pins()) {
        const Q = pe("circle", { cx: j.x, cy: j.y, r: 3, "data-editor-pin": j.id, "data-editor-bit": j.bit, fill: "#fff", stroke: J(j.bit), "stroke-width": 1.5, "vector-effect": "non-scaling-stroke", "pointer-events": e("edit-tool").value === "route" ? "all" : "none", tabindex: e("edit-tool").value === "route" ? 0 : -1, role: "button", "aria-label": j.owner + " " + j.pin }), ee = pe("title");
        ee.textContent = j.id + " · " + (k.get(j.bit) || j.bit), Q.append(ee), I.append(Q);
      }
      l.append(_, I);
    }
    T();
    const R = pe("g", { "data-airwires": "true", "pointer-events": "none" });
    for (const j of s.airwires()) R.append(pe("line", { x1: j.a.x, y1: j.a.y, x2: j.b.x, y2: j.b.y, stroke: J(j.bit), "stroke-opacity": 0.75, "stroke-width": 0.8, "vector-effect": "non-scaling-stroke", "data-air-net": j.bit, "data-from-pin": j.a.id || "", "data-to-pin": j.b.id || "", "data-from-owner": j.a.owner || "", "data-to-owner": j.b.owner || "" }));
    l.append(R);
    const W = pe("metadata", { "data-manual-state": "true" });
    W.textContent = JSON.stringify({ version: 1, grid: y, unrouted: s.airwires().length, manual: !0 }), l.insertBefore(W, R), Qe(), ve.overlay(), w();
  }
  function he(x, _) {
    if (!g) {
      g = { bit: _, points: [x], checkpoints: [] }, T(), X("Click waypoints, then a pin or wire of the same node. Backspace removes the last waypoint; Escape cancels.");
      return;
    }
    if (_ !== void 0 && g.bit !== _) {
      X("Different nodes cannot be connected. Choose a pin or wire of the same node.", { severity: "warning" });
      return;
    }
    const I = g.points.at(-1), R = s.findPath(g.bit, I, x);
    if (!R) {
      X("No clear grid path. Add a waypoint around the obstacle.", { severity: "warning" });
      return;
    }
    if (_ === void 0) {
      R.length > 1 && (g.checkpoints.push(g.points.length), g.points.push(...R.slice(1))), T(), X("Waypoint " + g.checkpoints.length + " confirmed.");
      return;
    }
    try {
      s.addPath(_, [...g.points, ...R.slice(1)]), g = null, Z(), X("Connection added.");
    } catch (W) {
      X(W.message, { severity: "error" });
    }
  }
  function fe(x = !1) {
    if (!(!s || d || C))
      try {
        if (x || Et(p, s.manualGroups))
          s.ungroup(p) && X("Manual group removed.");
        else {
          const _ = s.group(p);
          p = new Set(_.members), X("Grouped " + _.members.length + " components for manual editing.");
        }
        Z();
      } catch (_) {
        X(_.message, { severity: "error" });
      }
  }
  function ae(x, _ = []) {
    const I = new Map((s.labelOverrides || []).map((R) => [R.id, R]));
    for (const R of _) I.delete(R);
    for (const R of x) I.set(R.id, R);
    if (JSON.stringify([...I.values()]) === JSON.stringify(s.labelOverrides || [])) {
      Z();
      return;
    }
    se.push(s.labelOverrides || []), se.length > 60 && se.shift(), oe.length = 0, s.labelOverrides = structuredClone([...I.values()]), Z();
  }
  function Ae(x) {
    ae(x.map((_) => {
      const I = K.record(_.id);
      return { ...I, x: I.x + _.dx, y: I.y + _.dy };
    }));
  }
  function ge() {
    if (!C || !s || !p.size) return;
    const x = [...p].map((_) => ({ ...K.record(_), hidden: !0 }));
    p.clear(), S = null, ae(x), X("Deleted " + x.length + " label(s).");
  }
  e("label-delete").onclick = ge, e("label-reset-all").onclick = () => {
    !C || !s || (p.clear(), ae([], s.labelOverrides.map((x) => x.id)), X("All labels on this sheet restored."));
  };
  function me(x) {
    const _ = x === "text";
    o = !!x, $ = "", S = null, C = _, p.clear(), g = null, f = null, u = null, A = null, L = null, e("edit-tool").value = "select", h = null, v = null, s ? Z() : Ee();
  }
  function Ue(x) {
    if (!s) return;
    const _ = Te(x);
    if (!_.length) {
      X(C ? "No label edit to " + (x ? "redo." : "undo.") : "No edit to " + (x ? "redo." : "undo."));
      return;
    }
    if (g = null, f = null, u = null, A = null, L = null, C)
      Te(!x).push(s.labelOverrides || []), s.labelOverrides = _.pop();
    else {
      const I = s.labelOverrides;
      x ? s.redo() : s.undo(), s.labelOverrides = I;
    }
    Z(), X(x ? "Redo." : "Undo.");
  }
  function O(x) {
    v = null, V = x, e("label-text").value = K.record(x).text, e("label-dialog").showModal(), e("label-text").focus(), e("label-text").select();
  }
  e("close-label").onclick = () => e("label-dialog").close(), e("label-dialog").addEventListener("close", () => t.focus({ preventScroll: !0 })), e("app").addEventListener("spice:workspacechange", () => {
    e("label-dialog").open && e("label-dialog").close();
  }), e("label-form").onsubmit = (x) => {
    x.preventDefault();
    const _ = K.record(V), I = e("label-text").value;
    e("label-dialog").close(), ae([{ ..._, text: I, automatic: !1 }]), X("Display text updated. SPICE source unchanged.");
  }, e("label-reset").onclick = () => {
    const x = V;
    e("label-dialog").close(), ae([], [x]), X("Label reset to automatic placement and original text.");
  }, t.addEventListener("pointerdown", (x) => {
    if (!$ || !l || x.button !== 0 || x.shiftKey || (x.preventDefault(), x.stopImmediatePropagation(), t.focus({ preventScroll: !0 }), d)) return;
    const _ = x.target.closest("[data-editor-component]")?.getAttribute("data-editor-component");
    Y.has(_) && _e(_);
  }, { capture: !0 }), t.addEventListener("keydown", (x) => {
    if ($ && (x.key === "Enter" || x.key === " ")) {
      x.preventDefault(), x.stopImmediatePropagation();
      const _ = x.target.closest("[data-editor-component]")?.getAttribute("data-editor-component");
      Y.has(_) && _e(_);
    }
  }, { capture: !0 }), t.addEventListener("pointerdown", (x) => {
    if (!C || !o || d || !s || x.button !== 0) return;
    if (x.shiftKey) {
      v = null;
      return;
    }
    v = x.pointerId, x.preventDefault(), x.stopImmediatePropagation(), t.focus({ preventScroll: !0 });
    const _ = x.target.closest("[data-editor-label]"), I = _?.getAttribute("data-editor-label"), R = e("edit-tool").value, W = I && S?.id === I && x.timeStamp - S.time < 450 && Math.hypot(x.clientX - S.x, x.clientY - S.y) < 5;
    if (S = I ? { id: I, time: x.timeStamp, x: x.clientX, y: x.clientY } : null, W) {
      S = null, A = null, p = /* @__PURE__ */ new Set([I]), Z(), O(I);
      return;
    }
    if (R === "box") {
      L = { start: P(x), end: P(x), additive: x.ctrlKey || x.metaKey }, t.setPointerCapture(x.pointerId), u = L, re(), u = null;
      return;
    }
    if (!I) {
      p.clear(), Z();
      return;
    }
    if (x.ctrlKey || x.metaKey) {
      p.has(I) ? p.delete(I) : p.add(I), Z();
      return;
    }
    if ((R !== "move" || !p.has(I)) && (p = /* @__PURE__ */ new Set([I])), ["rotate", "mirror-x", "mirror-y"].includes(R)) {
      E(R);
      return;
    }
    Z(), R === "move" && (A = { start: P(x), dx: 0, dy: 0 }, t.setPointerCapture(x.pointerId));
  }, { capture: !0 }), t.addEventListener("pointermove", (x) => {
    if (!(!C || !o || !s) && (L && (x.stopImmediatePropagation(), L.end = P(x), u = L, re(), u = null), A)) {
      x.stopImmediatePropagation();
      const _ = P(x), I = s.snap({ x: _.x - A.start.x, y: _.y - A.start.y });
      A.dx = I.x, A.dy = I.y, (I.x || I.y) && (S = null), K.preview([...p].map((R) => ({ id: R, dx: I.x, dy: I.y })));
    }
  }, { capture: !0 }), t.addEventListener("pointerup", (x) => {
    if (!(!C || v !== x.pointerId)) {
      if (v = null, x.stopImmediatePropagation(), t.hasPointerCapture(x.pointerId) && t.releasePointerCapture(x.pointerId), L) {
        const _ = L;
        L = null;
        const I = pn(K.nodes(), _.start, P(x));
        p = _.additive ? /* @__PURE__ */ new Set([...p, ...I]) : new Set(I), Z(), X(p.size + " label(s) selected.");
      }
      if (A) {
        const _ = A;
        A = null, _.dx || _.dy ? (Ae([...p].map((I) => ({ id: I, dx: _.dx, dy: _.dy }))), X("Moved " + p.size + " label(s).")) : Z();
      }
    }
  }, { capture: !0 }), t.addEventListener("pointercancel", () => {
    C && (A = null, L = null, Z());
  }), t.addEventListener("dblclick", (x) => {
    if (!C) return;
    x.preventDefault(), x.stopImmediatePropagation();
    const _ = P(x), I = x.target.closest("[data-editor-label]")?.getAttribute("data-editor-label") || K.nodes().findLast((R) => _.x >= R.x - 2 && _.x <= R.x + Math.max(8, R.width) + 2 && _.y >= R.y - 2 && _.y <= R.y + Math.max(12, R.height) + 2)?.id;
    I && O(I);
  }, { capture: !0 }), t.addEventListener("pointerdown", (x) => {
    if (C || !o || d || !s || !l || x.button !== 0 || x.shiftKey) return;
    const _ = e("edit-tool").value, I = x.target.closest("[data-editor-pin]"), R = x.target.closest("[data-editor-wire]"), W = I && s.pins().find((z) => z.id === I.dataset.editorPin), j = x.target.closest("[data-editor-group]"), Q = j ? s.manualGroups?.find((z) => z.id === j.getAttribute("data-editor-group")) : s.manualGroups?.length ? Ge(s.components, s.manualGroups).find((z) => {
      if (!z.groupId) return !1;
      const ne = P(x);
      return ne.x >= z.x && ne.x <= z.x + z.width && ne.y >= z.y && ne.y <= z.y + z.height;
    }) : null, ee = x.target.closest("[data-editor-component]") || W && l.getElementById("cell_" + W.owner) || Q && l.getElementById("cell_" + Q.members[0]), B = ee && s.components.find((z) => z.id === ee.dataset.editorComponent && Tt(z));
    if (_ === "box") {
      x.preventDefault(), x.stopImmediatePropagation(), t.focus({ preventScroll: !0 }), u = { start: P(x), end: P(x), additive: x.ctrlKey || x.metaKey }, t.setPointerCapture(x.pointerId), re();
      return;
    }
    if (_ === "route" || _ === "erase") {
      if (x.preventDefault(), x.stopImmediatePropagation(), t.focus({ preventScroll: !0 }), h = F(x), _ === "erase") {
        R && (s.remove(+R.dataset.editorWire), Z(), X("Wire segment erased."));
        return;
      }
      if (W) {
        he({ x: W.x, y: W.y }, W.bit);
        return;
      }
      if (R) {
        const z = s.segments[+R.dataset.editorWire], ne = F(x);
        he(z.a.x === z.b.x ? { x: z.a.x, y: ne.y } : { x: ne.x, y: z.a.y }, z.bit);
        return;
      }
      g ? he(F(x)) : T();
      return;
    }
    if (!(B && ee.closest("[data-view-hidden]"))) {
      if (!B) {
        p.size && (p.clear(), Z());
        return;
      }
      if (x.preventDefault(), x.stopImmediatePropagation(), t.focus({ preventScroll: !0 }), i?.(B.id, B), x.ctrlKey || x.metaKey) {
        const z = qt([B.id], s.manualGroups), ne = [...z].every((de) => p.has(de));
        for (const de of z) ne ? p.delete(de) : p.add(de);
        Z();
        return;
      }
      if ((_ !== "move" || !p.has(B.id)) && (p = qt([B.id], s.manualGroups)), ["rotate", "mirror-x", "mirror-y"].includes(_)) {
        E(_);
        return;
      }
      if (Z(), _ === "move") {
        f = { entries: s.components.filter((z) => p.has(z.id)).map((z) => ({ n: z, element: l.getElementById("cell_" + z.id) })), start: P(x), dx: 0, dy: 0 };
        for (const z of f.entries) z.element.style.opacity = ".6";
        t.setPointerCapture(x.pointerId);
      }
    }
  }, { capture: !0 }), t.addEventListener("pointermove", (x) => {
    if (!(C || !o || !s || !l)) {
      if (h = F(x), u) {
        x.stopImmediatePropagation(), u.end = P(x), re();
        return;
      }
      if (f) {
        x.stopImmediatePropagation();
        const _ = P(x), I = s.snap({ x: _.x - f.start.x, y: _.y - f.start.y });
        f.dx = I.x, f.dy = I.y;
        for (const { n: R, element: W } of f.entries) {
          W.setAttribute("transform", `translate(${R.x + I.x},${R.y + I.y})`);
          const j = l.querySelector('[data-selected-component="' + CSS.escape(R.id) + '"]');
          j && (j.setAttribute("x", R.x + I.x - 3), j.setAttribute("y", R.y + I.y - 3));
        }
        for (const R of s.manualGroups || []) R.members.every((W) => p.has(W)) && l.querySelector("[data-editor-group=" + JSON.stringify(R.id) + "]")?.setAttribute("transform", `translate(${I.x},${I.y})`);
        for (const R of l.querySelectorAll("[data-airwires] line"))
          p.has(R.dataset.fromOwner) && (R.setAttribute("x1", +R.getAttribute("x1") - Number(R.dataset.dx || 0) + I.x), R.setAttribute("y1", +R.getAttribute("y1") - Number(R.dataset.dy || 0) + I.y)), p.has(R.dataset.toOwner) && (R.setAttribute("x2", +R.getAttribute("x2") - Number(R.dataset.dx || 0) + I.x), R.setAttribute("y2", +R.getAttribute("y2") - Number(R.dataset.dy || 0) + I.y)), R.dataset.dx = I.x, R.dataset.dy = I.y;
        return;
      }
      e("edit-tool").value === "route" && T();
    }
  }, { capture: !0 }), t.addEventListener("pointerup", (x) => {
    if (!u && !f) return;
    if (x.preventDefault(), x.stopImmediatePropagation(), t.hasPointerCapture(x.pointerId) && t.releasePointerCapture(x.pointerId), u) {
      const I = u;
      u = null;
      const R = Ge(s.components.filter((Q) => !l.getElementById("cell_" + Q.id)?.hasAttribute("data-view-hidden")), s.manualGroups?.filter((Q) => Q.members.every((ee) => !l.getElementById("cell_" + ee)?.hasAttribute("data-view-hidden")))), W = pn(R, I.start, P(x)), j = R.filter((Q) => W.includes(Q.id)).flatMap((Q) => Q.members);
      p = I.additive ? /* @__PURE__ */ new Set([...p, ...j]) : new Set(j), Z(), X(p.size + " symbol(s) selected.");
      return;
    }
    const _ = f;
    f = null;
    for (const I of _.entries) I.element.style.opacity = "";
    try {
      const I = s.moveMany(_.entries.map(({ n: R }) => ({ id: R.id, dx: _.dx, dy: _.dy })));
      Z(), I && X("Moved " + _.entries.length + " symbol(s). Detached connections remain flywires.");
    } catch (I) {
      Z(), X(I.message, { severity: "error" });
    }
  }, { capture: !0 }), t.addEventListener("pointercancel", () => {
    (f || u) && (f = null, u = null, Z());
  }), t.addEventListener("pointerleave", () => {
    !f && !u && (h = null, T());
  }), t.addEventListener("wheel", (x) => {
    requestAnimationFrame(() => {
      o && s && l && e("edit-tool").value === "route" && (h = F(x), T());
    });
  }, { passive: !0 }), document.addEventListener("keydown", (x) => {
    if (e("download-dialog").open || e("label-dialog").open || e("clear-wires-dialog").open || e("upload-dialog").open || !o || !s || d || x.target.closest('input,textarea,select,[contenteditable="true"]') || !e("app").contains(x.target)) return;
    if (ke() && (x.ctrlKey || x.metaKey) && x.key.toLowerCase() === "g") {
      x.preventDefault();
      return;
    }
    if ($) {
      x.key === "Escape" && (x.preventDefault(), x.stopImmediatePropagation(), De());
      return;
    }
    const _ = x.target.closest("[data-editor-pin]"), I = x.key.toLowerCase();
    if ((x.ctrlKey || x.metaKey) && I === "g") {
      x.preventDefault(), x.stopImmediatePropagation(), fe(x.shiftKey);
      return;
    }
    if (C && ["Delete", "Backspace"].includes(x.key)) {
      x.preventDefault(), x.stopImmediatePropagation(), ge();
      return;
    }
    if (C && x.key === "Enter" && p.size === 1) {
      x.preventDefault(), x.stopImmediatePropagation(), O([...p][0]);
      return;
    }
    if (_ && e("edit-tool").value === "route" && (x.key === "Enter" || x.key === " ")) {
      x.preventDefault(), x.stopImmediatePropagation();
      const R = s.pins().find((W) => W.id === _.dataset.editorPin);
      he({ x: R.x, y: R.y }, R.bit);
      return;
    }
    if (x.key === "Backspace" && e("edit-tool").value === "route") {
      if (x.preventDefault(), x.stopImmediatePropagation(), g) {
        const R = g.checkpoints.pop();
        R === void 0 ? g = null : g.points.length = R, T(), X(g ? "Last waypoint removed." : "Route start removed. Choose a pin to begin.");
      }
      return;
    }
    if (x.key === "Escape")
      x.preventDefault(), x.stopImmediatePropagation(), g = null, f = null, u = null, E("select");
    else if ((x.ctrlKey || x.metaKey) && I === "z") {
      x.preventDefault(), x.stopImmediatePropagation(), Ue(x.shiftKey);
      return;
    } else !x.ctrlKey && !x.metaKey && !x.altKey && { s: "select", b: "box", v: "move", w: "route", d: "erase", r: "rotate", x: "mirror-x", y: "mirror-y" }[I] && (x.preventDefault(), x.stopImmediatePropagation(), E({ s: "select", b: "box", v: "move", w: "route", d: "erase", r: "rotate", x: "mirror-x", y: "mirror-y" }[I]));
  }, { capture: !0 });
  function q(x) {
    if (!(!s || d)) {
      g = null, f = null, u = null, e("edit-tool").value = "select";
      try {
        const _ = C ? K.nodes() : Ge(s.components, s.manualGroups), I = C ? p : new Set(_.filter((j) => j.members.some((Q) => p.has(Q))).map((j) => j.id)), { moves: R, rounded: W } = Xo(_, I, x, y);
        C ? Ae(R) : s.moveMany(R.flatMap((j) => _.find((Q) => Q.id === j.id).members.map((Q) => ({ id: Q, dx: j.dx, dy: j.dy })))), Z(), X(`${p.size} ${C ? "labels" : "components"} arranged.${W ? " Centers or gaps rounded to the " + y + "-unit pin grid." : ""}${C ? "" : " Detached connections remain flywires."}`);
      } catch (_) {
        Z(), X(_.message, { severity: "error" });
      }
    }
  }
  async function H() {
    if (!s || d || C) return;
    const x = b;
    d = !0, w(), X("Auto-routing remaining connections…");
    try {
      if (await s.autoRoute(() => x !== b), x === b) {
        g = null, d = !1, Z();
        const _ = s.airwires().length;
        X(_ ? "Auto-routing finished: " + _ + " connection(s) remain unrouted." : "Auto-routing complete.", { severity: _ ? "warning" : "info" });
      }
    } catch (_) {
      x === b && (d = !1, Z(), X(_.message, { severity: "error" }));
    }
  }
  return {
    mount(x, _, I, R, W, { reset: j = !1, scope: Q = "" } = {}) {
      b++, d = !1, $ = "", Y = new Map(I.components.filter((z) => z.block).map((z) => [z.name, z.instanceId])), l = x, g = null, f = null, u = null, h = null, p.clear(), M = /* @__PURE__ */ new Map();
      for (const z of l.querySelectorAll('g[id^="cell_"]')) {
        const ne = z.getCTM().inverse();
        M.set(z.id.slice(5), { children: [...z.childNodes].map((de) => de.cloneNode(!0)), labels: [...z.querySelectorAll("text")].map((de) => {
          const xe = new DOMPoint(+de.getAttribute("x") || 0, +de.getAttribute("y") || 0).matrixTransform(ne.multiply(de.getCTM()));
          return { node: de.cloneNode(!0), x: xe.x, y: xe.y };
        }) });
      }
      if (y = W.gridSize || 0, k = new Map(Object.values(I.nodes).map((z) => [z.bit, z.name])), !_ || !y) {
        s = null, C = !1, o = !1, Ee();
        return;
      }
      const ee = kt(l, _, I, R), B = ee.segments;
      Ne = new Map(ee.components.map((z) => [z.id, z])), !Y.size && e("edit-tool").value === "symbol" && (e("edit-tool").value = "select"), s = new wt(ee, { step: y, segments: B }), m = Xe(Q, I.topology.signature, W), !j && N.has(m) && (Ht(l, N.get(m).labelOverrides), s.restore(yt({ ...ee, segments: B }, N.get(m), y))), C = e("label-edit").getAttribute("aria-pressed") === "true", o = C || e("interactive").getAttribute("aria-pressed") === "true", o || !j && N.has(m) ? Z() : Ee();
    },
    invalidate() {
      ve.reset(), se.length = oe.length = 0, $ = "", Y.clear(), S = null, A = null, L = null, e("label-dialog").open && e("label-dialog").close(), s && !d && N.set(m, s.snapshot()), b++, d = !1, s = null, l = null, g = null, f = null, u = null, h = null, p.clear(), Ee();
    },
    snapshotSheets() {
      return s && !d && N.set(m, s.snapshot()), [...N].map(([x, _]) => {
        const [I, R, W] = JSON.parse(x);
        return { scope: I, topology: R, settings: W, snapshot: structuredClone(_), ...te.has(x) ? { templateSource: te.get(x) } : {} };
      });
    },
    restoreSheets(x) {
      te = new Map(x.filter((_) => _.templateSource).map((_) => [Xe(_.scope, _.topology, _.settings), _.templateSource])), N = new Map(x.map((_) => [Xe(_.scope, _.topology, _.settings), structuredClone(_.snapshot)]));
    },
    clearSheets() {
      N.clear(), te.clear();
    },
    saveTemplateSheet(x) {
      const _ = Xe(x.scope, x.topology, x.settings);
      N.set(_, structuredClone(x.snapshot)), te.set(_, x.templateSource);
    },
    setMode: me,
    rescaleHandles: ve.rescale,
    labels: () => s?.labelOverrides || [],
    changeFont(x) {
      if (!s) return;
      const [_, I, R] = JSON.parse(m), W = Xe(_, I, x);
      if (W !== m) {
        N.set(m, s.snapshot());
        for (const [j, Q] of [...N]) {
          const [ee, B, z] = JSON.parse(j);
          if (JSON.stringify(z) !== JSON.stringify(R)) continue;
          const ne = Xe(ee, B, x);
          te.has(j) && te.set(ne, te.get(j)), te.delete(j), N.delete(j), N.set(ne, Q);
        }
        m = W;
      }
    },
    clear() {
      s && !C && (s.clear(), g = null, Z(), X("Wiring cleared. Connections remain as flywires."));
    },
    autoRoute: H,
    chooseTool: E,
    arrange: q,
    toggleGroup: fe,
    toggleLayoutBrush: De,
    layoutBrushActive: () => !!$,
    labelEditing: () => C,
    resetLabelDisplay: () => K.reset(),
    placeLabels: () => l && s ? K.layout(l, s.components, s.labelOverrides, o && C, p) : null,
    undo: () => Ue(!1),
    redo: () => Ue(!0),
    complete() {
      return !s || !d && s.airwires().length === 0;
    },
    working() {
      return d;
    },
    stats: ie,
    canEdit() {
      return !!s;
    },
    refreshControls: Ee,
    refreshColors() {
      if (l) {
        for (const x of l.querySelectorAll("[data-air-net]")) x.setAttribute("stroke", J(+x.dataset.airNet));
        for (const x of l.querySelectorAll("[data-editor-bit]")) x.setAttribute("stroke", J(+x.dataset.editorBit));
      }
    },
    cleanExport(x) {
      for (const _ of x.querySelectorAll("[data-block-active]")) _.removeAttribute("data-block-active");
      for (const _ of x.querySelectorAll("[data-view-hidden]")) _.remove();
      for (const _ of x.querySelectorAll("[data-segment-index],[data-source-ref],[data-view-anchor],[data-original-arrow]"))
        _.removeAttribute("data-segment-index"), _.removeAttribute("data-source-ref"), _.removeAttribute("data-view-anchor"), _.removeAttribute("data-original-arrow");
      for (const _ of x.querySelectorAll("[data-brush-dimmed]"))
        _.style.removeProperty("opacity"), _.removeAttribute("data-brush-dimmed");
      for (const _ of x.querySelectorAll("[data-label-id]")) _.removeAttribute("data-label-id");
      for (const _ of x.querySelectorAll("[data-editor-overlay],[data-route-preview]")) _.remove();
      for (const _ of x.querySelectorAll("[data-editor-component]"))
        _.removeAttribute("data-editor-component"), _.style.removeProperty("opacity");
    }
  };
}
function gn(t, e) {
  const n = /* @__PURE__ */ new Map(), i = (r, a, c) => {
    if (!n.has(r) || !n.has(a)) throw Error("Layout template has an unresolved control/reference.");
    n.get(r).edges.push([a, ">" + c]), n.get(a).edges.push([r, "<" + c]);
  };
  for (const r of Object.values(t.nodes)) n.set("n:" + r.name, { id: r.name, kind: "net", label: "net:" + (e.has(r.name) ? r.name : ""), edges: [] });
  for (const r of t.components) {
    const a = Object.keys(r.terminals).sort();
    n.set("c:" + r.name, { id: r.name, kind: "cell", component: r, label: JSON.stringify([r.kind, a, r.synthetic ? Number(r.name.split("/").at(-1)) : null]), edges: [] });
  }
  for (const r of t.components) {
    const a = "c:" + r.name;
    for (const [s, l] of Object.entries(r.terminals)) i(a, "n:" + l, "pin:" + s);
    for (const [s, l] of (r.controlSources || []).entries()) i(a, "c:" + l, "control:" + s);
    for (const [s, l] of (r.coupledInductors || []).entries()) i(a, "c:" + l, "coupled:" + s);
    let c = 0;
    for (const s of (r.value || "").matchAll(/\b(V|I|Ix)\s*\(([^()]+)\)/gi)) {
      const l = s[1].toLowerCase();
      for (const [o, d] of s[2].split(",").map((g) => g.trim()).entries()) i(a, (l === "v" ? "n:" : "c:") + d, "expression:" + l + ":" + c + ":" + o);
      c++;
    }
  }
  return n;
}
function pr(t, e, n, i) {
  if (t.size !== e.size) return null;
  const r = [...t.values(), ...e.values()];
  let a = new Map(r.map((h) => [h, h.label]));
  for (let h = 0; h < r.length; h++) {
    if (performance.now() > i.deadline) throw Error("Structure matching exceeded its search budget; no layout was changed.");
    const p = new Array(r.length);
    for (let k = 0; k < r.length; k++) {
      const N = r[k], M = k < t.size ? t : e;
      p[k] = JSON.stringify([a.get(N), N.edges.map(([C, A]) => [A, a.get(M.get(C))]).sort((C, A) => JSON.stringify(C).localeCompare(JSON.stringify(A)))]);
    }
    const b = new Map([...new Set(p)].sort().map((k, N) => [k, N])), m = new Map(r.map((k, N) => [k, b.get(p[N])])), y = new Set(a.values()).size;
    if (a = m, b.size === y) break;
  }
  const c = (h) => {
    const p = /* @__PURE__ */ new Map();
    for (const [b, m] of h) {
      const y = a.get(m);
      p.has(y) || p.set(y, []), p.get(y).push(b);
    }
    return p;
  }, s = c(t), l = c(e);
  if ([...s].some(([h, p]) => p.length !== l.get(h)?.length)) return null;
  const o = /* @__PURE__ */ new Map(), d = /* @__PURE__ */ new Set(), g = (h, p, b) => h.get(p).edges.filter(([m]) => m === b).map(([, m]) => m).sort().join("|"), f = (h, p) => {
    if (g(t, h, h) !== g(e, p, p)) return !1;
    for (const [b, m] of o) if (g(t, h, b) !== g(e, p, m)) return !1;
    return n(t.get(h), e.get(p));
  };
  function u() {
    if (--i.states < 0 || performance.now() > i.deadline) throw Error("Structure matching exceeded its search budget; no layout was changed.");
    if (o.size === t.size) return !0;
    let h, p;
    for (const [m, y] of t) {
      if (o.has(m)) continue;
      const k = l.get(a.get(y)).filter((N) => !d.has(N) && f(m, N));
      if (!k.length) return !1;
      if ((!p || k.length < p.length) && (h = m, p = k, k.length === 1))
        break;
    }
    const b = (m) => m.split("/").at(-1);
    p.sort((m, y) => (b(y) === b(h)) - (b(m) === b(h)) || m.localeCompare(y));
    for (const m of p) {
      if (o.set(h, m), d.add(m), u()) return !0;
      o.delete(h), d.delete(m);
    }
    return !1;
  }
  return u() ? o : null;
}
function hr(t, e, n, { maxStates: i = 5e4, timeout: r = 1500 } = {}) {
  if (!e || !n || e === n || !t.contexts[e] || !t.contexts[n]) throw Error("Choose two different subcircuit blocks.");
  const a = new Set(t.ir.globals.map((h) => Ct([], h))), c = { states: i, deadline: performance.now() + r }, s = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map(), o = (h) => (l.has(h) || l.set(h, We(t, { focus: h })), l.get(h)), d = (h, p) => {
    const b = JSON.stringify([h, p]);
    if (s.has(b)) return s.get(b);
    const m = o(h), y = o(p), k = gn(m, a), N = gn(y, a), M = pr(k, N, (C, A) => C.kind !== "cell" || !C.component.block || !!d(C.component.instanceId, A.component.instanceId), c);
    return s.set(b, M), M;
  };
  if (!d(e, n)) throw Error("Subcircuit structures differ; no layout was changed.");
  const f = [];
  function u(h, p) {
    const b = o(h), m = o(p), y = s.get(JSON.stringify([h, p])), k = /* @__PURE__ */ new Map(), N = /* @__PURE__ */ new Map();
    for (const [M, C] of y) M.startsWith("c:") ? k.set(M.slice(2), C.slice(2)) : N.set(b.nodes[M.slice(2)].bit, m.nodes[C.slice(2)].bit);
    f.push({ source: h, target: p, sourceCircuit: b, targetCircuit: m, components: k, bits: N });
    for (const M of b.components.filter((C) => C.block)) u(M.instanceId, m.components.find((C) => C.name === k.get(M.name)).instanceId);
  }
  return u(e, n), { ...f[0], instances: f };
}
function mr(t, e, n, { targetLabels: i = /* @__PURE__ */ new Map(), targetOverrides: r = [] } = {}) {
  const a = new Map(n.components), c = new Map(e.components.map((o) => [o.id, o])), s = new Map(r.map((o) => [o.id, o]));
  for (const o of t.components.filter((d) => d.decoration)) {
    const d = n.bits.get(o.ports[0]?.bit), g = e.components.find((f) => f.decoration && f.ports[0]?.bit === d);
    if (!g) throw Error("Template and target ground symbols differ.");
    a.set(o.id, g.id);
  }
  const l = t.components.map((o) => {
    const d = a.get(o.id), g = c.get(d);
    if (!g) throw Error("Template and target symbols differ.");
    const f = Gn(o, g);
    if (!f) throw Error("Subcircuits are topologically identical, but target symbol geometry cannot fit the template: " + d + ". No layout was changed.");
    return { ...f, ports: o.ports.map((u) => ({ ...u, bit: n.bits.get(u.bit) })) };
  });
  return gr(l, t, n, a, s, i, e);
}
function Gn(t, e) {
  if (t.ports.length !== e.ports.length) return null;
  if (t.blockShape)
    try {
      e = Yt(e, t);
    } catch {
      return null;
    }
  const n = [t.editorMatrix || [1, 0, 0, 1, 0, 0], ...[1, -1].flatMap((c) => [1, -1].flatMap((s) => [[c, 0, 0, s, c < 0 ? e.width : 0, s < 0 ? e.height : 0], [0, c, s, 0, s < 0 ? e.height : 0, c < 0 ? e.width : 0]]))], i = { NORTH: [0, -1], SOUTH: [0, 1], WEST: [-1, 0], EAST: [1, 0] }, r = (c, s) => Math.abs(c - s) < 1e-3, a = n.find((c) => {
    const s = [[0, 0], [e.width, 0], [0, e.height], [e.width, e.height]].map(([l, o]) => [c[0] * l + c[2] * o + c[4], c[1] * l + c[3] * o + c[5]]);
    return !r(Math.min(...s.map((l) => l[0])), 0) || !r(Math.min(...s.map((l) => l[1])), 0) || !r(Math.max(...s.map((l) => l[0])), t.width) || !r(Math.max(...s.map((l) => l[1])), t.height) ? !1 : t.ports.every((l) => {
      const o = e.ports.find((h) => h.pin === l.pin);
      if (!o) return !1;
      const [d, g] = i[o.side], [f, u] = i[l.side];
      return r(t.x + c[0] * (o.x - e.x) + c[2] * (o.y - e.y) + c[4], l.x) && r(t.y + c[1] * (o.x - e.x) + c[3] * (o.y - e.y) + c[5], l.y) && c[0] * d + c[2] * g === f && c[1] * d + c[3] * g === u;
    });
  });
  return a ? { ...e, x: t.x, y: t.y, width: t.width, height: t.height, ports: t.ports.map((c) => ({ ...c, bit: e.ports.find((s) => s.pin === c.pin).bit })), ...!a.every((c, s) => c === [1, 0, 0, 1, 0, 0][s]) || t.editorMatrix ? { editorMatrix: a } : {} } : null;
}
function gr(t, e, n, i, r, a, c) {
  const s = { components: t, segments: e.segments.map((l) => ({ ...l, bit: n.bits.get(l.bit), a: { ...l.a }, b: { ...l.b } })) };
  return e.manualGroups?.length && (s.manualGroups = e.manualGroups.map((l) => ({ ...l, members: l.members.map((o) => i.get(o)) }))), e.labelOverrides?.length && (s.labelOverrides = e.labelOverrides.flatMap((l) => {
    const o = i.get(l.owner);
    if (!o) return [];
    const d = Lt(o, l.index), g = r.get(d), f = g?.text ?? a.get(d);
    if (f === void 0) throw Error("Template and target label slots differ.");
    return [{ ...l, id: d, owner: o, text: f, automatic: g ? !!g.automatic : !0, orientation: [...l.orientation] }];
  })), yt(c, s, 4);
}
const Wt = 4, St = "http://www.w3.org/2000/svg";
function Nt(t, e, n = !0, i = null) {
  let r = t.querySelector("defs[data-coordinate-grid]"), a = t.querySelector("rect[data-coordinate-grid]");
  if (!r) {
    r = document.createElementNS(St, "defs"), r.dataset.coordinateGrid = "true";
    const u = document.createElementNS(St, "pattern");
    u.id = "spice-coordinate-grid", u.setAttribute("patternUnits", "userSpaceOnUse");
    const h = document.createElementNS(St, "path");
    h.setAttribute("fill", "none"), h.setAttribute("stroke", "#737b83"), h.setAttribute("stroke-opacity", ".38"), h.setAttribute("stroke-width", ".55"), h.setAttribute("vector-effect", "non-scaling-stroke"), u.append(h), r.append(u), a = document.createElementNS(St, "rect"), a.dataset.coordinateGrid = "true", a.setAttribute("fill", "url(#spice-coordinate-grid)"), a.setAttribute("stroke", "none"), a.setAttribute("pointer-events", "none"), t.prepend(a), t.prepend(r);
  }
  const c = r.firstElementChild, s = e || 8;
  c.setAttribute("width", s), c.setAttribute("height", s), c.firstElementChild.setAttribute("d", `M${s},0 H0 V${s}`), a.setAttribute("visibility", n && e ? "visible" : "hidden");
  let l = c.querySelector("[data-minor-grid]");
  l || (l = c.firstElementChild.cloneNode(), l.setAttribute("data-minor-grid", "true"), l.setAttribute("stroke-opacity", ".16"), c.append(l));
  const o = [];
  for (let u = Wt; u < s; u += Wt) o.push(`M${u},0 V${s} M0,${u} H${s}`);
  l.setAttribute("d", o.join(" ")), t.dataset.displayGridStep = String(s);
  let d = i;
  const g = t.closest(".spice-preview"), f = t.isConnected && g ? t.getScreenCTM() : null;
  if (f) {
    const u = g.getBoundingClientRect(), h = f.inverse(), p = [[u.left - 1, u.top - 1], [u.right + 1, u.top - 1], [u.right + 1, u.bottom + 1], [u.left - 1, u.bottom + 1]].map(([y, k]) => new DOMPoint(y, k).matrixTransform(h)), b = Math.min(...p.map((y) => y.x)), m = Math.min(...p.map((y) => y.y));
    d = { x: b, y: m, w: Math.max(...p.map((y) => y.x)) - b, h: Math.max(...p.map((y) => y.y)) - m };
  }
  if (!d) {
    const u = t.getAttribute("viewBox").split(/[ ,]+/).map(Number);
    d = { x: u[0], y: u[1], w: u[2], h: u[3] };
  }
  for (const [u, h] of Object.entries({ x: d.x, y: d.y, width: d.w, height: d.h })) a.setAttribute(u, h);
}
const br = `<svg
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M12 2v20" />
  <path d="m15 19-3 3-3-3" />
  <path d="m19 9 3 3-3 3" />
  <path d="M2 12h20" />
  <path d="m5 9-3 3 3 3" />
  <path d="m9 5 3-3 3 3" />
</svg>
`, yr = `<svg
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <circle cx="6" cy="19" r="3" />
  <path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15" />
  <circle cx="18" cy="5" r="3" />
</svg>
`, wr = `<svg
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M21 21H8a2 2 0 0 1-1.42-.587l-3.994-3.999a2 2 0 0 1 0-2.828l10-10a2 2 0 0 1 2.829 0l5.999 6a2 2 0 0 1 0 2.828L12.834 21" />
  <path d="m5.082 11.09 8.828 8.828" />
</svg>
`, xr = `<svg
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
  <path d="M21 3v5h-5" />
</svg>
`, vr = `<svg
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m17 3-5 5-5-5h10" />
  <path d="m17 21-5-5-5 5h10" />
  <path d="M4 12H2" />
  <path d="M10 12H8" />
  <path d="M16 12h-2" />
  <path d="M22 12h-2" />
</svg>
`, Er = `<svg
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m3 7 5 5-5 5V7" />
  <path d="m21 7-5 5 5 5V7" />
  <path d="M12 20v2" />
  <path d="M12 14v2" />
  <path d="M12 8v2" />
  <path d="M12 2v2" />
</svg>
`, Sr = `<svg
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <circle cx="11" cy="11" r="8" />
  <line x1="21" x2="16.65" y1="21" y2="16.65" />
  <line x1="11" x2="11" y1="8" y2="14" />
  <line x1="8" x2="14" y1="11" y2="11" />
</svg>
`, Nr = `<svg
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <circle cx="11" cy="11" r="8" />
  <line x1="21" x2="16.65" y1="21" y2="16.65" />
  <line x1="8" x2="14" y1="11" y2="11" />
</svg>
`, kr = `<svg
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M8 3H5a2 2 0 0 0-2 2v3" />
  <path d="M21 8V5a2 2 0 0 0-2-2h-3" />
  <path d="M3 16v3a2 2 0 0 0 2 2h3" />
  <path d="M16 21h3a2 2 0 0 0 2-2v-3" />
</svg>
`, _r = `<svg
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M9 14 4 9l5-5" />
  <path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11" />
</svg>
`, Cr = `<svg
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m15 14 5-5-5-5" />
  <path d="M20 9H9.5A5.5 5.5 0 0 0 4 14.5A5.5 5.5 0 0 0 9.5 20H13" />
</svg>
`, Ar = `<svg
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72" />
  <path d="m14 7 3 3" />
  <path d="M5 6v4" />
  <path d="M19 14v4" />
  <path d="M10 2v2" />
  <path d="M7 8H3" />
  <path d="M21 16h-4" />
  <path d="M11 3H9" />
</svg>
`, Bt = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-pin"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg>
`, Mr = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-expand"><path d="m15 15 6 6"/><path d="m15 9 6-6"/><path d="M21 16v5h-5"/><path d="M21 8V3h-5"/><path d="M3 16v5h5"/><path d="m3 21 6-6"/><path d="M3 8V3h5"/><path d="M9 9 3 3"/></svg>
`, Or = `<svg
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m15 15 6 6m-6-6v4.8m0-4.8h4.8" />
  <path d="M9 19.8V15m0 0H4.2M9 15l-6 6" />
  <path d="M15 4.2V9m0 0h4.8M15 9l6-6" />
  <path d="M9 4.2V9m0 0H4.2M9 9 3 3" />
</svg>
`, Ir = `<svg
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <rect width="18" height="18" x="3" y="3" rx="2" />
  <path d="M9 3v18" />
  <path d="M9 15h12" />
</svg>
`, Tr = `<svg
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
  <polyline points="7 10 12 15 17 10" />
  <line x1="12" x2="12" y1="15" y2="3" />
</svg>
`, Lr = `<svg
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
  <polyline points="17 8 12 3 7 8" />
  <line x1="12" x2="12" y1="3" y2="15" />
</svg>
`, Rr = `<svg
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M4.037 4.688a.495.495 0 0 1 .651-.651l16 6.5a.5.5 0 0 1-.063.947l-6.124 1.58a2 2 0 0 0-1.438 1.435l-1.579 6.126a.5.5 0 0 1-.947.063z" />
</svg>
`, Pr = `<svg
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M12.034 12.681a.498.498 0 0 1 .647-.647l9 3.5a.5.5 0 0 1-.033.943l-3.444 1.068a1 1 0 0 0-.66.66l-1.067 3.443a.5.5 0 0 1-.943.033z" />
  <path d="M5 3a2 2 0 0 0-2 2" />
  <path d="M19 3a2 2 0 0 1 2 2" />
  <path d="M5 21a2 2 0 0 1-2-2" />
  <path d="M9 3h1" />
  <path d="M9 21h2" />
  <path d="M14 3h1" />
  <path d="M3 9v1" />
  <path d="M21 9v2" />
  <path d="M3 14v1" />
</svg>
`, Dr = `<svg
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
  <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
</svg>
`, Br = `<svg
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <rect width="6" height="14" x="6" y="5" rx="2" />
  <rect width="6" height="10" x="16" y="7" rx="2" />
  <path d="M2 2v20" />
</svg>
`, jr = `<svg
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <rect width="6" height="14" x="2" y="5" rx="2" />
  <rect width="6" height="10" x="16" y="7" rx="2" />
  <path d="M12 2v20" />
</svg>
`, Ur = `<svg
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <rect width="6" height="14" x="2" y="5" rx="2" />
  <rect width="6" height="10" x="12" y="7" rx="2" />
  <path d="M22 2v20" />
</svg>
`, Vr = `<svg
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <rect width="14" height="6" x="5" y="16" rx="2" />
  <rect width="10" height="6" x="7" y="6" rx="2" />
  <path d="M2 2h20" />
</svg>
`, Gr = `<svg
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <rect width="14" height="6" x="5" y="16" rx="2" />
  <rect width="10" height="6" x="7" y="2" rx="2" />
  <path d="M2 12h20" />
</svg>
`, Fr = `<svg
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <rect width="14" height="6" x="5" y="12" rx="2" />
  <rect width="10" height="6" x="7" y="2" rx="2" />
  <path d="M2 22h20" />
</svg>
`, Qr = `<svg
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <rect width="6" height="14" x="3" y="5" rx="2" />
  <rect width="6" height="10" x="15" y="7" rx="2" />
  <path d="M3 2v20" />
  <path d="M21 2v20" />
</svg>
`, zr = `<svg
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <rect width="14" height="6" x="5" y="15" rx="2" />
  <rect width="10" height="6" x="7" y="3" rx="2" />
  <path d="M2 21h20" />
  <path d="M2 3h20" />
</svg>
`, qr = `<svg
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M14 21h1" />
  <path d="M14 3h1" />
  <path d="M19 3a2 2 0 0 1 2 2" />
  <path d="M21 14v1" />
  <path d="M21 19a2 2 0 0 1-2 2" />
  <path d="M21 9v1" />
  <path d="M3 14v1" />
  <path d="M3 9v1" />
  <path d="M5 21a2 2 0 0 1-2-2" />
  <path d="M5 3a2 2 0 0 0-2 2" />
  <path d="M7 12h10" />
  <path d="M7 16h6" />
  <path d="M7 8h8" />
  <path d="M9 21h1" />
  <path d="M9 3h1" />
</svg>
`, Hr = `<svg
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M3 7V5c0-1.1.9-2 2-2h2" />
  <path d="M17 3h2c1.1 0 2 .9 2 2v2" />
  <path d="M21 17v2c0 1.1-.9 2-2 2h-2" />
  <path d="M7 21H5c-1.1 0-2-.9-2-2v-2" />
  <rect width="7" height="5" x="7" y="7" rx="1" />
  <rect width="7" height="5" x="10" y="12" rx="1" />
</svg>
`, Wr = `<svg
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m14.622 17.897-10.68-2.913" />
  <path d="M18.376 2.622a1 1 0 1 1 3.002 3.002L17.36 9.643a.5.5 0 0 0 0 .707l.944.944a2.41 2.41 0 0 1 0 3.408l-.944.944a.5.5 0 0 1-.707 0L8.354 7.348a.5.5 0 0 1 0-.707l.944-.944a2.41 2.41 0 0 1 3.408 0l.944.944a.5.5 0 0 0 .707 0z" />
  <path d="M9 8c-1.804 2.71-3.97 3.46-6.583 3.948a.507.507 0 0 0-.302.819l7.32 8.883a1 1 0 0 0 1.185.204C12.735 20.405 16 16.792 16 15" />
</svg>
`, Xr = `<svg
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
  <path d="M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z" />
</svg>
`, $r = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <path d="M12 12v5.5a1 1 0 01-7 0V10"/>
  <path d="M17 21v-2a1 1 0 01-1-1v-2"/>
  <path d="M19 13.343V6.5a3.5 3.5 0 00-6.997-.154"/>
  <path d="M19 19h-2"/>
  <path d="m2 2 20 20"/>
  <path d="M20 14a2 2 0 012 2v.343"/>
  <path d="M3 5h2"/>
  <path d="M8 8a2 2 0 01-2 2H4a2 2 0 01-2-2V6a1 1 0 011-1V3"/>
</svg>
`, Kr = `<svg
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M13 7 8.7 2.7a2.41 2.41 0 0 0-3.4 0L2.7 5.3a2.41 2.41 0 0 0 0 3.4L7 13" />
  <path d="m8 6 2-2" />
  <path d="m18 16 2-2" />
  <path d="m17 11 4.3 4.3c.94.94.94 2.46 0 3.4l-2.6 2.6c-.94.94-2.46.94-3.4 0L11 17" />
  <path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" />
  <path d="m15 5 4 4" />
</svg>
`, Yr = `<svg
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <polyline points="4 7 4 4 20 4 20 7" />
  <line x1="9" x2="15" y1="20" y2="20" />
  <line x1="12" x2="12" y1="4" y2="20" />
</svg>
`, Zr = `<svg
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="m3 15 4-8 4 8" />
  <path d="M4 13h6" />
  <circle cx="18" cy="12" r="3" />
  <path d="M21 9v6" />
</svg>
`, Jr = `<svg
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M3 6h18" />
  <path d="M7 12h10" />
  <path d="M10 18h4" />
</svg>
`, ei = `<svg
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M3 6h18" />
  <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
  <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
  <line x1="10" x2="10" y1="11" y2="17" />
  <line x1="14" x2="14" y1="11" y2="17" />
</svg>
`, ti = `<svg
  xmlns="http://www.w3.org/2000/svg"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
  <path d="M3 3v5h5" />
</svg>
`;
function ni(t) {
  const e = { select: Rr, box: Pr, move: br, route: yr, erase: wr, rotate: xr, "mirror-x": vr, "mirror-y": Er }, n = { left: Br, right: Ur, top: Vr, bottom: Fr, "center-x": jr, "center-y": Gr, "space-x": Qr, "space-y": zr }, i = { "zoom-in": Sr, "zoom-out": Nr, fit: kr, "wire-undo": _r, "wire-redo": Cr, "auto-route": Ar, "pin-editor": Bt, "pin-info": Bt, "pin-details": Bt, fullscreen: Mr, "exit-fullscreen": Or, "reset-windows": Ir, "open-download": Tr, upload: Lr }, r = (l, o) => {
    if (!l) return;
    const d = l.title || l.getAttribute("aria-label") || l.textContent;
    l.setAttribute("aria-label", d), l.title = d, l.innerHTML = o, l.firstElementChild.setAttribute("aria-hidden", "true"), l.firstElementChild.setAttribute("focusable", "false"), l.classList.add("spice-icon-button");
  };
  r(t.querySelector("#spice-copy"), Dr), r(t.querySelector("#spice-label-delete"), ei), r(t.querySelector("#spice-label-reset-all"), ti);
  for (const l of t.querySelectorAll("[data-text-icon]"))
    l.innerHTML = { font: Yr, size: Zr, verbosity: Jr }[l.dataset.textIcon], l.setAttribute("aria-hidden", "true");
  r(t.querySelector("#spice-label-edit"), qr), r(t.querySelector("#spice-group"), Hr), r(t.querySelector("#spice-block-edit"), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="16" rx="2"/><path d="M2 8h3M2 16h3M19 8h3M19 16h3M9 14l6-6M11 8h4v4"/></svg>'), r(t.querySelector("#spice-layout-brush"), Wr), r(t.querySelector("#spice-interactive"), Xr), r(t.querySelector("#spice-flywire"), $r);
  const a = t.querySelector("#spice-generate");
  r(a, Kr), a.setAttribute("aria-label", "Generate schematic"), a.classList.remove("spice-icon-button"), a.classList.add("spice-generate-button");
  const c = a.querySelector("svg");
  Object.assign(c.style, { width: "1em", height: "1em", color: "#fff", stroke: "#fff" });
  for (const l of c.querySelectorAll("path")) Object.assign(l.style, { stroke: "#fff", fill: "none" });
  const s = document.createElement("span");
  s.textContent = "Generate", a.prepend(s);
  for (const [l, o] of Object.entries(n)) r(t.querySelector(`[data-editor-arrange="${l}"]`), o);
  for (const [l, o] of Object.entries(e)) r(t.querySelector(`[data-editor-mode="${l}"]`), o);
  for (const [l, o] of Object.entries(i)) r(t.querySelector("#spice-" + l), o);
}
function oi(t) {
  if (Object.prototype.hasOwnProperty.call(t, "__esModule")) return t;
  var e = t.default;
  if (typeof e == "function") {
    var n = function i() {
      var r = !1;
      try {
        r = this instanceof i;
      } catch {
      }
      return r ? Reflect.construct(e, arguments, this.constructor) : e.apply(this, arguments);
    };
    n.prototype = e.prototype;
  } else n = {};
  return Object.defineProperty(n, "__esModule", { value: !0 }), Object.keys(t).forEach(function(i) {
    var r = Object.getOwnPropertyDescriptor(t, i);
    Object.defineProperty(n, i, r.get ? r : {
      enumerable: !0,
      get: function() {
        return t[i];
      }
    });
  }), n;
}
var jt = {};
const ri = {}, ii = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: ri
}, Symbol.toStringTag, { value: "Module" })), si = /* @__PURE__ */ oi(ii);
var bn;
function ai() {
  return bn || (bn = 1, (function(t) {
    (function(e) {
      e.parser = function(E, w) {
        return new i(E, w);
      }, e.SAXParser = i, e.SAXStream = g, e.createStream = o, e.MAX_BUFFER_LENGTH = 64 * 1024;
      var n = [
        "comment",
        "sgmlDecl",
        "textNode",
        "tagName",
        "doctype",
        "procInstName",
        "procInstBody",
        "entity",
        "attribName",
        "attribValue",
        "cdata",
        "script"
      ];
      e.EVENTS = [
        "text",
        "processinginstruction",
        "sgmldeclaration",
        "doctype",
        "comment",
        "opentagstart",
        "attribute",
        "opentag",
        "closetag",
        "opencdata",
        "cdata",
        "closecdata",
        "error",
        "end",
        "ready",
        "script",
        "opennamespace",
        "closenamespace"
      ];
      function i(E, w) {
        if (!(this instanceof i))
          return new i(E, w);
        var D = this;
        a(D), D.q = D.c = "", D.bufferCheckPosition = e.MAX_BUFFER_LENGTH, D.encoding = null, D.opt = w || {}, D.opt.lowercase = D.opt.lowercase || D.opt.lowercasetags, D.looseCase = D.opt.lowercase ? "toLowerCase" : "toUpperCase", D.opt.maxEntityCount = D.opt.maxEntityCount || 512, D.opt.maxEntityDepth = D.opt.maxEntityDepth || 4, D.entityCount = D.entityDepth = 0, D.tags = [], D.closed = D.closedRoot = D.sawRoot = !1, D.tag = D.error = null, D.strict = !!E, D.noscript = !!(E || D.opt.noscript), D.state = v.BEGIN, D.strictEntities = D.opt.strictEntities, D.ENTITIES = D.strictEntities ? Object.create(e.XML_ENTITIES) : Object.create(e.ENTITIES), D.attribList = [], D.opt.xmlns && (D.ns = Object.create(b)), D.opt.unquotedAttributeValues === void 0 && (D.opt.unquotedAttributeValues = !E), D.trackPosition = D.opt.position !== !1, D.trackPosition && (D.position = D.line = D.column = 0), K(D, "onready");
      }
      Object.create || (Object.create = function(E) {
        function w() {
        }
        w.prototype = E;
        var D = new w();
        return D;
      }), Object.keys || (Object.keys = function(E) {
        var w = [];
        for (var D in E) E.hasOwnProperty(D) && w.push(D);
        return w;
      });
      function r(E) {
        for (var w = Math.max(e.MAX_BUFFER_LENGTH, 10), D = 0, T = 0, re = n.length; T < re; T++) {
          var Z = E[n[T]].length;
          if (Z > w)
            switch (n[T]) {
              case "textNode":
                J(E);
                break;
              case "cdata":
                F(E, "oncdata", E.cdata), E.cdata = "";
                break;
              case "script":
                F(E, "onscript", E.script), E.script = "";
                break;
              default:
                ie(E, "Max buffer length exceeded: " + n[T]);
            }
          D = Math.max(D, Z);
        }
        var he = e.MAX_BUFFER_LENGTH - D;
        E.bufferCheckPosition = he + E.position;
      }
      function a(E) {
        for (var w = 0, D = n.length; w < D; w++)
          E[n[w]] = "";
      }
      function c(E) {
        J(E), E.cdata !== "" && (F(E, "oncdata", E.cdata), E.cdata = ""), E.script !== "" && (F(E, "onscript", E.script), E.script = "");
      }
      i.prototype = {
        end: function() {
          se(this);
        },
        write: xt,
        resume: function() {
          return this.error = null, this;
        },
        close: function() {
          return this.write(null);
        },
        flush: function() {
          c(this);
        }
      };
      var s;
      try {
        s = si.Stream;
      } catch {
        s = function() {
        };
      }
      s || (s = function() {
      });
      var l = e.EVENTS.filter(function(E) {
        return E !== "error" && E !== "end";
      });
      function o(E, w) {
        return new g(E, w);
      }
      function d(E, w) {
        if (E.length >= 2) {
          if (E[0] === 255 && E[1] === 254)
            return "utf-16le";
          if (E[0] === 254 && E[1] === 255)
            return "utf-16be";
        }
        return E.length >= 3 && E[0] === 239 && E[1] === 187 && E[2] === 191 ? "utf8" : E.length >= 4 ? E[0] === 60 && E[1] === 0 && E[2] === 63 && E[3] === 0 ? "utf-16le" : E[0] === 0 && E[1] === 60 && E[2] === 0 && E[3] === 63 ? "utf-16be" : "utf8" : w ? "utf8" : null;
      }
      function g(E, w) {
        if (!(this instanceof g))
          return new g(E, w);
        s.apply(this), this._parser = new i(E, w), this.writable = !0, this.readable = !0;
        var D = this;
        this._parser.onend = function() {
          D.emit("end");
        }, this._parser.onerror = function(T) {
          D.emit("error", T), D._parser.error = null;
        }, this._decoder = null, this._decoderBuffer = null, l.forEach(function(T) {
          Object.defineProperty(D, "on" + T, {
            get: function() {
              return D._parser["on" + T];
            },
            set: function(re) {
              if (!re)
                return D.removeAllListeners(T), D._parser["on" + T] = re, re;
              D.on(T, re);
            },
            enumerable: !0,
            configurable: !1
          });
        });
      }
      g.prototype = Object.create(s.prototype, {
        constructor: {
          value: g
        }
      }), g.prototype._decodeBuffer = function(E, w) {
        if (this._decoderBuffer && (E = Buffer.concat([this._decoderBuffer, E]), this._decoderBuffer = null), !this._decoder) {
          var D = d(E, w);
          if (!D)
            return this._decoderBuffer = E, "";
          this._parser.encoding = D, this._decoder = new TextDecoder(D);
        }
        return this._decoder.decode(E, { stream: !w });
      }, g.prototype.write = function(E) {
        if (typeof Buffer == "function" && typeof Buffer.isBuffer == "function" && Buffer.isBuffer(E))
          E = this._decodeBuffer(E, !1);
        else if (this._decoderBuffer) {
          var w = this._decodeBuffer(Buffer.alloc(0), !0);
          w && (this._parser.write(w), this.emit("data", w));
        }
        return this._parser.write(E.toString()), this.emit("data", E), !0;
      }, g.prototype.end = function(E) {
        if (E && E.length && this.write(E), this._decoderBuffer) {
          var w = this._decodeBuffer(Buffer.alloc(0), !0);
          w && (this._parser.write(w), this.emit("data", w));
        } else if (this._decoder) {
          var D = this._decoder.decode();
          D && (this._parser.write(D), this.emit("data", D));
        }
        return this._parser.end(), !0;
      }, g.prototype.on = function(E, w) {
        var D = this;
        return !D._parser["on" + E] && l.indexOf(E) !== -1 && (D._parser["on" + E] = function() {
          var T = arguments.length === 1 ? [arguments[0]] : Array.apply(null, arguments);
          T.splice(0, 0, E), D.emit.apply(D, T);
        }), s.prototype.on.call(D, E, w);
      };
      var f = /^\[CDATA\[$/i, u = /^DOCTYPE$/i, h = "http://www.w3.org/XML/1998/namespace", p = "http://www.w3.org/2000/xmlns/", b = { xml: h, xmlns: p }, m = /[:_A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD]/, y = /[:_A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\u00B7\u0300-\u036F\u203F-\u2040.\d-]/, k = /[#:_A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD]/, N = /[#:_A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\u00B7\u0300-\u036F\u203F-\u2040.\d-]/;
      function M(E) {
        return E === " " || E === `
` || E === "\r" || E === "	";
      }
      function C(E) {
        return E === '"' || E === "'";
      }
      function A(E) {
        return E === ">" || M(E);
      }
      function L(E, w) {
        return E.test(w);
      }
      function S(E, w) {
        return !L(E, w);
      }
      var v = 0;
      e.STATE = {
        BEGIN: v++,
        // leading byte order mark or whitespace
        BEGIN_WHITESPACE: v++,
        // leading whitespace
        TEXT: v++,
        // general stuff
        TEXT_ENTITY: v++,
        // &amp and such.
        OPEN_WAKA: v++,
        // <
        SGML_DECL: v++,
        // <!BLARG
        SGML_DECL_QUOTED: v++,
        // <!BLARG foo "bar
        DOCTYPE: v++,
        // <!DOCTYPE
        DOCTYPE_QUOTED: v++,
        // <!DOCTYPE "//blah
        DOCTYPE_DTD: v++,
        // <!DOCTYPE "//blah" [ ...
        DOCTYPE_DTD_QUOTED: v++,
        // <!DOCTYPE "//blah" [ "foo
        COMMENT_STARTING: v++,
        // <!-
        COMMENT: v++,
        // <!--
        COMMENT_ENDING: v++,
        // <!-- blah -
        COMMENT_ENDED: v++,
        // <!-- blah --
        CDATA: v++,
        // <![CDATA[ something
        CDATA_ENDING: v++,
        // ]
        CDATA_ENDING_2: v++,
        // ]]
        PROC_INST: v++,
        // <?hi
        PROC_INST_BODY: v++,
        // <?hi there
        PROC_INST_ENDING: v++,
        // <?hi "there" ?
        OPEN_TAG: v++,
        // <strong
        OPEN_TAG_SLASH: v++,
        // <strong /
        ATTRIB: v++,
        // <a
        ATTRIB_NAME: v++,
        // <a foo
        ATTRIB_NAME_SAW_WHITE: v++,
        // <a foo _
        ATTRIB_VALUE: v++,
        // <a foo=
        ATTRIB_VALUE_QUOTED: v++,
        // <a foo="bar
        ATTRIB_VALUE_CLOSED: v++,
        // <a foo="bar"
        ATTRIB_VALUE_UNQUOTED: v++,
        // <a foo=bar
        ATTRIB_VALUE_ENTITY_Q: v++,
        // <foo bar="&quot;"
        ATTRIB_VALUE_ENTITY_U: v++,
        // <foo bar=&quot
        CLOSE_TAG: v++,
        // </a
        CLOSE_TAG_SAW_WHITE: v++,
        // </a   >
        SCRIPT: v++,
        // <script> ...
        SCRIPT_ENDING: v++
        // <script> ... <
      }, e.XML_ENTITIES = Object.assign(/* @__PURE__ */ Object.create(null), {
        amp: "&",
        gt: ">",
        lt: "<",
        quot: '"',
        apos: "'"
      }), e.ENTITIES = Object.assign(/* @__PURE__ */ Object.create(null), {
        amp: "&",
        gt: ">",
        lt: "<",
        quot: '"',
        apos: "'",
        AElig: 198,
        Aacute: 193,
        Acirc: 194,
        Agrave: 192,
        Aring: 197,
        Atilde: 195,
        Auml: 196,
        Ccedil: 199,
        ETH: 208,
        Eacute: 201,
        Ecirc: 202,
        Egrave: 200,
        Euml: 203,
        Iacute: 205,
        Icirc: 206,
        Igrave: 204,
        Iuml: 207,
        Ntilde: 209,
        Oacute: 211,
        Ocirc: 212,
        Ograve: 210,
        Oslash: 216,
        Otilde: 213,
        Ouml: 214,
        THORN: 222,
        Uacute: 218,
        Ucirc: 219,
        Ugrave: 217,
        Uuml: 220,
        Yacute: 221,
        aacute: 225,
        acirc: 226,
        aelig: 230,
        agrave: 224,
        aring: 229,
        atilde: 227,
        auml: 228,
        ccedil: 231,
        eacute: 233,
        ecirc: 234,
        egrave: 232,
        eth: 240,
        euml: 235,
        iacute: 237,
        icirc: 238,
        igrave: 236,
        iuml: 239,
        ntilde: 241,
        oacute: 243,
        ocirc: 244,
        ograve: 242,
        oslash: 248,
        otilde: 245,
        ouml: 246,
        szlig: 223,
        thorn: 254,
        uacute: 250,
        ucirc: 251,
        ugrave: 249,
        uuml: 252,
        yacute: 253,
        yuml: 255,
        copy: 169,
        reg: 174,
        nbsp: 160,
        iexcl: 161,
        cent: 162,
        pound: 163,
        curren: 164,
        yen: 165,
        brvbar: 166,
        sect: 167,
        uml: 168,
        ordf: 170,
        laquo: 171,
        not: 172,
        shy: 173,
        macr: 175,
        deg: 176,
        plusmn: 177,
        sup1: 185,
        sup2: 178,
        sup3: 179,
        acute: 180,
        micro: 181,
        para: 182,
        middot: 183,
        cedil: 184,
        ordm: 186,
        raquo: 187,
        frac14: 188,
        frac12: 189,
        frac34: 190,
        iquest: 191,
        times: 215,
        divide: 247,
        OElig: 338,
        oelig: 339,
        Scaron: 352,
        scaron: 353,
        Yuml: 376,
        fnof: 402,
        circ: 710,
        tilde: 732,
        Alpha: 913,
        Beta: 914,
        Gamma: 915,
        Delta: 916,
        Epsilon: 917,
        Zeta: 918,
        Eta: 919,
        Theta: 920,
        Iota: 921,
        Kappa: 922,
        Lambda: 923,
        Mu: 924,
        Nu: 925,
        Xi: 926,
        Omicron: 927,
        Pi: 928,
        Rho: 929,
        Sigma: 931,
        Tau: 932,
        Upsilon: 933,
        Phi: 934,
        Chi: 935,
        Psi: 936,
        Omega: 937,
        alpha: 945,
        beta: 946,
        gamma: 947,
        delta: 948,
        epsilon: 949,
        zeta: 950,
        eta: 951,
        theta: 952,
        iota: 953,
        kappa: 954,
        lambda: 955,
        mu: 956,
        nu: 957,
        xi: 958,
        omicron: 959,
        pi: 960,
        rho: 961,
        sigmaf: 962,
        sigma: 963,
        tau: 964,
        upsilon: 965,
        phi: 966,
        chi: 967,
        psi: 968,
        omega: 969,
        thetasym: 977,
        upsih: 978,
        piv: 982,
        ensp: 8194,
        emsp: 8195,
        thinsp: 8201,
        zwnj: 8204,
        zwj: 8205,
        lrm: 8206,
        rlm: 8207,
        ndash: 8211,
        mdash: 8212,
        lsquo: 8216,
        rsquo: 8217,
        sbquo: 8218,
        ldquo: 8220,
        rdquo: 8221,
        bdquo: 8222,
        dagger: 8224,
        Dagger: 8225,
        bull: 8226,
        hellip: 8230,
        permil: 8240,
        prime: 8242,
        Prime: 8243,
        lsaquo: 8249,
        rsaquo: 8250,
        oline: 8254,
        frasl: 8260,
        euro: 8364,
        image: 8465,
        weierp: 8472,
        real: 8476,
        trade: 8482,
        alefsym: 8501,
        larr: 8592,
        uarr: 8593,
        rarr: 8594,
        darr: 8595,
        harr: 8596,
        crarr: 8629,
        lArr: 8656,
        uArr: 8657,
        rArr: 8658,
        dArr: 8659,
        hArr: 8660,
        forall: 8704,
        part: 8706,
        exist: 8707,
        empty: 8709,
        nabla: 8711,
        isin: 8712,
        notin: 8713,
        ni: 8715,
        prod: 8719,
        sum: 8721,
        minus: 8722,
        lowast: 8727,
        radic: 8730,
        prop: 8733,
        infin: 8734,
        ang: 8736,
        and: 8743,
        or: 8744,
        cap: 8745,
        cup: 8746,
        int: 8747,
        there4: 8756,
        sim: 8764,
        cong: 8773,
        asymp: 8776,
        ne: 8800,
        equiv: 8801,
        le: 8804,
        ge: 8805,
        sub: 8834,
        sup: 8835,
        nsub: 8836,
        sube: 8838,
        supe: 8839,
        oplus: 8853,
        otimes: 8855,
        perp: 8869,
        sdot: 8901,
        lceil: 8968,
        rceil: 8969,
        lfloor: 8970,
        rfloor: 8971,
        lang: 9001,
        rang: 9002,
        loz: 9674,
        spades: 9824,
        clubs: 9827,
        hearts: 9829,
        diams: 9830
      }), Object.keys(e.ENTITIES).forEach(function(E) {
        var w = e.ENTITIES[E], D = typeof w == "number" ? String.fromCharCode(w) : w;
        e.ENTITIES[E] = D;
      });
      for (var V in e.STATE)
        e.STATE[e.STATE[V]] = V;
      v = e.STATE;
      function K(E, w, D) {
        E[w] && E[w](D);
      }
      function $(E) {
        var w = E && E.match(/(?:^|\s)encoding\s*=\s*(['"])([^'"]+)\1/i);
        return w ? w[2] : null;
      }
      function Y(E) {
        return E ? E.toLowerCase().replace(/[^a-z0-9]/g, "") : null;
      }
      function te(E, w) {
        const D = Y(E), T = Y(w);
        return !D || !T ? !0 : T === "utf16" ? D === "utf16le" || D === "utf16be" : D === T;
      }
      function P(E, w) {
        if (!(!E.strict || !E.encoding || !w || w.name !== "xml")) {
          var D = $(w.body);
          D && !te(E.encoding, D) && oe(
            E,
            "XML declaration encoding " + D + " does not match detected stream encoding " + E.encoding.toUpperCase()
          );
        }
      }
      function F(E, w, D) {
        E.textNode && J(E), K(E, w, D);
      }
      function J(E) {
        E.textNode = X(E.opt, E.textNode), E.textNode && K(E, "ontext", E.textNode), E.textNode = "";
      }
      function X(E, w) {
        return E.trim && (w = w.trim()), E.normalize && (w = w.replace(/\s+/g, " ")), w;
      }
      function ie(E, w) {
        return J(E), E.trackPosition && (w += `
Line: ` + E.line + `
Column: ` + E.column + `
Char: ` + E.c), w = new Error(w), E.error = w, K(E, "onerror", w), E;
      }
      function se(E) {
        return E.sawRoot && !E.closedRoot && oe(E, "Unclosed root tag"), E.state !== v.BEGIN && E.state !== v.BEGIN_WHITESPACE && E.state !== v.TEXT && ie(E, "Unexpected end"), J(E), E.c = "", E.closed = !0, K(E, "onend"), i.call(E, E.strict, E.opt), E;
      }
      function oe(E, w) {
        if (typeof E != "object" || !(E instanceof i))
          throw new Error("bad call to strictFail");
        E.strict && ie(E, w);
      }
      function Te(E) {
        E.strict || (E.tagName = E.tagName[E.looseCase]());
        var w = E.tags[E.tags.length - 1] || E, D = E.tag = { name: E.tagName, attributes: {} };
        E.opt.xmlns && (D.ns = w.ns), E.attribList.length = 0, F(E, "onopentagstart", D);
      }
      function Ne(E, w) {
        var D = E.indexOf(":"), T = D < 0 ? ["", E] : E.split(":"), re = T[0], Z = T[1];
        return w && E === "xmlns" && (re = "xmlns", Z = ""), { prefix: re, local: Z };
      }
      function ke(E) {
        if (E.strict || (E.attribName = E.attribName[E.looseCase]()), E.attribList.indexOf(E.attribName) !== -1 || E.tag.attributes.hasOwnProperty(E.attribName)) {
          E.attribName = E.attribValue = "";
          return;
        }
        if (E.opt.xmlns) {
          var w = Ne(E.attribName, !0), D = w.prefix, T = w.local;
          if (D === "xmlns")
            if (T === "xml" && E.attribValue !== h)
              oe(
                E,
                "xml: prefix must be bound to " + h + `
Actual: ` + E.attribValue
              );
            else if (T === "xmlns" && E.attribValue !== p)
              oe(
                E,
                "xmlns: prefix must be bound to " + p + `
Actual: ` + E.attribValue
              );
            else {
              var re = E.tag, Z = E.tags[E.tags.length - 1] || E;
              re.ns === Z.ns && (re.ns = Object.create(Z.ns)), re.ns[T] = E.attribValue;
            }
          E.attribList.push([E.attribName, E.attribValue]);
        } else
          E.tag.attributes[E.attribName] = E.attribValue, F(E, "onattribute", {
            name: E.attribName,
            value: E.attribValue
          });
        E.attribName = E.attribValue = "";
      }
      function ve(E, w) {
        if (E.opt.xmlns) {
          var D = E.tag, T = Ne(E.tagName);
          D.prefix = T.prefix, D.local = T.local, D.uri = D.ns[T.prefix] || "", D.prefix && !D.uri && (oe(
            E,
            "Unbound namespace prefix: " + JSON.stringify(E.tagName)
          ), D.uri = T.prefix);
          var re = E.tags[E.tags.length - 1] || E;
          D.ns && re.ns !== D.ns && Object.keys(D.ns).forEach(function(H) {
            F(E, "onopennamespace", {
              prefix: H,
              uri: D.ns[H]
            });
          });
          for (var Z = 0, he = E.attribList.length; Z < he; Z++) {
            var fe = E.attribList[Z], ae = fe[0], Ae = fe[1], ge = Ne(ae, !0), me = ge.prefix, Ue = ge.local, O = me === "" ? "" : D.ns[me] || "", q = {
              name: ae,
              value: Ae,
              prefix: me,
              local: Ue,
              uri: O
            };
            me && me !== "xmlns" && !O && (oe(
              E,
              "Unbound namespace prefix: " + JSON.stringify(me)
            ), q.uri = me), E.tag.attributes[ae] = q, F(E, "onattribute", q);
          }
          E.attribList.length = 0;
        }
        E.tag.isSelfClosing = !!w, E.sawRoot = !0, E.tags.push(E.tag), F(E, "onopentag", E.tag), w || (!E.noscript && E.tagName.toLowerCase() === "script" ? E.state = v.SCRIPT : E.state = v.TEXT, E.tag = null, E.tagName = ""), E.attribName = E.attribValue = "", E.attribList.length = 0;
      }
      function Ee(E) {
        if (!E.tagName) {
          oe(E, "Weird empty close tag."), E.textNode += "</>", E.state = v.TEXT;
          return;
        }
        if (E.script) {
          if (E.tagName !== "script") {
            E.script += "</" + E.tagName + ">", E.tagName = "", E.state = v.SCRIPT;
            return;
          }
          F(E, "onscript", E.script), E.script = "";
        }
        var w = E.tags.length, D = E.tagName;
        E.strict || (D = D[E.looseCase]());
        for (var T = D; w--; ) {
          var re = E.tags[w];
          if (re.name !== T)
            oe(E, "Unexpected close tag");
          else
            break;
        }
        if (w < 0) {
          oe(E, "Unmatched closing tag: " + E.tagName), E.textNode += "</" + E.tagName + ">", E.state = v.TEXT;
          return;
        }
        E.tagName = D;
        for (var Z = E.tags.length; Z-- > w; ) {
          var he = E.tag = E.tags.pop();
          E.tagName = E.tag.name, F(E, "onclosetag", E.tagName);
          var fe = {};
          for (var ae in he.ns)
            fe[ae] = he.ns[ae];
          var Ae = E.tags[E.tags.length - 1] || E;
          E.opt.xmlns && he.ns !== Ae.ns && Object.keys(he.ns).forEach(function(ge) {
            var me = he.ns[ge];
            F(E, "onclosenamespace", { prefix: ge, uri: me });
          });
        }
        w === 0 && (E.closedRoot = !0), E.tagName = E.attribValue = E.attribName = "", E.attribList.length = 0, E.state = v.TEXT;
      }
      function at(E) {
        var w = E.entity, D = w.toLowerCase(), T, re = "";
        return E.ENTITIES[w] ? E.ENTITIES[w] : E.ENTITIES[D] ? E.ENTITIES[D] : (w = D, w.charAt(0) === "#" && (w.charAt(1) === "x" ? (w = w.slice(2), T = parseInt(w, 16), re = T.toString(16)) : (w = w.slice(1), T = parseInt(w, 10), re = T.toString(10))), w = w.replace(/^0+/, ""), isNaN(T) || re.toLowerCase() !== w || T < 0 || T > 1114111 || !Qe(T) ? (oe(E, "Invalid character entity"), "&" + E.entity + ";") : String.fromCodePoint(T));
      }
      function Qe(E) {
        return E === 9 || E === 10 || E === 13 || E >= 32 && E <= 55295 || E >= 57344 && E <= 65533 || E >= 65536 && E <= 1114111;
      }
      function De(E, w) {
        w === "<" ? (E.state = v.OPEN_WAKA, E.startTagPosition = E.position) : M(w) || (oe(E, "Non-whitespace before first tag."), E.textNode = w, E.state = v.TEXT);
      }
      function _e(E, w) {
        var D = "";
        return w < E.length && (D = E.charAt(w)), D;
      }
      function xt(E) {
        var w = this;
        if (this.error)
          throw this.error;
        if (w.closed)
          return ie(
            w,
            "Cannot write after close. Assign an onready handler."
          );
        if (E === null)
          return se(w);
        typeof E == "object" && (E = E.toString());
        for (var D = 0, T = ""; T = _e(E, D++), w.c = T, !!T; )
          switch (w.trackPosition && (w.position++, T === `
` ? (w.line++, w.column = 0) : w.column++), w.state) {
            case v.BEGIN:
              if (w.state = v.BEGIN_WHITESPACE, T === "\uFEFF")
                continue;
              De(w, T);
              continue;
            case v.BEGIN_WHITESPACE:
              De(w, T);
              continue;
            case v.TEXT:
              if (w.sawRoot && !w.closedRoot) {
                for (var Z = D - 1; T && T !== "<" && T !== "&"; )
                  T = _e(E, D++), T && w.trackPosition && (w.position++, T === `
` ? (w.line++, w.column = 0) : w.column++);
                w.textNode += E.substring(Z, D - 1);
              }
              T === "<" && !(w.sawRoot && w.closedRoot && !w.strict) ? (w.state = v.OPEN_WAKA, w.startTagPosition = w.position) : (!M(T) && (!w.sawRoot || w.closedRoot) && oe(w, "Text data outside of root node."), T === "&" ? w.state = v.TEXT_ENTITY : w.textNode += T);
              continue;
            case v.SCRIPT:
              T === "<" ? w.state = v.SCRIPT_ENDING : w.script += T;
              continue;
            case v.SCRIPT_ENDING:
              T === "/" ? w.state = v.CLOSE_TAG : (w.script += "<" + T, w.state = v.SCRIPT);
              continue;
            case v.OPEN_WAKA:
              if (T === "!")
                w.state = v.SGML_DECL, w.sgmlDecl = "";
              else if (!M(T)) if (L(m, T))
                w.state = v.OPEN_TAG, w.tagName = T;
              else if (T === "/")
                w.state = v.CLOSE_TAG, w.tagName = "";
              else if (T === "?")
                w.state = v.PROC_INST, w.procInstName = w.procInstBody = "";
              else {
                if (oe(w, "Unencoded <"), w.startTagPosition + 1 < w.position) {
                  var re = w.position - w.startTagPosition;
                  T = new Array(re).join(" ") + T;
                }
                w.textNode += "<" + T, w.state = v.TEXT;
              }
              continue;
            case v.SGML_DECL:
              if (w.sgmlDecl + T === "--") {
                w.state = v.COMMENT, w.comment = "", w.sgmlDecl = "";
                continue;
              }
              w.doctype && w.doctype !== !0 && w.sgmlDecl ? (w.state = v.DOCTYPE_DTD, w.doctype += "<!" + w.sgmlDecl + T, w.sgmlDecl = "") : f.test(w.sgmlDecl + T) ? (F(w, "onopencdata"), w.state = v.CDATA, w.sgmlDecl = "", w.cdata = "") : u.test(w.sgmlDecl + T) ? (w.state = v.DOCTYPE, (w.doctype || w.sawRoot) && oe(
                w,
                "Inappropriately located doctype declaration"
              ), w.doctype = "", w.sgmlDecl = "") : T === ">" ? (F(w, "onsgmldeclaration", w.sgmlDecl), w.sgmlDecl = "", w.state = v.TEXT) : (C(T) && (w.state = v.SGML_DECL_QUOTED), w.sgmlDecl += T);
              continue;
            case v.SGML_DECL_QUOTED:
              T === w.q && (w.state = v.SGML_DECL, w.q = ""), w.sgmlDecl += T;
              continue;
            case v.DOCTYPE:
              T === ">" ? (w.state = v.TEXT, F(w, "ondoctype", w.doctype), w.doctype = !0) : (w.doctype += T, T === "[" ? w.state = v.DOCTYPE_DTD : C(T) && (w.state = v.DOCTYPE_QUOTED, w.q = T));
              continue;
            case v.DOCTYPE_QUOTED:
              w.doctype += T, T === w.q && (w.q = "", w.state = v.DOCTYPE);
              continue;
            case v.DOCTYPE_DTD:
              T === "]" ? (w.doctype += T, w.state = v.DOCTYPE) : T === "<" ? (w.state = v.OPEN_WAKA, w.startTagPosition = w.position) : C(T) ? (w.doctype += T, w.state = v.DOCTYPE_DTD_QUOTED, w.q = T) : w.doctype += T;
              continue;
            case v.DOCTYPE_DTD_QUOTED:
              w.doctype += T, T === w.q && (w.state = v.DOCTYPE_DTD, w.q = "");
              continue;
            case v.COMMENT:
              T === "-" ? w.state = v.COMMENT_ENDING : w.comment += T;
              continue;
            case v.COMMENT_ENDING:
              T === "-" ? (w.state = v.COMMENT_ENDED, w.comment = X(w.opt, w.comment), w.comment && F(w, "oncomment", w.comment), w.comment = "") : (w.comment += "-" + T, w.state = v.COMMENT);
              continue;
            case v.COMMENT_ENDED:
              T !== ">" ? (oe(w, "Malformed comment"), w.comment += "--" + T, w.state = v.COMMENT) : w.doctype && w.doctype !== !0 ? w.state = v.DOCTYPE_DTD : w.state = v.TEXT;
              continue;
            case v.CDATA:
              for (var Z = D - 1; T && T !== "]"; )
                T = _e(E, D++), T && w.trackPosition && (w.position++, T === `
` ? (w.line++, w.column = 0) : w.column++);
              w.cdata += E.substring(Z, D - 1), T === "]" && (w.state = v.CDATA_ENDING);
              continue;
            case v.CDATA_ENDING:
              T === "]" ? w.state = v.CDATA_ENDING_2 : (w.cdata += "]" + T, w.state = v.CDATA);
              continue;
            case v.CDATA_ENDING_2:
              T === ">" ? (w.cdata && F(w, "oncdata", w.cdata), F(w, "onclosecdata"), w.cdata = "", w.state = v.TEXT) : T === "]" ? w.cdata += "]" : (w.cdata += "]]" + T, w.state = v.CDATA);
              continue;
            case v.PROC_INST:
              T === "?" ? w.state = v.PROC_INST_ENDING : M(T) ? w.state = v.PROC_INST_BODY : w.procInstName += T;
              continue;
            case v.PROC_INST_BODY:
              if (!w.procInstBody && M(T))
                continue;
              T === "?" ? w.state = v.PROC_INST_ENDING : w.procInstBody += T;
              continue;
            case v.PROC_INST_ENDING:
              if (T === ">") {
                const Ae = {
                  name: w.procInstName,
                  body: w.procInstBody
                };
                P(w, Ae), F(w, "onprocessinginstruction", Ae), w.procInstName = w.procInstBody = "", w.state = v.TEXT;
              } else
                w.procInstBody += "?" + T, w.state = v.PROC_INST_BODY;
              continue;
            case v.OPEN_TAG:
              L(y, T) ? w.tagName += T : (Te(w), T === ">" ? ve(w) : T === "/" ? w.state = v.OPEN_TAG_SLASH : (M(T) || oe(w, "Invalid character in tag name"), w.state = v.ATTRIB));
              continue;
            case v.OPEN_TAG_SLASH:
              T === ">" ? (ve(w, !0), Ee(w)) : (oe(
                w,
                "Forward-slash in opening tag not followed by >"
              ), w.state = v.ATTRIB);
              continue;
            case v.ATTRIB:
              if (M(T))
                continue;
              T === ">" ? ve(w) : T === "/" ? w.state = v.OPEN_TAG_SLASH : L(m, T) ? (w.attribName = T, w.attribValue = "", w.state = v.ATTRIB_NAME) : oe(w, "Invalid attribute name");
              continue;
            case v.ATTRIB_NAME:
              T === "=" ? w.state = v.ATTRIB_VALUE : T === ">" ? (oe(w, "Attribute without value"), w.attribValue = w.attribName, ke(w), ve(w)) : M(T) ? w.state = v.ATTRIB_NAME_SAW_WHITE : L(y, T) ? w.attribName += T : oe(w, "Invalid attribute name");
              continue;
            case v.ATTRIB_NAME_SAW_WHITE:
              if (T === "=")
                w.state = v.ATTRIB_VALUE;
              else {
                if (M(T))
                  continue;
                oe(w, "Attribute without value"), w.tag.attributes[w.attribName] = "", w.attribValue = "", F(w, "onattribute", {
                  name: w.attribName,
                  value: ""
                }), w.attribName = "", T === ">" ? ve(w) : L(m, T) ? (w.attribName = T, w.state = v.ATTRIB_NAME) : (oe(w, "Invalid attribute name"), w.state = v.ATTRIB);
              }
              continue;
            case v.ATTRIB_VALUE:
              if (M(T))
                continue;
              C(T) ? (w.q = T, w.state = v.ATTRIB_VALUE_QUOTED) : (w.opt.unquotedAttributeValues || ie(w, "Unquoted attribute value"), w.state = v.ATTRIB_VALUE_UNQUOTED, w.attribValue = T);
              continue;
            case v.ATTRIB_VALUE_QUOTED:
              if (T !== w.q) {
                T === "&" ? w.state = v.ATTRIB_VALUE_ENTITY_Q : w.attribValue += T;
                continue;
              }
              ke(w), w.q = "", w.state = v.ATTRIB_VALUE_CLOSED;
              continue;
            case v.ATTRIB_VALUE_CLOSED:
              M(T) ? w.state = v.ATTRIB : T === ">" ? ve(w) : T === "/" ? w.state = v.OPEN_TAG_SLASH : L(m, T) ? (oe(w, "No whitespace between attributes"), w.attribName = T, w.attribValue = "", w.state = v.ATTRIB_NAME) : oe(w, "Invalid attribute name");
              continue;
            case v.ATTRIB_VALUE_UNQUOTED:
              if (!A(T)) {
                T === "&" ? w.state = v.ATTRIB_VALUE_ENTITY_U : w.attribValue += T;
                continue;
              }
              ke(w), T === ">" ? ve(w) : w.state = v.ATTRIB;
              continue;
            case v.CLOSE_TAG:
              if (w.tagName)
                T === ">" ? Ee(w) : L(y, T) ? w.tagName += T : w.script ? (w.script += "</" + w.tagName + T, w.tagName = "", w.state = v.SCRIPT) : (M(T) || oe(w, "Invalid tagname in closing tag"), w.state = v.CLOSE_TAG_SAW_WHITE);
              else {
                if (M(T))
                  continue;
                S(m, T) ? w.script ? (w.script += "</" + T, w.state = v.SCRIPT) : oe(w, "Invalid tagname in closing tag.") : w.tagName = T;
              }
              continue;
            case v.CLOSE_TAG_SAW_WHITE:
              if (M(T))
                continue;
              T === ">" ? Ee(w) : oe(w, "Invalid characters in closing tag");
              continue;
            case v.TEXT_ENTITY:
            case v.ATTRIB_VALUE_ENTITY_Q:
            case v.ATTRIB_VALUE_ENTITY_U:
              var he, fe;
              switch (w.state) {
                case v.TEXT_ENTITY:
                  he = v.TEXT, fe = "textNode";
                  break;
                case v.ATTRIB_VALUE_ENTITY_Q:
                  he = v.ATTRIB_VALUE_QUOTED, fe = "attribValue";
                  break;
                case v.ATTRIB_VALUE_ENTITY_U:
                  he = v.ATTRIB_VALUE_UNQUOTED, fe = "attribValue";
                  break;
              }
              if (T === ";") {
                var ae = at(w);
                w.opt.unparsedEntities && !Object.values(e.XML_ENTITIES).includes(ae) ? ((w.entityCount += 1) > w.opt.maxEntityCount && ie(
                  w,
                  "Parsed entity count exceeds max entity count"
                ), (w.entityDepth += 1) > w.opt.maxEntityDepth && ie(
                  w,
                  "Parsed entity depth exceeds max entity depth"
                ), w.entity = "", w.state = he, w.write(ae), w.entityDepth -= 1) : (w[fe] += ae, w.entity = "", w.state = he);
              } else L(w.entity.length ? N : k, T) ? w.entity += T : (oe(w, "Invalid character in entity name"), w[fe] += "&" + w.entity + T, w.entity = "", w.state = he);
              continue;
            default:
              throw new Error(w, "Unknown state: " + w.state);
          }
        return w.position >= w.bufferCheckPosition && r(w), w;
      }
      String.fromCodePoint || (function() {
        var E = String.fromCharCode, w = Math.floor, D = function() {
          var T = 16384, re = [], Z, he, fe = -1, ae = arguments.length;
          if (!ae)
            return "";
          for (var Ae = ""; ++fe < ae; ) {
            var ge = Number(arguments[fe]);
            if (!isFinite(ge) || // `NaN`, `+Infinity`, or `-Infinity`
            ge < 0 || // not a valid Unicode code point
            ge > 1114111 || // not a valid Unicode code point
            w(ge) !== ge)
              throw RangeError("Invalid code point: " + ge);
            ge <= 65535 ? re.push(ge) : (ge -= 65536, Z = (ge >> 10) + 55296, he = ge % 1024 + 56320, re.push(Z, he)), (fe + 1 === ae || re.length > T) && (Ae += E.apply(null, re), re.length = 0);
          }
          return Ae;
        };
        Object.defineProperty ? Object.defineProperty(String, "fromCodePoint", {
          value: D,
          configurable: !0,
          writable: !0
        }) : String.fromCodePoint = D;
      })();
    })(t);
  })(jt)), jt;
}
var Ut, yn;
function li() {
  if (yn) return Ut;
  yn = 1;
  var t = ai().parser;
  function e(n) {
    var i = [], r = [], a = i, c;
    return c = t(!0), c.ontext = function(s) {
      s.trim() !== "" && a.push(s);
    }, c.onopentag = function(s) {
      var l;
      l = [s.name, s.attributes], r.push(a), a.push(l), a = l;
    }, c.onclosetag = function() {
      a = r.pop();
    }, c.write(n).close(), i[0];
  }
  return Ut = e, Ut;
}
var Vt, wn;
function ci() {
  if (wn) return Vt;
  wn = 1;
  function t(e, n) {
    var i = function() {
    }, r = i, a = i;
    function c() {
      this._skip = !0;
    }
    function s() {
      this._remove = !0;
    }
    function l(g) {
      this._name = g;
    }
    function o(g) {
      this._replace = g;
    }
    function d(g, f) {
      var u, h = { attr: {}, full: g }, p = {
        name: l,
        skip: c,
        // break: breakFn,
        remove: s,
        replace: o,
        _name: void 0,
        _skip: !1,
        // _break: false,
        _remove: !1,
        _replace: void 0
      }, b = !0, m, y, k;
      if (g !== void 0 && g !== null && g !== !0 && g !== !1)
        switch (u = Object.prototype.toString.call(g), u) {
          case "[object String]":
          case "[object Number]":
            return;
          case "[object Array]":
            if (g.some(function(N, M) {
              if (M === 0)
                return h.name = N, !1;
              if (M === 1)
                return Object.prototype.toString.call(N) === "[object Object]" && (b = !1, h.attr = N), !0;
            }), r.call(p, h, f), p._name && (g[0] = p._name), p._replace)
              return p._replace;
            if (p._remove)
              return null;
            if (!p._skip) {
              for (m = 0, y = g.length; m < y; ) {
                if (m > 1 || m === 1 && b) {
                  if (k = d(g[m], h), k === null) {
                    g.splice(m, 1), y -= 1;
                    continue;
                  }
                  k && (g[m] = k);
                }
                m += 1;
              }
              if (a.call(p, h, f), p._name && (g[0] = p._name), p._replace)
                return p._replace;
              if (p._remove)
                return null;
            }
        }
    }
    n && (n.enter && (r = n.enter), n.leave && (a = n.leave)), d(e, void 0);
  }
  return Vt = t, Vt;
}
var Gt, xn;
function di() {
  if (xn) return Gt;
  xn = 1;
  const t = li(), e = ci(), n = (r) => String(r).replace(/[&<>"']/g, (a) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[a]);
  function i(r) {
    const [a, ...c] = r, s = c[0] && typeof c[0] == "object" && !Array.isArray(c[0]) ? c.shift() : {}, l = "<" + a + Object.entries(s).map(([o, d]) => " " + o + '="' + n(d) + '"').join("");
    return c.length ? l + ">" + c.map((o) => Array.isArray(o) ? i(o) : n(o)).join("") + "</" + a + ">" : l + "/>";
  }
  return Gt = { parse: t, p: t, traverse: e, t: e, stringify: i, s: i }, Gt;
}
di();
const Ft = (t, e) => Math.max(0, Math.min(t.x + t.w, e.x + e.w) - Math.max(t.x, e.x)) * Math.max(0, Math.min(t.y + t.h, e.y + e.h) - Math.max(t.y, e.y)), ui = (t, e) => [...t].reduce((n, i) => n + (i.charCodeAt(0) > 255 ? 1 : 0.64), 0) * e;
function fi(t, e, n = 12) {
  const i = [], r = t.map((c) => ({ x: c.x, y: c.y, w: c.w, h: c.h }));
  for (const [c, s] of t.entries()) {
    if (!s.labels.length) continue;
    const l = Math.max(...s.labels.map((h) => ui(h.text, n))) + 4, o = s.labels.length * (n + 4), d = [];
    for (const h of [5, 14, 28, 48]) {
      const p = { x: s.x + (s.w - l) / 2, y: s.y - h - o, w: l, h: o }, b = { x: s.x + (s.w - l) / 2, y: s.y + s.h + h, w: l, h: o }, m = { x: s.x + s.w + h, y: s.y + (s.h - o) / 2, w: l, h: o }, y = { x: s.x - h - l, y: s.y + (s.h - o) / 2, w: l, h: o };
      d.push(...s.w > s.h ? [p, b, m, y] : [m, y, p, b]);
    }
    const g = (h) => e.reduce((p, b) => {
      const m = Math.min(b.a.x, b.b.x), y = Math.min(b.a.y, b.b.y), k = { x: m - 1, y: y - 1, w: Math.abs(b.a.x - b.b.x) + 2, h: Math.abs(b.a.y - b.b.y) + 2 };
      return p + Ft(h, k) * 2;
    }, 0);
    let f = null, u = 1 / 0;
    for (const [h, p] of d.entries()) {
      const b = r.reduce((m, y, k) => m + (k === c ? 0 : Ft(p, y)) * 500, 0) + i.reduce((m, y) => m + Ft(p, y) * 100, 0) + g(p) + h * 3;
      b < u && (u = b, f = p);
    }
    s.labels.forEach((h, p) => {
      h.x = f.x - s.x, h.y = f.y - s.y + n + p * (n + 4);
    }), i.push(f);
  }
  const a = [...r, ...i];
  return { x: Math.min(0, ...a.map((c) => c.x)), y: Math.min(0, ...a.map((c) => c.y)), right: Math.max(0, ...a.map((c) => c.x + c.w)), bottom: Math.max(0, ...a.map((c) => c.y + c.h)) };
}
const pi = (t) => {
  const e = t?.match(/translate\(([^, ]+)[, ]+([^ )]+)\)/);
  return e ? { x: +e[1], y: +e[2] } : { x: 0, y: 0 };
};
function hi(t, e = 12) {
  const n = [...t.children].filter((a) => a.localName === "g" && a.id.startsWith("cell_") && !a.hasAttribute("data-view-hidden")).map((a) => ({ ...pi(a.getAttribute("transform")), w: +a.getAttribute("s:width"), h: +a.getAttribute("s:height"), labels: [...a.children].filter((c) => c.localName === "text" && c.hasAttribute("data-layout-label") && !c.closest("[data-view-hidden]")).map((c) => ({ node: c, text: c.textContent })) }));
  for (const a of n) {
    const c = a.labels[0]?.node.parentElement.dataset.viewAnchor;
    if (!c) continue;
    const s = JSON.parse(c);
    a.origin = { x: a.x, y: a.y }, a.x += s.x - 16, a.y += s.y - 6, a.w = 32, a.h = 12;
  }
  const i = [...t.children].filter((a) => a.localName === "line" && a.hasAttribute("data-net") && !a.hasAttribute("data-view-hidden")).map((a) => ({ a: { x: +a.getAttribute("x1"), y: +a.getAttribute("y1") }, b: { x: +a.getAttribute("x2"), y: +a.getAttribute("y2") } })), r = fi(n, i, e);
  for (const a of n) for (const c of a.labels)
    c.node.setAttribute("x", c.x + (a.origin ? a.x - a.origin.x : 0)), c.node.setAttribute("y", c.y + (a.origin ? a.y - a.origin.y : 0)), c.node.setAttribute("text-anchor", "start"), c.node.setAttribute("pointer-events", "none");
  return t.dataset.labelBounds = JSON.stringify(r), r;
}
function mi(t) {
  const e = ["edit", "text"].map((d, g) => ({
    name: d,
    button: t(g ? "label-edit" : "interactive"),
    inner: t(d + "-tools-inner"),
    reveal: t(d + "-tools-reveal")
  })), [n, i] = e, r = [];
  for (const d of n.inner.querySelectorAll(':scope > [data-editor-mode]:not([data-editor-mode="route"],[data-editor-mode="erase"],[data-editor-mode="symbol"]),:scope > .spice-arrange-tools,:scope > #spice-wire-undo,:scope > #spice-wire-redo')) {
    const g = document.createComment("shared tool");
    d.before(g), r.push({ node: d, anchor: g });
  }
  let a = "";
  function c() {
    for (const d of e) d.reveal.style.width = a === d.name ? d.inner.scrollWidth + "px" : "0px";
  }
  function s(d) {
    a = d;
    for (const { node: g, anchor: f } of r) d === "text" ? i.inner.append(g) : f.after(g);
    for (const { button: g, reveal: f, name: u } of e) {
      const h = u === d;
      g.setAttribute("aria-pressed", String(h)), g.setAttribute("aria-expanded", String(h)), g.title = u === "text" ? h ? "Exit Text (T)" : "Text tools (T)" : h ? "Exit Edit" : "Edit schematic", g.setAttribute("aria-label", g.title), f.inert = !h, f.classList.toggle("is-open", h);
    }
    c();
  }
  const l = new ResizeObserver(c);
  for (const { inner: d } of e) l.observe(d);
  const o = n.button.parentElement;
  return o.addEventListener("wheel", (d) => {
    o.scrollWidth <= o.clientWidth || d.ctrlKey || !d.deltaY || (d.preventDefault(), o.scrollLeft += d.deltaY);
  }, { passive: !1 }), s(""), { mode: () => a, set: s, enabled: () => a === "edit" };
}
function gi(t) {
  const e = t("diagnostics"), n = t("messages"), i = t("toggle-log");
  let r = 0, a = !0, c = !1;
  function s(h) {
    n.dataset.expanded = String(h), i.setAttribute("aria-expanded", String(h)), e.hidden = !h;
  }
  i.onclick = () => s(i.getAttribute("aria-expanded") !== "true");
  let l = [];
  const o = () => [e.clientWidth, e.clientHeight], d = () => o().some((h, p) => h !== l[p]);
  function g() {
    c || (c = !0, requestAnimationFrame(() => {
      a && (e.scrollTop = e.scrollHeight), l = o(), c = !1;
    }));
  }
  e.setAttribute("role", "log"), e.setAttribute("aria-live", "polite"), e.setAttribute("aria-relevant", "additions"), e.setAttribute("aria-label", "Schematic activity log"), e.tabIndex = 0, e.addEventListener("scroll", () => {
    if (d()) {
      l = o(), a && g();
      return;
    }
    c || (a = e.scrollHeight - e.scrollTop - e.clientHeight < 24);
  }), new ResizeObserver(() => {
    l = o(), a && g();
  }).observe(e);
  function u({ message: h, severity: p = "info", category: b = "Tools", line: m, source: y }) {
    if (!h) return;
    const k = a, N = /* @__PURE__ */ new Date(), M = document.createElement("li"), C = document.createElement("time"), A = document.createElement("span"), L = document.createElement("strong");
    p = ["error", "warning", "info"].includes(p) ? p : "info", M.className = p, M.dataset.logSequence = String(++r), M.dataset.logCategory = b, M.dataset.logSeverity = p, C.dateTime = N.toISOString(), C.textContent = N.toLocaleTimeString([], { hour12: !1, hour: "2-digit", minute: "2-digit", second: "2-digit" }), C.title = C.dateTime, L.textContent = p.toUpperCase() + " · " + b + " ", A.append(L, document.createTextNode((y && y !== "input.cir" ? y + " · " : "") + (m ? "line " + m + " · " : "") + h)), M.append(C, A), e.append(M), t("message-count").textContent = r + " entries", p !== "info" && s(!0), k && g();
  }
  return { append: u };
}
const It = (t) => Math.round(Number(t) * 1e3) / 1e3, Ze = (t) => It(t.x) + "," + It(t.y), je = (t, e) => Math.abs(t - e) < 2e-3, vn = (t, e, n) => t >= Math.min(e, n) - 2e-3 && t <= Math.max(e, n) + 2e-3, pt = (t, e) => je(e.a.x, e.b.x) ? je(t.x, e.a.x) && vn(t.y, e.a.y, e.b.y) : je(t.y, e.a.y) && vn(t.x, e.a.x, e.b.x), En = (t, e) => Math.abs(t.x - e.x) + Math.abs(t.y - e.y);
function Fn(t, e = [], n = [], { partial: i = !1, keepBreaks: r = !1 } = {}) {
  const a = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Set(), s = /* @__PURE__ */ new Set(), l = (A) => {
    const L = { x: It(A.x), y: It(A.y) };
    return a.set(Ze(L), L), Ze(L);
  };
  for (const A of t)
    l(A.a), l(A.b);
  const o = e.map(l);
  for (const A of n)
    c.add(l(A.a)), c.add(l(A.b)), s.add([Ze(A.a), Ze(A.b)].sort().join("|"));
  for (let A = 0; A < t.length; A++) for (let L = A + 1; L < t.length; L++) {
    const S = t[A], v = t[L], V = je(S.a.x, S.b.x), K = je(v.a.x, v.b.x);
    if (V === K) continue;
    const $ = V ? S : v, Y = V ? v : S, te = { x: $.a.x, y: Y.a.y };
    pt(te, $) && pt(te, Y) && l(te);
  }
  const d = /* @__PURE__ */ new Map();
  for (const A of t) {
    const L = [...a.values()].filter((S) => pt(S, A)).sort((S, v) => S.x - v.x || S.y - v.y);
    for (let S = 1; S < L.length; S++) {
      const v = Ze(L[S - 1]), V = Ze(L[S]);
      v !== V && d.set([v, V].sort().join("|"), { a: v, b: V, length: En(L[S - 1], L[S]) });
    }
  }
  const g = new Map([...a.keys()].map((A) => [A, A])), f = (A) => {
    let L = A;
    for (; g.get(L) !== L; ) L = g.get(L);
    for (; A !== L; ) {
      const S = g.get(A);
      g.set(A, L), A = S;
    }
    return L;
  }, u = (A) => s.has([A.a, A.b].sort().join("|")) || n.some((L) => pt(a.get(A.a), L) && pt(a.get(A.b), L)), h = [...d.entries()].sort(([A, L], [S, v]) => Number(u(v)) - Number(u(L)) || L.length - v.length || A.localeCompare(S)), p = new Map([...a.keys()].map((A) => [A, /* @__PURE__ */ new Set()]));
  let b = 0;
  for (const [, A] of h) {
    const L = f(A.a), S = f(A.b);
    if (L === S) {
      b++;
      continue;
    }
    g.set(L, S), p.get(A.a).add(A.b), p.get(A.b).add(A.a);
  }
  if (!i && o.length > 1 && o.some((A) => f(A) !== f(o[0]))) throw Error("Geometric net cleanup found disconnected terminals.");
  const m = /* @__PURE__ */ new Set([...o, ...c]), y = [...p].filter(([A, L]) => L.size === 1 && !m.has(A)).map(([A]) => A);
  let k = 0;
  for (; y.length; ) {
    const A = y.pop();
    if (m.has(A) || p.get(A).size !== 1) continue;
    const L = [...p.get(A)][0];
    p.get(A).clear(), p.get(L).delete(A), k++, p.get(L).size === 1 && !m.has(L) && y.push(L);
  }
  for (const [A, L] of p) if (!r && L.size === 2 && !m.has(A)) {
    const [S, v] = [...L], V = a.get(S), K = a.get(A), $ = a.get(v);
    (je(V.x, K.x) && je(K.x, $.x) || je(V.y, K.y) && je(K.y, $.y)) && (p.get(S).delete(A), p.get(v).delete(A), p.get(S).add(v), p.get(v).add(S), L.clear());
  }
  const N = [], M = /* @__PURE__ */ new Set();
  for (const [A, L] of p) for (const S of L) {
    const v = [A, S].sort().join("|");
    M.has(v) || (M.add(v), N.push({ a: a.get(A), b: a.get(S) }));
  }
  const C = new Set(o);
  return { segments: N, junctions: [...p].filter(([A, L]) => L.size >= 3 || L.size >= 2 && C.has(A)).map(([A]) => a.get(A)), cyclesRemoved: b, leavesRemoved: k, wireLength: N.reduce((A, L) => A + En(L.a, L.b), 0) };
}
const bi = "http://www.w3.org/2000/svg", ht = (t) => /(?:^|[_./-])(?:unused|n[./]?c|no[_-]?connect|unconnected|dnp)\d*(?:$|[_./-])/i.test(t || ""), Fe = (t, e) => t + "." + e, Pe = (t) => {
  t.setAttribute("data-view-hidden", ""), t.setAttribute("display", "none");
}, Sn = (t, e, n) => {
  const i = document.createElementNS(bi, "path");
  return i.setAttribute("d", e), i.dataset.viewSymbol = n, i.setAttribute("stroke-width", "1.6"), t.append(i), i;
}, Nn = ["Off", "Transistors", "Names", "Values", "Pins"];
function yi(t, e) {
  return e.classList.contains("ref") ? ["Q", "M", "J", "Z"].includes(t?.kind) ? 1 : 2 : e.hasAttribute("data-layout-label") && t && !t.synthetic ? 3 : 4;
}
function kn(t) {
  return ["V", "I"].includes(t.kind) ? /\b(?:AC|SINE?|PULSE|PWL|EXP|SFFM|AM|TRNOISE|WAVEFILE|WAVE|RAND|NOISE)\b/i.test(t.value) ? "port" : "rail" : null;
}
function wi(t, { bulk: e, sources: n, unused: i }) {
  const r = /* @__PURE__ */ new Set(), a = /* @__PURE__ */ new Set(), c = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Set();
  if (e && n && i) return { parts: r, pins: a, replacements: c, affected: s };
  const l = new Set(t.components.flatMap((o) => [...o.controlSources || [], ...o.coupledInductors || []]));
  for (const o of t.components) for (const d of o.value.matchAll(/\bI[x]?\(([^)]+)\)/gi)) l.add(d[1]);
  for (const o of t.components) {
    const d = Object.entries(o.terminals), g = o.layoutLabel || o.name, f = ht(g) || /^[a-z](?:unused|nc|dnp)\d*$/i.test(g), u = d.length && d.every(([, h]) => h !== "0" && t.nodes[h].terminals.length === 1) && !l.has(o.name);
    !i && (f || u) && r.add(o.name), !n && kn(o) && c.set(o.name, kn(o));
    for (const [h, [p, b]] of d.entries()) {
      const m = o.block?.ports.find((A) => A.pin === p), y = t.nodes[b], k = o.kind === "A" && An[o.value.split(/\s+/)[0].toUpperCase()], N = ht(m?.name) || ht(m?.label) || ht(o.pinLabels?.[h]) || ht(y.displayName.split("/").at(-1)), M = m && !m.implicit && (y.terminals.length === 1 && b !== "0" || m.unused), C = k && !Object.hasOwn(k, h + 1);
      (r.has(o.name) || !e && o.kind === "M" && p === "B" || !i && (M || C || N) || c.has(o.name) && b === "0") && (a.add(Fe(o.name, p)), s.add(b));
    }
    !i && d.length && d.every(([h]) => a.has(Fe(o.name, h))) && r.add(o.name);
  }
  if (!e) for (const o of t.components) {
    if (!["V", "I", "PORT"].includes(o.kind) || l.has(o.name)) continue;
    const d = Object.values(o.terminals).filter((g) => g !== "0");
    if (!(!d.length || !d.every((g) => s.has(g) && t.nodes[g].terminals.every((f) => f.component === o.name || a.has(Fe(f.component, f.pin)))))) {
      r.add(o.name);
      for (const [g, f] of Object.entries(o.terminals))
        a.add(Fe(o.name, g)), s.add(f);
    }
  }
  return { parts: r, pins: a, replacements: c, affected: s };
}
function xi(t, e, n, i, r, a) {
  for (const o of t.querySelectorAll("path,circle,rect,polygon,line,polyline")) o.hasAttribute("data-editor-body-hit") || Pe(o);
  const c = i.filter((o) => !r.pins.has(Fe(e.name, o.pin))), s = [];
  for (const o of c) {
    const d = o.x, g = o.y, f = a.nodes[e.terminals[o.pin]].displayName.split("/").at(-1);
    s.push((c.length > 1 ? o.pin + " " : "") + f), n === "rail" ? Sn(t, "M" + (d - 16) + " " + g + "h32", n) : Sn(t, "M0 0 L-6 -5 H-16 V5 H-6 Z", n).setAttribute("transform", "translate(" + d + " " + g + ") rotate(" + ({ NORTH: -90, SOUTH: 90, WEST: 180, EAST: 0 }[o.side] || 0) + ")");
  }
  const l = t.querySelector("text.ref");
  l && (l.textContent = s.join(" / ")), c.length === 1 && (t.dataset.viewAnchor = JSON.stringify(c[0]));
}
function vi(t, e, n, i) {
  if (!e.affected.size) return;
  const r = new Map([...t.querySelectorAll("[data-editor-wire]")].map((a) => [a.dataset.editorWire, a]));
  for (const a of e.affected) {
    const c = n.nodes[a], s = i.filter((f) => f.bit === c.bit && !e.pins.has(f.id)), l = [...t.children].filter((f) => f.dataset.net === a), o = l.filter((f) => f.localName === "line").map((f) => ({ a: { x: +f.getAttribute("x1"), y: +f.getAttribute("y1") }, b: { x: +f.getAttribute("x2"), y: +f.getAttribute("y2") }, e: f })), d = Fn(o, s, [], { partial: !0, keepBreaks: !0 });
    for (const f of l) f.localName === "circle" && !d.junctions.some((u) => u.x === +f.getAttribute("cx") && u.y === +f.getAttribute("cy")) && Pe(f);
    for (const f of o) {
      const u = r.get(f.e.dataset.segmentIndex), h = d.segments.filter((b) => Ce(b.a, f) && Ce(b.b, f)), p = (b) => Math.abs(b.a.x - b.b.x) + Math.abs(b.a.y - b.b.y);
      if (!(Math.abs(h.reduce((b, m) => b + p(m), 0) - p(f)) < 1e-3))
        for (const b of [f.e, u].filter(Boolean)) {
          for (const { a: m, b: y } of h) {
            const k = b.cloneNode(!0);
            k.dataset.viewSymbol = "branch", k.setAttribute("x1", m.x), k.setAttribute("y1", m.y), k.setAttribute("x2", y.x), k.setAttribute("y2", y.y), b.before(k);
          }
          Pe(b);
        }
    }
    const g = [...t.querySelectorAll("[data-air-net]")].filter((f) => +f.dataset.airNet === c.bit);
    if (g.length) {
      g.forEach(Pe);
      const f = new wt({
        components: s.map((u) => ({ id: u.owner, ports: [u] })),
        segments: d.segments.map((u) => ({ ...u, bit: c.bit }))
      });
      for (const { a: u, b: h } of f.airwires()) {
        const p = g[0].cloneNode(!1);
        p.removeAttribute("display"), p.removeAttribute("data-view-hidden"), Object.assign(p.dataset, { viewSymbol: "flywire", fromPin: u.id || "", toPin: h.id || "", fromOwner: u.owner || "", toOwner: h.owner || "" }), p.setAttribute("x1", u.x), p.setAttribute("y1", u.y), p.setAttribute("x2", h.x), p.setAttribute("y2", h.y), g[0].parentNode.append(p);
      }
    }
    if (a === "0" && !s.some((f) => !f.decoration)) for (const f of s) f.decoration && (Pe(t.getElementById("cell_" + f.owner)), e.pins.add(f.id));
  }
}
function Ei(t, e, n, i) {
  for (const o of t.querySelectorAll("[data-mos-arrow]"))
    o.dataset.originalArrow || (o.dataset.originalArrow = o.getAttribute("d")), o.setAttribute("d", n.bulk ? o.dataset.originalArrow : o.dataset.mosArrow === "p" ? "M38,70 H55 M46,66 L39,70 46,74" : "M38,70 H55 M47,66 L54,70 47,74");
  for (const o of t.querySelectorAll("[data-view-anchor]")) o.removeAttribute("data-view-anchor");
  for (const o of t.querySelectorAll("[data-view-symbol]")) o.remove();
  for (const o of t.querySelectorAll("[data-view-hidden]"))
    o.removeAttribute("display"), o.removeAttribute("data-view-hidden");
  for (const o of t.querySelectorAll("[data-source-ref]"))
    o.textContent = o.dataset.sourceRef, o.removeAttribute("data-source-ref");
  const r = new Map(e.components.map((o) => [o.name, o])), a = wi(e, n), c = [], s = new Set(i.filter((o) => o.hidden).map((o) => o.id)), l = t.querySelector("style");
  if (l && (l.textContent = l.textContent.replace(/font-family:[^;]+;/, "font-family:'" + n.font + "',Arial,sans-serif;").replace(/font-size:[\d.]+px/, "font-size:" + n.fontSize + "px").replace(/\.pin-label\s*\{font-size:[\d.]+px/, ".pin-label{font-size:" + Math.max(8, n.fontSize - 2) + "px")), a.affected.size || a.replacements.size) {
    for (const o of t.querySelectorAll('g[id^="cell_"]')) {
      const d = o.id.slice(5), g = r.get(d), f = [];
      a.parts.has(d) && Pe(o);
      for (const u of o.querySelectorAll("g")) {
        const h = u.getAttribute("s:pid");
        if (!h) continue;
        const p = Fe(d, h), b = e.nodes[g ? g.terminals[h] : "0"]?.bit, y = new DOMPoint(+u.getAttribute("s:x"), +u.getAttribute("s:y")).matrixTransform(o.getCTM().inverse().multiply(u.parentNode.getCTM())), k = y.matrixTransform(t.getCTM().inverse().multiply(o.getCTM()));
        c.push({ id: p, owner: d, pin: h, bit: b, x: Math.round(k.x * 1e3) / 1e3, y: Math.round(k.y * 1e3) / 1e3, decoration: !g });
        const N = +o.getAttribute("s:width"), M = +o.getAttribute("s:height");
        f.push({ pin: h, x: y.x, y: y.y, side: y.x < 0.01 ? "WEST" : y.x > N - 0.01 ? "EAST" : y.y < M / 2 ? "NORTH" : "SOUTH" }), a.pins.has(p) && Pe(u);
      }
      for (const u of o.querySelectorAll("[data-pin-lead],[data-grid-pin-label]"))
        a.pins.has(Fe(d, u.dataset.pinLead || u.dataset.gridPinLabel)) && Pe(u);
      if (a.replacements.has(d) && !a.parts.has(d)) {
        const u = o.querySelector("text.ref");
        u && (u.dataset.sourceRef = u.textContent), xi(o, g, a.replacements.get(d), f, a, e);
      }
    }
    vi(t, a, e, c);
    for (const o of t.querySelectorAll("[data-editor-pin]")) a.pins.has(o.dataset.editorPin) && Pe(o);
  }
  for (const { node: o, owner: d, id: g } of Rt(t)) {
    const f = r.get(d);
    (s.has(g) || !(f?.block && o.hasAttribute("data-grid-pin-label")) && n.verbosity < yi(f, o) || o.classList.contains("pin-label") && !o.hasAttribute("data-layout-label") && a.pins.has(Fe(d, o.textContent))) && Pe(o);
  }
}
const _n = (t, e, n) => ({ ...t, x: e, y: n, ports: t.ports.map((i) => ({ ...i, x: i.x + e - t.x, y: i.y + n - t.y })) }), Si = (t, e) => Math.max(e.a.x, e.b.x) >= t.x && Math.min(e.a.x, e.b.x) <= t.x + t.width && Math.max(e.a.y, e.b.y) >= t.y && Math.min(e.a.y, e.b.y) <= t.y + t.height;
function Ni(t, e, n, i, r) {
  const a = Ge(e, n), c = new Set(t.ports.map((d) => d.bit)), s = e.flatMap((d) => d.ports.filter((g) => c.has(g.bit))), l = (d, g) => {
    const f = _n(t, d, g);
    return !a.some((u) => u.x <= d + t.width + r && u.x + u.width >= d - r && u.y <= g + t.height + r && u.y + u.height >= g - r) && !i.some((u) => Si(f, u)) && f.ports.every((u) => u.x % r === 0 && u.y % r === 0) ? f : null;
  };
  for (const d of [t, ...s.slice(0, 6)]) {
    const g = t.x + Math.round((d.x - t.x) / r) * r, f = t.y + Math.round((d.y - t.y) / r) * r;
    for (let u = 0; u <= 12; u++) for (const [h, p] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
      const b = l(g + h * u * r * 3, f + p * u * r * 3);
      if (b) return b;
    }
  }
  const o = Math.max(0, ...a.map((d) => d.x + d.width), ...i.map((d) => Math.max(d.a.x, d.b.x)));
  return _n(t, t.x + Math.ceil((o + 16 - t.x) / r) * r, t.y);
}
function ki(t, e, n, i = 4) {
  const r = new Map(t.components.map((b) => [b.id, b])), a = [], c = [];
  for (const b of e.components) {
    const m = r.get(b.id), y = m && Gn(m, b);
    y ? a.push(y) : c.push(b);
  }
  if (!a.some((b) => !b.decoration)) return null;
  const s = new Set(a.map((b) => b.id)), l = (t.manualGroups || []).map((b) => ({ ...b, members: b.members.filter((m) => s.has(m)) })).filter((b) => b.members.length >= 2), o = /* @__PURE__ */ new Map(), d = /* @__PURE__ */ new Set(), g = /* @__PURE__ */ new Map();
  for (const b of a) for (const m of b.ports) {
    const y = r.get(b.id).ports.find((k) => k.pin === m.pin);
    o.has(y.bit) || o.set(y.bit, /* @__PURE__ */ new Set()), o.get(y.bit).add(m.bit), g.has(m.bit) || g.set(m.bit, []), g.get(m.bit).push(m);
  }
  for (const b of t.components) if (!s.has(b.id)) for (const m of b.ports) d.add(m.bit);
  const f = /* @__PURE__ */ new Map();
  for (const [b, m] of o) {
    if (m.size !== 1) continue;
    const [y] = m;
    if (!d.has(b)) continue;
    const k = t.segments.filter((M) => M.bit === b), { segments: N } = Fn(k, g.get(y), [], { partial: !0, keepBreaks: !0 });
    f.set(b, N.map((M) => ({ ...M, bit: y })));
  }
  const u = t.segments.flatMap((b) => {
    const m = o.get(b.bit);
    if (m?.size !== 1) return [];
    if (f.has(b.bit)) {
      const y = f.get(b.bit);
      return f.set(b.bit, []), y;
    }
    return [{ ...b, bit: [...m][0] }];
  });
  for (const b of c) a.push(Ni(b, a, l, u, i));
  const h = new wt({ ...e, components: a, segments: u }, { step: i }), p = h.pins();
  return h.segments = h.segments.filter((b) => !p.some((m) => m.bit !== b.bit && Ce(m, b))), h.manualGroups = l, h.labelOverrides = (t.labelOverrides || []).filter((b) => s.has(b.owner) && n.has(b.id)), yt(e, h.snapshot(), i);
}
const Cn = et.filter.source, G = (t) => document.getElementById("spice-" + t), Se = G("app"), Be = mi(G);
if (Se) {
  let a = function(O, { severity: q = "info", category: H = "Rendering" } = {}) {
    n.textContent = O, i.append({ message: O, severity: q, category: H });
  }, X = function() {
    const O = J().verbosity;
    G("verbosity-value").textContent = O + " · " + Nn[O], G("verbosity").setAttribute("aria-valuetext", Nn[O]), G("verbosity-label").title = "0 Off · 1 Transistor names · 2 All component names · 3 Names and values · 4 All labels including pins";
  }, ie = function() {
    const O = e.querySelector("svg");
    if (!O || !u || !f) return;
    o?.resetLabelDisplay();
    const q = Number(G("size").value);
    Ei(O, u, { ...J(), font: G("font").value, fontSize: q }, o?.labels() || []);
    const H = hi(O, q), x = o?.placeLabels() || H;
    O.dataset.labelBounds = JSON.stringify(x);
    const _ = Math.min(M.x, x.x - 20), I = Math.min(M.y, x.y - 20);
    M = { x: _, y: I, w: Math.max(M.x + M.w, x.right + 20) - _, h: Math.max(M.y + M.h, x.bottom + 20) - I }, d && qo(O, g, d), o?.refreshColors(), Nt(O, F(), G("show-grid").checked, N);
    const R = O.cloneNode(!0);
    o?.cleanExport(R), R.setAttribute("width", M.w), R.setAttribute("height", M.h), R.setAttribute("viewBox", `${M.x} ${M.y} ${M.w} ${M.h}`), Nt(R, F(), G("show-grid").checked, M), f = new XMLSerializer().serializeToString(R), G("source").value = f;
  }, ve = function(O) {
    const q = G("example-info");
    if (q && (q.replaceChildren(), !!O && (q.append(document.createTextNode(O.description + " ")), O.url))) {
      const H = document.createElement("a");
      H.href = O.url, H.target = "_blank", H.rel = "noopener noreferrer", H.textContent = O.reference, q.append(H);
    }
  }, Ee = function() {
    o.invalidate(), se.setEnabled(!1), c = null, s = null, f = "", te(), ve(Object.values(et).find((O) => O.source === t.value)), n.textContent = "Input changed — generate to refresh the schematic.";
  }, at = function() {
    if (X(), !(!f || k)) {
      if (Be.enabled() && !o.working()) {
        o.setMode("edit");
        return;
      }
      ie(), o.refreshControls();
    }
  }, Qe = function() {
    !G("size").checkValidity() || !G("size").value || k || !f || (o.changeFont(P()), ie());
  }, De = function(O) {
    for (const q of O) {
      const H = JSON.stringify([q.severity, q.line, q.message, q.source]);
      r.has(H) || (r.add(H), i.append({ ...q, category: "Parser / rendering" }));
    }
  }, _e = function() {
    !k && f && $.set(m, { ...N }), e.querySelector("svg")?.setAttribute("viewBox", `${N.x} ${N.y} ${N.w} ${N.h}`);
    const O = e.querySelector("svg");
    O && Nt(O, F(), G("show-grid").checked, N), o?.rescaleHandles(), G("zoom-level").textContent = Math.round(M.w / N.w * 100) + "%";
  }, E = function(O, q = N.x + N.w / 2, H = N.y + N.h / 2) {
    if (!e.querySelector("svg")) return;
    const x = Math.max(0.05, Math.min(10, N.w * O / M.w)) * M.w / N.w;
    N = { x: q + (N.x - q) * x, y: H + (N.y - H) * x, w: N.w * x, h: N.h * x }, _e();
  }, D = function(O) {
    const q = new URLSearchParams();
    O && q.set("instance", O);
    const H = q.toString();
    location.hash.slice(1) === H ? (m = O, fe()) : location.hash = H;
  }, T = function() {
    m = new URLSearchParams(location.hash.slice(1)).get("instance") || "";
  }, re = function() {
    const O = !!(y && y !== m && h?.contexts[y]);
    G("selection-actions").hidden = !O, G("open-instance").href = "#" + new URLSearchParams({ instance: y });
  }, Z = function() {
    G("breadcrumbs").replaceChildren();
    const O = (H, x) => {
      const _ = document.createElement("button");
      _.type = "button", _.textContent = H, _.onclick = () => D(x), _.disabled = x === m, G("breadcrumbs").append(_);
    };
    if (O("Top", ""), m) {
      const H = h.contexts[m].path;
      for (let x = 0; x < H.length; x++) O(H[x], H.slice(0, x + 1).map(encodeURIComponent).join("/"));
    }
    G("instances").replaceChildren();
    const q = (H, x) => {
      for (const _ of H.children) {
        const I = document.createElement("div");
        I.className = "spice-instance-row", I.style.setProperty("--depth", Math.min(x, 8)), I.dataset.instance = _.id;
        const R = document.createElement("a");
        R.href = "#" + new URLSearchParams({ instance: _.id }), R.textContent = _.name + " · " + _.definition, R.title = "Open " + _.id + " as its own sheet";
        const W = document.createElement("span");
        if (W.className = "spice-help", W.textContent = Object.entries(_.params).map(([j, Q]) => j + "=" + Q).join(" · "), I.append(R), W.textContent) {
          const j = document.createElement("details"), Q = document.createElement("summary");
          Q.textContent = "Parameters", j.append(Q, W), I.append(j);
        }
        G("instances").append(I), q(_, x + 1);
      }
    };
    q(h.contexts[m], 0), G("hierarchy-panel").hidden = !h.contexts[m].children.length, G("focus-title").textContent = m ? m + " / " + h.contexts[m].definition : "Top-level schematic", re();
  }, Ae = function(O) {
    let q = !1;
    const H = O.some((_) => _.kind === "netlist"), x = [];
    G("upload-choices").replaceChildren(), G("upload-error").textContent = "";
    for (const _ of O) {
      const I = document.createElement("label"), R = document.createElement("span"), W = document.createElement("select");
      R.textContent = _.name, W.setAttribute("aria-label", "Role for " + _.name);
      for (const [Q, ee] of [["netlist", "Main netlist"], ["library", "Library / include"]]) {
        const B = document.createElement("option");
        B.value = Q, B.textContent = ee, W.append(B);
      }
      const j = !q && (_.kind === "netlist" || _.kind === "unknown" && !H);
      W.value = j ? "netlist" : "library", j && (q = !0), x.push(W), I.append(R, W), G("upload-choices").append(I);
    }
    return G("confirm-upload").onclick = () => {
      try {
        dn(O.map((_, I) => ({ ..._, kind: x[I].value }))), ae.close("apply");
      } catch (_) {
        G("upload-error").textContent = _.message;
      }
    }, new Promise((_) => {
      ae.returnValue = "cancel", ae.addEventListener("close", () => _(ae.returnValue === "apply" ? O.map((I, R) => ({ ...I, kind: x[R].value })) : null), { once: !0 }), ae.showModal();
    });
  };
  ni(Se), Wo(Se);
  const t = G("input"), e = G("preview"), n = G("status"), i = gi(G);
  let r = /* @__PURE__ */ new Set(), c = null, s = null, l = !1, o = null, d = null, g = [], f = "", u, h, p, b = "", m = "", y = "", k = !1, N = { x: 0, y: 0, w: 1, h: 1 }, M = { ...N }, C, A = !0, L = !1, S = !1, v = !1, V = {}, K = !1, $ = /* @__PURE__ */ new Map(), Y = !1;
  try {
    V = JSON.parse(sessionStorage.getItem("spice-libraries-v3") || "{}");
  } catch {
  }
  Se.addEventListener("click", (O) => {
    k && O.target.closest('a[href^="#"]') && O.preventDefault();
  });
  const te = () => {
    G("generate").disabled = k || Y || K || !!o?.working(), G("upload").disabled = k || Y || K || l, G("download-project").disabled = G("open-download").disabled = G("copy").disabled = G("download").disabled = !f || k || Y || o?.working(), G("download-asc").disabled = G("download-asc-bundle").disabled = !f || !c || k || l || !o?.complete();
  }, P = () => ({ font: G("font").value, fontSize: Number(G("size").value), color: Kt, gridSize: G("grid").checked && G("conventional").checked ? Wt : 0, detailed: A, conventional: G("conventional").checked }), F = () => u?.layout.report?.gridSize ? Number(G("grid-size").value) : 0, J = () => ({ verbosity: Number(G("verbosity").value), bulk: G("show-bulk").checked, sources: G("show-sources").checked, unused: G("show-unused").checked });
  X();
  const se = Ho(G, (O, q) => {
    d = O, g = q, ie();
  });
  o = fr(e, G, { report: i.append, applyLayoutTemplate: oe, getNetColor: (O) => {
    const q = g.find((H) => H.bit === O);
    return q && d && (d.auto || d.manual.has(q.name)) ? d.color(q.name) : null;
  }, inspect: (O, q) => {
    const H = u?.components.find((x) => x.name === O);
    if (H)
      y = H.instanceId || "", G("selection").textContent = H.raw, re();
    else if (q?.decoration) {
      y = "";
      const x = Object.values(u.nodes).find((_) => _.bit === q.ports[0]?.bit);
      G("selection").textContent = "Ground symbol · " + (x?.displayName || "0"), re();
    }
  }, changed: (O, q, H) => {
    c = O, s = null, M = H;
    const x = e.querySelector("svg");
    if (x) {
      x.setAttribute("width", String(M.w)), x.setAttribute("height", String(M.h));
      const _ = x.querySelector("#spice-layout-report");
      if (_) {
        const I = JSON.parse(_.textContent);
        I.manualWiring = q, I.verifiedTerminals = !q.unrouted, I.geometricConnectivityVerified = !q.unrouted, _.textContent = JSON.stringify(I);
      }
    }
    u && p && (G("json").value = JSON.stringify({ circuit: u, netlist: ze(u), hierarchy: p, interactive: { ...q, drawing: O } }, null, 2)), ie(), te();
  } }), G("show-grid").onchange = ie, G("grid-size").onchange = () => {
    ie(), _e();
  };
  async function oe(O, q, H) {
    const x = h, _ = t.value, I = P(), R = hr(x, O, q), W = o.snapshotSheets(), j = [], Q = (B) => JSON.stringify(B) === JSON.stringify(I);
    async function ee(B) {
      const z = ze(B), ne = await ft(z, I), de = new DOMParser().parseFromString(ne.svg, "image/svg+xml").documentElement;
      for (const xe of Object.values(B.nodes)) for (const ye of de.querySelectorAll(".net_" + xe.bit)) ye.setAttribute("data-net", xe.name);
      return { drawing: kt(de, ne.drawing, B, z), svg: de };
    }
    for (const B of R.instances) {
      const z = W.find((Me) => Me.scope === B.source && Q(Me.settings)), ne = W.find((Me) => Me.scope === B.target && Q(Me.settings)), de = await ee(B.sourceCircuit), xe = await ee(B.targetCircuit), ye = z?.snapshot || de.drawing;
      yt(de.drawing, ye, 4);
      const Ke = /* @__PURE__ */ new Map(), lt = /* @__PURE__ */ new Map();
      for (const Me of xe.svg.querySelectorAll("text")) {
        if (Me.closest("defs")) continue;
        const dt = Me.closest('g[id^="cell_"]')?.id.slice(5) || "", Zt = Ke.get(dt) || 0;
        Ke.set(dt, Zt + 1), lt.set(Lt(dt, Zt), Me.textContent);
      }
      const ct = mr(ye, xe.drawing, B, { targetLabels: lt, targetOverrides: ne?.snapshot.labelOverrides || [] });
      Ht(xe.svg, ct.labelOverrides), j.push({ scope: B.target, topology: B.targetCircuit.topology.signature, settings: I, snapshot: ct, templateSource: B.source });
    }
    if (!H() || h !== x || t.value !== _ || !Q(P())) throw Error("Layout template cancelled because the current circuit changed.");
    for (const B of j) o.saveTemplateSheet(B);
    i.append({ category: "Tools", message: "Layout template applied to " + j.length + " subcircuit page(s), including all nested instances." });
  }
  async function Te(O) {
    k || o.working() || O && !o.canEdit() && (G("grid").checked = !0, G("conventional").checked = !0, await fe(), !o.canEdit()) || (Be.set(O), o.setMode(O), te(), e.focus({ preventScroll: !0 }));
  }
  G("interactive").onclick = () => Te(Be.enabled() ? "" : "edit"), G("label-edit").onclick = () => Te(Be.mode() === "text" ? "" : "text"), Se.addEventListener("keydown", (O) => {
    O.key.toLowerCase() !== "t" || O.altKey || O.ctrlKey || O.metaKey || O.repeat || O.target.closest("input,select,textarea,dialog,[contenteditable=true]") || (O.preventDefault(), G("label-edit").click());
  }), G("group").onclick = () => {
    o.toggleGroup(), e.focus({ preventScroll: !0 });
  };
  const Ne = G("clear-wires-dialog");
  let ke = null;
  G("flywire").onclick = () => {
    !o.canEdit() || o.working() || (ke = { tree: h, focus: m }, Ne.showModal());
  }, G("cancel-clear-wires").onclick = () => Ne.close(), G("confirm-clear-wires").onclick = () => {
    const O = ke;
    Ne.close(), !(O?.tree !== h || O?.focus !== m || !Be.enabled() || o.working()) && (o.clear(), te());
  }, Ne.addEventListener("close", () => {
    ke = null, G("flywire").focus({ preventScroll: !0 });
  }), Se.addEventListener("spice:workspacechange", () => {
    Ne.open && Ne.close();
  }), document.addEventListener("keydown", (O) => {
    Ne.open && !(O.altKey && O.key === "Escape") && (O.stopImmediatePropagation(), O.key === "Escape" && (O.preventDefault(), Ne.close()));
  }, { capture: !0 }), G("layout-brush").onclick = () => {
    o.toggleLayoutBrush(), e.focus({ preventScroll: !0 });
  }, G("auto-route").onclick = async () => {
    await o.autoRoute(), te();
  }, G("wire-undo").onclick = () => o.undo(), G("wire-redo").onclick = () => o.redo();
  for (const O of Se.querySelectorAll("[data-editor-mode]")) O.onclick = () => {
    o.chooseTool(O.dataset.editorMode), e.focus({ preventScroll: !0 });
  };
  for (const O of Se.querySelectorAll("[data-editor-arrange]")) O.onclick = () => {
    o.arrange(O.dataset.editorArrange), e.focus({ preventScroll: !0 });
  };
  se.setEnabled(!1), t.value = Cn;
  try {
    t.value = sessionStorage.getItem("spice-netlist-v2") || Cn;
  } catch {
  }
  ve(Object.values(et).find((O) => O.source === t.value)), t.addEventListener("input", () => {
    L = !0, Ee();
  });
  for (const O of ["conventional", "grid"]) G(O).addEventListener("input", () => {
    P().gridSize || (Be.set(""), o.setMode("")), S = !0, Ee();
  });
  for (const O of ["verbosity", "show-bulk", "show-sources", "show-unused"]) G(O).oninput = at;
  G("font").onchange = Qe, G("size").oninput = Qe, G("size").onchange = () => {
    G("size").value = Math.max(8, Math.min(24, Math.round(Number(G("size").value) || 12))), Qe();
  }, new ResizeObserver(() => {
    const O = e.querySelector("svg");
    O && Nt(O, F(), G("show-grid").checked, N);
  }).observe(e), G("zoom-in").onclick = () => E(0.8), G("zoom-out").onclick = () => E(1.25), G("fit").onclick = () => {
    N = { ...M }, _e();
  };
  const w = (O) => {
    const q = e.querySelector("svg");
    return q ? new DOMPoint(O.clientX, O.clientY).matrixTransform(q.getScreenCTM().inverse()) : null;
  };
  e.addEventListener("wheel", (O) => {
    const q = w(O);
    q && (O.preventDefault(), E(O.deltaY > 0 ? 1.12 : 1 / 1.12, q.x, q.y));
  }, { passive: !1 }), e.addEventListener("pointerdown", (O) => {
    ![0, 1].includes(O.button) || !e.querySelector("svg") || (C = { start: w(O), x: O.clientX, y: O.clientY, view: { ...N }, moved: !1 }, e.setPointerCapture(O.pointerId));
  }), e.addEventListener("pointermove", (O) => {
    if (!C) return;
    const q = w(O);
    Math.hypot(O.clientX - C.x, O.clientY - C.y) > 4 && (C.moved = !0), N.x += C.start.x - q.x, N.y += C.start.y - q.y, _e();
  }), e.addEventListener("pointerup", (O) => {
    if (!C) return;
    const q = C.moved;
    if (C = null, e.hasPointerCapture(O.pointerId) && e.releasePointerCapture(O.pointerId), !q && !o?.labelEditing()) {
      const H = document.elementFromPoint(O.clientX, O.clientY)?.closest("[data-component]"), x = u?.components.find((_) => _.name === H?.dataset.component);
      x && (y = x.instanceId || "", G("selection").textContent = `${x.raw}
${Object.entries(x.terminals).map(([_, I]) => `${_} → ${I}`).join("   ")}`, x.kind === "X" ? D(x.instanceId) : re());
    }
  }), window.addEventListener("hashchange", () => {
    if (k) {
      v = !0;
      return;
    }
    T(), y = "", fe();
  }), e.addEventListener("pointercancel", () => {
    C = null;
  }), e.addEventListener("keydown", (O) => {
    const q = O.target.closest("[data-instance]");
    if (q && G("edit-tool").value !== "symbol" && !o?.layoutBrushActive() && !o?.labelEditing() && (O.key === "Enter" || O.key === " ")) {
      O.preventDefault(), y = q.dataset.instance, D(y);
      return;
    }
    O.key === "+" || O.key === "=" ? E(0.8) : O.key === "-" ? E(1.25) : O.key.toLowerCase() === "f" ? (N = { ...M }, _e()) : O.key.startsWith("Arrow") && (O.preventDefault(), N.x += ({ ArrowLeft: -0.08, ArrowRight: 0.08 }[O.key] || 0) * N.w, N.y += ({ ArrowUp: -0.08, ArrowDown: 0.08 }[O.key] || 0) * N.h, _e());
  });
  async function he(O) {
    const q = [], H = [];
    for (const x of o.snapshotSheets()) {
      const { scope: _, settings: I, snapshot: R } = x;
      if (!O.contexts[_]) {
        H.push(_);
        continue;
      }
      const W = We(O, { focus: _ }), j = We(h, { focus: _ }), Q = ze(W), ee = new Set(j.components.filter((ye) => !ye.synthetic).map((ye) => ye.name)), B = W.components.filter((ye) => !ye.synthetic && ee.has(ye.name)).length;
      if (!B) {
        H.push(_);
        continue;
      }
      if (JSON.stringify(ze(j)) === JSON.stringify(Q)) {
        q.push({ ...x, topology: W.topology.signature, ...x.templateSource && !O.contexts[x.templateSource] ? { templateSource: void 0 } : {} });
        continue;
      }
      (j.components.length !== W.components.length || B < ee.size) && H.push(_);
      const z = await ft(Q, I), ne = new DOMParser().parseFromString(z.svg, "image/svg+xml").documentElement;
      for (const ye of Object.values(W.nodes)) for (const Ke of ne.querySelectorAll(".net_" + ye.bit)) Ke.setAttribute("data-net", ye.name);
      const de = kt(ne, z.drawing, W, Q), xe = ki(R, de, new Set(Rt(ne).map((ye) => ye.id)), I.gridSize);
      if (!xe) {
        H.push(_);
        continue;
      }
      q.push({ scope: _, settings: I, topology: W.topology.signature, snapshot: xe }), i.append({ category: "Layout", message: (_ || "Top") + " updated. Existing compatible placements and wiring retained. Use Auto-route for remaining flywires." });
    }
    for (const x of H) $.delete(x);
    o.restoreSheets(q);
  }
  async function fe() {
    if (k) return;
    r = /* @__PURE__ */ new Set(), k = !0, o.invalidate(), se.setEnabled(!1), c = null, s = null, f = "", te(), G("generate").disabled = !0, t.readOnly = !0, G("file").disabled = !0;
    for (const q of Se.querySelectorAll("[data-example], select, input[type=number], input[type=color], input[type=checkbox], #spice-instances button, #spice-breadcrumbs button")) q.disabled = !0;
    a(L ? "Updating schematic…" : "Preparing schematic…"), e.setAttribute("aria-busy", "true");
    let O = [];
    try {
      if (b !== t.value || !h || L) {
        const B = on(t.value, { files: V });
        if (O = [...B.diagnostics], O.some((ne) => ne.severity === "error")) throw Error("Fix the parser errors below before generating.");
        const z = Mt(B);
        b && h ? (await he(z), z.contexts[m] || (m = "", history.replaceState(null, "", location.pathname + location.search)), y = "") : T(), h = z, p = B, b = t.value;
        try {
          sessionStorage.setItem("spice-netlist-v2", t.value);
        } catch {
        }
      }
      if (O = [...p.diagnostics], De(O), O.some((B) => B.severity === "error")) throw Error("Fix the parser errors below before generating.");
      u = We(h, { focus: m });
      for (const B of u.interfaceAliases) O.push({ severity: "info", message: `Instance boundary: ${B.ports.join(" = ")} share parent node ${B.node}. This connection belongs to the parent sheet only; local formal ports remain independent.` });
      const q = ze(u);
      P().conventional && O.push(...u.layout.diagnostics);
      const H = await ft(q, P()), x = new DOMParser().parseFromString(H.svg, "image/svg+xml");
      if (x.querySelector("parsererror")) throw Error("Renderer produced invalid SVG.");
      const _ = x.documentElement, I = _.querySelector("#spice-layout-report");
      if (I) {
        u.layout.report = JSON.parse(I.textContent);
        const B = u.layout.report;
        if (O.push({ severity: "info", message: `Layout: compact signal flow; ${B.powerSourcesChecked} DC/ground symbols checked, ${B.powerOrderViolations} DC order preference(s) unmet. ${B.powerPass}. ${B.classicRails ? "Fixed local voltage rails." : "Global voltage bands are a preference."}` }), B.classicTemplateFallback && O.push({ severity: "info", message: "Some local branches could not use the classic template without crossing symbols; automatic layout was used." }), B.groundPlacement && O.push({ severity: "info", message: `Ground: ${B.groundPlacement}; ${B.straightenedGroundDrops || 0} return-path simplification(s).` }), B.explicitGroups && O.push({ severity: "info", message: `Layout comments: ${B.explicitGroups} visual groups; nested row/column placement retained on expansion.` }), B.classicRails && O.push({ severity: "info", message: `Transistor layout: local load/bias branches; ${B.railCount} shared voltage rails.` }), B.localClassicInstances?.length && O.push({ severity: "info", message: `${B.localClassicInstances.length} expanded instance(s) retain independent transistor layouts.` }), B.localClassicStages?.length && O.push({ severity: "info", message: `Classic transistor proximity active: ${B.localClassicStages.join(", ")}.` }), B.sharedClassicRails && O.push({ severity: "info", message: "Classic stages share voltage-ordered sheet rails; supplies do not follow stage-boundary signal routes." }), B.mirroredTransistors?.length && O.push({ severity: "info", message: `Control-pin mirror choices: ${B.mirroredTransistors.join(", ")}.` }), B.recognizedMotifs?.length && O.push({ severity: "info", message: `Transistor structures: ${B.recognizedMotifs.map((z) => `${z.kind} (${z.members.join(", ")}; ${z.confidence})`).join("; ")}.` }), B.appliedMotifs?.length && O.push({ severity: "info", message: `Topology preferences applied to ${B.appliedMotifs.length} local structure(s); ELK still determines placement and routing.` }), B.subnetFirstFallback && O.push({ severity: "warning", message: "Subnet attachment kept the previous safe placement: " + B.subnetFirstFallback }), B.pairCompactionFallback && O.push({ severity: "warning", message: "Pair proximity kept the original regions: " + B.pairCompactionFallback }), B.compoundPairFallback && O.push({ severity: "warning", message: "Compound-pair placement fell back to proximity rules: " + B.compoundPairFallback }), B.pairConstraints?.length) {
          const z = B.pairConstraints.filter((ne) => ne.crossRegion && !ne.compacted).length;
          O.push({ severity: "info", message: `${B.pairConstraints.length - z} adjacent transistor pair(s); ${z} cross-region mirror row constraint(s).` });
        }
        B.netShortcuts && O.push({ severity: "info", message: `${B.netShortcuts} safe straight net shortcut(s); ${B.netWireSaved.toFixed(1)} units of redundant wire removed before SVG/ASC export.` }), B.sharedRailFallback && O.push({ severity: "warning", message: `Shared rail layout uses an automatic fallback: ${B.sharedRailFallback}.` });
        for (const z of B.localClassicFallbacks || []) z.stage && O.push({ severity: "info", message: `Classic stage ${z.stage} uses automatic layout: ${z.reason || "No unobstructed local template"}.` });
        B.geometricConnectivityVerified && O.push({ severity: "info", message: `Net geometry verified; ${B.cyclesRemoved} same-net loop(s) and ${B.leavesRemoved} unused wire branch(es) removed.` }), De(O);
      }
      if (_.localName !== "svg" || _.querySelector("script,foreignObject")) throw Error("Invalid schematic output.");
      const R = Number(_.getAttribute("width")), W = Number(_.getAttribute("height")), j = JSON.parse(_.getAttribute("data-label-bounds") || "null");
      M = { x: Math.min(-20, (j?.x ?? 0) - 20), y: Math.min(-20, (j?.y ?? 0) - 20) }, M.w = Math.max(R, j?.right || 0) + 20 - M.x, M.h = Math.max(W, j?.bottom || 0) + 20 - M.y, N = { ...M }, _.setAttribute("viewBox", `${M.x} ${M.y} ${M.w} ${M.h}`), _.setAttribute("width", String(M.w)), _.setAttribute("height", String(M.h)), _.setAttribute("role", "img"), _.setAttribute("aria-label", u.title || "SPICE schematic"), _.setAttribute("style", "background:white");
      for (const B of u.components) {
        const z = x.getElementById("cell_" + B.name);
        if (!z) throw Error("Renderer omitted component " + B.name);
        z.setAttribute("data-component", B.name), B.kind === "X" && (z.setAttribute("data-instance", B.instanceId), z.setAttribute("role", "button"), z.setAttribute("tabindex", "0"), z.setAttribute("aria-label", "Open " + B.name));
        const ne = x.createElementNS(_.namespaceURI, "title");
        ne.textContent = B.raw + `
Resolved: ` + B.value + `
` + Object.entries(B.terminals).map(([de, xe]) => de + ": " + xe).join(", "), z.prepend(ne);
      }
      for (const B of Object.values(u.nodes))
        for (const z of _.querySelectorAll(".net_" + B.bit)) {
          z.setAttribute("data-net", B.name);
          const ne = x.createElementNS(_.namespaceURI, "title");
          ne.textContent = "Node " + B.displayName, z.append(ne);
        }
      const Q = u.components.filter((B) => B.kind === "K").map((B) => ({ name: B.name, inductors: B.coupledInductors, value: B.value }));
      if (Q.length) {
        const B = x.createElementNS(_.namespaceURI, "metadata");
        B.setAttribute("id", "spice-magnetic-couplings"), B.textContent = JSON.stringify(Q), _.append(B);
        for (const z of Q) for (const ne of z.inductors) {
          const de = x.getElementById("cell_" + ne);
          if (!de) continue;
          const xe = x.createElementNS(_.namespaceURI, "circle"), ye = [...de.children].find((Me) => Me.getAttribute("s:pid") === "A"), Ke = ye?.getAttribute("s:position"), lt = { left: [6, -8], right: [-6, -8], top: [-8, 6], bottom: [-8, -6] }[Ke] || [0, 0];
          for (const [Me, dt] of Object.entries({ cx: Number(ye?.getAttribute("s:x")) + lt[0], cy: Number(ye?.getAttribute("s:y")) + lt[1], r: 3, fill: P().color, stroke: "none", "data-coupling": z.name })) xe.setAttribute(Me, String(dt));
          const ct = x.createElementNS(_.namespaceURI, "title");
          ct.textContent = z.name + " · dotted terminal: " + z.inductors.join(", "), xe.append(ct), de.append(xe);
        }
      }
      c = H.drawing, f = new XMLSerializer().serializeToString(_), G("source").value = f, e.replaceChildren(document.importNode(_, !0)), _e();
      const ee = O.filter((B) => B.severity === "warning").length;
      n.textContent = `${u.components.filter((B) => !B.synthetic).length} components · ${Object.keys(u.nodes).length} nodes · ${u.topology.leafCount} primitive devices verified${u.interfaceAliases.length ? " · Parent-connected ports: " + u.interfaceAliases.map((B) => B.ports.join(" = ")).join("; ") + "." : ""}${ee ? " · Review " + ee + " warning(s); drawing may be partial." : " · Schematic ready."}`, n.textContent += ` Layout rules v${bt}.`, u.layout.report?.gridVerified && (n.textContent += ` Grid ${u.layout.report.gridSize}.`), u.layout?.report?.powerOrderViolations && (n.textContent += ` Layout: ${u.layout.report.powerOrderViolations} DC ordering preference(s) unmet; see messages.`), u.layout?.report?.groundPlacement?.startsWith("ELK fallback") && (n.textContent += " Ground marker: routed fallback; no safe short attachment found."), i.append({ message: n.textContent, category: "Rendering", severity: ee ? "warning" : "info" }), G("json").value = JSON.stringify({ circuit: u, netlist: q, hierarchy: p }, null, 2), P().gridSize || Be.set(""), o.mount(e.querySelector("svg"), c, u, q, P(), { scope: m }), se.setCircuit(u, t.value, L), o.stats().unrouted && (n.textContent += " " + o.stats().unrouted + " connection(s) pending. Use Auto-route or wire manually."), L = !1, S = !1, $.has(m) ? N = { ...$.get(m) } : (N = { ...M }, $.set(m, { ...N })), _e(), G("selection").textContent = "Click a component to inspect its original statement and pin connections.", Z();
    } catch (q) {
      if (e.replaceChildren(), f = "", G("source").value = "", G("json").value = "", G("nets").replaceChildren(), G("selection").textContent = "", a(q.message, { severity: "error" }), !h)
        G("hierarchy-panel").hidden = !0, G("selection-actions").hidden = !0, G("breadcrumbs").replaceChildren();
      else if (!h.contexts[m]) {
        const H = document.createElement("button");
        H.type = "button", H.textContent = "Return to Top", H.onclick = () => D(""), G("breadcrumbs").replaceChildren(H);
      }
      se.setEnabled(!1), q.diagnostics && (O = q.diagnostics), O.some((H) => H.severity === "error") || O.push({ severity: "error", line: 0, message: q.message }), De(O);
    } finally {
      k = !1, G("generate").disabled = !1, t.readOnly = !1, G("file").disabled = !1;
      for (const q of Se.querySelectorAll("[data-example], select, input[type=number], input[type=color], input[type=checkbox], #spice-instances button")) q.disabled = !1;
      h && h.contexts[m] && Z(), se.setEnabled(!!f), o.refreshControls(), e.setAttribute("aria-busy", "false"), te(), v && (v = !1, T(), queueMicrotask(fe));
    }
  }
  G("generate").onclick = () => {
    if (!L && !S && f && t.value === b) {
      i.append({ category: "Rendering", message: "Up to date. Layout and manual wiring unchanged." });
      return;
    }
    return fe();
  };
  for (const O of Se.querySelectorAll("[data-example]")) O.onclick = () => {
    const q = et[O.dataset.example];
    t.value = q.source, Ee(), o.clearSheets(), $.clear(), h = null, b = "", L = !1, m = "", history.replaceState(null, "", location.pathname + location.search), ve(q), fe();
  };
  const ae = G("upload-dialog");
  G("cancel-upload").onclick = () => ae.close("cancel"), ae.addEventListener("cancel", (O) => {
    O.preventDefault(), ae.close("cancel");
  }), Se.addEventListener("spice:workspacechange", () => {
    ae.open && ae.close("cancel");
  }), document.addEventListener("keydown", (O) => {
    ae.open && !(O.altKey && O.key === "Escape") && (O.stopImmediatePropagation(), O.key === "Escape" && (O.preventDefault(), ae.close("cancel")));
  }, { capture: !0 }), G("file").onchange = async (O) => {
    const q = [...O.target.files];
    if (q.length) {
      if (k || Y || K) {
        O.target.value = "";
        return;
      }
      K = !0, te();
      try {
        if (q.length > 64 || q.reduce((W, j) => W + j.size, 0) > jn) throw Error("Upload exceeds 64 files or 32 MB.");
        const H = await Promise.all(q.map(async (W) => ({ name: W.webkitRelativePath || W.name, text: await Fo(W) }))), x = Vo(H, t.value), _ = x.needsChoice ? await Ae(x.files) : x.files;
        if (!_) {
          i.append({ category: "Files", message: "Upload cancelled. Current work was kept." });
          return;
        }
        const I = dn(_);
        if (I.project) {
          await ge(I.project.text);
          return;
        }
        const R = { ...V };
        for (const W of I.libraries) {
          for (const j of Object.keys(R)) st(j) === st(W.name) && delete R[j];
          Object.defineProperty(R, W.name, { value: W.text, enumerable: !0, configurable: !0, writable: !0 });
        }
        V = R;
        try {
          sessionStorage.setItem("spice-libraries-v3", JSON.stringify(V));
        } catch {
        }
        o.invalidate(), I.netlist && (o.clearSheets(), $.clear(), h = null, b = "", L = !1, t.value = I.netlist.text, ve(Object.values(et).find((W) => W.source === t.value)), m = "", y = "", history.replaceState(null, "", location.pathname + location.search)), I.netlist || (L = !0), i.append({ category: "Files", message: (I.netlist ? "Opened " + I.netlist.name + ". " : "") + I.libraries.length + " library file(s) loaded." }), await fe();
      } catch (H) {
        a("File could not be opened: " + H.message, { severity: "error", category: "Files" });
      } finally {
        K = !1, O.target.value = "", te();
      }
    }
  };
  async function ge(O) {
    Y = !0, te();
    const q = Se.inert;
    Se.inert = !0;
    try {
      const H = Un(O), x = on(H.source, { files: H.libraries });
      if (x.diagnostics.some((R) => R.severity === "error")) throw Error("Project netlist has parser errors. Current work was kept.");
      const _ = Mt(x);
      if (!_.contexts[H.focus]) throw Error("Saved sheet is not present in the netlist.");
      for (const R of H.sheets) {
        if (!_.contexts[R.scope]) throw Error("Unknown saved sheet: " + R.scope);
        if (R.templateSource && !_.contexts[R.templateSource]) throw Error("Unknown layout template source: " + R.templateSource);
        const W = We(_, { focus: R.scope });
        if (W.topology.signature !== R.topology) throw Error("Saved topology differs from the netlist: " + (R.scope || "Top"));
        const j = new Map(W.components.filter((z) => z.kind !== "K").map((z) => [z.name, z]));
        for (const z of R.snapshot.components) {
          if (z.decoration) continue;
          const ne = j.get(z.id);
          if (!ne || z.ports.length !== Object.keys(ne.terminals).length || z.ports.some((de) => W.nodes[ne.terminals[de.pin]]?.bit !== de.bit)) throw Error("Saved pin connectivity differs from the netlist: " + z.id);
          j.delete(z.id);
        }
        if (j.size) throw Error("Saved sheet omits components.");
        a("Checking saved sheet " + (R.scope || "Top") + "…", { category: "Files" });
        const Q = ze(W), ee = await ft(Q, R.settings), B = new DOMParser().parseFromString(ee.svg, "image/svg+xml").documentElement;
        for (const z of Object.values(W.nodes)) for (const ne of B.querySelectorAll(".net_" + z.bit)) ne.setAttribute("data-net", z.name);
        Ht(B, R.snapshot.labelOverrides), yt(kt(B, ee.drawing, W, Q), R.snapshot, R.settings.gridSize);
      }
      H.sheets.some((R) => R.scope === H.focus && JSON.stringify(R.settings) === JSON.stringify(H.settings)) || (a("Checking current sheet…", { category: "Files" }), await ft(ze(We(_, { focus: H.focus })), H.settings)), o.invalidate(), o.restoreSheets(H.sheets), $ = new Map(H.sheets.filter((R) => R.view).map((R) => [R.scope, R.view])), $.set(H.focus, H.view), t.value = H.source, V = H.libraries, h = _, p = x, b = H.source, m = H.focus, y = "";
      for (const R of ["font", "size"]) G(R).value = R === "font" ? H.settings.font : H.settings.fontSize;
      A = H.settings.detailed, L = !1;
      const I = H.display || { verbosity: 4, bulk: !0, sources: !0, unused: !0 };
      G("verbosity").value = I.verbosity, X();
      for (const [R, W] of Object.entries({ "show-bulk": I.bulk, "show-sources": I.sources, "show-unused": I.unused, conventional: H.settings.conventional, grid: !!H.settings.gridSize, "show-grid": H.showGrid })) G(R).checked = W;
      Be.set(H.labelEditing ? "text" : H.interactive ? "edit" : ""), G("grid-size").value = H.displayGridStep, history.replaceState(null, "", location.pathname + location.search + (m ? "#" + new URLSearchParams({ instance: m }) : "")), se.restore(H.colors), ve(Object.values(et).find((R) => R.source === t.value));
      try {
        sessionStorage.setItem("spice-libraries-v3", JSON.stringify(V)), sessionStorage.setItem("spice-netlist-v2", t.value);
      } catch {
      }
      i.append({ category: "Files", message: Object.keys(V).length + " project library file(s) loaded." }), await fe(), f && (n.textContent += " Project restored.", i.append({ message: "Project restored.", category: "Files" }));
    } finally {
      Se.inert = q, Y = !1, te();
    }
  }
  const me = G("download-dialog");
  Se.addEventListener("spice:workspacechange", () => {
    me.open && me.close();
  }), G("open-download").onclick = () => {
    te(), me.showModal();
  }, G("close-download").onclick = () => me.close(), me.addEventListener("click", (O) => {
    if (O.target !== me) return;
    const q = me.getBoundingClientRect();
    (O.clientX < q.left || O.clientX > q.right || O.clientY < q.top || O.clientY > q.bottom) && me.close();
  }), document.addEventListener("keydown", (O) => {
    me.open && !(O.altKey && O.key === "Escape") && (O.stopImmediatePropagation(), O.key === "Escape" && (O.preventDefault(), me.close()));
  }, { capture: !0 }), G("upload").onclick = () => G("file").click(), G("download-project").onclick = () => {
    try {
      const O = o.snapshotSheets().filter((_) => h?.contexts[_.scope] && We(h, { focus: _.scope }).topology.signature === _.topology).map((_) => ({ ..._, ...$.has(_.scope) ? { view: $.get(_.scope) } : {} })), q = cr({ source: t.value, libraries: V, settings: P(), display: J(), displayGridStep: Number(G("grid-size").value), showGrid: G("show-grid").checked, interactive: Be.enabled(), flywire: !1, labelEditing: o.labelEditing(), focus: m, view: { ...N }, colors: se.snapshot(), sheets: O });
      me.close();
      const H = URL.createObjectURL(new Blob([q], { type: "application/json;charset=utf-8" })), x = document.createElement("a");
      x.href = H, x.download = "spice-schematic.spiceproj", x.click(), setTimeout(() => URL.revokeObjectURL(H), 1e3), a("Project saved. Upload the .spiceproj file to resume editing.", { category: "Files" });
    } catch (O) {
      a("Project save failed: " + O.message, { severity: "error", category: "Files" });
    }
  }, G("download").onclick = () => {
    me.close();
    const O = URL.createObjectURL(new Blob([f], { type: "image/svg+xml;charset=utf-8" })), q = document.createElement("a");
    q.href = O, q.download = "spice-schematic.svg", q.click(), setTimeout(() => URL.revokeObjectURL(O), 1e3), a("SVG downloaded.", { category: "Export" });
  };
  async function Ue(O) {
    const q = c;
    if (!(!q || k || l)) {
      l = !0, te(), a("Generating ASC from the selected layout and checking connections…", { category: "Export" });
      try {
        const { exportAsc: H } = await import("./asc-export-COILSEBn.js");
        if (c !== q) throw Error("Schematic changed. Generate again before exporting ASC.");
        s ||= H({ tree: h, circuit: u, drawing: q, source: t.value, libraries: V });
        const x = O ? s.zip : s.ascBytes, _ = URL.createObjectURL(new Blob([x], { type: O ? "application/zip" : "application/octet-stream" })), I = document.createElement("a");
        I.href = _, I.download = O ? "spice-schematic-asc.zip" : "spice-schematic.asc", I.click(), setTimeout(() => URL.revokeObjectURL(_), 1e3), n.textContent = "ASC connections verified · " + s.manifest.audit.symbols + " symbols. " + (O ? "Extract all files together, then open spice-schematic.asc in LTspice." : "This ASC requires its generated .asy symbols. Download the ASC bundle and keep all files together."), s.manifest.warnings.length && (n.textContent += " " + s.manifest.warnings.join(" ")), i.append({ message: n.textContent, category: "Export", severity: s.manifest.warnings.length ? "warning" : "info" });
      } catch (H) {
        a("ASC export failed: " + H.message, { severity: "error", category: "Export" });
      } finally {
        l = !1, te();
      }
    }
  }
  G("download-asc").onclick = () => {
    me.close(), Ue(!1);
  }, G("download-asc-bundle").onclick = () => {
    me.close(), Ue(!0);
  }, G("copy").onclick = async () => {
    try {
      await navigator.clipboard.writeText(f), a("SVG source copied to clipboard.", { category: "Export" });
    } catch {
      G("source-details").open = !0, G("source").focus(), G("source").select(), a("Clipboard unavailable. SVG source selected — press Ctrl+C / ⌘C.", { severity: "warning", category: "Export" });
    }
  }, fe();
}
export {
  Qt as b,
  Mt as e,
  ot as l,
  Ct as n,
  mo as p,
  Fn as s
};
