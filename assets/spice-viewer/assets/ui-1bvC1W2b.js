const Zn = { 1: "a", 2: "b", 3: "c", 4: "d", 5: "e", 6: "_Q", 7: "Q", 8: "com" }, Jn = { 1: "in", 6: "_Q", 7: "Q", 8: "com" }, eo = { 1: "CLK", 6: "Phi2", 7: "Phi1", 8: "com" }, to = { 1: "D", 3: "CLK", 4: "PRE", 5: "CLR", 6: "_Q", 7: "Q", 8: "com" }, no = { 1: "in", 2: "in-", 6: "_Q", 7: "Q", 8: "com" }, oo = { 1: "a", 2: "b", 3: "c", 4: "d", 5: "e", 6: "_Q", 7: "Q", 8: "com" }, ro = { 1: "a", 2: "b", 7: "Q", 8: "com" }, io = { 1: "S", 2: "R", 6: "_Q", 7: "Q", 8: "com" }, so = { 1: "a", 2: "b", 3: "c", 4: "d", 5: "e", 6: "_Q", 7: "Q", 8: "com" }, ao = { 1: "FM", 2: "AM", 6: "COS", 7: "SIN", 8: "com" }, lo = { 1: "invin", 2: "noninvin", 3: "mult+", 4: "mult-", 5: "-V", 6: "+V", 7: "out", 8: "com" }, co = { 1: "in+", 2: "in-", 3: "CLK", 4: "S/H", 7: "out", 8: "com" }, uo = { 1: "invin", 2: "noninvin", 7: "out", 8: "com" }, Ln = {
  AND: Zn,
  BUF: Jn,
  COUNTER: eo,
  DFLOP: to,
  SCHMITT: no,
  OR: oo,
  PHASEDET: ro,
  SRFLOP: io,
  XOR: so,
  MODULATOR: ao,
  OTA: lo,
  SAMPLEHOLD: co,
  VARISTOR: uo
}, fo = "A B C D E F G H I J K L M O Q R S T U V W X Z @ & Ö", Ze = (t) => t.toLowerCase(), on = (t) => t === void 0 || t.includes("=") || /^(?:off|on)$/i.test(t), po = (t) => t.replace(/^\(/, "").replace(/\)$/, "").split(/[\s,]+/).filter(Boolean);
function ho(t, e) {
  const n = (E) => e[Ze(E || "")] || Object.entries(e).find(([f]) => f.startsWith(Ze(E || "") + "."))?.[1], s = t[0][0].toUpperCase();
  let r = [], a = [], l = "", i = "", d = [], o = [], c = 0, g = "", p = "", u = "", m = !0;
  if ("RLC".includes(s))
    r = ["A", "B"], i = Ze(s) + "_v";
  else if ("DVIB".includes(s))
    r = ["+", "-"], i = s === "D" ? "d_v" : s === "B" ? "spice_b" : Ze(s);
  else if (s === "Q") {
    r = ["C", "B", "E"], !n(t[4]) && (n(t[5]) || !on(t[5]) && !/^[+\-\d.{'"]/.test(t[5])) && r.push("S"), l = t[r.length + 1] || "";
    const E = n(l)?.type;
    m = ["NPN", "PNP"].includes(E), i = m ? (r.length === 3 ? "q_" : "spice_q4_") + Ze(E) : "spice_q" + r.length;
  } else if (s === "M") {
    const E = n(t[4]), f = n(t[5]), b = E?.type === "VDMOS" || !f && (!t[5] || on(t[5]));
    r = b ? ["D", "G", "S"] : ["D", "G", "S", "B"], l = t[r.length + 1] || "";
    const _ = n(l), N = _?.type;
    if (b && _ && N !== "VDMOS") throw Error("Monolithic NMOS/PMOS requires a bulk terminal; three-terminal form requires VDMOS.");
    if (!b && N === "VDMOS") throw Error("VDMOS requires exactly D/G/S terminals.");
    m = ["NMOS", "PMOS", "VDMOS"].includes(N);
    let A = null, k = _;
    const M = /* @__PURE__ */ new Set();
    for (; k && !M.has(k.name) && (M.add(k.name), A = /\bpchan(?:\s*=\s*([+\-\d.e]+))?/i.exec(k.raw), !A); )
      k = n(k.baseModel);
    const I = N === "PMOS" || N === "VDMOS" && A && (A[1] === void 0 || Number(A[1]) >= 0.5);
    i = m ? "spice_" + (I ? "pmos" : "nmos") + (b ? "3" : "") : "spice_m";
  } else if ("JZ".includes(s)) {
    l = t[4] || "";
    const E = n(l)?.type, f = s === "Z" && ["NIGBT", "PIGBT"].includes(E);
    r = f ? ["C", "G", "E"] : ["D", "G", "S"], m = s === "J" ? ["NJF", "PJF"].includes(E) : ["NMF", "PMF", "NIGBT", "PIGBT"].includes(E), i = "spice_" + (f ? "igbt" : s === "J" ? "jfet" : "mesfet") + "_" + (/^P/.test(E || "") ? "p" : "n");
  } else if ("EFGH".includes(s)) {
    r = ["+", "-"], i = "spice_" + Ze(s);
    let E = 3, f = /^poly\s*\(\s*(\d+)\s*\)$/i.exec(t[E] || "");
    if (/^poly$/i.test(t[E] || "") && (f = /^\(\s*(\d+)\s*\)$/.exec(t[++E] || ""), !f))
      throw Error("POLY requires a dimension.");
    if (f) {
      const b = Number(f[1]);
      if (b > 128) throw Error("POLY supports at most 128 controlling variables.");
      let _ = E + 1, N = [];
      const A = "EG".includes(s), k = b * (A ? 2 : 1);
      for (; N.length < k && _ < t.length; ) N.push(...po(t[_++]));
      if (N.length !== k || _ >= t.length) throw Error("POLY control count or coefficient list is incomplete.");
      if (A) {
        for (let M = 0; M < b; M++) r.push("C" + (M + 1) + "+", "C" + (M + 1) + "-");
        a = [t[1], t[2], ...N];
      } else d = N;
      c = _, g = "POLY(" + b + ") " + (A ? "" : N.join(" ") + " "), p = "POLY", A && (i = "spice_device");
    } else /^(?:value|vol|cur|table|laplace|[VI]\s*=)/i.test(t[3] || "") || t[3]?.startsWith("{") ? p = "BEHAVIORAL" : "EG".includes(s) ? (r.push("C+", "C-"), p = /\blaplace\s*=/i.test(t.slice(5).join(" ")) ? "LAPLACE" : /\btable\s*=/i.test(t.slice(5).join(" ")) ? "TABLE" : "LINEAR") : (d = [t[3]], c = 4, g = t[3] + " ");
    u = { E: "VCVS", G: "VCCS", F: "CCCS", H: "CCVS" }[s] + (p ? " · " + p : "");
  } else if (s === "S")
    r = ["A", "B", "C+", "C-"], l = t[5] || "", i = "spice_device", u = "Voltage switch";
  else if (s === "W")
    r = ["A", "B"], d = [t[3]], l = t[4] || "", c = 3, i = "spice_device", u = "Current switch";
  else if ("TO".includes(s))
    r = ["L+", "L-", "R+", "R-"], s === "O" && (l = t[5] || ""), i = "spice_device", u = s === "T" ? "Transmission line" : "Lossy line";
  else if (s === "U")
    r = ["N1", "N2", "COM"], l = t[4] || "", i = "spice_device", u = "Distributed RC";
  else if (s === "A")
    r = Array.from({ length: 8 }, (E, f) => "P" + (f + 1)), i = "spice_device", u = t[9] || "A function";
  else if (s === "K") {
    if (t.length < 4) throw Error("Mutual coupling requires at least two inductors and a coefficient.");
    if (o = t.slice(1, -1), o.some((E) => !/^L/i.test(E.split(":").at(-1)))) throw Error("K references must name inductors.");
    c = t.length - 1, i = "spice_coupling", u = "Magnetic coupling", g = o.join(" ") + " · k=";
  } else if (s === "@")
    r = ["IN", "OUT"], i = "spice_device", u = "FRA";
  else if (s === "&")
    r = ["O+", "O-", "I+", "I-"], i = "spice_device", u = "FRA probe";
  else if (s === "Ö")
    r = ["OUT", "V+", "V-", "IN-", "IN+"], i = "spice_device", u = "Transconductance";
  else throw Error("Unknown LTspice element prefix: " + s);
  if (c || (c = r.length + 1), a.length || (a = t.slice(1, r.length + 1)), a.length !== r.length) throw Error("Incomplete terminal list: expected " + r.length + " nodes.");
  if (t.length <= c && !["&", "Ö"].includes(s)) throw Error("Missing value, model, or expression after " + r.length + " terminals.");
  if (a.some((E) => /[=()]/.test(E) && !/^\{[\s\S]*\}$/.test(E))) throw Error("Invalid terminal token; check terminal count.");
  if (s === "B" && !/\b[VIPR]\s*=/i.test(t.slice(c).join(" "))) throw Error("Behavioral source requires V=, I=, R= or P=.");
  if (s === "B" && /^R\s*=/i.test(t.slice(c).join(" ")) && (i = "spice_br"), s === "D" && (l = t[3] || ""), s === "@") {
    const E = t.slice(c).join(" ");
    for (const f of E.matchAll(/\b(refnode|intnode)\s*=\s*(\{[^}]*\}|"[^"]*"|[^\s]+)/gi))
      r.push(f[1].toUpperCase()), a.push(f[2]);
  }
  if (s === "A" && !t[9]) throw Error("A element requires eight terminals followed by its function name.");
  if (d.some((E) => !E)) throw Error("Missing controlling voltage source.");
  const h = r.map((E, f) => s === "A" && Ln[(t[9] || "").toUpperCase()]?.[String(f + 1)] || E);
  return { kind: s, pins: r, nodeTokens: a, pinLabels: h, model: l, type: i, controlSource: d[0] || "", controlSources: d, coupledInductors: o, value: g + t.slice(c).join(" "), sourceMode: p, symbol: u, polarityKnown: m };
}
const mo = fo, go = new Set(mo.split(" ")), Ut = () => /* @__PURE__ */ Object.create(null), Le = (t) => t.toLowerCase();
function Ct(t) {
  const e = [], n = [];
  let s = "", r = 0, a = "";
  for (let l = 0; l < t.length; l++) {
    const i = t[l];
    if (a) {
      s += i, i === a && t[l - 1] !== "\\" && (a = "");
      continue;
    }
    if (i === '"' || i === "'") {
      a = i, s += i;
      continue;
    }
    if (!r && (i === ";" || i === "$" && (!l || /\s/.test(t[l - 1])))) break;
    if ("({".includes(i) && (n.push(i), r++), ")}".includes(i) && (r--, n.pop() !== (i === ")" ? "(" : "{")))
      throw Error("Unbalanced expression delimiters.");
    /\s/.test(i) && !r ? (s && e.push(s), s = "") : s += i;
  }
  if (r || a) throw Error("Unclosed expression or quoted string.");
  return s && e.push(s), e;
}
function bo(t, e = {}) {
  const n = [], s = [], r = [], a = Object.assign(Ut(), e.models), l = Ut(), i = (f, b, _) => n.push({ severity: f, line: b, message: _ });
  if (typeof t != "string") throw TypeError("Netlist must be a string.");
  if (t.length > 16e6) throw Error("Expanded netlist exceeds 16 MB.");
  const d = [];
  t.replace(/^\uFEFF/, "").split(/\r?\n/).forEach((f, b) => {
    const _ = f.trim();
    !_ || _.startsWith("*") || (_.startsWith("+") ? d.length ? d.at(-1).text += " " + _.slice(1).trim() : i("error", b + 1, "Continuation has no preceding statement.") : d.push({ line: b + 1, text: _ }));
  });
  for (const f of d) {
    try {
      f.tokens = Ct(f.text);
    } catch (_) {
      i("error", f.line, _.message), f.tokens = [];
    }
    const b = f.tokens;
    if (/^\.model$/i.test(b[0] || ""))
      if (b.length < 3) i("error", f.line, ".model requires a name and device type.");
      else {
        const _ = /^ako:(.+)$/i.exec(b[2]), N = _ && b[3] && !b[3].startsWith("(") ? b[3].split("(")[0].toUpperCase() : "";
        a[Le(b[1])] = { name: b[1], type: _ ? N : b[2].split("(")[0].toUpperCase(), baseModel: _?.[1] || "", raw: f.text };
      }
  }
  const o = /* @__PURE__ */ new Set();
  function c(f) {
    const b = a[Le(f)];
    if (!b) return "";
    if (b.type) return b.type;
    if (o.has(Le(f))) throw Error("Circular AKO model inheritance: " + f);
    return o.add(Le(f)), b.type = c(b.baseModel), o.delete(Le(f)), b.type;
  }
  for (const f of Object.values(a)) if (f.baseModel && !f.type)
    try {
      c(f.name);
    } catch (b) {
      i("error", 0, b.message);
    }
  let g = "", p = 0, u = !1, m = !1;
  const h = /* @__PURE__ */ new Set(), E = /* @__PURE__ */ new Set([".title", ".model", ".param", ".func", ".tran", ".ac", ".dc", ".op", ".options", ".option", ".ic", ".nodeset", ".save", ".probe", ".print", ".plot", ".meas", ".measure", ".temp", ".step", ".global", ".backanno", ".width", ".four", ".noise", ".pz", ".tf", ".sens"]);
  for (const { line: f, text: b, tokens: _ } of d) {
    if (!_.length) continue;
    const N = Le(_[0]);
    if (m) {
      i("warning", f, "Statement after .end is not rendered: " + b);
      continue;
    }
    if (N === ".control") {
      u = !0, i("warning", f, ".control script retained but not executed or rendered.");
      continue;
    }
    if (N === ".endc") {
      u = !1;
      continue;
    }
    if (u) continue;
    if (N === ".subckt") {
      p++, i("error", f, "Use parseHierarchy() for subcircuit definitions.");
      continue;
    }
    if (N === ".ends") {
      p ? p-- : i("error", f, "Unmatched .ends.");
      continue;
    }
    if (p) continue;
    if (N === ".end") {
      m = !0;
      continue;
    }
    if (N.startsWith(".")) {
      s.push({ line: f, text: b }), N === ".title" ? g = _.slice(1).join(" ") : [".protect", ".unprotect", ".prot", ".unprot"].includes(N) ? i("error", f, "Protected/encrypted model bodies cannot be expanded. Provide an unencrypted definition.") : [".if", ".elseif", ".else", ".endif", ".connect", ".alias"].includes(N) ? i("error", f, "Topology-changing directive is unsupported: " + b) : E.has(N) || i("warning", f, "Directive retained but not resolved: " + b);
      continue;
    }
    const A = _[0][0].toUpperCase();
    if (!go.has(A)) {
      f === 1 && !/\d/.test(_[0]) && _.length > 1 && A !== "X" ? (g = b, i("warning", f, "First line treated as a SPICE title; use .title for an unambiguous title.")) : i("warning", f, `Unsupported ${A} device was not rendered: ${b}`);
      continue;
    }
    const k = A === "M" || A === "Q" ? 5 : 4;
    if (f === 1 && !/\d/.test(_[0]) && (_.length < k || A === "T" && !/\b(?:zo|z0)\s*=/i.test(b))) {
      g = b, i("info", f, "SPICE title: " + b);
      continue;
    }
    try {
      if (h.has(N)) throw Error("Duplicate component name (SPICE names are case insensitive).");
      const M = ho(_, a), { pins: I, nodeTokens: S, ...x } = M;
      M.polarityKnown || i("warning", f, `${_[0]}: model polarity unknown; explicit ${I.join("/")} terminals retained.`);
      const V = Ut();
      I.forEach(($, K) => {
        const Y = Le(S[K]);
        l[Y] || (l[Y] = { name: Y, displayName: _[K + 1], bit: Object.keys(l).length + 2, terminals: [] }), l[Y].terminals.push({ component: _[0], pin: $ }), V[$] = Y;
      }), r.push({ ...x, name: _[0], terminals: V, line: f, raw: b }), h.add(N);
    } catch (M) {
      i("error", f, `${_[0]}: ${M.message} Statement: ${b}`);
    }
  }
  p && i("error", 0, "Unclosed .subckt definition."), u && i("error", 0, "Unclosed .control block."), r.length || i("error", 0, "No supported components to render."), r.length > 300 && i("error", 0, "Phase 1 supports up to 300 components per drawing.");
  for (const f of r) {
    for (const b of f.controlSources || []) !b.includes(":") && !r.some((_) => Le(_.name) === Le(b) && _.kind === "V") && i("error", f.line, `${f.name}: controlling voltage source ${b} was not found.`);
    for (const b of f.coupledInductors || []) !b.includes(":") && !r.some((_) => Le(_.name) === Le(b) && _.kind === "L") && i("error", f.line, `${f.name}: coupled inductor ${b} was not found.`);
    (f.kind === "B" || f.type === "spice_b") && i("info", f.line, `${f.name}: expression retained verbatim; V()/I() references are dependencies, not electrical terminals.`);
  }
  return { title: g, components: r, nodes: l, models: a, directives: s, diagnostics: n };
}
const We = (t) => t.replace(/^['"]|['"]$/g, "").replace(/\\/g, "/").replace(/^\.\//, "").toLowerCase(), rn = (t) => We(t).split("/").at(-1);
function yo(t, { files: e = {}, filename: n = "input.cir" } = {}) {
  const s = new Map(e instanceof Map ? e : Object.entries(e)), r = [], a = [], l = [];
  let i = 0;
  const d = (c, g) => {
    const p = We(g).split("/").slice(0, -1).concat(We(c)).join("/"), u = [...s].filter(([h]) => We(h) === We(c) || We(h) === p);
    if (u.length === 1) return u[0];
    const m = [...s].filter(([h]) => rn(h) === rn(c));
    if (m.length !== 1) throw Error(m.length ? "Ambiguous library filename: " + c : "Missing library " + c + ". Add this file using Upload.");
    return m[0];
  };
  function o(c, g, p = "", u = []) {
    const m = We(g) + ":" + p.toLowerCase();
    if (u.includes(m)) throw Error("Circular library include: " + [...u, m].join(" → "));
    if (u.length > 32) throw Error("Library nesting exceeds 32 levels.");
    const h = [], E = /^\s*\.endl\b/im.test(c);
    let f = !p;
    const b = (N, A) => {
      if (i += N.length, i > 16e6) throw Error("Expanded library input exceeds 16 MB.");
      l.push(N), a.push({ file: g, line: A + 1 });
    };
    if (c.replace(/^\uFEFF/, "").split(/\r?\n/).forEach((N, A) => {
      const k = N.trim();
      if (/^\.lib\b/i.test(k) && E) {
        const M = Ct(k);
        if (M.length === 2 && !/[.\\/]/.test(M[1])) {
          h.push(M[1].toLowerCase()), M[1].toLowerCase() === p.toLowerCase() && (f = !0), b("* Library section " + M[1], A);
          return;
        }
      }
      if (/^\.endl\b/i.test(k)) {
        h.pop(), b("* End library section", A);
        return;
      }
      if (p && h.length && !h.includes(p.toLowerCase())) {
        b("* Unselected library section", A);
        return;
      }
      if (/^\.(?:include|inc|lib)\b/i.test(k))
        try {
          const M = Ct(k);
          if (!M[1]) throw Error("Include requires a filename.");
          const [I, S] = d(M[1], g);
          b("* Included " + I, A), o(S, I, M[2] || "", [...u, m]);
        } catch (M) {
          r.push({ severity: "error", line: A + 1, source: g, message: M.message }), b("* Unresolved include", A);
        }
      else b(N, A);
    }), !f) throw Error("Library section " + p + " not found in " + g);
  }
  try {
    o(t, n);
  } catch (c) {
    r.push({ severity: "error", line: 0, source: n, message: c.message });
  }
  return { source: l.join(`
`), origins: a, diagnostics: r };
}
function wo(t) {
  const e = [], n = /* @__PURE__ */ new Map(), s = [0], r = [];
  t.split(/\r?\n/).forEach((i, d) => {
    const o = i.trim();
    /^\.subckt\b/i.test(o) && (s.push(d + 1), n.set(d + 1, [])), s.at(-1) ? n.get(s.at(-1)).push({ raw: i, line: d + 1 }) : e[d] = i, /^\.ends\b/i.test(o) && s.length > 1 && s.pop();
  });
  const a = sn(Array.from({ length: t.split(/\r?\n/).length }, (i, d) => e[d] || "").join(`
`));
  r.push(...a.diagnostics);
  const l = /* @__PURE__ */ new Map();
  for (const [i, d] of n) {
    const o = sn(d.map((c) => c.raw).join(`
`));
    l.set(i, o.layout), r.push(...o.diagnostics.map((c) => ({ ...c, line: d[c.line - 1]?.line || i })));
  }
  return { layout: a.layout, scopes: l, diagnostics: r };
}
function sn(t) {
  const e = [], n = [];
  let s = !1, r = !1, a = 0;
  if (t.split(/\r?\n/).forEach((b, _) => {
    const N = b.trim();
    if (/^\*\s*@layout\s+begin\b/i.test(N)) {
      (r || s) && e.push({ severity: "error", line: _ + 1, message: "Only one @layout block is allowed." }), /^\*\s*@layout\s+begin\s+v1\s*$/i.test(N) || e.push({ severity: "error", line: _ + 1, message: "Expected @layout begin v1." }), r = !0, s = !0, a = _ + 1;
      return;
    }
    if (/^\*\s*@layout\s+end\s*$/i.test(N)) {
      s || e.push({ severity: "error", line: _ + 1, message: "Unexpected @layout end." }), s = !1;
      return;
    }
    s && (N.startsWith("*") ? n.push(N.slice(1).trim()) : e.push({ severity: "error", line: _ + 1, message: "Every @layout line must be a SPICE * comment." }));
  }), s && e.push({ severity: "error", line: a, message: "Unclosed @layout block." }), !r) return { layout: null, diagnostics: e };
  const l = n.join(" "), i = l.match(/[A-Za-z_@][\w./%:@-]*|\d+|[{}]|\S/g) || [], d = [], o = [], c = [], g = [];
  let p = 0, u = 0, m = 10;
  const h = () => i[p++], E = () => {
    const b = h();
    if (!b || !/^[A-Za-z_@][\w./%:@-]*$/.test(b)) throw Error("Expected layout identifier, got " + b);
    return b;
  };
  function f(b) {
    if (d.length >= 256) throw Error("Layout description exceeds 256 groups.");
    const _ = b ? E() : "@row" + u++, N = h();
    if (!["row", "column", "classic"].includes(N)) throw Error("Expected row, column or classic.");
    if (h() !== "{") throw Error("Expected { after " + N);
    const A = { id: _, direction: N, members: [] };
    for (d.push(A); p < i.length && i[p] !== "}"; )
      i[p] === "group" ? (h(), A.members.push(f(!0))) : ["row", "column"].includes(i[p]) ? A.members.push(f(!1)) : A.members.push(E());
    if (h() !== "}") throw Error("Unclosed group " + _);
    if (!A.members.length) throw Error("Empty layout group " + _);
    return _;
  }
  try {
    for (; p < i.length; )
      if (i[p] === "group")
        h(), f(!0);
      else if (["row", "column"].includes(i[p])) f(!1);
      else if (i[p] === "face") {
        h();
        const S = E(), x = h();
        if (!["left", "right"].includes(x)) throw Error("Expected face left or right.");
        if (g.some((V) => V.device.toLowerCase() === S.toLowerCase())) throw Error("Duplicate face device.");
        g.push({ device: S, side: x });
      } else if (i[p] === "pair") {
        h();
        const S = h();
        if (!["mirror", "differential", "vbe", "darlington", "sziklai", "cascode", "current-limit", "push-pull"].includes(S)) throw Error("Unknown pair kind. Expected mirror, differential, vbe, darlington, sziklai, cascode, current-limit or push-pull.");
        if (h() !== "{") throw Error("Expected { after pair kind.");
        const x = [];
        for (; p < i.length && i[p] !== "}"; ) x.push(E());
        if (h() !== "}" || !x.length) throw Error("Empty or unclosed pair.");
        if (c.length >= 256) throw Error("Layout description exceeds 256 pairs.");
        c.push({ kind: S, members: x });
      } else if (i[p] === "priority-cap") {
        if (h(), m = Number(h()), !Number.isInteger(m) || m < 3 || m > 64) throw Error("priority-cap must be an integer from 3 to 64.");
      } else if (h() === "place") {
        const S = E(), x = h(), V = E();
        if (!["left-of", "above"].includes(x)) throw Error("Expected left-of or above.");
        o.push({ a: S, relation: x, b: V });
      } else throw Error("Unknown layout instruction near " + i[p - 1]);
    const b = /* @__PURE__ */ new Set();
    for (const S of d) {
      const x = S.id.toLowerCase();
      if (b.has(x)) throw Error("Duplicate layout group " + S.id);
      b.add(x);
    }
    const _ = /* @__PURE__ */ new Set(), N = /* @__PURE__ */ new Set(), A = new Map(d.map((S) => [S.id.toLowerCase(), S])), k = (S) => {
      if (_.has(S)) throw Error("Circular layout group " + S);
      if (!N.has(S)) {
        _.add(S);
        for (const x of A.get(S).members) A.has(x.toLowerCase()) && k(x.toLowerCase());
        _.delete(S), N.add(S);
      }
    };
    for (const S of A.keys()) k(S);
    const M = /* @__PURE__ */ new Map();
    for (const S of o) {
      if (S.a.toLowerCase() === S.b.toLowerCase()) throw Error("Self-relative layout constraint.");
      M.has(S.a.toLowerCase()) || M.set(S.a.toLowerCase(), []), M.get(S.a.toLowerCase()).push(S.b.toLowerCase());
    }
    _.clear(), N.clear();
    const I = (S) => {
      if (_.has(S)) throw Error("Circular place constraints.");
      if (!N.has(S)) {
        _.add(S);
        for (const x of M.get(S) || []) I(x);
        _.delete(S), N.add(S);
      }
    };
    for (const S of M.keys()) I(S);
  } catch (b) {
    e.push({ severity: "error", line: a, message: "Layout description: " + b.message });
  }
  return { layout: { version: 1, priorityCap: m, groups: d, relations: o, pairs: c, faces: g }, diagnostics: e };
}
function xo(t, e) {
  const n = e.focus ? t.ir.scopes[t.contexts[e.focus].scopeId].layoutDescription : null;
  let s = e.focus ? n : t.ir.layoutDescription;
  if (!s) return null;
  if (n) {
    const u = new Set(n.groups.map((h) => h.id.toLowerCase())), m = (h) => u.has(h.toLowerCase()) ? h : e.components.find((f) => f.synthetic && f.value.toLowerCase() === h.toLowerCase())?.name || e.focus + "/" + h;
    s = { ...n, groups: n.groups.map((h) => ({ ...h, members: h.members.map(m) })), relations: n.relations.map((h) => ({ ...h, a: m(h.a), b: m(h.b) })), faces: (n.faces || []).map((h) => ({ ...h, device: m(h.device) })), pairs: (n.pairs || []).map((h) => ({ ...h, members: h.members.map(m) })) };
  }
  const r = new Map(s.groups.map((u) => [u.id.toLowerCase(), u])), a = Object.values(t.contexts).flatMap((u) => u.devices.map((m) => m.name)), l = new Set([...Object.keys(t.contexts), ...a, ...e.components.map((u) => u.name)].map((u) => u.toLowerCase()));
  for (const u of r.values()) if (l.has((n ? e.focus + "/" + u.id : u.id).toLowerCase())) throw Error("Layout group name conflicts with a circuit instance/device: " + u.id);
  for (const u of r.values()) for (const m of u.members) if (!r.has(m.toLowerCase()) && !l.has(m.toLowerCase())) throw Error("Unknown @layout instance/device: " + m);
  for (const u of s.relations) for (const m of [u.a, u.b]) if (!r.has(m.toLowerCase()) && !l.has(m.toLowerCase())) throw Error("Unknown @layout place target: " + m);
  const i = (s.pairs || []).map((u) => ({ ...u, members: u.members.map((m) => {
    const h = e.components.find((E) => E.name.toLowerCase() === m.toLowerCase());
    if (!h || h.synthetic || h.block) throw Error("Unknown or non-visible @layout pair device: " + m);
    return h.name;
  }) })), d = (s.faces || []).map((u) => {
    const m = e.components.find((h) => h.name.toLowerCase() === u.device.toLowerCase());
    if (!m || !["Q", "M", "J", "Z"].includes(m.kind)) throw Error("Unknown or unsupported @layout face device: " + u.device);
    return { ...u, device: m.name };
  }), o = /* @__PURE__ */ new Map(), c = [], g = new Set(Object.keys(t.contexts).map((u) => u.toLowerCase()));
  for (const u of s.groups) {
    const m = [];
    for (const h of u.members) {
      if (r.has(h.toLowerCase())) {
        m.push({ group: h });
        continue;
      }
      for (const E of e.components) if (E.name.toLowerCase() === h.toLowerCase() || E.name.toLowerCase().startsWith(h.toLowerCase() + "/")) {
        if (o.has(E.name)) throw Error("Overlapping @layout membership: " + E.name);
        o.set(E.name, u.id), m.push({ cell: E.name, ...g.has(h.toLowerCase()) ? { instance: h } : {} });
      }
    }
    c.push({ id: u.id, direction: u.direction, members: m });
  }
  const p = /* @__PURE__ */ new Set();
  for (const u of c) for (const m of u.members) if (m.group) {
    const h = m.group.toLowerCase();
    if (p.has(h)) throw Error("Layout group has multiple parents: " + m.group);
    p.add(h);
  }
  return { version: 1, priorityCap: s.priorityCap, groups: c, relations: s.relations, pairs: i, faces: d };
}
const nt = () => /* @__PURE__ */ Object.create(null), Te = (t) => t.toLowerCase();
function Rn(t) {
  const e = nt();
  for (let n = 0; n < t.length; n++) {
    const s = t[n];
    if (/^params?:$/i.test(s)) continue;
    const r = /^([a-z_][\w.$]*)(?:=([\s\S]*))?$/i.exec(s);
    if (!r) throw Error("Expected named parameter assignment, got: " + s);
    const a = Te(r[1]);
    let l = r[2];
    if (l === void 0) {
      const i = /^=([\s\S]*)$/.exec(t[++n] || "");
      if (!i) throw Error("Expected = after parameter " + a);
      l = i[1];
    }
    if (l || (l = t[++n]), !l || /^params?:$/i.test(l)) throw Error("Missing value for parameter " + a);
    if (Object.hasOwn(e, a)) throw Error("Duplicate parameter: " + a);
    e[a] = l;
  }
  return e;
}
function an(t) {
  const e = t.findIndex((n, s) => /^params?:$/i.test(n) || n.includes("=") || t[s + 1] === "=");
  return e < 0 ? [t, nt()] : [t.slice(0, e), Rn(t.slice(e))];
}
function ln(t, e = {}) {
  if (typeof t != "string") throw TypeError("Netlist must be a string.");
  if (t.length > 2e6) throw Error("Netlist exceeds the limit of 2 MB.");
  const n = yo(t, e);
  t = n.source;
  const s = wo(t), r = [...n.diagnostics, ...s.diagnostics], a = nt(), l = /* @__PURE__ */ new Set(["0"]), i = (b, _, N) => r.push({ severity: b, line: _, message: N }), d = (b, _, N, A = [], k = nt(), M = 0) => {
    const I = { id: b, name: _, parent: N, ports: A, defaults: k, parameters: nt(), definitions: nt(), devices: [], instances: [], directives: [], line: M, statements: [], layoutDescription: s.scopes.get(M) || null };
    return a[b] = I, I;
  }, o = d("root", "Top", null), c = [o], g = [];
  let p = !1, u = !1;
  t.replace(/^\uFEFF/, "").split(/\r?\n/).forEach((b, _) => {
    const N = b.trim();
    !N || N.startsWith("*") || (N.startsWith("+") ? g.length ? g.at(-1).text += " " + N.slice(1).trim() : i("error", _ + 1, "Continuation has no preceding statement.") : g.push({ text: N, line: _ + 1 }));
  });
  for (const { text: b, line: _ } of g)
    try {
      const N = Ct(b);
      if (!N.length) continue;
      const A = Te(N[0]), k = c.at(-1);
      if (u) {
        i("warning", _, "Statement after .end is not rendered: " + b);
        continue;
      }
      if (A === ".control") {
        p = !0, i("warning", _, ".control script retained but not executed or rendered.");
        continue;
      }
      if (A === ".endc") {
        p = !1;
        continue;
      }
      if (p) continue;
      if (A === ".subckt") {
        if (N.length < 2) throw Error(".SUBCKT requires a name.");
        const [M, I] = an(N.slice(2)), S = Te(N[1]);
        if (Object.hasOwn(k.definitions, S)) throw Error("Duplicate subcircuit definition: " + N[1]);
        const x = M.map(Te);
        if (new Set(x).size !== M.length || x.includes("0")) throw Error("Subcircuit formal ports must be unique and cannot be ground 0.");
        if (M.some(($) => /[{}()=]/.test($))) throw Error("Invalid formal port.");
        if (c.length > 64) throw Error("Definition nesting exceeds 64 levels.");
        const V = k.id + "/" + encodeURIComponent(S);
        k.definitions[S] = V, c.push(d(V, N[1], k.id, M, I, _));
        continue;
      }
      if (A === ".ends") {
        if (c.length === 1) throw Error("Unmatched .ENDS.");
        if (N[1] && Te(N[1]) !== Te(k.name)) throw Error(".ENDS name does not match " + k.name);
        c.pop();
        continue;
      }
      if (A === ".end") {
        if (c.length > 1) throw Error(".END inside a subcircuit; expected .ENDS.");
        u = !0;
        continue;
      }
      if (A === ".param") {
        const M = Rn(N.slice(1));
        for (const [I, S] of Object.entries(M)) {
          if (Object.hasOwn(k.parameters, I)) throw Error("Repeated .param assignment requires simulator ordering semantics: " + I);
          k.parameters[I] = S;
        }
      }
      if (A === ".global") {
        if (N.length < 2) throw Error(".GLOBAL requires nodes.");
        for (const M of N.slice(1)) l.add(Te(M));
      }
      if (A.startsWith(".") && k.directives.push({ line: _, text: b }), A.startsWith("x")) {
        const [M, I] = an(N.slice(1));
        if (!M.length) throw Error("X instance requires a subcircuit name.");
        const S = /;§pnba\s+(.+)$/i.exec(b)?.[1].split(")");
        k.instances.push({ name: N[0], nodes: M.slice(0, -1).map(Te), definitionName: M.at(-1), definitionId: null, parameters: I, line: _, raw: b, pinNames: S });
      } else k.statements.push({ line: _, text: b });
    } catch (N) {
      i("error", _, N.message + " Statement: " + b);
    }
  c.length > 1 && i("error", c.at(-1).line, "Unclosed .SUBCKT " + c.at(-1).name), p && i("error", 0, "Unclosed .control block.");
  function m(b, _) {
    for (; b; ) {
      if (Object.hasOwn(b.definitions, Te(_))) return b.definitions[Te(_)];
      b = a[b.parent];
    }
    return null;
  }
  for (const b of Object.values(a)) {
    const _ = [...b.statements[0]?.line === 1 ? [] : [{ line: 0, text: "* Scope" }], ...b.statements], N = bo(_.map((k) => k.text).join(`
`), { models: a[b.parent]?.models });
    b.devices = N.components.map((k) => ({ ...k, line: _[k.line - 1]?.line || b.line })), b.models = N.models, b === o && (o.title = N.title), r.push(...N.diagnostics.filter((k) => !k.message.includes("No supported components to render.") && !k.message.includes("300 components")).map((k) => ({ ...k, line: _[k.line - 1]?.line || b.line })));
    const A = new Set(b.devices.map((k) => Te(k.name)));
    for (const k of b.instances)
      if (A.has(Te(k.name)) && i("error", k.line, "Duplicate instance/device name: " + k.name), A.add(Te(k.name)), k.definitionId = m(b, k.definitionName), !k.definitionId && !/^\{[\s\S]*\}$/.test(k.definitionName)) i("error", k.line, "Undefined subcircuit: " + k.definitionName + " in " + k.name);
      else if (k.definitionId) {
        const M = a[k.definitionId];
        M.ports.length !== k.nodes.length && i("error", k.line, `${k.name}: ${M.name} expects ${M.ports.length} ports; got ${k.nodes.length}.`);
      }
  }
  for (const b of Object.values(a)) delete b.statements;
  const h = /* @__PURE__ */ new Set(), E = /* @__PURE__ */ new Set();
  function f(b, _ = []) {
    if (h.has(b)) {
      i("error", a[b].line, "Circular subcircuit reference: " + [..._, a[b].name].join(" → "));
      return;
    }
    if (!E.has(b)) {
      if (h.add(b), _.length >= 64) {
        i("error", a[b].line, "Subcircuit dependency nesting exceeds 64 levels."), h.delete(b), E.add(b);
        return;
      }
      for (const N of a[b].instances) N.definitionId && f(N.definitionId, [..._, a[b].name]);
      h.delete(b), E.add(b);
    }
  }
  for (const b of Object.keys(a)) f(b);
  !o.devices.length && !o.instances.length && i("error", 0, "No supported components or instances to render.");
  for (const b of r) !b.source && b.line && n.origins[b.line - 1] && (b.source = n.origins[b.line - 1].file, b.line = n.origins[b.line - 1].line);
  return { kind: "HierarchicalCircuit", version: 2, rootId: "root", title: o.title || "", scopes: a, globals: [...l], diagnostics: r, layoutDescription: s.layout };
}
const ye = () => /* @__PURE__ */ Object.create(null), et = (t, e) => [...t, e].map((n) => encodeURIComponent(n)).join("/"), At = (t, e) => et(t.map((n) => n.toLowerCase()), e.toLowerCase());
function vo(t, e = []) {
  const n = ye(), s = (r) => n[r] || (n[r] = { name: r, displayName: r.split("/").map((a) => decodeURIComponent(a)).join("/"), bit: Object.keys(n).length + 2, terminals: [] });
  for (const r of t) for (const [a, l] of Object.entries(r.terminals)) s(l).terminals.push({ component: r.name, pin: a });
  for (const r of e) s(r);
  return n;
}
function Eo(t) {
  if (t.diagnostics.some((e) => e.severity === "error")) {
    const e = Error("Fix the parser errors below before generating.");
    throw e.diagnostics = t.diagnostics, e;
  }
}
const cn = (t) => /^(?:\{[\s\S]*\}|'[\s\S]*')$/.test(t) ? t.slice(1, -1) : t, So = new RegExp("(?<![\\w.$])[a-z_][\\w.$]*", "gi");
function Mt(t, e, n = (r) => r, s = (r) => r) {
  const r = [];
  t = t.replace(/"(?:\\.|[^"\\])*"/g, (l) => (r.push(l), "@@" + (r.length - 1) + "@@")), t = t.replace(/\b(V|I[bcedgsx]?)\s*\(([^()]*)\)/gi, (l, i, d) => {
    const o = d.split(",").map((g) => g.trim());
    if (o.some((g) => !g || /[\s{}+*()]/.test(g))) throw Error("Unsupported dynamic voltage/current reference: " + l);
    const c = i.toUpperCase() + "(" + o.map((g) => i.toLowerCase() === "v" ? n(g) : s(g, i)).join(",") + ")";
    return r.push(c), "@@" + (r.length - 1) + "@@";
  });
  let a = t.length;
  return t = t.replace(So, (l, i, d) => {
    if (d.slice(i + l.length).trimStart().startsWith("(")) return l;
    const o = e(l.toLowerCase());
    if (o === void 0) return l;
    if (a += o.length + 2, a > 1e5) throw Error("Expanded parameter expression exceeds 100000 characters.");
    return "(" + o + ")";
  }), t.replace(/@@(\d+)@@/g, (l, i) => r[Number(i)]);
}
function No(t, e, n, s) {
  const r = { ...e, ...n }, a = ye(), l = /* @__PURE__ */ new Set(), i = ye();
  for (const [o, c] of Object.entries(s)) i[o] = Mt(cn(c), (g) => t[g]);
  function d(o) {
    if (Object.hasOwn(i, o)) return i[o];
    if (Object.hasOwn(a, o)) return a[o];
    if (!Object.hasOwn(r, o)) return t[o];
    if (l.has(o)) {
      if (Object.hasOwn(t, o)) return t[o];
      throw Error("Circular parameter dependency: " + [...l, o].join(" → "));
    }
    return l.add(o), a[o] = Mt(cn(r[o]), d), l.delete(o), a[o];
  }
  for (const o of Object.keys(r)) d(o);
  return Object.assign(ye(), t, a, i);
}
function Wt(t, e, n, s) {
  let r = "";
  for (let d = 0; d < t.length; ) {
    const o = t[d];
    if (o !== "{" && o !== "'") {
      r += o, d++;
      continue;
    }
    const c = d++;
    let g = 1, p = "";
    for (; d < t.length && g; d++) {
      if (o === "'") {
        t[d] === "'" && (g = 0);
        continue;
      }
      if (p) {
        t[d] === p && (p = "");
        continue;
      }
      if (t[d] === '"' || t[d] === "'") {
        p = t[d];
        continue;
      }
      t[d] === "{" && g++, t[d] === "}" && g--;
    }
    if (g) throw Error("Unclosed parameter expression.");
    r += o + Mt(t.slice(c + 1, d - 1), (u) => e[u], n, s) + (o === "{" ? "}" : "'");
  }
  const a = [];
  let l = 0, i = "";
  for (let d = 0; d < r.length; d++) {
    const o = r[d];
    if (i) {
      o === i && r[d - 1] !== "\\" && (i = "");
      continue;
    }
    if (o === '"' || o === "'") {
      i = o;
      continue;
    }
    if ("({".includes(o) && l++, ")}".includes(o) && l--, !l && (d === 0 || /\s/.test(r[d - 1]))) {
      const c = /^([a-z_][\w.$]*)\s*=(?!=)/i.exec(r.slice(d));
      c && (a.push({ start: d, end: d + c[0].length, key: c[1].toLowerCase() }), d += c[0].length - 1);
    }
  }
  if (a.length) {
    let d = r.slice(0, a[0].start);
    a.forEach((o, c) => {
      const g = a[c + 1]?.start ?? r.length, p = r.slice(o.end, g);
      d += r.slice(o.start, o.end) + (p.includes("{") || ["refnode", "intnode"].includes(o.key) ? p : Mt(p, (u) => e[u], n, s));
    }), r = d;
  } else Object.hasOwn(e, t.toLowerCase()) && (r = "{" + e[t.toLowerCase()] + "}");
  return r;
}
class ko {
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
  add(e, n, s) {
    if (typeof arguments[0] != "string")
      for (let r in arguments[0])
        this.add(r, arguments[0][r], arguments[1]);
    else
      (Array.isArray(e) ? e : [e]).forEach(function(r) {
        this[r] = this[r] || [], n && this[r][s ? "unshift" : "push"](n);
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
    this[e] = this[e] || [], this[e].forEach(function(s) {
      s.call(n && n.context ? n.context : n, n);
    });
  }
}
class _o {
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
class j {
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
    return "JavaScript Expression Parser (JSEP) v" + j.version;
  }
  // ==================== CONFIG ================================
  /**
   * @method addUnaryOp
   * @param {string} op_name The name of the unary op to add
   * @returns {Jsep}
   */
  static addUnaryOp(e) {
    return j.max_unop_len = Math.max(e.length, j.max_unop_len), j.unary_ops[e] = 1, j;
  }
  /**
   * @method jsep.addBinaryOp
   * @param {string} op_name The name of the binary op to add
   * @param {number} precedence The precedence of the binary op (can be a float). Higher number = higher precedence
   * @param {boolean} [isRightAssociative=false] whether operator is right-associative
   * @returns {Jsep}
   */
  static addBinaryOp(e, n, s) {
    return j.max_binop_len = Math.max(e.length, j.max_binop_len), j.binary_ops[e] = n, s ? j.right_associative.add(e) : j.right_associative.delete(e), j;
  }
  /**
   * @method addIdentifierChar
   * @param {string} char The additional character to treat as a valid part of an identifier
   * @returns {Jsep}
   */
  static addIdentifierChar(e) {
    return j.additional_identifier_chars.add(e), j;
  }
  /**
   * @method addLiteral
   * @param {string} literal_name The name of the literal to add
   * @param {*} literal_value The value of the literal
   * @returns {Jsep}
   */
  static addLiteral(e, n) {
    return j.literals[e] = n, j;
  }
  /**
   * @method removeUnaryOp
   * @param {string} op_name The name of the unary op to remove
   * @returns {Jsep}
   */
  static removeUnaryOp(e) {
    return delete j.unary_ops[e], e.length === j.max_unop_len && (j.max_unop_len = j.getMaxKeyLen(j.unary_ops)), j;
  }
  /**
   * @method removeAllUnaryOps
   * @returns {Jsep}
   */
  static removeAllUnaryOps() {
    return j.unary_ops = {}, j.max_unop_len = 0, j;
  }
  /**
   * @method removeIdentifierChar
   * @param {string} char The additional character to stop treating as a valid part of an identifier
   * @returns {Jsep}
   */
  static removeIdentifierChar(e) {
    return j.additional_identifier_chars.delete(e), j;
  }
  /**
   * @method removeBinaryOp
   * @param {string} op_name The name of the binary op to remove
   * @returns {Jsep}
   */
  static removeBinaryOp(e) {
    return delete j.binary_ops[e], e.length === j.max_binop_len && (j.max_binop_len = j.getMaxKeyLen(j.binary_ops)), j.right_associative.delete(e), j;
  }
  /**
   * @method removeAllBinaryOps
   * @returns {Jsep}
   */
  static removeAllBinaryOps() {
    return j.binary_ops = {}, j.max_binop_len = 0, j;
  }
  /**
   * @method removeLiteral
   * @param {string} literal_name The name of the literal to remove
   * @returns {Jsep}
   */
  static removeLiteral(e) {
    return delete j.literals[e], j;
  }
  /**
   * @method removeAllLiterals
   * @returns {Jsep}
   */
  static removeAllLiterals() {
    return j.literals = {}, j;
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
    return new j(e).parse();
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
    return j.binary_ops[e] || 0;
  }
  /**
   * Looks for start of identifier
   * @param {number} ch
   * @returns {boolean}
   */
  static isIdentifierStart(e) {
    return e >= 65 && e <= 90 || // A...Z
    e >= 97 && e <= 122 || // a...z
    e >= 128 && !j.binary_ops[String.fromCharCode(e)] || // any non-ASCII that is not an operator
    j.additional_identifier_chars.has(String.fromCharCode(e));
  }
  /**
   * @param {number} ch
   * @returns {boolean}
   */
  static isIdentifierPart(e) {
    return j.isIdentifierStart(e) || j.isDecimalDigit(e);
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
    if (j.hooks[e]) {
      const s = { context: this, node: n };
      return j.hooks.run(e, s), s.node;
    }
    return n;
  }
  /**
   * Runs a given hook until one returns a node
   * @param {string} name
   * @returns {?jsep.Expression}
   */
  searchHook(e) {
    if (j.hooks[e]) {
      const n = { context: this };
      return j.hooks[e].find(function(s) {
        return s.call(n.context, n), n.node;
      }), n.node;
    }
  }
  /**
   * Push `index` up to the next non-space character
   */
  gobbleSpaces() {
    let e = this.code;
    for (; e === j.SPACE_CODE || e === j.TAB_CODE || e === j.LF_CODE || e === j.CR_CODE; )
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
      type: j.COMPOUND,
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
    let n = [], s, r;
    for (; this.index < this.expr.length; )
      if (s = this.code, s === j.SEMCOL_CODE || s === j.COMMA_CODE)
        this.index++;
      else if (r = this.gobbleExpression())
        n.push(r);
      else if (this.index < this.expr.length) {
        if (s === e)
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
    let e = this.expr.substr(this.index, j.max_binop_len), n = e.length;
    for (; n > 0; ) {
      if (j.binary_ops.hasOwnProperty(e) && (!j.isIdentifierStart(this.code) || this.index + e.length < this.expr.length && !j.isIdentifierPart(this.expr.charCodeAt(this.index + e.length))))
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
    let e, n, s, r, a, l, i, d, o;
    if (l = this.gobbleToken(), !l || (n = this.gobbleBinaryOp(), !n))
      return l;
    for (a = { value: n, prec: j.binaryPrecedence(n), right_a: j.right_associative.has(n) }, i = this.gobbleToken(), i || this.throwError("Expected expression after " + n), r = [l, a, i]; n = this.gobbleBinaryOp(); ) {
      if (s = j.binaryPrecedence(n), s === 0) {
        this.index -= n.length;
        break;
      }
      a = { value: n, prec: s, right_a: j.right_associative.has(n) }, o = n;
      const c = (g) => a.right_a && g.right_a ? s > g.prec : s <= g.prec;
      for (; r.length > 2 && c(r[r.length - 2]); )
        i = r.pop(), n = r.pop().value, l = r.pop(), e = {
          type: j.BINARY_EXP,
          operator: n,
          left: l,
          right: i
        }, r.push(e);
      e = this.gobbleToken(), e || this.throwError("Expected expression after " + o), r.push(a, e);
    }
    for (d = r.length - 1, e = r[d]; d > 1; )
      e = {
        type: j.BINARY_EXP,
        operator: r[d - 1].value,
        left: r[d - 2],
        right: e
      }, d -= 2;
    return e;
  }
  /**
   * An individual part of a binary expression:
   * e.g. `foo.bar(baz)`, `1`, `"abc"`, `(a % 2)` (because it's in parenthesis)
   * @returns {boolean|jsep.Expression}
   */
  gobbleToken() {
    let e, n, s, r;
    if (this.gobbleSpaces(), r = this.searchHook("gobble-token"), r)
      return this.runHook("after-token", r);
    if (e = this.code, j.isDecimalDigit(e) || e === j.PERIOD_CODE)
      return this.gobbleNumericLiteral();
    if (e === j.SQUOTE_CODE || e === j.DQUOTE_CODE)
      r = this.gobbleStringLiteral();
    else if (e === j.OBRACK_CODE)
      r = this.gobbleArray();
    else {
      for (n = this.expr.substr(this.index, j.max_unop_len), s = n.length; s > 0; ) {
        if (j.unary_ops.hasOwnProperty(n) && (!j.isIdentifierStart(this.code) || this.index + n.length < this.expr.length && !j.isIdentifierPart(this.expr.charCodeAt(this.index + n.length)))) {
          this.index += s;
          const a = this.gobbleToken();
          return a || this.throwError("missing unaryOp argument"), this.runHook("after-token", {
            type: j.UNARY_EXP,
            operator: n,
            argument: a,
            prefix: !0
          });
        }
        n = n.substr(0, --s);
      }
      j.isIdentifierStart(e) ? (r = this.gobbleIdentifier(), j.literals.hasOwnProperty(r.name) ? r = {
        type: j.LITERAL,
        value: j.literals[r.name],
        raw: r.name
      } : r.name === j.this_str && (r = { type: j.THIS_EXP })) : e === j.OPAREN_CODE && (r = this.gobbleGroup());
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
    for (; n === j.PERIOD_CODE || n === j.OBRACK_CODE || n === j.OPAREN_CODE || n === j.QUMARK_CODE; ) {
      let s;
      if (n === j.QUMARK_CODE) {
        if (this.expr.charCodeAt(this.index + 1) !== j.PERIOD_CODE)
          break;
        s = !0, this.index += 2, this.gobbleSpaces(), n = this.code;
      }
      this.index++, n === j.OBRACK_CODE ? (e = {
        type: j.MEMBER_EXP,
        computed: !0,
        object: e,
        property: this.gobbleExpression()
      }, e.property || this.throwError('Unexpected "' + this.char + '"'), this.gobbleSpaces(), n = this.code, n !== j.CBRACK_CODE && this.throwError("Unclosed ["), this.index++) : n === j.OPAREN_CODE ? e = {
        type: j.CALL_EXP,
        arguments: this.gobbleArguments(j.CPAREN_CODE),
        callee: e
      } : (n === j.PERIOD_CODE || s) && (s && this.index--, this.gobbleSpaces(), e = {
        type: j.MEMBER_EXP,
        computed: !1,
        object: e,
        property: this.gobbleIdentifier()
      }), s && (e.optional = !0), this.gobbleSpaces(), n = this.code;
    }
    return e;
  }
  /**
   * Parse simple numeric literals: `12`, `3.4`, `.5`. Do this by using a string to
   * keep track of everything in the numeric literal and then calling `parseFloat` on that string
   * @returns {jsep.Literal}
   */
  gobbleNumericLiteral() {
    let e = "", n, s;
    for (; j.isDecimalDigit(this.code); )
      e += this.expr.charAt(this.index++);
    if (this.code === j.PERIOD_CODE)
      for (e += this.expr.charAt(this.index++); j.isDecimalDigit(this.code); )
        e += this.expr.charAt(this.index++);
    if (n = this.char, n === "e" || n === "E") {
      for (e += this.expr.charAt(this.index++), n = this.char, (n === "+" || n === "-") && (e += this.expr.charAt(this.index++)); j.isDecimalDigit(this.code); )
        e += this.expr.charAt(this.index++);
      j.isDecimalDigit(this.expr.charCodeAt(this.index - 1)) || this.throwError("Expected exponent (" + e + this.char + ")");
    }
    return s = this.code, j.isIdentifierStart(s) ? this.throwError("Variable names cannot start with a number (" + e + this.char + ")") : (s === j.PERIOD_CODE || e.length === 1 && e.charCodeAt(0) === j.PERIOD_CODE) && this.throwError("Unexpected period"), {
      type: j.LITERAL,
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
    const n = this.index, s = this.expr.charAt(this.index++);
    let r = !1;
    for (; this.index < this.expr.length; ) {
      let a = this.expr.charAt(this.index++);
      if (a === s) {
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
      type: j.LITERAL,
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
    for (j.isIdentifierStart(e) ? this.index++ : this.throwError("Unexpected " + this.char); this.index < this.expr.length && (e = this.code, j.isIdentifierPart(e)); )
      this.index++;
    return {
      type: j.IDENTIFIER,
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
    let s = !1, r = 0;
    for (; this.index < this.expr.length; ) {
      this.gobbleSpaces();
      let a = this.code;
      if (a === e) {
        s = !0, this.index++, e === j.CPAREN_CODE && r && r >= n.length && this.throwError("Unexpected token " + String.fromCharCode(e));
        break;
      } else if (a === j.COMMA_CODE) {
        if (this.index++, r++, r !== n.length) {
          if (e === j.CPAREN_CODE)
            this.throwError("Unexpected token ,");
          else if (e === j.CBRACK_CODE)
            for (let l = n.length; l < r; l++)
              n.push(null);
        }
      } else if (n.length !== r && r !== 0)
        this.throwError("Expected comma");
      else {
        const l = this.gobbleExpression();
        (!l || l.type === j.COMPOUND) && this.throwError("Expected comma"), n.push(l);
      }
    }
    return s || this.throwError("Expected " + String.fromCharCode(e)), n;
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
    let e = this.gobbleExpressions(j.CPAREN_CODE);
    if (this.code === j.CPAREN_CODE)
      return this.index++, e.length === 1 ? e[0] : e.length ? {
        type: j.SEQUENCE_EXP,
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
      type: j.ARRAY_EXP,
      elements: this.gobbleArguments(j.CBRACK_CODE)
    };
  }
}
const Co = new ko();
Object.assign(j, {
  hooks: Co,
  plugins: new _o(j),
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
j.max_unop_len = j.getMaxKeyLen(j.unary_ops);
j.max_binop_len = j.getMaxKeyLen(j.binary_ops);
const it = (t) => new j(t).parse(), Ao = Object.getOwnPropertyNames(class {
});
Object.getOwnPropertyNames(j).filter((t) => !Ao.includes(t) && it[t] === void 0).forEach((t) => {
  it[t] = j[t];
});
it.Jsep = j;
const Mo = "ConditionalExpression";
var Oo = {
  name: "ternary",
  init(t) {
    t.hooks.add("after-expression", function(n) {
      if (n.node && this.code === t.QUMARK_CODE) {
        this.index++;
        const s = n.node, r = this.gobbleExpression();
        if (r || this.throwError("Expected expression"), this.gobbleSpaces(), this.code === t.COLON_CODE) {
          this.index++;
          const a = this.gobbleExpression();
          if (a || this.throwError("Expected expression"), n.node = {
            type: Mo,
            test: s,
            consequent: r,
            alternate: a
          }, s.operator && t.binary_ops[s.operator] <= 0.9) {
            let l = s;
            for (; l.right.operator && t.binary_ops[l.right.operator] <= 0.9; )
              l = l.right;
            n.node.test = l.right, l.right = n.node, n.node = s;
          }
        } else
          this.throwError("Expected :");
      }
    });
  }
};
it.plugins.register(Oo);
const To = "ConditionalExpression";
var Io = {
  name: "ternary",
  init(t) {
    t.hooks.add("after-expression", function(n) {
      if (n.node && this.code === t.QUMARK_CODE) {
        this.index++;
        const s = n.node, r = this.gobbleExpression();
        if (r || this.throwError("Expected expression"), this.gobbleSpaces(), this.code === t.COLON_CODE) {
          this.index++;
          const a = this.gobbleExpression();
          if (a || this.throwError("Expected expression"), n.node = {
            type: To,
            test: s,
            consequent: r,
            alternate: a
          }, s.operator && t.binary_ops[s.operator] <= 0.9) {
            let l = s;
            for (; l.right.operator && t.binary_ops[l.right.operator] <= 0.9; )
              l = l.right;
            n.node.test = l.right, l.right = n.node, n.node = s;
          }
        } else
          this.throwError("Expected :");
      }
    });
  }
};
it.plugins.register(Io);
const Lo = { t: 1e12, g: 1e9, k: 1e3, m: 1e-3, u: 1e-6, µ: 1e-6, μ: 1e-6, n: 1e-9, p: 1e-12, f: 1e-15 }, dn = { abs: Math.abs, sqrt: Math.sqrt, exp: Math.exp, ln: Math.log, log: Math.log, log10: Math.log10, sin: Math.sin, cos: Math.cos, tan: Math.tan, asin: Math.asin, acos: Math.acos, atan: Math.atan, atan2: Math.atan2, sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh, min: Math.min, max: Math.max, ceil: Math.ceil, floor: Math.floor, round: Math.round, int: Math.trunc, sgn: Math.sign, pow: Math.pow, pwr: (t, e) => Math.abs(t) ** e, mod: (t, e) => t % e, limit: (t, e, n) => Math.min(Math.max(t, e), n) }, Oe = (t) => Number(t) > 0.5;
function mt(t, e = {}) {
  const n = /* @__PURE__ */ new Set();
  let s = 0;
  function r(i) {
    return i = String(i).trim(), /^\{[\s\S]*\}$/.test(i) && (i = i.slice(1, -1)), i = i.replace(new RegExp(`"(?:\\\\.|[^"\\\\])*"|'(?:\\\\.|[^'\\\\])*'|(?<![\\w.])(?:\\d+(?:\\.\\d*)?|\\.\\d+)(?:e[+-]?\\d+)?[a-zµμΩ]*\\d*[a-zµμΩ]*(?![\\w.])`, "gi"), (d) => {
      if (d[0] === '"' || d[0] === "'") return d;
      const [, o, c, g] = /^((?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?)([a-zµμΩ]*)(\d*)[a-zµμΩ]*$/i.exec(d), p = c.toLowerCase(), u = p.startsWith("meg") ? 1e6 : p.startsWith("mil") ? 254e-7 : Lo[p[0]] || 1;
      return "(" + (g ? +(o + (o.includes(".") ? "" : ".") + g) : Number(o)) * u + ")";
    }), a(it(i));
  }
  function a(i) {
    if (++s > 1e4) throw Error("Structural expression is too complex.");
    if (i.type === "Literal") return i.value;
    if (i.type === "Identifier") {
      const d = i.name.toLowerCase();
      if (d === "pi") return Math.PI;
      if (d === "e") return Math.E;
      if (!Object.hasOwn(e, d)) throw Error("Undefined structural parameter: " + i.name);
      if (n.has(d)) throw Error("Circular structural parameter: " + d);
      n.add(d);
      const o = r(e[d]);
      return n.delete(d), o;
    }
    if (i.type === "ConditionalExpression") return Oe(a(i.test)) ? a(i.consequent) : a(i.alternate);
    if (i.type === "UnaryExpression") {
      const d = a(i.argument);
      if (i.operator === "-") return -d;
      if (i.operator === "+") return +d;
      if (i.operator === "!" || i.operator === "~") return !Oe(d);
    }
    if (i.type === "BinaryExpression") {
      const d = a(i.left);
      if (i.operator === "&&") return Oe(d) && Oe(a(i.right));
      if (i.operator === "||") return Oe(d) || Oe(a(i.right));
      const o = a(i.right);
      switch (i.operator) {
        case "+":
          return d + o;
        case "-":
          return d - o;
        case "*":
          return d * o;
        case "/":
          return d / o;
        case "**":
          return d ** o;
        case "%":
          return d % o;
        case "^":
          return Oe(d) !== Oe(o);
        case "&":
          return Oe(d) && Oe(o);
        case "|":
          return Oe(d) || Oe(o);
        case ">":
          return d > o;
        case "<":
          return d < o;
        case ">=":
          return d >= o;
        case "<=":
          return d <= o;
        case "==":
        case "===":
          return d === o;
        case "!=":
        case "!==":
          return d !== o;
      }
    }
    if (i.type === "CallExpression" && i.callee.type === "Identifier") {
      const d = i.callee.name.toLowerCase();
      if (d === "if") {
        if (i.arguments.length !== 3) throw Error("if() needs three arguments.");
        return Oe(a(i.arguments[0])) ? a(i.arguments[1]) : a(i.arguments[2]);
      }
      if (Object.hasOwn(dn, d)) return dn[d](...i.arguments.map(a));
    }
    throw Error("Unsupported structural expression. No JavaScript execution is allowed.");
  }
  const l = r(t);
  if (typeof l == "number" && !Number.isFinite(l)) throw Error("Structural expression is not finite.");
  return l;
}
function Ot(t, { isolate: e = "" } = {}) {
  Eo(t);
  const n = ye(), s = /* @__PURE__ */ new Map();
  let r = 0, a = 0;
  function l(i, d, o, c, g, p, u) {
    if (d.length > 64) throw Error("Instance nesting exceeds 64 levels.");
    if (++r > 2e3) throw Error("Elaboration exceeds 2000 instances.");
    const m = t.scopes[i], h = d.length ? et(d.slice(0, -1), d.at(-1)) : "", E = ye();
    if (e && h === e && (o = ye()), u.some((k) => k.scopeId === i)) throw Error("Circular subcircuit reference at " + h);
    const f = No(c, m.defaults, m.parameters, g);
    function b(k) {
      if (/^\{[\s\S]*\}$/.test(k)) {
        const I = mt(k, f);
        k = String(typeof I == "boolean" ? Number(I) : I);
      }
      /^"[\s\S]*"$/.test(k) && (k = k.slice(1, -1));
      const M = k.toLowerCase();
      return Object.hasOwn(o, M) ? o[M] : t.globals.includes(M) ? At([], M) : E[M] || (E[M] = At(d, M));
    }
    const _ = { id: h, path: d, scopeId: i, name: p?.name || "Top", definition: m.name, ports: m.ports.map((k) => ({ name: k, node: b(k) })), params: f, nodes: E, models: ye(), devices: [], children: [], raw: p?.raw || "", line: p?.line || 0 };
    n[h] = _, s.set(h, b);
    const N = [...u, _];
    function A(k) {
      if (!k) return "";
      let M = m;
      for (; M; ) {
        if (M.directives.some((I) => new RegExp("^\\.model\\s+" + k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?:\\.\\d+)?(?:\\s|$)", "i").test(I.text))) {
          const I = [...N].reverse().find((S) => S.scopeId === M.id);
          return et(I?.path || [], k.toLowerCase());
        }
        M = t.scopes[M.parent];
      }
      return k;
    }
    for (const k of m.directives.filter((M) => /^\.model\b/i.test(M.text))) {
      const M = /^\.model\s+(\S+)/i.exec(k.text)?.[1];
      if (!M) continue;
      const I = A(M), S = m.models[M.toLowerCase()], x = Wt(k.text, f, b, (V) => et(d, V));
      _.models[I] = { ...S, name: I, raw: x.replace(/^(\.model\s+)\S+/i, (V, $) => $ + I), instanceId: h, parameters: f };
    }
    for (const k of m.devices) {
      if (++a > 3e3) throw Error("Elaboration exceeds 3000 primitive devices.");
      const M = ye();
      for (const [S, x] of Object.entries(k.terminals)) M[S] = b(x);
      const I = A(k.model);
      _.devices.push({ ...k, name: et(d, k.name), localName: k.name, instanceId: h, terminals: M, model: I, parameters: f });
    }
    for (const k of m.instances) {
      let M = k.definitionId;
      if (!M) {
        const V = String(mt(k.definitionName, f)).toLowerCase();
        let $ = m;
        for (; $ && !M; )
          M = $.definitions[V], $ = t.scopes[$.parent];
        if (!M) throw Error("Undefined selected subcircuit: " + V);
      }
      const I = t.scopes[M], S = ye();
      if (I.ports.length !== k.nodes.length) throw Error(k.name + ": expected " + I.ports.length + " ports; got " + k.nodes.length);
      I.ports.forEach((V, $) => {
        S[V.toLowerCase()] = b(k.nodes[$]);
      });
      const x = l(M, [...d, k.name], S, f, k.parameters, k, N);
      k.pinNames?.length === x.ports.length && x.ports.forEach((V, $) => {
        V.label = k.pinNames[$];
      }), _.children.push(x);
    }
    return _;
  }
  try {
    let g = function(p, u) {
      const m = u.split(":");
      if (m.length === 1) return { owner: p, name: u };
      const h = m.pop();
      for (const E of [[...p.path, ...m], m]) {
        const f = d.get(E.map(encodeURIComponent).join("/").toLowerCase());
        if (f) return { owner: f, name: h };
      }
      throw Error("Unknown hierarchical reference: " + u);
    };
    const i = l(t.rootId, [], ye(), ye(), ye(), null, []), d = new Map(Object.values(n).map((p) => [p.id.toLowerCase(), p])), o = Object.assign(ye(), ...Object.values(n).map((p) => p.models)), c = (p) => o[p] || Object.entries(o).find(([u]) => u.startsWith(p + "."))?.[1];
    for (const p of Object.values(n)) for (const u of p.devices) {
      const m = t.scopes[p.scopeId].devices.find((f) => f.name === u.localName), h = (f) => {
        const b = g(p, f);
        return s.get(b.owner.id)(b.name);
      }, E = (f, b = "", _ = "") => {
        const N = g(p, f), A = N.owner.devices.find((k) => k.localName.toLowerCase() === N.name.toLowerCase());
        if (b.toLowerCase() === "ix") {
          const k = N.owner.ports.find((M, I) => M.name.toLowerCase() === N.name.toLowerCase() || String(I + 1) === N.name);
          if (k) return N.owner.id + ":" + k.name;
        }
        if (!A) {
          if (_) throw Error(u.name + ": referenced " + _ + " device " + f + " was not found.");
          return et(N.owner.path, N.name);
        }
        if (_ && A.kind !== _) throw Error(u.name + ": " + f + " must be a " + _ + " device.");
        return A.name;
      };
      if (u.value = Wt(m.value, p.params, h, E), m.model && (u.value = u.value.replace(m.model, u.model)), u.kind === "M" && Object.keys(u.terminals).length === 3) {
        let f = c(u.model), b = !1;
        const _ = /* @__PURE__ */ new Set();
        for (; f?.type === "VDMOS" && !_.has(f.name); ) {
          _.add(f.name);
          const N = /\bpchan(?:\s*=\s*(\{[^}]*\}|[^\s)]+))?/i.exec(f.raw);
          if (N) {
            b = N[1] === void 0 || Number(mt(N[1], f.parameters)) >= 0.5;
            break;
          }
          const A = f.name.includes("/") ? f.name.slice(0, f.name.lastIndexOf("/") + 1) : "";
          f = c(A + (f.baseModel || "").toLowerCase()) || c((f.baseModel || "").toLowerCase());
        }
        _.size && (u.type = "spice_" + (b ? "pmos3" : "nmos3"));
      }
      u.controlSources = (m.controlSources || []).map((f) => E(f, "", "V")), u.controlSource = u.controlSources[0] || "", u.coupledInductors = (m.coupledInductors || []).map((f) => E(f, "", "L"));
      for (const f of /* @__PURE__ */ new Set([...m.controlSources || [], ...m.coupledInductors || []])) {
        const b = f.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        u.value = u.value.replace(new RegExp("(?<![\\w./%])" + b + "(?![\\w.$])", "g"), () => E(f));
      }
    }
    return { kind: "ElaboratedHierarchy", ir: t, root: i, contexts: n };
  } catch (i) {
    throw i.diagnostics = [...t.diagnostics, { severity: "error", line: 0, message: i.message }], i;
  }
}
function rt(t) {
  return [...t.devices, ...t.children.flatMap(rt)];
}
function ut(t) {
  return JSON.stringify(t.map((e) => [e.name, e.kind, Object.entries(e.terminals).sort(), e.value, e.model, e.controlSource, e.controlSources || [], e.coupledInductors || []]).sort((e, n) => e[0].localeCompare(n[0])));
}
function Jt(t, e = {}) {
  const n = new Map(t.components.map((S) => [S.name, S])), s = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map(), a = [], l = (S, x) => JSON.stringify([S, x].sort()), i = (S) => e[S]?.potential !== null && e[S]?.potential !== void 0;
  for (const S of t.components) {
    for (const [P, F] of Object.entries(S.terminals))
      s.has(F) || s.set(F, []), s.get(F).push({ device: S.name, pin: P });
    if (S.kind === "R") {
      const P = Object.values(S.terminals);
      if (P.length === 2 && P[0] !== P[1]) {
        const F = l(...P);
        r.has(F) || r.set(F, []), r.get(F).push(S);
      }
    }
    const x = S.kind === "Q" ? "bjt" : ["M", "J", "Z"].includes(S.kind) ? "fet" : null, V = x === "bjt" ? /_(npn|pnp)$/.exec(S.type)?.[1] : /_(nmos|pmos|jfet_n|jfet_p|mesfet_n|mesfet_p)$/.exec(S.type)?.[1];
    if (!x || !V) continue;
    const $ = S.terminals, K = $[x === "bjt" ? "B" : "G"], Y = $[x === "bjt" ? "C" : "D"], ee = $[x === "bjt" ? "E" : "S"];
    [K, Y, ee].some((P) => P === void 0) || K === ee || Y === ee || a.push({ id: S.name, family: x, polarity: V, control: K, drain: Y, source: ee, body: S.kind === "M" ? $.B : void 0 });
  }
  const d = [], o = /* @__PURE__ */ new Set(), c = (S, x, V, $, K, Y = "basic", ee = [], P = "high") => {
    const F = [.../* @__PURE__ */ new Set([...x, ...ee])], te = JSON.stringify([S, Y, [...F].sort()]);
    o.has(te) || (o.add(te), d.push({ id: "motif" + d.length, kind: S, variant: Y, transistors: x, members: F, roles: V, nets: $, evidence: K, confidence: P }));
  }, g = (S, x) => S.family === x.family && S.polarity === x.polarity, p = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Map(), m = /* @__PURE__ */ new Map(), h = new Map(a.map((S) => [S.id, S])), E = (S, x, V) => {
    S.has(x) || S.set(x, []), S.get(x).push(V);
  }, f = (S, x) => JSON.stringify([S.family, S.polarity, x]);
  for (const S of a)
    E(p, f(S, S.control), S), E(u, f(S, S.source), S), S.family === "bjt" && (s.get(S.source) || []).some((x) => {
      const V = h.get(x.device);
      return V && V.family === "bjt" && !g(S, V) && V.source === S.source;
    }) && E(m, f(S, S.drain), S);
  const b = (S) => [{ node: S.source, resistor: null }, ...(s.get(S.source) || []).flatMap((x) => {
    const V = n.get(x.device);
    if (V.kind !== "R") return [];
    const $ = Object.values(V.terminals).find((K) => K !== S.source);
    return $ !== void 0 && $ !== S.control && $ !== S.drain ? [{ node: $, resistor: V.name }] : [];
  })];
  for (const S of a) S.control === S.drain && c("diode-connected", [S.id], { reference: S.id }, { control: S.control, return: S.source }, ["control-drain-short", S.family]);
  for (const S of a) {
    const x = p.get(f(S, S.control));
    if (x.filter((P) => P.control === P.drain).length > 1) continue;
    let V = null;
    if (S.control !== S.drain && S.family === "bjt" && (V = (p.get(f(S, S.drain)) || []).find((P) => P.id !== S.id && g(P, S) && P.control === S.drain && P.source === S.control && i(P.drain))), S.control !== S.drain && !V) continue;
    const $ = b(S), K = [];
    let Y = null, ee = [];
    for (const P of x) {
      if (P.id === S.id || P.id === V?.id || P.drain === S.drain || P.drain === P.control) continue;
      const F = $.flatMap((te) => b(P).filter((X) => te.node === X.node).map((X) => ({ node: te.node, rs: [te.resistor, X.resistor].filter(Boolean) }))).find((te) => Y === null || te.node === Y);
      F && (Y = F.node, K.push(P.id), ee.push(...F.rs));
    }
    if (K.length) {
      const P = K.every((F) => h.get(F).body === S.body);
      c("current-mirror", [S.id, ...K, ...V ? [V.id] : []], { reference: S.id, outputs: K, ...V ? { helper: V.id } : {} }, { control: S.control, return: Y }, ["same-polarity", "shared-control", V ? "emitter-follower-reference" : "diode-reference", ee.length ? "resistive-common-return" : "shared-return", P ? "compatible-bodies" : "different-body-connections"], V ? "assisted" : ee.length ? "degenerated" : "basic", [...ee, ...V ? [V.id] : []], P ? "high" : "medium");
    }
  }
  const _ = [], N = /* @__PURE__ */ new Set(), A = (S, x) => {
    const V = JSON.stringify([S.id, x.id].sort());
    N.has(V) || (N.add(V), _.push([S, x]));
  };
  for (const S of u.values()) if (!i(S[0].source)) {
    const x = S.filter((V) => V.control !== V.drain);
    x.length === 2 ? A(...x) : x.length > 2 && new Set(x.map((V) => V.control)).size > 1 && c("differential-pair", x.map((V) => V.id), { inputs: x.map((V) => V.id) }, { tail: x[0].source }, ["shared-tail", "multi-input-tail"], "multi-input", [], "medium");
  }
  for (const S of m.values()) for (let x = 0; x < S.length; x++) for (let V = x + 1; V < S.length; V++) A(S[x], S[V]);
  for (const [S, x] of _) {
    if (S.control === x.control || S.control === S.drain || x.control === x.drain) continue;
    if (S.source === x.source && S.drain !== x.drain && !i(S.source)) {
      const K = (s.get(S.source) || []).some((ee) => ee.device !== S.id && ee.device !== x.id), Y = u.get(f(S, S.source)).length === 2;
      c("differential-pair", [S.id, x.id], { inputs: [S.id, x.id] }, { tail: S.source }, ["same-polarity", "distinct-controls", "shared-tail", K ? "tail-bias-connection" : "unbiased-tail", Y ? "two-input-tail" : "multi-input-tail"], "basic", [], K && Y && S.body === x.body ? "high" : "medium");
    }
    if (S.family !== "bjt" || S.drain !== x.drain || S.source === x.source) continue;
    const V = a.filter((K) => K.family === "bjt" && K.polarity !== S.polarity && K.source === S.source), $ = a.filter((K) => K.family === "bjt" && K.polarity !== S.polarity && K.source === x.source);
    for (const K of V) for (const Y of $) K.id !== Y.id && K.control === Y.control && K.drain !== Y.drain && K.control !== K.drain && Y.control !== Y.drain && c("differential-pair", [S.id, x.id, K.id, Y.id], { inputs: [S.id, x.id], commonBase: [K.id, Y.id] }, { inputCollectors: S.drain, bias: K.control }, ["same-polarity-inputs", "distinct-controls", "complementary-emitter-pairs", "shared-common-base"], "complementary-common-base");
  }
  for (const S of a) if (S.family === "bjt" && S.control !== S.drain) {
    const x = r.get(l(S.drain, S.control)) || [], V = r.get(l(S.control, S.source)) || [];
    x.length === 1 && V.length === 1 && c("vbe-multiplier", [S.id], { transistor: S.id, collectorResistor: x[0].name, emitterResistor: V[0].name }, { control: S.control, collector: S.drain, emitter: S.source }, ["collector-base-resistor", "base-emitter-resistor"], "basic", [x[0].name, V[0].name]);
  }
  const k = a.filter((S) => S.family === "bjt"), M = /* @__PURE__ */ new Map();
  for (const S of k) E(M, S.control, S);
  const I = (S) => (s.get(S) || []).filter((x) => h.has(x.device));
  for (const S of k) if (S.control !== S.drain) {
    for (const x of M.get(S.source) || []) if (x.id !== S.id && g(S, x) && x.drain === S.control && x.source !== S.drain) {
      const V = r.get(l(S.source, x.source)) || [];
      V.length === 1 && c("current-limit-pair", [S.id, x.id], { driver: S.id, output: x.id, senseResistor: V[0].name }, { sense: S.source, drive: S.control, output: x.source }, ["same-polarity", "emitter-to-base", "base-to-collector", "emitter-sense-resistor"], "emitter-sense", [V[0].name]);
    }
    for (const x of M.get(S.source) || []) x.id !== S.id && g(S, x) && x.control !== x.drain && S.drain === x.drain && x.source !== S.control && c("darlington-pair", [S.id, x.id], { driver: S.id, output: x.id }, { link: S.source, collector: S.drain }, ["same-polarity", "shared-collector", "emitter-to-base"], "basic", [], (M.get(S.source) || []).length === 1 ? "high" : "medium");
    for (const x of M.get(S.drain) || []) x.id !== S.id && !g(S, x) && x.control !== x.drain && S.source === x.drain && x.source !== S.control && I(S.drain).length === 2 && c("sziklai-pair", [S.id, x.id], { driver: S.id, output: x.id }, { link: S.drain, feedback: S.source }, ["opposite-polarity", "collector-to-base", "emitter-to-collector", "unambiguous-drive-node"]);
    for (const x of s.get(S.drain) || []) {
      const V = h.get(x.device);
      !V || V.family !== "bjt" || V.id === S.id || !g(S, V) || V.source !== S.drain || i(S.drain) || V.control === S.control || V.control === V.drain || V.drain === S.source || I(S.drain).length !== 2 || c("cascode-pair", [S.id, V.id], { driver: S.id, output: V.id }, { link: S.drain }, ["same-polarity", "collector-to-emitter", "distinct-controls", "unambiguous-internal-node"]);
    }
  }
  for (const S of k.filter((x) => x.polarity === "npn" && i(x.drain))) for (const x of k.filter((V) => V.polarity === "pnp" && i(V.drain))) {
    if (e[S.drain].potential <= e[x.drain].potential) continue;
    const V = b(S).flatMap(($) => b(x).filter((K) => $.node === K.node && !i($.node)).map((K) => ({ node: $.node, rs: [$.resistor, K.resistor].filter(Boolean) })))[0];
    V && c("push-pull-pair", [S.id, x.id], { upper: S.id, lower: x.id }, { output: V.node }, ["complementary-polarity", "ordered-collector-supplies", V.rs.length ? "resistive-common-output" : "shared-emitter-output"], "emitter-follower", V.rs);
  }
  return d;
}
function en(t, e, n = (s) => s) {
  const s = (r) => Array.isArray(r) ? r.map(e) : e(r);
  return t.map((r) => ({ ...r, members: r.members.map(e), transistors: r.transistors.map(e), roles: Object.fromEntries(Object.entries(r.roles).map(([a, l]) => [a, s(l)])), nets: Object.fromEntries(Object.entries(r.nets).map(([a, l]) => [a, n(l)])) }));
}
function Ro(t, e, n) {
  const s = [], r = /* @__PURE__ */ new Set(), a = new Map(t.components.map((l) => [l.name, l]));
  for (const l of n) {
    if (new Set(l.members).size !== l.members.length) throw Error("Duplicate @layout pair member.");
    const i = l.members.map((p) => a.get(p));
    if (i.some((p) => !p)) throw Error("Unknown @layout pair device.");
    const d = { mirror: "current-mirror", differential: "differential-pair", vbe: "vbe-multiplier", darlington: "darlington-pair", sziklai: "sziklai-pair", cascode: "cascode-pair", "current-limit": "current-limit-pair", "push-pull": "push-pull-pair" }[l.kind], o = l.kind === "differential" && i.length === 2 ? t.components.filter((p) => !l.members.includes(p.name) && Object.values(p.terminals).includes(i[0].terminals.E ?? i[0].terminals.S)) : [], c = Jt({ ...t, components: [...i, ...o] }, e), g = c.find((p) => p.kind === d && p.confidence === "high" && l.members.every((u) => p.members.includes(u)));
    if (!g) throw Error("Invalid @layout pair " + l.kind + " { " + l.members.join(" ") + " }: electrical structure does not match.");
    for (const p of c.filter((u) => u === g || u.kind === "diode-connected" && u.members.every((m) => g.members.includes(m)))) {
      const u = JSON.stringify([p.kind, [...p.members].sort()]);
      r.has(u) || (r.add(u), s.push({ ...p, id: "motif" + s.length, origin: "annotation" }));
    }
  }
  return s;
}
function Po(t, e, n = Jt(t, e)) {
  const s = /* @__PURE__ */ new Map(), r = t.components.filter((p) => p.kind === "R"), a = t.components.filter((p) => p.kind === "Q"), l = new Map(t.components.map((p) => [p.name, p])), i = /* @__PURE__ */ new Map(), d = /* @__PURE__ */ new Map(), o = (p) => Object.values(p.terminals), c = (p, u, m) => {
    p && s.set(p.name, { reverse: o(p)[0] !== u, reason: m });
  };
  for (const p of a) {
    const { C: u, B: m, E: h } = p.terminals, E = p.type.endsWith("pnp"), f = p.type.endsWith("npn");
    !E && !f || (i.has(h) || i.set(h, []), i.get(h).push(p), u === m && e[h]?.potential !== null && e[h]?.potential !== void 0 && d.set(u, { potential: e[h].potential }));
  }
  for (const p of n) if (p.kind === "vbe-multiplier" && p.confidence === "high") {
    const u = l.get(p.roles.transistor), m = u.type.endsWith("pnp"), h = l.get(m ? p.roles.emitterResistor : p.roles.collectorResistor), E = l.get(m ? p.roles.collectorResistor : p.roles.emitterResistor);
    c(h, u.terminals[m ? "E" : "C"], "recognized VBE multiplier"), c(E, u.terminals.B, "recognized VBE multiplier");
  }
  for (const p of r) {
    const [u, m] = o(p), h = d.get(u), E = d.get(m);
    h && E && h.potential !== E.potential && c(p, h.potential > E.potential ? u : m, "diode-connected bias reference");
  }
  const g = /* @__PURE__ */ new Map();
  for (const p of r) {
    const u = o(p);
    if (!u.some((m) => e[m]?.potential !== null && e[m]?.potential !== void 0))
      for (const m of u)
        g.has(m) || g.set(m, []), g.get(m).push(p);
  }
  for (const [p, u] of g)
    if (!(u.length > 12))
      for (const m of u) for (const h of u) {
        if (m === h) continue;
        const E = o(m).find((N) => N !== p), f = o(h).find((N) => N !== p), b = i.get(E)?.find((N) => N.type.endsWith("npn")), _ = i.get(f)?.find((N) => N.type.endsWith("pnp"));
        b && _ && (c(m, E, "complementary emitter output"), c(h, p, "complementary emitter output"));
      }
  return s;
}
function Do(t) {
  const e = t.components.filter((a) => a.kind === "Q"), n = /* @__PURE__ */ new Map(), s = new Set(t.components.filter((a) => a.kind === "R").map((a) => Object.values(a.terminals).sort().join("|"))), r = /* @__PURE__ */ new Set();
  for (const a of e) {
    const l = a.terminals.E;
    n.has(l) || n.set(l, []), n.get(l).push(a);
  }
  for (const a of e) {
    const { B: l, C: i, E: d } = a.terminals;
    if (l === d || !s.has([l, d].sort().join("|"))) continue;
    const o = n.get(l) || [];
    if (!(o.length > 16))
      for (const c of o) {
        if (c === a) continue;
        if (c.terminals.B === i) {
          r.add(a.name);
          break;
        }
        const g = n.get(c.terminals.B) || [];
        if (g.length <= 16 && g.some((p) => p !== a && p !== c && p.terminals.B === i)) {
          r.add(a.name);
          break;
        }
      }
  }
  return r;
}
const gt = 22;
function Xt(t) {
  const e = String(t).split("/").at(-1);
  let n;
  try {
    n = decodeURIComponent(e);
  } catch {
    n = e;
  }
  return n === "0" ? "ret" : /^(IN|OUT|IO|PWR|RET|BIAS|FB|N)_/i.exec(n)?.[1].toLowerCase() || "unknown";
}
const vt = (t) => ["pwr", "ret", "bias"].includes(t), Bo = (t) => String(t).split("/").at(-1).toLowerCase(), Pn = (t) => ({ vdd: "pwr", vcc: "pwr", vee: "ret", vss: "ret" })[Bo(t)] || "unknown", un = (t) => {
  const e = Xt(t);
  return e !== "unknown" ? e : { in: "in", input: "in", out: "out", output: "out" }[String(t).toLowerCase()] || Pn(t);
};
function Uo(t) {
  const e = /* @__PURE__ */ new Map(), n = [], s = (l, i, d) => {
    e.has(l) || e.set(l, []), e.get(l).push({ node: i, delta: d });
  };
  for (const l of t)
    if (l.kind === "V")
      try {
        let i = l.value.trim();
        const d = /\bRser\s*=\s*(\{[^}]*\}|\([^)]*\)|[^\s]+)/i.exec(i);
        if (d && Number(mt(d[1], l.parameters)) !== 0 || (i = i.replace(/\bRser\s*=\s*(\{[^}]*\}|\([^)]*\)|[^\s]+)/i, "").trim(), /\b(?:PULSE|PWL|SINE|SIN|EXP|SFFM|AM|TRNOISE|Rpar|Cpar)\b/i.test(i))) continue;
        const o = /^(?:DC\s+)?(\{[^}]*\}|\S+)(?:\s+AC\s+[^\s]+(?:\s+[^\s]+)?)?$/i.exec(i);
        if (!o) continue;
        const c = mt(o[1], l.parameters);
        if (typeof c != "number" || !Number.isFinite(c)) continue;
        s(l.terminals["-"], l.terminals["+"], c), s(l.terminals["+"], l.terminals["-"], -c);
      } catch {
      }
  const r = /* @__PURE__ */ Object.create(null), a = /* @__PURE__ */ new Set();
  for (const l of ["0", ...e.keys()]) {
    if (a.has(l)) continue;
    const i = /* @__PURE__ */ new Map([[l, 0]]), d = [l];
    a.add(l);
    let o = !1;
    for (let c = 0; c < d.length; c++) for (const g of e.get(d[c]) || []) {
      const p = i.get(d[c]) + g.delta;
      i.has(g.node) ? Math.abs(i.get(g.node) - p) > 1e-8 * Math.max(1, Math.abs(p)) && (o = !0) : (i.set(g.node, p), a.add(g.node), d.push(g.node));
    }
    o && n.push({ severity: "warning", message: "Layout: inconsistent ideal DC voltage constraints; conflicting potentials are not used." });
    for (const [c, g] of i) r[c] = { value: g, reference: l, known: l === "0" && !o, consistent: !o };
  }
  return { nodes: r, diagnostics: n };
}
function jo(t, e, n = null) {
  const s = Uo(rt(e.localScope ? t.contexts[e.focus] : t.root)), r = /* @__PURE__ */ Object.create(null), a = /* @__PURE__ */ Object.create(null);
  for (const c of Object.values(e.nodes)) {
    const g = Xt(c.name), p = Pn(c.name);
    r[c.name] = { role: g !== "unknown" ? g : p, roleSource: g !== "unknown" ? "node-name" : p !== "unknown" ? "legacy-rail-name" : "unknown", potential: s.nodes[c.name]?.known ? s.nodes[c.name].value : null };
  }
  if (e.localScope) for (const c of e.interfaceBindings) {
    const g = r[c.local], p = un(c.port);
    g && g.potential === null && ["pwr", "ret"].includes(p) && (g.potential = p === "pwr" ? 1 : /^(?:ret_)?(?:gnd|ground|0)$/i.test(c.port) ? 0 : -1, g.potentialSource = "symbolic-port-order");
  }
  const l = n?.pairs?.length ? Ro(e, r, n.pairs) : Jt(e, r), i = Po(e, r, l), d = Do(e), o = (c, g, p) => {
    const u = { role: r[p].role, roleSource: r[p].roleSource }, m = c.block?.ports.find((f) => f.pin === g);
    if (m?.implicit || !c.block && !c.synthetic) return u;
    const h = c.synthetic ? c.value : m?.name || m?.label, E = un(h);
    return E !== "unknown" ? { role: E, roleSource: Xt(h) !== "unknown" ? "formal-prefix" : "legacy-interface-name" } : vt(u.role) ? { ...u, roleSource: "bound-rail" } : { role: "unknown", roleSource: "unknown" };
  };
  for (const c of e.components) {
    const g = Object.fromEntries(Object.entries(c.terminals).map(([I, S]) => [I, { ...r[S], ...o(c, I, S) }])), p = Object.values(g), u = ["r_v", "spice_br", "l_v", "c_v", "d_v"].includes(c.type), m = u && !i.has(c.name) && p.length === 2 && p.every((I) => !vt(I.role) && (I.potential === null || I.role !== "unknown")), h = c.terminals["+"], E = c.terminals["-"], f = [h, E].filter((I) => I && I !== "0"), b = c.kind === "V" && f.some((I) => vt(r[I]?.role)) && !f.some((I) => ["in", "out", "io", "fb"].includes(r[I]?.role)) && [h, E].every((I) => s.nodes[I]?.known), _ = h === "0" ? E : h, N = Object.keys(c.terminals), A = (I) => vt(I.role) ? I.potential !== null ? I.potential > 0 ? "high" : "low" : I.role === "ret" ? "low" : "high" : "signal";
    let k = !1;
    N.length === 2 && (c.kind === "V" && p.every((I) => I.potential !== null) ? k = p[0].potential < p[1].potential : c.terminals[N[0]] === "0" ? k = !0 : c.terminals[N[1]] === "0" ? k = !1 : p.every((I) => I.potential !== null) ? k = p[0].potential < p[1].potential : k = A(p[0]) === "low" || A(p[1]) === "high" && A(p[0]) === "signal"), i.has(c.name) && (k = i.get(c.name).reverse);
    const M = c.synthetic ? "" : c.name.startsWith(e.focus + "/") ? c.name.slice(e.focus.length + 1) : c.name;
    a[c.name] = { version: gt, kind: c.kind, polarity: c.type.endsWith("pnp") ? "p" : c.type.endsWith("npn") ? "n" : null, currentLimiter: d.has(c.name), orientationReason: i.get(c.name)?.reason || null, owner: M.includes("/") ? M.slice(0, M.lastIndexOf("/")) : "", passive: u, source: ["V", "I", "E", "F", "G", "H"].includes(c.kind) || c.kind === "B" && !u, ports: g, horizontal: m, orientation: m ? "horizontal" : k ? "vertical-reversed" : "vertical", flexible: N.length === 2 && (u || ["V", "I", "B", "F", "H"].includes(c.kind)), supply: !!b, voltage: b ? s.nodes[_].value : null };
  }
  return { version: gt, nodes: r, cells: a, motifs: l, diagnostics: s.diagnostics };
}
function Dn(t, e) {
  const n = e.ports.map((r, a) => ({ pin: "P" + a, name: r.name, label: r.label || r.name, node: r.node, implicit: !1 })), s = new Set(rt(e).flatMap((r) => Object.values(r.terminals)));
  for (const r of n) s.has(r.node) || (r.unused = !0);
  for (const r of t.ir.globals) {
    const a = At([], r);
    s.has(a) && !n.some((l) => l.node === a) && n.push({ pin: "G" + n.length, label: r === "0" ? "⏚ 0" : "global: " + r, node: a, implicit: !0 });
  }
  return n;
}
function Xe(t, { mode: e = "hierarchical", expanded: n = /* @__PURE__ */ new Set(), focus: s = "" } = {}) {
  const r = t, a = t.contexts[s];
  if (!a) throw Error("Unknown instance: " + s);
  s && (t = Ot(t.ir, { isolate: s }));
  const l = t.contexts[s];
  if (!l) throw Error("Unknown instance: " + s);
  const i = [], d = [];
  function o(m) {
    d.push(...Object.values(m.nodes), ...m.ports.map((E) => E.node));
    const h = [...m.devices.map((E) => ({ line: E.line, device: E })), ...m.children.map((E) => ({ line: E.line, child: E }))].sort((E, f) => E.line - f.line);
    for (const E of h) {
      if (E.device) {
        const N = E.device;
        i.push({ ...N, layoutLabel: [...m.path.slice(l.path.length), N.localName].join("/") });
        continue;
      }
      const f = E.child;
      if (e === "flat" || n.has(f.id)) {
        o(f);
        continue;
      }
      const b = Dn(t, f), _ = ye();
      b.forEach((N) => {
        _[N.pin] = N.node;
      }), i.push({ name: f.id, kind: "X", type: "spice_subckt", terminals: _, value: f.definition, raw: f.raw, line: f.line, instanceId: f.id, layoutLabel: f.path.slice(l.path.length).join("/"), block: { definitionId: f.scopeId, ports: b, parameters: f.params } });
    }
  }
  o(l);
  for (const [m, h] of l.ports.entries()) i.push({ name: "@port/" + s + "/" + m, kind: "PORT", type: "spice_port", terminals: { A: h.node }, layoutLabel: h.name, value: h.name, raw: "Interface port " + h.name, synthetic: !0 });
  if (i.length > 1500) throw Error("This sheet exceeds 1500 symbols. Collapse instances or open a subcircuit.");
  const c = Object.assign(ye(), ...Object.values(t.contexts).map((m) => m.models)), g = { title: s || t.ir.title, components: i, nodes: vo(i, d), models: c, diagnostics: t.ir.diagnostics, mode: e, focus: s, localScope: !!s };
  g.interfaceBindings = l.ports.map((m, h) => ({ port: m.name, local: m.node, parent: a.ports[h].node }));
  const p = /* @__PURE__ */ new Map();
  for (const m of a.ports)
    p.has(m.node) || p.set(m.node, []), p.get(m.node).push(m.name);
  g.interfaceAliases = [...p].filter(([, m]) => m.length > 1).map(([m, h]) => ({ node: m, ports: h })), g.topology = Vo(r, g);
  const u = xo(t, g);
  return g.layout = jo(t, g, u), g.layout.description = u, g;
}
function Vo(t, e) {
  const n = rt(t.contexts[e.focus]);
  e.localScope && (t = Ot(t.ir, { isolate: e.focus }));
  const s = [], r = /* @__PURE__ */ new Set();
  for (const i of e.components)
    if (!i.synthetic)
      if (i.kind === "X") {
        const d = t.contexts[i.instanceId];
        if (!d) throw Error("Projection contains an unknown block.");
        const o = Dn(t, d);
        if (JSON.stringify(Object.entries(i.terminals)) !== JSON.stringify(o.map((c) => [c.pin, c.node]))) throw Error("Block interface topology mismatch: " + i.name);
        s.push(...rt(d));
      } else s.push(i);
  for (const i of s) {
    if (r.has(i.name)) throw Error("Projection duplicates " + i.name);
    r.add(i.name);
  }
  const a = ut(s), l = rt(t.contexts[e.focus]);
  if (a !== ut(l)) throw Error("Projection lost or changed electrical devices/connections.");
  if (e.localScope) {
    const i = new Map(e.interfaceBindings.map((c) => [c.local, c.parent])), d = (c) => i.get(c) ?? c, o = s.map((c) => ({ ...c, terminals: Object.fromEntries(Object.entries(c.terminals).map(([g, p]) => [g, d(p)])), value: Wt(c.value, {}, d, (g) => g) }));
    if (ut(o) !== ut(n)) throw Error("Local sheet does not reproduce instance topology when its boundary is bound.");
  }
  return { verified: !0, leafCount: s.length, signature: a, boundSignature: ut(n), boundaryVerified: !0 };
}
function He(t) {
  const e = ye(), n = ye();
  for (const s of t.components) {
    const r = ye(), a = ye();
    for (const [l, i] of Object.entries(s.terminals))
      r[l] = [t.nodes[i].bit], a[l] = "input";
    e[s.name] = { type: s.type, port_directions: a, connections: r, parameters: {}, attributes: { ref: s.name, displayRef: s.layoutLabel || s.name, value: s.value, spice: s.raw } }, e[s.name].spiceLayout = t.layout?.cells[s.name], s.block && (e[s.name].spiceBlock = { ports: s.block.ports.map((l) => ({ pin: l.pin, label: l.label })), definitionId: s.block.definitionId }), (s.type === "spice_device" || s.type === "spice_coupling") && (e[s.name].spiceSymbol = { label: s.symbol || s.kind, ports: Object.keys(s.terminals).map((l, i) => ({ pin: l, label: s.pinLabels?.[i] || l })), references: s.coupledInductors?.length ? s.coupledInductors : s.controlSources || [] });
  }
  for (const s of Object.values(t.nodes)) n[s.name] = { hide_name: 0, bits: [s.bit], attributes: {} };
  if (t.nodes[0]) {
    let s = "__ground";
    for (; Object.hasOwn(e, s); ) s += "_";
    e[s] = { type: "gnd", connections: { A: [t.nodes[0].bit] }, port_directions: { A: "input" }, attributes: { name: "0" }, parameters: {} };
  }
  return { modules: { circuit: { attributes: { top: 1 }, ports: {}, cells: e, netnames: n, spiceMotifs: en(t.layout?.motifs || [], (s) => s, (s) => t.nodes[s].bit), spiceLayoutDescription: t.layout?.description || null } } };
}
function Go(t) {
  const e = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map(), s = {}, r = (o) => (n.has(o) || n.set(o, n.size + 2), n.get(o));
  Object.entries(t.modules.circuit.cells).forEach(([o, c], g) => {
    const p = "c" + g;
    e.set(p, o);
    const u = Object.fromEntries(Object.entries(c.connections).map(([m, h]) => [m, h.map(r)]));
    s[p] = { type: c.type, connections: u, port_directions: c.port_directions, attributes: { displayRef: c.attributes.displayRef || c.attributes.ref || "", value: c.attributes.value || "", name: c.attributes.name || "" } }, c.spiceBlock && (s[p].spiceBlock = c.spiceBlock), c.spiceSymbol && (s[p].spiceSymbol = c.spiceSymbol), c.spiceLayout && (s[p].spiceLayout = c.spiceLayout);
  });
  const a = new Map([...e].map(([o, c]) => [c, o])), l = t.modules.circuit.spiceLayoutDescription, i = l ? { ...l, faces: (l.faces || []).map((o) => ({ ...o, device: a.get(o.device) })), pairs: (l.pairs || []).map((o) => ({ ...o, members: o.members.map((c) => a.get(c)) })), groups: l.groups.map((o) => ({ ...o, members: o.members.map((c) => c.cell ? { ...c, cell: a.get(c.cell) } : c) })), relations: l.relations.map((o) => ({ ...o, a: a.get(o.a) || o.a, b: a.get(o.b) || o.b })) } : null, d = en(t.modules.circuit.spiceMotifs || [], (o) => a.get(o), r);
  return { netlist: { modules: { circuit: { attributes: { top: 1 }, ports: {}, cells: s, spiceMotifs: d, spiceLayoutDescription: i } } }, ids: e, bits: new Map([...n].map(([o, c]) => [c, o])) };
}
const qe = /* @__PURE__ */ new Map();
async function ft(t, e) {
  const n = Go(t), s = /* @__PURE__ */ new Map();
  for (const [o, c] of Object.entries(n.netlist.modules.circuit.cells)) {
    if (!["r_v", "l_v", "c_v", "d_v", "q_npn", "q_pnp", "spice_nmos", "spice_pmos", "spice_m", "i", "v"].includes(c.type)) continue;
    const g = c.attributes.value.trim();
    !g || g.length > (e.detailed ? 32 : 24) || /[\r\n]/.test(g) || (s.set(o, g), c.attributes.value = "VALUE");
  }
  const r = JSON.stringify([n.netlist, e]);
  let a = qe.get(r);
  a ? (qe.delete(r), qe.set(r, a)) : (a = await Fo(n.netlist, e), a.svg.length < 1e6 && (qe.set(r, a), qe.size > 20 && qe.delete(qe.keys().next().value)));
  const l = new DOMParser().parseFromString(a.svg, "image/svg+xml");
  if (l.querySelector("parsererror")) throw Error("Renderer produced invalid SVG.");
  for (const [o, c] of s) {
    const p = l.getElementById("cell_" + o)?.querySelector("text[data-layout-label]:not(.ref)");
    if (!p) throw Error("Missing value label for " + n.ids.get(o));
    p.textContent = c;
  }
  for (const o of l.querySelectorAll("[id],[class]")) {
    const c = o.getAttribute("id");
    c?.startsWith("cell_") && n.ids.has(c.slice(5)) && o.setAttribute("id", "cell_" + n.ids.get(c.slice(5)));
    const g = o.getAttribute("class");
    g && o.setAttribute("class", g.split(/\s+/).map((p) => p.startsWith("cell_") && n.ids.has(p.slice(5)) ? "cell_" + n.ids.get(p.slice(5)) : /^net_\d+$/.test(p) && n.bits.has(Number(p.slice(4))) ? "net_" + n.bits.get(Number(p.slice(4))) : p).join(" "));
  }
  const i = a.drawing ? structuredClone(a.drawing) : null, d = l.querySelector("#spice-layout-report");
  if (d) {
    const o = JSON.parse(d.textContent), c = (g) => n.ids.get(g) || g;
    o.mirroredTransistors = (o.mirroredTransistors || []).map(c), o.orientationDevicesTested = (o.orientationDevicesTested || []).map(c), o.recognizedMotifs = en(o.recognizedMotifs || [], c, (g) => n.bits.get(g) ?? g), o.inputAttachments = (o.inputAttachments || []).map(c), o.mirroredInputPorts = (o.mirroredInputPorts || []).map(c);
    for (const g of [...o.flippedPairs || [], ...o.pairOrientationTrials || []]) g.members = g.members.map(c);
    for (const g of o.pairCompactions || [])
      g.members = g.members.map(c), g.moved = c(g.moved);
    for (const g of o.pairConstraints || []) g.members = g.members.map(c);
    for (const g of o.pairProximity || []) g.members = g.members.map(c);
    for (const g of o.motifMeasurements || [])
      g.members = g.members.map(c), g.interlopers && (g.interlopers = g.interlopers.map(c));
    for (const g of o.voltageRails || []) g.bit !== void 0 && (g.bit = n.bits.get(g.bit) ?? g.bit);
    d.textContent = JSON.stringify(o);
  }
  if (i) {
    for (const o of i.components) {
      o.id = n.ids.get(o.id) || o.id;
      for (const c of o.ports) c.bit = n.bits.get(c.bit) ?? c.bit;
    }
    for (const o of i.segments) o.bit = n.bits.get(o.bit) ?? o.bit;
  }
  return { svg: new XMLSerializer().serializeToString(l.documentElement), drawing: i };
}
function Fo(t, e) {
  const n = new Worker(new URL(
    /* @vite-ignore */
    "" + new URL("render-worker-Cy-H9rgF.js", import.meta.url).href,
    import.meta.url
  ), { type: "module" });
  return new Promise((s, r) => {
    const a = (d, o) => {
      clearTimeout(i), n.terminate(), d ? r(Error(d)) : s(o);
    }, l = Object.keys(t.modules.circuit.cells).length > 300 ? 6e4 : 3e4, i = setTimeout(() => a("Layout timed out. Open a subcircuit sheet or collapse instances."), l);
    n.onmessage = ({ data: d }) => a(d.error, { svg: d.svg, drawing: d.drawing }), n.onerror = (d) => a(d.message || "Layout worker failed."), n.postMessage({ netlist: t, settings: e });
  });
}
const Qo = `* RLC low-pass filter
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
`, zo = `* Voltage-divider biased common-emitter amplifier.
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
`, Ho = `* Common-collector voltage follower; independently chosen example values.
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
`, qo = `* Unity-gain Sallen-Key second-order low-pass filter.\r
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
`, Wo = `* Classic three-op-amp instrumentation amplifier, arranged in nested stages.\r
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
`, tt = {
  filter: { source: Qo, description: "Series R–L / shunt C low-pass with a resistive load; illustrative component values.", url: "https://circuits.mit.edu/S26/psets/12/series_filters", reference: "MIT 6.200, Series RLC: Filters" },
  amplifier: { source: zo, description: "Voltage-divider biased common-emitter amplifier.", url: "https://wiki.analog.com/university/courses/electronics/text/chapter-9", reference: "Analog Devices, chapter 9.2" },
  follower: { source: Ho, description: "Common-collector emitter follower.", url: "https://wiki.analog.com/university/courses/electronics/text/chapter-9", reference: "Analog Devices, chapter 9.4" },
  sallen: { source: qo, description: "Unity-gain Sallen–Key low-pass. Expand XU1 to inspect the 20-transistor 741-style teaching circuit.", url: "https://www.ti.com/lit/an/sloa024b/sloa024b.pdf", reference: "TI SLOA024B" },
  instrumentation: { source: Wo, description: "Three-op-amp instrumentation amplifier. Open XINA → XINPUT / XDIFF → XU1 / XU2 / XU3 to inspect each transistor-level 741 circuit.", url: "https://www.ti.com/lit/an/sboa282a/sboa282a.pdf", reference: "TI SBOA282A topology, adapted with LM741" }
}, st = (t) => t.replace(/\\/g, "/").replace(/^\.\//, "").toLowerCase(), fn = (t) => st(t).split("/").at(-1);
function pn(t) {
  const e = [];
  for (const n of t.split(/\r?\n/)) {
    const s = /^\s*\.(include|inc|lib)\s+(?:"([^"]+)"|'([^']+)'|([^\s;$]+))/i.exec(n);
    if (s) {
      const r = s[2] || s[3] || s[4];
      (s[1].toLowerCase() !== "lib" || /[.\\/]/.test(r) || /^\s*\.lib\s+(?:"[^"]+"|'[^']+'|\S+)\s+[^;$\s]/i.test(n)) && e.push(st(r));
    }
  }
  return e;
}
function Xo(t, e, n = []) {
  if (/\.(spiceproj|json)$/i.test(t) || /^\s*\{/.test(e) && /"format"\s*:\s*"spice-viewer-project"/.test(e)) return "project";
  if (n.some((i) => i === st(t) || fn(i) === fn(t)) || /\.(lib|sub|mod|inc)$/i.test(t)) return "library";
  let s = 0, r = !1, a = !1, l = !1;
  for (const [i, d] of e.split(/\r?\n/).entries()) {
    const o = d.trim();
    if (!(!o || o.startsWith("*") || o.startsWith("+")) && !(i === 0 && !o.startsWith(".") && !/^\S*[\d_]\S*\s/.test(o))) {
      if (/^\.subckt\b/i.test(o)) {
        r = !0, s++;
        continue;
      }
      if (/^\.ends\b/i.test(o)) {
        s = Math.max(0, s - 1);
        continue;
      }
      s || (/^\.(model|param|func)\b/i.test(o) && (r = !0), /^\.(tran|ac|dc|op|tf|noise|pz|sens|four|meas)\b/i.test(o) && (l = !0), /^[RLCVIQMDJZEFGHBXSWTKOUAPY]\S*\s+\S+\s+\S+(?:\s+\S+)?/i.test(o) && !o.startsWith(".") && (a = !0));
    }
  }
  return r && !a && !l ? "library" : a || l || /\.(cir|sp|spice|net)$/i.test(t) ? "netlist" : "unknown";
}
function Ko(t, e = "") {
  if (!t.length) return { files: [], needsChoice: !1 };
  const n = /* @__PURE__ */ new Set();
  for (const l of t) {
    const i = st(l.name);
    if (!i || ["__proto__", "constructor", "prototype"].includes(i) || n.has(i)) throw Error("Duplicate or invalid upload filename: " + l.name);
    n.add(i);
  }
  const s = [...pn(e), ...t.flatMap((l) => pn(l.text))], r = t.map((l) => ({ ...l, kind: Xo(l.name, l.text, s) }));
  if (r.filter((l) => l.kind === "project").length && r.length !== 1) throw Error("Open one project file by itself. Projects already contain their libraries.");
  return { files: r, needsChoice: r.some((l) => l.kind === "unknown") || r.filter((l) => l.kind === "netlist").length > 1 };
}
function hn(t) {
  const e = t.filter((s) => s.kind === "netlist"), n = t.filter((s) => s.kind === "project");
  if (e.length > 1) throw Error("Choose one main netlist; mark the other files as libraries.");
  if (t.some((s) => !["netlist", "library", "project"].includes(s.kind))) throw Error("Choose a role for each file.");
  if (n.length && t.length !== 1) throw Error("Open one project file by itself.");
  for (const s of t) if (new TextEncoder().encode(s.text).length > (s.kind === "project" ? 32 * 1024 * 1024 : s.kind === "library" ? 16e6 : 2e6)) throw Error(s.name + ": " + (s.kind === "library" ? "Library exceeds 16 MB." : s.kind === "project" ? "Project exceeds 32 MB." : "Netlist exceeds 2 MB."));
  return { project: n[0], netlist: e[0], libraries: t.filter((s) => s.kind === "library") };
}
function $o(t) {
  const e = new Uint8Array(t);
  if (e[0] === 255 && e[1] === 254 || e[1] === 0) return new TextDecoder("utf-16le").decode(e);
  if (e[0] === 254 && e[1] === 255 || e[0] === 0) return new TextDecoder("utf-16be").decode(e);
  try {
    return new TextDecoder("utf-8", { fatal: !0 }).decode(e);
  } catch {
    return new TextDecoder("windows-1252").decode(e);
  }
}
async function Yo(t) {
  return $o(await t.arrayBuffer());
}
const Zo = [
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
].flat(), tn = "#292b29", Tt = [.../* @__PURE__ */ new Set(["#f6a168", "#65a583", "#5d8bbf", "#c091ab", ...[5, 6, 7, 8, 4, 3, 2, 1, 0].flatMap((t) => [4, 2, 0, 6, 1, 3, 5, 7, 8, 9].map((e) => Zo[e * 9 + t]))])], mn = (t) => /^#[\da-f]{6}$/i.test(t), gn = "spice-node-colors-v1";
function Bn(t) {
  let e = 2166136261;
  for (let n = 0; n < t.length; n++) e = Math.imul(e ^ t.charCodeAt(n), 16777619);
  return t.length + ":" + (e >>> 0);
}
class Jo {
  constructor() {
    this.sourceId = "", this.auto = !1, this.manual = /* @__PURE__ */ new Map(), this.assigned = /* @__PURE__ */ new Map();
  }
  setSource(e) {
    const n = Bn(e);
    n !== this.sourceId && (this.sourceId = n, this.manual.clear(), this.assigned.clear());
  }
  color(e) {
    return this.manual.has(e) ? this.manual.get(e) : this.auto ? (this.assigned.has(e) || this.assigned.set(e, Tt[this.assigned.size % Tt.length]), this.assigned.get(e)) : tn;
  }
  set(e, n) {
    if (!mn(n)) throw Error("Invalid node color.");
    for (const s of e) this.manual.set(s, n.toLowerCase());
  }
  reset() {
    this.auto = !1, this.manual.clear(), this.assigned.clear();
  }
  restore(e) {
    if (!(!e || typeof e.sourceId != "string")) {
      this.sourceId = e.sourceId, this.auto = e.auto === !0;
      for (const n of ["manual", "assigned"]) this[n] = new Map((Array.isArray(e[n]) ? e[n] : []).filter((s) => Array.isArray(s) && typeof s[0] == "string" && mn(s[1])));
    }
  }
  snapshot() {
    return { sourceId: this.sourceId, auto: this.auto, manual: [...this.manual], assigned: [...this.assigned] };
  }
}
function er(t, e, n) {
  const s = new Map(e.map((r) => [r.name, n.color(r.name)]));
  for (const r of t.children) if (["line", "path", "polyline", "circle"].includes(r.localName) && r.hasAttribute("data-net")) {
    const a = s.get(r.getAttribute("data-net"));
    if (!a) continue;
    r.style.setProperty("stroke", a, "important"), r.localName === "circle" && r.style.setProperty("fill", a, "important");
  }
}
function tr(t, e) {
  const n = new Jo(), s = /* @__PURE__ */ new Set();
  let r = [], a = !1;
  try {
    n.restore(JSON.parse(sessionStorage.getItem(gn) || "null"));
  } catch {
  }
  const l = () => {
    try {
      sessionStorage.setItem(gn, JSON.stringify(n.snapshot()));
    } catch {
    }
  }, i = () => {
    const p = t("node-search").value.trim().toLowerCase();
    return r.filter((u) => !p || [u.name, u.displayName, ...u.terminals.map((m) => m.component + "." + m.pin)].some((m) => m.toLowerCase().includes(p)));
  };
  function d() {
    const p = i(), u = p.filter((m) => s.has(m.name)).length;
    t("node-count").textContent = `${p.length} / ${r.length} nodes · ${s.size} selected`, t("node-all").checked = !!p.length && u === p.length, t("node-all").indeterminate = u > 0 && u < p.length, t("node-auto").checked = n.auto;
    for (const m of ["node-apply", "node-clear"]) t(m).disabled = !a || !s.size;
    t("node-all").disabled = !a || !p.length;
  }
  function o() {
    t("nets").replaceChildren(...i().map((p) => {
      const u = document.createElement("tr");
      u.dataset.node = p.name;
      const m = document.createElement("td"), h = document.createElement("input");
      h.type = "checkbox", h.checked = s.has(p.name), h.disabled = !a, h.setAttribute("aria-label", "Select node " + p.displayName), h.onchange = () => {
        h.checked ? s.add(p.name) : s.delete(p.name), d();
      }, m.append(h);
      const E = document.createElement("td");
      E.textContent = p.displayName;
      const f = document.createElement("td"), b = document.createElement("input");
      b.type = "color", b.value = n.color(p.name), b.disabled = !a, b.setAttribute("aria-label", "Wire color for " + p.displayName), b.onchange = () => {
        n.set([p.name], b.value), c();
      }, f.append(b);
      const _ = document.createElement("td");
      return _.textContent = p.terminals.map((N) => N.component + "." + N.pin).join(", "), u.append(m, E, f, _), u;
    })), d();
  }
  function c() {
    for (const p of r) n.color(p.name);
    o(), l(), e(n, r);
  }
  t("node-search").oninput = o, t("node-all").onchange = () => {
    for (const p of i()) t("node-all").checked ? s.add(p.name) : s.delete(p.name);
    o();
  }, t("node-auto").onchange = () => {
    n.auto = t("node-auto").checked, c();
  }, t("node-apply").onclick = () => {
    n.set(s, t("node-color").value), c();
  }, t("node-clear").onclick = () => {
    n.set(s, tn), c();
  }, t("node-reset").onclick = () => {
    n.reset(), c();
  };
  function g(p) {
    a = p;
    for (const u of t("node-panel").querySelectorAll("input,button")) u.disabled = !a;
    d();
  }
  return { snapshot: () => n.snapshot(), restore(p) {
    n.restore(p), s.clear(), c();
  }, setCircuit(p, u, m = !1) {
    const h = n.sourceId;
    m ? n.sourceId = Bn(u) : n.setSource(u), h !== n.sourceId && s.clear(), r = Object.values(p?.nodes || {});
    const E = new Set(r.map((f) => f.name));
    for (const f of s) E.has(f) || s.delete(f);
    for (const f of r) n.color(f.name);
    a = !!p, o(), g(a), l(), e(n, r);
  }, setEnabled: g };
}
function nr(t) {
  const e = (P) => t.querySelector("#spice-" + P), n = new AbortController(), s = n.signal, r = { editor: e("editor-panel"), details: e("details-panel"), info: e("info-panel") }, a = Object.fromEntries(Object.keys(r).map((P) => [P, t.querySelector(`[data-window-handle="${P}"]`)])), l = { editor: !0, details: !0, info: !0 }, i = { editor: !0, details: !0, info: !0 }, d = [], o = { editor: {}, details: {}, info: {} }, c = [];
  let g = !1, p = !1, u = null, m = null, h = null, E = null;
  function f(P, F) {
    i[P] = F, r[P].dataset.pinned = String(F);
    const te = e("pin-" + P), X = { editor: "netlist", details: "details", info: "messages" }[P], ie = P === "info" ? "bottom edge" : P === "details" ? "lower left" : "left edge", se = F ? `Unpin ${X} from ${ie}` : `Pin ${X} to ${ie}`;
    if (te.setAttribute("aria-pressed", String(F)), te.setAttribute("aria-label", se), te.title = se, F) for (const oe of ["left", "top", "right", "bottom", "width", "height"]) r[P].style.removeProperty(oe);
    g && requestAnimationFrame(S);
  }
  for (const P of Object.keys(r)) f(P, !0);
  const b = () => t.dispatchEvent(new CustomEvent("spice:workspacechange", { detail: { fullscreen: g, panels: { ...l } } })), _ = (P, F, te, X = {}) => P.addEventListener(F, te, { ...X, signal: s });
  function N(P, F) {
    l[P] = F, r[P].hidden = g && !F, requestAnimationFrame(S), b();
  }
  function A(P, F = e("details-content")) {
    const te = document.createComment("workspace return");
    P.before(te), d.push({ node: P, anchor: te }), F === e("details-content") ? F.prepend(P) : F.append(P);
  }
  function k(P) {
    const F = P.getBoundingClientRect(), te = t.getBoundingClientRect();
    return { x: F.left - te.left, y: F.top - te.top, w: F.width, h: F.height, width: te.width, height: te.height };
  }
  function M(P, F, te) {
    const X = k(P), ie = parseFloat(getComputedStyle(t).getPropertyValue("--spice-window-top")) || 100, se = Math.max(8, Math.min(F, X.width - X.w - 8)), oe = Math.max(8, Math.min(ie, X.height - X.h - 8)), Ie = Math.max(oe, Math.min(te, X.height - X.h - 8));
    P.style.left = Math.round(se) + "px", P.style.top = Math.round(Ie) + "px", P.style.right = "auto", P.style.bottom = "auto";
  }
  function I() {
    if (!g || !i.info || r.info.hidden) return;
    const P = t.getBoundingClientRect(), F = P.width <= 600 ? 8 : 12, te = P.width <= 600 ? F : Math.max(F, ...["editor", "details"].filter((se) => i[se] && !r[se].hidden).map((se) => r[se].getBoundingClientRect().right - P.left + 12)), X = Math.min(te, Math.max(F, P.width - 160 - F)), ie = r.info;
    for (const [se, oe] of Object.entries({ left: Math.round(X) + "px", right: F + "px", width: "auto" })) ie.style[se] !== oe && (ie.style[se] = oe);
  }
  function S() {
    if (g) {
      I();
      for (const [P, F] of Object.entries(r)) if (!F.hidden && !i[P]) {
        const te = k(F);
        M(F, te.x, te.y);
      }
    }
  }
  function x() {
    for (const P of Object.values(r))
      for (const F of ["left", "top", "right", "bottom", "width", "height", "z-index"]) P.style.removeProperty(F);
    for (const P of Object.keys(r))
      f(P, !0), N(P, !0);
    requestAnimationFrame(S);
  }
  function V() {
    if (g) return;
    g = !0, u = document.activeElement, m = { x: window.scrollX, y: window.scrollY, html: document.documentElement.style.overflow, body: document.body.style.overflow }, E = document.createComment("workspace mount"), t.before(E), document.body.append(t);
    for (const F of document.body.children) F !== t && (c.push({ node: F, inert: F.inert }), F.inert = !0);
    document.documentElement.style.overflow = "hidden", document.body.style.overflow = "hidden", t.classList.add("spice-is-fullscreen"), e("fullscreen").setAttribute("aria-pressed", "true");
    for (const F of Object.keys(r))
      o[F].base = r[F].style.cssText, o[F].floating && (r[F].style.cssText = o[F].floating), r[F].setAttribute("role", "dialog"), r[F].setAttribute("aria-modal", "false"), r[F].setAttribute("aria-labelledby", "spice-" + F + "-title"), a[F].tabIndex = 0, a[F].title = "Drag to move; arrow keys move the window", N(F, l[F]);
    for (const F of ["selection-actions", "selection", "hierarchy-panel"]) A(e(F));
    const P = e("workspace-strip");
    for (const F of ["hierarchy-bar", "canvas-toolbar", "edit-toolbar"]) {
      if (P.childElementCount) {
        const te = document.createElement("span");
        te.className = "spice-tool-divider", te.setAttribute("role", "separator"), te.setAttribute("aria-orientation", "vertical"), P.append(te);
      }
      A(F === "hierarchy-bar" ? t.querySelector(".spice-hierarchy-bar") : e(F), P);
    }
    A(e("generate"), e("workspace-bar")), e("workspace-bar").insertBefore(e("generate"), e("workspace-fixed-divider")), requestAnimationFrame(S), e("exit-fullscreen").focus({ preventScroll: !0 }), b();
  }
  function $() {
    if (g) {
      g = !1, h = null, t.classList.remove("spice-is-fullscreen"), t.removeAttribute("data-native-fullscreen"), e("fullscreen").setAttribute("aria-pressed", "false");
      for (const { node: P, anchor: F } of d.splice(0))
        F.before(P), F.remove();
      e("workspace-strip").replaceChildren();
      for (const P of Object.keys(r)) {
        o[P].floating = r[P].style.cssText, r[P].style.cssText = o[P].base, r[P].hidden = !1;
        for (const F of ["role", "aria-modal", "aria-labelledby"]) r[P].removeAttribute(F);
        a[P].removeAttribute("tabindex"), a[P].removeAttribute("title");
      }
      E && (E.before(t), E.remove(), E = null);
      for (const { node: P, inert: F } of c.splice(0)) P.inert = F;
      m && (document.documentElement.style.overflow = m.html, document.body.style.overflow = m.body, window.scrollTo(m.x, m.y)), u?.focus?.({ preventScroll: !0 }), b();
    }
  }
  async function K() {
    V(), t.dataset.nativeFullscreen = "false";
  }
  async function Y() {
    if (p = !1, document.fullscreenElement === t)
      try {
        await document.exitFullscreen();
      } catch {
        p = !0;
        return;
      }
    $();
  }
  _(e("fullscreen"), "click", () => g ? Y() : K()), _(e("exit-fullscreen"), "click", Y), _(e("reset-windows"), "click", x);
  for (const P of Object.keys(r)) {
    _(e("pin-" + P), "click", () => {
      const X = k(r[P]);
      f(P, !i[P]), i[P] || (r[P].style.width = X.w + "px", r[P].style.height = X.h + "px", M(r[P], X.x, X.y)), b();
    }), _(e("close-" + P), "click", () => {
      N(P, !1), e("reset-windows").focus({ preventScroll: !0 });
    }), _(r[P], "pointerdown", () => {
      if (g) {
        for (const X of Object.values(r)) X.style.zIndex = "20";
        r[P].style.zIndex = "30";
      }
    }, { capture: !0 });
    const F = a[P];
    _(F, "pointerdown", (X) => {
      if (!g || X.button !== 0 || X.target.closest("button,input,select,textarea,a,label")) return;
      X.preventDefault();
      const ie = k(r[P]);
      f(P, !1), r[P].style.width = ie.w + "px", r[P].style.height = ie.h + "px", M(r[P], ie.x, ie.y), h = { id: P, pointer: X.pointerId, x: X.clientX, y: X.clientY, left: ie.x, top: ie.y }, F.setPointerCapture(X.pointerId);
    }), _(F, "pointermove", (X) => {
      h?.id === P && h.pointer === X.pointerId && M(r[P], h.left + X.clientX - h.x, h.top + X.clientY - h.y);
    });
    const te = () => {
      h = null;
    };
    _(F, "pointerup", te), _(F, "pointercancel", te), _(F, "lostpointercapture", te), _(F, "keydown", (X) => {
      if (!g || X.target !== F || !X.key.startsWith("Arrow")) return;
      X.preventDefault();
      const ie = k(r[P]), se = X.shiftKey ? 32 : 8;
      f(P, !1), r[P].style.width = ie.w + "px", r[P].style.height = ie.h + "px", M(r[P], ie.x + ({ ArrowLeft: -se, ArrowRight: se }[X.key] || 0), ie.y + ({ ArrowUp: -se, ArrowDown: se }[X.key] || 0));
    });
  }
  _(document, "fullscreenchange", () => {
    g && p && document.fullscreenElement !== t && (p = !1, $());
  }), _(document, "keydown", (P) => {
    g && P.altKey && P.key === "Escape" && (P.preventDefault(), P.stopImmediatePropagation(), Y());
  }, { capture: !0 }), _(window, "resize", S);
  const ee = new ResizeObserver(S);
  for (const P of Object.values(r)) ee.observe(P);
  return { enter: K, exit: Y, showPanel: N, reset: x, destroy() {
    Y(), n.abort(), ee.disconnect();
  } };
}
function Un(t, e) {
  const { x: n, y: s, side: r } = t;
  return e === "rail" ? { x: n - 16, y: s - 3, width: 32, height: 6 } : r === "WEST" || r === "EAST" ? { x: r === "WEST" ? n : n - 16, y: s - 5, width: 16, height: 10 } : { x: n - 5, y: r === "NORTH" ? s : s - 16, width: 10, height: 16 };
}
function bt(t, e) {
  if (!e || !t.sourceView) return [t];
  const { kind: n, pins: s } = t.sourceView, r = t.ports.filter((a) => s.includes(a.pin)).map((a) => Un(a, n));
  return r.length ? r : [t];
}
function It(t, e) {
  if (!e || !t.sourceView) return t;
  const n = bt(t, !0), s = Math.min(...n.map((a) => a.x)), r = Math.min(...n.map((a) => a.y));
  return { ...t, x: s, y: r, width: Math.max(...n.map((a) => a.x + a.width)) - s, height: Math.max(...n.map((a) => a.y + a.height)) - r };
}
const bn = (t, e) => t.x < e.x + e.width - 1e-3 && t.x + t.width > e.x + 1e-3 && t.y < e.y + e.height - 1e-3 && t.y + t.height > e.y + 1e-3;
function or(t, e, n) {
  return !n || !t.sourceView && !e.sourceView ? bn(t, e) : bt(t, !0).some((s) => bt(e, !0).some((r) => bn(s, r)));
}
const Rt = (t) => !t.decoration || t.selectable === !0;
function yn(t, e, n) {
  const s = Math.min(e.x, n.x), r = Math.max(e.x, n.x), a = Math.min(e.y, n.y), l = Math.max(e.y, n.y), i = n.x < e.x, d = 1e-3;
  return t.filter((o) => Rt(o) && (i ? o.x <= r + d && o.x + o.width >= s - d && o.y <= l + d && o.y + o.height >= a - d : o.x >= s - d && o.x + o.width <= r + d && o.y >= a - d && o.y + o.height <= l + d)).map((o) => o.id);
}
function rr(t, e, n, s) {
  const r = new Set(e), a = t.filter((E) => r.has(E.id) && Rt(E)), l = n.startsWith("space-");
  if (a.length < (l ? 3 : 2)) throw Error(l ? "Select at least three components." : "Select at least two components.");
  const i = ["left", "right", "center-x", "space-x"].includes(n), d = ["top", "bottom", "center-y", "space-y"].includes(n);
  if (!i && !d) throw Error("Unknown arrangement.");
  const o = i ? "x" : "y", c = i ? "width" : "height", g = Math.min(...a.map((E) => E[o])), p = Math.max(...a.map((E) => E[o] + E[c])), u = /* @__PURE__ */ new Map();
  if (l) {
    const E = [...a].sort((A, k) => A[o] - k[o] || A.id.localeCompare(k.id)), f = E.at(-1), b = f[o] + f[c] - E[0][o], _ = (b - E.reduce((A, k) => A + k[c], 0)) / (a.length - 1);
    if (_ < -1e-3) throw Error("Not enough space for non-overlapping equal gaps. Move the outer components farther apart.");
    let N = E[0][o];
    for (const A of E)
      u.set(A.id, N), N += A[c] + _;
  } else for (const E of a) u.set(E.id, ["left", "top"].includes(n) ? g : ["right", "bottom"].includes(n) ? p - E[c] : (g + p - E[c]) / 2);
  let m = !1;
  return { moves: a.map((E) => {
    const f = u.get(E.id) - E[o], b = Math.round(f / s) * s;
    return Math.abs(b - f) > 1e-3 && (m = !0), { id: E.id, dx: i ? b : 0, dy: d ? b : 0 };
  }), rounded: m };
}
const ir = (t) => "@manual-group/" + t;
function Kt(t, e = []) {
  const n = new Set(t);
  for (const s of e) if (s.members.some((r) => n.has(r))) for (const r of s.members) n.add(r);
  return n;
}
function Et(t, e = []) {
  const n = new Set(t);
  return e.find((s) => s.members.length === n.size && s.members.every((r) => n.has(r)));
}
function Ge(t, e = []) {
  const n = new Map(t.map((a) => [a.id, a])), s = new Set(e.flatMap((a) => a.members)), r = t.filter((a) => !s.has(a.id)).map((a) => ({ ...a, members: [a.id] }));
  for (const a of e) {
    const l = a.members.map((o) => n.get(o));
    if (l.some((o) => !o)) throw Error("Unknown manual group member.");
    const i = Math.min(...l.map((o) => o.x)), d = Math.min(...l.map((o) => o.y));
    r.push({ id: ir(a.id), groupId: a.id, members: [...a.members], x: i, y: d, width: Math.max(...l.map((o) => o.x + o.width)) - i, height: Math.max(...l.map((o) => o.y + o.height)) - d, ports: [] });
  }
  return r;
}
function ot(t, e = []) {
  if (!e.length) return !1;
  const n = Ge(t, e);
  return n.some((s, r) => n.slice(r + 1).some((a) => (s.groupId || a.groupId) && s.x < a.x + a.width - 1e-3 && s.x + s.width > a.x + 1e-3 && s.y < a.y + a.height - 1e-3 && s.y + s.height > a.y + 1e-3));
}
function jn(t, e) {
  if (t === void 0) return;
  if (!Array.isArray(t) || t.length > 5e3) throw Error("Invalid project: invalid manual groups.");
  const n = /* @__PURE__ */ new Set(), s = /* @__PURE__ */ new Set(), r = new Map(e.map((a) => [a.id, a]));
  for (const a of t) {
    if (!a || typeof a.id != "string" || !/^[a-zA-Z0-9_-]{1,100}$/.test(a.id) || n.has(a.id) || !Array.isArray(a.members) || a.members.length < 2) throw Error("Invalid project: invalid manual group identity.");
    n.add(a.id);
    for (const l of a.members) {
      const i = r.get(l);
      if (!i || !Rt(i) || s.has(l)) throw Error("Invalid project: missing or duplicate manual group member.");
      s.add(l);
    }
  }
}
const Ae = 1e-3, de = (t) => Math.round(t.x * 1e3) + "," + Math.round(t.y * 1e3), ge = (t, e) => Math.abs(t - e) < Ae, ve = (t, e) => ge(e.a.x, e.b.x) ? ge(t.x, e.a.x) && t.y >= Math.min(e.a.y, e.b.y) - Ae && t.y <= Math.max(e.a.y, e.b.y) + Ae : ge(t.y, e.a.y) && t.x >= Math.min(e.a.x, e.b.x) - Ae && t.x <= Math.max(e.a.x, e.b.x) + Ae, sr = (t) => Math.abs(t.a.x - t.b.x) + Math.abs(t.a.y - t.b.y), wn = (t, e) => Math.max(t.a.x, t.b.x) > e.x + Ae && Math.min(t.a.x, t.b.x) < e.x + e.width - Ae && Math.max(t.a.y, t.b.y) > e.y + Ae && Math.min(t.a.y, t.b.y) < e.y + e.height - Ae;
function jt(t) {
  const e = [];
  for (const n of t)
    if (!(e.length && de(e.at(-1)) === de(n))) {
      for (; e.length > 1 && (ge(e.at(-2).x, e.at(-1).x) && ge(e.at(-1).x, n.x) || ge(e.at(-2).y, e.at(-1).y) && ge(e.at(-1).y, n.y)); ) e.pop();
      e.push({ ...n });
    }
  return e;
}
class wt {
  constructor(e, { step: n = 8, segments: s = e.segments, compact: r = !1 } = {}) {
    this.compact = r, this.step = n, this.components = structuredClone(e.components), this.segments = structuredClone(s), this.seed = structuredClone(this.segments), this.initial = JSON.stringify(this.components), this.base = { width: e.width, height: e.height }, this.undoStack = [], this.redoStack = [], this.cache = null;
  }
  boxes() {
    return this.compact ? this.components.map((e) => It(e, !0)) : this.components;
  }
  overlaps(e) {
    return this.components.some((n) => n !== e && or(n, e, this.compact));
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
    return ge(e.x / this.step, Math.round(e.x / this.step)) && ge(e.y / this.step, Math.round(e.y / this.step));
  }
  snap(e) {
    return { x: Math.round(e.x / this.step) * this.step, y: Math.round(e.y / this.step) * this.step };
  }
  validSegment(e, n) {
    if (!this.onGrid(e.a) || !this.onGrid(e.b) || !ge(e.a.x, e.b.x) && !ge(e.a.y, e.b.y)) return !1;
    const s = this.pins();
    if (s.some((r) => r.bit !== n && ve(r, e)) || this.segments.some((r) => r.bit !== n && (ve(e.a, r) || ve(e.b, r) || ve(r.a, e) || ve(r.b, e)))) return !1;
    for (const r of this.components) if (this.compact && r.sourceView ? bt(r, !0).some((a) => wn(e, a)) : wn(e, r)) {
      if (this.compact && r.sourceView?.kind === "rail" && r.ports.some((l) => l.bit === n && ve(l, e))) continue;
      if (!s.filter((l) => l.owner === r.id && l.bit === n).some((l) => l.side === "NORTH" ? ge(e.a.x, l.x) && ge(e.b.x, l.x) && Math.max(e.a.y, e.b.y) <= l.y + Ae : l.side === "SOUTH" ? ge(e.a.x, l.x) && ge(e.b.x, l.x) && Math.min(e.a.y, e.b.y) >= l.y - Ae : l.side === "WEST" ? ge(e.a.y, l.y) && ge(e.b.y, l.y) && Math.max(e.a.x, e.b.x) <= l.x + Ae : l.side === "EAST" ? ge(e.a.y, l.y) && ge(e.b.y, l.y) && Math.min(e.a.x, e.b.x) >= l.x - Ae : !1)) return !1;
    }
    return !0;
  }
  addPath(e, n) {
    const s = jt(n), r = s.slice(1).map((a, l) => ({ bit: e, a: s[l], b: a })).filter((a) => sr(a) > Ae);
    if (!r.length) return !1;
    if (r.some((a) => !this.validSegment(a, e))) throw Error("Route blocked by a component or another node.");
    return this.remember(), this.segments.push(...r), !0;
  }
  move(e, n, s) {
    if (this.manualGroups?.length) return this.moveMany([{ id: e, dx: n, dy: s }]);
    if (n = Math.round(n / this.step) * this.step, s = Math.round(s / this.step) * this.step, !n && !s) return;
    const r = this.snapshot(), a = this.components.find((d) => d.id === e);
    if (!a) return;
    const l = a.ports.map((d) => ({ ...d }));
    this.segments = this.segments.filter((d) => !l.some((o) => o.bit === d.bit && (de(o) === de(d.a) || de(o) === de(d.b)))), a.x += n, a.y += s;
    for (const d of a.ports)
      d.x += n, d.y += s;
    if (this.pinCache = null, this.overlaps(a) || this.segments.some((d) => !this.validSegment(d, d.bit)) || a.ports.some((d) => this.pins().some((o) => o.owner !== e && o.bit !== d.bit && de(o) === de(d))))
      throw this.restore(r), Error("Drop blocked: a component or another node occupies that position.");
    this.remember(r);
  }
  moveMany(e) {
    const n = new Map(e.map((o) => [o.id, { ...o }]));
    for (const o of this.manualGroups || []) {
      const c = o.members.map((p) => n.get(p)).filter(Boolean);
      if (!c.length) continue;
      const g = c[0];
      if (c.some((p) => p.dx !== g.dx || p.dy !== g.dy)) throw Error("Grouped components must move together.");
      for (const p of o.members) n.set(p, { id: p, dx: g.dx, dy: g.dy });
    }
    e = [...n.values()];
    const s = new Map(e.map((o) => [o.id, { dx: Math.round(o.dx / this.step) * this.step, dy: Math.round(o.dy / this.step) * this.step }]).filter(([, o]) => o.dx || o.dy)), r = this.components.filter((o) => s.has(o.id));
    if (!r.length) return !1;
    const a = this.snapshot(), l = r.flatMap((o) => o.ports);
    this.segments = this.segments.filter((o) => !l.some((c) => c.bit === o.bit && ve(c, o)));
    for (const o of r) {
      const c = s.get(o.id);
      o.x += c.dx, o.y += c.dy;
      for (const g of o.ports)
        g.x += c.dx, g.y += c.dy;
    }
    this.pinCache = null, this.cache = null;
    const i = this.pins();
    if (r.some((o) => this.overlaps(o)) || ot(this.boxes(), this.manualGroups) || i.some((o) => !this.onGrid(o) || i.some((c) => c.owner !== o.owner && c.bit !== o.bit && de(c) === de(o))) || this.segments.some((o) => !this.validSegment(o, o.bit)))
      throw this.restore(a), Error("Arrangement blocked: a component, manual group or another node occupies the target position.");
    return this.remember(a), !0;
  }
  transform(e, n) {
    const s = this.manualGroups?.find((u) => u.members.includes(e));
    if (s) return this.transformGroup(s.id, n);
    const r = this.components.find((u) => u.id === e);
    if (!r) return;
    const a = this.snapshot(), l = r.width, i = r.height, d = n === "rotate" ? [0, 1, -1, 0, i, 0] : n === "mirror-x" ? [1, 0, 0, -1, 0, i] : n === "mirror-y" ? [-1, 0, 0, 1, l, 0] : null;
    if (!d) throw Error("Unknown transform.");
    const o = r.ports.map((u) => ({ ...u })), c = (u) => ({ x: d[0] * u.x + d[2] * u.y + d[4], y: d[1] * u.x + d[3] * u.y + d[5] });
    this.segments = this.segments.filter((u) => !o.some((m) => m.bit === u.bit && (de(m) === de(u.a) || de(m) === de(u.b))));
    const g = n === "rotate" ? { NORTH: "EAST", EAST: "SOUTH", SOUTH: "WEST", WEST: "NORTH" } : n === "mirror-x" ? { NORTH: "SOUTH", SOUTH: "NORTH" } : { EAST: "WEST", WEST: "EAST" };
    for (const u of r.ports) {
      const m = c({ x: u.x - r.x, y: u.y - r.y });
      u.x = r.x + m.x, u.y = r.y + m.y, u.side = g[u.side] || u.side;
    }
    const p = r.editorMatrix || [1, 0, 0, 1, 0, 0];
    if (r.editorMatrix = [d[0] * p[0] + d[2] * p[1], d[1] * p[0] + d[3] * p[1], d[0] * p[2] + d[2] * p[3], d[1] * p[2] + d[3] * p[3], d[0] * p[4] + d[2] * p[5] + d[4], d[1] * p[4] + d[3] * p[5] + d[5]], n === "rotate" && (r.width = i, r.height = l), this.pinCache = null, ot(this.boxes(), this.manualGroups) || r.ports.some((u) => !this.onGrid(u)) || this.overlaps(r) || this.segments.some((u) => !this.validSegment(u, u.bit)) || r.ports.some((u) => this.pins().some((m) => m.owner !== e && m.bit !== u.bit && de(m) === de(u))))
      throw this.restore(a), Error("Transform blocked: a component or wire occupies that position.");
    this.remember(a);
  }
  group(e) {
    const n = [...Kt(e, this.manualGroups)], s = (this.manualGroups || []).filter((l) => !l.members.some((i) => n.includes(i)));
    if (n.length < 2) throw Error("Select at least two components to group.");
    let r = 1;
    for (; s.some((l) => l.id === "g" + r); ) r++;
    const a = { id: "g" + r, members: n };
    if (s.push(a), jn(s, this.components), ot(this.boxes(), s)) throw Error("Group box overlaps an unselected component or another group. Include it in the selection or move it away.");
    return this.remember(), this.manualGroups = s, a;
  }
  ungroup(e) {
    const n = new Set(e), s = (this.manualGroups || []).filter((r) => !r.members.some((a) => n.has(a)));
    return s.length === (this.manualGroups || []).length ? !1 : (this.remember(), this.manualGroups = s, !0);
  }
  transformGroup(e, n) {
    const s = this.manualGroups?.find((u) => u.id === e);
    if (!s) return;
    const r = Ge(this.boxes(), [s]).find((u) => u.groupId === e), a = n === "rotate" ? [0, 1, -1, 0, r.height, 0] : n === "mirror-x" ? [1, 0, 0, -1, 0, r.height] : n === "mirror-y" ? [-1, 0, 0, 1, r.width, 0] : null;
    if (!a) throw Error("Unknown group transform.");
    const l = this.snapshot(), i = this.components.filter((u) => s.members.includes(u.id)), d = i.flatMap((u) => u.ports);
    this.segments = this.segments.filter((u) => !d.some((m) => m.bit === u.bit && ve(m, u)));
    const o = (u) => ({ x: r.x + a[0] * (u.x - r.x) + a[2] * (u.y - r.y) + a[4], y: r.y + a[1] * (u.x - r.x) + a[3] * (u.y - r.y) + a[5] }), c = n === "rotate" ? { NORTH: "EAST", EAST: "SOUTH", SOUTH: "WEST", WEST: "NORTH" } : n === "mirror-x" ? { NORTH: "SOUTH", SOUTH: "NORTH" } : { EAST: "WEST", WEST: "EAST" };
    for (const u of i) {
      const m = u.width, h = u.height, E = [o(u), o({ x: u.x + m, y: u.y + h })], f = Math.min(...E.map((A) => A.x)), b = Math.min(...E.map((A) => A.y)), _ = o(u), N = u.editorMatrix || [1, 0, 0, 1, 0, 0];
      u.editorMatrix = [a[0] * N[0] + a[2] * N[1], a[1] * N[0] + a[3] * N[1], a[0] * N[2] + a[2] * N[3], a[1] * N[2] + a[3] * N[3], a[0] * N[4] + a[2] * N[5] + _.x - f, a[1] * N[4] + a[3] * N[5] + _.y - b];
      for (const A of u.ports) {
        const k = o(A);
        A.x = k.x, A.y = k.y, A.side = c[A.side] || A.side;
      }
      u.x = f, u.y = b, n === "rotate" && (u.width = h, u.height = m);
    }
    this.pinCache = null, this.cache = null;
    const g = this.pins();
    if (i.some((u) => this.overlaps(u)) || ot(this.boxes(), this.manualGroups) || g.some((u) => !this.onGrid(u) || g.some((m) => m.bit !== u.bit && de(m) === de(u))) || this.segments.some((u) => !this.validSegment(u, u.bit)))
      throw this.restore(l), Error("Group transform blocked by a component, wire or another node.");
    this.remember(l);
  }
  connectivity() {
    if (this.cache) return this.cache;
    const e = /* @__PURE__ */ new Map();
    for (const s of this.pins())
      e.has(s.bit) || e.set(s.bit, { pins: [], segments: [] }), e.get(s.bit).pins.push(s);
    for (const s of this.segments)
      e.has(s.bit) || e.set(s.bit, { pins: [], segments: [] }), e.get(s.bit).segments.push(s);
    const n = [];
    for (const [s, r] of e) {
      const a = /* @__PURE__ */ new Map(), l = (c) => {
        a.has(de(c)) || a.set(de(c), c);
      };
      r.pins.forEach(l);
      for (const c of r.segments)
        l(c.a), l(c.b);
      for (let c = 0; c < r.segments.length; c++) for (let g = c + 1; g < r.segments.length; g++) {
        const p = r.segments[c], u = r.segments[g];
        if (ge(p.a.x, p.b.x) === ge(u.a.x, u.b.x)) continue;
        const m = ge(p.a.x, p.b.x) ? p : u, h = m === p ? u : p, E = { x: m.a.x, y: h.a.y };
        ve(E, m) && ve(E, h) && l(E);
      }
      const i = new Map([...a.keys()].map((c) => [c, c])), d = (c) => {
        let g = c;
        for (; i.get(g) !== g; ) g = i.get(g);
        for (; c !== g; ) {
          const p = i.get(c);
          i.set(c, g), c = p;
        }
        return g;
      };
      for (const c of r.segments) {
        const g = [...a.values()].filter((p) => ve(p, c));
        for (const p of g.slice(1)) i.set(d(de(p)), d(de(g[0])));
      }
      const o = /* @__PURE__ */ new Map();
      for (const c of r.pins) {
        const g = d(de(c));
        o.has(g) || o.set(g, { pins: [], points: [] }), o.get(g).pins.push(c);
      }
      for (const c of a.values()) {
        const g = d(de(c));
        o.has(g) && o.get(g).points.push(c);
      }
      n.push({ bit: s, islands: [...o.values()], points: [...a.values()], segments: r.segments });
    }
    return this.cache = n, n;
  }
  airwires() {
    const e = [];
    for (const { bit: n, islands: s } of this.connectivity()) {
      if (s.length < 2) continue;
      const r = /* @__PURE__ */ new Set([0]);
      for (; r.size < s.length; ) {
        let a;
        for (const l of r) for (let i = 0; i < s.length; i++) if (!r.has(i)) for (const d of s[l].points) for (const o of s[i].points) {
          const c = (d.x - o.x) ** 2 + (d.y - o.y) ** 2;
          (!a || c < a.d) && (a = { bit: n, a: d, b: o, d: c, j: i });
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
    const s = Math.min(...e), r = Math.min(...n);
    return { x: s, y: r, w: Math.max(...e) - s, h: Math.max(...n) - r };
  }
  drawing() {
    const e = this.bounds();
    return { version: 1, width: e.w, height: e.h, components: structuredClone(this.components.filter((n) => !n.decoration)), segments: structuredClone(this.segments), ...this.labelOverrides?.length ? { labelOverrides: structuredClone(this.labelOverrides) } : {}, ...this.manualGroups?.length ? { manualGroups: structuredClone(this.manualGroups) } : {} };
  }
  findPath(e, n, s) {
    if (!this.onGrid(n) || !this.onGrid(s)) return null;
    const r = (A) => A.slice(1).every((k, M) => this.validSegment({ a: A[M], b: k }, e));
    for (const A of [[n, s], [n, { x: s.x, y: n.y }, s], [n, { x: n.x, y: s.y }, s]]) {
      const k = jt(A);
      if (r(k)) return k;
    }
    const a = this.step, l = this.bounds(), i = Math.floor(Math.min(l.x, n.x, s.x) / a) - 5, d = Math.ceil(Math.max(l.x + l.w, n.x, s.x) / a) + 5, o = Math.floor(Math.min(l.y, n.y, s.y) / a) - 5, c = Math.ceil(Math.max(l.y + l.h, n.y, s.y) / a) + 5, g = { x: n.x / a, y: n.y / a, dir: -1, cost: 0, key: n.x / a + "," + n.y / a + ",-1" }, p = [g], u = /* @__PURE__ */ new Map([[g.key, 0]]), m = /* @__PURE__ */ new Map(), h = /* @__PURE__ */ new Map([[g.key, g]]), E = [[1, 0], [-1, 0], [0, 1], [0, -1]], f = (A) => Math.abs(A.x - s.x / a) + Math.abs(A.y - s.y / a);
    let b = null, _ = 0;
    for (; p.length && _++ < 3e4; ) {
      let A = 0;
      for (let M = 1; M < p.length; M++) p[M].cost + f(p[M]) < p[A].cost + f(p[A]) && (A = M);
      const k = p.splice(A, 1)[0];
      if (k.cost === u.get(k.key)) {
        if (k.x === s.x / a && k.y === s.y / a) {
          b = k;
          break;
        }
        for (let M = 0; M < 4; M++) {
          const I = k.x + E[M][0], S = k.y + E[M][1];
          if (I < i || I > d || S < o || S > c) continue;
          const x = { x: I, y: S, dir: M, key: I + "," + S + "," + M, cost: k.cost + 1 + (k.dir !== -1 && k.dir !== M ? 3 : 0) };
          x.cost >= (u.get(x.key) ?? 1 / 0) || !this.validSegment({ a: { x: k.x * a, y: k.y * a }, b: { x: I * a, y: S * a } }, e) || (u.set(x.key, x.cost), m.set(x.key, k.key), h.set(x.key, x), p.push(x));
        }
      }
    }
    if (!b) return null;
    const N = [];
    for (let A = b; A; A = h.get(m.get(A.key))) N.push({ x: A.x * a, y: A.y * a });
    return jt(N.reverse());
  }
  async autoRoute(e = () => !1) {
    const n = this.snapshot();
    if (this.remember(n), !this.segments.length && JSON.stringify(this.components) === this.initial) {
      this.segments = structuredClone(this.seed), this.cache = null;
      return;
    }
    const s = /* @__PURE__ */ new Set();
    let r = 0;
    for (; !e() && r++ < Math.max(20, this.pins().length * 2); ) {
      const a = this.airwires().find((i) => !s.has(i.bit + ":" + de(i.a) + ":" + de(i.b)));
      if (!a) break;
      const l = this.findPath(a.bit, a.a, a.b);
      l ? (this.segments.push(...l.slice(1).map((i, d) => ({ bit: a.bit, a: l[d], b: i }))), this.cache = null) : s.add(a.bit + ":" + de(a.a) + ":" + de(a.b)), r % 3 === 0 && await new Promise((i) => setTimeout(i, 0));
    }
    this.redoStack = [];
  }
}
const Pt = (t, e) => encodeURIComponent(t) + ":" + e;
function Vn(t) {
  if (t === void 0) return;
  if (!Array.isArray(t) || t.length > 2e4) throw Error("Invalid project: invalid label overrides.");
  const e = /* @__PURE__ */ new Set();
  for (const n of t) {
    if (!n || ["hidden", "automatic"].some((r) => n[r] !== void 0 && typeof n[r] != "boolean") || typeof n.owner != "string" || !Number.isSafeInteger(n.index) || n.index < 0 || n.id !== Pt(n.owner, n.index) || e.has(n.id) || typeof n.text != "string" || n.text.length > 2e4 || /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(n.text) || ![n.x, n.y].every((r) => Number.isFinite(r) && Math.abs(r) <= 1e6)) throw Error("Invalid project: invalid label identity, text or position.");
    e.add(n.id);
    const s = n.orientation;
    if (!Array.isArray(s) || s.length !== 4 || !s.every((r) => [-1, 0, 1].includes(r)) || s[0] ** 2 + s[1] ** 2 !== 1 || s[2] ** 2 + s[3] ** 2 !== 1 || s[0] * s[2] + s[1] * s[3] !== 0) throw Error("Invalid project: label transform must be a rotation or mirror.");
  }
}
function ar(t, e) {
  const n = { rotate: [0, 1, -1, 0], "mirror-x": [1, 0, 0, -1], "mirror-y": [-1, 0, 0, 1] }[e];
  if (!n) throw Error("Unknown label transform.");
  const s = t.orientation;
  return { ...t, orientation: [n[0] * s[0] + n[2] * s[1], n[1] * s[0] + n[3] * s[1], n[0] * s[2] + n[2] * s[3], n[1] * s[2] + n[3] * s[3]].map((r) => r || 0) };
}
const lr = "http://www.w3.org/2000/svg";
function Dt(t) {
  const e = /* @__PURE__ */ new Map();
  return [...t.querySelectorAll("text")].filter((n) => !n.closest("defs")).map((n) => {
    const s = n.closest('g[id^="cell_"]')?.id.slice(5) || "", r = e.get(s) || 0;
    return e.set(s, r + 1), { node: n, owner: s, index: r, id: Pt(s, r) };
  });
}
function $t(t, e) {
  Vn(e);
  const n = new Set(Dt(t).map((s) => s.id));
  for (const s of e || []) if (!n.has(s.id)) throw Error("Invalid project: unknown label " + s.id);
}
function cr() {
  let t = null, e = /* @__PURE__ */ new Map(), n = [], s = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map(), a = !1, l = /* @__PURE__ */ new Set(), i = /* @__PURE__ */ new Map();
  const d = (u, m) => {
    const h = document.createElementNS(lr, u);
    for (const [E, f] of Object.entries(m)) h.setAttribute(E, f);
    return h;
  };
  function o() {
    for (const u of e.values()) if (u.node.isConnected) {
      for (const m of [...u.node.attributes]) u.node.removeAttribute(m.name);
      for (const [m, h] of u.attributes) u.node.setAttribute(m, h);
      u.node.textContent = u.text;
    }
    t?.querySelector("[data-label-hit-layer]")?.remove(), e.clear(), n = [];
  }
  function c(u) {
    const m = u.getBBox(), h = t.getCTM().inverse().multiply(u.getCTM()), E = [[m.x, m.y], [m.x + m.width, m.y], [m.x, m.y + m.height], [m.x + m.width, m.y + m.height]].map(([_, N]) => new DOMPoint(_, N).matrixTransform(h)), f = Math.min(...E.map((_) => _.x)), b = Math.min(...E.map((_) => _.y));
    return { x: f, y: b, width: Math.max(...E.map((_) => _.x)) - f, height: Math.max(...E.map((_) => _.y)) - b };
  }
  function g(u, m) {
    m.automatic || (u.node.textContent = m.text);
    const h = u.node.getBBox(), [E, f, b, _] = m.orientation, N = s.get(m.owner) || { x: 0, y: 0 }, A = [0, E * h.width, b * h.height, E * h.width + b * h.height], k = [0, f * h.width, _ * h.height, f * h.width + _ * h.height], M = new DOMMatrix([E, f, b, _, N.x + m.x - Math.min(...A) - E * h.x - b * h.y, N.y + m.y - Math.min(...k) - f * h.x - _ * h.y]), I = t.getCTM().inverse().multiply(u.node.parentElement.getCTM()), S = new DOMMatrix([I.a, I.b, I.c, I.d, I.e, I.f]), x = S.inverse().multiply(M);
    u.node.setAttribute("transform", "matrix(" + [x.a, x.b, x.c, x.d, x.e, x.f].join(" ") + ")");
  }
  function p() {
    if (t?.querySelector("[data-label-hit-layer]")?.remove(), i.clear(), !a || !t) return;
    const u = d("g", { "data-label-hit-layer": "true", "data-editor-overlay": "true" });
    for (const h of n) {
      const E = d("rect", { x: h.x - 2, y: h.y - 2, width: Math.max(8, h.width) + 4, height: Math.max(12, h.height) + 4, fill: l.has(h.id) ? "#507d9c" : "transparent", "fill-opacity": l.has(h.id) ? 0.12 : 0, stroke: "#507d9c", "stroke-opacity": l.has(h.id) ? 1 : 0.35, "stroke-width": l.has(h.id) ? 1.5 : 0.7, "stroke-dasharray": l.has(h.id) ? "none" : "3 3", "vector-effect": "non-scaling-stroke", "pointer-events": "all", "data-editor-label": h.id, ...l.has(h.id) ? { "data-selected-label": h.id } : {} });
      i.set(h.id, E), u.append(E);
    }
    const m = t.querySelector("[data-airwires]");
    m ? t.insertBefore(u, m) : t.append(u);
  }
  return {
    reset: o,
    layout(u, m, h, E, f) {
      t = u, s = new Map(m.map((b) => [b.id, b])), r = new Map((h || []).map((b) => [b.id, b])), a = E, l = f, e.clear(), n = [];
      for (const b of Dt(t)) {
        if (b.node.closest("[data-view-hidden]")) continue;
        const _ = c(b.node), N = s.get(b.owner) || { x: 0, y: 0 }, A = { ...b, attributes: [...b.node.attributes].map((M) => [M.name, M.value]), text: b.node.textContent, record: { id: b.id, owner: b.owner, index: b.index, automatic: !0, text: b.node.textContent, x: _.x - N.x, y: _.y - N.y, orientation: [1, 0, 0, 1] } };
        e.set(b.id, A);
        const k = r.get(b.id);
        k && g(A, k), b.node.dataset.labelId = b.id, n.push({ id: b.id, ...c(b.node), ports: [] });
      }
      if (a) for (const b of l) e.has(b) || l.delete(b);
      return p(), { x: Math.min(0, ...n.map((b) => b.x)), y: Math.min(0, ...n.map((b) => b.y)), right: Math.max(0, ...n.map((b) => b.x + b.width)), bottom: Math.max(0, ...n.map((b) => b.y + b.height)) };
    },
    nodes: () => n,
    record(u) {
      const m = e.get(u);
      if (!m) throw Error("Label no longer exists.");
      const h = structuredClone(r.get(u) || m.record);
      return h.automatic && (h.text = m.text), h;
    },
    preview(u) {
      const m = new Set(u.map((h) => h.id));
      for (const h of u) {
        const E = e.get(h.id);
        if (E) {
          const f = this.record(h.id);
          g(E, { ...f, x: f.x + h.dx, y: f.y + h.dy });
        }
      }
      n = n.map((h) => {
        if (!m.has(h.id)) return h;
        const E = { ...h, ...c(e.get(h.id).node) }, f = i.get(h.id);
        if (f) for (const [b, _] of Object.entries({ x: E.x - 2, y: E.y - 2, width: Math.max(8, E.width) + 4, height: Math.max(12, E.height) + 4 })) f.setAttribute(b, _);
        return E;
      });
    }
  };
}
function dr(t) {
  if (Object.prototype.hasOwnProperty.call(t, "__esModule")) return t;
  var e = t.default;
  if (typeof e == "function") {
    var n = function s() {
      var r = !1;
      try {
        r = this instanceof s;
      } catch {
      }
      return r ? Reflect.construct(e, arguments, this.constructor) : e.apply(this, arguments);
    };
    n.prototype = e.prototype;
  } else n = {};
  return Object.defineProperty(n, "__esModule", { value: !0 }), Object.keys(t).forEach(function(s) {
    var r = Object.getOwnPropertyDescriptor(t, s);
    Object.defineProperty(n, s, r.get ? r : {
      enumerable: !0,
      get: function() {
        return t[s];
      }
    });
  }), n;
}
var Vt = {};
const ur = {}, fr = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: ur
}, Symbol.toStringTag, { value: "Module" })), pr = /* @__PURE__ */ dr(fr);
var xn;
function hr() {
  return xn || (xn = 1, (function(t) {
    (function(e) {
      e.parser = function(v, y) {
        return new s(v, y);
      }, e.SAXParser = s, e.SAXStream = g, e.createStream = o, e.MAX_BUFFER_LENGTH = 64 * 1024;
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
      function s(v, y) {
        if (!(this instanceof s))
          return new s(v, y);
        var D = this;
        a(D), D.q = D.c = "", D.bufferCheckPosition = e.MAX_BUFFER_LENGTH, D.encoding = null, D.opt = y || {}, D.opt.lowercase = D.opt.lowercase || D.opt.lowercasetags, D.looseCase = D.opt.lowercase ? "toLowerCase" : "toUpperCase", D.opt.maxEntityCount = D.opt.maxEntityCount || 512, D.opt.maxEntityDepth = D.opt.maxEntityDepth || 4, D.entityCount = D.entityDepth = 0, D.tags = [], D.closed = D.closedRoot = D.sawRoot = !1, D.tag = D.error = null, D.strict = !!v, D.noscript = !!(v || D.opt.noscript), D.state = x.BEGIN, D.strictEntities = D.opt.strictEntities, D.ENTITIES = D.strictEntities ? Object.create(e.XML_ENTITIES) : Object.create(e.ENTITIES), D.attribList = [], D.opt.xmlns && (D.ns = Object.create(E)), D.opt.unquotedAttributeValues === void 0 && (D.opt.unquotedAttributeValues = !v), D.trackPosition = D.opt.position !== !1, D.trackPosition && (D.position = D.line = D.column = 0), $(D, "onready");
      }
      Object.create || (Object.create = function(v) {
        function y() {
        }
        y.prototype = v;
        var D = new y();
        return D;
      }), Object.keys || (Object.keys = function(v) {
        var y = [];
        for (var D in v) v.hasOwnProperty(D) && y.push(D);
        return y;
      });
      function r(v) {
        for (var y = Math.max(e.MAX_BUFFER_LENGTH, 10), D = 0, L = 0, re = n.length; L < re; L++) {
          var Z = v[n[L]].length;
          if (Z > y)
            switch (n[L]) {
              case "textNode":
                te(v);
                break;
              case "cdata":
                F(v, "oncdata", v.cdata), v.cdata = "";
                break;
              case "script":
                F(v, "onscript", v.script), v.script = "";
                break;
              default:
                ie(v, "Max buffer length exceeded: " + n[L]);
            }
          D = Math.max(D, Z);
        }
        var pe = e.MAX_BUFFER_LENGTH - D;
        v.bufferCheckPosition = pe + v.position;
      }
      function a(v) {
        for (var y = 0, D = n.length; y < D; y++)
          v[n[y]] = "";
      }
      function l(v) {
        te(v), v.cdata !== "" && (F(v, "oncdata", v.cdata), v.cdata = ""), v.script !== "" && (F(v, "onscript", v.script), v.script = "");
      }
      s.prototype = {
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
          l(this);
        }
      };
      var i;
      try {
        i = pr.Stream;
      } catch {
        i = function() {
        };
      }
      i || (i = function() {
      });
      var d = e.EVENTS.filter(function(v) {
        return v !== "error" && v !== "end";
      });
      function o(v, y) {
        return new g(v, y);
      }
      function c(v, y) {
        if (v.length >= 2) {
          if (v[0] === 255 && v[1] === 254)
            return "utf-16le";
          if (v[0] === 254 && v[1] === 255)
            return "utf-16be";
        }
        return v.length >= 3 && v[0] === 239 && v[1] === 187 && v[2] === 191 ? "utf8" : v.length >= 4 ? v[0] === 60 && v[1] === 0 && v[2] === 63 && v[3] === 0 ? "utf-16le" : v[0] === 0 && v[1] === 60 && v[2] === 0 && v[3] === 63 ? "utf-16be" : "utf8" : y ? "utf8" : null;
      }
      function g(v, y) {
        if (!(this instanceof g))
          return new g(v, y);
        i.apply(this), this._parser = new s(v, y), this.writable = !0, this.readable = !0;
        var D = this;
        this._parser.onend = function() {
          D.emit("end");
        }, this._parser.onerror = function(L) {
          D.emit("error", L), D._parser.error = null;
        }, this._decoder = null, this._decoderBuffer = null, d.forEach(function(L) {
          Object.defineProperty(D, "on" + L, {
            get: function() {
              return D._parser["on" + L];
            },
            set: function(re) {
              if (!re)
                return D.removeAllListeners(L), D._parser["on" + L] = re, re;
              D.on(L, re);
            },
            enumerable: !0,
            configurable: !1
          });
        });
      }
      g.prototype = Object.create(i.prototype, {
        constructor: {
          value: g
        }
      }), g.prototype._decodeBuffer = function(v, y) {
        if (this._decoderBuffer && (v = Buffer.concat([this._decoderBuffer, v]), this._decoderBuffer = null), !this._decoder) {
          var D = c(v, y);
          if (!D)
            return this._decoderBuffer = v, "";
          this._parser.encoding = D, this._decoder = new TextDecoder(D);
        }
        return this._decoder.decode(v, { stream: !y });
      }, g.prototype.write = function(v) {
        if (typeof Buffer == "function" && typeof Buffer.isBuffer == "function" && Buffer.isBuffer(v))
          v = this._decodeBuffer(v, !1);
        else if (this._decoderBuffer) {
          var y = this._decodeBuffer(Buffer.alloc(0), !0);
          y && (this._parser.write(y), this.emit("data", y));
        }
        return this._parser.write(v.toString()), this.emit("data", v), !0;
      }, g.prototype.end = function(v) {
        if (v && v.length && this.write(v), this._decoderBuffer) {
          var y = this._decodeBuffer(Buffer.alloc(0), !0);
          y && (this._parser.write(y), this.emit("data", y));
        } else if (this._decoder) {
          var D = this._decoder.decode();
          D && (this._parser.write(D), this.emit("data", D));
        }
        return this._parser.end(), !0;
      }, g.prototype.on = function(v, y) {
        var D = this;
        return !D._parser["on" + v] && d.indexOf(v) !== -1 && (D._parser["on" + v] = function() {
          var L = arguments.length === 1 ? [arguments[0]] : Array.apply(null, arguments);
          L.splice(0, 0, v), D.emit.apply(D, L);
        }), i.prototype.on.call(D, v, y);
      };
      var p = /^\[CDATA\[$/i, u = /^DOCTYPE$/i, m = "http://www.w3.org/XML/1998/namespace", h = "http://www.w3.org/2000/xmlns/", E = { xml: m, xmlns: h }, f = /[:_A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD]/, b = /[:_A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\u00B7\u0300-\u036F\u203F-\u2040.\d-]/, _ = /[#:_A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD]/, N = /[#:_A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\u00B7\u0300-\u036F\u203F-\u2040.\d-]/;
      function A(v) {
        return v === " " || v === `
` || v === "\r" || v === "	";
      }
      function k(v) {
        return v === '"' || v === "'";
      }
      function M(v) {
        return v === ">" || A(v);
      }
      function I(v, y) {
        return v.test(y);
      }
      function S(v, y) {
        return !I(v, y);
      }
      var x = 0;
      e.STATE = {
        BEGIN: x++,
        // leading byte order mark or whitespace
        BEGIN_WHITESPACE: x++,
        // leading whitespace
        TEXT: x++,
        // general stuff
        TEXT_ENTITY: x++,
        // &amp and such.
        OPEN_WAKA: x++,
        // <
        SGML_DECL: x++,
        // <!BLARG
        SGML_DECL_QUOTED: x++,
        // <!BLARG foo "bar
        DOCTYPE: x++,
        // <!DOCTYPE
        DOCTYPE_QUOTED: x++,
        // <!DOCTYPE "//blah
        DOCTYPE_DTD: x++,
        // <!DOCTYPE "//blah" [ ...
        DOCTYPE_DTD_QUOTED: x++,
        // <!DOCTYPE "//blah" [ "foo
        COMMENT_STARTING: x++,
        // <!-
        COMMENT: x++,
        // <!--
        COMMENT_ENDING: x++,
        // <!-- blah -
        COMMENT_ENDED: x++,
        // <!-- blah --
        CDATA: x++,
        // <![CDATA[ something
        CDATA_ENDING: x++,
        // ]
        CDATA_ENDING_2: x++,
        // ]]
        PROC_INST: x++,
        // <?hi
        PROC_INST_BODY: x++,
        // <?hi there
        PROC_INST_ENDING: x++,
        // <?hi "there" ?
        OPEN_TAG: x++,
        // <strong
        OPEN_TAG_SLASH: x++,
        // <strong /
        ATTRIB: x++,
        // <a
        ATTRIB_NAME: x++,
        // <a foo
        ATTRIB_NAME_SAW_WHITE: x++,
        // <a foo _
        ATTRIB_VALUE: x++,
        // <a foo=
        ATTRIB_VALUE_QUOTED: x++,
        // <a foo="bar
        ATTRIB_VALUE_CLOSED: x++,
        // <a foo="bar"
        ATTRIB_VALUE_UNQUOTED: x++,
        // <a foo=bar
        ATTRIB_VALUE_ENTITY_Q: x++,
        // <foo bar="&quot;"
        ATTRIB_VALUE_ENTITY_U: x++,
        // <foo bar=&quot
        CLOSE_TAG: x++,
        // </a
        CLOSE_TAG_SAW_WHITE: x++,
        // </a   >
        SCRIPT: x++,
        // <script> ...
        SCRIPT_ENDING: x++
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
      }), Object.keys(e.ENTITIES).forEach(function(v) {
        var y = e.ENTITIES[v], D = typeof y == "number" ? String.fromCharCode(y) : y;
        e.ENTITIES[v] = D;
      });
      for (var V in e.STATE)
        e.STATE[e.STATE[V]] = V;
      x = e.STATE;
      function $(v, y, D) {
        v[y] && v[y](D);
      }
      function K(v) {
        var y = v && v.match(/(?:^|\s)encoding\s*=\s*(['"])([^'"]+)\1/i);
        return y ? y[2] : null;
      }
      function Y(v) {
        return v ? v.toLowerCase().replace(/[^a-z0-9]/g, "") : null;
      }
      function ee(v, y) {
        const D = Y(v), L = Y(y);
        return !D || !L ? !0 : L === "utf16" ? D === "utf16le" || D === "utf16be" : D === L;
      }
      function P(v, y) {
        if (!(!v.strict || !v.encoding || !y || y.name !== "xml")) {
          var D = K(y.body);
          D && !ee(v.encoding, D) && oe(
            v,
            "XML declaration encoding " + D + " does not match detected stream encoding " + v.encoding.toUpperCase()
          );
        }
      }
      function F(v, y, D) {
        v.textNode && te(v), $(v, y, D);
      }
      function te(v) {
        v.textNode = X(v.opt, v.textNode), v.textNode && $(v, "ontext", v.textNode), v.textNode = "";
      }
      function X(v, y) {
        return v.trim && (y = y.trim()), v.normalize && (y = y.replace(/\s+/g, " ")), y;
      }
      function ie(v, y) {
        return te(v), v.trackPosition && (y += `
Line: ` + v.line + `
Column: ` + v.column + `
Char: ` + v.c), y = new Error(y), v.error = y, $(v, "onerror", y), v;
      }
      function se(v) {
        return v.sawRoot && !v.closedRoot && oe(v, "Unclosed root tag"), v.state !== x.BEGIN && v.state !== x.BEGIN_WHITESPACE && v.state !== x.TEXT && ie(v, "Unexpected end"), te(v), v.c = "", v.closed = !0, $(v, "onend"), s.call(v, v.strict, v.opt), v;
      }
      function oe(v, y) {
        if (typeof v != "object" || !(v instanceof s))
          throw new Error("bad call to strictFail");
        v.strict && ie(v, y);
      }
      function Ie(v) {
        v.strict || (v.tagName = v.tagName[v.looseCase]());
        var y = v.tags[v.tags.length - 1] || v, D = v.tag = { name: v.tagName, attributes: {} };
        v.opt.xmlns && (D.ns = y.ns), v.attribList.length = 0, F(v, "onopentagstart", D);
      }
      function Ne(v, y) {
        var D = v.indexOf(":"), L = D < 0 ? ["", v] : v.split(":"), re = L[0], Z = L[1];
        return y && v === "xmlns" && (re = "xmlns", Z = ""), { prefix: re, local: Z };
      }
      function ke(v) {
        if (v.strict || (v.attribName = v.attribName[v.looseCase]()), v.attribList.indexOf(v.attribName) !== -1 || v.tag.attributes.hasOwnProperty(v.attribName)) {
          v.attribName = v.attribValue = "";
          return;
        }
        if (v.opt.xmlns) {
          var y = Ne(v.attribName, !0), D = y.prefix, L = y.local;
          if (D === "xmlns")
            if (L === "xml" && v.attribValue !== m)
              oe(
                v,
                "xml: prefix must be bound to " + m + `
Actual: ` + v.attribValue
              );
            else if (L === "xmlns" && v.attribValue !== h)
              oe(
                v,
                "xmlns: prefix must be bound to " + h + `
Actual: ` + v.attribValue
              );
            else {
              var re = v.tag, Z = v.tags[v.tags.length - 1] || v;
              re.ns === Z.ns && (re.ns = Object.create(Z.ns)), re.ns[L] = v.attribValue;
            }
          v.attribList.push([v.attribName, v.attribValue]);
        } else
          v.tag.attributes[v.attribName] = v.attribValue, F(v, "onattribute", {
            name: v.attribName,
            value: v.attribValue
          });
        v.attribName = v.attribValue = "";
      }
      function xe(v, y) {
        if (v.opt.xmlns) {
          var D = v.tag, L = Ne(v.tagName);
          D.prefix = L.prefix, D.local = L.local, D.uri = D.ns[L.prefix] || "", D.prefix && !D.uri && (oe(
            v,
            "Unbound namespace prefix: " + JSON.stringify(v.tagName)
          ), D.uri = L.prefix);
          var re = v.tags[v.tags.length - 1] || v;
          D.ns && re.ns !== D.ns && Object.keys(D.ns).forEach(function(q) {
            F(v, "onopennamespace", {
              prefix: q,
              uri: D.ns[q]
            });
          });
          for (var Z = 0, pe = v.attribList.length; Z < pe; Z++) {
            var ue = v.attribList[Z], ae = ue[0], Ce = ue[1], me = Ne(ae, !0), he = me.prefix, je = me.local, O = he === "" ? "" : D.ns[he] || "", H = {
              name: ae,
              value: Ce,
              prefix: he,
              local: je,
              uri: O
            };
            he && he !== "xmlns" && !O && (oe(
              v,
              "Unbound namespace prefix: " + JSON.stringify(he)
            ), H.uri = he), v.tag.attributes[ae] = H, F(v, "onattribute", H);
          }
          v.attribList.length = 0;
        }
        v.tag.isSelfClosing = !!y, v.sawRoot = !0, v.tags.push(v.tag), F(v, "onopentag", v.tag), y || (!v.noscript && v.tagName.toLowerCase() === "script" ? v.state = x.SCRIPT : v.state = x.TEXT, v.tag = null, v.tagName = ""), v.attribName = v.attribValue = "", v.attribList.length = 0;
      }
      function Ee(v) {
        if (!v.tagName) {
          oe(v, "Weird empty close tag."), v.textNode += "</>", v.state = x.TEXT;
          return;
        }
        if (v.script) {
          if (v.tagName !== "script") {
            v.script += "</" + v.tagName + ">", v.tagName = "", v.state = x.SCRIPT;
            return;
          }
          F(v, "onscript", v.script), v.script = "";
        }
        var y = v.tags.length, D = v.tagName;
        v.strict || (D = D[v.looseCase]());
        for (var L = D; y--; ) {
          var re = v.tags[y];
          if (re.name !== L)
            oe(v, "Unexpected close tag");
          else
            break;
        }
        if (y < 0) {
          oe(v, "Unmatched closing tag: " + v.tagName), v.textNode += "</" + v.tagName + ">", v.state = x.TEXT;
          return;
        }
        v.tagName = D;
        for (var Z = v.tags.length; Z-- > y; ) {
          var pe = v.tag = v.tags.pop();
          v.tagName = v.tag.name, F(v, "onclosetag", v.tagName);
          var ue = {};
          for (var ae in pe.ns)
            ue[ae] = pe.ns[ae];
          var Ce = v.tags[v.tags.length - 1] || v;
          v.opt.xmlns && pe.ns !== Ce.ns && Object.keys(pe.ns).forEach(function(me) {
            var he = pe.ns[me];
            F(v, "onclosenamespace", { prefix: me, uri: he });
          });
        }
        y === 0 && (v.closedRoot = !0), v.tagName = v.attribValue = v.attribName = "", v.attribList.length = 0, v.state = x.TEXT;
      }
      function at(v) {
        var y = v.entity, D = y.toLowerCase(), L, re = "";
        return v.ENTITIES[y] ? v.ENTITIES[y] : v.ENTITIES[D] ? v.ENTITIES[D] : (y = D, y.charAt(0) === "#" && (y.charAt(1) === "x" ? (y = y.slice(2), L = parseInt(y, 16), re = L.toString(16)) : (y = y.slice(1), L = parseInt(y, 10), re = L.toString(10))), y = y.replace(/^0+/, ""), isNaN(L) || re.toLowerCase() !== y || L < 0 || L > 1114111 || !ze(L) ? (oe(v, "Invalid character entity"), "&" + v.entity + ";") : String.fromCodePoint(L));
      }
      function ze(v) {
        return v === 9 || v === 10 || v === 13 || v >= 32 && v <= 55295 || v >= 57344 && v <= 65533 || v >= 65536 && v <= 1114111;
      }
      function De(v, y) {
        y === "<" ? (v.state = x.OPEN_WAKA, v.startTagPosition = v.position) : A(y) || (oe(v, "Non-whitespace before first tag."), v.textNode = y, v.state = x.TEXT);
      }
      function _e(v, y) {
        var D = "";
        return y < v.length && (D = v.charAt(y)), D;
      }
      function xt(v) {
        var y = this;
        if (this.error)
          throw this.error;
        if (y.closed)
          return ie(
            y,
            "Cannot write after close. Assign an onready handler."
          );
        if (v === null)
          return se(y);
        typeof v == "object" && (v = v.toString());
        for (var D = 0, L = ""; L = _e(v, D++), y.c = L, !!L; )
          switch (y.trackPosition && (y.position++, L === `
` ? (y.line++, y.column = 0) : y.column++), y.state) {
            case x.BEGIN:
              if (y.state = x.BEGIN_WHITESPACE, L === "\uFEFF")
                continue;
              De(y, L);
              continue;
            case x.BEGIN_WHITESPACE:
              De(y, L);
              continue;
            case x.TEXT:
              if (y.sawRoot && !y.closedRoot) {
                for (var Z = D - 1; L && L !== "<" && L !== "&"; )
                  L = _e(v, D++), L && y.trackPosition && (y.position++, L === `
` ? (y.line++, y.column = 0) : y.column++);
                y.textNode += v.substring(Z, D - 1);
              }
              L === "<" && !(y.sawRoot && y.closedRoot && !y.strict) ? (y.state = x.OPEN_WAKA, y.startTagPosition = y.position) : (!A(L) && (!y.sawRoot || y.closedRoot) && oe(y, "Text data outside of root node."), L === "&" ? y.state = x.TEXT_ENTITY : y.textNode += L);
              continue;
            case x.SCRIPT:
              L === "<" ? y.state = x.SCRIPT_ENDING : y.script += L;
              continue;
            case x.SCRIPT_ENDING:
              L === "/" ? y.state = x.CLOSE_TAG : (y.script += "<" + L, y.state = x.SCRIPT);
              continue;
            case x.OPEN_WAKA:
              if (L === "!")
                y.state = x.SGML_DECL, y.sgmlDecl = "";
              else if (!A(L)) if (I(f, L))
                y.state = x.OPEN_TAG, y.tagName = L;
              else if (L === "/")
                y.state = x.CLOSE_TAG, y.tagName = "";
              else if (L === "?")
                y.state = x.PROC_INST, y.procInstName = y.procInstBody = "";
              else {
                if (oe(y, "Unencoded <"), y.startTagPosition + 1 < y.position) {
                  var re = y.position - y.startTagPosition;
                  L = new Array(re).join(" ") + L;
                }
                y.textNode += "<" + L, y.state = x.TEXT;
              }
              continue;
            case x.SGML_DECL:
              if (y.sgmlDecl + L === "--") {
                y.state = x.COMMENT, y.comment = "", y.sgmlDecl = "";
                continue;
              }
              y.doctype && y.doctype !== !0 && y.sgmlDecl ? (y.state = x.DOCTYPE_DTD, y.doctype += "<!" + y.sgmlDecl + L, y.sgmlDecl = "") : p.test(y.sgmlDecl + L) ? (F(y, "onopencdata"), y.state = x.CDATA, y.sgmlDecl = "", y.cdata = "") : u.test(y.sgmlDecl + L) ? (y.state = x.DOCTYPE, (y.doctype || y.sawRoot) && oe(
                y,
                "Inappropriately located doctype declaration"
              ), y.doctype = "", y.sgmlDecl = "") : L === ">" ? (F(y, "onsgmldeclaration", y.sgmlDecl), y.sgmlDecl = "", y.state = x.TEXT) : (k(L) && (y.state = x.SGML_DECL_QUOTED), y.sgmlDecl += L);
              continue;
            case x.SGML_DECL_QUOTED:
              L === y.q && (y.state = x.SGML_DECL, y.q = ""), y.sgmlDecl += L;
              continue;
            case x.DOCTYPE:
              L === ">" ? (y.state = x.TEXT, F(y, "ondoctype", y.doctype), y.doctype = !0) : (y.doctype += L, L === "[" ? y.state = x.DOCTYPE_DTD : k(L) && (y.state = x.DOCTYPE_QUOTED, y.q = L));
              continue;
            case x.DOCTYPE_QUOTED:
              y.doctype += L, L === y.q && (y.q = "", y.state = x.DOCTYPE);
              continue;
            case x.DOCTYPE_DTD:
              L === "]" ? (y.doctype += L, y.state = x.DOCTYPE) : L === "<" ? (y.state = x.OPEN_WAKA, y.startTagPosition = y.position) : k(L) ? (y.doctype += L, y.state = x.DOCTYPE_DTD_QUOTED, y.q = L) : y.doctype += L;
              continue;
            case x.DOCTYPE_DTD_QUOTED:
              y.doctype += L, L === y.q && (y.state = x.DOCTYPE_DTD, y.q = "");
              continue;
            case x.COMMENT:
              L === "-" ? y.state = x.COMMENT_ENDING : y.comment += L;
              continue;
            case x.COMMENT_ENDING:
              L === "-" ? (y.state = x.COMMENT_ENDED, y.comment = X(y.opt, y.comment), y.comment && F(y, "oncomment", y.comment), y.comment = "") : (y.comment += "-" + L, y.state = x.COMMENT);
              continue;
            case x.COMMENT_ENDED:
              L !== ">" ? (oe(y, "Malformed comment"), y.comment += "--" + L, y.state = x.COMMENT) : y.doctype && y.doctype !== !0 ? y.state = x.DOCTYPE_DTD : y.state = x.TEXT;
              continue;
            case x.CDATA:
              for (var Z = D - 1; L && L !== "]"; )
                L = _e(v, D++), L && y.trackPosition && (y.position++, L === `
` ? (y.line++, y.column = 0) : y.column++);
              y.cdata += v.substring(Z, D - 1), L === "]" && (y.state = x.CDATA_ENDING);
              continue;
            case x.CDATA_ENDING:
              L === "]" ? y.state = x.CDATA_ENDING_2 : (y.cdata += "]" + L, y.state = x.CDATA);
              continue;
            case x.CDATA_ENDING_2:
              L === ">" ? (y.cdata && F(y, "oncdata", y.cdata), F(y, "onclosecdata"), y.cdata = "", y.state = x.TEXT) : L === "]" ? y.cdata += "]" : (y.cdata += "]]" + L, y.state = x.CDATA);
              continue;
            case x.PROC_INST:
              L === "?" ? y.state = x.PROC_INST_ENDING : A(L) ? y.state = x.PROC_INST_BODY : y.procInstName += L;
              continue;
            case x.PROC_INST_BODY:
              if (!y.procInstBody && A(L))
                continue;
              L === "?" ? y.state = x.PROC_INST_ENDING : y.procInstBody += L;
              continue;
            case x.PROC_INST_ENDING:
              if (L === ">") {
                const Ce = {
                  name: y.procInstName,
                  body: y.procInstBody
                };
                P(y, Ce), F(y, "onprocessinginstruction", Ce), y.procInstName = y.procInstBody = "", y.state = x.TEXT;
              } else
                y.procInstBody += "?" + L, y.state = x.PROC_INST_BODY;
              continue;
            case x.OPEN_TAG:
              I(b, L) ? y.tagName += L : (Ie(y), L === ">" ? xe(y) : L === "/" ? y.state = x.OPEN_TAG_SLASH : (A(L) || oe(y, "Invalid character in tag name"), y.state = x.ATTRIB));
              continue;
            case x.OPEN_TAG_SLASH:
              L === ">" ? (xe(y, !0), Ee(y)) : (oe(
                y,
                "Forward-slash in opening tag not followed by >"
              ), y.state = x.ATTRIB);
              continue;
            case x.ATTRIB:
              if (A(L))
                continue;
              L === ">" ? xe(y) : L === "/" ? y.state = x.OPEN_TAG_SLASH : I(f, L) ? (y.attribName = L, y.attribValue = "", y.state = x.ATTRIB_NAME) : oe(y, "Invalid attribute name");
              continue;
            case x.ATTRIB_NAME:
              L === "=" ? y.state = x.ATTRIB_VALUE : L === ">" ? (oe(y, "Attribute without value"), y.attribValue = y.attribName, ke(y), xe(y)) : A(L) ? y.state = x.ATTRIB_NAME_SAW_WHITE : I(b, L) ? y.attribName += L : oe(y, "Invalid attribute name");
              continue;
            case x.ATTRIB_NAME_SAW_WHITE:
              if (L === "=")
                y.state = x.ATTRIB_VALUE;
              else {
                if (A(L))
                  continue;
                oe(y, "Attribute without value"), y.tag.attributes[y.attribName] = "", y.attribValue = "", F(y, "onattribute", {
                  name: y.attribName,
                  value: ""
                }), y.attribName = "", L === ">" ? xe(y) : I(f, L) ? (y.attribName = L, y.state = x.ATTRIB_NAME) : (oe(y, "Invalid attribute name"), y.state = x.ATTRIB);
              }
              continue;
            case x.ATTRIB_VALUE:
              if (A(L))
                continue;
              k(L) ? (y.q = L, y.state = x.ATTRIB_VALUE_QUOTED) : (y.opt.unquotedAttributeValues || ie(y, "Unquoted attribute value"), y.state = x.ATTRIB_VALUE_UNQUOTED, y.attribValue = L);
              continue;
            case x.ATTRIB_VALUE_QUOTED:
              if (L !== y.q) {
                L === "&" ? y.state = x.ATTRIB_VALUE_ENTITY_Q : y.attribValue += L;
                continue;
              }
              ke(y), y.q = "", y.state = x.ATTRIB_VALUE_CLOSED;
              continue;
            case x.ATTRIB_VALUE_CLOSED:
              A(L) ? y.state = x.ATTRIB : L === ">" ? xe(y) : L === "/" ? y.state = x.OPEN_TAG_SLASH : I(f, L) ? (oe(y, "No whitespace between attributes"), y.attribName = L, y.attribValue = "", y.state = x.ATTRIB_NAME) : oe(y, "Invalid attribute name");
              continue;
            case x.ATTRIB_VALUE_UNQUOTED:
              if (!M(L)) {
                L === "&" ? y.state = x.ATTRIB_VALUE_ENTITY_U : y.attribValue += L;
                continue;
              }
              ke(y), L === ">" ? xe(y) : y.state = x.ATTRIB;
              continue;
            case x.CLOSE_TAG:
              if (y.tagName)
                L === ">" ? Ee(y) : I(b, L) ? y.tagName += L : y.script ? (y.script += "</" + y.tagName + L, y.tagName = "", y.state = x.SCRIPT) : (A(L) || oe(y, "Invalid tagname in closing tag"), y.state = x.CLOSE_TAG_SAW_WHITE);
              else {
                if (A(L))
                  continue;
                S(f, L) ? y.script ? (y.script += "</" + L, y.state = x.SCRIPT) : oe(y, "Invalid tagname in closing tag.") : y.tagName = L;
              }
              continue;
            case x.CLOSE_TAG_SAW_WHITE:
              if (A(L))
                continue;
              L === ">" ? Ee(y) : oe(y, "Invalid characters in closing tag");
              continue;
            case x.TEXT_ENTITY:
            case x.ATTRIB_VALUE_ENTITY_Q:
            case x.ATTRIB_VALUE_ENTITY_U:
              var pe, ue;
              switch (y.state) {
                case x.TEXT_ENTITY:
                  pe = x.TEXT, ue = "textNode";
                  break;
                case x.ATTRIB_VALUE_ENTITY_Q:
                  pe = x.ATTRIB_VALUE_QUOTED, ue = "attribValue";
                  break;
                case x.ATTRIB_VALUE_ENTITY_U:
                  pe = x.ATTRIB_VALUE_UNQUOTED, ue = "attribValue";
                  break;
              }
              if (L === ";") {
                var ae = at(y);
                y.opt.unparsedEntities && !Object.values(e.XML_ENTITIES).includes(ae) ? ((y.entityCount += 1) > y.opt.maxEntityCount && ie(
                  y,
                  "Parsed entity count exceeds max entity count"
                ), (y.entityDepth += 1) > y.opt.maxEntityDepth && ie(
                  y,
                  "Parsed entity depth exceeds max entity depth"
                ), y.entity = "", y.state = pe, y.write(ae), y.entityDepth -= 1) : (y[ue] += ae, y.entity = "", y.state = pe);
              } else I(y.entity.length ? N : _, L) ? y.entity += L : (oe(y, "Invalid character in entity name"), y[ue] += "&" + y.entity + L, y.entity = "", y.state = pe);
              continue;
            default:
              throw new Error(y, "Unknown state: " + y.state);
          }
        return y.position >= y.bufferCheckPosition && r(y), y;
      }
      String.fromCodePoint || (function() {
        var v = String.fromCharCode, y = Math.floor, D = function() {
          var L = 16384, re = [], Z, pe, ue = -1, ae = arguments.length;
          if (!ae)
            return "";
          for (var Ce = ""; ++ue < ae; ) {
            var me = Number(arguments[ue]);
            if (!isFinite(me) || // `NaN`, `+Infinity`, or `-Infinity`
            me < 0 || // not a valid Unicode code point
            me > 1114111 || // not a valid Unicode code point
            y(me) !== me)
              throw RangeError("Invalid code point: " + me);
            me <= 65535 ? re.push(me) : (me -= 65536, Z = (me >> 10) + 55296, pe = me % 1024 + 56320, re.push(Z, pe)), (ue + 1 === ae || re.length > L) && (Ce += v.apply(null, re), re.length = 0);
          }
          return Ce;
        };
        Object.defineProperty ? Object.defineProperty(String, "fromCodePoint", {
          value: D,
          configurable: !0,
          writable: !0
        }) : String.fromCodePoint = D;
      })();
    })(t);
  })(Vt)), Vt;
}
var Gt, vn;
function mr() {
  if (vn) return Gt;
  vn = 1;
  var t = hr().parser;
  function e(n) {
    var s = [], r = [], a = s, l;
    return l = t(!0), l.ontext = function(i) {
      i.trim() !== "" && a.push(i);
    }, l.onopentag = function(i) {
      var d;
      d = [i.name, i.attributes], r.push(a), a.push(d), a = d;
    }, l.onclosetag = function() {
      a = r.pop();
    }, l.write(n).close(), s[0];
  }
  return Gt = e, Gt;
}
var Ft, En;
function gr() {
  if (En) return Ft;
  En = 1;
  function t(e, n) {
    var s = function() {
    }, r = s, a = s;
    function l() {
      this._skip = !0;
    }
    function i() {
      this._remove = !0;
    }
    function d(g) {
      this._name = g;
    }
    function o(g) {
      this._replace = g;
    }
    function c(g, p) {
      var u, m = { attr: {}, full: g }, h = {
        name: d,
        skip: l,
        // break: breakFn,
        remove: i,
        replace: o,
        _name: void 0,
        _skip: !1,
        // _break: false,
        _remove: !1,
        _replace: void 0
      }, E = !0, f, b, _;
      if (g !== void 0 && g !== null && g !== !0 && g !== !1)
        switch (u = Object.prototype.toString.call(g), u) {
          case "[object String]":
          case "[object Number]":
            return;
          case "[object Array]":
            if (g.some(function(N, A) {
              if (A === 0)
                return m.name = N, !1;
              if (A === 1)
                return Object.prototype.toString.call(N) === "[object Object]" && (E = !1, m.attr = N), !0;
            }), r.call(h, m, p), h._name && (g[0] = h._name), h._replace)
              return h._replace;
            if (h._remove)
              return null;
            if (!h._skip) {
              for (f = 0, b = g.length; f < b; ) {
                if (f > 1 || f === 1 && E) {
                  if (_ = c(g[f], m), _ === null) {
                    g.splice(f, 1), b -= 1;
                    continue;
                  }
                  _ && (g[f] = _);
                }
                f += 1;
              }
              if (a.call(h, m, p), h._name && (g[0] = h._name), h._replace)
                return h._replace;
              if (h._remove)
                return null;
            }
        }
    }
    n && (n.enter && (r = n.enter), n.leave && (a = n.leave)), c(e, void 0);
  }
  return Ft = t, Ft;
}
var Qt, Sn;
function br() {
  if (Sn) return Qt;
  Sn = 1;
  const t = mr(), e = gr(), n = (r) => String(r).replace(/[&<>"']/g, (a) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[a]);
  function s(r) {
    const [a, ...l] = r, i = l[0] && typeof l[0] == "object" && !Array.isArray(l[0]) ? l.shift() : {}, d = "<" + a + Object.entries(i).map(([o, c]) => " " + o + '="' + n(c) + '"').join("");
    return l.length ? d + ">" + l.map((o) => Array.isArray(o) ? s(o) : n(o)).join("") + "</" + a + ">" : d + "/>";
  }
  return Qt = { parse: t, p: t, traverse: e, t: e, stringify: s, s }, Qt;
}
br();
const Lt = (t) => Math.round(Number(t) * 1e3) / 1e3, Je = (t) => Lt(t.x) + "," + Lt(t.y), Ue = (t, e) => Math.abs(t - e) < 2e-3, Nn = (t, e, n) => t >= Math.min(e, n) - 2e-3 && t <= Math.max(e, n) + 2e-3, pt = (t, e) => Ue(e.a.x, e.b.x) ? Ue(t.x, e.a.x) && Nn(t.y, e.a.y, e.b.y) : Ue(t.y, e.a.y) && Nn(t.x, e.a.x, e.b.x), kn = (t, e) => Math.abs(t.x - e.x) + Math.abs(t.y - e.y);
function Gn(t, e = [], n = [], { partial: s = !1, keepBreaks: r = !1 } = {}) {
  const a = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Set(), i = /* @__PURE__ */ new Set(), d = (M) => {
    const I = { x: Lt(M.x), y: Lt(M.y) };
    return a.set(Je(I), I), Je(I);
  };
  for (const M of t)
    d(M.a), d(M.b);
  const o = e.map(d);
  for (const M of n)
    l.add(d(M.a)), l.add(d(M.b)), i.add([Je(M.a), Je(M.b)].sort().join("|"));
  for (let M = 0; M < t.length; M++) for (let I = M + 1; I < t.length; I++) {
    const S = t[M], x = t[I], V = Ue(S.a.x, S.b.x), $ = Ue(x.a.x, x.b.x);
    if (V === $) continue;
    const K = V ? S : x, Y = V ? x : S, ee = { x: K.a.x, y: Y.a.y };
    pt(ee, K) && pt(ee, Y) && d(ee);
  }
  const c = /* @__PURE__ */ new Map();
  for (const M of t) {
    const I = [...a.values()].filter((S) => pt(S, M)).sort((S, x) => S.x - x.x || S.y - x.y);
    for (let S = 1; S < I.length; S++) {
      const x = Je(I[S - 1]), V = Je(I[S]);
      x !== V && c.set([x, V].sort().join("|"), { a: x, b: V, length: kn(I[S - 1], I[S]) });
    }
  }
  const g = new Map([...a.keys()].map((M) => [M, M])), p = (M) => {
    let I = M;
    for (; g.get(I) !== I; ) I = g.get(I);
    for (; M !== I; ) {
      const S = g.get(M);
      g.set(M, I), M = S;
    }
    return I;
  }, u = (M) => i.has([M.a, M.b].sort().join("|")) || n.some((I) => pt(a.get(M.a), I) && pt(a.get(M.b), I)), m = [...c.entries()].sort(([M, I], [S, x]) => Number(u(x)) - Number(u(I)) || I.length - x.length || M.localeCompare(S)), h = new Map([...a.keys()].map((M) => [M, /* @__PURE__ */ new Set()]));
  let E = 0;
  for (const [, M] of m) {
    const I = p(M.a), S = p(M.b);
    if (I === S) {
      E++;
      continue;
    }
    g.set(I, S), h.get(M.a).add(M.b), h.get(M.b).add(M.a);
  }
  if (!s && o.length > 1 && o.some((M) => p(M) !== p(o[0]))) throw Error("Geometric net cleanup found disconnected terminals.");
  const f = /* @__PURE__ */ new Set([...o, ...l]), b = [...h].filter(([M, I]) => I.size === 1 && !f.has(M)).map(([M]) => M);
  let _ = 0;
  for (; b.length; ) {
    const M = b.pop();
    if (f.has(M) || h.get(M).size !== 1) continue;
    const I = [...h.get(M)][0];
    h.get(M).clear(), h.get(I).delete(M), _++, h.get(I).size === 1 && !f.has(I) && b.push(I);
  }
  for (const [M, I] of h) if (!r && I.size === 2 && !f.has(M)) {
    const [S, x] = [...I], V = a.get(S), $ = a.get(M), K = a.get(x);
    (Ue(V.x, $.x) && Ue($.x, K.x) || Ue(V.y, $.y) && Ue($.y, K.y)) && (h.get(S).delete(M), h.get(x).delete(M), h.get(S).add(x), h.get(x).add(S), I.clear());
  }
  const N = [], A = /* @__PURE__ */ new Set();
  for (const [M, I] of h) for (const S of I) {
    const x = [M, S].sort().join("|");
    A.has(x) || (A.add(x), N.push({ a: a.get(M), b: a.get(S) }));
  }
  const k = new Set(o);
  return { segments: N, junctions: [...h].filter(([M, I]) => I.size >= 3 || I.size >= 2 && k.has(M)).map(([M]) => a.get(M)), cyclesRemoved: E, leavesRemoved: _, wireLength: N.reduce((M, I) => M + kn(I.a, I.b), 0) };
}
const yr = "http://www.w3.org/2000/svg", zt = (t) => /(?:^|[_./-])(?:unused|n[./]?c|no[_-]?connect|unconnected|dnp)\d*(?:$|[_./-])/i.test(t || ""), Qe = (t, e) => t + "." + e, Pe = (t) => {
  t.setAttribute("data-view-hidden", ""), t.setAttribute("display", "none");
}, _n = (t, e, n) => {
  const s = document.createElementNS(yr, "path");
  return s.setAttribute("d", e), s.dataset.viewSymbol = n, s.setAttribute("stroke-width", "1.6"), t.append(s), s;
}, Cn = ["Off", "Transistors", "Names", "Values", "Pins"];
function wr(t, e) {
  return e.classList.contains("ref") ? ["Q", "M", "J", "Z"].includes(t?.kind) ? 1 : 2 : e.hasAttribute("data-layout-label") && t && !t.synthetic ? 3 : 4;
}
function Yt(t) {
  return ["V", "I"].includes(t.kind) ? /\b(?:AC|SINE?|PULSE|PWL|EXP|SFFM|AM|TRNOISE|WAVEFILE|WAVE|RAND|NOISE)\b/i.test(t.value) ? "port" : "rail" : null;
}
function xr(t, { bulk: e, sources: n, unused: s }) {
  const r = /* @__PURE__ */ new Set(), a = /* @__PURE__ */ new Set(), l = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Set();
  if (e && n && s) return { parts: r, pins: a, replacements: l, affected: i };
  const d = new Set(t.components.flatMap((o) => [...o.controlSources || [], ...o.coupledInductors || []]));
  for (const o of t.components) for (const c of o.value.matchAll(/\bI[x]?\(([^)]+)\)/gi)) d.add(c[1]);
  for (const o of t.components) {
    if (o.block) continue;
    const c = Object.entries(o.terminals), g = o.layoutLabel || o.name, p = zt(g) || /^[a-z](?:unused|nc|dnp)\d*$/i.test(g), u = c.length && c.every(([, m]) => m !== "0" && t.nodes[m].terminals.length === 1) && !d.has(o.name);
    !s && (p || u) && r.add(o.name), !n && Yt(o) && l.set(o.name, Yt(o));
    for (const [m, [h, E]] of c.entries()) {
      const f = t.nodes[E], b = o.kind === "A" && Ln[o.value.split(/\s+/)[0].toUpperCase()], _ = zt(o.pinLabels?.[m]) || zt(f.displayName.split("/").at(-1)), N = b && !Object.hasOwn(b, m + 1);
      (r.has(o.name) || !e && o.kind === "M" && h === "B" || !s && (N || _) || l.has(o.name) && E === "0") && (a.add(Qe(o.name, h)), i.add(E));
    }
    !s && c.length && c.every(([m]) => a.has(Qe(o.name, m))) && r.add(o.name);
  }
  if (!e) for (const o of t.components) {
    if (!["V", "I", "PORT"].includes(o.kind) || d.has(o.name)) continue;
    const c = Object.values(o.terminals).filter((g) => g !== "0");
    if (!(!c.length || !c.every((g) => i.has(g) && t.nodes[g].terminals.every((p) => p.component === o.name || a.has(Qe(p.component, p.pin)))))) {
      r.add(o.name);
      for (const [g, p] of Object.entries(o.terminals))
        a.add(Qe(o.name, g)), i.add(p);
    }
  }
  return { parts: r, pins: a, replacements: l, affected: i };
}
function vr(t, e, n, s, r, a) {
  for (const o of t.querySelectorAll("path,circle,rect,polygon,line,polyline")) o.hasAttribute("data-editor-body-hit") || Pe(o);
  const l = s.filter((o) => !r.pins.has(Qe(e.name, o.pin))), i = [];
  for (const o of l) {
    const c = o.x, g = o.y, p = a.nodes[e.terminals[o.pin]].displayName.split("/").at(-1);
    i.push((l.length > 1 ? o.pin + " " : "") + p), n === "rail" ? _n(t, "M" + (c - 16) + " " + g + "h32", n) : _n(t, "M0 0 L-6 -5 H-16 V5 H-6 Z", n).setAttribute("transform", "translate(" + c + " " + g + ") rotate(" + ({ NORTH: -90, SOUTH: 90, WEST: 180, EAST: 0 }[o.side] || 0) + ")");
  }
  const d = t.querySelector("text.ref");
  d && (d.textContent = i.join(" / ")), l.length === 1 && (t.dataset.viewAnchor = JSON.stringify(Un(l[0], n)));
}
function Er(t, e, n, s) {
  if (!e.affected.size) return;
  const r = new Map([...t.querySelectorAll("[data-editor-wire]")].map((a) => [a.dataset.editorWire, a]));
  for (const a of e.affected) {
    const l = n.nodes[a], i = s.filter((p) => p.bit === l.bit && !e.pins.has(p.id)), d = [...t.children].filter((p) => p.dataset.net === a), o = d.filter((p) => p.localName === "line").map((p) => ({ a: { x: +p.getAttribute("x1"), y: +p.getAttribute("y1") }, b: { x: +p.getAttribute("x2"), y: +p.getAttribute("y2") }, e: p })), c = Gn(o, i, [], { partial: !0, keepBreaks: !0 });
    for (const p of d) p.localName === "circle" && !c.junctions.some((u) => u.x === +p.getAttribute("cx") && u.y === +p.getAttribute("cy")) && Pe(p);
    for (const p of o) {
      const u = r.get(p.e.dataset.segmentIndex), m = c.segments.filter((E) => ve(E.a, p) && ve(E.b, p)), h = (E) => Math.abs(E.a.x - E.b.x) + Math.abs(E.a.y - E.b.y);
      if (!(Math.abs(m.reduce((E, f) => E + h(f), 0) - h(p)) < 1e-3))
        for (const E of [p.e, u].filter(Boolean)) {
          for (const { a: f, b } of m) {
            const _ = E.cloneNode(!0);
            _.dataset.viewSymbol = "branch", _.setAttribute("x1", f.x), _.setAttribute("y1", f.y), _.setAttribute("x2", b.x), _.setAttribute("y2", b.y), E.before(_);
          }
          Pe(E);
        }
    }
    const g = [...t.querySelectorAll("[data-air-net]")].filter((p) => +p.dataset.airNet === l.bit);
    if (g.length) {
      g.forEach(Pe);
      const p = new wt({
        components: i.map((u) => ({ id: u.owner, ports: [u] })),
        segments: c.segments.map((u) => ({ ...u, bit: l.bit }))
      });
      for (const { a: u, b: m } of p.airwires()) {
        const h = g[0].cloneNode(!1);
        h.removeAttribute("display"), h.removeAttribute("data-view-hidden"), Object.assign(h.dataset, { viewSymbol: "flywire", fromPin: u.id || "", toPin: m.id || "", fromOwner: u.owner || "", toOwner: m.owner || "" }), h.setAttribute("x1", u.x), h.setAttribute("y1", u.y), h.setAttribute("x2", m.x), h.setAttribute("y2", m.y), g[0].parentNode.append(h);
      }
    }
    if (a === "0" && !i.some((p) => !p.decoration)) for (const p of i) p.decoration && (Pe(t.getElementById("cell_" + p.owner)), e.pins.add(p.id));
  }
}
function Sr(t, e, n, s) {
  for (const o of t.querySelectorAll("[data-mos-shaft]")) o.setAttribute("d", n.bulk ? "M38,55 H58" : "M38,70 H55");
  for (const o of t.querySelectorAll("[data-mos-arrow]"))
    o.dataset.originalArrow || (o.dataset.originalArrow = o.getAttribute("d")), o.setAttribute("d", n.bulk ? o.dataset.originalArrow : o.dataset.mosArrow === "p" ? "M46,68 L39,70 46,72 Z" : "M47,68 L54,70 47,72 Z");
  for (const o of t.querySelectorAll("[data-view-anchor]")) o.removeAttribute("data-view-anchor");
  for (const o of t.querySelectorAll("[data-view-symbol]")) o.remove();
  for (const o of t.querySelectorAll("[data-view-hidden]"))
    o.removeAttribute("display"), o.removeAttribute("data-view-hidden");
  for (const o of t.querySelectorAll("[data-source-ref]"))
    o.textContent = o.dataset.sourceRef, o.removeAttribute("data-source-ref");
  const r = new Map(e.components.map((o) => [o.name, o])), a = xr(e, n), l = [], i = new Set(s.filter((o) => o.hidden).map((o) => o.id)), d = t.querySelector("style");
  if (d && (d.textContent = d.textContent.replace(/font-family:[^;]+;/, "font-family:'" + n.font + "',Arial,sans-serif;").replace(/font-size:[\d.]+px/, "font-size:" + n.fontSize + "px").replace(/\.pin-label\s*\{font-size:[\d.]+px/, ".pin-label{font-size:" + Math.max(8, n.fontSize - 2) + "px")), a.affected.size || a.replacements.size) {
    for (const o of t.querySelectorAll('g[id^="cell_"]')) {
      const c = o.id.slice(5), g = r.get(c), p = [];
      a.parts.has(c) && Pe(o);
      for (const u of o.querySelectorAll("g")) {
        const m = u.getAttribute("s:pid");
        if (!m) continue;
        const h = Qe(c, m), E = e.nodes[g ? g.terminals[m] : "0"]?.bit, b = new DOMPoint(+u.getAttribute("s:x"), +u.getAttribute("s:y")).matrixTransform(o.getCTM().inverse().multiply(u.parentNode.getCTM())), _ = b.matrixTransform(t.getCTM().inverse().multiply(o.getCTM()));
        l.push({ id: h, owner: c, pin: m, bit: E, x: Math.round(_.x * 1e3) / 1e3, y: Math.round(_.y * 1e3) / 1e3, decoration: !g });
        const N = +o.getAttribute("s:width"), A = +o.getAttribute("s:height");
        p.push({ pin: m, x: b.x, y: b.y, side: b.x < 0.01 ? "WEST" : b.x > N - 0.01 ? "EAST" : b.y < A / 2 ? "NORTH" : "SOUTH" }), a.pins.has(h) && Pe(u);
      }
      for (const u of o.querySelectorAll("[data-pin-lead],[data-grid-pin-label]"))
        a.pins.has(Qe(c, u.dataset.pinLead || u.dataset.gridPinLabel)) && Pe(u);
      if (a.replacements.has(c) && !a.parts.has(c)) {
        const u = o.querySelector("text.ref");
        u && (u.dataset.sourceRef = u.textContent), vr(o, g, a.replacements.get(c), p, a, e);
      }
    }
    Er(t, a, e, l);
    for (const o of t.querySelectorAll("[data-editor-pin]")) a.pins.has(o.dataset.editorPin) && Pe(o);
  }
  for (const { node: o, owner: c, id: g } of Dt(t)) {
    const p = r.get(c);
    (i.has(g) || !(p?.block && o.hasAttribute("data-grid-pin-label")) && n.verbosity < wr(p, o) || o.classList.contains("pin-label") && !o.hasAttribute("data-layout-label") && a.pins.has(Qe(c, o.textContent))) && Pe(o);
  }
}
const Fn = ["rectangle", "rounded", "circle", "triangle"], Qn = [1, 0, 0, 1, 0, 0];
function Bt(t, e) {
  if (!e.blockShape) {
    if (e.blockPins !== void 0) throw Error("Invalid block pin layout.");
    return t;
  }
  const n = !!e.editorMatrix?.[1], s = n ? e.height : e.width, r = n ? e.width : e.height;
  if (!t.isBlock || !Fn.includes(e.blockShape) || [s, r].some((l) => l < 48 || l > 8192 || l % 4)) throw Error("Invalid block shape or size.");
  if (e.blockPins !== void 0) {
    const l = e.blockPins;
    if (!Array.isArray(l) || l.length !== t.ports.length) throw Error("Invalid block pin count.");
    const i = /* @__PURE__ */ new Set(), d = t.ports.map((o) => {
      const c = l.find((E) => E?.pin === o.pin);
      if (!c) throw Error("Missing block pin " + o.pin);
      const { x: g, y: p, side: u } = c, m = g + "," + p;
      if (!(u === "WEST" && g === 0 || u === "EAST" && g === s ? p > 0 && p < r : (u === "NORTH" && p === 0 || u === "SOUTH" && p === r) && g > 0 && g < s) || ![g, p].every((E) => Number.isInteger(E) && E % 4 === 0) || i.has(m)) throw Error("Invalid or occupied block pin position.");
      return i.add(m), { ...o, side: u, x: t.x + g, y: t.y + p };
    });
    return { ...t, width: s, height: r, ports: d, blockShape: e.blockShape, blockPins: structuredClone(l) };
  }
  const a = t.ports.map((l) => ({ ...l }));
  for (const l of ["NORTH", "SOUTH", "WEST", "EAST"]) {
    const i = l === "WEST" || l === "EAST", d = i ? "y" : "x", o = i ? r : s, c = a.filter((g) => g.side === l).sort((g, p) => g[d] - p[d]);
    if (o < Math.min(i ? t.height : t.width, 16 * (c.length + 1))) throw Error("Block too small for its pins.");
    c.forEach((g, p) => {
      o !== (i ? t.height : t.width) && (g[d] = t[d] + 4 * Math.round(o * (p + 1) / (c.length + 1) / 4)), i ? g.x = t.x + (l === "WEST" ? 0 : s) : g.y = t.y + (l === "NORTH" ? 0 : r);
    });
  }
  return { ...t, width: s, height: r, ports: a, blockShape: e.blockShape };
}
function Nr(t, e, n) {
  const s = (l) => n === void 0 || l.pin === n, r = t.pins().filter((l) => l.owner !== e.id || !s(l)), a = /* @__PURE__ */ new Map();
  for (const l of t.connectivity()) {
    const i = e.ports.filter((m) => s(m) && m.bit === l.bit);
    if (!i.length) continue;
    const d = (m, h) => m.x === h.x && m.y === h.y, o = (m) => m.x + "," + m.y, c = [], g = /* @__PURE__ */ new Map();
    for (const m of l.segments) {
      const h = l.points.filter((E) => ve(E, m)).sort((E, f) => E.x - f.x || E.y - f.y);
      for (let E = 1; E < h.length; E++) {
        const f = h[E - 1], b = h[E], _ = { a: f, b, bit: m.bit, original: m };
        c.push(_);
        for (const N of [f, b])
          g.has(o(N)) || g.set(o(N), []), g.get(o(N)).push(_);
      }
    }
    const p = /* @__PURE__ */ new Set(), u = /* @__PURE__ */ new Set();
    for (const m of i) {
      let h = m, E;
      for (; !r.some((f) => f.bit === l.bit && d(f, h)); ) {
        const f = (g.get(o(h)) || []).filter((_) => _ !== E);
        if (f.length !== 1) break;
        const b = f[0];
        if (E && E.a.x === E.b.x != (b.a.x === b.b.x)) break;
        p.add(b), u.add(b.original), E = b, h = d(b.a, h) ? b.b : b.a;
      }
    }
    for (const m of u) a.set(m, []);
    for (const m of c) if (u.has(m.original) && !p.has(m)) {
      const { a: h, b: E, bit: f } = m;
      a.get(m.original).push({ a: { x: h.x, y: h.y }, b: { x: E.x, y: E.y }, bit: f });
    }
  }
  return t.segments.flatMap((l) => a.get(l) ?? [l]);
}
function zn(t, e, n) {
  const s = (i, d, o) => Math.max(d + n, Math.min(d + o - n, Math.round(i / n) * n)), r = s(e.x, t.x, t.width), a = s(e.y, t.y, t.height), l = (i) => (e.x - i.x) ** 2 + (e.y - i.y) ** 2;
  return [
    { x: t.x, y: a, side: "WEST" },
    { x: t.x + t.width, y: a, side: "EAST" },
    { x: r, y: t.y, side: "NORTH" },
    { x: r, y: t.y + t.height, side: "SOUTH" }
  ].sort((i, d) => l(i) - l(d))[0];
}
const St = { WEST: [-1, 0], EAST: [1, 0], NORTH: [0, -1], SOUTH: [0, 1] };
function kr(t, e, n, s, r) {
  const a = t.components.find((f) => f.id === n), l = a?.ports.find((f) => f.pin === s);
  if (!e?.isBlock || !l) throw Error("Unknown subcircuit pin.");
  const i = zn(a, r, t.step);
  if (l.x === i.x && l.y === i.y) return !1;
  const [d, o, c, g, p, u] = a.editorMatrix || Qn, m = a.ports.map((f) => f === l ? { ...f, ...i } : f), h = m.map((f) => {
    const b = f.x - a.x - p, _ = f.y - a.y - u, [N, A] = St[f.side], k = Object.keys(St).find((M) => St[M][0] === d * N + o * A && St[M][1] === c * N + g * A);
    return { pin: f.pin, side: k, x: d * b + o * _, y: c * b + g * _ };
  }), E = { ...a, ports: m, blockPins: h, blockShape: a.blockShape || "rounded" };
  return Bt(e, E), Hn(t, a, E, s);
}
function _r(t, e, n, s, r) {
  const a = t.components.find((m) => m.id === n);
  if (!a || !e?.isBlock) throw Error("Select a subcircuit.");
  if ((a.blockShape || "rounded") === r && ["x", "y", "width", "height"].every((m) => s[m] === void 0 || a[m] === s[m])) return !1;
  const l = { ...a, ...s, blockShape: r };
  if (a.blockPins) {
    const m = !!a.editorMatrix?.[1], h = (E, f) => Math.max(4, Math.min(l[f] - 4, 4 * Math.round(E * l[f] / a[f] / 4)));
    l.blockPins = a.blockPins.map((E) => {
      const f = m ? "height" : "width", b = m ? "width" : "height";
      return {
        ...E,
        x: E.side === "WEST" ? 0 : E.side === "EAST" ? l[f] : h(E.x, f),
        y: E.side === "NORTH" ? 0 : E.side === "SOUTH" ? l[b] : h(E.y, b)
      };
    });
  }
  const i = Bt(e, l), [d, o, c, g] = a.editorMatrix || Qn, p = d < 0 || c < 0 ? l.width : 0, u = o < 0 || g < 0 ? l.height : 0;
  return a.editorMatrix && (l.editorMatrix = [d, o, c, g, p, u]), l.ports = i.ports.map((m) => {
    const h = m.x - e.x, E = m.y - e.y;
    return { ...m, x: l.x + d * h + c * E + p, y: l.y + o * h + g * E + u, side: a.ports.find((f) => f.pin === m.pin).side };
  }), Hn(t, a, l);
}
function Hn(t, e, n, s) {
  const r = t.components.map((i) => i === e ? n : i), a = Nr(t, e, s), l = new wt({ components: r, segments: a }, { step: t.step, compact: t.compact });
  if (l.overlaps(l.components.find((i) => i.id === n.id)) || ot(l.boxes(), t.manualGroups) || a.some((i) => !l.validSegment(i, i.bit)) || n.ports.some((i) => !l.onGrid(i) || l.pins().some((d) => d.bit !== i.bit && d.x === i.x && d.y === i.y)))
    throw Error("Symbol change blocked by a component, group or wire.");
  return t.remember(), t.components = r, t.segments = a, !0;
}
const Cr = "http://www.w3.org/2000/svg";
function Fe(t, e) {
  const n = document.createElementNS(Cr, t);
  for (const [s, r] of Object.entries(e)) n.setAttribute(s, r);
  return n;
}
const Ar = ['<rect x="3" y="4" width="18" height="16"/>', '<rect x="3" y="4" width="18" height="16" rx="5"/>', '<circle cx="12" cy="12" r="9"/>', '<path d="M5 3 21 12 5 21Z"/>'];
function Mr(t, e) {
  if (!e.blockShape) return;
  const n = e.width, s = e.height, r = n / 2, a = s / 2, l = r - 4, i = a - 4, [d, o] = e.editorMatrix || [1, 0], c = e.blockShape === "triangle", g = e.blockShape === "circle", p = Math.min(l, i), u = [[1, 0], [-1, 1], [-1, -1]].map(([E, f]) => [r + l * (d * E - o * f), a + i * (o * E + d * f)]), m = c ? Fe("polygon", { points: u.map((E) => E.join(",")).join(" ") }) : g ? Fe("circle", { cx: r, cy: a, r: p }) : Fe("rect", { x: 4, y: 4, width: n - 8, height: s - 8, rx: e.blockShape === "rounded" ? 8 : 0 });
  m.setAttribute("class", "subckt-body"), t.querySelector(".subckt-body")?.remove(), t.prepend(m);
  const h = [...t.querySelectorAll("g")].filter((E) => E.hasAttribute("s:pid"));
  for (const E of e.ports) {
    const f = E.x - e.x, b = E.y - e.y, _ = f - r, N = b - a, A = _ / l, k = N / i, M = g ? p / Math.hypot(_, N) : c ? 1 / Math.max(-d * A - o * k, d * A + o * k + 2 * Math.abs(-o * A + d * k)) : 0, I = M ? r + M * _ : Math.max(4, Math.min(n - 4, f)), S = M ? a + M * N : Math.max(4, Math.min(s - 4, b)), x = h.find((K) => K.getAttribute("s:pid") === E.pin), V = t.querySelector('[data-pin-lead="' + CSS.escape(E.pin) + '"]'), $ = t.querySelector('[data-grid-pin-label="' + CSS.escape(E.pin) + '"]');
    if (x.setAttribute("s:x", f), x.setAttribute("s:y", b), x.setAttribute("s:position", { WEST: "left", EAST: "right", NORTH: "top", SOUTH: "bottom" }[E.side]), V.setAttribute("d", "M" + f + " " + b + " L" + I + " " + S), V.setAttribute("data-inner-x", I), V.setAttribute("data-inner-y", S), m.after(V), t.append(x), $) {
      $.style.paintOrder = "stroke", $.style.stroke = "#fff", $.style.strokeWidth = "2.5px";
      const K = E.side === "WEST", Y = E.side === "EAST";
      $.setAttribute("x", K ? 10 : Y ? n - 10 : f), $.setAttribute("y", K || Y ? b - 4 : E.side === "NORTH" ? 17 : s - 9), $.setAttribute("text-anchor", K ? "start" : Y ? "end" : "middle");
    }
  }
}
function Or(t, e, n, s, r, a) {
  const l = document.createElement("div");
  l.id = "spice-shape-menu", l.setAttribute("role", "toolbar"), l.setAttribute("aria-label", "Block shape"), l.hidden = !0, e("app").append(l);
  let i = null;
  const d = () => {
    l.hidden = !0;
  };
  function o(f, b) {
    const { scene: _, n: N, base: A } = n();
    if (d(), !!N) {
      try {
        _r(_, A, N.id, f, b) && a("Symbol updated. Detached pin connections are shown as flywires.");
      } catch (k) {
        a(k.message, { severity: "warning" });
      }
      r();
    }
  }
  Fn.forEach((f, b) => {
    const _ = document.createElement("button");
    _.type = "button", _.dataset.shape = f, _.title = ["Rectangle", "Rounded rectangle", "Circle", "Triangle"][b], _.setAttribute("aria-label", _.title), _.className = "spice-icon-button", _.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round">' + Ar[b] + "</svg>", _.onclick = () => {
      o({}, f), t.focus({ preventScroll: !0 });
    }, l.append(_);
  });
  function c() {
    d(), i = null, delete t.dataset.isolating;
  }
  function g() {
    c();
    const { svg: f, n: b, active: _ } = n();
    if (!f) return;
    for (const k of f.querySelectorAll("[data-block-active]")) k.removeAttribute("data-block-active");
    if (!_ || !b) return;
    t.dataset.isolating = "true", f.getElementById("cell_" + b.id).dataset.blockActive = "true";
    const N = Fe("g", { "data-editor-overlay": "true", "data-block-handles": "true", fill: "white", stroke: "#36775b" });
    N.append(Fe("rect", { x: b.x, y: b.y, width: b.width, height: b.height, fill: "none", "stroke-dasharray": "4 3", "vector-effect": "non-scaling-stroke" }));
    const A = 10 / Math.hypot(f.getScreenCTM().a, f.getScreenCTM().b);
    for (const k of ["nw", "n", "ne", "e", "se", "s", "sw", "w"]) {
      const M = b.x + b.width * (k.includes("w") ? 0 : k.includes("e") ? 1 : 0.5), I = b.y + b.height * (k.includes("n") ? 0 : k.includes("s") ? 1 : 0.5);
      N.append(Fe("rect", { x: M - A / 2, y: I - A / 2, width: A, height: A, "data-resize": k, "vector-effect": "non-scaling-stroke", style: "cursor:" + k + "-resize", "pointer-events": "all" }));
    }
    for (const k of N.querySelectorAll("[data-resize]")) {
      const M = k.dataset.resize;
      if (M.length !== 1) continue;
      const I = +k.getAttribute("x") + A / 2, S = +k.getAttribute("y") + A / 2;
      b.ports.some((x) => Math.hypot(x.x - I, x.y - S) < A * 1.4) && (k.dataset.offset = M, k.setAttribute("transform", p(M, A)));
    }
    for (const k of b.ports) {
      const M = Fe("circle", {
        cx: k.x,
        cy: k.y,
        r: A * 0.55,
        "data-block-pin": k.pin,
        fill: "#36775b",
        stroke: "white",
        "stroke-width": 1.5,
        "vector-effect": "non-scaling-stroke",
        style: "cursor:grab",
        "pointer-events": "all"
      }), I = Fe("title", {});
      I.textContent = "Drag pin " + (f.getElementById("cell_" + b.id).querySelector('[data-grid-pin-label="' + CSS.escape(k.pin) + '"]')?.textContent || k.pin), M.append(I), N.append(M);
    }
    f.append(N);
  }
  const p = (f, b) => "translate(" + (f === "w" ? -1 : f === "e" ? 1 : 0) * b * 1.5 + " " + (f === "n" ? -1 : f === "s" ? 1 : 0) * b * 1.5 + ")", u = (f, b) => new DOMPoint(f.clientX, f.clientY).matrixTransform(b.getScreenCTM().inverse()), m = (f) => {
    f.preventDefault(), f.stopImmediatePropagation();
  };
  function h(f) {
    const { n: b } = n(), _ = f.target.closest("[data-instance]")?.dataset.editorComponent || (f.target.closest("[data-block-handles]") ? b?.id : null);
    return !b && _ ? s(_) : b && !_ && !f.target.dataset.resize && s(""), _ && _ === n().n?.id;
  }
  t.addEventListener("pointerdown", (f) => {
    const { active: b, n: _, svg: N } = n();
    if (!b || f.shiftKey || f.button !== 0) return;
    m(f), d(), t.focus({ preventScroll: !0 });
    const A = f.target.dataset.resize, k = f.target.dataset.blockPin;
    if (!A && !k || !_) {
      h(f);
      return;
    }
    i = { dir: A, pin: k, start: u(f, N), pointer: f.pointerId }, t.setPointerCapture(f.pointerId);
  }, !0), t.addEventListener("pointermove", (f) => {
    if (!i || f.pointerId !== i.pointer) return;
    m(f);
    const { n: b, svg: _, scene: N } = n(), A = u(f, _), { dir: k, start: M } = i;
    if (i.pin) {
      const Y = _.querySelector('[data-block-pin="' + CSS.escape(i.pin) + '"]'), ee = zn(b, A, N.step);
      i.target = ee, Y.setAttribute("cx", ee.x), Y.setAttribute("cy", ee.y), Y.setAttribute("fill", b.ports.some((P) => P.pin !== i.pin && P.x === ee.x && P.y === ee.y) ? "#ba493a" : "#1465aa"), Y.style.cursor = "grabbing", Y.parentNode.append(Y);
      return;
    }
    const I = N.snap({ x: A.x - M.x, y: A.y - M.y }), S = b.x + (k.includes("w") ? Math.min(I.x, b.width - 48) : 0), x = b.y + (k.includes("n") ? Math.min(I.y, b.height - 48) : 0), V = Math.max(48, b.width + b.x - S + (k.includes("e") ? I.x : 0)), $ = Math.max(48, b.height + b.y - x + (k.includes("s") ? I.y : 0));
    i.box = { x: S, y: x, width: V, height: $ }, _.querySelector("[data-block-handles]").setAttribute("transform", "translate(" + S + " " + x + ") scale(" + V / b.width + " " + $ / b.height + ") translate(" + -b.x + " " + -b.y + ")");
  }, !0), t.addEventListener("pointerup", (f) => {
    if (!i || i.pointer !== f.pointerId) return;
    m(f);
    const { box: b, pin: _, target: N } = i;
    if (i = null, _ && N) {
      const { scene: A, base: k, n: M } = n();
      try {
        kr(A, k, M.id, _, N) && a("Moved " + M.id + "." + _ + " to " + N.side.toLowerCase() + ".");
      } catch (I) {
        a(I.message, { severity: "warning" });
      }
      r();
    } else b && o(b, n().n.blockShape || "rounded");
  }, !0), t.addEventListener("pointercancel", () => {
    i && r();
  }, !0), t.addEventListener("contextmenu", (f) => {
    if (n().active && (m(f), !!h(f))) {
      l.hidden = !1;
      for (const b of l.children) b.setAttribute("aria-pressed", String(b.dataset.shape === (n().n.blockShape || "rounded")));
      l.style.left = Math.min(innerWidth - l.offsetWidth - 8, f.clientX) + "px", l.style.top = Math.min(innerHeight - l.offsetHeight - 8, f.clientY) + "px";
    }
  }), document.addEventListener("pointerdown", (f) => {
    l.contains(f.target) || d();
  }, !0), document.addEventListener("keydown", (f) => {
    f.key === "Escape" && !l.hidden && !f.altKey && (m(f), d(), t.focus({ preventScroll: !0 }));
  }, !0);
  function E() {
    const { svg: f, active: b } = n();
    if (!b || !f || i) return;
    const _ = f.getScreenCTM(), N = 10 / Math.hypot(_.a, _.b);
    for (const A of f.querySelectorAll("[data-block-pin]")) A.setAttribute("r", N * 0.55);
    for (const A of f.querySelectorAll("[data-resize]")) {
      A.dataset.offset && A.setAttribute("transform", p(A.dataset.offset, N));
      const k = (+A.getAttribute("width") - N) / 2;
      A.setAttribute("x", +A.getAttribute("x") + k), A.setAttribute("y", +A.getAttribute("y") + k), A.setAttribute("width", N), A.setAttribute("height", N);
    }
  }
  return new ResizeObserver(E).observe(t), window.addEventListener("resize", d), e("app").addEventListener("spice:workspacechange", d), { overlay: g, reset: c, rescale: E };
}
const Tr = `<svg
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
`, qn = "spice-viewer-project", Wn = 5, Xn = 32 * 1024 * 1024, le = (t) => {
  throw Error("Invalid project: " + t);
}, Re = (t) => t && typeof t == "object" && !Array.isArray(t), $e = (t) => Number.isFinite(t) && Math.abs(t) <= 1e6, ht = (t) => Re(t) && $e(t.x) && $e(t.y), Ve = (t, e) => Math.abs(t - e) < 1e-3, Ke = (t, e, n) => JSON.stringify([t, e, { font: n.font, fontSize: n.fontSize, color: n.color, gridSize: n.gridSize, detailed: n.detailed, conventional: n.conventional }]);
function An(t) {
  return Re(t) && ht(t) && $e(t.w) && $e(t.h) && t.w > 0 && t.h > 0;
}
function Mn(t) {
  (!Re(t) || !["Arial", "Helvetica", "Times New Roman", "monospace"].includes(t.font) || !Number.isInteger(t.fontSize) || t.fontSize < 8 || t.fontSize > 24 || ![0, 4].includes(t.gridSize) || typeof t.detailed != "boolean" || typeof t.conventional != "boolean" || t.color !== "#292b29") && le("unsupported drawing settings.");
}
function Kn(t) {
  new TextEncoder().encode(t).length > Xn && le("file exceeds 32 MB.");
  let e;
  try {
    e = JSON.parse(t);
  } catch {
    le("expected a JSON project file.");
  }
  (!Re(e) || e.format !== qn) && le("unrecognized file format."), [1, 2, 3, 4, Wn].includes(e.version) || le("unsupported project version " + e.version + "."), e.layoutRulesVersion !== gt && le("layout version differs; this project requires layout rules v" + e.layoutRulesVersion + "."), (typeof e.source != "string" || e.source.length > 2e6 || typeof e.focus != "string") && le("missing netlist or sheet."), (!Re(e.libraries) || Object.entries(e.libraries).some(([s, r]) => !s || ["__proto__", "constructor", "prototype"].includes(s) || typeof r != "string")) && le("invalid libraries."), Mn(e.settings), e.display !== void 0 && (!Re(e.display) || ![0, 1, 2, 3, 4].includes(e.display.verbosity) || ["bulk", "sources", "unused"].some((s) => typeof e.display[s] != "boolean")) && le("invalid visibility options."), (![4, 8, 16].includes(e.displayGridStep) || ["showGrid", "interactive", "flywire"].some((s) => typeof e[s] != "boolean") || !An(e.view)) && le("invalid display settings."), e.labelEditing !== void 0 && typeof e.labelEditing != "boolean" && le("invalid label editing mode."), (!Re(e.colors) || typeof e.colors.sourceId != "string" || typeof e.colors.auto != "boolean" || ["manual", "assigned"].some((s) => !Array.isArray(e.colors[s]) || e.colors[s].some((r) => !Array.isArray(r) || r.length !== 2 || typeof r[0] != "string" || !/^#[\da-f]{6}$/i.test(r[1])))) && le("invalid node colors."), (!Array.isArray(e.sheets) || e.sheets.length > 1e3) && le("invalid saved sheets.");
  const n = /* @__PURE__ */ new Set();
  for (const s of e.sheets) {
    (!Re(s) || typeof s.scope != "string" || typeof s.topology != "string") && le("invalid sheet identity."), Mn(s.settings);
    const r = Ke(s.scope, s.topology, s.settings);
    n.has(r) && le("duplicate sheet."), n.add(r), (s.settings.gridSize !== 4 || !s.settings.conventional) && le("saved manual scenes require the fixed 4-unit grid."), s.view !== void 0 && !An(s.view) && le("invalid sheet viewport."), s.templateSource !== void 0 && (typeof s.templateSource != "string" || !s.templateSource || s.templateSource === s.scope || s.templateSource.length > 1e4) && le("invalid layout template source."), $n(s.snapshot);
  }
  return e;
}
function Ir(t) {
  const e = { ...t, format: qn, version: Wn, layoutRulesVersion: gt, createdAt: (/* @__PURE__ */ new Date()).toISOString() }, n = JSON.stringify(e, null, 2);
  return Kn(n), n;
}
function $n(t) {
  (!Re(t) || !Array.isArray(t.components) || !Array.isArray(t.segments) || t.components.length > 1e4 || t.segments.length > 5e4) && le("invalid scene size."), Vn(t.labelOverrides), jn(t.manualGroups, t.components);
  const e = /* @__PURE__ */ new Set();
  for (const n of t.components) {
    (!Re(n) || typeof n.id != "string" || e.has(n.id) || !ht(n) || !$e(n.width) || !$e(n.height) || n.width < 0 || n.height < 0 || !Array.isArray(n.ports) || n.ports.length > 2e3) && le("invalid component geometry."), e.add(n.id);
    const s = /* @__PURE__ */ new Set();
    for (const r of n.ports)
      (!ht(r) || typeof r.pin != "string" || s.has(r.pin) || !Number.isInteger(r.bit) || !["NORTH", "SOUTH", "EAST", "WEST"].includes(r.side)) && le("invalid pin."), s.add(r.pin);
    n.editorMatrix !== void 0 && (!Array.isArray(n.editorMatrix) || n.editorMatrix.length !== 6 || !n.editorMatrix.every($e)) && le("invalid symbol transform.");
  }
  for (const n of t.segments) (!Re(n) || !Number.isInteger(n.bit) || !ht(n.a) || !ht(n.b) || !Ve(n.a.x, n.b.x) && !Ve(n.a.y, n.b.y)) && le("wire must be orthogonal.");
}
function yt(t, e, n) {
  $n(e);
  const s = new Map(t.components.map((c) => [c.id, c]));
  s.size !== e.components.length && le("component count changed.");
  const r = e.components.map((c) => {
    const g = s.get(c.id);
    c.blockShape !== void 0 && (!g?.isBlock || !c.blockShape) && le("invalid block shape.");
    const p = Bt(g, c);
    (!p || !!p.decoration != !!c.decoration || p.ports.length !== c.ports.length) && le("component identity changed: " + c.id);
    const u = c.editorMatrix || [1, 0, 0, 1, 0, 0], [m, h, E, f] = u;
    (![m, h, E, f].every((N) => [-1, 0, 1].includes(N)) || m * m + h * h !== 1 || E * E + f * f !== 1 || m * E + h * f !== 0) && le("symbol transform must be a rotation or mirror.");
    const b = [[0, 0], [p.width, 0], [0, p.height], [p.width, p.height]].map(([N, A]) => ({ x: m * N + E * A + u[4], y: h * N + f * A + u[5] }));
    (!Ve(Math.min(...b.map((N) => N.x)), 0) || !Ve(Math.min(...b.map((N) => N.y)), 0) || !Ve(Math.max(...b.map((N) => N.x)), c.width) || !Ve(Math.max(...b.map((N) => N.y)), c.height)) && le("symbol dimensions changed: " + c.id);
    const _ = c.ports.map((N) => {
      const A = p.ports.find((I) => I.pin === N.pin);
      (!A || A.bit !== N.bit || !Ve(N.x, c.x + m * (A.x - p.x) + E * (A.y - p.y) + u[4]) || !Ve(N.y, c.y + h * (A.x - p.x) + f * (A.y - p.y) + u[5])) && le("pin connectivity or position changed: " + c.id + "." + N.pin);
      const k = { NORTH: [0, -1], SOUTH: [0, 1], EAST: [1, 0], WEST: [-1, 0] }[A.side], M = Object.entries({ NORTH: [0, -1], SOUTH: [0, 1], EAST: [1, 0], WEST: [-1, 0] }).find(([, I]) => I[0] === m * k[0] + E * k[1] && I[1] === h * k[0] + f * k[1])?.[0];
      return N.side !== M && le("pin direction changed."), { ...A, x: N.x, y: N.y, side: M };
    });
    return { ...p, x: c.x, y: c.y, width: c.width, height: c.height, ports: _, ...c.editorMatrix ? { editorMatrix: [...u] } : {} };
  }), a = new wt({ ...t, components: r, segments: e.segments }, { step: n });
  function l(c) {
    if (a.compact = c, ot(a.boxes(), e.manualGroups)) return "manual group boxes overlap other components or groups.";
    if (a.components.some((g) => a.overlaps(g))) return "component symbols overlap.";
    if (a.segments.some((g) => !a.validSegment(g, g.bit))) return "off-grid wire, symbol collision or short circuit.";
  }
  const i = l(!1);
  i && (!r.some((c) => c.sourceView) || l(!0)) && le(i);
  const d = new Set(a.pins().map((c) => c.bit));
  (a.pins().some((c) => !a.onGrid(c)) || a.segments.some((c) => !d.has(c.bit))) && le("off-grid wire, symbol collision or short circuit.");
  const o = /* @__PURE__ */ new Map();
  for (const c of a.pins()) {
    const g = c.x + "," + c.y;
    o.has(g) && o.get(g) !== c.bit && le("different nodes share a pin position."), o.set(g, c.bit);
  }
  return { ...a.snapshot(), ...e.labelOverrides?.length ? { labelOverrides: structuredClone(e.labelOverrides) } : {}, ...e.manualGroups?.length ? { manualGroups: structuredClone(e.manualGroups) } : {} };
}
const Lr = "http://www.w3.org/2000/svg", fe = (t, e = {}) => {
  const n = document.createElementNS(Lr, t);
  for (const [s, r] of Object.entries(e)) n.setAttribute(s, r);
  return n;
}, Rr = (t, e) => Math.abs(t.x - e.x) < 1e-3 && Math.abs(t.y - e.y) < 1e-3;
function _t(t, e, n, s) {
  const r = structuredClone(e), a = new Map(n.components.map((o) => [o.name, o])), l = new Set(n.components.filter((o) => o.block).map((o) => o.name));
  for (const o of r.components) {
    l.has(o.id) && (o.isBlock = !0);
    const c = a.get(o.id), g = c && Yt(c);
    g && (o.sourceView = { kind: g, pins: Object.keys(c.terminals).filter((u) => c.terminals[u] !== "0") });
    const p = t.getElementById("cell_" + o.id);
    for (const u of o.ports) {
      const m = [...p.children].find((h) => h.getAttribute("s:pid") === u.pin);
      u.side = { top: "NORTH", bottom: "SOUTH", left: "WEST", right: "EAST" }[m?.getAttribute("s:position")] || u.side;
    }
  }
  for (const [o, c] of Object.entries(s.modules.circuit.cells)) if (c.attributes.name === "0") {
    const g = t.getElementById("cell_" + o), p = g?.transform.baseVal.consolidate().matrix;
    g && p && r.components.push({ id: o, decoration: !0, selectable: !0, x: p.e, y: p.f, width: +g.getAttribute("s:width"), height: +g.getAttribute("s:height"), ports: [...g.children].filter((u) => u.hasAttribute("s:pid")).map((u) => ({ pin: u.getAttribute("s:pid"), x: p.e + Number(u.getAttribute("s:x")), y: p.f + Number(u.getAttribute("s:y")), bit: c.connections[u.getAttribute("s:pid")][0], side: "NORTH" })) });
  }
  const i = new Map(Object.values(n.nodes).map((o) => [o.name, o.bit])), d = [...t.children].filter((o) => o.localName === "line" && o.hasAttribute("data-net")).map((o) => ({ bit: i.get(o.dataset.net), a: { x: +o.getAttribute("x1"), y: +o.getAttribute("y1") }, b: { x: +o.getAttribute("x2"), y: +o.getAttribute("y2") } }));
  return { ...r, segments: d };
}
function Pr(t, e, { changed: n, inspect: s, getNetColor: r, report: a, applyLayoutTemplate: l }) {
  let i = null, d = null, o = !1, c = !1, g = null, p = null, u = null, m = null, h = /* @__PURE__ */ new Set(), E = 0, f = "", b = 8, _ = /* @__PURE__ */ new Map(), N = /* @__PURE__ */ new Map(), A = /* @__PURE__ */ new Map(), k = !1, M = null, I = null, S = null, x = null, V = "";
  const $ = cr();
  let K = "", Y = /* @__PURE__ */ new Map(), ee = /* @__PURE__ */ new Map();
  const P = (w) => new DOMPoint(w.clientX, w.clientY).matrixTransform(d.getScreenCTM().inverse()), F = (w) => i.snap(P(w)), te = (w) => r?.(w) || Tt[Number(w) % Tt.length], X = (w, { severity: C = "info", log: T = !0 } = {}) => {
    e("editor-status").textContent = w, T && a?.({ message: w, severity: C, category: "Tools" });
  };
  function ie() {
    return { unrouted: i?.airwires().length || 0, wires: i?.segments.length || 0, editing: o, routing: c, selectedComponents: k ? [] : [...h], selectedLabels: k ? [...h] : [], labelEditing: k };
  }
  const se = [], oe = [], Ie = (w) => k ? w ? oe : se : w ? i.redoStack : i.undoStack;
  let Ne = /* @__PURE__ */ new Map();
  const ke = () => o && !k && !!i && e("edit-tool").value === "symbol", xe = Or(t, e, () => {
    const w = [...h][0];
    return { scene: i, svg: d, active: ke(), base: Ne.get(w), n: i?.components.find((C) => C.id === w && C.isBlock) };
  }, (w) => {
    h = new Set(w ? [w] : []), Z();
  }, Z, X);
  function Ee() {
    const w = !!i, C = c || !!K, T = i && !k && Et(h, i.manualGroups), R = e("layout-brush"), W = h.size === 1 && Y.has([...h][0]);
    R.disabled = !o || !w || c || k || !K && (!W || e("edit-tool").value !== "select"), R.setAttribute("aria-pressed", String(!!K)), R.title = K ? "Exit layout format brush (Escape)" : "Copy the selected subcircuit's internal layout", e("group").disabled = !o || !w || C || k || h.size < 2, e("group").setAttribute("aria-pressed", String(!!T)), e("group").title = T ? "Ungroup selected components (Ctrl+G or Ctrl+Shift+G)" : "Group selected components (Ctrl+G)", e("group").setAttribute("aria-label", e("group").title);
    for (const Q of ["interactive", "flywire", "auto-route"]) e(Q).disabled = !d || (Q === "interactive" ? c : C) || k && Q !== "interactive";
    e("label-edit").disabled = !d || C, e("label-delete").disabled = !w || C || !k || !h.size, e("label-reset-all").disabled = !w || C || !k || !i?.labelOverrides?.length, e("edit-tool").disabled = !w || C;
    for (const Q of document.querySelectorAll("[data-editor-mode]"))
      Q.disabled = !d || C || k && ["route", "erase"].includes(Q.dataset.editorMode), Q.setAttribute("aria-pressed", String(o && Q.dataset.editorMode === e("edit-tool").value));
    if (e("block-edit").disabled = !w || C || k || !Y.size, ke()) for (const Q of ["flywire", "auto-route", "group"]) e(Q).disabled = !0;
    const U = k ? h.size : i ? Ge(i.boxes(), i.manualGroups).filter((Q) => Q.members.some((J) => h.has(J))).length : 0;
    for (const Q of document.querySelectorAll("[data-editor-arrange]")) Q.disabled = !o || !w || C || U < (Q.dataset.editorArrange.startsWith("space-") ? 3 : 2);
    e("wire-undo").disabled = !w || C || !Ie(!1).length, e("wire-redo").disabled = !w || C || !Ie(!0).length, t.classList.toggle("spice-editing", o), t.dataset.toolMode = K ? "layout-brush" : o ? e("edit-tool").value : "none", t.dataset.labelEditing = String(o && k);
  }
  function at(w) {
    const C = JSON.stringify(JSON.parse(f)[2]);
    return [...ee].find(([T]) => {
      const R = JSON.parse(T);
      return R[0] === w && JSON.stringify(R[2]) === C;
    })?.[1];
  }
  function ze() {
    for (const T of d.querySelectorAll("[data-brush-dimmed]"))
      T.style.removeProperty("opacity"), T.removeAttribute("data-brush-dimmed");
    const w = fe("g", { "data-editor-overlay": "true", "data-layout-brush-layer": "true", "pointer-events": "none" });
    if (K) {
      for (const T of [...d.children]) T.hasAttribute("data-net") && (T.style.opacity = ".18", T.setAttribute("data-brush-dimmed", "true"));
      for (const T of i.components) {
        if (!Y.has(T.id)) {
          const W = d.getElementById("cell_" + T.id);
          W.style.opacity = ".18", W.setAttribute("data-brush-dimmed", "true");
          continue;
        }
        const R = T.id === K;
        w.append(fe("rect", { x: T.x - 4, y: T.y - 4, width: T.width + 8, height: T.height + 8, fill: "none", stroke: R ? "#507d9c" : "#65a583", "stroke-width": 2, "vector-effect": "non-scaling-stroke", "data-brush-block": T.id }));
      }
    }
    const C = new DOMParser().parseFromString(Tr, "image/svg+xml").documentElement;
    for (const T of i.components) {
      const R = Y.has(T.id) && at(Y.get(T.id));
      if (!R) continue;
      const W = fe("g", { "data-layout-template-applied": T.id, transform: "translate(" + (T.x + T.width - 12) + "," + (T.y - 12) + ") scale(.75)", stroke: "#367757", "stroke-width": 2, fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round" }), U = fe("title");
      U.textContent = "Layout copied from " + R, W.append(U, fe("circle", { cx: 12, cy: 12, r: 12, fill: "white", stroke: "none" }), ...[...C.children].map((Q) => Q.cloneNode(!0))), w.append(W);
    }
    D(w);
  }
  function De() {
    if (!i || c || k) return;
    if (K) {
      K = "", Z(), X("Layout format brush cancelled.");
      return;
    }
    const w = h.size === 1 && [...h][0];
    !o || e("edit-tool").value !== "select" || !Y.has(w) || (K = w, g = null, p = null, u = null, Z(), X("Choose a target subcircuit block. Escape exits the layout format brush."));
  }
  async function _e(w) {
    if (c || w === K) return;
    const C = K, T = E;
    c = !0, Ee(), X("Checking subcircuit structures…");
    try {
      if (await l(Y.get(C), Y.get(w), () => T === E && K === C), T !== E) return;
      c = !1, Z(), X("Layout applied from " + C + " to " + w + ".");
    } catch (R) {
      if (T !== E) return;
      c = !1, Z(), X(R.message, { severity: "error" });
    }
  }
  function xt(w, C) {
    const T = A.get(w.id);
    if (T && (C.replaceChildren(...T.children.map((R) => R.cloneNode(!0))), w.editorMatrix)) {
      const R = w.editorMatrix, W = fe("g", { transform: "matrix(" + R.join(" ") + ")", "data-editor-glyph": "true" });
      W.append(...C.childNodes);
      for (const U of W.querySelectorAll("text")) U.remove();
      C.append(W);
      for (const [U, Q] of T.labels.entries()) {
        const J = Q.node.cloneNode(!0);
        J.removeAttribute("transform");
        let B = R[0] * Q.x + R[2] * Q.y + R[4], z = R[1] * Q.x + R[3] * Q.y + R[5];
        if (w.ports.length === 2 && T.labels.length === 2) {
          const ne = Math.abs(w.ports[0].y - w.ports[1].y) < 1e-3;
          B = ne ? w.width / 2 : w.ports[0].x - w.x + 20, z = ne ? w.ports[0].y - w.y - 26 + U * 16 : w.height / 2 - 8 + U * 16, J.setAttribute("text-anchor", ne ? "middle" : "start");
        }
        J.setAttribute("x", B), J.setAttribute("y", z), C.append(J);
      }
    }
  }
  function v(w) {
    if (w === "symbol") {
      if (!Y.size || k) return;
      ke() ? (w = "select", h.clear()) : (h.size !== 1 || !Y.has([...h][0])) && h.clear();
    } else ke() && h.clear();
    if (K = "", S = null, g = null, u = null, p = null, M = null, I = null, k && ["route", "erase"].includes(w)) {
      X("Components and wires are locked in label mode.", { severity: "warning" });
      return;
    }
    if (k && ["rotate", "mirror-x", "mirror-y"].includes(w) && h.size) {
      ae([...h].map((C) => ar($.record(C), w))), X(w + " applied to " + h.size + " label(s).");
      return;
    }
    if (!k && ["rotate", "mirror-x", "mirror-y"].includes(w) && Et(h, i.manualGroups)) {
      try {
        i.transformGroup(Et(h, i.manualGroups).id, w), Z(), X("Manual group " + w + " applied.");
      } catch (C) {
        X(C.message, { severity: "error" });
      }
      return;
    }
    if (["rotate", "mirror-x", "mirror-y"].includes(w) && h.size === 1) {
      try {
        i.transform([...h][0], w), Z(), X(w + " applied to " + [...h][0] + ".");
      } catch (C) {
        X(C.message, { severity: "error" });
      }
      return;
    }
    e("edit-tool").value = w, i ? (Z(), X("Tool: " + w + ".")) : Ee();
  }
  function y() {
    if (!i) return;
    const w = ie();
    X(`${h.size ? h.size + " selected · " : ""}${w.unrouted} connection${w.unrouted === 1 ? "" : "s"} unrouted · ${w.wires} wire segments${c ? " · Auto-routing…" : ""}`, { log: !1 }), Ee(), n(i.drawing(), w, i.bounds());
    const C = i.snapshot();
    if (N.has(f) && JSON.stringify(N.get(f)) !== JSON.stringify(C)) {
      const [T, , R] = JSON.parse(f);
      for (const W of ee.keys()) {
        const [U, , Q] = JSON.parse(W);
        (T === U || T.startsWith(U + "/")) && JSON.stringify(R) === JSON.stringify(Q) && ee.delete(W);
      }
    }
    N.set(f, C);
  }
  function D(w) {
    const C = d.querySelector("[data-airwires]");
    C ? d.insertBefore(w, C) : d.append(w);
  }
  function L() {
    if (d?.querySelector("[data-route-preview]")?.remove(), d?.querySelector("[data-route-guides]")?.remove(), !d) return;
    if (o && e("edit-tool").value === "route" && m) {
      const T = t.getBoundingClientRect(), R = d.getScreenCTM().inverse(), W = new DOMPoint(T.left, T.top).matrixTransform(R), U = new DOMPoint(T.right, T.bottom).matrixTransform(R), Q = fe("g", { "data-route-guides": "true", "data-editor-overlay": "true", "pointer-events": "none", stroke: "#507d9c", "stroke-opacity": 0.65, "stroke-width": 0.8, "stroke-dasharray": "5 4" });
      Q.append(fe("line", { x1: W.x, y1: m.y, x2: U.x, y2: m.y, "vector-effect": "non-scaling-stroke" }), fe("line", { x1: m.x, y1: W.y, x2: m.x, y2: U.y, "vector-effect": "non-scaling-stroke" })), D(Q);
    }
    if (!g) return;
    const w = [...g.points];
    if (m) {
      const T = w.at(-1);
      w.push({ x: m.x, y: T.y }, m);
    }
    const C = fe("g", { "data-route-preview": "true", "data-waypoints": g.checkpoints.length, "data-editor-overlay": "true", "pointer-events": "none" });
    C.append(fe("polyline", { points: w.map((T) => T.x + "," + T.y).join(" "), fill: "none", stroke: te(g.bit), "stroke-width": 1.6, "stroke-dasharray": "4 3", "vector-effect": "non-scaling-stroke" })), D(C);
  }
  function re() {
    if (d?.querySelector("[data-selection-box]")?.remove(), !u || !d) return;
    const w = u.start, C = u.end, T = C.x < w.x;
    D(fe("rect", { x: Math.min(w.x, C.x), y: Math.min(w.y, C.y), width: Math.abs(w.x - C.x), height: Math.abs(w.y - C.y), fill: T ? "#4c9675" : "#507d9c", "fill-opacity": 0.12, stroke: T ? "#4c9675" : "#507d9c", "stroke-dasharray": T ? "5 3" : "none", "stroke-width": 1, "vector-effect": "non-scaling-stroke", "data-selection-box": T ? "crossing" : "window", "data-editor-overlay": "true", "pointer-events": "none" }));
  }
  function Z() {
    if (!d || !i) return;
    i.compact = !e("show-sources").checked;
    for (const U of d.querySelectorAll("[data-editor-body-hit]")) U.remove();
    for (const U of [...d.children]) (U.hasAttribute("data-editor-overlay") || U.hasAttribute("data-airwires") || U.hasAttribute("data-manual-state") || U.hasAttribute("data-net") && ["line", "circle", "path", "polyline"].includes(U.localName)) && U.remove();
    for (const U of i.components) {
      const Q = d.getElementById("cell_" + U.id);
      if (Q && (Q.style.removeProperty("opacity"), xt(U, Q), Mr(Q, U), Q.setAttribute("s:width", U.width), Q.setAttribute("s:height", U.height), Q.setAttribute("transform", `translate(${U.x},${U.y})`), Q.dataset.editorComponent = U.id, o && !k))
        for (const J of bt(U, i.compact)) Q.prepend(fe("rect", { x: J.x - U.x, y: J.y - U.y, width: J.width, height: J.height, fill: "transparent", stroke: "none", "pointer-events": "all", "data-editor-body-hit": "true", "data-editor-overlay": "true" }));
    }
    if (o && !c && !k && !ke()) {
      const U = fe("g", { "data-editor-overlay": "true", "data-manual-group-layer": "true" });
      for (const Q of Ge(i.boxes(), i.manualGroups).filter((J) => J.groupId)) {
        const J = Q.members.every((B) => h.has(B));
        U.append(fe("rect", { x: Q.x, y: Q.y, width: Q.width, height: Q.height, fill: "transparent", stroke: J ? "#507d9c" : "#89958c", "stroke-width": J ? 1.5 : 0.8, "stroke-dasharray": "5 3", "vector-effect": "non-scaling-stroke", "pointer-events": ["route", "erase"].includes(e("edit-tool").value) ? "none" : "all", "data-editor-group": Q.groupId }));
      }
      d.insertBefore(U, d.querySelector('g[id^="cell_"]'));
    }
    const w = d.querySelector('g[id^="cell_"]'), C = fe("g", { "data-editor-overlay": "true", class: "spice-wire-hit-layer" }), T = fe("g", { "data-editor-overlay": "true", class: "spice-pin-layer" });
    for (const [U, Q] of i.segments.entries()) {
      const J = fe("line", { x1: Q.a.x, y1: Q.a.y, x2: Q.b.x, y2: Q.b.y, class: "net_" + Q.bit, "data-net": _.get(Q.bit) || String(Q.bit), "stroke-width": 1.4 });
      J.append(fe("title")), J.firstChild.textContent = "Node " + (_.get(Q.bit) || Q.bit), d.insertBefore(J, w), J.setAttribute("data-segment-index", U), o && !k && ["route", "erase"].includes(e("edit-tool").value) && C.append(fe("line", { x1: Q.a.x, y1: Q.a.y, x2: Q.b.x, y2: Q.b.y, "data-editor-wire": U, stroke: "transparent", "stroke-width": 9, "vector-effect": "non-scaling-stroke", "pointer-events": "stroke" }));
    }
    for (const U of i.connectivity()) for (const Q of U.points) {
      const J = /* @__PURE__ */ new Set();
      for (const B of U.segments) ve(Q, B) && (Math.min(B.a.x, B.b.x) < Q.x - 1e-3 && J.add("w"), Math.max(B.a.x, B.b.x) > Q.x + 1e-3 && J.add("e"), Math.min(B.a.y, B.b.y) < Q.y - 1e-3 && J.add("n"), Math.max(B.a.y, B.b.y) > Q.y + 1e-3 && J.add("s"));
      (J.size >= 3 || J.size >= 2 && U.islands.some((B) => B.pins.some((z) => Rr(Q, z)))) && d.insertBefore(fe("circle", { cx: Q.x, cy: Q.y, r: 2, class: "net_" + U.bit, "data-net": _.get(U.bit) || String(U.bit), fill: te(U.bit) }), w);
    }
    if (o && !k && !ke()) {
      for (const U of i.boxes().filter((Q) => h.has(Q.id))) C.append(fe("rect", { x: U.x - 3, y: U.y - 3, width: U.width + 6, height: U.height + 6, fill: "none", stroke: "#507d9c", "stroke-dasharray": "3 3", "stroke-width": 1, "vector-effect": "non-scaling-stroke", "pointer-events": "none", "data-selected-component": U.id }));
      for (const U of i.pins()) {
        const Q = fe("circle", { cx: U.x, cy: U.y, r: 3, "data-editor-pin": U.id, "data-editor-bit": U.bit, fill: "#fff", stroke: te(U.bit), "stroke-width": 1.5, "vector-effect": "non-scaling-stroke", "pointer-events": e("edit-tool").value === "route" ? "all" : "none", tabindex: e("edit-tool").value === "route" ? 0 : -1, role: "button", "aria-label": U.owner + " " + U.pin }), J = fe("title");
        J.textContent = U.id + " · " + (_.get(U.bit) || U.bit), Q.append(J), T.append(Q);
      }
      d.append(C, T);
    }
    L();
    const R = fe("g", { "data-airwires": "true", "pointer-events": "none" });
    for (const U of i.airwires()) R.append(fe("line", { x1: U.a.x, y1: U.a.y, x2: U.b.x, y2: U.b.y, stroke: te(U.bit), "stroke-opacity": 0.75, "stroke-width": 0.8, "vector-effect": "non-scaling-stroke", "data-air-net": U.bit, "data-from-pin": U.a.id || "", "data-to-pin": U.b.id || "", "data-from-owner": U.a.owner || "", "data-to-owner": U.b.owner || "" }));
    d.append(R);
    const W = fe("metadata", { "data-manual-state": "true" });
    W.textContent = JSON.stringify({ version: 1, grid: b, unrouted: i.airwires().length, manual: !0 }), d.insertBefore(W, R), ze(), xe.overlay(), y();
  }
  function pe(w, C) {
    if (!g) {
      g = { bit: C, points: [w], checkpoints: [] }, L(), X("Click waypoints, then a pin or wire of the same node. Backspace removes the last waypoint; Escape cancels.");
      return;
    }
    if (C !== void 0 && g.bit !== C) {
      X("Different nodes cannot be connected. Choose a pin or wire of the same node.", { severity: "warning" });
      return;
    }
    const T = g.points.at(-1), R = i.findPath(g.bit, T, w);
    if (!R) {
      X("No clear grid path. Add a waypoint around the obstacle.", { severity: "warning" });
      return;
    }
    if (C === void 0) {
      R.length > 1 && (g.checkpoints.push(g.points.length), g.points.push(...R.slice(1))), L(), X("Waypoint " + g.checkpoints.length + " confirmed.");
      return;
    }
    try {
      i.addPath(C, [...g.points, ...R.slice(1)]), g = null, Z(), X("Connection added.");
    } catch (W) {
      X(W.message, { severity: "error" });
    }
  }
  function ue(w = !1) {
    if (!(!i || c || k))
      try {
        if (w || Et(h, i.manualGroups))
          i.ungroup(h) && X("Manual group removed.");
        else {
          const C = i.group(h);
          h = new Set(C.members), X("Grouped " + C.members.length + " components for manual editing.");
        }
        Z();
      } catch (C) {
        X(C.message, { severity: "error" });
      }
  }
  function ae(w, C = []) {
    const T = new Map((i.labelOverrides || []).map((R) => [R.id, R]));
    for (const R of C) T.delete(R);
    for (const R of w) T.set(R.id, R);
    if (JSON.stringify([...T.values()]) === JSON.stringify(i.labelOverrides || [])) {
      Z();
      return;
    }
    se.push(i.labelOverrides || []), se.length > 60 && se.shift(), oe.length = 0, i.labelOverrides = structuredClone([...T.values()]), Z();
  }
  function Ce(w) {
    ae(w.map((C) => {
      const T = $.record(C.id);
      return { ...T, x: T.x + C.dx, y: T.y + C.dy };
    }));
  }
  function me() {
    if (!k || !i || !h.size) return;
    const w = [...h].map((C) => ({ ...$.record(C), hidden: !0 }));
    h.clear(), S = null, ae(w), X("Deleted " + w.length + " label(s).");
  }
  e("label-delete").onclick = me, e("label-reset-all").onclick = () => {
    !k || !i || (h.clear(), ae([], i.labelOverrides.map((w) => w.id)), X("All labels on this sheet restored."));
  };
  function he(w) {
    const C = w === "text";
    o = !!w, K = "", S = null, k = C, h.clear(), g = null, p = null, u = null, M = null, I = null, e("edit-tool").value = "select", m = null, x = null, i ? Z() : Ee();
  }
  function je(w) {
    if (!i) return;
    const C = Ie(w);
    if (!C.length) {
      X(k ? "No label edit to " + (w ? "redo." : "undo.") : "No edit to " + (w ? "redo." : "undo."));
      return;
    }
    if (g = null, p = null, u = null, M = null, I = null, k)
      Ie(!w).push(i.labelOverrides || []), i.labelOverrides = C.pop();
    else {
      const T = i.labelOverrides;
      w ? i.redo() : i.undo(), i.labelOverrides = T;
    }
    Z(), X(w ? "Redo." : "Undo.");
  }
  function O(w) {
    x = null, V = w, e("label-text").value = $.record(w).text, e("label-dialog").showModal(), e("label-text").focus(), e("label-text").select();
  }
  e("close-label").onclick = () => e("label-dialog").close(), e("label-dialog").addEventListener("close", () => t.focus({ preventScroll: !0 })), e("app").addEventListener("spice:workspacechange", () => {
    e("label-dialog").open && e("label-dialog").close();
  }), e("label-form").onsubmit = (w) => {
    w.preventDefault();
    const C = $.record(V), T = e("label-text").value;
    e("label-dialog").close(), ae([{ ...C, text: T, automatic: !1 }]), X("Display text updated. SPICE source unchanged.");
  }, e("label-reset").onclick = () => {
    const w = V;
    e("label-dialog").close(), ae([], [w]), X("Label reset to automatic placement and original text.");
  }, t.addEventListener("pointerdown", (w) => {
    if (!K || !d || w.button !== 0 || w.shiftKey || (w.preventDefault(), w.stopImmediatePropagation(), t.focus({ preventScroll: !0 }), c)) return;
    const C = w.target.closest("[data-editor-component]")?.getAttribute("data-editor-component");
    Y.has(C) && _e(C);
  }, { capture: !0 }), t.addEventListener("keydown", (w) => {
    if (K && (w.key === "Enter" || w.key === " ")) {
      w.preventDefault(), w.stopImmediatePropagation();
      const C = w.target.closest("[data-editor-component]")?.getAttribute("data-editor-component");
      Y.has(C) && _e(C);
    }
  }, { capture: !0 }), t.addEventListener("pointerdown", (w) => {
    if (!k || !o || c || !i || w.button !== 0) return;
    if (w.shiftKey) {
      x = null;
      return;
    }
    x = w.pointerId, w.preventDefault(), w.stopImmediatePropagation(), t.focus({ preventScroll: !0 });
    const C = w.target.closest("[data-editor-label]"), T = C?.getAttribute("data-editor-label"), R = e("edit-tool").value, W = T && S?.id === T && w.timeStamp - S.time < 450 && Math.hypot(w.clientX - S.x, w.clientY - S.y) < 5;
    if (S = T ? { id: T, time: w.timeStamp, x: w.clientX, y: w.clientY } : null, W) {
      S = null, M = null, h = /* @__PURE__ */ new Set([T]), Z(), O(T);
      return;
    }
    if (R === "box") {
      I = { start: P(w), end: P(w), additive: w.ctrlKey || w.metaKey }, t.setPointerCapture(w.pointerId), u = I, re(), u = null;
      return;
    }
    if (!T) {
      h.clear(), Z();
      return;
    }
    if (w.ctrlKey || w.metaKey) {
      h.has(T) ? h.delete(T) : h.add(T), Z();
      return;
    }
    if ((R !== "move" || !h.has(T)) && (h = /* @__PURE__ */ new Set([T])), ["rotate", "mirror-x", "mirror-y"].includes(R)) {
      v(R);
      return;
    }
    Z(), R === "move" && (M = { start: P(w), dx: 0, dy: 0 }, t.setPointerCapture(w.pointerId));
  }, { capture: !0 }), t.addEventListener("pointermove", (w) => {
    if (!(!k || !o || !i) && (I && (w.stopImmediatePropagation(), I.end = P(w), u = I, re(), u = null), M)) {
      w.stopImmediatePropagation();
      const C = P(w), T = i.snap({ x: C.x - M.start.x, y: C.y - M.start.y });
      M.dx = T.x, M.dy = T.y, (T.x || T.y) && (S = null), $.preview([...h].map((R) => ({ id: R, dx: T.x, dy: T.y })));
    }
  }, { capture: !0 }), t.addEventListener("pointerup", (w) => {
    if (!(!k || x !== w.pointerId)) {
      if (x = null, w.stopImmediatePropagation(), t.hasPointerCapture(w.pointerId) && t.releasePointerCapture(w.pointerId), I) {
        const C = I;
        I = null;
        const T = yn($.nodes(), C.start, P(w));
        h = C.additive ? /* @__PURE__ */ new Set([...h, ...T]) : new Set(T), Z(), X(h.size + " label(s) selected.");
      }
      if (M) {
        const C = M;
        M = null, C.dx || C.dy ? (Ce([...h].map((T) => ({ id: T, dx: C.dx, dy: C.dy }))), X("Moved " + h.size + " label(s).")) : Z();
      }
    }
  }, { capture: !0 }), t.addEventListener("pointercancel", () => {
    k && (M = null, I = null, Z());
  }), t.addEventListener("dblclick", (w) => {
    if (!k) return;
    w.preventDefault(), w.stopImmediatePropagation();
    const C = P(w), T = w.target.closest("[data-editor-label]")?.getAttribute("data-editor-label") || $.nodes().findLast((R) => C.x >= R.x - 2 && C.x <= R.x + Math.max(8, R.width) + 2 && C.y >= R.y - 2 && C.y <= R.y + Math.max(12, R.height) + 2)?.id;
    T && O(T);
  }, { capture: !0 }), t.addEventListener("pointerdown", (w) => {
    if (k || !o || c || !i || !d || w.button !== 0 || w.shiftKey) return;
    const C = e("edit-tool").value, T = w.target.closest("[data-editor-pin]"), R = w.target.closest("[data-editor-wire]"), W = T && i.pins().find((z) => z.id === T.dataset.editorPin), U = w.target.closest("[data-editor-group]"), Q = U ? i.manualGroups?.find((z) => z.id === U.getAttribute("data-editor-group")) : i.manualGroups?.length ? Ge(i.boxes(), i.manualGroups).find((z) => {
      if (!z.groupId) return !1;
      const ne = P(w);
      return ne.x >= z.x && ne.x <= z.x + z.width && ne.y >= z.y && ne.y <= z.y + z.height;
    }) : null, J = w.target.closest("[data-editor-component]") || W && d.getElementById("cell_" + W.owner) || Q && d.getElementById("cell_" + Q.members[0]), B = J && i.components.find((z) => z.id === J.dataset.editorComponent && Rt(z));
    if (C === "box") {
      w.preventDefault(), w.stopImmediatePropagation(), t.focus({ preventScroll: !0 }), u = { start: P(w), end: P(w), additive: w.ctrlKey || w.metaKey }, t.setPointerCapture(w.pointerId), re();
      return;
    }
    if (C === "route" || C === "erase") {
      if (w.preventDefault(), w.stopImmediatePropagation(), t.focus({ preventScroll: !0 }), m = F(w), C === "erase") {
        R && (i.remove(+R.dataset.editorWire), Z(), X("Wire segment erased."));
        return;
      }
      if (W) {
        pe({ x: W.x, y: W.y }, W.bit);
        return;
      }
      if (R) {
        const z = i.segments[+R.dataset.editorWire], ne = F(w);
        pe(z.a.x === z.b.x ? { x: z.a.x, y: ne.y } : { x: ne.x, y: z.a.y }, z.bit);
        return;
      }
      g ? pe(F(w)) : L();
      return;
    }
    if (!(B && J.closest("[data-view-hidden]"))) {
      if (!B) {
        h.size && (h.clear(), Z());
        return;
      }
      if (w.preventDefault(), w.stopImmediatePropagation(), t.focus({ preventScroll: !0 }), s?.(B.id, B), w.ctrlKey || w.metaKey) {
        const z = Kt([B.id], i.manualGroups), ne = [...z].every((ce) => h.has(ce));
        for (const ce of z) ne ? h.delete(ce) : h.add(ce);
        Z();
        return;
      }
      if ((C !== "move" || !h.has(B.id)) && (h = Kt([B.id], i.manualGroups)), ["rotate", "mirror-x", "mirror-y"].includes(C)) {
        v(C);
        return;
      }
      if (Z(), C === "move") {
        p = { entries: i.components.filter((z) => h.has(z.id)).map((z) => ({ n: z, element: d.getElementById("cell_" + z.id) })), start: P(w), dx: 0, dy: 0 };
        for (const z of p.entries) z.element.style.opacity = ".6";
        t.setPointerCapture(w.pointerId);
      }
    }
  }, { capture: !0 }), t.addEventListener("pointermove", (w) => {
    if (!(k || !o || !i || !d)) {
      if (m = F(w), u) {
        w.stopImmediatePropagation(), u.end = P(w), re();
        return;
      }
      if (p) {
        w.stopImmediatePropagation();
        const C = P(w), T = i.snap({ x: C.x - p.start.x, y: C.y - p.start.y });
        p.dx = T.x, p.dy = T.y;
        for (const { n: R, element: W } of p.entries) {
          W.setAttribute("transform", `translate(${R.x + T.x},${R.y + T.y})`);
          const U = d.querySelector('[data-selected-component="' + CSS.escape(R.id) + '"]');
          if (U) {
            const Q = It(R, i.compact);
            U.setAttribute("x", Q.x + T.x - 3), U.setAttribute("y", Q.y + T.y - 3);
          }
        }
        for (const R of i.manualGroups || []) R.members.every((W) => h.has(W)) && d.querySelector("[data-editor-group=" + JSON.stringify(R.id) + "]")?.setAttribute("transform", `translate(${T.x},${T.y})`);
        for (const R of d.querySelectorAll("[data-airwires] line"))
          h.has(R.dataset.fromOwner) && (R.setAttribute("x1", +R.getAttribute("x1") - Number(R.dataset.dx || 0) + T.x), R.setAttribute("y1", +R.getAttribute("y1") - Number(R.dataset.dy || 0) + T.y)), h.has(R.dataset.toOwner) && (R.setAttribute("x2", +R.getAttribute("x2") - Number(R.dataset.dx || 0) + T.x), R.setAttribute("y2", +R.getAttribute("y2") - Number(R.dataset.dy || 0) + T.y)), R.dataset.dx = T.x, R.dataset.dy = T.y;
        return;
      }
      e("edit-tool").value === "route" && L();
    }
  }, { capture: !0 }), t.addEventListener("pointerup", (w) => {
    if (!u && !p) return;
    if (w.preventDefault(), w.stopImmediatePropagation(), t.hasPointerCapture(w.pointerId) && t.releasePointerCapture(w.pointerId), u) {
      const T = u;
      u = null;
      const R = Ge(i.boxes().filter((Q) => !d.getElementById("cell_" + Q.id)?.hasAttribute("data-view-hidden")), i.manualGroups?.filter((Q) => Q.members.every((J) => !d.getElementById("cell_" + J)?.hasAttribute("data-view-hidden")))), W = yn(R, T.start, P(w)), U = R.filter((Q) => W.includes(Q.id)).flatMap((Q) => Q.members);
      h = T.additive ? /* @__PURE__ */ new Set([...h, ...U]) : new Set(U), Z(), X(h.size + " symbol(s) selected.");
      return;
    }
    const C = p;
    p = null;
    for (const T of C.entries) T.element.style.opacity = "";
    try {
      const T = i.moveMany(C.entries.map(({ n: R }) => ({ id: R.id, dx: C.dx, dy: C.dy })));
      Z(), T && X("Moved " + C.entries.length + " symbol(s). Detached connections remain flywires.");
    } catch (T) {
      Z(), X(T.message, { severity: "error" });
    }
  }, { capture: !0 }), t.addEventListener("pointercancel", () => {
    (p || u) && (p = null, u = null, Z());
  }), t.addEventListener("pointerleave", () => {
    !p && !u && (m = null, L());
  }), t.addEventListener("wheel", (w) => {
    requestAnimationFrame(() => {
      o && i && d && e("edit-tool").value === "route" && (m = F(w), L());
    });
  }, { passive: !0 }), document.addEventListener("keydown", (w) => {
    if (e("download-dialog").open || e("label-dialog").open || e("clear-wires-dialog").open || e("upload-dialog").open || !o || !i || c || w.target.closest('input,textarea,select,[contenteditable="true"]') || !e("app").contains(w.target)) return;
    if (ke() && (w.ctrlKey || w.metaKey) && w.key.toLowerCase() === "g") {
      w.preventDefault();
      return;
    }
    if (K) {
      w.key === "Escape" && (w.preventDefault(), w.stopImmediatePropagation(), De());
      return;
    }
    const C = w.target.closest("[data-editor-pin]"), T = w.key.toLowerCase();
    if ((w.ctrlKey || w.metaKey) && T === "g") {
      w.preventDefault(), w.stopImmediatePropagation(), ue(w.shiftKey);
      return;
    }
    if (k && ["Delete", "Backspace"].includes(w.key)) {
      w.preventDefault(), w.stopImmediatePropagation(), me();
      return;
    }
    if (k && w.key === "Enter" && h.size === 1) {
      w.preventDefault(), w.stopImmediatePropagation(), O([...h][0]);
      return;
    }
    if (C && e("edit-tool").value === "route" && (w.key === "Enter" || w.key === " ")) {
      w.preventDefault(), w.stopImmediatePropagation();
      const R = i.pins().find((W) => W.id === C.dataset.editorPin);
      pe({ x: R.x, y: R.y }, R.bit);
      return;
    }
    if (w.key === "Backspace" && e("edit-tool").value === "route") {
      if (w.preventDefault(), w.stopImmediatePropagation(), g) {
        const R = g.checkpoints.pop();
        R === void 0 ? g = null : g.points.length = R, L(), X(g ? "Last waypoint removed." : "Route start removed. Choose a pin to begin.");
      }
      return;
    }
    if (w.key === "Escape")
      w.preventDefault(), w.stopImmediatePropagation(), g = null, p = null, u = null, v("select");
    else if ((w.ctrlKey || w.metaKey) && T === "z") {
      w.preventDefault(), w.stopImmediatePropagation(), je(w.shiftKey);
      return;
    } else !w.ctrlKey && !w.metaKey && !w.altKey && { s: "select", b: "box", v: "move", w: "route", d: "erase", r: "rotate", x: "mirror-x", y: "mirror-y" }[T] && (w.preventDefault(), w.stopImmediatePropagation(), v({ s: "select", b: "box", v: "move", w: "route", d: "erase", r: "rotate", x: "mirror-x", y: "mirror-y" }[T]));
  }, { capture: !0 });
  function H(w) {
    if (!(!i || c)) {
      g = null, p = null, u = null, e("edit-tool").value = "select";
      try {
        const C = k ? $.nodes() : Ge(i.boxes(), i.manualGroups), T = k ? h : new Set(C.filter((U) => U.members.some((Q) => h.has(Q))).map((U) => U.id)), { moves: R, rounded: W } = rr(C, T, w, b);
        k ? Ce(R) : i.moveMany(R.flatMap((U) => C.find((Q) => Q.id === U.id).members.map((Q) => ({ id: Q, dx: U.dx, dy: U.dy })))), Z(), X(`${h.size} ${k ? "labels" : "components"} arranged.${W ? " Centers or gaps rounded to the " + b + "-unit pin grid." : ""}${k ? "" : " Detached connections remain flywires."}`);
      } catch (C) {
        Z(), X(C.message, { severity: "error" });
      }
    }
  }
  async function q() {
    if (!i || c || k) return;
    const w = E;
    c = !0, y(), X("Auto-routing remaining connections…");
    try {
      if (await i.autoRoute(() => w !== E), w === E) {
        g = null, c = !1, Z();
        const C = i.airwires().length;
        X(C ? "Auto-routing finished: " + C + " connection(s) remain unrouted." : "Auto-routing complete.", { severity: C ? "warning" : "info" });
      }
    } catch (C) {
      w === E && (c = !1, Z(), X(C.message, { severity: "error" }));
    }
  }
  return {
    mount(w, C, T, R, W, { reset: U = !1, scope: Q = "" } = {}) {
      E++, c = !1, K = "", Y = new Map(T.components.filter((z) => z.block).map((z) => [z.name, z.instanceId])), d = w, g = null, p = null, u = null, m = null, h.clear(), A = /* @__PURE__ */ new Map();
      for (const z of d.querySelectorAll('g[id^="cell_"]')) {
        const ne = z.getCTM().inverse();
        A.set(z.id.slice(5), { children: [...z.childNodes].map((ce) => ce.cloneNode(!0)), labels: [...z.querySelectorAll("text")].map((ce) => {
          const we = new DOMPoint(+ce.getAttribute("x") || 0, +ce.getAttribute("y") || 0).matrixTransform(ne.multiply(ce.getCTM()));
          return { node: ce.cloneNode(!0), x: we.x, y: we.y };
        }) });
      }
      if (b = W.gridSize || 0, _ = new Map(Object.values(T.nodes).map((z) => [z.bit, z.name])), !C || !b) {
        i = null, k = !1, o = !1, Ee();
        return;
      }
      const J = _t(d, C, T, R), B = J.segments;
      Ne = new Map(J.components.map((z) => [z.id, z])), !Y.size && e("edit-tool").value === "symbol" && (e("edit-tool").value = "select"), i = new wt(J, { step: b, segments: B, compact: !e("show-sources").checked }), f = Ke(Q, T.topology.signature, W), !U && N.has(f) && ($t(d, N.get(f).labelOverrides), i.restore(yt({ ...J, segments: B }, N.get(f), b))), k = e("label-edit").getAttribute("aria-pressed") === "true", o = k || e("interactive").getAttribute("aria-pressed") === "true", o || !U && N.has(f) ? Z() : Ee();
    },
    invalidate() {
      xe.reset(), se.length = oe.length = 0, K = "", Y.clear(), S = null, M = null, I = null, e("label-dialog").open && e("label-dialog").close(), i && !c && N.set(f, i.snapshot()), E++, c = !1, i = null, d = null, g = null, p = null, u = null, m = null, h.clear(), Ee();
    },
    snapshotSheets() {
      return i && !c && N.set(f, i.snapshot()), [...N].map(([w, C]) => {
        const [T, R, W] = JSON.parse(w);
        return { scope: T, topology: R, settings: W, snapshot: structuredClone(C), ...ee.has(w) ? { templateSource: ee.get(w) } : {} };
      });
    },
    restoreSheets(w) {
      ee = new Map(w.filter((C) => C.templateSource).map((C) => [Ke(C.scope, C.topology, C.settings), C.templateSource])), N = new Map(w.map((C) => [Ke(C.scope, C.topology, C.settings), structuredClone(C.snapshot)]));
    },
    clearSheets() {
      N.clear(), ee.clear();
    },
    saveTemplateSheet(w) {
      const C = Ke(w.scope, w.topology, w.settings);
      N.set(C, structuredClone(w.snapshot)), ee.set(C, w.templateSource);
    },
    setMode: he,
    rescaleHandles: xe.rescale,
    labels: () => i?.labelOverrides || [],
    changeFont(w) {
      if (!i) return;
      const [C, T, R] = JSON.parse(f), W = Ke(C, T, w);
      if (W !== f) {
        N.set(f, i.snapshot());
        for (const [U, Q] of [...N]) {
          const [J, B, z] = JSON.parse(U);
          if (JSON.stringify(z) !== JSON.stringify(R)) continue;
          const ne = Ke(J, B, w);
          ee.has(U) && ee.set(ne, ee.get(U)), ee.delete(U), N.delete(U), N.set(ne, Q);
        }
        f = W;
      }
    },
    clear() {
      i && !k && (i.clear(), g = null, Z(), X("Wiring cleared. Connections remain as flywires."));
    },
    autoRoute: q,
    chooseTool: v,
    arrange: H,
    toggleGroup: ue,
    toggleLayoutBrush: De,
    layoutBrushActive: () => !!K,
    labelEditing: () => k,
    resetLabelDisplay: () => $.reset(),
    placeLabels: () => d && i ? $.layout(d, i.components, i.labelOverrides, o && k, h) : null,
    undo: () => je(!1),
    redo: () => je(!0),
    complete() {
      return !i || !c && i.airwires().length === 0;
    },
    working() {
      return c;
    },
    stats: ie,
    canEdit() {
      return !!i;
    },
    refreshControls: Ee,
    refreshColors() {
      if (d) {
        for (const w of d.querySelectorAll("[data-air-net]")) w.setAttribute("stroke", te(+w.dataset.airNet));
        for (const w of d.querySelectorAll("[data-editor-bit]")) w.setAttribute("stroke", te(+w.dataset.editorBit));
      }
    },
    cleanExport(w) {
      for (const C of w.querySelectorAll("[data-block-active]")) C.removeAttribute("data-block-active");
      for (const C of w.querySelectorAll("[data-view-hidden]")) C.remove();
      for (const C of w.querySelectorAll("[data-segment-index],[data-source-ref],[data-view-anchor],[data-original-arrow]"))
        C.removeAttribute("data-segment-index"), C.removeAttribute("data-source-ref"), C.removeAttribute("data-view-anchor"), C.removeAttribute("data-original-arrow");
      for (const C of w.querySelectorAll("[data-brush-dimmed]"))
        C.style.removeProperty("opacity"), C.removeAttribute("data-brush-dimmed");
      for (const C of w.querySelectorAll("[data-label-id]")) C.removeAttribute("data-label-id");
      for (const C of w.querySelectorAll("[data-editor-overlay],[data-route-preview]")) C.remove();
      for (const C of w.querySelectorAll("[data-editor-component]"))
        C.removeAttribute("data-editor-component"), C.style.removeProperty("opacity");
    }
  };
}
function On(t, e) {
  const n = /* @__PURE__ */ new Map(), s = (r, a, l) => {
    if (!n.has(r) || !n.has(a)) throw Error("Layout template has an unresolved control/reference.");
    n.get(r).edges.push([a, ">" + l]), n.get(a).edges.push([r, "<" + l]);
  };
  for (const r of Object.values(t.nodes)) n.set("n:" + r.name, { id: r.name, kind: "net", label: "net:" + (e.has(r.name) ? r.name : ""), edges: [] });
  for (const r of t.components) {
    const a = Object.keys(r.terminals).sort();
    n.set("c:" + r.name, { id: r.name, kind: "cell", component: r, label: JSON.stringify([r.kind, a, r.synthetic ? Number(r.name.split("/").at(-1)) : null]), edges: [] });
  }
  for (const r of t.components) {
    const a = "c:" + r.name;
    for (const [i, d] of Object.entries(r.terminals)) s(a, "n:" + d, "pin:" + i);
    for (const [i, d] of (r.controlSources || []).entries()) s(a, "c:" + d, "control:" + i);
    for (const [i, d] of (r.coupledInductors || []).entries()) s(a, "c:" + d, "coupled:" + i);
    let l = 0;
    for (const i of (r.value || "").matchAll(/\b(V|I|Ix)\s*\(([^()]+)\)/gi)) {
      const d = i[1].toLowerCase();
      for (const [o, c] of i[2].split(",").map((g) => g.trim()).entries()) s(a, (d === "v" ? "n:" : "c:") + c, "expression:" + d + ":" + l + ":" + o);
      l++;
    }
  }
  return n;
}
function Dr(t, e, n, s) {
  if (t.size !== e.size) return null;
  const r = [...t.values(), ...e.values()];
  let a = new Map(r.map((m) => [m, m.label]));
  for (let m = 0; m < r.length; m++) {
    if (performance.now() > s.deadline) throw Error("Structure matching exceeded its search budget; no layout was changed.");
    const h = new Array(r.length);
    for (let _ = 0; _ < r.length; _++) {
      const N = r[_], A = _ < t.size ? t : e;
      h[_] = JSON.stringify([a.get(N), N.edges.map(([k, M]) => [M, a.get(A.get(k))]).sort((k, M) => JSON.stringify(k).localeCompare(JSON.stringify(M)))]);
    }
    const E = new Map([...new Set(h)].sort().map((_, N) => [_, N])), f = new Map(r.map((_, N) => [_, E.get(h[N])])), b = new Set(a.values()).size;
    if (a = f, E.size === b) break;
  }
  const l = (m) => {
    const h = /* @__PURE__ */ new Map();
    for (const [E, f] of m) {
      const b = a.get(f);
      h.has(b) || h.set(b, []), h.get(b).push(E);
    }
    return h;
  }, i = l(t), d = l(e);
  if ([...i].some(([m, h]) => h.length !== d.get(m)?.length)) return null;
  const o = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Set(), g = (m, h, E) => m.get(h).edges.filter(([f]) => f === E).map(([, f]) => f).sort().join("|"), p = (m, h) => {
    if (g(t, m, m) !== g(e, h, h)) return !1;
    for (const [E, f] of o) if (g(t, m, E) !== g(e, h, f)) return !1;
    return n(t.get(m), e.get(h));
  };
  function u() {
    if (--s.states < 0 || performance.now() > s.deadline) throw Error("Structure matching exceeded its search budget; no layout was changed.");
    if (o.size === t.size) return !0;
    let m, h;
    for (const [f, b] of t) {
      if (o.has(f)) continue;
      const _ = d.get(a.get(b)).filter((N) => !c.has(N) && p(f, N));
      if (!_.length) return !1;
      if ((!h || _.length < h.length) && (m = f, h = _, _.length === 1))
        break;
    }
    const E = (f) => f.split("/").at(-1);
    h.sort((f, b) => (E(b) === E(m)) - (E(f) === E(m)) || f.localeCompare(b));
    for (const f of h) {
      if (o.set(m, f), c.add(f), u()) return !0;
      o.delete(m), c.delete(f);
    }
    return !1;
  }
  return u() ? o : null;
}
function Br(t, e, n, { maxStates: s = 5e4, timeout: r = 1500 } = {}) {
  if (!e || !n || e === n || !t.contexts[e] || !t.contexts[n]) throw Error("Choose two different subcircuit blocks.");
  const a = new Set(t.ir.globals.map((m) => At([], m))), l = { states: s, deadline: performance.now() + r }, i = /* @__PURE__ */ new Map(), d = /* @__PURE__ */ new Map(), o = (m) => (d.has(m) || d.set(m, Xe(t, { focus: m })), d.get(m)), c = (m, h) => {
    const E = JSON.stringify([m, h]);
    if (i.has(E)) return i.get(E);
    const f = o(m), b = o(h), _ = On(f, a), N = On(b, a), A = Dr(_, N, (k, M) => k.kind !== "cell" || !k.component.block || !!c(k.component.instanceId, M.component.instanceId), l);
    return i.set(E, A), A;
  };
  if (!c(e, n)) throw Error("Subcircuit structures differ; no layout was changed.");
  const p = [];
  function u(m, h) {
    const E = o(m), f = o(h), b = i.get(JSON.stringify([m, h])), _ = /* @__PURE__ */ new Map(), N = /* @__PURE__ */ new Map();
    for (const [A, k] of b) A.startsWith("c:") ? _.set(A.slice(2), k.slice(2)) : N.set(E.nodes[A.slice(2)].bit, f.nodes[k.slice(2)].bit);
    p.push({ source: m, target: h, sourceCircuit: E, targetCircuit: f, components: _, bits: N });
    for (const A of E.components.filter((k) => k.block)) u(A.instanceId, f.components.find((k) => k.name === _.get(A.name)).instanceId);
  }
  return u(e, n), { ...p[0], instances: p };
}
function Ur(t, e, n, { targetLabels: s = /* @__PURE__ */ new Map(), targetOverrides: r = [] } = {}) {
  const a = new Map(n.components), l = new Map(e.components.map((o) => [o.id, o])), i = new Map(r.map((o) => [o.id, o]));
  for (const o of t.components.filter((c) => c.decoration)) {
    const c = n.bits.get(o.ports[0]?.bit), g = e.components.find((p) => p.decoration && p.ports[0]?.bit === c);
    if (!g) throw Error("Template and target ground symbols differ.");
    a.set(o.id, g.id);
  }
  const d = t.components.map((o) => {
    const c = a.get(o.id), g = l.get(c);
    if (!g) throw Error("Template and target symbols differ.");
    const p = Yn(o, g);
    if (!p) throw Error("Subcircuits are topologically identical, but target symbol geometry cannot fit the template: " + c + ". No layout was changed.");
    return { ...p, ports: o.ports.map((u) => ({ ...u, bit: n.bits.get(u.bit) })) };
  });
  return jr(d, t, n, a, i, s, e);
}
function Yn(t, e) {
  if (t.ports.length !== e.ports.length) return null;
  if (t.blockShape)
    try {
      e = Bt(e, t);
    } catch {
      return null;
    }
  const n = [t.editorMatrix || [1, 0, 0, 1, 0, 0], ...[1, -1].flatMap((l) => [1, -1].flatMap((i) => [[l, 0, 0, i, l < 0 ? e.width : 0, i < 0 ? e.height : 0], [0, l, i, 0, i < 0 ? e.height : 0, l < 0 ? e.width : 0]]))], s = { NORTH: [0, -1], SOUTH: [0, 1], WEST: [-1, 0], EAST: [1, 0] }, r = (l, i) => Math.abs(l - i) < 1e-3, a = n.find((l) => {
    const i = [[0, 0], [e.width, 0], [0, e.height], [e.width, e.height]].map(([d, o]) => [l[0] * d + l[2] * o + l[4], l[1] * d + l[3] * o + l[5]]);
    return !r(Math.min(...i.map((d) => d[0])), 0) || !r(Math.min(...i.map((d) => d[1])), 0) || !r(Math.max(...i.map((d) => d[0])), t.width) || !r(Math.max(...i.map((d) => d[1])), t.height) ? !1 : t.ports.every((d) => {
      const o = e.ports.find((m) => m.pin === d.pin);
      if (!o) return !1;
      const [c, g] = s[o.side], [p, u] = s[d.side];
      return r(t.x + l[0] * (o.x - e.x) + l[2] * (o.y - e.y) + l[4], d.x) && r(t.y + l[1] * (o.x - e.x) + l[3] * (o.y - e.y) + l[5], d.y) && l[0] * c + l[2] * g === p && l[1] * c + l[3] * g === u;
    });
  });
  return a ? { ...e, x: t.x, y: t.y, width: t.width, height: t.height, ports: t.ports.map((l) => ({ ...l, bit: e.ports.find((i) => i.pin === l.pin).bit })), ...!a.every((l, i) => l === [1, 0, 0, 1, 0, 0][i]) || t.editorMatrix ? { editorMatrix: a } : {} } : null;
}
function jr(t, e, n, s, r, a, l) {
  const i = { components: t, segments: e.segments.map((d) => ({ ...d, bit: n.bits.get(d.bit), a: { ...d.a }, b: { ...d.b } })) };
  return e.manualGroups?.length && (i.manualGroups = e.manualGroups.map((d) => ({ ...d, members: d.members.map((o) => s.get(o)) }))), e.labelOverrides?.length && (i.labelOverrides = e.labelOverrides.flatMap((d) => {
    const o = s.get(d.owner);
    if (!o) return [];
    const c = Pt(o, d.index), g = r.get(c), p = g?.text ?? a.get(c);
    if (p === void 0) throw Error("Template and target label slots differ.");
    return [{ ...d, id: c, owner: o, text: p, automatic: g ? !!g.automatic : !0, orientation: [...d.orientation] }];
  })), yt(l, i, 4);
}
const Zt = 4, Nt = "http://www.w3.org/2000/svg";
function kt(t, e, n = !0, s = null) {
  let r = t.querySelector("defs[data-coordinate-grid]"), a = t.querySelector("rect[data-coordinate-grid]");
  if (!r) {
    r = document.createElementNS(Nt, "defs"), r.dataset.coordinateGrid = "true";
    const u = document.createElementNS(Nt, "pattern");
    u.id = "spice-coordinate-grid", u.setAttribute("patternUnits", "userSpaceOnUse");
    const m = document.createElementNS(Nt, "path");
    m.setAttribute("fill", "none"), m.setAttribute("stroke", "#737b83"), m.setAttribute("stroke-opacity", ".38"), m.setAttribute("stroke-width", ".55"), m.setAttribute("vector-effect", "non-scaling-stroke"), u.append(m), r.append(u), a = document.createElementNS(Nt, "rect"), a.dataset.coordinateGrid = "true", a.setAttribute("fill", "url(#spice-coordinate-grid)"), a.setAttribute("stroke", "none"), a.setAttribute("pointer-events", "none"), t.prepend(a), t.prepend(r);
  }
  const l = r.firstElementChild, i = e || 8;
  l.setAttribute("width", i), l.setAttribute("height", i), l.firstElementChild.setAttribute("d", `M${i},0 H0 V${i}`), a.setAttribute("visibility", n && e ? "visible" : "hidden");
  let d = l.querySelector("[data-minor-grid]");
  d || (d = l.firstElementChild.cloneNode(), d.setAttribute("data-minor-grid", "true"), d.setAttribute("stroke-opacity", ".16"), l.append(d));
  const o = [];
  for (let u = Zt; u < i; u += Zt) o.push(`M${u},0 V${i} M0,${u} H${i}`);
  d.setAttribute("d", o.join(" ")), t.dataset.displayGridStep = String(i);
  let c = s;
  const g = t.closest(".spice-preview"), p = t.isConnected && g ? t.getScreenCTM() : null;
  if (p) {
    const u = g.getBoundingClientRect(), m = p.inverse(), h = [[u.left - 1, u.top - 1], [u.right + 1, u.top - 1], [u.right + 1, u.bottom + 1], [u.left - 1, u.bottom + 1]].map(([b, _]) => new DOMPoint(b, _).matrixTransform(m)), E = Math.min(...h.map((b) => b.x)), f = Math.min(...h.map((b) => b.y));
    c = { x: E, y: f, w: Math.max(...h.map((b) => b.x)) - E, h: Math.max(...h.map((b) => b.y)) - f };
  }
  if (!c) {
    const u = t.getAttribute("viewBox").split(/[ ,]+/).map(Number);
    c = { x: u[0], y: u[1], w: u[2], h: u[3] };
  }
  for (const [u, m] of Object.entries({ x: c.x, y: c.y, width: c.w, height: c.h })) a.setAttribute(u, m);
}
const Vr = `<svg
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
  <circle cx="6" cy="19" r="3" />
  <path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15" />
  <circle cx="18" cy="5" r="3" />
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
  <path d="M21 21H8a2 2 0 0 1-1.42-.587l-3.994-3.999a2 2 0 0 1 0-2.828l10-10a2 2 0 0 1 2.829 0l5.999 6a2 2 0 0 1 0 2.828L12.834 21" />
  <path d="m5.082 11.09 8.828 8.828" />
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
  <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
  <path d="M21 3v5h-5" />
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
  <path d="m17 3-5 5-5-5h10" />
  <path d="m17 21-5-5-5 5h10" />
  <path d="M4 12H2" />
  <path d="M10 12H8" />
  <path d="M16 12h-2" />
  <path d="M22 12h-2" />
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
  <path d="m3 7 5 5-5 5V7" />
  <path d="m21 7-5 5 5 5V7" />
  <path d="M12 20v2" />
  <path d="M12 14v2" />
  <path d="M12 8v2" />
  <path d="M12 2v2" />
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
  <circle cx="11" cy="11" r="8" />
  <line x1="21" x2="16.65" y1="21" y2="16.65" />
  <line x1="11" x2="11" y1="8" y2="14" />
  <line x1="8" x2="14" y1="11" y2="11" />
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
  <circle cx="11" cy="11" r="8" />
  <line x1="21" x2="16.65" y1="21" y2="16.65" />
  <line x1="8" x2="14" y1="11" y2="11" />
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
  <path d="M8 3H5a2 2 0 0 0-2 2v3" />
  <path d="M21 8V5a2 2 0 0 0-2-2h-3" />
  <path d="M3 16v3a2 2 0 0 0 2 2h3" />
  <path d="M16 21h3a2 2 0 0 0 2-2v-3" />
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
  <path d="M9 14 4 9l5-5" />
  <path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11" />
</svg>
`, $r = `<svg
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
  <path d="m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72" />
  <path d="m14 7 3 3" />
  <path d="M5 6v4" />
  <path d="M19 14v4" />
  <path d="M10 2v2" />
  <path d="M7 8H3" />
  <path d="M21 16h-4" />
  <path d="M11 3H9" />
</svg>
`, Ht = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-pin"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg>
`, Zr = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-expand"><path d="m15 15 6 6"/><path d="m15 9 6-6"/><path d="M21 16v5h-5"/><path d="M21 8V3h-5"/><path d="M3 16v5h5"/><path d="m3 21 6-6"/><path d="M3 8V3h5"/><path d="M9 9 3 3"/></svg>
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
  <path d="m15 15 6 6m-6-6v4.8m0-4.8h4.8" />
  <path d="M9 19.8V15m0 0H4.2M9 15l-6 6" />
  <path d="M15 4.2V9m0 0h4.8M15 9l6-6" />
  <path d="M9 4.2V9m0 0H4.2M9 9 3 3" />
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
  <rect width="18" height="18" x="3" y="3" rx="2" />
  <path d="M9 3v18" />
  <path d="M9 15h12" />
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
  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
  <polyline points="7 10 12 15 17 10" />
  <line x1="12" x2="12" y1="15" y2="3" />
</svg>
`, ni = `<svg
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
`, oi = `<svg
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
`, ri = `<svg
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
`, ii = `<svg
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
`, si = `<svg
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
`, ai = `<svg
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
`, li = `<svg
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
`, ci = `<svg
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
`, di = `<svg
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
`, ui = `<svg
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
`, fi = `<svg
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
`, pi = `<svg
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
`, hi = `<svg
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
`, mi = `<svg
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
`, gi = `<svg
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
`, bi = `<svg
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
`, yi = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <path d="M12 12v5.5a1 1 0 01-7 0V10"/>
  <path d="M17 21v-2a1 1 0 01-1-1v-2"/>
  <path d="M19 13.343V6.5a3.5 3.5 0 00-6.997-.154"/>
  <path d="M19 19h-2"/>
  <path d="m2 2 20 20"/>
  <path d="M20 14a2 2 0 012 2v.343"/>
  <path d="M3 5h2"/>
  <path d="M8 8a2 2 0 01-2 2H4a2 2 0 01-2-2V6a1 1 0 011-1V3"/>
</svg>
`, wi = `<svg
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
`, xi = `<svg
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
`, vi = `<svg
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
`, Ei = `<svg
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
`, Si = `<svg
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
`, Ni = `<svg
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
function ki(t) {
  const e = { select: oi, box: ri, move: Vr, route: Gr, erase: Fr, rotate: Qr, "mirror-x": zr, "mirror-y": Hr }, n = { left: si, right: li, top: ci, bottom: ui, "center-x": ai, "center-y": di, "space-x": fi, "space-y": pi }, s = { "zoom-in": qr, "zoom-out": Wr, fit: Xr, "wire-undo": Kr, "wire-redo": $r, "auto-route": Yr, "pin-editor": Ht, "pin-info": Ht, "pin-details": Ht, fullscreen: Zr, "exit-fullscreen": Jr, "reset-windows": ei, "open-download": ti, upload: ni }, r = (d, o) => {
    if (!d) return;
    const c = d.title || d.getAttribute("aria-label") || d.textContent;
    d.setAttribute("aria-label", c), d.title = c, d.innerHTML = o, d.firstElementChild.setAttribute("aria-hidden", "true"), d.firstElementChild.setAttribute("focusable", "false"), d.classList.add("spice-icon-button");
  };
  r(t.querySelector("#spice-copy"), ii), r(t.querySelector("#spice-label-delete"), Si), r(t.querySelector("#spice-label-reset-all"), Ni);
  for (const d of t.querySelectorAll("[data-text-icon]"))
    d.innerHTML = { font: xi, size: vi, verbosity: Ei }[d.dataset.textIcon], d.setAttribute("aria-hidden", "true");
  r(t.querySelector("#spice-label-edit"), hi), r(t.querySelector("#spice-group"), mi), r(t.querySelector("#spice-block-edit"), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="16" rx="2"/><path d="M2 8h3M2 16h3M19 8h3M19 16h3M9 14l6-6M11 8h4v4"/></svg>'), r(t.querySelector("#spice-layout-brush"), gi), r(t.querySelector("#spice-interactive"), bi), r(t.querySelector("#spice-flywire"), yi);
  const a = t.querySelector("#spice-generate");
  r(a, wi), a.setAttribute("aria-label", "Generate schematic"), a.classList.remove("spice-icon-button"), a.classList.add("spice-generate-button");
  const l = a.querySelector("svg");
  Object.assign(l.style, { width: "1em", height: "1em", color: "#fff", stroke: "#fff" });
  for (const d of l.querySelectorAll("path")) Object.assign(d.style, { stroke: "#fff", fill: "none" });
  const i = document.createElement("span");
  i.textContent = "Generate", a.prepend(i);
  for (const [d, o] of Object.entries(n)) r(t.querySelector(`[data-editor-arrange="${d}"]`), o);
  for (const [d, o] of Object.entries(e)) r(t.querySelector(`[data-editor-mode="${d}"]`), o);
  for (const [d, o] of Object.entries(s)) r(t.querySelector("#spice-" + d), o);
}
const qt = (t, e) => Math.max(0, Math.min(t.x + t.w, e.x + e.w) - Math.max(t.x, e.x)) * Math.max(0, Math.min(t.y + t.h, e.y + e.h) - Math.max(t.y, e.y)), _i = (t, e) => [...t].reduce((n, s) => n + (s.charCodeAt(0) > 255 ? 1 : 0.64), 0) * e;
function Ci(t, e, n = 12) {
  const s = [], r = t.map((l) => ({ x: l.x, y: l.y, w: l.w, h: l.h }));
  for (const [l, i] of t.entries()) {
    if (!i.labels.length) continue;
    const d = Math.max(...i.labels.map((m) => _i(m.text, n))) + 4, o = i.labels.length * (n + 4), c = [];
    for (const m of [5, 14, 28, 48]) {
      const h = { x: i.x + (i.w - d) / 2, y: i.y - m - o, w: d, h: o }, E = { x: i.x + (i.w - d) / 2, y: i.y + i.h + m, w: d, h: o }, f = { x: i.x + i.w + m, y: i.y + (i.h - o) / 2, w: d, h: o }, b = { x: i.x - m - d, y: i.y + (i.h - o) / 2, w: d, h: o };
      c.push(...i.w > i.h ? [h, E, f, b] : [f, b, h, E]);
    }
    const g = (m) => e.reduce((h, E) => {
      const f = Math.min(E.a.x, E.b.x), b = Math.min(E.a.y, E.b.y), _ = { x: f - 1, y: b - 1, w: Math.abs(E.a.x - E.b.x) + 2, h: Math.abs(E.a.y - E.b.y) + 2 };
      return h + qt(m, _) * 2;
    }, 0);
    let p = null, u = 1 / 0;
    for (const [m, h] of c.entries()) {
      const E = r.reduce((f, b, _) => f + (_ === l ? 0 : qt(h, b)) * 500, 0) + s.reduce((f, b) => f + qt(h, b) * 100, 0) + g(h) + m * 3;
      E < u && (u = E, p = h);
    }
    i.labels.forEach((m, h) => {
      m.x = p.x - i.x, m.y = p.y - i.y + n + h * (n + 4);
    }), s.push(p);
  }
  const a = [...r, ...s];
  return { x: Math.min(0, ...a.map((l) => l.x)), y: Math.min(0, ...a.map((l) => l.y)), right: Math.max(0, ...a.map((l) => l.x + l.w)), bottom: Math.max(0, ...a.map((l) => l.y + l.h)) };
}
const Ai = (t) => {
  const e = t?.match(/translate\(([^, ]+)[, ]+([^ )]+)\)/);
  return e ? { x: +e[1], y: +e[2] } : { x: 0, y: 0 };
};
function Mi(t, e = 12) {
  const n = [...t.children].filter((a) => a.localName === "g" && a.id.startsWith("cell_") && !a.hasAttribute("data-view-hidden")).map((a) => ({ ...Ai(a.getAttribute("transform")), w: +a.getAttribute("s:width"), h: +a.getAttribute("s:height"), labels: [...a.children].filter((l) => l.localName === "text" && l.hasAttribute("data-layout-label") && !l.closest("[data-view-hidden]")).map((l) => ({ node: l, text: l.textContent })) }));
  for (const a of n) {
    const l = a.labels[0]?.node.parentElement.dataset.viewAnchor;
    if (!l) continue;
    const i = JSON.parse(l);
    a.origin = { x: a.x, y: a.y }, a.x += i.x, a.y += i.y, a.w = i.width, a.h = i.height;
  }
  const s = [...t.children].filter((a) => a.localName === "line" && a.hasAttribute("data-net") && !a.hasAttribute("data-view-hidden")).map((a) => ({ a: { x: +a.getAttribute("x1"), y: +a.getAttribute("y1") }, b: { x: +a.getAttribute("x2"), y: +a.getAttribute("y2") } })), r = Ci(n, s, e);
  for (const a of n) for (const l of a.labels)
    l.node.setAttribute("x", l.x + (a.origin ? a.x - a.origin.x : 0)), l.node.setAttribute("y", l.y + (a.origin ? a.y - a.origin.y : 0)), l.node.setAttribute("text-anchor", "start"), l.node.setAttribute("pointer-events", "none");
  return t.dataset.labelBounds = JSON.stringify(r), r;
}
function Oi(t) {
  const e = ["edit", "text"].map((c, g) => ({
    name: c,
    button: t(g ? "label-edit" : "interactive"),
    inner: t(c + "-tools-inner"),
    reveal: t(c + "-tools-reveal")
  })), [n, s] = e, r = [];
  for (const c of n.inner.querySelectorAll(':scope > [data-editor-mode]:not([data-editor-mode="route"],[data-editor-mode="erase"],[data-editor-mode="symbol"]),:scope > .spice-arrange-tools,:scope > #spice-wire-undo,:scope > #spice-wire-redo')) {
    const g = document.createComment("shared tool");
    c.before(g), r.push({ node: c, anchor: g });
  }
  let a = "";
  function l() {
    for (const c of e) c.reveal.style.width = a === c.name ? c.inner.scrollWidth + "px" : "0px";
  }
  function i(c) {
    a = c;
    for (const { node: g, anchor: p } of r) c === "text" ? s.inner.append(g) : p.after(g);
    for (const { button: g, reveal: p, name: u } of e) {
      const m = u === c;
      g.setAttribute("aria-pressed", String(m)), g.setAttribute("aria-expanded", String(m)), g.title = u === "text" ? m ? "Exit Text (T)" : "Text tools (T)" : m ? "Exit Edit" : "Edit schematic", g.setAttribute("aria-label", g.title), p.inert = !m, p.classList.toggle("is-open", m);
    }
    l();
  }
  const d = new ResizeObserver(l);
  for (const { inner: c } of e) d.observe(c);
  const o = n.button.parentElement;
  return o.addEventListener("wheel", (c) => {
    o.scrollWidth <= o.clientWidth || c.ctrlKey || !c.deltaY || (c.preventDefault(), o.scrollLeft += c.deltaY);
  }, { passive: !1 }), i(""), { mode: () => a, set: i, enabled: () => a === "edit" };
}
function Ti(t) {
  const e = t("diagnostics"), n = t("messages"), s = t("toggle-log");
  let r = 0, a = !0, l = !1;
  function i(m) {
    n.dataset.expanded = String(m), s.setAttribute("aria-expanded", String(m)), e.hidden = !m;
  }
  s.onclick = () => i(s.getAttribute("aria-expanded") !== "true");
  let d = [];
  const o = () => [e.clientWidth, e.clientHeight], c = () => o().some((m, h) => m !== d[h]);
  function g() {
    l || (l = !0, requestAnimationFrame(() => {
      a && (e.scrollTop = e.scrollHeight), d = o(), l = !1;
    }));
  }
  e.setAttribute("role", "log"), e.setAttribute("aria-live", "polite"), e.setAttribute("aria-relevant", "additions"), e.setAttribute("aria-label", "Schematic activity log"), e.tabIndex = 0, e.addEventListener("scroll", () => {
    if (c()) {
      d = o(), a && g();
      return;
    }
    l || (a = e.scrollHeight - e.scrollTop - e.clientHeight < 24);
  }), new ResizeObserver(() => {
    d = o(), a && g();
  }).observe(e);
  function u({ message: m, severity: h = "info", category: E = "Tools", line: f, source: b }) {
    if (!m) return;
    const _ = a, N = /* @__PURE__ */ new Date(), A = document.createElement("li"), k = document.createElement("time"), M = document.createElement("span"), I = document.createElement("strong");
    h = ["error", "warning", "info"].includes(h) ? h : "info", A.className = h, A.dataset.logSequence = String(++r), A.dataset.logCategory = E, A.dataset.logSeverity = h, k.dateTime = N.toISOString(), k.textContent = N.toLocaleTimeString([], { hour12: !1, hour: "2-digit", minute: "2-digit", second: "2-digit" }), k.title = k.dateTime, I.textContent = h.toUpperCase() + " · " + E + " ", M.append(I, document.createTextNode((b && b !== "input.cir" ? b + " · " : "") + (f ? "line " + f + " · " : "") + m)), A.append(k, M), e.append(A), t("message-count").textContent = r + " entries", h !== "info" && i(!0), _ && g();
  }
  return { append: u };
}
const Tn = (t, e, n) => ({ ...t, x: e, y: n, ports: t.ports.map((s) => ({ ...s, x: s.x + e - t.x, y: s.y + n - t.y })) }), Ii = (t, e) => Math.max(e.a.x, e.b.x) >= t.x && Math.min(e.a.x, e.b.x) <= t.x + t.width && Math.max(e.a.y, e.b.y) >= t.y && Math.min(e.a.y, e.b.y) <= t.y + t.height;
function Li(t, e, n, s, r, a) {
  const l = Ge(e.map((g) => It(g, a)), n), i = new Set(t.ports.map((g) => g.bit)), d = e.flatMap((g) => g.ports.filter((p) => i.has(p.bit))), o = (g, p) => {
    const u = Tn(t, g, p), m = It(u, a);
    return !l.some((h) => h.x <= m.x + m.width + r && h.x + h.width >= m.x - r && h.y <= m.y + m.height + r && h.y + h.height >= m.y - r) && !s.some((h) => Ii(m, h) || u.ports.some((E) => ve(E, h))) && u.ports.every((h) => h.x % r === 0 && h.y % r === 0) ? u : null;
  };
  for (const g of [t, ...d.slice(0, 6)]) {
    const p = t.x + Math.round((g.x - t.x) / r) * r, u = t.y + Math.round((g.y - t.y) / r) * r;
    for (let m = 0; m <= 12; m++) for (const [h, E] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
      const f = o(p + h * m * r * 3, u + E * m * r * 3);
      if (f) return f;
    }
  }
  const c = Math.max(0, ...l.map((g) => g.x + g.width), ...s.map((g) => Math.max(g.a.x, g.b.x)));
  return Tn(t, t.x + Math.ceil((c + 16 - t.x) / r) * r, t.y);
}
function Ri(t, e, n, s = 4, r = !1) {
  const a = new Map(t.components.map((f) => [f.id, f])), l = [], i = [];
  for (const f of e.components) {
    const b = a.get(f.id), _ = b && Yn(b, f);
    _ ? l.push(_) : i.push(f);
  }
  if (!l.some((f) => !f.decoration)) return null;
  const d = new Set(l.map((f) => f.id)), o = (t.manualGroups || []).map((f) => ({ ...f, members: f.members.filter((b) => d.has(b)) })).filter((f) => f.members.length >= 2), c = /* @__PURE__ */ new Map(), g = /* @__PURE__ */ new Set(), p = /* @__PURE__ */ new Map();
  for (const f of l) for (const b of f.ports) {
    const _ = a.get(f.id).ports.find((N) => N.pin === b.pin);
    c.has(_.bit) || c.set(_.bit, /* @__PURE__ */ new Set()), c.get(_.bit).add(b.bit), p.has(b.bit) || p.set(b.bit, []), p.get(b.bit).push(b);
  }
  for (const f of t.components) if (!d.has(f.id)) for (const b of f.ports) g.add(b.bit);
  const u = /* @__PURE__ */ new Map();
  for (const [f, b] of c) {
    if (b.size !== 1) continue;
    const [_] = b;
    if (!g.has(f)) continue;
    const N = t.segments.filter((k) => k.bit === f), { segments: A } = Gn(N, p.get(_), [], { partial: !0, keepBreaks: !0 });
    u.set(f, A.map((k) => ({ ...k, bit: _ })));
  }
  const m = t.segments.flatMap((f) => {
    const b = c.get(f.bit);
    if (b?.size !== 1) return [];
    if (u.has(f.bit)) {
      const _ = u.get(f.bit);
      return u.set(f.bit, []), _;
    }
    return [{ ...f, bit: [...b][0] }];
  });
  for (const f of i) l.push(Li(f, l, o, m, s, r));
  const h = new wt({ ...e, components: l, segments: m }, { step: s }), E = h.pins();
  return h.segments = h.segments.filter((f) => !E.some((b) => b.bit !== f.bit && ve(b, f))), h.manualGroups = o, h.labelOverrides = (t.labelOverrides || []).filter((f) => d.has(f.owner) && n.has(f.id)), yt(e, h.snapshot(), s);
}
const In = tt.filter.source, G = (t) => document.getElementById("spice-" + t), Se = G("app"), Be = Oi(G);
if (Se) {
  let a = function(O, { severity: H = "info", category: q = "Rendering" } = {}) {
    n.textContent = O, s.append({ message: O, severity: H, category: q });
  }, X = function() {
    const O = te().verbosity;
    G("verbosity-value").textContent = O + " · " + Cn[O], G("verbosity").setAttribute("aria-valuetext", Cn[O]), G("verbosity-label").title = "0 Off · 1 Transistor names · 2 All component names · 3 Names and values · 4 All labels including pins";
  }, ie = function() {
    const O = e.querySelector("svg");
    if (!O || !u || !p) return;
    o?.resetLabelDisplay();
    const H = Number(G("size").value);
    Sr(O, u, { ...te(), font: G("font").value, fontSize: H }, o?.labels() || []);
    const q = Mi(O, H), w = o?.placeLabels() || q;
    O.dataset.labelBounds = JSON.stringify(w);
    const C = Math.min(A.x, w.x - 20), T = Math.min(A.y, w.y - 20);
    A = { x: C, y: T, w: Math.max(A.x + A.w, w.right + 20) - C, h: Math.max(A.y + A.h, w.bottom + 20) - T }, c && er(O, g, c), o?.refreshColors(), kt(O, F(), G("show-grid").checked, N);
    const R = O.cloneNode(!0);
    o?.cleanExport(R), R.setAttribute("width", A.w), R.setAttribute("height", A.h), R.setAttribute("viewBox", `${A.x} ${A.y} ${A.w} ${A.h}`), kt(R, F(), G("show-grid").checked, A), p = new XMLSerializer().serializeToString(R), G("source").value = p;
  }, xe = function(O) {
    const H = G("example-info");
    if (H && (H.replaceChildren(), !!O && (H.append(document.createTextNode(O.description + " ")), O.url))) {
      const q = document.createElement("a");
      q.href = O.url, q.target = "_blank", q.rel = "noopener noreferrer", q.textContent = O.reference, H.append(q);
    }
  }, Ee = function() {
    o.invalidate(), se.setEnabled(!1), l = null, i = null, p = "", ee(), xe(Object.values(tt).find((O) => O.source === t.value)), n.textContent = "Input changed — generate to refresh the schematic.";
  }, at = function() {
    if (X(), !(!p || _)) {
      if (Be.enabled() && !o.working()) {
        o.setMode("edit");
        return;
      }
      ie(), o.refreshControls();
    }
  }, ze = function() {
    !G("size").checkValidity() || !G("size").value || _ || !p || (o.changeFont(P()), ie());
  }, De = function(O) {
    for (const H of O) {
      const q = JSON.stringify([H.severity, H.line, H.message, H.source]);
      r.has(q) || (r.add(q), s.append({ ...H, category: "Parser / rendering" }));
    }
  }, _e = function() {
    !_ && p && K.set(f, { ...N }), e.querySelector("svg")?.setAttribute("viewBox", `${N.x} ${N.y} ${N.w} ${N.h}`);
    const O = e.querySelector("svg");
    O && kt(O, F(), G("show-grid").checked, N), o?.rescaleHandles(), G("zoom-level").textContent = Math.round(A.w / N.w * 100) + "%";
  }, v = function(O, H = N.x + N.w / 2, q = N.y + N.h / 2) {
    if (!e.querySelector("svg")) return;
    const w = Math.max(0.05, Math.min(10, N.w * O / A.w)) * A.w / N.w;
    N = { x: H + (N.x - H) * w, y: q + (N.y - q) * w, w: N.w * w, h: N.h * w }, _e();
  }, D = function(O) {
    const H = new URLSearchParams();
    O && H.set("instance", O);
    const q = H.toString();
    location.hash.slice(1) === q ? (f = O, ue()) : location.hash = q;
  }, L = function() {
    f = new URLSearchParams(location.hash.slice(1)).get("instance") || "";
  }, re = function() {
    const O = !!(b && b !== f && m?.contexts[b]);
    G("selection-actions").hidden = !O, G("open-instance").href = "#" + new URLSearchParams({ instance: b });
  }, Z = function() {
    G("breadcrumbs").replaceChildren();
    const O = (q, w) => {
      const C = document.createElement("button");
      C.type = "button", C.textContent = q, C.onclick = () => D(w), C.disabled = w === f, G("breadcrumbs").append(C);
    };
    if (O("Top", ""), f) {
      const q = m.contexts[f].path;
      for (let w = 0; w < q.length; w++) O(q[w], q.slice(0, w + 1).map(encodeURIComponent).join("/"));
    }
    G("instances").replaceChildren();
    const H = (q, w) => {
      for (const C of q.children) {
        const T = document.createElement("div");
        T.className = "spice-instance-row", T.style.setProperty("--depth", Math.min(w, 8)), T.dataset.instance = C.id;
        const R = document.createElement("a");
        R.href = "#" + new URLSearchParams({ instance: C.id }), R.textContent = C.name + " · " + C.definition, R.title = "Open " + C.id + " as its own sheet";
        const W = document.createElement("span");
        if (W.className = "spice-help", W.textContent = Object.entries(C.params).map(([U, Q]) => U + "=" + Q).join(" · "), T.append(R), W.textContent) {
          const U = document.createElement("details"), Q = document.createElement("summary");
          Q.textContent = "Parameters", U.append(Q, W), T.append(U);
        }
        G("instances").append(T), H(C, w + 1);
      }
    };
    H(m.contexts[f], 0), G("hierarchy-panel").hidden = !m.contexts[f].children.length, G("focus-title").textContent = f ? f + " / " + m.contexts[f].definition : "Top-level schematic", re();
  }, Ce = function(O) {
    let H = !1;
    const q = O.some((C) => C.kind === "netlist"), w = [];
    G("upload-choices").replaceChildren(), G("upload-error").textContent = "";
    for (const C of O) {
      const T = document.createElement("label"), R = document.createElement("span"), W = document.createElement("select");
      R.textContent = C.name, W.setAttribute("aria-label", "Role for " + C.name);
      for (const [Q, J] of [["netlist", "Main netlist"], ["library", "Library / include"]]) {
        const B = document.createElement("option");
        B.value = Q, B.textContent = J, W.append(B);
      }
      const U = !H && (C.kind === "netlist" || C.kind === "unknown" && !q);
      W.value = U ? "netlist" : "library", U && (H = !0), w.push(W), T.append(R, W), G("upload-choices").append(T);
    }
    return G("confirm-upload").onclick = () => {
      try {
        hn(O.map((C, T) => ({ ...C, kind: w[T].value }))), ae.close("apply");
      } catch (C) {
        G("upload-error").textContent = C.message;
      }
    }, new Promise((C) => {
      ae.returnValue = "cancel", ae.addEventListener("close", () => C(ae.returnValue === "apply" ? O.map((T, R) => ({ ...T, kind: w[R].value })) : null), { once: !0 }), ae.showModal();
    });
  };
  ki(Se), nr(Se);
  const t = G("input"), e = G("preview"), n = G("status"), s = Ti(G);
  let r = /* @__PURE__ */ new Set(), l = null, i = null, d = !1, o = null, c = null, g = [], p = "", u, m, h, E = "", f = "", b = "", _ = !1, N = { x: 0, y: 0, w: 1, h: 1 }, A = { ...N }, k, M = !0, I = !1, S = !1, x = !1, V = {}, $ = !1, K = /* @__PURE__ */ new Map(), Y = !1;
  try {
    V = JSON.parse(sessionStorage.getItem("spice-libraries-v3") || "{}");
  } catch {
  }
  Se.addEventListener("click", (O) => {
    _ && O.target.closest('a[href^="#"]') && O.preventDefault();
  });
  const ee = () => {
    G("generate").disabled = _ || Y || $ || !!o?.working(), G("upload").disabled = _ || Y || $ || d, G("download-project").disabled = G("open-download").disabled = G("copy").disabled = G("download").disabled = !p || _ || Y || o?.working(), G("download-asc").disabled = G("download-asc-bundle").disabled = !p || !l || _ || d || !o?.complete();
  }, P = () => ({ font: G("font").value, fontSize: Number(G("size").value), color: tn, gridSize: G("grid").checked && G("conventional").checked ? Zt : 0, detailed: M, conventional: G("conventional").checked }), F = () => u?.layout.report?.gridSize ? Number(G("grid-size").value) : 0, te = () => ({ verbosity: Number(G("verbosity").value), bulk: G("show-bulk").checked, sources: G("show-sources").checked, unused: G("show-unused").checked });
  X();
  const se = tr(G, (O, H) => {
    c = O, g = H, ie();
  });
  o = Pr(e, G, { report: s.append, applyLayoutTemplate: oe, getNetColor: (O) => {
    const H = g.find((q) => q.bit === O);
    return H && c && (c.auto || c.manual.has(H.name)) ? c.color(H.name) : null;
  }, inspect: (O, H) => {
    const q = u?.components.find((w) => w.name === O);
    if (q)
      b = q.instanceId || "", G("selection").textContent = q.raw, re();
    else if (H?.decoration) {
      b = "";
      const w = Object.values(u.nodes).find((C) => C.bit === H.ports[0]?.bit);
      G("selection").textContent = "Ground symbol · " + (w?.displayName || "0"), re();
    }
  }, changed: (O, H, q) => {
    l = O, i = null, A = q;
    const w = e.querySelector("svg");
    if (w) {
      w.setAttribute("width", String(A.w)), w.setAttribute("height", String(A.h));
      const C = w.querySelector("#spice-layout-report");
      if (C) {
        const T = JSON.parse(C.textContent);
        T.manualWiring = H, T.verifiedTerminals = !H.unrouted, T.geometricConnectivityVerified = !H.unrouted, C.textContent = JSON.stringify(T);
      }
    }
    u && h && (G("json").value = JSON.stringify({ circuit: u, netlist: He(u), hierarchy: h, interactive: { ...H, drawing: O } }, null, 2)), ie(), ee();
  } }), G("show-grid").onchange = ie, G("grid-size").onchange = () => {
    ie(), _e();
  };
  async function oe(O, H, q) {
    const w = m, C = t.value, T = P(), R = Br(w, O, H), W = o.snapshotSheets(), U = [], Q = (B) => JSON.stringify(B) === JSON.stringify(T);
    async function J(B) {
      const z = He(B), ne = await ft(z, T), ce = new DOMParser().parseFromString(ne.svg, "image/svg+xml").documentElement;
      for (const we of Object.values(B.nodes)) for (const be of ce.querySelectorAll(".net_" + we.bit)) be.setAttribute("data-net", we.name);
      return { drawing: _t(ce, ne.drawing, B, z), svg: ce };
    }
    for (const B of R.instances) {
      const z = W.find((Me) => Me.scope === B.source && Q(Me.settings)), ne = W.find((Me) => Me.scope === B.target && Q(Me.settings)), ce = await J(B.sourceCircuit), we = await J(B.targetCircuit), be = z?.snapshot || ce.drawing;
      yt(ce.drawing, be, 4);
      const Ye = /* @__PURE__ */ new Map(), lt = /* @__PURE__ */ new Map();
      for (const Me of we.svg.querySelectorAll("text")) {
        if (Me.closest("defs")) continue;
        const dt = Me.closest('g[id^="cell_"]')?.id.slice(5) || "", nn = Ye.get(dt) || 0;
        Ye.set(dt, nn + 1), lt.set(Pt(dt, nn), Me.textContent);
      }
      const ct = Ur(be, we.drawing, B, { targetLabels: lt, targetOverrides: ne?.snapshot.labelOverrides || [] });
      $t(we.svg, ct.labelOverrides), U.push({ scope: B.target, topology: B.targetCircuit.topology.signature, settings: T, snapshot: ct, templateSource: B.source });
    }
    if (!q() || m !== w || t.value !== C || !Q(P())) throw Error("Layout template cancelled because the current circuit changed.");
    for (const B of U) o.saveTemplateSheet(B);
    s.append({ category: "Tools", message: "Layout template applied to " + U.length + " subcircuit page(s), including all nested instances." });
  }
  async function Ie(O) {
    _ || o.working() || O && !o.canEdit() && (G("grid").checked = !0, G("conventional").checked = !0, await ue(), !o.canEdit()) || (Be.set(O), o.setMode(O), ee(), e.focus({ preventScroll: !0 }));
  }
  G("interactive").onclick = () => Ie(Be.enabled() ? "" : "edit"), G("label-edit").onclick = () => Ie(Be.mode() === "text" ? "" : "text"), Se.addEventListener("keydown", (O) => {
    O.key.toLowerCase() !== "t" || O.altKey || O.ctrlKey || O.metaKey || O.repeat || O.target.closest("input,select,textarea,dialog,[contenteditable=true]") || (O.preventDefault(), G("label-edit").click());
  }), G("group").onclick = () => {
    o.toggleGroup(), e.focus({ preventScroll: !0 });
  };
  const Ne = G("clear-wires-dialog");
  let ke = null;
  G("flywire").onclick = () => {
    !o.canEdit() || o.working() || (ke = { tree: m, focus: f }, Ne.showModal());
  }, G("cancel-clear-wires").onclick = () => Ne.close(), G("confirm-clear-wires").onclick = () => {
    const O = ke;
    Ne.close(), !(O?.tree !== m || O?.focus !== f || !Be.enabled() || o.working()) && (o.clear(), ee());
  }, Ne.addEventListener("close", () => {
    ke = null, G("flywire").focus({ preventScroll: !0 });
  }), Se.addEventListener("spice:workspacechange", () => {
    Ne.open && Ne.close();
  }), document.addEventListener("keydown", (O) => {
    Ne.open && !(O.altKey && O.key === "Escape") && (O.stopImmediatePropagation(), O.key === "Escape" && (O.preventDefault(), Ne.close()));
  }, { capture: !0 }), G("layout-brush").onclick = () => {
    o.toggleLayoutBrush(), e.focus({ preventScroll: !0 });
  }, G("auto-route").onclick = async () => {
    await o.autoRoute(), ee();
  }, G("wire-undo").onclick = () => o.undo(), G("wire-redo").onclick = () => o.redo();
  for (const O of Se.querySelectorAll("[data-editor-mode]")) O.onclick = () => {
    o.chooseTool(O.dataset.editorMode), e.focus({ preventScroll: !0 });
  };
  for (const O of Se.querySelectorAll("[data-editor-arrange]")) O.onclick = () => {
    o.arrange(O.dataset.editorArrange), e.focus({ preventScroll: !0 });
  };
  se.setEnabled(!1), t.value = In;
  try {
    t.value = sessionStorage.getItem("spice-netlist-v2") || In;
  } catch {
  }
  xe(Object.values(tt).find((O) => O.source === t.value)), t.addEventListener("input", () => {
    I = !0, Ee();
  });
  for (const O of ["conventional", "grid"]) G(O).addEventListener("input", () => {
    P().gridSize || (Be.set(""), o.setMode("")), S = !0, Ee();
  });
  for (const O of ["verbosity", "show-bulk", "show-sources", "show-unused"]) G(O).oninput = at;
  G("font").onchange = ze, G("size").oninput = ze, G("size").onchange = () => {
    G("size").value = Math.max(8, Math.min(24, Math.round(Number(G("size").value) || 12))), ze();
  }, new ResizeObserver(() => {
    const O = e.querySelector("svg");
    O && kt(O, F(), G("show-grid").checked, N);
  }).observe(e), G("zoom-in").onclick = () => v(0.8), G("zoom-out").onclick = () => v(1.25), G("fit").onclick = () => {
    N = { ...A }, _e();
  };
  const y = (O) => {
    const H = e.querySelector("svg");
    return H ? new DOMPoint(O.clientX, O.clientY).matrixTransform(H.getScreenCTM().inverse()) : null;
  };
  e.addEventListener("wheel", (O) => {
    const H = y(O);
    H && (O.preventDefault(), v(O.deltaY > 0 ? 1.12 : 1 / 1.12, H.x, H.y));
  }, { passive: !1 }), e.addEventListener("pointerdown", (O) => {
    ![0, 1].includes(O.button) || !e.querySelector("svg") || (k = { start: y(O), x: O.clientX, y: O.clientY, view: { ...N }, moved: !1 }, e.setPointerCapture(O.pointerId));
  }), e.addEventListener("pointermove", (O) => {
    if (!k) return;
    const H = y(O);
    Math.hypot(O.clientX - k.x, O.clientY - k.y) > 4 && (k.moved = !0), N.x += k.start.x - H.x, N.y += k.start.y - H.y, _e();
  }), e.addEventListener("pointerup", (O) => {
    if (!k) return;
    const H = k.moved;
    if (k = null, e.hasPointerCapture(O.pointerId) && e.releasePointerCapture(O.pointerId), !H && !o?.labelEditing()) {
      const q = document.elementFromPoint(O.clientX, O.clientY)?.closest("[data-component]"), w = u?.components.find((C) => C.name === q?.dataset.component);
      w && (b = w.instanceId || "", G("selection").textContent = `${w.raw}
${Object.entries(w.terminals).map(([C, T]) => `${C} → ${T}`).join("   ")}`, w.kind === "X" ? D(w.instanceId) : re());
    }
  }), window.addEventListener("hashchange", () => {
    if (_) {
      x = !0;
      return;
    }
    L(), b = "", ue();
  }), e.addEventListener("pointercancel", () => {
    k = null;
  }), e.addEventListener("keydown", (O) => {
    const H = O.target.closest("[data-instance]");
    if (H && G("edit-tool").value !== "symbol" && !o?.layoutBrushActive() && !o?.labelEditing() && (O.key === "Enter" || O.key === " ")) {
      O.preventDefault(), b = H.dataset.instance, D(b);
      return;
    }
    O.key === "+" || O.key === "=" ? v(0.8) : O.key === "-" ? v(1.25) : O.key.toLowerCase() === "f" ? (N = { ...A }, _e()) : O.key.startsWith("Arrow") && (O.preventDefault(), N.x += ({ ArrowLeft: -0.08, ArrowRight: 0.08 }[O.key] || 0) * N.w, N.y += ({ ArrowUp: -0.08, ArrowDown: 0.08 }[O.key] || 0) * N.h, _e());
  });
  async function pe(O) {
    const H = [], q = [];
    for (const w of o.snapshotSheets()) {
      const { scope: C, settings: T, snapshot: R } = w;
      if (!O.contexts[C]) {
        q.push(C);
        continue;
      }
      const W = Xe(O, { focus: C }), U = Xe(m, { focus: C }), Q = He(W), J = new Set(U.components.filter((be) => !be.synthetic).map((be) => be.name)), B = W.components.filter((be) => !be.synthetic && J.has(be.name)).length;
      if (!B) {
        q.push(C);
        continue;
      }
      if (JSON.stringify(He(U)) === JSON.stringify(Q)) {
        H.push({ ...w, topology: W.topology.signature, ...w.templateSource && !O.contexts[w.templateSource] ? { templateSource: void 0 } : {} });
        continue;
      }
      (U.components.length !== W.components.length || B < J.size) && q.push(C);
      const z = await ft(Q, T), ne = new DOMParser().parseFromString(z.svg, "image/svg+xml").documentElement;
      for (const be of Object.values(W.nodes)) for (const Ye of ne.querySelectorAll(".net_" + be.bit)) Ye.setAttribute("data-net", be.name);
      const ce = _t(ne, z.drawing, W, Q), we = Ri(R, ce, new Set(Dt(ne).map((be) => be.id)), T.gridSize, !te().sources);
      if (!we) {
        q.push(C);
        continue;
      }
      H.push({ scope: C, settings: T, topology: W.topology.signature, snapshot: we }), s.append({ category: "Layout", message: (C || "Top") + " updated. Existing compatible placements and wiring retained. Use Auto-route for remaining flywires." });
    }
    for (const w of q) K.delete(w);
    o.restoreSheets(H);
  }
  async function ue() {
    if (_) return;
    r = /* @__PURE__ */ new Set(), _ = !0, o.invalidate(), se.setEnabled(!1), l = null, i = null, p = "", ee(), G("generate").disabled = !0, t.readOnly = !0, G("file").disabled = !0;
    for (const H of Se.querySelectorAll("[data-example], select, input[type=number], input[type=color], input[type=checkbox], #spice-instances button, #spice-breadcrumbs button")) H.disabled = !0;
    a(I ? "Updating schematic…" : "Preparing schematic…"), e.setAttribute("aria-busy", "true");
    let O = [];
    try {
      if (E !== t.value || !m || I) {
        const B = ln(t.value, { files: V });
        if (O = [...B.diagnostics], O.some((ne) => ne.severity === "error")) throw Error("Fix the parser errors below before generating.");
        const z = Ot(B);
        E && m ? (await pe(z), z.contexts[f] || (f = "", history.replaceState(null, "", location.pathname + location.search)), b = "") : L(), m = z, h = B, E = t.value;
        try {
          sessionStorage.setItem("spice-netlist-v2", t.value);
        } catch {
        }
      }
      if (O = [...h.diagnostics], De(O), O.some((B) => B.severity === "error")) throw Error("Fix the parser errors below before generating.");
      u = Xe(m, { focus: f });
      for (const B of u.interfaceAliases) O.push({ severity: "info", message: `Instance boundary: ${B.ports.join(" = ")} share parent node ${B.node}. This connection belongs to the parent sheet only; local formal ports remain independent.` });
      const H = He(u);
      P().conventional && O.push(...u.layout.diagnostics);
      const q = await ft(H, P()), w = new DOMParser().parseFromString(q.svg, "image/svg+xml");
      if (w.querySelector("parsererror")) throw Error("Renderer produced invalid SVG.");
      const C = w.documentElement, T = C.querySelector("#spice-layout-report");
      if (T) {
        u.layout.report = JSON.parse(T.textContent);
        const B = u.layout.report;
        if (O.push({ severity: "info", message: `Layout: compact signal flow; ${B.powerSourcesChecked} DC/ground symbols checked, ${B.powerOrderViolations} DC order preference(s) unmet. ${B.powerPass}. ${B.classicRails ? "Fixed local voltage rails." : "Global voltage bands are a preference."}` }), B.classicTemplateFallback && O.push({ severity: "info", message: "Some local branches could not use the classic template without crossing symbols; automatic layout was used." }), B.groundPlacement && O.push({ severity: "info", message: `Ground: ${B.groundPlacement}; ${B.straightenedGroundDrops || 0} return-path simplification(s).` }), B.explicitGroups && O.push({ severity: "info", message: `Layout comments: ${B.explicitGroups} visual groups; nested row/column placement retained on expansion.` }), B.classicRails && O.push({ severity: "info", message: `Transistor layout: local load/bias branches; ${B.railCount} shared voltage rails.` }), B.localClassicInstances?.length && O.push({ severity: "info", message: `${B.localClassicInstances.length} expanded instance(s) retain independent transistor layouts.` }), B.localClassicStages?.length && O.push({ severity: "info", message: `Classic transistor proximity active: ${B.localClassicStages.join(", ")}.` }), B.sharedClassicRails && O.push({ severity: "info", message: "Classic stages share voltage-ordered sheet rails; supplies do not follow stage-boundary signal routes." }), B.mirroredTransistors?.length && O.push({ severity: "info", message: `Control-pin mirror choices: ${B.mirroredTransistors.join(", ")}.` }), B.recognizedMotifs?.length && O.push({ severity: "info", message: `Transistor structures: ${B.recognizedMotifs.map((z) => `${z.kind} (${z.members.join(", ")}; ${z.confidence})`).join("; ")}.` }), B.appliedMotifs?.length && O.push({ severity: "info", message: `Topology preferences applied to ${B.appliedMotifs.length} local structure(s); ELK still determines placement and routing.` }), B.subnetFirstFallback && O.push({ severity: "warning", message: "Subnet attachment kept the previous safe placement: " + B.subnetFirstFallback }), B.pairCompactionFallback && O.push({ severity: "warning", message: "Pair proximity kept the original regions: " + B.pairCompactionFallback }), B.compoundPairFallback && O.push({ severity: "warning", message: "Compound-pair placement fell back to proximity rules: " + B.compoundPairFallback }), B.pairConstraints?.length) {
          const z = B.pairConstraints.filter((ne) => ne.crossRegion && !ne.compacted).length;
          O.push({ severity: "info", message: `${B.pairConstraints.length - z} adjacent transistor pair(s); ${z} cross-region mirror row constraint(s).` });
        }
        B.netShortcuts && O.push({ severity: "info", message: `${B.netShortcuts} safe straight net shortcut(s); ${B.netWireSaved.toFixed(1)} units of redundant wire removed before SVG/ASC export.` }), B.sharedRailFallback && O.push({ severity: "warning", message: `Shared rail layout uses an automatic fallback: ${B.sharedRailFallback}.` });
        for (const z of B.localClassicFallbacks || []) z.stage && O.push({ severity: "info", message: `Classic stage ${z.stage} uses automatic layout: ${z.reason || "No unobstructed local template"}.` });
        B.geometricConnectivityVerified && O.push({ severity: "info", message: `Net geometry verified; ${B.cyclesRemoved} same-net loop(s) and ${B.leavesRemoved} unused wire branch(es) removed.` }), De(O);
      }
      if (C.localName !== "svg" || C.querySelector("script,foreignObject")) throw Error("Invalid schematic output.");
      const R = Number(C.getAttribute("width")), W = Number(C.getAttribute("height")), U = JSON.parse(C.getAttribute("data-label-bounds") || "null");
      A = { x: Math.min(-20, (U?.x ?? 0) - 20), y: Math.min(-20, (U?.y ?? 0) - 20) }, A.w = Math.max(R, U?.right || 0) + 20 - A.x, A.h = Math.max(W, U?.bottom || 0) + 20 - A.y, N = { ...A }, C.setAttribute("viewBox", `${A.x} ${A.y} ${A.w} ${A.h}`), C.setAttribute("width", String(A.w)), C.setAttribute("height", String(A.h)), C.setAttribute("role", "img"), C.setAttribute("aria-label", u.title || "SPICE schematic"), C.setAttribute("style", "background:white");
      for (const B of u.components) {
        const z = w.getElementById("cell_" + B.name);
        if (!z) throw Error("Renderer omitted component " + B.name);
        z.setAttribute("data-component", B.name), B.kind === "X" && (z.setAttribute("data-instance", B.instanceId), z.setAttribute("role", "button"), z.setAttribute("tabindex", "0"), z.setAttribute("aria-label", "Open " + B.name));
        const ne = w.createElementNS(C.namespaceURI, "title");
        ne.textContent = B.raw + `
Resolved: ` + B.value + `
` + Object.entries(B.terminals).map(([ce, we]) => ce + ": " + we).join(", "), z.prepend(ne);
      }
      for (const B of Object.values(u.nodes))
        for (const z of C.querySelectorAll(".net_" + B.bit)) {
          z.setAttribute("data-net", B.name);
          const ne = w.createElementNS(C.namespaceURI, "title");
          ne.textContent = "Node " + B.displayName, z.append(ne);
        }
      const Q = u.components.filter((B) => B.kind === "K").map((B) => ({ name: B.name, inductors: B.coupledInductors, value: B.value }));
      if (Q.length) {
        const B = w.createElementNS(C.namespaceURI, "metadata");
        B.setAttribute("id", "spice-magnetic-couplings"), B.textContent = JSON.stringify(Q), C.append(B);
        for (const z of Q) for (const ne of z.inductors) {
          const ce = w.getElementById("cell_" + ne);
          if (!ce) continue;
          const we = w.createElementNS(C.namespaceURI, "circle"), be = [...ce.children].find((Me) => Me.getAttribute("s:pid") === "A"), Ye = be?.getAttribute("s:position"), lt = { left: [6, -8], right: [-6, -8], top: [-8, 6], bottom: [-8, -6] }[Ye] || [0, 0];
          for (const [Me, dt] of Object.entries({ cx: Number(be?.getAttribute("s:x")) + lt[0], cy: Number(be?.getAttribute("s:y")) + lt[1], r: 3, fill: P().color, stroke: "none", "data-coupling": z.name })) we.setAttribute(Me, String(dt));
          const ct = w.createElementNS(C.namespaceURI, "title");
          ct.textContent = z.name + " · dotted terminal: " + z.inductors.join(", "), we.append(ct), ce.append(we);
        }
      }
      l = q.drawing, p = new XMLSerializer().serializeToString(C), G("source").value = p, e.replaceChildren(document.importNode(C, !0)), _e();
      const J = O.filter((B) => B.severity === "warning").length;
      n.textContent = `${u.components.filter((B) => !B.synthetic).length} components · ${Object.keys(u.nodes).length} nodes · ${u.topology.leafCount} primitive devices verified${u.interfaceAliases.length ? " · Parent-connected ports: " + u.interfaceAliases.map((B) => B.ports.join(" = ")).join("; ") + "." : ""}${J ? " · Review " + J + " warning(s); drawing may be partial." : " · Schematic ready."}`, n.textContent += ` Layout rules v${gt}.`, u.layout.report?.gridVerified && (n.textContent += ` Grid ${u.layout.report.gridSize}.`), u.layout?.report?.powerOrderViolations && (n.textContent += ` Layout: ${u.layout.report.powerOrderViolations} DC ordering preference(s) unmet; see messages.`), u.layout?.report?.groundPlacement?.startsWith("ELK fallback") && (n.textContent += " Ground marker: routed fallback; no safe short attachment found."), s.append({ message: n.textContent, category: "Rendering", severity: J ? "warning" : "info" }), G("json").value = JSON.stringify({ circuit: u, netlist: H, hierarchy: h }, null, 2), P().gridSize || Be.set(""), o.mount(e.querySelector("svg"), l, u, H, P(), { scope: f }), se.setCircuit(u, t.value, I), o.stats().unrouted && (n.textContent += " " + o.stats().unrouted + " connection(s) pending. Use Auto-route or wire manually."), I = !1, S = !1, K.has(f) ? N = { ...K.get(f) } : (N = { ...A }, K.set(f, { ...N })), _e(), G("selection").textContent = "Click a component to inspect its original statement and pin connections.", Z();
    } catch (H) {
      if (e.replaceChildren(), p = "", G("source").value = "", G("json").value = "", G("nets").replaceChildren(), G("selection").textContent = "", a(H.message, { severity: "error" }), !m)
        G("hierarchy-panel").hidden = !0, G("selection-actions").hidden = !0, G("breadcrumbs").replaceChildren();
      else if (!m.contexts[f]) {
        const q = document.createElement("button");
        q.type = "button", q.textContent = "Return to Top", q.onclick = () => D(""), G("breadcrumbs").replaceChildren(q);
      }
      se.setEnabled(!1), H.diagnostics && (O = H.diagnostics), O.some((q) => q.severity === "error") || O.push({ severity: "error", line: 0, message: H.message }), De(O);
    } finally {
      _ = !1, G("generate").disabled = !1, t.readOnly = !1, G("file").disabled = !1;
      for (const H of Se.querySelectorAll("[data-example], select, input[type=number], input[type=color], input[type=checkbox], #spice-instances button")) H.disabled = !1;
      m && m.contexts[f] && Z(), se.setEnabled(!!p), o.refreshControls(), e.setAttribute("aria-busy", "false"), ee(), x && (x = !1, L(), queueMicrotask(ue));
    }
  }
  G("generate").onclick = () => {
    if (!I && !S && p && t.value === E) {
      s.append({ category: "Rendering", message: "Up to date. Layout and manual wiring unchanged." });
      return;
    }
    return ue();
  };
  for (const O of Se.querySelectorAll("[data-example]")) O.onclick = () => {
    const H = tt[O.dataset.example];
    t.value = H.source, Ee(), o.clearSheets(), K.clear(), m = null, E = "", I = !1, f = "", history.replaceState(null, "", location.pathname + location.search), xe(H), ue();
  };
  const ae = G("upload-dialog");
  G("cancel-upload").onclick = () => ae.close("cancel"), ae.addEventListener("cancel", (O) => {
    O.preventDefault(), ae.close("cancel");
  }), Se.addEventListener("spice:workspacechange", () => {
    ae.open && ae.close("cancel");
  }), document.addEventListener("keydown", (O) => {
    ae.open && !(O.altKey && O.key === "Escape") && (O.stopImmediatePropagation(), O.key === "Escape" && (O.preventDefault(), ae.close("cancel")));
  }, { capture: !0 }), G("file").onchange = async (O) => {
    const H = [...O.target.files];
    if (H.length) {
      if (_ || Y || $) {
        O.target.value = "";
        return;
      }
      $ = !0, ee();
      try {
        if (H.length > 64 || H.reduce((W, U) => W + U.size, 0) > Xn) throw Error("Upload exceeds 64 files or 32 MB.");
        const q = await Promise.all(H.map(async (W) => ({ name: W.webkitRelativePath || W.name, text: await Yo(W) }))), w = Ko(q, t.value), C = w.needsChoice ? await Ce(w.files) : w.files;
        if (!C) {
          s.append({ category: "Files", message: "Upload cancelled. Current work was kept." });
          return;
        }
        const T = hn(C);
        if (T.project) {
          await me(T.project.text);
          return;
        }
        const R = { ...V };
        for (const W of T.libraries) {
          for (const U of Object.keys(R)) st(U) === st(W.name) && delete R[U];
          Object.defineProperty(R, W.name, { value: W.text, enumerable: !0, configurable: !0, writable: !0 });
        }
        V = R;
        try {
          sessionStorage.setItem("spice-libraries-v3", JSON.stringify(V));
        } catch {
        }
        o.invalidate(), T.netlist && (o.clearSheets(), K.clear(), m = null, E = "", I = !1, t.value = T.netlist.text, xe(Object.values(tt).find((W) => W.source === t.value)), f = "", b = "", history.replaceState(null, "", location.pathname + location.search)), T.netlist || (I = !0), s.append({ category: "Files", message: (T.netlist ? "Opened " + T.netlist.name + ". " : "") + T.libraries.length + " library file(s) loaded." }), await ue();
      } catch (q) {
        a("File could not be opened: " + q.message, { severity: "error", category: "Files" });
      } finally {
        $ = !1, O.target.value = "", ee();
      }
    }
  };
  async function me(O) {
    Y = !0, ee();
    const H = Se.inert;
    Se.inert = !0;
    try {
      const q = Kn(O), w = ln(q.source, { files: q.libraries });
      if (w.diagnostics.some((R) => R.severity === "error")) throw Error("Project netlist has parser errors. Current work was kept.");
      const C = Ot(w);
      if (!C.contexts[q.focus]) throw Error("Saved sheet is not present in the netlist.");
      for (const R of q.sheets) {
        if (!C.contexts[R.scope]) throw Error("Unknown saved sheet: " + R.scope);
        if (R.templateSource && !C.contexts[R.templateSource]) throw Error("Unknown layout template source: " + R.templateSource);
        const W = Xe(C, { focus: R.scope });
        if (W.topology.signature !== R.topology) throw Error("Saved topology differs from the netlist: " + (R.scope || "Top"));
        const U = new Map(W.components.filter((z) => z.kind !== "K").map((z) => [z.name, z]));
        for (const z of R.snapshot.components) {
          if (z.decoration) continue;
          const ne = U.get(z.id);
          if (!ne || z.ports.length !== Object.keys(ne.terminals).length || z.ports.some((ce) => W.nodes[ne.terminals[ce.pin]]?.bit !== ce.bit)) throw Error("Saved pin connectivity differs from the netlist: " + z.id);
          U.delete(z.id);
        }
        if (U.size) throw Error("Saved sheet omits components.");
        a("Checking saved sheet " + (R.scope || "Top") + "…", { category: "Files" });
        const Q = He(W), J = await ft(Q, R.settings), B = new DOMParser().parseFromString(J.svg, "image/svg+xml").documentElement;
        for (const z of Object.values(W.nodes)) for (const ne of B.querySelectorAll(".net_" + z.bit)) ne.setAttribute("data-net", z.name);
        $t(B, R.snapshot.labelOverrides), yt(_t(B, J.drawing, W, Q), R.snapshot, R.settings.gridSize);
      }
      q.sheets.some((R) => R.scope === q.focus && JSON.stringify(R.settings) === JSON.stringify(q.settings)) || (a("Checking current sheet…", { category: "Files" }), await ft(He(Xe(C, { focus: q.focus })), q.settings)), o.invalidate(), o.restoreSheets(q.sheets), K = new Map(q.sheets.filter((R) => R.view).map((R) => [R.scope, R.view])), K.set(q.focus, q.view), t.value = q.source, V = q.libraries, m = C, h = w, E = q.source, f = q.focus, b = "";
      for (const R of ["font", "size"]) G(R).value = R === "font" ? q.settings.font : q.settings.fontSize;
      M = q.settings.detailed, I = !1;
      const T = q.display || { verbosity: 4, bulk: !0, sources: !0, unused: !0 };
      G("verbosity").value = T.verbosity, X();
      for (const [R, W] of Object.entries({ "show-bulk": T.bulk, "show-sources": T.sources, "show-unused": T.unused, conventional: q.settings.conventional, grid: !!q.settings.gridSize, "show-grid": q.showGrid })) G(R).checked = W;
      Be.set(q.labelEditing ? "text" : q.interactive ? "edit" : ""), G("grid-size").value = q.displayGridStep, history.replaceState(null, "", location.pathname + location.search + (f ? "#" + new URLSearchParams({ instance: f }) : "")), se.restore(q.colors), xe(Object.values(tt).find((R) => R.source === t.value));
      try {
        sessionStorage.setItem("spice-libraries-v3", JSON.stringify(V)), sessionStorage.setItem("spice-netlist-v2", t.value);
      } catch {
      }
      s.append({ category: "Files", message: Object.keys(V).length + " project library file(s) loaded." }), await ue(), p && (n.textContent += " Project restored.", s.append({ message: "Project restored.", category: "Files" }));
    } finally {
      Se.inert = H, Y = !1, ee();
    }
  }
  const he = G("download-dialog");
  Se.addEventListener("spice:workspacechange", () => {
    he.open && he.close();
  }), G("open-download").onclick = () => {
    ee(), he.showModal();
  }, G("close-download").onclick = () => he.close(), he.addEventListener("click", (O) => {
    if (O.target !== he) return;
    const H = he.getBoundingClientRect();
    (O.clientX < H.left || O.clientX > H.right || O.clientY < H.top || O.clientY > H.bottom) && he.close();
  }), document.addEventListener("keydown", (O) => {
    he.open && !(O.altKey && O.key === "Escape") && (O.stopImmediatePropagation(), O.key === "Escape" && (O.preventDefault(), he.close()));
  }, { capture: !0 }), G("upload").onclick = () => G("file").click(), G("download-project").onclick = () => {
    try {
      const O = o.snapshotSheets().filter((C) => m?.contexts[C.scope] && Xe(m, { focus: C.scope }).topology.signature === C.topology).map((C) => ({ ...C, ...K.has(C.scope) ? { view: K.get(C.scope) } : {} })), H = Ir({ source: t.value, libraries: V, settings: P(), display: te(), displayGridStep: Number(G("grid-size").value), showGrid: G("show-grid").checked, interactive: Be.enabled(), flywire: !1, labelEditing: o.labelEditing(), focus: f, view: { ...N }, colors: se.snapshot(), sheets: O });
      he.close();
      const q = URL.createObjectURL(new Blob([H], { type: "application/json;charset=utf-8" })), w = document.createElement("a");
      w.href = q, w.download = "spice-schematic.spiceproj", w.click(), setTimeout(() => URL.revokeObjectURL(q), 1e3), a("Project saved. Upload the .spiceproj file to resume editing.", { category: "Files" });
    } catch (O) {
      a("Project save failed: " + O.message, { severity: "error", category: "Files" });
    }
  }, G("download").onclick = () => {
    he.close();
    const O = URL.createObjectURL(new Blob([p], { type: "image/svg+xml;charset=utf-8" })), H = document.createElement("a");
    H.href = O, H.download = "spice-schematic.svg", H.click(), setTimeout(() => URL.revokeObjectURL(O), 1e3), a("SVG downloaded.", { category: "Export" });
  };
  async function je(O) {
    const H = l;
    if (!(!H || _ || d)) {
      d = !0, ee(), a("Generating ASC from the selected layout and checking connections…", { category: "Export" });
      try {
        const { exportAsc: q } = await import("./asc-export-CW40NWzP.js");
        if (l !== H) throw Error("Schematic changed. Generate again before exporting ASC.");
        i ||= q({ tree: m, circuit: u, drawing: H, source: t.value, libraries: V });
        const w = O ? i.zip : i.ascBytes, C = URL.createObjectURL(new Blob([w], { type: O ? "application/zip" : "application/octet-stream" })), T = document.createElement("a");
        T.href = C, T.download = O ? "spice-schematic-asc.zip" : "spice-schematic.asc", T.click(), setTimeout(() => URL.revokeObjectURL(C), 1e3), n.textContent = "ASC connections verified · " + i.manifest.audit.symbols + " symbols. " + (O ? "Extract all files together, then open spice-schematic.asc in LTspice." : "This ASC requires its generated .asy symbols. Download the ASC bundle and keep all files together."), i.manifest.warnings.length && (n.textContent += " " + i.manifest.warnings.join(" ")), s.append({ message: n.textContent, category: "Export", severity: i.manifest.warnings.length ? "warning" : "info" });
      } catch (q) {
        a("ASC export failed: " + q.message, { severity: "error", category: "Export" });
      } finally {
        d = !1, ee();
      }
    }
  }
  G("download-asc").onclick = () => {
    he.close(), je(!1);
  }, G("download-asc-bundle").onclick = () => {
    he.close(), je(!0);
  }, G("copy").onclick = async () => {
    try {
      await navigator.clipboard.writeText(p), a("SVG source copied to clipboard.", { category: "Export" });
    } catch {
      G("source-details").open = !0, G("source").focus(), G("source").select(), a("Clipboard unavailable. SVG source selected — press Ctrl+C / ⌘C.", { severity: "warning", category: "Export" });
    }
  }, ue();
}
export {
  Wt as b,
  Ot as e,
  rt as l,
  At as n,
  No as p,
  Gn as s
};
