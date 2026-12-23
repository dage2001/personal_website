const Wn = { 1: "a", 2: "b", 3: "c", 4: "d", 5: "e", 6: "_Q", 7: "Q", 8: "com" }, Xn = { 1: "in", 6: "_Q", 7: "Q", 8: "com" }, $n = { 1: "CLK", 6: "Phi2", 7: "Phi1", 8: "com" }, Kn = { 1: "D", 3: "CLK", 4: "PRE", 5: "CLR", 6: "_Q", 7: "Q", 8: "com" }, Yn = { 1: "in", 2: "in-", 6: "_Q", 7: "Q", 8: "com" }, Zn = { 1: "a", 2: "b", 3: "c", 4: "d", 5: "e", 6: "_Q", 7: "Q", 8: "com" }, Jn = { 1: "a", 2: "b", 7: "Q", 8: "com" }, eo = { 1: "S", 2: "R", 6: "_Q", 7: "Q", 8: "com" }, to = { 1: "a", 2: "b", 3: "c", 4: "d", 5: "e", 6: "_Q", 7: "Q", 8: "com" }, no = { 1: "FM", 2: "AM", 6: "COS", 7: "SIN", 8: "com" }, oo = { 1: "invin", 2: "noninvin", 3: "mult+", 4: "mult-", 5: "-V", 6: "+V", 7: "out", 8: "com" }, ro = { 1: "in+", 2: "in-", 3: "CLK", 4: "S/H", 7: "out", 8: "com" }, io = { 1: "invin", 2: "noninvin", 7: "out", 8: "com" }, Mn = {
  AND: Wn,
  BUF: Xn,
  COUNTER: $n,
  DFLOP: Kn,
  SCHMITT: Yn,
  OR: Zn,
  PHASEDET: Jn,
  SRFLOP: eo,
  XOR: to,
  MODULATOR: no,
  OTA: oo,
  SAMPLEHOLD: ro,
  VARISTOR: io
}, so = "A B C D E F G H I J K L M O Q R S T U V W X Z @ & Ö", Ze = (t) => t.toLowerCase(), en = (t) => t === void 0 || t.includes("=") || /^(?:off|on)$/i.test(t), ao = (t) => t.replace(/^\(/, "").replace(/\)$/, "").split(/[\s,]+/).filter(Boolean);
function lo(t, e) {
  const n = (w) => e[Ze(w || "")] || Object.entries(e).find(([h]) => h.startsWith(Ze(w || "") + "."))?.[1], s = t[0][0].toUpperCase();
  let r = [], a = [], c = "", i = "", l = [], o = [], d = 0, g = "", f = "", u = "", p = !0;
  if ("RLC".includes(s))
    r = ["A", "B"], i = Ze(s) + "_v";
  else if ("DVIB".includes(s))
    r = ["+", "-"], i = s === "D" ? "d_v" : s === "B" ? "spice_b" : Ze(s);
  else if (s === "Q") {
    r = ["C", "B", "E"], !n(t[4]) && (n(t[5]) || !en(t[5]) && !/^[+\-\d.{'"]/.test(t[5])) && r.push("S"), c = t[r.length + 1] || "";
    const w = n(c)?.type;
    p = ["NPN", "PNP"].includes(w), i = p ? (r.length === 3 ? "q_" : "spice_q4_") + Ze(w) : "spice_q" + r.length;
  } else if (s === "M") {
    const w = n(t[4]), h = n(t[5]), b = w?.type === "VDMOS" || !h && (!t[5] || en(t[5]));
    r = b ? ["D", "G", "S"] : ["D", "G", "S", "B"], c = t[r.length + 1] || "";
    const k = n(c), _ = k?.type;
    if (b && k && _ !== "VDMOS") throw Error("Monolithic NMOS/PMOS requires a bulk terminal; three-terminal form requires VDMOS.");
    if (!b && _ === "VDMOS") throw Error("VDMOS requires exactly D/G/S terminals.");
    p = ["NMOS", "PMOS", "VDMOS"].includes(_);
    let A = null, N = k;
    const M = /* @__PURE__ */ new Set();
    for (; N && !M.has(N.name) && (M.add(N.name), A = /\bpchan(?:\s*=\s*([+\-\d.e]+))?/i.exec(N.raw), !A); )
      N = n(N.baseModel);
    const L = _ === "PMOS" || _ === "VDMOS" && A && (A[1] === void 0 || Number(A[1]) >= 0.5);
    i = p ? "spice_" + (L ? "pmos" : "nmos") + (b ? "3" : "") : "spice_m";
  } else if ("JZ".includes(s)) {
    c = t[4] || "";
    const w = n(c)?.type, h = s === "Z" && ["NIGBT", "PIGBT"].includes(w);
    r = h ? ["C", "G", "E"] : ["D", "G", "S"], p = s === "J" ? ["NJF", "PJF"].includes(w) : ["NMF", "PMF", "NIGBT", "PIGBT"].includes(w), i = "spice_" + (h ? "igbt" : s === "J" ? "jfet" : "mesfet") + "_" + (/^P/.test(w || "") ? "p" : "n");
  } else if ("EFGH".includes(s)) {
    r = ["+", "-"], i = "spice_" + Ze(s);
    let w = 3, h = /^poly\s*\(\s*(\d+)\s*\)$/i.exec(t[w] || "");
    if (/^poly$/i.test(t[w] || "") && (h = /^\(\s*(\d+)\s*\)$/.exec(t[++w] || ""), !h))
      throw Error("POLY requires a dimension.");
    if (h) {
      const b = Number(h[1]);
      if (b > 128) throw Error("POLY supports at most 128 controlling variables.");
      let k = w + 1, _ = [];
      const A = "EG".includes(s), N = b * (A ? 2 : 1);
      for (; _.length < N && k < t.length; ) _.push(...ao(t[k++]));
      if (_.length !== N || k >= t.length) throw Error("POLY control count or coefficient list is incomplete.");
      if (A) {
        for (let M = 0; M < b; M++) r.push("C" + (M + 1) + "+", "C" + (M + 1) + "-");
        a = [t[1], t[2], ..._];
      } else l = _;
      d = k, g = "POLY(" + b + ") " + (A ? "" : _.join(" ") + " "), f = "POLY", A && (i = "spice_device");
    } else /^(?:value|vol|cur|table|laplace|[VI]\s*=)/i.test(t[3] || "") || t[3]?.startsWith("{") ? f = "BEHAVIORAL" : "EG".includes(s) ? (r.push("C+", "C-"), f = /\blaplace\s*=/i.test(t.slice(5).join(" ")) ? "LAPLACE" : /\btable\s*=/i.test(t.slice(5).join(" ")) ? "TABLE" : "LINEAR") : (l = [t[3]], d = 4, g = t[3] + " ");
    u = { E: "VCVS", G: "VCCS", F: "CCCS", H: "CCVS" }[s] + (f ? " · " + f : "");
  } else if (s === "S")
    r = ["A", "B", "C+", "C-"], c = t[5] || "", i = "spice_device", u = "Voltage switch";
  else if (s === "W")
    r = ["A", "B"], l = [t[3]], c = t[4] || "", d = 3, i = "spice_device", u = "Current switch";
  else if ("TO".includes(s))
    r = ["L+", "L-", "R+", "R-"], s === "O" && (c = t[5] || ""), i = "spice_device", u = s === "T" ? "Transmission line" : "Lossy line";
  else if (s === "U")
    r = ["N1", "N2", "COM"], c = t[4] || "", i = "spice_device", u = "Distributed RC";
  else if (s === "A")
    r = Array.from({ length: 8 }, (w, h) => "P" + (h + 1)), i = "spice_device", u = t[9] || "A function";
  else if (s === "K") {
    if (t.length < 4) throw Error("Mutual coupling requires at least two inductors and a coefficient.");
    if (o = t.slice(1, -1), o.some((w) => !/^L/i.test(w.split(":").at(-1)))) throw Error("K references must name inductors.");
    d = t.length - 1, i = "spice_coupling", u = "Magnetic coupling", g = o.join(" ") + " · k=";
  } else if (s === "@")
    r = ["IN", "OUT"], i = "spice_device", u = "FRA";
  else if (s === "&")
    r = ["O+", "O-", "I+", "I-"], i = "spice_device", u = "FRA probe";
  else if (s === "Ö")
    r = ["OUT", "V+", "V-", "IN-", "IN+"], i = "spice_device", u = "Transconductance";
  else throw Error("Unknown LTspice element prefix: " + s);
  if (d || (d = r.length + 1), a.length || (a = t.slice(1, r.length + 1)), a.length !== r.length) throw Error("Incomplete terminal list: expected " + r.length + " nodes.");
  if (t.length <= d && !["&", "Ö"].includes(s)) throw Error("Missing value, model, or expression after " + r.length + " terminals.");
  if (a.some((w) => /[=()]/.test(w) && !/^\{[\s\S]*\}$/.test(w))) throw Error("Invalid terminal token; check terminal count.");
  if (s === "B" && !/\b[VIPR]\s*=/i.test(t.slice(d).join(" "))) throw Error("Behavioral source requires V=, I=, R= or P=.");
  if (s === "B" && /^R\s*=/i.test(t.slice(d).join(" ")) && (i = "spice_br"), s === "D" && (c = t[3] || ""), s === "@") {
    const w = t.slice(d).join(" ");
    for (const h of w.matchAll(/\b(refnode|intnode)\s*=\s*(\{[^}]*\}|"[^"]*"|[^\s]+)/gi))
      r.push(h[1].toUpperCase()), a.push(h[2]);
  }
  if (s === "A" && !t[9]) throw Error("A element requires eight terminals followed by its function name.");
  if (l.some((w) => !w)) throw Error("Missing controlling voltage source.");
  const m = r.map((w, h) => s === "A" && Mn[(t[9] || "").toUpperCase()]?.[String(h + 1)] || w);
  return { kind: s, pins: r, nodeTokens: a, pinLabels: m, model: c, type: i, controlSource: l[0] || "", controlSources: l, coupledInductors: o, value: g + t.slice(d).join(" "), sourceMode: f, symbol: u, polarityKnown: p };
}
const co = so, uo = new Set(co.split(" ")), Dt = () => /* @__PURE__ */ Object.create(null), Le = (t) => t.toLowerCase();
function _t(t) {
  const e = [], n = [];
  let s = "", r = 0, a = "";
  for (let c = 0; c < t.length; c++) {
    const i = t[c];
    if (a) {
      s += i, i === a && t[c - 1] !== "\\" && (a = "");
      continue;
    }
    if (i === '"' || i === "'") {
      a = i, s += i;
      continue;
    }
    if (!r && (i === ";" || i === "$" && (!c || /\s/.test(t[c - 1])))) break;
    if ("({".includes(i) && (n.push(i), r++), ")}".includes(i) && (r--, n.pop() !== (i === ")" ? "(" : "{")))
      throw Error("Unbalanced expression delimiters.");
    /\s/.test(i) && !r ? (s && e.push(s), s = "") : s += i;
  }
  if (r || a) throw Error("Unclosed expression or quoted string.");
  return s && e.push(s), e;
}
function fo(t, e = {}) {
  const n = [], s = [], r = [], a = Object.assign(Dt(), e.models), c = Dt(), i = (h, b, k) => n.push({ severity: h, line: b, message: k });
  if (typeof t != "string") throw TypeError("Netlist must be a string.");
  if (t.length > 16e6) throw Error("Expanded netlist exceeds 16 MB.");
  const l = [];
  t.replace(/^\uFEFF/, "").split(/\r?\n/).forEach((h, b) => {
    const k = h.trim();
    !k || k.startsWith("*") || (k.startsWith("+") ? l.length ? l.at(-1).text += " " + k.slice(1).trim() : i("error", b + 1, "Continuation has no preceding statement.") : l.push({ line: b + 1, text: k }));
  });
  for (const h of l) {
    try {
      h.tokens = _t(h.text);
    } catch (k) {
      i("error", h.line, k.message), h.tokens = [];
    }
    const b = h.tokens;
    if (/^\.model$/i.test(b[0] || ""))
      if (b.length < 3) i("error", h.line, ".model requires a name and device type.");
      else {
        const k = /^ako:(.+)$/i.exec(b[2]), _ = k && b[3] && !b[3].startsWith("(") ? b[3].split("(")[0].toUpperCase() : "";
        a[Le(b[1])] = { name: b[1], type: k ? _ : b[2].split("(")[0].toUpperCase(), baseModel: k?.[1] || "", raw: h.text };
      }
  }
  const o = /* @__PURE__ */ new Set();
  function d(h) {
    const b = a[Le(h)];
    if (!b) return "";
    if (b.type) return b.type;
    if (o.has(Le(h))) throw Error("Circular AKO model inheritance: " + h);
    return o.add(Le(h)), b.type = d(b.baseModel), o.delete(Le(h)), b.type;
  }
  for (const h of Object.values(a)) if (h.baseModel && !h.type)
    try {
      d(h.name);
    } catch (b) {
      i("error", 0, b.message);
    }
  let g = "", f = 0, u = !1, p = !1;
  const m = /* @__PURE__ */ new Set(), w = /* @__PURE__ */ new Set([".title", ".model", ".param", ".func", ".tran", ".ac", ".dc", ".op", ".options", ".option", ".ic", ".nodeset", ".save", ".probe", ".print", ".plot", ".meas", ".measure", ".temp", ".step", ".global", ".backanno", ".width", ".four", ".noise", ".pz", ".tf", ".sens"]);
  for (const { line: h, text: b, tokens: k } of l) {
    if (!k.length) continue;
    const _ = Le(k[0]);
    if (p) {
      i("warning", h, "Statement after .end is not rendered: " + b);
      continue;
    }
    if (_ === ".control") {
      u = !0, i("warning", h, ".control script retained but not executed or rendered.");
      continue;
    }
    if (_ === ".endc") {
      u = !1;
      continue;
    }
    if (u) continue;
    if (_ === ".subckt") {
      f++, i("error", h, "Use parseHierarchy() for subcircuit definitions.");
      continue;
    }
    if (_ === ".ends") {
      f ? f-- : i("error", h, "Unmatched .ends.");
      continue;
    }
    if (f) continue;
    if (_ === ".end") {
      p = !0;
      continue;
    }
    if (_.startsWith(".")) {
      s.push({ line: h, text: b }), _ === ".title" ? g = k.slice(1).join(" ") : [".protect", ".unprotect", ".prot", ".unprot"].includes(_) ? i("error", h, "Protected/encrypted model bodies cannot be expanded. Provide an unencrypted definition.") : [".if", ".elseif", ".else", ".endif", ".connect", ".alias"].includes(_) ? i("error", h, "Topology-changing directive is unsupported: " + b) : w.has(_) || i("warning", h, "Directive retained but not resolved: " + b);
      continue;
    }
    const A = k[0][0].toUpperCase();
    if (!uo.has(A)) {
      h === 1 && !/\d/.test(k[0]) && k.length > 1 && A !== "X" ? (g = b, i("warning", h, "First line treated as a SPICE title; use .title for an unambiguous title.")) : i("warning", h, `Unsupported ${A} device was not rendered: ${b}`);
      continue;
    }
    const N = A === "M" || A === "Q" ? 5 : 4;
    if (h === 1 && !/\d/.test(k[0]) && (k.length < N || A === "T" && !/\b(?:zo|z0)\s*=/i.test(b))) {
      g = b, i("info", h, "SPICE title: " + b);
      continue;
    }
    try {
      if (m.has(_)) throw Error("Duplicate component name (SPICE names are case insensitive).");
      const M = lo(k, a), { pins: L, nodeTokens: S, ...v } = M;
      M.polarityKnown || i("warning", h, `${k[0]}: model polarity unknown; explicit ${L.join("/")} terminals retained.`);
      const V = Dt();
      L.forEach((K, $) => {
        const Y = Le(S[$]);
        c[Y] || (c[Y] = { name: Y, displayName: k[$ + 1], bit: Object.keys(c).length + 2, terminals: [] }), c[Y].terminals.push({ component: k[0], pin: K }), V[K] = Y;
      }), r.push({ ...v, name: k[0], terminals: V, line: h, raw: b }), m.add(_);
    } catch (M) {
      i("error", h, `${k[0]}: ${M.message} Statement: ${b}`);
    }
  }
  f && i("error", 0, "Unclosed .subckt definition."), u && i("error", 0, "Unclosed .control block."), r.length || i("error", 0, "No supported components to render."), r.length > 300 && i("error", 0, "Phase 1 supports up to 300 components per drawing.");
  for (const h of r) {
    for (const b of h.controlSources || []) !b.includes(":") && !r.some((k) => Le(k.name) === Le(b) && k.kind === "V") && i("error", h.line, `${h.name}: controlling voltage source ${b} was not found.`);
    for (const b of h.coupledInductors || []) !b.includes(":") && !r.some((k) => Le(k.name) === Le(b) && k.kind === "L") && i("error", h.line, `${h.name}: coupled inductor ${b} was not found.`);
    (h.kind === "B" || h.type === "spice_b") && i("info", h.line, `${h.name}: expression retained verbatim; V()/I() references are dependencies, not electrical terminals.`);
  }
  return { title: g, components: r, nodes: c, models: a, directives: s, diagnostics: n };
}
const We = (t) => t.replace(/^['"]|['"]$/g, "").replace(/\\/g, "/").replace(/^\.\//, "").toLowerCase(), tn = (t) => We(t).split("/").at(-1);
function po(t, { files: e = {}, filename: n = "input.cir" } = {}) {
  const s = new Map(e instanceof Map ? e : Object.entries(e)), r = [], a = [], c = [];
  let i = 0;
  const l = (d, g) => {
    const f = We(g).split("/").slice(0, -1).concat(We(d)).join("/"), u = [...s].filter(([m]) => We(m) === We(d) || We(m) === f);
    if (u.length === 1) return u[0];
    const p = [...s].filter(([m]) => tn(m) === tn(d));
    if (p.length !== 1) throw Error(p.length ? "Ambiguous library filename: " + d : "Missing library " + d + ". Add this file using Upload.");
    return p[0];
  };
  function o(d, g, f = "", u = []) {
    const p = We(g) + ":" + f.toLowerCase();
    if (u.includes(p)) throw Error("Circular library include: " + [...u, p].join(" → "));
    if (u.length > 32) throw Error("Library nesting exceeds 32 levels.");
    const m = [], w = /^\s*\.endl\b/im.test(d);
    let h = !f;
    const b = (_, A) => {
      if (i += _.length, i > 16e6) throw Error("Expanded library input exceeds 16 MB.");
      c.push(_), a.push({ file: g, line: A + 1 });
    };
    if (d.replace(/^\uFEFF/, "").split(/\r?\n/).forEach((_, A) => {
      const N = _.trim();
      if (/^\.lib\b/i.test(N) && w) {
        const M = _t(N);
        if (M.length === 2 && !/[.\\/]/.test(M[1])) {
          m.push(M[1].toLowerCase()), M[1].toLowerCase() === f.toLowerCase() && (h = !0), b("* Library section " + M[1], A);
          return;
        }
      }
      if (/^\.endl\b/i.test(N)) {
        m.pop(), b("* End library section", A);
        return;
      }
      if (f && m.length && !m.includes(f.toLowerCase())) {
        b("* Unselected library section", A);
        return;
      }
      if (/^\.(?:include|inc|lib)\b/i.test(N))
        try {
          const M = _t(N);
          if (!M[1]) throw Error("Include requires a filename.");
          const [L, S] = l(M[1], g);
          b("* Included " + L, A), o(S, L, M[2] || "", [...u, p]);
        } catch (M) {
          r.push({ severity: "error", line: A + 1, source: g, message: M.message }), b("* Unresolved include", A);
        }
      else b(_, A);
    }), !h) throw Error("Library section " + f + " not found in " + g);
  }
  try {
    o(t, n);
  } catch (d) {
    r.push({ severity: "error", line: 0, source: n, message: d.message });
  }
  return { source: c.join(`
`), origins: a, diagnostics: r };
}
function ho(t) {
  const e = [], n = /* @__PURE__ */ new Map(), s = [0], r = [];
  t.split(/\r?\n/).forEach((i, l) => {
    const o = i.trim();
    /^\.subckt\b/i.test(o) && (s.push(l + 1), n.set(l + 1, [])), s.at(-1) ? n.get(s.at(-1)).push({ raw: i, line: l + 1 }) : e[l] = i, /^\.ends\b/i.test(o) && s.length > 1 && s.pop();
  });
  const a = nn(Array.from({ length: t.split(/\r?\n/).length }, (i, l) => e[l] || "").join(`
`));
  r.push(...a.diagnostics);
  const c = /* @__PURE__ */ new Map();
  for (const [i, l] of n) {
    const o = nn(l.map((d) => d.raw).join(`
`));
    c.set(i, o.layout), r.push(...o.diagnostics.map((d) => ({ ...d, line: l[d.line - 1]?.line || i })));
  }
  return { layout: a.layout, scopes: c, diagnostics: r };
}
function nn(t) {
  const e = [], n = [];
  let s = !1, r = !1, a = 0;
  if (t.split(/\r?\n/).forEach((b, k) => {
    const _ = b.trim();
    if (/^\*\s*@layout\s+begin\b/i.test(_)) {
      (r || s) && e.push({ severity: "error", line: k + 1, message: "Only one @layout block is allowed." }), /^\*\s*@layout\s+begin\s+v1\s*$/i.test(_) || e.push({ severity: "error", line: k + 1, message: "Expected @layout begin v1." }), r = !0, s = !0, a = k + 1;
      return;
    }
    if (/^\*\s*@layout\s+end\s*$/i.test(_)) {
      s || e.push({ severity: "error", line: k + 1, message: "Unexpected @layout end." }), s = !1;
      return;
    }
    s && (_.startsWith("*") ? n.push(_.slice(1).trim()) : e.push({ severity: "error", line: k + 1, message: "Every @layout line must be a SPICE * comment." }));
  }), s && e.push({ severity: "error", line: a, message: "Unclosed @layout block." }), !r) return { layout: null, diagnostics: e };
  const c = n.join(" "), i = c.match(/[A-Za-z_@][\w./%:@-]*|\d+|[{}]|\S/g) || [], l = [], o = [], d = [], g = [];
  let f = 0, u = 0, p = 10;
  const m = () => i[f++], w = () => {
    const b = m();
    if (!b || !/^[A-Za-z_@][\w./%:@-]*$/.test(b)) throw Error("Expected layout identifier, got " + b);
    return b;
  };
  function h(b) {
    if (l.length >= 256) throw Error("Layout description exceeds 256 groups.");
    const k = b ? w() : "@row" + u++, _ = m();
    if (!["row", "column", "classic"].includes(_)) throw Error("Expected row, column or classic.");
    if (m() !== "{") throw Error("Expected { after " + _);
    const A = { id: k, direction: _, members: [] };
    for (l.push(A); f < i.length && i[f] !== "}"; )
      i[f] === "group" ? (m(), A.members.push(h(!0))) : ["row", "column"].includes(i[f]) ? A.members.push(h(!1)) : A.members.push(w());
    if (m() !== "}") throw Error("Unclosed group " + k);
    if (!A.members.length) throw Error("Empty layout group " + k);
    return k;
  }
  try {
    for (; f < i.length; )
      if (i[f] === "group")
        m(), h(!0);
      else if (["row", "column"].includes(i[f])) h(!1);
      else if (i[f] === "face") {
        m();
        const S = w(), v = m();
        if (!["left", "right"].includes(v)) throw Error("Expected face left or right.");
        if (g.some((V) => V.device.toLowerCase() === S.toLowerCase())) throw Error("Duplicate face device.");
        g.push({ device: S, side: v });
      } else if (i[f] === "pair") {
        m();
        const S = m();
        if (!["mirror", "differential", "vbe", "darlington", "sziklai", "cascode", "current-limit", "push-pull"].includes(S)) throw Error("Unknown pair kind. Expected mirror, differential, vbe, darlington, sziklai, cascode, current-limit or push-pull.");
        if (m() !== "{") throw Error("Expected { after pair kind.");
        const v = [];
        for (; f < i.length && i[f] !== "}"; ) v.push(w());
        if (m() !== "}" || !v.length) throw Error("Empty or unclosed pair.");
        if (d.length >= 256) throw Error("Layout description exceeds 256 pairs.");
        d.push({ kind: S, members: v });
      } else if (i[f] === "priority-cap") {
        if (m(), p = Number(m()), !Number.isInteger(p) || p < 3 || p > 64) throw Error("priority-cap must be an integer from 3 to 64.");
      } else if (m() === "place") {
        const S = w(), v = m(), V = w();
        if (!["left-of", "above"].includes(v)) throw Error("Expected left-of or above.");
        o.push({ a: S, relation: v, b: V });
      } else throw Error("Unknown layout instruction near " + i[f - 1]);
    const b = /* @__PURE__ */ new Set();
    for (const S of l) {
      const v = S.id.toLowerCase();
      if (b.has(v)) throw Error("Duplicate layout group " + S.id);
      b.add(v);
    }
    const k = /* @__PURE__ */ new Set(), _ = /* @__PURE__ */ new Set(), A = new Map(l.map((S) => [S.id.toLowerCase(), S])), N = (S) => {
      if (k.has(S)) throw Error("Circular layout group " + S);
      if (!_.has(S)) {
        k.add(S);
        for (const v of A.get(S).members) A.has(v.toLowerCase()) && N(v.toLowerCase());
        k.delete(S), _.add(S);
      }
    };
    for (const S of A.keys()) N(S);
    const M = /* @__PURE__ */ new Map();
    for (const S of o) {
      if (S.a.toLowerCase() === S.b.toLowerCase()) throw Error("Self-relative layout constraint.");
      M.has(S.a.toLowerCase()) || M.set(S.a.toLowerCase(), []), M.get(S.a.toLowerCase()).push(S.b.toLowerCase());
    }
    k.clear(), _.clear();
    const L = (S) => {
      if (k.has(S)) throw Error("Circular place constraints.");
      if (!_.has(S)) {
        k.add(S);
        for (const v of M.get(S) || []) L(v);
        k.delete(S), _.add(S);
      }
    };
    for (const S of M.keys()) L(S);
  } catch (b) {
    e.push({ severity: "error", line: a, message: "Layout description: " + b.message });
  }
  return { layout: { version: 1, priorityCap: p, groups: l, relations: o, pairs: d, faces: g }, diagnostics: e };
}
function mo(t, e) {
  const n = e.focus ? t.ir.scopes[t.contexts[e.focus].scopeId].layoutDescription : null;
  let s = e.focus ? n : t.ir.layoutDescription;
  if (!s) return null;
  if (n) {
    const u = new Set(n.groups.map((m) => m.id.toLowerCase())), p = (m) => u.has(m.toLowerCase()) ? m : e.components.find((h) => h.synthetic && h.value.toLowerCase() === m.toLowerCase())?.name || e.focus + "/" + m;
    s = { ...n, groups: n.groups.map((m) => ({ ...m, members: m.members.map(p) })), relations: n.relations.map((m) => ({ ...m, a: p(m.a), b: p(m.b) })), faces: (n.faces || []).map((m) => ({ ...m, device: p(m.device) })), pairs: (n.pairs || []).map((m) => ({ ...m, members: m.members.map(p) })) };
  }
  const r = new Map(s.groups.map((u) => [u.id.toLowerCase(), u])), a = Object.values(t.contexts).flatMap((u) => u.devices.map((p) => p.name)), c = new Set([...Object.keys(t.contexts), ...a, ...e.components.map((u) => u.name)].map((u) => u.toLowerCase()));
  for (const u of r.values()) if (c.has((n ? e.focus + "/" + u.id : u.id).toLowerCase())) throw Error("Layout group name conflicts with a circuit instance/device: " + u.id);
  for (const u of r.values()) for (const p of u.members) if (!r.has(p.toLowerCase()) && !c.has(p.toLowerCase())) throw Error("Unknown @layout instance/device: " + p);
  for (const u of s.relations) for (const p of [u.a, u.b]) if (!r.has(p.toLowerCase()) && !c.has(p.toLowerCase())) throw Error("Unknown @layout place target: " + p);
  const i = (s.pairs || []).map((u) => ({ ...u, members: u.members.map((p) => {
    const m = e.components.find((w) => w.name.toLowerCase() === p.toLowerCase());
    if (!m || m.synthetic || m.block) throw Error("Unknown or non-visible @layout pair device: " + p);
    return m.name;
  }) })), l = (s.faces || []).map((u) => {
    const p = e.components.find((m) => m.name.toLowerCase() === u.device.toLowerCase());
    if (!p || !["Q", "M", "J", "Z"].includes(p.kind)) throw Error("Unknown or unsupported @layout face device: " + u.device);
    return { ...u, device: p.name };
  }), o = /* @__PURE__ */ new Map(), d = [], g = new Set(Object.keys(t.contexts).map((u) => u.toLowerCase()));
  for (const u of s.groups) {
    const p = [];
    for (const m of u.members) {
      if (r.has(m.toLowerCase())) {
        p.push({ group: m });
        continue;
      }
      for (const w of e.components) if (w.name.toLowerCase() === m.toLowerCase() || w.name.toLowerCase().startsWith(m.toLowerCase() + "/")) {
        if (o.has(w.name)) throw Error("Overlapping @layout membership: " + w.name);
        o.set(w.name, u.id), p.push({ cell: w.name, ...g.has(m.toLowerCase()) ? { instance: m } : {} });
      }
    }
    d.push({ id: u.id, direction: u.direction, members: p });
  }
  const f = /* @__PURE__ */ new Set();
  for (const u of d) for (const p of u.members) if (p.group) {
    const m = p.group.toLowerCase();
    if (f.has(m)) throw Error("Layout group has multiple parents: " + p.group);
    f.add(m);
  }
  return { version: 1, priorityCap: s.priorityCap, groups: d, relations: s.relations, pairs: i, faces: l };
}
const nt = () => /* @__PURE__ */ Object.create(null), Te = (t) => t.toLowerCase();
function On(t) {
  const e = nt();
  for (let n = 0; n < t.length; n++) {
    const s = t[n];
    if (/^params?:$/i.test(s)) continue;
    const r = /^([a-z_][\w.$]*)(?:=([\s\S]*))?$/i.exec(s);
    if (!r) throw Error("Expected named parameter assignment, got: " + s);
    const a = Te(r[1]);
    let c = r[2];
    if (c === void 0) {
      const i = /^=([\s\S]*)$/.exec(t[++n] || "");
      if (!i) throw Error("Expected = after parameter " + a);
      c = i[1];
    }
    if (c || (c = t[++n]), !c || /^params?:$/i.test(c)) throw Error("Missing value for parameter " + a);
    if (Object.hasOwn(e, a)) throw Error("Duplicate parameter: " + a);
    e[a] = c;
  }
  return e;
}
function on(t) {
  const e = t.findIndex((n, s) => /^params?:$/i.test(n) || n.includes("=") || t[s + 1] === "=");
  return e < 0 ? [t, nt()] : [t.slice(0, e), On(t.slice(e))];
}
function rn(t, e = {}) {
  if (typeof t != "string") throw TypeError("Netlist must be a string.");
  if (t.length > 2e6) throw Error("Netlist exceeds the limit of 2 MB.");
  const n = po(t, e);
  t = n.source;
  const s = ho(t), r = [...n.diagnostics, ...s.diagnostics], a = nt(), c = /* @__PURE__ */ new Set(["0"]), i = (b, k, _) => r.push({ severity: b, line: k, message: _ }), l = (b, k, _, A = [], N = nt(), M = 0) => {
    const L = { id: b, name: k, parent: _, ports: A, defaults: N, parameters: nt(), definitions: nt(), devices: [], instances: [], directives: [], line: M, statements: [], layoutDescription: s.scopes.get(M) || null };
    return a[b] = L, L;
  }, o = l("root", "Top", null), d = [o], g = [];
  let f = !1, u = !1;
  t.replace(/^\uFEFF/, "").split(/\r?\n/).forEach((b, k) => {
    const _ = b.trim();
    !_ || _.startsWith("*") || (_.startsWith("+") ? g.length ? g.at(-1).text += " " + _.slice(1).trim() : i("error", k + 1, "Continuation has no preceding statement.") : g.push({ text: _, line: k + 1 }));
  });
  for (const { text: b, line: k } of g)
    try {
      const _ = _t(b);
      if (!_.length) continue;
      const A = Te(_[0]), N = d.at(-1);
      if (u) {
        i("warning", k, "Statement after .end is not rendered: " + b);
        continue;
      }
      if (A === ".control") {
        f = !0, i("warning", k, ".control script retained but not executed or rendered.");
        continue;
      }
      if (A === ".endc") {
        f = !1;
        continue;
      }
      if (f) continue;
      if (A === ".subckt") {
        if (_.length < 2) throw Error(".SUBCKT requires a name.");
        const [M, L] = on(_.slice(2)), S = Te(_[1]);
        if (Object.hasOwn(N.definitions, S)) throw Error("Duplicate subcircuit definition: " + _[1]);
        const v = M.map(Te);
        if (new Set(v).size !== M.length || v.includes("0")) throw Error("Subcircuit formal ports must be unique and cannot be ground 0.");
        if (M.some((K) => /[{}()=]/.test(K))) throw Error("Invalid formal port.");
        if (d.length > 64) throw Error("Definition nesting exceeds 64 levels.");
        const V = N.id + "/" + encodeURIComponent(S);
        N.definitions[S] = V, d.push(l(V, _[1], N.id, M, L, k));
        continue;
      }
      if (A === ".ends") {
        if (d.length === 1) throw Error("Unmatched .ENDS.");
        if (_[1] && Te(_[1]) !== Te(N.name)) throw Error(".ENDS name does not match " + N.name);
        d.pop();
        continue;
      }
      if (A === ".end") {
        if (d.length > 1) throw Error(".END inside a subcircuit; expected .ENDS.");
        u = !0;
        continue;
      }
      if (A === ".param") {
        const M = On(_.slice(1));
        for (const [L, S] of Object.entries(M)) {
          if (Object.hasOwn(N.parameters, L)) throw Error("Repeated .param assignment requires simulator ordering semantics: " + L);
          N.parameters[L] = S;
        }
      }
      if (A === ".global") {
        if (_.length < 2) throw Error(".GLOBAL requires nodes.");
        for (const M of _.slice(1)) c.add(Te(M));
      }
      if (A.startsWith(".") && N.directives.push({ line: k, text: b }), A.startsWith("x")) {
        const [M, L] = on(_.slice(1));
        if (!M.length) throw Error("X instance requires a subcircuit name.");
        const S = /;§pnba\s+(.+)$/i.exec(b)?.[1].split(")");
        N.instances.push({ name: _[0], nodes: M.slice(0, -1).map(Te), definitionName: M.at(-1), definitionId: null, parameters: L, line: k, raw: b, pinNames: S });
      } else N.statements.push({ line: k, text: b });
    } catch (_) {
      i("error", k, _.message + " Statement: " + b);
    }
  d.length > 1 && i("error", d.at(-1).line, "Unclosed .SUBCKT " + d.at(-1).name), f && i("error", 0, "Unclosed .control block.");
  function p(b, k) {
    for (; b; ) {
      if (Object.hasOwn(b.definitions, Te(k))) return b.definitions[Te(k)];
      b = a[b.parent];
    }
    return null;
  }
  for (const b of Object.values(a)) {
    const k = [...b.statements[0]?.line === 1 ? [] : [{ line: 0, text: "* Scope" }], ...b.statements], _ = fo(k.map((N) => N.text).join(`
`), { models: a[b.parent]?.models });
    b.devices = _.components.map((N) => ({ ...N, line: k[N.line - 1]?.line || b.line })), b.models = _.models, b === o && (o.title = _.title), r.push(..._.diagnostics.filter((N) => !N.message.includes("No supported components to render.") && !N.message.includes("300 components")).map((N) => ({ ...N, line: k[N.line - 1]?.line || b.line })));
    const A = new Set(b.devices.map((N) => Te(N.name)));
    for (const N of b.instances)
      if (A.has(Te(N.name)) && i("error", N.line, "Duplicate instance/device name: " + N.name), A.add(Te(N.name)), N.definitionId = p(b, N.definitionName), !N.definitionId && !/^\{[\s\S]*\}$/.test(N.definitionName)) i("error", N.line, "Undefined subcircuit: " + N.definitionName + " in " + N.name);
      else if (N.definitionId) {
        const M = a[N.definitionId];
        M.ports.length !== N.nodes.length && i("error", N.line, `${N.name}: ${M.name} expects ${M.ports.length} ports; got ${N.nodes.length}.`);
      }
  }
  for (const b of Object.values(a)) delete b.statements;
  const m = /* @__PURE__ */ new Set(), w = /* @__PURE__ */ new Set();
  function h(b, k = []) {
    if (m.has(b)) {
      i("error", a[b].line, "Circular subcircuit reference: " + [...k, a[b].name].join(" → "));
      return;
    }
    if (!w.has(b)) {
      if (m.add(b), k.length >= 64) {
        i("error", a[b].line, "Subcircuit dependency nesting exceeds 64 levels."), m.delete(b), w.add(b);
        return;
      }
      for (const _ of a[b].instances) _.definitionId && h(_.definitionId, [...k, a[b].name]);
      m.delete(b), w.add(b);
    }
  }
  for (const b of Object.keys(a)) h(b);
  !o.devices.length && !o.instances.length && i("error", 0, "No supported components or instances to render.");
  for (const b of r) !b.source && b.line && n.origins[b.line - 1] && (b.source = n.origins[b.line - 1].file, b.line = n.origins[b.line - 1].line);
  return { kind: "HierarchicalCircuit", version: 2, rootId: "root", title: o.title || "", scopes: a, globals: [...c], diagnostics: r, layoutDescription: s.layout };
}
const we = () => /* @__PURE__ */ Object.create(null), et = (t, e) => [...t, e].map((n) => encodeURIComponent(n)).join("/"), Ct = (t, e) => et(t.map((n) => n.toLowerCase()), e.toLowerCase());
function go(t, e = []) {
  const n = we(), s = (r) => n[r] || (n[r] = { name: r, displayName: r.split("/").map((a) => decodeURIComponent(a)).join("/"), bit: Object.keys(n).length + 2, terminals: [] });
  for (const r of t) for (const [a, c] of Object.entries(r.terminals)) s(c).terminals.push({ component: r.name, pin: a });
  for (const r of e) s(r);
  return n;
}
function bo(t) {
  if (t.diagnostics.some((e) => e.severity === "error")) {
    const e = Error("Fix the parser errors below before generating.");
    throw e.diagnostics = t.diagnostics, e;
  }
}
const sn = (t) => /^(?:\{[\s\S]*\}|'[\s\S]*')$/.test(t) ? t.slice(1, -1) : t, yo = new RegExp("(?<![\\w.$])[a-z_][\\w.$]*", "gi");
function At(t, e, n = (r) => r, s = (r) => r) {
  const r = [];
  t = t.replace(/"(?:\\.|[^"\\])*"/g, (c) => (r.push(c), "@@" + (r.length - 1) + "@@")), t = t.replace(/\b(V|I[bcedgsx]?)\s*\(([^()]*)\)/gi, (c, i, l) => {
    const o = l.split(",").map((g) => g.trim());
    if (o.some((g) => !g || /[\s{}+*()]/.test(g))) throw Error("Unsupported dynamic voltage/current reference: " + c);
    const d = i.toUpperCase() + "(" + o.map((g) => i.toLowerCase() === "v" ? n(g) : s(g, i)).join(",") + ")";
    return r.push(d), "@@" + (r.length - 1) + "@@";
  });
  let a = t.length;
  return t = t.replace(yo, (c, i, l) => {
    if (l.slice(i + c.length).trimStart().startsWith("(")) return c;
    const o = e(c.toLowerCase());
    if (o === void 0) return c;
    if (a += o.length + 2, a > 1e5) throw Error("Expanded parameter expression exceeds 100000 characters.");
    return "(" + o + ")";
  }), t.replace(/@@(\d+)@@/g, (c, i) => r[Number(i)]);
}
function wo(t, e, n, s) {
  const r = { ...e, ...n }, a = we(), c = /* @__PURE__ */ new Set(), i = we();
  for (const [o, d] of Object.entries(s)) i[o] = At(sn(d), (g) => t[g]);
  function l(o) {
    if (Object.hasOwn(i, o)) return i[o];
    if (Object.hasOwn(a, o)) return a[o];
    if (!Object.hasOwn(r, o)) return t[o];
    if (c.has(o)) {
      if (Object.hasOwn(t, o)) return t[o];
      throw Error("Circular parameter dependency: " + [...c, o].join(" → "));
    }
    return c.add(o), a[o] = At(sn(r[o]), l), c.delete(o), a[o];
  }
  for (const o of Object.keys(r)) l(o);
  return Object.assign(we(), t, a, i);
}
function Ht(t, e, n, s) {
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
    r += o + At(t.slice(d + 1, l - 1), (u) => e[u], n, s) + (o === "{" ? "}" : "'");
  }
  const a = [];
  let c = 0, i = "";
  for (let l = 0; l < r.length; l++) {
    const o = r[l];
    if (i) {
      o === i && r[l - 1] !== "\\" && (i = "");
      continue;
    }
    if (o === '"' || o === "'") {
      i = o;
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
      l += r.slice(o.start, o.end) + (f.includes("{") || ["refnode", "intnode"].includes(o.key) ? f : At(f, (u) => e[u], n, s));
    }), r = l;
  } else Object.hasOwn(e, t.toLowerCase()) && (r = "{" + e[t.toLowerCase()] + "}");
  return r;
}
class xo {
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
class vo {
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
    let e, n, s, r, a, c, i, l, o;
    if (c = this.gobbleToken(), !c || (n = this.gobbleBinaryOp(), !n))
      return c;
    for (a = { value: n, prec: j.binaryPrecedence(n), right_a: j.right_associative.has(n) }, i = this.gobbleToken(), i || this.throwError("Expected expression after " + n), r = [c, a, i]; n = this.gobbleBinaryOp(); ) {
      if (s = j.binaryPrecedence(n), s === 0) {
        this.index -= n.length;
        break;
      }
      a = { value: n, prec: s, right_a: j.right_associative.has(n) }, o = n;
      const d = (g) => a.right_a && g.right_a ? s > g.prec : s <= g.prec;
      for (; r.length > 2 && d(r[r.length - 2]); )
        i = r.pop(), n = r.pop().value, c = r.pop(), e = {
          type: j.BINARY_EXP,
          operator: n,
          left: c,
          right: i
        }, r.push(e);
      e = this.gobbleToken(), e || this.throwError("Expected expression after " + o), r.push(a, e);
    }
    for (l = r.length - 1, e = r[l]; l > 1; )
      e = {
        type: j.BINARY_EXP,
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
            for (let c = n.length; c < r; c++)
              n.push(null);
        }
      } else if (n.length !== r && r !== 0)
        this.throwError("Expected comma");
      else {
        const c = this.gobbleExpression();
        (!c || c.type === j.COMPOUND) && this.throwError("Expected comma"), n.push(c);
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
const Eo = new xo();
Object.assign(j, {
  hooks: Eo,
  plugins: new vo(j),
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
const it = (t) => new j(t).parse(), So = Object.getOwnPropertyNames(class {
});
Object.getOwnPropertyNames(j).filter((t) => !So.includes(t) && it[t] === void 0).forEach((t) => {
  it[t] = j[t];
});
it.Jsep = j;
const No = "ConditionalExpression";
var ko = {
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
            type: No,
            test: s,
            consequent: r,
            alternate: a
          }, s.operator && t.binary_ops[s.operator] <= 0.9) {
            let c = s;
            for (; c.right.operator && t.binary_ops[c.right.operator] <= 0.9; )
              c = c.right;
            n.node.test = c.right, c.right = n.node, n.node = s;
          }
        } else
          this.throwError("Expected :");
      }
    });
  }
};
it.plugins.register(ko);
const _o = "ConditionalExpression";
var Co = {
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
            type: _o,
            test: s,
            consequent: r,
            alternate: a
          }, s.operator && t.binary_ops[s.operator] <= 0.9) {
            let c = s;
            for (; c.right.operator && t.binary_ops[c.right.operator] <= 0.9; )
              c = c.right;
            n.node.test = c.right, c.right = n.node, n.node = s;
          }
        } else
          this.throwError("Expected :");
      }
    });
  }
};
it.plugins.register(Co);
const Ao = { t: 1e12, g: 1e9, k: 1e3, m: 1e-3, u: 1e-6, µ: 1e-6, μ: 1e-6, n: 1e-9, p: 1e-12, f: 1e-15 }, an = { abs: Math.abs, sqrt: Math.sqrt, exp: Math.exp, ln: Math.log, log: Math.log, log10: Math.log10, sin: Math.sin, cos: Math.cos, tan: Math.tan, asin: Math.asin, acos: Math.acos, atan: Math.atan, atan2: Math.atan2, sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh, min: Math.min, max: Math.max, ceil: Math.ceil, floor: Math.floor, round: Math.round, int: Math.trunc, sgn: Math.sign, pow: Math.pow, pwr: (t, e) => Math.abs(t) ** e, mod: (t, e) => t % e, limit: (t, e, n) => Math.min(Math.max(t, e), n) }, Oe = (t) => Number(t) > 0.5;
function mt(t, e = {}) {
  const n = /* @__PURE__ */ new Set();
  let s = 0;
  function r(i) {
    return i = String(i).trim(), /^\{[\s\S]*\}$/.test(i) && (i = i.slice(1, -1)), i = i.replace(new RegExp(`"(?:\\\\.|[^"\\\\])*"|'(?:\\\\.|[^'\\\\])*'|(?<![\\w.])(?:\\d+(?:\\.\\d*)?|\\.\\d+)(?:e[+-]?\\d+)?[a-zµμΩ]*\\d*[a-zµμΩ]*(?![\\w.])`, "gi"), (l) => {
      if (l[0] === '"' || l[0] === "'") return l;
      const [, o, d, g] = /^((?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?)([a-zµμΩ]*)(\d*)[a-zµμΩ]*$/i.exec(l), f = d.toLowerCase(), u = f.startsWith("meg") ? 1e6 : f.startsWith("mil") ? 254e-7 : Ao[f[0]] || 1;
      return "(" + (g ? +(o + (o.includes(".") ? "" : ".") + g) : Number(o)) * u + ")";
    }), a(it(i));
  }
  function a(i) {
    if (++s > 1e4) throw Error("Structural expression is too complex.");
    if (i.type === "Literal") return i.value;
    if (i.type === "Identifier") {
      const l = i.name.toLowerCase();
      if (l === "pi") return Math.PI;
      if (l === "e") return Math.E;
      if (!Object.hasOwn(e, l)) throw Error("Undefined structural parameter: " + i.name);
      if (n.has(l)) throw Error("Circular structural parameter: " + l);
      n.add(l);
      const o = r(e[l]);
      return n.delete(l), o;
    }
    if (i.type === "ConditionalExpression") return Oe(a(i.test)) ? a(i.consequent) : a(i.alternate);
    if (i.type === "UnaryExpression") {
      const l = a(i.argument);
      if (i.operator === "-") return -l;
      if (i.operator === "+") return +l;
      if (i.operator === "!" || i.operator === "~") return !Oe(l);
    }
    if (i.type === "BinaryExpression") {
      const l = a(i.left);
      if (i.operator === "&&") return Oe(l) && Oe(a(i.right));
      if (i.operator === "||") return Oe(l) || Oe(a(i.right));
      const o = a(i.right);
      switch (i.operator) {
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
    if (i.type === "CallExpression" && i.callee.type === "Identifier") {
      const l = i.callee.name.toLowerCase();
      if (l === "if") {
        if (i.arguments.length !== 3) throw Error("if() needs three arguments.");
        return Oe(a(i.arguments[0])) ? a(i.arguments[1]) : a(i.arguments[2]);
      }
      if (Object.hasOwn(an, l)) return an[l](...i.arguments.map(a));
    }
    throw Error("Unsupported structural expression. No JavaScript execution is allowed.");
  }
  const c = r(t);
  if (typeof c == "number" && !Number.isFinite(c)) throw Error("Structural expression is not finite.");
  return c;
}
function Mt(t, { isolate: e = "" } = {}) {
  bo(t);
  const n = we(), s = /* @__PURE__ */ new Map();
  let r = 0, a = 0;
  function c(i, l, o, d, g, f, u) {
    if (l.length > 64) throw Error("Instance nesting exceeds 64 levels.");
    if (++r > 2e3) throw Error("Elaboration exceeds 2000 instances.");
    const p = t.scopes[i], m = l.length ? et(l.slice(0, -1), l.at(-1)) : "", w = we();
    if (e && m === e && (o = we()), u.some((N) => N.scopeId === i)) throw Error("Circular subcircuit reference at " + m);
    const h = wo(d, p.defaults, p.parameters, g);
    function b(N) {
      if (/^\{[\s\S]*\}$/.test(N)) {
        const L = mt(N, h);
        N = String(typeof L == "boolean" ? Number(L) : L);
      }
      /^"[\s\S]*"$/.test(N) && (N = N.slice(1, -1));
      const M = N.toLowerCase();
      return Object.hasOwn(o, M) ? o[M] : t.globals.includes(M) ? Ct([], M) : w[M] || (w[M] = Ct(l, M));
    }
    const k = { id: m, path: l, scopeId: i, name: f?.name || "Top", definition: p.name, ports: p.ports.map((N) => ({ name: N, node: b(N) })), params: h, nodes: w, models: we(), devices: [], children: [], raw: f?.raw || "", line: f?.line || 0 };
    n[m] = k, s.set(m, b);
    const _ = [...u, k];
    function A(N) {
      if (!N) return "";
      let M = p;
      for (; M; ) {
        if (M.directives.some((L) => new RegExp("^\\.model\\s+" + N.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?:\\.\\d+)?(?:\\s|$)", "i").test(L.text))) {
          const L = [..._].reverse().find((S) => S.scopeId === M.id);
          return et(L?.path || [], N.toLowerCase());
        }
        M = t.scopes[M.parent];
      }
      return N;
    }
    for (const N of p.directives.filter((M) => /^\.model\b/i.test(M.text))) {
      const M = /^\.model\s+(\S+)/i.exec(N.text)?.[1];
      if (!M) continue;
      const L = A(M), S = p.models[M.toLowerCase()], v = Ht(N.text, h, b, (V) => et(l, V));
      k.models[L] = { ...S, name: L, raw: v.replace(/^(\.model\s+)\S+/i, (V, K) => K + L), instanceId: m, parameters: h };
    }
    for (const N of p.devices) {
      if (++a > 3e3) throw Error("Elaboration exceeds 3000 primitive devices.");
      const M = we();
      for (const [S, v] of Object.entries(N.terminals)) M[S] = b(v);
      const L = A(N.model);
      k.devices.push({ ...N, name: et(l, N.name), localName: N.name, instanceId: m, terminals: M, model: L, parameters: h });
    }
    for (const N of p.instances) {
      let M = N.definitionId;
      if (!M) {
        const V = String(mt(N.definitionName, h)).toLowerCase();
        let K = p;
        for (; K && !M; )
          M = K.definitions[V], K = t.scopes[K.parent];
        if (!M) throw Error("Undefined selected subcircuit: " + V);
      }
      const L = t.scopes[M], S = we();
      if (L.ports.length !== N.nodes.length) throw Error(N.name + ": expected " + L.ports.length + " ports; got " + N.nodes.length);
      L.ports.forEach((V, K) => {
        S[V.toLowerCase()] = b(N.nodes[K]);
      });
      const v = c(M, [...l, N.name], S, h, N.parameters, N, _);
      N.pinNames?.length === v.ports.length && v.ports.forEach((V, K) => {
        V.label = N.pinNames[K];
      }), k.children.push(v);
    }
    return k;
  }
  try {
    let g = function(f, u) {
      const p = u.split(":");
      if (p.length === 1) return { owner: f, name: u };
      const m = p.pop();
      for (const w of [[...f.path, ...p], p]) {
        const h = l.get(w.map(encodeURIComponent).join("/").toLowerCase());
        if (h) return { owner: h, name: m };
      }
      throw Error("Unknown hierarchical reference: " + u);
    };
    const i = c(t.rootId, [], we(), we(), we(), null, []), l = new Map(Object.values(n).map((f) => [f.id.toLowerCase(), f])), o = Object.assign(we(), ...Object.values(n).map((f) => f.models)), d = (f) => o[f] || Object.entries(o).find(([u]) => u.startsWith(f + "."))?.[1];
    for (const f of Object.values(n)) for (const u of f.devices) {
      const p = t.scopes[f.scopeId].devices.find((h) => h.name === u.localName), m = (h) => {
        const b = g(f, h);
        return s.get(b.owner.id)(b.name);
      }, w = (h, b = "", k = "") => {
        const _ = g(f, h), A = _.owner.devices.find((N) => N.localName.toLowerCase() === _.name.toLowerCase());
        if (b.toLowerCase() === "ix") {
          const N = _.owner.ports.find((M, L) => M.name.toLowerCase() === _.name.toLowerCase() || String(L + 1) === _.name);
          if (N) return _.owner.id + ":" + N.name;
        }
        if (!A) {
          if (k) throw Error(u.name + ": referenced " + k + " device " + h + " was not found.");
          return et(_.owner.path, _.name);
        }
        if (k && A.kind !== k) throw Error(u.name + ": " + h + " must be a " + k + " device.");
        return A.name;
      };
      if (u.value = Ht(p.value, f.params, m, w), p.model && (u.value = u.value.replace(p.model, u.model)), u.kind === "M" && Object.keys(u.terminals).length === 3) {
        let h = d(u.model), b = !1;
        const k = /* @__PURE__ */ new Set();
        for (; h?.type === "VDMOS" && !k.has(h.name); ) {
          k.add(h.name);
          const _ = /\bpchan(?:\s*=\s*(\{[^}]*\}|[^\s)]+))?/i.exec(h.raw);
          if (_) {
            b = _[1] === void 0 || Number(mt(_[1], h.parameters)) >= 0.5;
            break;
          }
          const A = h.name.includes("/") ? h.name.slice(0, h.name.lastIndexOf("/") + 1) : "";
          h = d(A + (h.baseModel || "").toLowerCase()) || d((h.baseModel || "").toLowerCase());
        }
        k.size && (u.type = "spice_" + (b ? "pmos3" : "nmos3"));
      }
      u.controlSources = (p.controlSources || []).map((h) => w(h, "", "V")), u.controlSource = u.controlSources[0] || "", u.coupledInductors = (p.coupledInductors || []).map((h) => w(h, "", "L"));
      for (const h of /* @__PURE__ */ new Set([...p.controlSources || [], ...p.coupledInductors || []])) {
        const b = h.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        u.value = u.value.replace(new RegExp("(?<![\\w./%])" + b + "(?![\\w.$])", "g"), () => w(h));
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
function Kt(t, e = {}) {
  const n = new Map(t.components.map((S) => [S.name, S])), s = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map(), a = [], c = (S, v) => JSON.stringify([S, v].sort()), i = (S) => e[S]?.potential !== null && e[S]?.potential !== void 0;
  for (const S of t.components) {
    for (const [P, F] of Object.entries(S.terminals))
      s.has(F) || s.set(F, []), s.get(F).push({ device: S.name, pin: P });
    if (S.kind === "R") {
      const P = Object.values(S.terminals);
      if (P.length === 2 && P[0] !== P[1]) {
        const F = c(...P);
        r.has(F) || r.set(F, []), r.get(F).push(S);
      }
    }
    const v = S.kind === "Q" ? "bjt" : ["M", "J", "Z"].includes(S.kind) ? "fet" : null, V = v === "bjt" ? /_(npn|pnp)$/.exec(S.type)?.[1] : /_(nmos|pmos|jfet_n|jfet_p|mesfet_n|mesfet_p)$/.exec(S.type)?.[1];
    if (!v || !V) continue;
    const K = S.terminals, $ = K[v === "bjt" ? "B" : "G"], Y = K[v === "bjt" ? "C" : "D"], J = K[v === "bjt" ? "E" : "S"];
    [$, Y, J].some((P) => P === void 0) || $ === J || Y === J || a.push({ id: S.name, family: v, polarity: V, control: $, drain: Y, source: J, body: S.kind === "M" ? K.B : void 0 });
  }
  const l = [], o = /* @__PURE__ */ new Set(), d = (S, v, V, K, $, Y = "basic", J = [], P = "high") => {
    const F = [.../* @__PURE__ */ new Set([...v, ...J])], ee = JSON.stringify([S, Y, [...F].sort()]);
    o.has(ee) || (o.add(ee), l.push({ id: "motif" + l.length, kind: S, variant: Y, transistors: v, members: F, roles: V, nets: K, evidence: $, confidence: P }));
  }, g = (S, v) => S.family === v.family && S.polarity === v.polarity, f = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Map(), p = /* @__PURE__ */ new Map(), m = new Map(a.map((S) => [S.id, S])), w = (S, v, V) => {
    S.has(v) || S.set(v, []), S.get(v).push(V);
  }, h = (S, v) => JSON.stringify([S.family, S.polarity, v]);
  for (const S of a)
    w(f, h(S, S.control), S), w(u, h(S, S.source), S), S.family === "bjt" && (s.get(S.source) || []).some((v) => {
      const V = m.get(v.device);
      return V && V.family === "bjt" && !g(S, V) && V.source === S.source;
    }) && w(p, h(S, S.drain), S);
  const b = (S) => [{ node: S.source, resistor: null }, ...(s.get(S.source) || []).flatMap((v) => {
    const V = n.get(v.device);
    if (V.kind !== "R") return [];
    const K = Object.values(V.terminals).find(($) => $ !== S.source);
    return K !== void 0 && K !== S.control && K !== S.drain ? [{ node: K, resistor: V.name }] : [];
  })];
  for (const S of a) S.control === S.drain && d("diode-connected", [S.id], { reference: S.id }, { control: S.control, return: S.source }, ["control-drain-short", S.family]);
  for (const S of a) {
    const v = f.get(h(S, S.control));
    if (v.filter((P) => P.control === P.drain).length > 1) continue;
    let V = null;
    if (S.control !== S.drain && S.family === "bjt" && (V = (f.get(h(S, S.drain)) || []).find((P) => P.id !== S.id && g(P, S) && P.control === S.drain && P.source === S.control && i(P.drain))), S.control !== S.drain && !V) continue;
    const K = b(S), $ = [];
    let Y = null, J = [];
    for (const P of v) {
      if (P.id === S.id || P.id === V?.id || P.drain === S.drain || P.drain === P.control) continue;
      const F = K.flatMap((ee) => b(P).filter((X) => ee.node === X.node).map((X) => ({ node: ee.node, rs: [ee.resistor, X.resistor].filter(Boolean) }))).find((ee) => Y === null || ee.node === Y);
      F && (Y = F.node, $.push(P.id), J.push(...F.rs));
    }
    if ($.length) {
      const P = $.every((F) => m.get(F).body === S.body);
      d("current-mirror", [S.id, ...$, ...V ? [V.id] : []], { reference: S.id, outputs: $, ...V ? { helper: V.id } : {} }, { control: S.control, return: Y }, ["same-polarity", "shared-control", V ? "emitter-follower-reference" : "diode-reference", J.length ? "resistive-common-return" : "shared-return", P ? "compatible-bodies" : "different-body-connections"], V ? "assisted" : J.length ? "degenerated" : "basic", [...J, ...V ? [V.id] : []], P ? "high" : "medium");
    }
  }
  const k = [], _ = /* @__PURE__ */ new Set(), A = (S, v) => {
    const V = JSON.stringify([S.id, v.id].sort());
    _.has(V) || (_.add(V), k.push([S, v]));
  };
  for (const S of u.values()) if (!i(S[0].source)) {
    const v = S.filter((V) => V.control !== V.drain);
    v.length === 2 ? A(...v) : v.length > 2 && new Set(v.map((V) => V.control)).size > 1 && d("differential-pair", v.map((V) => V.id), { inputs: v.map((V) => V.id) }, { tail: v[0].source }, ["shared-tail", "multi-input-tail"], "multi-input", [], "medium");
  }
  for (const S of p.values()) for (let v = 0; v < S.length; v++) for (let V = v + 1; V < S.length; V++) A(S[v], S[V]);
  for (const [S, v] of k) {
    if (S.control === v.control || S.control === S.drain || v.control === v.drain) continue;
    if (S.source === v.source && S.drain !== v.drain && !i(S.source)) {
      const $ = (s.get(S.source) || []).some((J) => J.device !== S.id && J.device !== v.id), Y = u.get(h(S, S.source)).length === 2;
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
  const N = a.filter((S) => S.family === "bjt"), M = /* @__PURE__ */ new Map();
  for (const S of N) w(M, S.control, S);
  const L = (S) => (s.get(S) || []).filter((v) => m.has(v.device));
  for (const S of N) if (S.control !== S.drain) {
    for (const v of M.get(S.source) || []) if (v.id !== S.id && g(S, v) && v.drain === S.control && v.source !== S.drain) {
      const V = r.get(c(S.source, v.source)) || [];
      V.length === 1 && d("current-limit-pair", [S.id, v.id], { driver: S.id, output: v.id, senseResistor: V[0].name }, { sense: S.source, drive: S.control, output: v.source }, ["same-polarity", "emitter-to-base", "base-to-collector", "emitter-sense-resistor"], "emitter-sense", [V[0].name]);
    }
    for (const v of M.get(S.source) || []) v.id !== S.id && g(S, v) && v.control !== v.drain && S.drain === v.drain && v.source !== S.control && d("darlington-pair", [S.id, v.id], { driver: S.id, output: v.id }, { link: S.source, collector: S.drain }, ["same-polarity", "shared-collector", "emitter-to-base"], "basic", [], (M.get(S.source) || []).length === 1 ? "high" : "medium");
    for (const v of M.get(S.drain) || []) v.id !== S.id && !g(S, v) && v.control !== v.drain && S.source === v.drain && v.source !== S.control && L(S.drain).length === 2 && d("sziklai-pair", [S.id, v.id], { driver: S.id, output: v.id }, { link: S.drain, feedback: S.source }, ["opposite-polarity", "collector-to-base", "emitter-to-collector", "unambiguous-drive-node"]);
    for (const v of s.get(S.drain) || []) {
      const V = m.get(v.device);
      !V || V.family !== "bjt" || V.id === S.id || !g(S, V) || V.source !== S.drain || i(S.drain) || V.control === S.control || V.control === V.drain || V.drain === S.source || L(S.drain).length !== 2 || d("cascode-pair", [S.id, V.id], { driver: S.id, output: V.id }, { link: S.drain }, ["same-polarity", "collector-to-emitter", "distinct-controls", "unambiguous-internal-node"]);
    }
  }
  for (const S of N.filter((v) => v.polarity === "npn" && i(v.drain))) for (const v of N.filter((V) => V.polarity === "pnp" && i(V.drain))) {
    if (e[S.drain].potential <= e[v.drain].potential) continue;
    const V = b(S).flatMap((K) => b(v).filter(($) => K.node === $.node && !i(K.node)).map(($) => ({ node: K.node, rs: [K.resistor, $.resistor].filter(Boolean) })))[0];
    V && d("push-pull-pair", [S.id, v.id], { upper: S.id, lower: v.id }, { output: V.node }, ["complementary-polarity", "ordered-collector-supplies", V.rs.length ? "resistive-common-output" : "shared-emitter-output"], "emitter-follower", V.rs);
  }
  return l;
}
function Yt(t, e, n = (s) => s) {
  const s = (r) => Array.isArray(r) ? r.map(e) : e(r);
  return t.map((r) => ({ ...r, members: r.members.map(e), transistors: r.transistors.map(e), roles: Object.fromEntries(Object.entries(r.roles).map(([a, c]) => [a, s(c)])), nets: Object.fromEntries(Object.entries(r.nets).map(([a, c]) => [a, n(c)])) }));
}
function Mo(t, e, n) {
  const s = [], r = /* @__PURE__ */ new Set(), a = new Map(t.components.map((c) => [c.name, c]));
  for (const c of n) {
    if (new Set(c.members).size !== c.members.length) throw Error("Duplicate @layout pair member.");
    const i = c.members.map((f) => a.get(f));
    if (i.some((f) => !f)) throw Error("Unknown @layout pair device.");
    const l = { mirror: "current-mirror", differential: "differential-pair", vbe: "vbe-multiplier", darlington: "darlington-pair", sziklai: "sziklai-pair", cascode: "cascode-pair", "current-limit": "current-limit-pair", "push-pull": "push-pull-pair" }[c.kind], o = c.kind === "differential" && i.length === 2 ? t.components.filter((f) => !c.members.includes(f.name) && Object.values(f.terminals).includes(i[0].terminals.E ?? i[0].terminals.S)) : [], d = Kt({ ...t, components: [...i, ...o] }, e), g = d.find((f) => f.kind === l && f.confidence === "high" && c.members.every((u) => f.members.includes(u)));
    if (!g) throw Error("Invalid @layout pair " + c.kind + " { " + c.members.join(" ") + " }: electrical structure does not match.");
    for (const f of d.filter((u) => u === g || u.kind === "diode-connected" && u.members.every((p) => g.members.includes(p)))) {
      const u = JSON.stringify([f.kind, [...f.members].sort()]);
      r.has(u) || (r.add(u), s.push({ ...f, id: "motif" + s.length, origin: "annotation" }));
    }
  }
  return s;
}
function Oo(t, e, n = Kt(t, e)) {
  const s = /* @__PURE__ */ new Map(), r = t.components.filter((f) => f.kind === "R"), a = t.components.filter((f) => f.kind === "Q"), c = new Map(t.components.map((f) => [f.name, f])), i = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map(), o = (f) => Object.values(f.terminals), d = (f, u, p) => {
    f && s.set(f.name, { reverse: o(f)[0] !== u, reason: p });
  };
  for (const f of a) {
    const { C: u, B: p, E: m } = f.terminals, w = f.type.endsWith("pnp"), h = f.type.endsWith("npn");
    !w && !h || (i.has(m) || i.set(m, []), i.get(m).push(f), u === p && e[m]?.potential !== null && e[m]?.potential !== void 0 && l.set(u, { potential: e[m].potential }));
  }
  for (const f of n) if (f.kind === "vbe-multiplier" && f.confidence === "high") {
    const u = c.get(f.roles.transistor), p = u.type.endsWith("pnp"), m = c.get(p ? f.roles.emitterResistor : f.roles.collectorResistor), w = c.get(p ? f.roles.collectorResistor : f.roles.emitterResistor);
    d(m, u.terminals[p ? "E" : "C"], "recognized VBE multiplier"), d(w, u.terminals.B, "recognized VBE multiplier");
  }
  for (const f of r) {
    const [u, p] = o(f), m = l.get(u), w = l.get(p);
    m && w && m.potential !== w.potential && d(f, m.potential > w.potential ? u : p, "diode-connected bias reference");
  }
  const g = /* @__PURE__ */ new Map();
  for (const f of r) {
    const u = o(f);
    if (!u.some((p) => e[p]?.potential !== null && e[p]?.potential !== void 0))
      for (const p of u)
        g.has(p) || g.set(p, []), g.get(p).push(f);
  }
  for (const [f, u] of g)
    if (!(u.length > 12))
      for (const p of u) for (const m of u) {
        if (p === m) continue;
        const w = o(p).find((_) => _ !== f), h = o(m).find((_) => _ !== f), b = i.get(w)?.find((_) => _.type.endsWith("npn")), k = i.get(h)?.find((_) => _.type.endsWith("pnp"));
        b && k && (d(p, w, "complementary emitter output"), d(m, f, "complementary emitter output"));
      }
  return s;
}
function To(t) {
  const e = t.components.filter((a) => a.kind === "Q"), n = /* @__PURE__ */ new Map(), s = new Set(t.components.filter((a) => a.kind === "R").map((a) => Object.values(a.terminals).sort().join("|"))), r = /* @__PURE__ */ new Set();
  for (const a of e) {
    const c = a.terminals.E;
    n.has(c) || n.set(c, []), n.get(c).push(a);
  }
  for (const a of e) {
    const { B: c, C: i, E: l } = a.terminals;
    if (c === l || !s.has([c, l].sort().join("|"))) continue;
    const o = n.get(c) || [];
    if (!(o.length > 16))
      for (const d of o) {
        if (d === a) continue;
        if (d.terminals.B === i) {
          r.add(a.name);
          break;
        }
        const g = n.get(d.terminals.B) || [];
        if (g.length <= 16 && g.some((f) => f !== a && f !== d && f.terminals.B === i)) {
          r.add(a.name);
          break;
        }
      }
  }
  return r;
}
const gt = 22;
function qt(t) {
  const e = String(t).split("/").at(-1);
  let n;
  try {
    n = decodeURIComponent(e);
  } catch {
    n = e;
  }
  return n === "0" ? "ret" : /^(IN|OUT|IO|PWR|RET|BIAS|FB|N)_/i.exec(n)?.[1].toLowerCase() || "unknown";
}
const xt = (t) => ["pwr", "ret", "bias"].includes(t), Io = (t) => String(t).split("/").at(-1).toLowerCase(), Tn = (t) => ({ vdd: "pwr", vcc: "pwr", vee: "ret", vss: "ret" })[Io(t)] || "unknown", ln = (t) => {
  const e = qt(t);
  return e !== "unknown" ? e : { in: "in", input: "in", out: "out", output: "out" }[String(t).toLowerCase()] || Tn(t);
};
function Lo(t) {
  const e = /* @__PURE__ */ new Map(), n = [], s = (c, i, l) => {
    e.has(c) || e.set(c, []), e.get(c).push({ node: i, delta: l });
  };
  for (const c of t)
    if (c.kind === "V")
      try {
        let i = c.value.trim();
        const l = /\bRser\s*=\s*(\{[^}]*\}|\([^)]*\)|[^\s]+)/i.exec(i);
        if (l && Number(mt(l[1], c.parameters)) !== 0 || (i = i.replace(/\bRser\s*=\s*(\{[^}]*\}|\([^)]*\)|[^\s]+)/i, "").trim(), /\b(?:PULSE|PWL|SINE|SIN|EXP|SFFM|AM|TRNOISE|Rpar|Cpar)\b/i.test(i))) continue;
        const o = /^(?:DC\s+)?(\{[^}]*\}|\S+)(?:\s+AC\s+[^\s]+(?:\s+[^\s]+)?)?$/i.exec(i);
        if (!o) continue;
        const d = mt(o[1], c.parameters);
        if (typeof d != "number" || !Number.isFinite(d)) continue;
        s(c.terminals["-"], c.terminals["+"], d), s(c.terminals["+"], c.terminals["-"], -d);
      } catch {
      }
  const r = /* @__PURE__ */ Object.create(null), a = /* @__PURE__ */ new Set();
  for (const c of ["0", ...e.keys()]) {
    if (a.has(c)) continue;
    const i = /* @__PURE__ */ new Map([[c, 0]]), l = [c];
    a.add(c);
    let o = !1;
    for (let d = 0; d < l.length; d++) for (const g of e.get(l[d]) || []) {
      const f = i.get(l[d]) + g.delta;
      i.has(g.node) ? Math.abs(i.get(g.node) - f) > 1e-8 * Math.max(1, Math.abs(f)) && (o = !0) : (i.set(g.node, f), a.add(g.node), l.push(g.node));
    }
    o && n.push({ severity: "warning", message: "Layout: inconsistent ideal DC voltage constraints; conflicting potentials are not used." });
    for (const [d, g] of i) r[d] = { value: g, reference: c, known: c === "0" && !o, consistent: !o };
  }
  return { nodes: r, diagnostics: n };
}
function Ro(t, e, n = null) {
  const s = Lo(rt(e.localScope ? t.contexts[e.focus] : t.root)), r = /* @__PURE__ */ Object.create(null), a = /* @__PURE__ */ Object.create(null);
  for (const d of Object.values(e.nodes)) {
    const g = qt(d.name), f = Tn(d.name);
    r[d.name] = { role: g !== "unknown" ? g : f, roleSource: g !== "unknown" ? "node-name" : f !== "unknown" ? "legacy-rail-name" : "unknown", potential: s.nodes[d.name]?.known ? s.nodes[d.name].value : null };
  }
  if (e.localScope) for (const d of e.interfaceBindings) {
    const g = r[d.local], f = ln(d.port);
    g && g.potential === null && ["pwr", "ret"].includes(f) && (g.potential = f === "pwr" ? 1 : /^(?:ret_)?(?:gnd|ground|0)$/i.test(d.port) ? 0 : -1, g.potentialSource = "symbolic-port-order");
  }
  const c = n?.pairs?.length ? Mo(e, r, n.pairs) : Kt(e, r), i = Oo(e, r, c), l = To(e), o = (d, g, f) => {
    const u = { role: r[f].role, roleSource: r[f].roleSource }, p = d.block?.ports.find((h) => h.pin === g);
    if (p?.implicit || !d.block && !d.synthetic) return u;
    const m = d.synthetic ? d.value : p?.name || p?.label, w = ln(m);
    return w !== "unknown" ? { role: w, roleSource: qt(m) !== "unknown" ? "formal-prefix" : "legacy-interface-name" } : xt(u.role) ? { ...u, roleSource: "bound-rail" } : { role: "unknown", roleSource: "unknown" };
  };
  for (const d of e.components) {
    const g = Object.fromEntries(Object.entries(d.terminals).map(([L, S]) => [L, { ...r[S], ...o(d, L, S) }])), f = Object.values(g), u = ["r_v", "spice_br", "l_v", "c_v", "d_v"].includes(d.type), p = u && !i.has(d.name) && f.length === 2 && f.every((L) => !xt(L.role) && (L.potential === null || L.role !== "unknown")), m = d.terminals["+"], w = d.terminals["-"], h = [m, w].filter((L) => L && L !== "0"), b = d.kind === "V" && h.some((L) => xt(r[L]?.role)) && !h.some((L) => ["in", "out", "io", "fb"].includes(r[L]?.role)) && [m, w].every((L) => s.nodes[L]?.known), k = m === "0" ? w : m, _ = Object.keys(d.terminals), A = (L) => xt(L.role) ? L.potential !== null ? L.potential > 0 ? "high" : "low" : L.role === "ret" ? "low" : "high" : "signal";
    let N = !1;
    _.length === 2 && (d.kind === "V" && f.every((L) => L.potential !== null) ? N = f[0].potential < f[1].potential : d.terminals[_[0]] === "0" ? N = !0 : d.terminals[_[1]] === "0" ? N = !1 : f.every((L) => L.potential !== null) ? N = f[0].potential < f[1].potential : N = A(f[0]) === "low" || A(f[1]) === "high" && A(f[0]) === "signal"), i.has(d.name) && (N = i.get(d.name).reverse);
    const M = d.synthetic ? "" : d.name.startsWith(e.focus + "/") ? d.name.slice(e.focus.length + 1) : d.name;
    a[d.name] = { version: gt, kind: d.kind, polarity: d.type.endsWith("pnp") ? "p" : d.type.endsWith("npn") ? "n" : null, currentLimiter: l.has(d.name), orientationReason: i.get(d.name)?.reason || null, owner: M.includes("/") ? M.slice(0, M.lastIndexOf("/")) : "", passive: u, source: ["V", "I", "E", "F", "G", "H"].includes(d.kind) || d.kind === "B" && !u, ports: g, horizontal: p, orientation: p ? "horizontal" : N ? "vertical-reversed" : "vertical", flexible: _.length === 2 && (u || ["V", "I", "B", "F", "H"].includes(d.kind)), supply: !!b, voltage: b ? s.nodes[k].value : null };
  }
  return { version: gt, nodes: r, cells: a, motifs: c, diagnostics: s.diagnostics };
}
function In(t, e) {
  const n = e.ports.map((r, a) => ({ pin: "P" + a, name: r.name, label: r.label || r.name, node: r.node, implicit: !1 })), s = new Set(rt(e).flatMap((r) => Object.values(r.terminals)));
  for (const r of n) s.has(r.node) || (r.unused = !0);
  for (const r of t.ir.globals) {
    const a = Ct([], r);
    s.has(a) && !n.some((c) => c.node === a) && n.push({ pin: "G" + n.length, label: r === "0" ? "⏚ 0" : "global: " + r, node: a, implicit: !0 });
  }
  return n;
}
function Xe(t, { mode: e = "hierarchical", expanded: n = /* @__PURE__ */ new Set(), focus: s = "" } = {}) {
  const r = t, a = t.contexts[s];
  if (!a) throw Error("Unknown instance: " + s);
  s && (t = Mt(t.ir, { isolate: s }));
  const c = t.contexts[s];
  if (!c) throw Error("Unknown instance: " + s);
  const i = [], l = [];
  function o(p) {
    l.push(...Object.values(p.nodes), ...p.ports.map((w) => w.node));
    const m = [...p.devices.map((w) => ({ line: w.line, device: w })), ...p.children.map((w) => ({ line: w.line, child: w }))].sort((w, h) => w.line - h.line);
    for (const w of m) {
      if (w.device) {
        const _ = w.device;
        i.push({ ..._, layoutLabel: [...p.path.slice(c.path.length), _.localName].join("/") });
        continue;
      }
      const h = w.child;
      if (e === "flat" || n.has(h.id)) {
        o(h);
        continue;
      }
      const b = In(t, h), k = we();
      b.forEach((_) => {
        k[_.pin] = _.node;
      }), i.push({ name: h.id, kind: "X", type: "spice_subckt", terminals: k, value: h.definition, raw: h.raw, line: h.line, instanceId: h.id, layoutLabel: h.path.slice(c.path.length).join("/"), block: { definitionId: h.scopeId, ports: b, parameters: h.params } });
    }
  }
  o(c);
  for (const [p, m] of c.ports.entries()) i.push({ name: "@port/" + s + "/" + p, kind: "PORT", type: "spice_port", terminals: { A: m.node }, layoutLabel: m.name, value: m.name, raw: "Interface port " + m.name, synthetic: !0 });
  if (i.length > 1500) throw Error("This sheet exceeds 1500 symbols. Collapse instances or open a subcircuit.");
  const d = Object.assign(we(), ...Object.values(t.contexts).map((p) => p.models)), g = { title: s || t.ir.title, components: i, nodes: go(i, l), models: d, diagnostics: t.ir.diagnostics, mode: e, focus: s, localScope: !!s };
  g.interfaceBindings = c.ports.map((p, m) => ({ port: p.name, local: p.node, parent: a.ports[m].node }));
  const f = /* @__PURE__ */ new Map();
  for (const p of a.ports)
    f.has(p.node) || f.set(p.node, []), f.get(p.node).push(p.name);
  g.interfaceAliases = [...f].filter(([, p]) => p.length > 1).map(([p, m]) => ({ node: p, ports: m })), g.topology = Po(r, g);
  const u = mo(t, g);
  return g.layout = Ro(t, g, u), g.layout.description = u, g;
}
function Po(t, e) {
  const n = rt(t.contexts[e.focus]);
  e.localScope && (t = Mt(t.ir, { isolate: e.focus }));
  const s = [], r = /* @__PURE__ */ new Set();
  for (const i of e.components)
    if (!i.synthetic)
      if (i.kind === "X") {
        const l = t.contexts[i.instanceId];
        if (!l) throw Error("Projection contains an unknown block.");
        const o = In(t, l);
        if (JSON.stringify(Object.entries(i.terminals)) !== JSON.stringify(o.map((d) => [d.pin, d.node]))) throw Error("Block interface topology mismatch: " + i.name);
        s.push(...rt(l));
      } else s.push(i);
  for (const i of s) {
    if (r.has(i.name)) throw Error("Projection duplicates " + i.name);
    r.add(i.name);
  }
  const a = ut(s), c = rt(t.contexts[e.focus]);
  if (a !== ut(c)) throw Error("Projection lost or changed electrical devices/connections.");
  if (e.localScope) {
    const i = new Map(e.interfaceBindings.map((d) => [d.local, d.parent])), l = (d) => i.get(d) ?? d, o = s.map((d) => ({ ...d, terminals: Object.fromEntries(Object.entries(d.terminals).map(([g, f]) => [g, l(f)])), value: Ht(d.value, {}, l, (g) => g) }));
    if (ut(o) !== ut(n)) throw Error("Local sheet does not reproduce instance topology when its boundary is bound.");
  }
  return { verified: !0, leafCount: s.length, signature: a, boundSignature: ut(n), boundaryVerified: !0 };
}
function He(t) {
  const e = we(), n = we();
  for (const s of t.components) {
    const r = we(), a = we();
    for (const [c, i] of Object.entries(s.terminals))
      r[c] = [t.nodes[i].bit], a[c] = "input";
    e[s.name] = { type: s.type, port_directions: a, connections: r, parameters: {}, attributes: { ref: s.name, displayRef: s.layoutLabel || s.name, value: s.value, spice: s.raw } }, e[s.name].spiceLayout = t.layout?.cells[s.name], s.block && (e[s.name].spiceBlock = { ports: s.block.ports.map((c) => ({ pin: c.pin, label: c.label })), definitionId: s.block.definitionId }), (s.type === "spice_device" || s.type === "spice_coupling") && (e[s.name].spiceSymbol = { label: s.symbol || s.kind, ports: Object.keys(s.terminals).map((c, i) => ({ pin: c, label: s.pinLabels?.[i] || c })), references: s.coupledInductors?.length ? s.coupledInductors : s.controlSources || [] });
  }
  for (const s of Object.values(t.nodes)) n[s.name] = { hide_name: 0, bits: [s.bit], attributes: {} };
  if (t.nodes[0]) {
    let s = "__ground";
    for (; Object.hasOwn(e, s); ) s += "_";
    e[s] = { type: "gnd", connections: { A: [t.nodes[0].bit] }, port_directions: { A: "input" }, attributes: { name: "0" }, parameters: {} };
  }
  return { modules: { circuit: { attributes: { top: 1 }, ports: {}, cells: e, netnames: n, spiceMotifs: Yt(t.layout?.motifs || [], (s) => s, (s) => t.nodes[s].bit), spiceLayoutDescription: t.layout?.description || null } } };
}
function Do(t) {
  const e = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map(), s = {}, r = (o) => (n.has(o) || n.set(o, n.size + 2), n.get(o));
  Object.entries(t.modules.circuit.cells).forEach(([o, d], g) => {
    const f = "c" + g;
    e.set(f, o);
    const u = Object.fromEntries(Object.entries(d.connections).map(([p, m]) => [p, m.map(r)]));
    s[f] = { type: d.type, connections: u, port_directions: d.port_directions, attributes: { displayRef: d.attributes.displayRef || d.attributes.ref || "", value: d.attributes.value || "", name: d.attributes.name || "" } }, d.spiceBlock && (s[f].spiceBlock = d.spiceBlock), d.spiceSymbol && (s[f].spiceSymbol = d.spiceSymbol), d.spiceLayout && (s[f].spiceLayout = d.spiceLayout);
  });
  const a = new Map([...e].map(([o, d]) => [d, o])), c = t.modules.circuit.spiceLayoutDescription, i = c ? { ...c, faces: (c.faces || []).map((o) => ({ ...o, device: a.get(o.device) })), pairs: (c.pairs || []).map((o) => ({ ...o, members: o.members.map((d) => a.get(d)) })), groups: c.groups.map((o) => ({ ...o, members: o.members.map((d) => d.cell ? { ...d, cell: a.get(d.cell) } : d) })), relations: c.relations.map((o) => ({ ...o, a: a.get(o.a) || o.a, b: a.get(o.b) || o.b })) } : null, l = Yt(t.modules.circuit.spiceMotifs || [], (o) => a.get(o), r);
  return { netlist: { modules: { circuit: { attributes: { top: 1 }, ports: {}, cells: s, spiceMotifs: l, spiceLayoutDescription: i } } }, ids: e, bits: new Map([...n].map(([o, d]) => [d, o])) };
}
const qe = /* @__PURE__ */ new Map();
async function ft(t, e) {
  const n = Do(t), s = /* @__PURE__ */ new Map();
  for (const [o, d] of Object.entries(n.netlist.modules.circuit.cells)) {
    if (!["r_v", "l_v", "c_v", "d_v", "q_npn", "q_pnp", "spice_nmos", "spice_pmos", "spice_m", "i", "v"].includes(d.type)) continue;
    const g = d.attributes.value.trim();
    !g || g.length > (e.detailed ? 32 : 24) || /[\r\n]/.test(g) || (s.set(o, g), d.attributes.value = "VALUE");
  }
  const r = JSON.stringify([n.netlist, e]);
  let a = qe.get(r);
  a ? (qe.delete(r), qe.set(r, a)) : (a = await Bo(n.netlist, e), a.svg.length < 1e6 && (qe.set(r, a), qe.size > 20 && qe.delete(qe.keys().next().value)));
  const c = new DOMParser().parseFromString(a.svg, "image/svg+xml");
  if (c.querySelector("parsererror")) throw Error("Renderer produced invalid SVG.");
  for (const [o, d] of s) {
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
  const i = a.drawing ? structuredClone(a.drawing) : null, l = c.querySelector("#spice-layout-report");
  if (l) {
    const o = JSON.parse(l.textContent), d = (g) => n.ids.get(g) || g;
    o.mirroredTransistors = (o.mirroredTransistors || []).map(d), o.orientationDevicesTested = (o.orientationDevicesTested || []).map(d), o.recognizedMotifs = Yt(o.recognizedMotifs || [], d, (g) => n.bits.get(g) ?? g), o.inputAttachments = (o.inputAttachments || []).map(d), o.mirroredInputPorts = (o.mirroredInputPorts || []).map(d);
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
  if (i) {
    for (const o of i.components) {
      o.id = n.ids.get(o.id) || o.id;
      for (const d of o.ports) d.bit = n.bits.get(d.bit) ?? d.bit;
    }
    for (const o of i.segments) o.bit = n.bits.get(o.bit) ?? o.bit;
  }
  return { svg: new XMLSerializer().serializeToString(c.documentElement), drawing: i };
}
function Bo(t, e) {
  const n = new Worker(new URL(
    /* @vite-ignore */
    "" + new URL("render-worker-B39aJC-B.js", import.meta.url).href,
    import.meta.url
  ), { type: "module" });
  return new Promise((s, r) => {
    const a = (l, o) => {
      clearTimeout(i), n.terminate(), l ? r(Error(l)) : s(o);
    }, c = Object.keys(t.modules.circuit.cells).length > 300 ? 6e4 : 3e4, i = setTimeout(() => a("Layout timed out. Open a subcircuit sheet or collapse instances."), c);
    n.onmessage = ({ data: l }) => a(l.error, { svg: l.svg, drawing: l.drawing }), n.onerror = (l) => a(l.message || "Layout worker failed."), n.postMessage({ netlist: t, settings: e });
  });
}
const Uo = `* RLC low-pass filter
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
`, jo = `* Voltage-divider biased common-emitter amplifier.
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
`, Vo = `* Common-collector voltage follower; independently chosen example values.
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
`, Go = `* Unity-gain Sallen-Key second-order low-pass filter.\r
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
`, Fo = `* Classic three-op-amp instrumentation amplifier, arranged in nested stages.\r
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
  filter: { source: Uo, description: "Series R–L / shunt C low-pass with a resistive load; illustrative component values.", url: "https://circuits.mit.edu/S26/psets/12/series_filters", reference: "MIT 6.200, Series RLC: Filters" },
  amplifier: { source: jo, description: "Voltage-divider biased common-emitter amplifier.", url: "https://wiki.analog.com/university/courses/electronics/text/chapter-9", reference: "Analog Devices, chapter 9.2" },
  follower: { source: Vo, description: "Common-collector emitter follower.", url: "https://wiki.analog.com/university/courses/electronics/text/chapter-9", reference: "Analog Devices, chapter 9.4" },
  sallen: { source: Go, description: "Unity-gain Sallen–Key low-pass. Expand XU1 to inspect the 20-transistor 741-style teaching circuit.", url: "https://www.ti.com/lit/an/sloa024b/sloa024b.pdf", reference: "TI SLOA024B" },
  instrumentation: { source: Fo, description: "Three-op-amp instrumentation amplifier. Open XINA → XINPUT / XDIFF → XU1 / XU2 / XU3 to inspect each transistor-level 741 circuit.", url: "https://www.ti.com/lit/an/sboa282a/sboa282a.pdf", reference: "TI SBOA282A topology, adapted with LM741" }
}, st = (t) => t.replace(/\\/g, "/").replace(/^\.\//, "").toLowerCase(), cn = (t) => st(t).split("/").at(-1);
function dn(t) {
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
function Qo(t, e, n = []) {
  if (/\.(spiceproj|json)$/i.test(t) || /^\s*\{/.test(e) && /"format"\s*:\s*"spice-viewer-project"/.test(e)) return "project";
  if (n.some((i) => i === st(t) || cn(i) === cn(t)) || /\.(lib|sub|mod|inc)$/i.test(t)) return "library";
  let s = 0, r = !1, a = !1, c = !1;
  for (const [i, l] of e.split(/\r?\n/).entries()) {
    const o = l.trim();
    if (!(!o || o.startsWith("*") || o.startsWith("+")) && !(i === 0 && !o.startsWith(".") && !/^\S*[\d_]\S*\s/.test(o))) {
      if (/^\.subckt\b/i.test(o)) {
        r = !0, s++;
        continue;
      }
      if (/^\.ends\b/i.test(o)) {
        s = Math.max(0, s - 1);
        continue;
      }
      s || (/^\.(model|param|func)\b/i.test(o) && (r = !0), /^\.(tran|ac|dc|op|tf|noise|pz|sens|four|meas)\b/i.test(o) && (c = !0), /^[RLCVIQMDJZEFGHBXSWTKOUAPY]\S*\s+\S+\s+\S+(?:\s+\S+)?/i.test(o) && !o.startsWith(".") && (a = !0));
    }
  }
  return r && !a && !c ? "library" : a || c || /\.(cir|sp|spice|net)$/i.test(t) ? "netlist" : "unknown";
}
function zo(t, e = "") {
  if (!t.length) return { files: [], needsChoice: !1 };
  const n = /* @__PURE__ */ new Set();
  for (const c of t) {
    const i = st(c.name);
    if (!i || ["__proto__", "constructor", "prototype"].includes(i) || n.has(i)) throw Error("Duplicate or invalid upload filename: " + c.name);
    n.add(i);
  }
  const s = [...dn(e), ...t.flatMap((c) => dn(c.text))], r = t.map((c) => ({ ...c, kind: Qo(c.name, c.text, s) }));
  if (r.filter((c) => c.kind === "project").length && r.length !== 1) throw Error("Open one project file by itself. Projects already contain their libraries.");
  return { files: r, needsChoice: r.some((c) => c.kind === "unknown") || r.filter((c) => c.kind === "netlist").length > 1 };
}
function un(t) {
  const e = t.filter((s) => s.kind === "netlist"), n = t.filter((s) => s.kind === "project");
  if (e.length > 1) throw Error("Choose one main netlist; mark the other files as libraries.");
  if (t.some((s) => !["netlist", "library", "project"].includes(s.kind))) throw Error("Choose a role for each file.");
  if (n.length && t.length !== 1) throw Error("Open one project file by itself.");
  for (const s of t) if (new TextEncoder().encode(s.text).length > (s.kind === "project" ? 32 * 1024 * 1024 : s.kind === "library" ? 16e6 : 2e6)) throw Error(s.name + ": " + (s.kind === "library" ? "Library exceeds 16 MB." : s.kind === "project" ? "Project exceeds 32 MB." : "Netlist exceeds 2 MB."));
  return { project: n[0], netlist: e[0], libraries: t.filter((s) => s.kind === "library") };
}
function Ho(t) {
  const e = new Uint8Array(t);
  if (e[0] === 255 && e[1] === 254 || e[1] === 0) return new TextDecoder("utf-16le").decode(e);
  if (e[0] === 254 && e[1] === 255 || e[0] === 0) return new TextDecoder("utf-16be").decode(e);
  try {
    return new TextDecoder("utf-8", { fatal: !0 }).decode(e);
  } catch {
    return new TextDecoder("windows-1252").decode(e);
  }
}
async function qo(t) {
  return Ho(await t.arrayBuffer());
}
const Wo = [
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
].flat(), Zt = "#292b29", Ot = [.../* @__PURE__ */ new Set(["#f6a168", "#65a583", "#5d8bbf", "#c091ab", ...[5, 6, 7, 8, 4, 3, 2, 1, 0].flatMap((t) => [4, 2, 0, 6, 1, 3, 5, 7, 8, 9].map((e) => Wo[e * 9 + t]))])], fn = (t) => /^#[\da-f]{6}$/i.test(t), pn = "spice-node-colors-v1";
function Ln(t) {
  let e = 2166136261;
  for (let n = 0; n < t.length; n++) e = Math.imul(e ^ t.charCodeAt(n), 16777619);
  return t.length + ":" + (e >>> 0);
}
class Xo {
  constructor() {
    this.sourceId = "", this.auto = !1, this.manual = /* @__PURE__ */ new Map(), this.assigned = /* @__PURE__ */ new Map();
  }
  setSource(e) {
    const n = Ln(e);
    n !== this.sourceId && (this.sourceId = n, this.manual.clear(), this.assigned.clear());
  }
  color(e) {
    return this.manual.has(e) ? this.manual.get(e) : this.auto ? (this.assigned.has(e) || this.assigned.set(e, Ot[this.assigned.size % Ot.length]), this.assigned.get(e)) : Zt;
  }
  set(e, n) {
    if (!fn(n)) throw Error("Invalid node color.");
    for (const s of e) this.manual.set(s, n.toLowerCase());
  }
  reset() {
    this.auto = !1, this.manual.clear(), this.assigned.clear();
  }
  restore(e) {
    if (!(!e || typeof e.sourceId != "string")) {
      this.sourceId = e.sourceId, this.auto = e.auto === !0;
      for (const n of ["manual", "assigned"]) this[n] = new Map((Array.isArray(e[n]) ? e[n] : []).filter((s) => Array.isArray(s) && typeof s[0] == "string" && fn(s[1])));
    }
  }
  snapshot() {
    return { sourceId: this.sourceId, auto: this.auto, manual: [...this.manual], assigned: [...this.assigned] };
  }
}
function $o(t, e, n) {
  const s = new Map(e.map((r) => [r.name, n.color(r.name)]));
  for (const r of t.children) if (["line", "path", "polyline", "circle"].includes(r.localName) && r.hasAttribute("data-net")) {
    const a = s.get(r.getAttribute("data-net"));
    if (!a) continue;
    r.style.setProperty("stroke", a, "important"), r.localName === "circle" && r.style.setProperty("fill", a, "important");
  }
}
function Ko(t, e) {
  const n = new Xo(), s = /* @__PURE__ */ new Set();
  let r = [], a = !1;
  try {
    n.restore(JSON.parse(sessionStorage.getItem(pn) || "null"));
  } catch {
  }
  const c = () => {
    try {
      sessionStorage.setItem(pn, JSON.stringify(n.snapshot()));
    } catch {
    }
  }, i = () => {
    const f = t("node-search").value.trim().toLowerCase();
    return r.filter((u) => !f || [u.name, u.displayName, ...u.terminals.map((p) => p.component + "." + p.pin)].some((p) => p.toLowerCase().includes(f)));
  };
  function l() {
    const f = i(), u = f.filter((p) => s.has(p.name)).length;
    t("node-count").textContent = `${f.length} / ${r.length} nodes · ${s.size} selected`, t("node-all").checked = !!f.length && u === f.length, t("node-all").indeterminate = u > 0 && u < f.length, t("node-auto").checked = n.auto;
    for (const p of ["node-apply", "node-clear"]) t(p).disabled = !a || !s.size;
    t("node-all").disabled = !a || !f.length;
  }
  function o() {
    t("nets").replaceChildren(...i().map((f) => {
      const u = document.createElement("tr");
      u.dataset.node = f.name;
      const p = document.createElement("td"), m = document.createElement("input");
      m.type = "checkbox", m.checked = s.has(f.name), m.disabled = !a, m.setAttribute("aria-label", "Select node " + f.displayName), m.onchange = () => {
        m.checked ? s.add(f.name) : s.delete(f.name), l();
      }, p.append(m);
      const w = document.createElement("td");
      w.textContent = f.displayName;
      const h = document.createElement("td"), b = document.createElement("input");
      b.type = "color", b.value = n.color(f.name), b.disabled = !a, b.setAttribute("aria-label", "Wire color for " + f.displayName), b.onchange = () => {
        n.set([f.name], b.value), d();
      }, h.append(b);
      const k = document.createElement("td");
      return k.textContent = f.terminals.map((_) => _.component + "." + _.pin).join(", "), u.append(p, w, h, k), u;
    })), l();
  }
  function d() {
    for (const f of r) n.color(f.name);
    o(), c(), e(n, r);
  }
  t("node-search").oninput = o, t("node-all").onchange = () => {
    for (const f of i()) t("node-all").checked ? s.add(f.name) : s.delete(f.name);
    o();
  }, t("node-auto").onchange = () => {
    n.auto = t("node-auto").checked, d();
  }, t("node-apply").onclick = () => {
    n.set(s, t("node-color").value), d();
  }, t("node-clear").onclick = () => {
    n.set(s, Zt), d();
  }, t("node-reset").onclick = () => {
    n.reset(), d();
  };
  function g(f) {
    a = f;
    for (const u of t("node-panel").querySelectorAll("input,button")) u.disabled = !a;
    l();
  }
  return { snapshot: () => n.snapshot(), restore(f) {
    n.restore(f), s.clear(), d();
  }, setCircuit(f, u, p = !1) {
    const m = n.sourceId;
    p ? n.sourceId = Ln(u) : n.setSource(u), m !== n.sourceId && s.clear(), r = Object.values(f?.nodes || {});
    const w = new Set(r.map((h) => h.name));
    for (const h of s) w.has(h) || s.delete(h);
    for (const h of r) n.color(h.name);
    a = !!f, o(), g(a), c(), e(n, r);
  }, setEnabled: g };
}
function Yo(t) {
  const e = (P) => t.querySelector("#spice-" + P), n = new AbortController(), s = n.signal, r = { editor: e("editor-panel"), details: e("details-panel"), info: e("info-panel") }, a = Object.fromEntries(Object.keys(r).map((P) => [P, t.querySelector(`[data-window-handle="${P}"]`)])), c = { editor: !0, details: !0, info: !0 }, i = { editor: !0, details: !0, info: !0 }, l = [], o = { editor: {}, details: {}, info: {} }, d = [];
  let g = !1, f = !1, u = null, p = null, m = null, w = null;
  function h(P, F) {
    i[P] = F, r[P].dataset.pinned = String(F);
    const ee = e("pin-" + P), X = { editor: "netlist", details: "details", info: "messages" }[P], ie = P === "info" ? "bottom edge" : P === "details" ? "lower left" : "left edge", se = F ? `Unpin ${X} from ${ie}` : `Pin ${X} to ${ie}`;
    if (ee.setAttribute("aria-pressed", String(F)), ee.setAttribute("aria-label", se), ee.title = se, F) for (const oe of ["left", "top", "right", "bottom", "width", "height"]) r[P].style.removeProperty(oe);
    g && requestAnimationFrame(S);
  }
  for (const P of Object.keys(r)) h(P, !0);
  const b = () => t.dispatchEvent(new CustomEvent("spice:workspacechange", { detail: { fullscreen: g, panels: { ...c } } })), k = (P, F, ee, X = {}) => P.addEventListener(F, ee, { ...X, signal: s });
  function _(P, F) {
    c[P] = F, r[P].hidden = g && !F, requestAnimationFrame(S), b();
  }
  function A(P, F = e("details-content")) {
    const ee = document.createComment("workspace return");
    P.before(ee), l.push({ node: P, anchor: ee }), F === e("details-content") ? F.prepend(P) : F.append(P);
  }
  function N(P) {
    const F = P.getBoundingClientRect(), ee = t.getBoundingClientRect();
    return { x: F.left - ee.left, y: F.top - ee.top, w: F.width, h: F.height, width: ee.width, height: ee.height };
  }
  function M(P, F, ee) {
    const X = N(P), ie = parseFloat(getComputedStyle(t).getPropertyValue("--spice-window-top")) || 100, se = Math.max(8, Math.min(F, X.width - X.w - 8)), oe = Math.max(8, Math.min(ie, X.height - X.h - 8)), Ie = Math.max(oe, Math.min(ee, X.height - X.h - 8));
    P.style.left = Math.round(se) + "px", P.style.top = Math.round(Ie) + "px", P.style.right = "auto", P.style.bottom = "auto";
  }
  function L() {
    if (!g || !i.info || r.info.hidden) return;
    const P = t.getBoundingClientRect(), F = P.width <= 600 ? 8 : 12, ee = P.width <= 600 ? F : Math.max(F, ...["editor", "details"].filter((se) => i[se] && !r[se].hidden).map((se) => r[se].getBoundingClientRect().right - P.left + 12)), X = Math.min(ee, Math.max(F, P.width - 160 - F)), ie = r.info;
    for (const [se, oe] of Object.entries({ left: Math.round(X) + "px", right: F + "px", width: "auto" })) ie.style[se] !== oe && (ie.style[se] = oe);
  }
  function S() {
    if (g) {
      L();
      for (const [P, F] of Object.entries(r)) if (!F.hidden && !i[P]) {
        const ee = N(F);
        M(F, ee.x, ee.y);
      }
    }
  }
  function v() {
    for (const P of Object.values(r))
      for (const F of ["left", "top", "right", "bottom", "width", "height", "z-index"]) P.style.removeProperty(F);
    for (const P of Object.keys(r))
      h(P, !0), _(P, !0);
    requestAnimationFrame(S);
  }
  function V() {
    if (g) return;
    g = !0, u = document.activeElement, p = { x: window.scrollX, y: window.scrollY, html: document.documentElement.style.overflow, body: document.body.style.overflow }, w = document.createComment("workspace mount"), t.before(w), document.body.append(t);
    for (const F of document.body.children) F !== t && (d.push({ node: F, inert: F.inert }), F.inert = !0);
    document.documentElement.style.overflow = "hidden", document.body.style.overflow = "hidden", t.classList.add("spice-is-fullscreen"), e("fullscreen").setAttribute("aria-pressed", "true");
    for (const F of Object.keys(r))
      o[F].base = r[F].style.cssText, o[F].floating && (r[F].style.cssText = o[F].floating), r[F].setAttribute("role", "dialog"), r[F].setAttribute("aria-modal", "false"), r[F].setAttribute("aria-labelledby", "spice-" + F + "-title"), a[F].tabIndex = 0, a[F].title = "Drag to move; arrow keys move the window", _(F, c[F]);
    for (const F of ["selection-actions", "selection", "hierarchy-panel"]) A(e(F));
    const P = e("workspace-strip");
    for (const F of ["hierarchy-bar", "canvas-toolbar", "edit-toolbar"]) {
      if (P.childElementCount) {
        const ee = document.createElement("span");
        ee.className = "spice-tool-divider", ee.setAttribute("role", "separator"), ee.setAttribute("aria-orientation", "vertical"), P.append(ee);
      }
      A(F === "hierarchy-bar" ? t.querySelector(".spice-hierarchy-bar") : e(F), P);
    }
    A(e("generate"), e("workspace-bar")), e("workspace-bar").insertBefore(e("generate"), e("workspace-fixed-divider")), requestAnimationFrame(S), e("exit-fullscreen").focus({ preventScroll: !0 }), b();
  }
  function K() {
    if (g) {
      g = !1, m = null, t.classList.remove("spice-is-fullscreen"), t.removeAttribute("data-native-fullscreen"), e("fullscreen").setAttribute("aria-pressed", "false");
      for (const { node: P, anchor: F } of l.splice(0))
        F.before(P), F.remove();
      e("workspace-strip").replaceChildren();
      for (const P of Object.keys(r)) {
        o[P].floating = r[P].style.cssText, r[P].style.cssText = o[P].base, r[P].hidden = !1;
        for (const F of ["role", "aria-modal", "aria-labelledby"]) r[P].removeAttribute(F);
        a[P].removeAttribute("tabindex"), a[P].removeAttribute("title");
      }
      w && (w.before(t), w.remove(), w = null);
      for (const { node: P, inert: F } of d.splice(0)) P.inert = F;
      p && (document.documentElement.style.overflow = p.html, document.body.style.overflow = p.body, window.scrollTo(p.x, p.y)), u?.focus?.({ preventScroll: !0 }), b();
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
      const X = N(r[P]);
      h(P, !i[P]), i[P] || (r[P].style.width = X.w + "px", r[P].style.height = X.h + "px", M(r[P], X.x, X.y)), b();
    }), k(e("close-" + P), "click", () => {
      _(P, !1), e("reset-windows").focus({ preventScroll: !0 });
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
      const ie = N(r[P]);
      h(P, !1), r[P].style.width = ie.w + "px", r[P].style.height = ie.h + "px", M(r[P], ie.x, ie.y), m = { id: P, pointer: X.pointerId, x: X.clientX, y: X.clientY, left: ie.x, top: ie.y }, F.setPointerCapture(X.pointerId);
    }), k(F, "pointermove", (X) => {
      m?.id === P && m.pointer === X.pointerId && M(r[P], m.left + X.clientX - m.x, m.top + X.clientY - m.y);
    });
    const ee = () => {
      m = null;
    };
    k(F, "pointerup", ee), k(F, "pointercancel", ee), k(F, "lostpointercapture", ee), k(F, "keydown", (X) => {
      if (!g || X.target !== F || !X.key.startsWith("Arrow")) return;
      X.preventDefault();
      const ie = N(r[P]), se = X.shiftKey ? 32 : 8;
      h(P, !1), r[P].style.width = ie.w + "px", r[P].style.height = ie.h + "px", M(r[P], ie.x + ({ ArrowLeft: -se, ArrowRight: se }[X.key] || 0), ie.y + ({ ArrowUp: -se, ArrowDown: se }[X.key] || 0));
    });
  }
  k(document, "fullscreenchange", () => {
    g && f && document.fullscreenElement !== t && (f = !1, K());
  }), k(document, "keydown", (P) => {
    g && P.altKey && P.key === "Escape" && (P.preventDefault(), P.stopImmediatePropagation(), Y());
  }, { capture: !0 }), k(window, "resize", S);
  const J = new ResizeObserver(S);
  for (const P of Object.values(r)) J.observe(P);
  return { enter: $, exit: Y, showPanel: _, reset: v, destroy() {
    Y(), n.abort(), J.disconnect();
  } };
}
const It = (t) => !t.decoration || t.selectable === !0;
function hn(t, e, n) {
  const s = Math.min(e.x, n.x), r = Math.max(e.x, n.x), a = Math.min(e.y, n.y), c = Math.max(e.y, n.y), i = n.x < e.x, l = 1e-3;
  return t.filter((o) => It(o) && (i ? o.x <= r + l && o.x + o.width >= s - l && o.y <= c + l && o.y + o.height >= a - l : o.x >= s - l && o.x + o.width <= r + l && o.y >= a - l && o.y + o.height <= c + l)).map((o) => o.id);
}
function Zo(t, e, n, s) {
  const r = new Set(e), a = t.filter((w) => r.has(w.id) && It(w)), c = n.startsWith("space-");
  if (a.length < (c ? 3 : 2)) throw Error(c ? "Select at least three components." : "Select at least two components.");
  const i = ["left", "right", "center-x", "space-x"].includes(n), l = ["top", "bottom", "center-y", "space-y"].includes(n);
  if (!i && !l) throw Error("Unknown arrangement.");
  const o = i ? "x" : "y", d = i ? "width" : "height", g = Math.min(...a.map((w) => w[o])), f = Math.max(...a.map((w) => w[o] + w[d])), u = /* @__PURE__ */ new Map();
  if (c) {
    const w = [...a].sort((A, N) => A[o] - N[o] || A.id.localeCompare(N.id)), h = w.at(-1), b = h[o] + h[d] - w[0][o], k = (b - w.reduce((A, N) => A + N[d], 0)) / (a.length - 1);
    if (k < -1e-3) throw Error("Not enough space for non-overlapping equal gaps. Move the outer components farther apart.");
    let _ = w[0][o];
    for (const A of w)
      u.set(A.id, _), _ += A[d] + k;
  } else for (const w of a) u.set(w.id, ["left", "top"].includes(n) ? g : ["right", "bottom"].includes(n) ? f - w[d] : (g + f - w[d]) / 2);
  let p = !1;
  return { moves: a.map((w) => {
    const h = u.get(w.id) - w[o], b = Math.round(h / s) * s;
    return Math.abs(b - h) > 1e-3 && (p = !0), { id: w.id, dx: i ? b : 0, dy: l ? b : 0 };
  }), rounded: p };
}
const Jo = (t) => "@manual-group/" + t;
function Wt(t, e = []) {
  const n = new Set(t);
  for (const s of e) if (s.members.some((r) => n.has(r))) for (const r of s.members) n.add(r);
  return n;
}
function vt(t, e = []) {
  const n = new Set(t);
  return e.find((s) => s.members.length === n.size && s.members.every((r) => n.has(r)));
}
function Ge(t, e = []) {
  const n = new Map(t.map((a) => [a.id, a])), s = new Set(e.flatMap((a) => a.members)), r = t.filter((a) => !s.has(a.id)).map((a) => ({ ...a, members: [a.id] }));
  for (const a of e) {
    const c = a.members.map((o) => n.get(o));
    if (c.some((o) => !o)) throw Error("Unknown manual group member.");
    const i = Math.min(...c.map((o) => o.x)), l = Math.min(...c.map((o) => o.y));
    r.push({ id: Jo(a.id), groupId: a.id, members: [...a.members], x: i, y: l, width: Math.max(...c.map((o) => o.x + o.width)) - i, height: Math.max(...c.map((o) => o.y + o.height)) - l, ports: [] });
  }
  return r;
}
function ot(t, e = []) {
  if (!e.length) return !1;
  const n = Ge(t, e);
  return n.some((s, r) => n.slice(r + 1).some((a) => (s.groupId || a.groupId) && s.x < a.x + a.width - 1e-3 && s.x + s.width > a.x + 1e-3 && s.y < a.y + a.height - 1e-3 && s.y + s.height > a.y + 1e-3));
}
function Rn(t, e) {
  if (t === void 0) return;
  if (!Array.isArray(t) || t.length > 5e3) throw Error("Invalid project: invalid manual groups.");
  const n = /* @__PURE__ */ new Set(), s = /* @__PURE__ */ new Set(), r = new Map(e.map((a) => [a.id, a]));
  for (const a of t) {
    if (!a || typeof a.id != "string" || !/^[a-zA-Z0-9_-]{1,100}$/.test(a.id) || n.has(a.id) || !Array.isArray(a.members) || a.members.length < 2) throw Error("Invalid project: invalid manual group identity.");
    n.add(a.id);
    for (const c of a.members) {
      const i = r.get(c);
      if (!i || !It(i) || s.has(c)) throw Error("Invalid project: missing or duplicate manual group member.");
      s.add(c);
    }
  }
}
const ce = 1e-3, ue = (t) => Math.round(t.x * 1e3) + "," + Math.round(t.y * 1e3), be = (t, e) => Math.abs(t - e) < ce, Ce = (t, e) => be(e.a.x, e.b.x) ? be(t.x, e.a.x) && t.y >= Math.min(e.a.y, e.b.y) - ce && t.y <= Math.max(e.a.y, e.b.y) + ce : be(t.y, e.a.y) && t.x >= Math.min(e.a.x, e.b.x) - ce && t.x <= Math.max(e.a.x, e.b.x) + ce, er = (t) => Math.abs(t.a.x - t.b.x) + Math.abs(t.a.y - t.b.y), tr = (t, e) => Math.max(t.a.x, t.b.x) > e.x + ce && Math.min(t.a.x, t.b.x) < e.x + e.width - ce && Math.max(t.a.y, t.b.y) > e.y + ce && Math.min(t.a.y, t.b.y) < e.y + e.height - ce;
function Bt(t) {
  const e = [];
  for (const n of t)
    if (!(e.length && ue(e.at(-1)) === ue(n))) {
      for (; e.length > 1 && (be(e.at(-2).x, e.at(-1).x) && be(e.at(-1).x, n.x) || be(e.at(-2).y, e.at(-1).y) && be(e.at(-1).y, n.y)); ) e.pop();
      e.push({ ...n });
    }
  return e;
}
class yt {
  constructor(e, { step: n = 8, segments: s = e.segments } = {}) {
    this.step = n, this.components = structuredClone(e.components), this.segments = structuredClone(s), this.seed = structuredClone(this.segments), this.initial = JSON.stringify(this.components), this.base = { width: e.width, height: e.height }, this.undoStack = [], this.redoStack = [], this.cache = null;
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
    const s = this.pins();
    if (s.some((r) => r.bit !== n && Ce(r, e)) || this.segments.some((r) => r.bit !== n && (Ce(e.a, r) || Ce(e.b, r) || Ce(r.a, e) || Ce(r.b, e)))) return !1;
    for (const r of this.components) if (tr(e, r) && !s.filter((c) => c.owner === r.id && c.bit === n).some((c) => c.side === "NORTH" ? be(e.a.x, c.x) && be(e.b.x, c.x) && Math.max(e.a.y, e.b.y) <= c.y + ce : c.side === "SOUTH" ? be(e.a.x, c.x) && be(e.b.x, c.x) && Math.min(e.a.y, e.b.y) >= c.y - ce : c.side === "WEST" ? be(e.a.y, c.y) && be(e.b.y, c.y) && Math.max(e.a.x, e.b.x) <= c.x + ce : c.side === "EAST" ? be(e.a.y, c.y) && be(e.b.y, c.y) && Math.min(e.a.x, e.b.x) >= c.x - ce : !1))
      return !1;
    return !0;
  }
  addPath(e, n) {
    const s = Bt(n), r = s.slice(1).map((a, c) => ({ bit: e, a: s[c], b: a })).filter((a) => er(a) > ce);
    if (!r.length) return !1;
    if (r.some((a) => !this.validSegment(a, e))) throw Error("Route blocked by a component or another node.");
    return this.remember(), this.segments.push(...r), !0;
  }
  move(e, n, s) {
    if (this.manualGroups?.length) return this.moveMany([{ id: e, dx: n, dy: s }]);
    if (n = Math.round(n / this.step) * this.step, s = Math.round(s / this.step) * this.step, !n && !s) return;
    const r = this.snapshot(), a = this.components.find((l) => l.id === e);
    if (!a) return;
    const c = a.ports.map((l) => ({ ...l }));
    this.segments = this.segments.filter((l) => !c.some((o) => o.bit === l.bit && (ue(o) === ue(l.a) || ue(o) === ue(l.b)))), a.x += n, a.y += s;
    for (const l of a.ports)
      l.x += n, l.y += s;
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
    const s = new Map(e.map((o) => [o.id, { dx: Math.round(o.dx / this.step) * this.step, dy: Math.round(o.dy / this.step) * this.step }]).filter(([, o]) => o.dx || o.dy)), r = this.components.filter((o) => s.has(o.id));
    if (!r.length) return !1;
    const a = this.snapshot(), c = r.flatMap((o) => o.ports);
    this.segments = this.segments.filter((o) => !c.some((d) => d.bit === o.bit && Ce(d, o)));
    for (const o of r) {
      const d = s.get(o.id);
      o.x += d.dx, o.y += d.dy;
      for (const g of o.ports)
        g.x += d.dx, g.y += d.dy;
    }
    this.pinCache = null, this.cache = null;
    const i = this.pins();
    if (r.some((o) => this.components.some((d) => d !== o && o.x < d.x + d.width - ce && o.x + o.width > d.x + ce && o.y < d.y + d.height - ce && o.y + o.height > d.y + ce)) || ot(this.components, this.manualGroups) || i.some((o) => !this.onGrid(o) || i.some((d) => d.owner !== o.owner && d.bit !== o.bit && ue(d) === ue(o))) || this.segments.some((o) => !this.validSegment(o, o.bit)))
      throw this.restore(a), Error("Arrangement blocked: a component, manual group or another node occupies the target position.");
    return this.remember(a), !0;
  }
  transform(e, n) {
    const s = this.manualGroups?.find((u) => u.members.includes(e));
    if (s) return this.transformGroup(s.id, n);
    const r = this.components.find((u) => u.id === e);
    if (!r) return;
    const a = this.snapshot(), c = r.width, i = r.height, l = n === "rotate" ? [0, 1, -1, 0, i, 0] : n === "mirror-x" ? [1, 0, 0, -1, 0, i] : n === "mirror-y" ? [-1, 0, 0, 1, c, 0] : null;
    if (!l) throw Error("Unknown transform.");
    const o = r.ports.map((u) => ({ ...u })), d = (u) => ({ x: l[0] * u.x + l[2] * u.y + l[4], y: l[1] * u.x + l[3] * u.y + l[5] });
    this.segments = this.segments.filter((u) => !o.some((p) => p.bit === u.bit && (ue(p) === ue(u.a) || ue(p) === ue(u.b))));
    const g = n === "rotate" ? { NORTH: "EAST", EAST: "SOUTH", SOUTH: "WEST", WEST: "NORTH" } : n === "mirror-x" ? { NORTH: "SOUTH", SOUTH: "NORTH" } : { EAST: "WEST", WEST: "EAST" };
    for (const u of r.ports) {
      const p = d({ x: u.x - r.x, y: u.y - r.y });
      u.x = r.x + p.x, u.y = r.y + p.y, u.side = g[u.side] || u.side;
    }
    const f = r.editorMatrix || [1, 0, 0, 1, 0, 0];
    if (r.editorMatrix = [l[0] * f[0] + l[2] * f[1], l[1] * f[0] + l[3] * f[1], l[0] * f[2] + l[2] * f[3], l[1] * f[2] + l[3] * f[3], l[0] * f[4] + l[2] * f[5] + l[4], l[1] * f[4] + l[3] * f[5] + l[5]], n === "rotate" && (r.width = i, r.height = c), this.pinCache = null, ot(this.components, this.manualGroups) || r.ports.some((u) => !this.onGrid(u)) || this.components.some((u) => u !== r && r.x < u.x + u.width - ce && r.x + r.width > u.x + ce && r.y < u.y + u.height - ce && r.y + r.height > u.y + ce) || this.segments.some((u) => !this.validSegment(u, u.bit)) || r.ports.some((u) => this.pins().some((p) => p.owner !== e && p.bit !== u.bit && ue(p) === ue(u))))
      throw this.restore(a), Error("Transform blocked: a component or wire occupies that position.");
    this.remember(a);
  }
  group(e) {
    const n = [...Wt(e, this.manualGroups)], s = (this.manualGroups || []).filter((c) => !c.members.some((i) => n.includes(i)));
    if (n.length < 2) throw Error("Select at least two components to group.");
    let r = 1;
    for (; s.some((c) => c.id === "g" + r); ) r++;
    const a = { id: "g" + r, members: n };
    if (s.push(a), Rn(s, this.components), ot(this.components, s)) throw Error("Group box overlaps an unselected component or another group. Include it in the selection or move it away.");
    return this.remember(), this.manualGroups = s, a;
  }
  ungroup(e) {
    const n = new Set(e), s = (this.manualGroups || []).filter((r) => !r.members.some((a) => n.has(a)));
    return s.length === (this.manualGroups || []).length ? !1 : (this.remember(), this.manualGroups = s, !0);
  }
  transformGroup(e, n) {
    const s = this.manualGroups?.find((u) => u.id === e);
    if (!s) return;
    const r = Ge(this.components, [s]).find((u) => u.groupId === e), a = n === "rotate" ? [0, 1, -1, 0, r.height, 0] : n === "mirror-x" ? [1, 0, 0, -1, 0, r.height] : n === "mirror-y" ? [-1, 0, 0, 1, r.width, 0] : null;
    if (!a) throw Error("Unknown group transform.");
    const c = this.snapshot(), i = this.components.filter((u) => s.members.includes(u.id)), l = i.flatMap((u) => u.ports);
    this.segments = this.segments.filter((u) => !l.some((p) => p.bit === u.bit && Ce(p, u)));
    const o = (u) => ({ x: r.x + a[0] * (u.x - r.x) + a[2] * (u.y - r.y) + a[4], y: r.y + a[1] * (u.x - r.x) + a[3] * (u.y - r.y) + a[5] }), d = n === "rotate" ? { NORTH: "EAST", EAST: "SOUTH", SOUTH: "WEST", WEST: "NORTH" } : n === "mirror-x" ? { NORTH: "SOUTH", SOUTH: "NORTH" } : { EAST: "WEST", WEST: "EAST" };
    for (const u of i) {
      const p = u.width, m = u.height, w = [o(u), o({ x: u.x + p, y: u.y + m })], h = Math.min(...w.map((A) => A.x)), b = Math.min(...w.map((A) => A.y)), k = o(u), _ = u.editorMatrix || [1, 0, 0, 1, 0, 0];
      u.editorMatrix = [a[0] * _[0] + a[2] * _[1], a[1] * _[0] + a[3] * _[1], a[0] * _[2] + a[2] * _[3], a[1] * _[2] + a[3] * _[3], a[0] * _[4] + a[2] * _[5] + k.x - h, a[1] * _[4] + a[3] * _[5] + k.y - b];
      for (const A of u.ports) {
        const N = o(A);
        A.x = N.x, A.y = N.y, A.side = d[A.side] || A.side;
      }
      u.x = h, u.y = b, n === "rotate" && (u.width = m, u.height = p);
    }
    this.pinCache = null, this.cache = null;
    const g = this.pins();
    if (i.some((u) => this.components.some((p) => p !== u && u.x < p.x + p.width - ce && u.x + u.width > p.x + ce && u.y < p.y + p.height - ce && u.y + u.height > p.y + ce)) || ot(this.components, this.manualGroups) || g.some((u) => !this.onGrid(u) || g.some((p) => p.bit !== u.bit && ue(p) === ue(u))) || this.segments.some((u) => !this.validSegment(u, u.bit)))
      throw this.restore(c), Error("Group transform blocked by a component, wire or another node.");
    this.remember(c);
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
      const a = /* @__PURE__ */ new Map(), c = (d) => {
        a.has(ue(d)) || a.set(ue(d), d);
      };
      r.pins.forEach(c);
      for (const d of r.segments)
        c(d.a), c(d.b);
      for (let d = 0; d < r.segments.length; d++) for (let g = d + 1; g < r.segments.length; g++) {
        const f = r.segments[d], u = r.segments[g];
        if (be(f.a.x, f.b.x) === be(u.a.x, u.b.x)) continue;
        const p = be(f.a.x, f.b.x) ? f : u, m = p === f ? u : f, w = { x: p.a.x, y: m.a.y };
        Ce(w, p) && Ce(w, m) && c(w);
      }
      const i = new Map([...a.keys()].map((d) => [d, d])), l = (d) => {
        let g = d;
        for (; i.get(g) !== g; ) g = i.get(g);
        for (; d !== g; ) {
          const f = i.get(d);
          i.set(d, g), d = f;
        }
        return g;
      };
      for (const d of r.segments) {
        const g = [...a.values()].filter((f) => Ce(f, d));
        for (const f of g.slice(1)) i.set(l(ue(f)), l(ue(g[0])));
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
        for (const c of r) for (let i = 0; i < s.length; i++) if (!r.has(i)) for (const l of s[c].points) for (const o of s[i].points) {
          const d = (l.x - o.x) ** 2 + (l.y - o.y) ** 2;
          (!a || d < a.d) && (a = { bit: n, a: l, b: o, d, j: i });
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
    const r = (A) => A.slice(1).every((N, M) => this.validSegment({ a: A[M], b: N }, e));
    for (const A of [[n, s], [n, { x: s.x, y: n.y }, s], [n, { x: n.x, y: s.y }, s]]) {
      const N = Bt(A);
      if (r(N)) return N;
    }
    const a = this.step, c = this.bounds(), i = Math.floor(Math.min(c.x, n.x, s.x) / a) - 5, l = Math.ceil(Math.max(c.x + c.w, n.x, s.x) / a) + 5, o = Math.floor(Math.min(c.y, n.y, s.y) / a) - 5, d = Math.ceil(Math.max(c.y + c.h, n.y, s.y) / a) + 5, g = { x: n.x / a, y: n.y / a, dir: -1, cost: 0, key: n.x / a + "," + n.y / a + ",-1" }, f = [g], u = /* @__PURE__ */ new Map([[g.key, 0]]), p = /* @__PURE__ */ new Map(), m = /* @__PURE__ */ new Map([[g.key, g]]), w = [[1, 0], [-1, 0], [0, 1], [0, -1]], h = (A) => Math.abs(A.x - s.x / a) + Math.abs(A.y - s.y / a);
    let b = null, k = 0;
    for (; f.length && k++ < 3e4; ) {
      let A = 0;
      for (let M = 1; M < f.length; M++) f[M].cost + h(f[M]) < f[A].cost + h(f[A]) && (A = M);
      const N = f.splice(A, 1)[0];
      if (N.cost === u.get(N.key)) {
        if (N.x === s.x / a && N.y === s.y / a) {
          b = N;
          break;
        }
        for (let M = 0; M < 4; M++) {
          const L = N.x + w[M][0], S = N.y + w[M][1];
          if (L < i || L > l || S < o || S > d) continue;
          const v = { x: L, y: S, dir: M, key: L + "," + S + "," + M, cost: N.cost + 1 + (N.dir !== -1 && N.dir !== M ? 3 : 0) };
          v.cost >= (u.get(v.key) ?? 1 / 0) || !this.validSegment({ a: { x: N.x * a, y: N.y * a }, b: { x: L * a, y: S * a } }, e) || (u.set(v.key, v.cost), p.set(v.key, N.key), m.set(v.key, v), f.push(v));
        }
      }
    }
    if (!b) return null;
    const _ = [];
    for (let A = b; A; A = m.get(p.get(A.key))) _.push({ x: A.x * a, y: A.y * a });
    return Bt(_.reverse());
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
      const a = this.airwires().find((i) => !s.has(i.bit + ":" + ue(i.a) + ":" + ue(i.b)));
      if (!a) break;
      const c = this.findPath(a.bit, a.a, a.b);
      c ? (this.segments.push(...c.slice(1).map((i, l) => ({ bit: a.bit, a: c[l], b: i }))), this.cache = null) : s.add(a.bit + ":" + ue(a.a) + ":" + ue(a.b)), r % 3 === 0 && await new Promise((i) => setTimeout(i, 0));
    }
    this.redoStack = [];
  }
}
const Pn = ["rectangle", "rounded", "circle", "triangle"], Dn = [1, 0, 0, 1, 0, 0];
function Lt(t, e) {
  if (!e.blockShape) {
    if (e.blockPins !== void 0) throw Error("Invalid block pin layout.");
    return t;
  }
  const n = !!e.editorMatrix?.[1], s = n ? e.height : e.width, r = n ? e.width : e.height;
  if (!t.isBlock || !Pn.includes(e.blockShape) || [s, r].some((c) => c < 48 || c > 8192 || c % 4)) throw Error("Invalid block shape or size.");
  if (e.blockPins !== void 0) {
    const c = e.blockPins;
    if (!Array.isArray(c) || c.length !== t.ports.length) throw Error("Invalid block pin count.");
    const i = /* @__PURE__ */ new Set(), l = t.ports.map((o) => {
      const d = c.find((w) => w?.pin === o.pin);
      if (!d) throw Error("Missing block pin " + o.pin);
      const { x: g, y: f, side: u } = d, p = g + "," + f;
      if (!(u === "WEST" && g === 0 || u === "EAST" && g === s ? f > 0 && f < r : (u === "NORTH" && f === 0 || u === "SOUTH" && f === r) && g > 0 && g < s) || ![g, f].every((w) => Number.isInteger(w) && w % 4 === 0) || i.has(p)) throw Error("Invalid or occupied block pin position.");
      return i.add(p), { ...o, side: u, x: t.x + g, y: t.y + f };
    });
    return { ...t, width: s, height: r, ports: l, blockShape: e.blockShape, blockPins: structuredClone(c) };
  }
  const a = t.ports.map((c) => ({ ...c }));
  for (const c of ["NORTH", "SOUTH", "WEST", "EAST"]) {
    const i = c === "WEST" || c === "EAST", l = i ? "y" : "x", o = i ? r : s, d = a.filter((g) => g.side === c).sort((g, f) => g[l] - f[l]);
    if (o < Math.min(i ? t.height : t.width, 16 * (d.length + 1))) throw Error("Block too small for its pins.");
    d.forEach((g, f) => {
      o !== (i ? t.height : t.width) && (g[l] = t[l] + 4 * Math.round(o * (f + 1) / (d.length + 1) / 4)), i ? g.x = t.x + (c === "WEST" ? 0 : s) : g.y = t.y + (c === "NORTH" ? 0 : r);
    });
  }
  return { ...t, width: s, height: r, ports: a, blockShape: e.blockShape };
}
function nr(t, e, n) {
  const s = (c) => n === void 0 || c.pin === n, r = t.pins().filter((c) => c.owner !== e.id || !s(c)), a = /* @__PURE__ */ new Map();
  for (const c of t.connectivity()) {
    const i = e.ports.filter((p) => s(p) && p.bit === c.bit);
    if (!i.length) continue;
    const l = (p, m) => p.x === m.x && p.y === m.y, o = (p) => p.x + "," + p.y, d = [], g = /* @__PURE__ */ new Map();
    for (const p of c.segments) {
      const m = c.points.filter((w) => Ce(w, p)).sort((w, h) => w.x - h.x || w.y - h.y);
      for (let w = 1; w < m.length; w++) {
        const h = m[w - 1], b = m[w], k = { a: h, b, bit: p.bit, original: p };
        d.push(k);
        for (const _ of [h, b])
          g.has(o(_)) || g.set(o(_), []), g.get(o(_)).push(k);
      }
    }
    const f = /* @__PURE__ */ new Set(), u = /* @__PURE__ */ new Set();
    for (const p of i) {
      let m = p, w;
      for (; !r.some((h) => h.bit === c.bit && l(h, m)); ) {
        const h = (g.get(o(m)) || []).filter((k) => k !== w);
        if (h.length !== 1) break;
        const b = h[0];
        if (w && w.a.x === w.b.x != (b.a.x === b.b.x)) break;
        f.add(b), u.add(b.original), w = b, m = l(b.a, m) ? b.b : b.a;
      }
    }
    for (const p of u) a.set(p, []);
    for (const p of d) if (u.has(p.original) && !f.has(p)) {
      const { a: m, b: w, bit: h } = p;
      a.get(p.original).push({ a: { x: m.x, y: m.y }, b: { x: w.x, y: w.y }, bit: h });
    }
  }
  return t.segments.flatMap((c) => a.get(c) ?? [c]);
}
function Bn(t, e, n) {
  const s = (i, l, o) => Math.max(l + n, Math.min(l + o - n, Math.round(i / n) * n)), r = s(e.x, t.x, t.width), a = s(e.y, t.y, t.height), c = (i) => (e.x - i.x) ** 2 + (e.y - i.y) ** 2;
  return [
    { x: t.x, y: a, side: "WEST" },
    { x: t.x + t.width, y: a, side: "EAST" },
    { x: r, y: t.y, side: "NORTH" },
    { x: r, y: t.y + t.height, side: "SOUTH" }
  ].sort((i, l) => c(i) - c(l))[0];
}
const Et = { WEST: [-1, 0], EAST: [1, 0], NORTH: [0, -1], SOUTH: [0, 1] };
function or(t, e, n, s, r) {
  const a = t.components.find((h) => h.id === n), c = a?.ports.find((h) => h.pin === s);
  if (!e?.isBlock || !c) throw Error("Unknown subcircuit pin.");
  const i = Bn(a, r, t.step);
  if (c.x === i.x && c.y === i.y) return !1;
  const [l, o, d, g, f, u] = a.editorMatrix || Dn, p = a.ports.map((h) => h === c ? { ...h, ...i } : h), m = p.map((h) => {
    const b = h.x - a.x - f, k = h.y - a.y - u, [_, A] = Et[h.side], N = Object.keys(Et).find((M) => Et[M][0] === l * _ + o * A && Et[M][1] === d * _ + g * A);
    return { pin: h.pin, side: N, x: l * b + o * k, y: d * b + g * k };
  }), w = { ...a, ports: p, blockPins: m, blockShape: a.blockShape || "rounded" };
  return Lt(e, w), Un(t, a, w, s);
}
function rr(t, e, n, s, r) {
  const a = t.components.find((p) => p.id === n);
  if (!a || !e?.isBlock) throw Error("Select a subcircuit.");
  if ((a.blockShape || "rounded") === r && ["x", "y", "width", "height"].every((p) => s[p] === void 0 || a[p] === s[p])) return !1;
  const c = { ...a, ...s, blockShape: r };
  if (a.blockPins) {
    const p = !!a.editorMatrix?.[1], m = (w, h) => Math.max(4, Math.min(c[h] - 4, 4 * Math.round(w * c[h] / a[h] / 4)));
    c.blockPins = a.blockPins.map((w) => {
      const h = p ? "height" : "width", b = p ? "width" : "height";
      return {
        ...w,
        x: w.side === "WEST" ? 0 : w.side === "EAST" ? c[h] : m(w.x, h),
        y: w.side === "NORTH" ? 0 : w.side === "SOUTH" ? c[b] : m(w.y, b)
      };
    });
  }
  const i = Lt(e, c), [l, o, d, g] = a.editorMatrix || Dn, f = l < 0 || d < 0 ? c.width : 0, u = o < 0 || g < 0 ? c.height : 0;
  return a.editorMatrix && (c.editorMatrix = [l, o, d, g, f, u]), c.ports = i.ports.map((p) => {
    const m = p.x - e.x, w = p.y - e.y;
    return { ...p, x: c.x + l * m + d * w + f, y: c.y + o * m + g * w + u, side: a.ports.find((h) => h.pin === p.pin).side };
  }), Un(t, a, c);
}
function Un(t, e, n, s) {
  const r = t.components.map((i) => i === e ? n : i), a = nr(t, e, s), c = new yt({ components: r, segments: a }, { step: t.step });
  if (r.some((i) => i !== n && n.x < i.x + i.width && i.x < n.x + n.width && n.y < i.y + i.height && i.y < n.y + n.height) || ot(r, t.manualGroups) || a.some((i) => !c.validSegment(i, i.bit)) || n.ports.some((i) => !c.onGrid(i) || c.pins().some((l) => l.bit !== i.bit && l.x === i.x && l.y === i.y)))
    throw Error("Symbol change blocked by a component, group or wire.");
  return t.remember(), t.components = r, t.segments = a, !0;
}
const ir = "http://www.w3.org/2000/svg";
function Fe(t, e) {
  const n = document.createElementNS(ir, t);
  for (const [s, r] of Object.entries(e)) n.setAttribute(s, r);
  return n;
}
const sr = ['<rect x="3" y="4" width="18" height="16"/>', '<rect x="3" y="4" width="18" height="16" rx="5"/>', '<circle cx="12" cy="12" r="9"/>', '<path d="M5 3 21 12 5 21Z"/>'];
function ar(t, e) {
  if (!e.blockShape) return;
  const n = e.width, s = e.height, r = n / 2, a = s / 2, c = r - 4, i = a - 4, [l, o] = e.editorMatrix || [1, 0], d = e.blockShape === "triangle", g = e.blockShape === "circle", f = Math.min(c, i), u = [[1, 0], [-1, 1], [-1, -1]].map(([w, h]) => [r + c * (l * w - o * h), a + i * (o * w + l * h)]), p = d ? Fe("polygon", { points: u.map((w) => w.join(",")).join(" ") }) : g ? Fe("circle", { cx: r, cy: a, r: f }) : Fe("rect", { x: 4, y: 4, width: n - 8, height: s - 8, rx: e.blockShape === "rounded" ? 8 : 0 });
  p.setAttribute("class", "subckt-body"), t.querySelector(".subckt-body")?.remove(), t.prepend(p);
  const m = [...t.querySelectorAll("g")].filter((w) => w.hasAttribute("s:pid"));
  for (const w of e.ports) {
    const h = w.x - e.x, b = w.y - e.y, k = h - r, _ = b - a, A = k / c, N = _ / i, M = g ? f / Math.hypot(k, _) : d ? 1 / Math.max(-l * A - o * N, l * A + o * N + 2 * Math.abs(-o * A + l * N)) : 0, L = M ? r + M * k : Math.max(4, Math.min(n - 4, h)), S = M ? a + M * _ : Math.max(4, Math.min(s - 4, b)), v = m.find(($) => $.getAttribute("s:pid") === w.pin), V = t.querySelector('[data-pin-lead="' + CSS.escape(w.pin) + '"]'), K = t.querySelector('[data-grid-pin-label="' + CSS.escape(w.pin) + '"]');
    if (v.setAttribute("s:x", h), v.setAttribute("s:y", b), v.setAttribute("s:position", { WEST: "left", EAST: "right", NORTH: "top", SOUTH: "bottom" }[w.side]), V.setAttribute("d", "M" + h + " " + b + " L" + L + " " + S), V.setAttribute("data-inner-x", L), V.setAttribute("data-inner-y", S), p.after(V), t.append(v), K) {
      K.style.paintOrder = "stroke", K.style.stroke = "#fff", K.style.strokeWidth = "2.5px";
      const $ = w.side === "WEST", Y = w.side === "EAST";
      K.setAttribute("x", $ ? 10 : Y ? n - 10 : h), K.setAttribute("y", $ || Y ? b - 4 : w.side === "NORTH" ? 17 : s - 9), K.setAttribute("text-anchor", $ ? "start" : Y ? "end" : "middle");
    }
  }
}
function lr(t, e, n, s, r, a) {
  const c = document.createElement("div");
  c.id = "spice-shape-menu", c.setAttribute("role", "toolbar"), c.setAttribute("aria-label", "Block shape"), c.hidden = !0, e("app").append(c);
  let i = null;
  const l = () => {
    c.hidden = !0;
  };
  function o(h, b) {
    const { scene: k, n: _, base: A } = n();
    if (l(), !!_) {
      try {
        rr(k, A, _.id, h, b) && a("Symbol updated. Detached pin connections are shown as flywires.");
      } catch (N) {
        a(N.message, { severity: "warning" });
      }
      r();
    }
  }
  Pn.forEach((h, b) => {
    const k = document.createElement("button");
    k.type = "button", k.dataset.shape = h, k.title = ["Rectangle", "Rounded rectangle", "Circle", "Triangle"][b], k.setAttribute("aria-label", k.title), k.className = "spice-icon-button", k.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round">' + sr[b] + "</svg>", k.onclick = () => {
      o({}, h), t.focus({ preventScroll: !0 });
    }, c.append(k);
  });
  function d() {
    l(), i = null, delete t.dataset.isolating;
  }
  function g() {
    d();
    const { svg: h, n: b, active: k } = n();
    if (!h) return;
    for (const N of h.querySelectorAll("[data-block-active]")) N.removeAttribute("data-block-active");
    if (!k || !b) return;
    t.dataset.isolating = "true", h.getElementById("cell_" + b.id).dataset.blockActive = "true";
    const _ = Fe("g", { "data-editor-overlay": "true", "data-block-handles": "true", fill: "white", stroke: "#36775b" });
    _.append(Fe("rect", { x: b.x, y: b.y, width: b.width, height: b.height, fill: "none", "stroke-dasharray": "4 3", "vector-effect": "non-scaling-stroke" }));
    const A = 10 / Math.hypot(h.getScreenCTM().a, h.getScreenCTM().b);
    for (const N of ["nw", "n", "ne", "e", "se", "s", "sw", "w"]) {
      const M = b.x + b.width * (N.includes("w") ? 0 : N.includes("e") ? 1 : 0.5), L = b.y + b.height * (N.includes("n") ? 0 : N.includes("s") ? 1 : 0.5);
      _.append(Fe("rect", { x: M - A / 2, y: L - A / 2, width: A, height: A, "data-resize": N, "vector-effect": "non-scaling-stroke", style: "cursor:" + N + "-resize", "pointer-events": "all" }));
    }
    for (const N of _.querySelectorAll("[data-resize]")) {
      const M = N.dataset.resize;
      if (M.length !== 1) continue;
      const L = +N.getAttribute("x") + A / 2, S = +N.getAttribute("y") + A / 2;
      b.ports.some((v) => Math.hypot(v.x - L, v.y - S) < A * 1.4) && (N.dataset.offset = M, N.setAttribute("transform", f(M, A)));
    }
    for (const N of b.ports) {
      const M = Fe("circle", {
        cx: N.x,
        cy: N.y,
        r: A * 0.55,
        "data-block-pin": N.pin,
        fill: "#36775b",
        stroke: "white",
        "stroke-width": 1.5,
        "vector-effect": "non-scaling-stroke",
        style: "cursor:grab",
        "pointer-events": "all"
      }), L = Fe("title", {});
      L.textContent = "Drag pin " + (h.getElementById("cell_" + b.id).querySelector('[data-grid-pin-label="' + CSS.escape(N.pin) + '"]')?.textContent || N.pin), M.append(L), _.append(M);
    }
    h.append(_);
  }
  const f = (h, b) => "translate(" + (h === "w" ? -1 : h === "e" ? 1 : 0) * b * 1.5 + " " + (h === "n" ? -1 : h === "s" ? 1 : 0) * b * 1.5 + ")", u = (h, b) => new DOMPoint(h.clientX, h.clientY).matrixTransform(b.getScreenCTM().inverse()), p = (h) => {
    h.preventDefault(), h.stopImmediatePropagation();
  };
  function m(h) {
    const { n: b } = n(), k = h.target.closest("[data-instance]")?.dataset.editorComponent || (h.target.closest("[data-block-handles]") ? b?.id : null);
    return !b && k ? s(k) : b && !k && !h.target.dataset.resize && s(""), k && k === n().n?.id;
  }
  t.addEventListener("pointerdown", (h) => {
    const { active: b, n: k, svg: _ } = n();
    if (!b || h.shiftKey || h.button !== 0) return;
    p(h), l(), t.focus({ preventScroll: !0 });
    const A = h.target.dataset.resize, N = h.target.dataset.blockPin;
    if (!A && !N || !k) {
      m(h);
      return;
    }
    i = { dir: A, pin: N, start: u(h, _), pointer: h.pointerId }, t.setPointerCapture(h.pointerId);
  }, !0), t.addEventListener("pointermove", (h) => {
    if (!i || h.pointerId !== i.pointer) return;
    p(h);
    const { n: b, svg: k, scene: _ } = n(), A = u(h, k), { dir: N, start: M } = i;
    if (i.pin) {
      const Y = k.querySelector('[data-block-pin="' + CSS.escape(i.pin) + '"]'), J = Bn(b, A, _.step);
      i.target = J, Y.setAttribute("cx", J.x), Y.setAttribute("cy", J.y), Y.setAttribute("fill", b.ports.some((P) => P.pin !== i.pin && P.x === J.x && P.y === J.y) ? "#ba493a" : "#1465aa"), Y.style.cursor = "grabbing", Y.parentNode.append(Y);
      return;
    }
    const L = _.snap({ x: A.x - M.x, y: A.y - M.y }), S = b.x + (N.includes("w") ? Math.min(L.x, b.width - 48) : 0), v = b.y + (N.includes("n") ? Math.min(L.y, b.height - 48) : 0), V = Math.max(48, b.width + b.x - S + (N.includes("e") ? L.x : 0)), K = Math.max(48, b.height + b.y - v + (N.includes("s") ? L.y : 0));
    i.box = { x: S, y: v, width: V, height: K }, k.querySelector("[data-block-handles]").setAttribute("transform", "translate(" + S + " " + v + ") scale(" + V / b.width + " " + K / b.height + ") translate(" + -b.x + " " + -b.y + ")");
  }, !0), t.addEventListener("pointerup", (h) => {
    if (!i || i.pointer !== h.pointerId) return;
    p(h);
    const { box: b, pin: k, target: _ } = i;
    if (i = null, k && _) {
      const { scene: A, base: N, n: M } = n();
      try {
        or(A, N, M.id, k, _) && a("Moved " + M.id + "." + k + " to " + _.side.toLowerCase() + ".");
      } catch (L) {
        a(L.message, { severity: "warning" });
      }
      r();
    } else b && o(b, n().n.blockShape || "rounded");
  }, !0), t.addEventListener("pointercancel", () => {
    i && r();
  }, !0), t.addEventListener("contextmenu", (h) => {
    if (n().active && (p(h), !!m(h))) {
      c.hidden = !1;
      for (const b of c.children) b.setAttribute("aria-pressed", String(b.dataset.shape === (n().n.blockShape || "rounded")));
      c.style.left = Math.min(innerWidth - c.offsetWidth - 8, h.clientX) + "px", c.style.top = Math.min(innerHeight - c.offsetHeight - 8, h.clientY) + "px";
    }
  }), document.addEventListener("pointerdown", (h) => {
    c.contains(h.target) || l();
  }, !0), document.addEventListener("keydown", (h) => {
    h.key === "Escape" && !c.hidden && !h.altKey && (p(h), l(), t.focus({ preventScroll: !0 }));
  }, !0);
  function w() {
    const { svg: h, active: b } = n();
    if (!b || !h || i) return;
    const k = h.getScreenCTM(), _ = 10 / Math.hypot(k.a, k.b);
    for (const A of h.querySelectorAll("[data-block-pin]")) A.setAttribute("r", _ * 0.55);
    for (const A of h.querySelectorAll("[data-resize]")) {
      A.dataset.offset && A.setAttribute("transform", f(A.dataset.offset, _));
      const N = (+A.getAttribute("width") - _) / 2;
      A.setAttribute("x", +A.getAttribute("x") + N), A.setAttribute("y", +A.getAttribute("y") + N), A.setAttribute("width", _), A.setAttribute("height", _);
    }
  }
  return new ResizeObserver(w).observe(t), window.addEventListener("resize", l), e("app").addEventListener("spice:workspacechange", l), { overlay: g, reset: d, rescale: w };
}
const cr = `<svg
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
`, Rt = (t, e) => encodeURIComponent(t) + ":" + e;
function jn(t) {
  if (t === void 0) return;
  if (!Array.isArray(t) || t.length > 2e4) throw Error("Invalid project: invalid label overrides.");
  const e = /* @__PURE__ */ new Set();
  for (const n of t) {
    if (!n || ["hidden", "automatic"].some((r) => n[r] !== void 0 && typeof n[r] != "boolean") || typeof n.owner != "string" || !Number.isSafeInteger(n.index) || n.index < 0 || n.id !== Rt(n.owner, n.index) || e.has(n.id) || typeof n.text != "string" || n.text.length > 2e4 || /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(n.text) || ![n.x, n.y].every((r) => Number.isFinite(r) && Math.abs(r) <= 1e6)) throw Error("Invalid project: invalid label identity, text or position.");
    e.add(n.id);
    const s = n.orientation;
    if (!Array.isArray(s) || s.length !== 4 || !s.every((r) => [-1, 0, 1].includes(r)) || s[0] ** 2 + s[1] ** 2 !== 1 || s[2] ** 2 + s[3] ** 2 !== 1 || s[0] * s[2] + s[1] * s[3] !== 0) throw Error("Invalid project: label transform must be a rotation or mirror.");
  }
}
function dr(t, e) {
  const n = { rotate: [0, 1, -1, 0], "mirror-x": [1, 0, 0, -1], "mirror-y": [-1, 0, 0, 1] }[e];
  if (!n) throw Error("Unknown label transform.");
  const s = t.orientation;
  return { ...t, orientation: [n[0] * s[0] + n[2] * s[1], n[1] * s[0] + n[3] * s[1], n[0] * s[2] + n[2] * s[3], n[1] * s[2] + n[3] * s[3]].map((r) => r || 0) };
}
const ur = "http://www.w3.org/2000/svg";
function Pt(t) {
  const e = /* @__PURE__ */ new Map();
  return [...t.querySelectorAll("text")].filter((n) => !n.closest("defs")).map((n) => {
    const s = n.closest('g[id^="cell_"]')?.id.slice(5) || "", r = e.get(s) || 0;
    return e.set(s, r + 1), { node: n, owner: s, index: r, id: Rt(s, r) };
  });
}
function Xt(t, e) {
  jn(e);
  const n = new Set(Pt(t).map((s) => s.id));
  for (const s of e || []) if (!n.has(s.id)) throw Error("Invalid project: unknown label " + s.id);
}
function fr() {
  let t = null, e = /* @__PURE__ */ new Map(), n = [], s = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map(), a = !1, c = /* @__PURE__ */ new Set(), i = /* @__PURE__ */ new Map();
  const l = (u, p) => {
    const m = document.createElementNS(ur, u);
    for (const [w, h] of Object.entries(p)) m.setAttribute(w, h);
    return m;
  };
  function o() {
    for (const u of e.values()) if (u.node.isConnected) {
      for (const p of [...u.node.attributes]) u.node.removeAttribute(p.name);
      for (const [p, m] of u.attributes) u.node.setAttribute(p, m);
      u.node.textContent = u.text;
    }
    t?.querySelector("[data-label-hit-layer]")?.remove(), e.clear(), n = [];
  }
  function d(u) {
    const p = u.getBBox(), m = t.getCTM().inverse().multiply(u.getCTM()), w = [[p.x, p.y], [p.x + p.width, p.y], [p.x, p.y + p.height], [p.x + p.width, p.y + p.height]].map(([k, _]) => new DOMPoint(k, _).matrixTransform(m)), h = Math.min(...w.map((k) => k.x)), b = Math.min(...w.map((k) => k.y));
    return { x: h, y: b, width: Math.max(...w.map((k) => k.x)) - h, height: Math.max(...w.map((k) => k.y)) - b };
  }
  function g(u, p) {
    p.automatic || (u.node.textContent = p.text);
    const m = u.node.getBBox(), [w, h, b, k] = p.orientation, _ = s.get(p.owner) || { x: 0, y: 0 }, A = [0, w * m.width, b * m.height, w * m.width + b * m.height], N = [0, h * m.width, k * m.height, h * m.width + k * m.height], M = new DOMMatrix([w, h, b, k, _.x + p.x - Math.min(...A) - w * m.x - b * m.y, _.y + p.y - Math.min(...N) - h * m.x - k * m.y]), L = t.getCTM().inverse().multiply(u.node.parentElement.getCTM()), S = new DOMMatrix([L.a, L.b, L.c, L.d, L.e, L.f]), v = S.inverse().multiply(M);
    u.node.setAttribute("transform", "matrix(" + [v.a, v.b, v.c, v.d, v.e, v.f].join(" ") + ")");
  }
  function f() {
    if (t?.querySelector("[data-label-hit-layer]")?.remove(), i.clear(), !a || !t) return;
    const u = l("g", { "data-label-hit-layer": "true", "data-editor-overlay": "true" });
    for (const m of n) {
      const w = l("rect", { x: m.x - 2, y: m.y - 2, width: Math.max(8, m.width) + 4, height: Math.max(12, m.height) + 4, fill: c.has(m.id) ? "#507d9c" : "transparent", "fill-opacity": c.has(m.id) ? 0.12 : 0, stroke: "#507d9c", "stroke-opacity": c.has(m.id) ? 1 : 0.35, "stroke-width": c.has(m.id) ? 1.5 : 0.7, "stroke-dasharray": c.has(m.id) ? "none" : "3 3", "vector-effect": "non-scaling-stroke", "pointer-events": "all", "data-editor-label": m.id, ...c.has(m.id) ? { "data-selected-label": m.id } : {} });
      i.set(m.id, w), u.append(w);
    }
    const p = t.querySelector("[data-airwires]");
    p ? t.insertBefore(u, p) : t.append(u);
  }
  return {
    reset: o,
    layout(u, p, m, w, h) {
      t = u, s = new Map(p.map((b) => [b.id, b])), r = new Map((m || []).map((b) => [b.id, b])), a = w, c = h, e.clear(), n = [];
      for (const b of Pt(t)) {
        if (b.node.closest("[data-view-hidden]")) continue;
        const k = d(b.node), _ = s.get(b.owner) || { x: 0, y: 0 }, A = { ...b, attributes: [...b.node.attributes].map((M) => [M.name, M.value]), text: b.node.textContent, record: { id: b.id, owner: b.owner, index: b.index, automatic: !0, text: b.node.textContent, x: k.x - _.x, y: k.y - _.y, orientation: [1, 0, 0, 1] } };
        e.set(b.id, A);
        const N = r.get(b.id);
        N && g(A, N), b.node.dataset.labelId = b.id, n.push({ id: b.id, ...d(b.node), ports: [] });
      }
      if (a) for (const b of c) e.has(b) || c.delete(b);
      return f(), { x: Math.min(0, ...n.map((b) => b.x)), y: Math.min(0, ...n.map((b) => b.y)), right: Math.max(0, ...n.map((b) => b.x + b.width)), bottom: Math.max(0, ...n.map((b) => b.y + b.height)) };
    },
    nodes: () => n,
    record(u) {
      const p = e.get(u);
      if (!p) throw Error("Label no longer exists.");
      const m = structuredClone(r.get(u) || p.record);
      return m.automatic && (m.text = p.text), m;
    },
    preview(u) {
      const p = new Set(u.map((m) => m.id));
      for (const m of u) {
        const w = e.get(m.id);
        if (w) {
          const h = this.record(m.id);
          g(w, { ...h, x: h.x + m.dx, y: h.y + m.dy });
        }
      }
      n = n.map((m) => {
        if (!p.has(m.id)) return m;
        const w = { ...m, ...d(e.get(m.id).node) }, h = i.get(m.id);
        if (h) for (const [b, k] of Object.entries({ x: w.x - 2, y: w.y - 2, width: Math.max(8, w.width) + 4, height: Math.max(12, w.height) + 4 })) h.setAttribute(b, k);
        return w;
      });
    }
  };
}
const Vn = "spice-viewer-project", Gn = 5, Fn = 32 * 1024 * 1024, le = (t) => {
  throw Error("Invalid project: " + t);
}, Re = (t) => t && typeof t == "object" && !Array.isArray(t), Ke = (t) => Number.isFinite(t) && Math.abs(t) <= 1e6, ht = (t) => Re(t) && Ke(t.x) && Ke(t.y), Ve = (t, e) => Math.abs(t - e) < 1e-3, $e = (t, e, n) => JSON.stringify([t, e, { font: n.font, fontSize: n.fontSize, color: n.color, gridSize: n.gridSize, detailed: n.detailed, conventional: n.conventional }]);
function mn(t) {
  return Re(t) && ht(t) && Ke(t.w) && Ke(t.h) && t.w > 0 && t.h > 0;
}
function gn(t) {
  (!Re(t) || !["Arial", "Helvetica", "Times New Roman", "monospace"].includes(t.font) || !Number.isInteger(t.fontSize) || t.fontSize < 8 || t.fontSize > 24 || ![0, 4].includes(t.gridSize) || typeof t.detailed != "boolean" || typeof t.conventional != "boolean" || t.color !== "#292b29") && le("unsupported drawing settings.");
}
function Qn(t) {
  new TextEncoder().encode(t).length > Fn && le("file exceeds 32 MB.");
  let e;
  try {
    e = JSON.parse(t);
  } catch {
    le("expected a JSON project file.");
  }
  (!Re(e) || e.format !== Vn) && le("unrecognized file format."), [1, 2, 3, 4, Gn].includes(e.version) || le("unsupported project version " + e.version + "."), e.layoutRulesVersion !== gt && le("layout version differs; this project requires layout rules v" + e.layoutRulesVersion + "."), (typeof e.source != "string" || e.source.length > 2e6 || typeof e.focus != "string") && le("missing netlist or sheet."), (!Re(e.libraries) || Object.entries(e.libraries).some(([s, r]) => !s || ["__proto__", "constructor", "prototype"].includes(s) || typeof r != "string")) && le("invalid libraries."), gn(e.settings), e.display !== void 0 && (!Re(e.display) || ![0, 1, 2, 3, 4].includes(e.display.verbosity) || ["bulk", "sources", "unused"].some((s) => typeof e.display[s] != "boolean")) && le("invalid visibility options."), (![4, 8, 16].includes(e.displayGridStep) || ["showGrid", "interactive", "flywire"].some((s) => typeof e[s] != "boolean") || !mn(e.view)) && le("invalid display settings."), e.labelEditing !== void 0 && typeof e.labelEditing != "boolean" && le("invalid label editing mode."), (!Re(e.colors) || typeof e.colors.sourceId != "string" || typeof e.colors.auto != "boolean" || ["manual", "assigned"].some((s) => !Array.isArray(e.colors[s]) || e.colors[s].some((r) => !Array.isArray(r) || r.length !== 2 || typeof r[0] != "string" || !/^#[\da-f]{6}$/i.test(r[1])))) && le("invalid node colors."), (!Array.isArray(e.sheets) || e.sheets.length > 1e3) && le("invalid saved sheets.");
  const n = /* @__PURE__ */ new Set();
  for (const s of e.sheets) {
    (!Re(s) || typeof s.scope != "string" || typeof s.topology != "string") && le("invalid sheet identity."), gn(s.settings);
    const r = $e(s.scope, s.topology, s.settings);
    n.has(r) && le("duplicate sheet."), n.add(r), (s.settings.gridSize !== 4 || !s.settings.conventional) && le("saved manual scenes require the fixed 4-unit grid."), s.view !== void 0 && !mn(s.view) && le("invalid sheet viewport."), s.templateSource !== void 0 && (typeof s.templateSource != "string" || !s.templateSource || s.templateSource === s.scope || s.templateSource.length > 1e4) && le("invalid layout template source."), zn(s.snapshot);
  }
  return e;
}
function pr(t) {
  const e = { ...t, format: Vn, version: Gn, layoutRulesVersion: gt, createdAt: (/* @__PURE__ */ new Date()).toISOString() }, n = JSON.stringify(e, null, 2);
  return Qn(n), n;
}
function zn(t) {
  (!Re(t) || !Array.isArray(t.components) || !Array.isArray(t.segments) || t.components.length > 1e4 || t.segments.length > 5e4) && le("invalid scene size."), jn(t.labelOverrides), Rn(t.manualGroups, t.components);
  const e = /* @__PURE__ */ new Set();
  for (const n of t.components) {
    (!Re(n) || typeof n.id != "string" || e.has(n.id) || !ht(n) || !Ke(n.width) || !Ke(n.height) || n.width < 0 || n.height < 0 || !Array.isArray(n.ports) || n.ports.length > 2e3) && le("invalid component geometry."), e.add(n.id);
    const s = /* @__PURE__ */ new Set();
    for (const r of n.ports)
      (!ht(r) || typeof r.pin != "string" || s.has(r.pin) || !Number.isInteger(r.bit) || !["NORTH", "SOUTH", "EAST", "WEST"].includes(r.side)) && le("invalid pin."), s.add(r.pin);
    n.editorMatrix !== void 0 && (!Array.isArray(n.editorMatrix) || n.editorMatrix.length !== 6 || !n.editorMatrix.every(Ke)) && le("invalid symbol transform.");
  }
  for (const n of t.segments) (!Re(n) || !Number.isInteger(n.bit) || !ht(n.a) || !ht(n.b) || !Ve(n.a.x, n.b.x) && !Ve(n.a.y, n.b.y)) && le("wire must be orthogonal.");
}
function bt(t, e, n) {
  zn(e);
  const s = new Map(t.components.map((l) => [l.id, l]));
  s.size !== e.components.length && le("component count changed.");
  const r = e.components.map((l) => {
    const o = s.get(l.id);
    l.blockShape !== void 0 && (!o?.isBlock || !l.blockShape) && le("invalid block shape.");
    const d = Lt(o, l);
    (!d || !!d.decoration != !!l.decoration || d.ports.length !== l.ports.length) && le("component identity changed: " + l.id);
    const g = l.editorMatrix || [1, 0, 0, 1, 0, 0], [f, u, p, m] = g;
    (![f, u, p, m].every((b) => [-1, 0, 1].includes(b)) || f * f + u * u !== 1 || p * p + m * m !== 1 || f * p + u * m !== 0) && le("symbol transform must be a rotation or mirror.");
    const w = [[0, 0], [d.width, 0], [0, d.height], [d.width, d.height]].map(([b, k]) => ({ x: f * b + p * k + g[4], y: u * b + m * k + g[5] }));
    (!Ve(Math.min(...w.map((b) => b.x)), 0) || !Ve(Math.min(...w.map((b) => b.y)), 0) || !Ve(Math.max(...w.map((b) => b.x)), l.width) || !Ve(Math.max(...w.map((b) => b.y)), l.height)) && le("symbol dimensions changed: " + l.id);
    const h = l.ports.map((b) => {
      const k = d.ports.find((N) => N.pin === b.pin);
      (!k || k.bit !== b.bit || !Ve(b.x, l.x + f * (k.x - d.x) + p * (k.y - d.y) + g[4]) || !Ve(b.y, l.y + u * (k.x - d.x) + m * (k.y - d.y) + g[5])) && le("pin connectivity or position changed: " + l.id + "." + b.pin);
      const _ = { NORTH: [0, -1], SOUTH: [0, 1], EAST: [1, 0], WEST: [-1, 0] }[k.side], A = Object.entries({ NORTH: [0, -1], SOUTH: [0, 1], EAST: [1, 0], WEST: [-1, 0] }).find(([, N]) => N[0] === f * _[0] + p * _[1] && N[1] === u * _[0] + m * _[1])?.[0];
      return b.side !== A && le("pin direction changed."), { ...k, x: b.x, y: b.y, side: A };
    });
    return { ...d, x: l.x, y: l.y, width: l.width, height: l.height, ports: h, ...l.editorMatrix ? { editorMatrix: [...g] } : {} };
  }), a = new yt({ ...t, components: r, segments: e.segments }, { step: n });
  ot(r, e.manualGroups) && le("manual group boxes overlap other components or groups.");
  for (let l = 0; l < r.length; l++) for (let o = l + 1; o < r.length; o++) {
    const d = r[l], g = r[o];
    d.x < g.x + g.width - 1e-3 && d.x + d.width > g.x + 1e-3 && d.y < g.y + g.height - 1e-3 && d.y + d.height > g.y + 1e-3 && le("component symbols overlap.");
  }
  const c = new Set(a.pins().map((l) => l.bit));
  (a.pins().some((l) => !a.onGrid(l)) || a.segments.some((l) => !c.has(l.bit) || !a.validSegment(l, l.bit))) && le("off-grid wire, symbol collision or short circuit.");
  const i = /* @__PURE__ */ new Map();
  for (const l of a.pins()) {
    const o = l.x + "," + l.y;
    i.has(o) && i.get(o) !== l.bit && le("different nodes share a pin position."), i.set(o, l.bit);
  }
  return { ...a.snapshot(), ...e.labelOverrides?.length ? { labelOverrides: structuredClone(e.labelOverrides) } : {}, ...e.manualGroups?.length ? { manualGroups: structuredClone(e.manualGroups) } : {} };
}
const hr = "http://www.w3.org/2000/svg", pe = (t, e = {}) => {
  const n = document.createElementNS(hr, t);
  for (const [s, r] of Object.entries(e)) n.setAttribute(s, r);
  return n;
}, mr = (t, e) => Math.abs(t.x - e.x) < 1e-3 && Math.abs(t.y - e.y) < 1e-3;
function kt(t, e, n, s) {
  const r = structuredClone(e), a = new Set(n.components.filter((l) => l.block).map((l) => l.name));
  for (const l of r.components) {
    a.has(l.id) && (l.isBlock = !0);
    const o = t.getElementById("cell_" + l.id);
    for (const d of l.ports) {
      const g = [...o.children].find((f) => f.getAttribute("s:pid") === d.pin);
      d.side = { top: "NORTH", bottom: "SOUTH", left: "WEST", right: "EAST" }[g?.getAttribute("s:position")] || d.side;
    }
  }
  for (const [l, o] of Object.entries(s.modules.circuit.cells)) if (o.attributes.name === "0") {
    const d = t.getElementById("cell_" + l), g = d?.transform.baseVal.consolidate().matrix;
    d && g && r.components.push({ id: l, decoration: !0, selectable: !0, x: g.e, y: g.f, width: +d.getAttribute("s:width"), height: +d.getAttribute("s:height"), ports: [...d.children].filter((f) => f.hasAttribute("s:pid")).map((f) => ({ pin: f.getAttribute("s:pid"), x: g.e + Number(f.getAttribute("s:x")), y: g.f + Number(f.getAttribute("s:y")), bit: o.connections[f.getAttribute("s:pid")][0], side: "NORTH" })) });
  }
  const c = new Map(Object.values(n.nodes).map((l) => [l.name, l.bit])), i = [...t.children].filter((l) => l.localName === "line" && l.hasAttribute("data-net")).map((l) => ({ bit: c.get(l.dataset.net), a: { x: +l.getAttribute("x1"), y: +l.getAttribute("y1") }, b: { x: +l.getAttribute("x2"), y: +l.getAttribute("y2") } }));
  return { ...r, segments: i };
}
function gr(t, e, { changed: n, inspect: s, getNetColor: r, report: a, applyLayoutTemplate: c }) {
  let i = null, l = null, o = !1, d = !1, g = null, f = null, u = null, p = null, m = /* @__PURE__ */ new Set(), w = 0, h = "", b = 8, k = /* @__PURE__ */ new Map(), _ = /* @__PURE__ */ new Map(), A = /* @__PURE__ */ new Map(), N = !1, M = null, L = null, S = null, v = null, V = "";
  const K = fr();
  let $ = "", Y = /* @__PURE__ */ new Map(), J = /* @__PURE__ */ new Map();
  const P = (x) => new DOMPoint(x.clientX, x.clientY).matrixTransform(l.getScreenCTM().inverse()), F = (x) => i.snap(P(x)), ee = (x) => r?.(x) || Ot[Number(x) % Ot.length], X = (x, { severity: C = "info", log: T = !0 } = {}) => {
    e("editor-status").textContent = x, T && a?.({ message: x, severity: C, category: "Tools" });
  };
  function ie() {
    return { unrouted: i?.airwires().length || 0, wires: i?.segments.length || 0, editing: o, routing: d, selectedComponents: N ? [] : [...m], selectedLabels: N ? [...m] : [], labelEditing: N };
  }
  const se = [], oe = [], Ie = (x) => N ? x ? oe : se : x ? i.redoStack : i.undoStack;
  let Ne = /* @__PURE__ */ new Map();
  const ke = () => o && !N && !!i && e("edit-tool").value === "symbol", ve = lr(t, e, () => {
    const x = [...m][0];
    return { scene: i, svg: l, active: ke(), base: Ne.get(x), n: i?.components.find((C) => C.id === x && C.isBlock) };
  }, (x) => {
    m = new Set(x ? [x] : []), Z();
  }, Z, X);
  function Ee() {
    const x = !!i, C = d || !!$, T = i && !N && vt(m, i.manualGroups), R = e("layout-brush"), W = m.size === 1 && Y.has([...m][0]);
    R.disabled = !o || !x || d || N || !$ && (!W || e("edit-tool").value !== "select"), R.setAttribute("aria-pressed", String(!!$)), R.title = $ ? "Exit layout format brush (Escape)" : "Copy the selected subcircuit's internal layout", e("group").disabled = !o || !x || C || N || m.size < 2, e("group").setAttribute("aria-pressed", String(!!T)), e("group").title = T ? "Ungroup selected components (Ctrl+G or Ctrl+Shift+G)" : "Group selected components (Ctrl+G)", e("group").setAttribute("aria-label", e("group").title);
    for (const Q of ["interactive", "flywire", "auto-route"]) e(Q).disabled = !l || (Q === "interactive" ? d : C) || N && Q !== "interactive";
    e("label-edit").disabled = !l || C, e("label-delete").disabled = !x || C || !N || !m.size, e("label-reset-all").disabled = !x || C || !N || !i?.labelOverrides?.length, e("edit-tool").disabled = !x || C;
    for (const Q of document.querySelectorAll("[data-editor-mode]"))
      Q.disabled = !l || C || N && ["route", "erase"].includes(Q.dataset.editorMode), Q.setAttribute("aria-pressed", String(o && Q.dataset.editorMode === e("edit-tool").value));
    if (e("block-edit").disabled = !x || C || N || !Y.size, ke()) for (const Q of ["flywire", "auto-route", "group"]) e(Q).disabled = !0;
    const U = N ? m.size : i ? Ge(i.components, i.manualGroups).filter((Q) => Q.members.some((te) => m.has(te))).length : 0;
    for (const Q of document.querySelectorAll("[data-editor-arrange]")) Q.disabled = !o || !x || C || U < (Q.dataset.editorArrange.startsWith("space-") ? 3 : 2);
    e("wire-undo").disabled = !x || C || !Ie(!1).length, e("wire-redo").disabled = !x || C || !Ie(!0).length, t.classList.toggle("spice-editing", o), t.dataset.toolMode = $ ? "layout-brush" : o ? e("edit-tool").value : "none", t.dataset.labelEditing = String(o && N);
  }
  function at(x) {
    const C = JSON.stringify(JSON.parse(h)[2]);
    return [...J].find(([T]) => {
      const R = JSON.parse(T);
      return R[0] === x && JSON.stringify(R[2]) === C;
    })?.[1];
  }
  function ze() {
    for (const T of l.querySelectorAll("[data-brush-dimmed]"))
      T.style.removeProperty("opacity"), T.removeAttribute("data-brush-dimmed");
    const x = pe("g", { "data-editor-overlay": "true", "data-layout-brush-layer": "true", "pointer-events": "none" });
    if ($) {
      for (const T of [...l.children]) T.hasAttribute("data-net") && (T.style.opacity = ".18", T.setAttribute("data-brush-dimmed", "true"));
      for (const T of i.components) {
        if (!Y.has(T.id)) {
          const W = l.getElementById("cell_" + T.id);
          W.style.opacity = ".18", W.setAttribute("data-brush-dimmed", "true");
          continue;
        }
        const R = T.id === $;
        x.append(pe("rect", { x: T.x - 4, y: T.y - 4, width: T.width + 8, height: T.height + 8, fill: "none", stroke: R ? "#507d9c" : "#65a583", "stroke-width": 2, "vector-effect": "non-scaling-stroke", "data-brush-block": T.id }));
      }
    }
    const C = new DOMParser().parseFromString(cr, "image/svg+xml").documentElement;
    for (const T of i.components) {
      const R = Y.has(T.id) && at(Y.get(T.id));
      if (!R) continue;
      const W = pe("g", { "data-layout-template-applied": T.id, transform: "translate(" + (T.x + T.width - 12) + "," + (T.y - 12) + ") scale(.75)", stroke: "#367757", "stroke-width": 2, fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round" }), U = pe("title");
      U.textContent = "Layout copied from " + R, W.append(U, pe("circle", { cx: 12, cy: 12, r: 12, fill: "white", stroke: "none" }), ...[...C.children].map((Q) => Q.cloneNode(!0))), x.append(W);
    }
    D(x);
  }
  function De() {
    if (!i || d || N) return;
    if ($) {
      $ = "", Z(), X("Layout format brush cancelled.");
      return;
    }
    const x = m.size === 1 && [...m][0];
    !o || e("edit-tool").value !== "select" || !Y.has(x) || ($ = x, g = null, f = null, u = null, Z(), X("Choose a target subcircuit block. Escape exits the layout format brush."));
  }
  async function _e(x) {
    if (d || x === $) return;
    const C = $, T = w;
    d = !0, Ee(), X("Checking subcircuit structures…");
    try {
      if (await c(Y.get(C), Y.get(x), () => T === w && $ === C), T !== w) return;
      d = !1, Z(), X("Layout applied from " + C + " to " + x + ".");
    } catch (R) {
      if (T !== w) return;
      d = !1, Z(), X(R.message, { severity: "error" });
    }
  }
  function wt(x, C) {
    const T = A.get(x.id);
    if (T && (C.replaceChildren(...T.children.map((R) => R.cloneNode(!0))), x.editorMatrix)) {
      const R = x.editorMatrix, W = pe("g", { transform: "matrix(" + R.join(" ") + ")", "data-editor-glyph": "true" });
      W.append(...C.childNodes);
      for (const U of W.querySelectorAll("text")) U.remove();
      C.append(W);
      for (const [U, Q] of T.labels.entries()) {
        const te = Q.node.cloneNode(!0);
        te.removeAttribute("transform");
        let B = R[0] * Q.x + R[2] * Q.y + R[4], z = R[1] * Q.x + R[3] * Q.y + R[5];
        if (x.ports.length === 2 && T.labels.length === 2) {
          const ne = Math.abs(x.ports[0].y - x.ports[1].y) < 1e-3;
          B = ne ? x.width / 2 : x.ports[0].x - x.x + 20, z = ne ? x.ports[0].y - x.y - 26 + U * 16 : x.height / 2 - 8 + U * 16, te.setAttribute("text-anchor", ne ? "middle" : "start");
        }
        te.setAttribute("x", B), te.setAttribute("y", z), C.append(te);
      }
    }
  }
  function E(x) {
    if (x === "symbol") {
      if (!Y.size || N) return;
      ke() ? (x = "select", m.clear()) : (m.size !== 1 || !Y.has([...m][0])) && m.clear();
    } else ke() && m.clear();
    if ($ = "", S = null, g = null, u = null, f = null, M = null, L = null, N && ["route", "erase"].includes(x)) {
      X("Components and wires are locked in label mode.", { severity: "warning" });
      return;
    }
    if (N && ["rotate", "mirror-x", "mirror-y"].includes(x) && m.size) {
      ae([...m].map((C) => dr(K.record(C), x))), X(x + " applied to " + m.size + " label(s).");
      return;
    }
    if (!N && ["rotate", "mirror-x", "mirror-y"].includes(x) && vt(m, i.manualGroups)) {
      try {
        i.transformGroup(vt(m, i.manualGroups).id, x), Z(), X("Manual group " + x + " applied.");
      } catch (C) {
        X(C.message, { severity: "error" });
      }
      return;
    }
    if (["rotate", "mirror-x", "mirror-y"].includes(x) && m.size === 1) {
      try {
        i.transform([...m][0], x), Z(), X(x + " applied to " + [...m][0] + ".");
      } catch (C) {
        X(C.message, { severity: "error" });
      }
      return;
    }
    e("edit-tool").value = x, i ? (Z(), X("Tool: " + x + ".")) : Ee();
  }
  function y() {
    if (!i) return;
    const x = ie();
    X(`${m.size ? m.size + " selected · " : ""}${x.unrouted} connection${x.unrouted === 1 ? "" : "s"} unrouted · ${x.wires} wire segments${d ? " · Auto-routing…" : ""}`, { log: !1 }), Ee(), n(i.drawing(), x, i.bounds());
    const C = i.snapshot();
    if (_.has(h) && JSON.stringify(_.get(h)) !== JSON.stringify(C)) {
      const [T, , R] = JSON.parse(h);
      for (const W of J.keys()) {
        const [U, , Q] = JSON.parse(W);
        (T === U || T.startsWith(U + "/")) && JSON.stringify(R) === JSON.stringify(Q) && J.delete(W);
      }
    }
    _.set(h, C);
  }
  function D(x) {
    const C = l.querySelector("[data-airwires]");
    C ? l.insertBefore(x, C) : l.append(x);
  }
  function I() {
    if (l?.querySelector("[data-route-preview]")?.remove(), l?.querySelector("[data-route-guides]")?.remove(), !l) return;
    if (o && e("edit-tool").value === "route" && p) {
      const T = t.getBoundingClientRect(), R = l.getScreenCTM().inverse(), W = new DOMPoint(T.left, T.top).matrixTransform(R), U = new DOMPoint(T.right, T.bottom).matrixTransform(R), Q = pe("g", { "data-route-guides": "true", "data-editor-overlay": "true", "pointer-events": "none", stroke: "#507d9c", "stroke-opacity": 0.65, "stroke-width": 0.8, "stroke-dasharray": "5 4" });
      Q.append(pe("line", { x1: W.x, y1: p.y, x2: U.x, y2: p.y, "vector-effect": "non-scaling-stroke" }), pe("line", { x1: p.x, y1: W.y, x2: p.x, y2: U.y, "vector-effect": "non-scaling-stroke" })), D(Q);
    }
    if (!g) return;
    const x = [...g.points];
    if (p) {
      const T = x.at(-1);
      x.push({ x: p.x, y: T.y }, p);
    }
    const C = pe("g", { "data-route-preview": "true", "data-waypoints": g.checkpoints.length, "data-editor-overlay": "true", "pointer-events": "none" });
    C.append(pe("polyline", { points: x.map((T) => T.x + "," + T.y).join(" "), fill: "none", stroke: ee(g.bit), "stroke-width": 1.6, "stroke-dasharray": "4 3", "vector-effect": "non-scaling-stroke" })), D(C);
  }
  function re() {
    if (l?.querySelector("[data-selection-box]")?.remove(), !u || !l) return;
    const x = u.start, C = u.end, T = C.x < x.x;
    D(pe("rect", { x: Math.min(x.x, C.x), y: Math.min(x.y, C.y), width: Math.abs(x.x - C.x), height: Math.abs(x.y - C.y), fill: T ? "#4c9675" : "#507d9c", "fill-opacity": 0.12, stroke: T ? "#4c9675" : "#507d9c", "stroke-dasharray": T ? "5 3" : "none", "stroke-width": 1, "vector-effect": "non-scaling-stroke", "data-selection-box": T ? "crossing" : "window", "data-editor-overlay": "true", "pointer-events": "none" }));
  }
  function Z() {
    if (!l || !i) return;
    for (const U of l.querySelectorAll("[data-editor-body-hit]")) U.remove();
    for (const U of [...l.children]) (U.hasAttribute("data-editor-overlay") || U.hasAttribute("data-airwires") || U.hasAttribute("data-manual-state") || U.hasAttribute("data-net") && ["line", "circle", "path", "polyline"].includes(U.localName)) && U.remove();
    for (const U of i.components) {
      const Q = l.getElementById("cell_" + U.id);
      Q && (Q.style.removeProperty("opacity"), wt(U, Q), ar(Q, U), Q.setAttribute("s:width", U.width), Q.setAttribute("s:height", U.height), Q.setAttribute("transform", `translate(${U.x},${U.y})`), Q.dataset.editorComponent = U.id, o && !N && Q.prepend(pe("rect", { x: 0, y: 0, width: U.width, height: U.height, fill: "transparent", stroke: "none", "pointer-events": "all", "data-editor-body-hit": "true", "data-editor-overlay": "true" })));
    }
    if (o && !d && !N && !ke()) {
      const U = pe("g", { "data-editor-overlay": "true", "data-manual-group-layer": "true" });
      for (const Q of Ge(i.components, i.manualGroups).filter((te) => te.groupId)) {
        const te = Q.members.every((B) => m.has(B));
        U.append(pe("rect", { x: Q.x, y: Q.y, width: Q.width, height: Q.height, fill: "transparent", stroke: te ? "#507d9c" : "#89958c", "stroke-width": te ? 1.5 : 0.8, "stroke-dasharray": "5 3", "vector-effect": "non-scaling-stroke", "pointer-events": ["route", "erase"].includes(e("edit-tool").value) ? "none" : "all", "data-editor-group": Q.groupId }));
      }
      l.insertBefore(U, l.querySelector('g[id^="cell_"]'));
    }
    const x = l.querySelector('g[id^="cell_"]'), C = pe("g", { "data-editor-overlay": "true", class: "spice-wire-hit-layer" }), T = pe("g", { "data-editor-overlay": "true", class: "spice-pin-layer" });
    for (const [U, Q] of i.segments.entries()) {
      const te = pe("line", { x1: Q.a.x, y1: Q.a.y, x2: Q.b.x, y2: Q.b.y, class: "net_" + Q.bit, "data-net": k.get(Q.bit) || String(Q.bit), "stroke-width": 1.4 });
      te.append(pe("title")), te.firstChild.textContent = "Node " + (k.get(Q.bit) || Q.bit), l.insertBefore(te, x), te.setAttribute("data-segment-index", U), o && !N && ["route", "erase"].includes(e("edit-tool").value) && C.append(pe("line", { x1: Q.a.x, y1: Q.a.y, x2: Q.b.x, y2: Q.b.y, "data-editor-wire": U, stroke: "transparent", "stroke-width": 9, "vector-effect": "non-scaling-stroke", "pointer-events": "stroke" }));
    }
    for (const U of i.connectivity()) for (const Q of U.points) {
      const te = /* @__PURE__ */ new Set();
      for (const B of U.segments) Ce(Q, B) && (Math.min(B.a.x, B.b.x) < Q.x - 1e-3 && te.add("w"), Math.max(B.a.x, B.b.x) > Q.x + 1e-3 && te.add("e"), Math.min(B.a.y, B.b.y) < Q.y - 1e-3 && te.add("n"), Math.max(B.a.y, B.b.y) > Q.y + 1e-3 && te.add("s"));
      (te.size >= 3 || te.size >= 2 && U.islands.some((B) => B.pins.some((z) => mr(Q, z)))) && l.insertBefore(pe("circle", { cx: Q.x, cy: Q.y, r: 2, class: "net_" + U.bit, "data-net": k.get(U.bit) || String(U.bit), fill: ee(U.bit) }), x);
    }
    if (o && !N && !ke()) {
      for (const U of i.components.filter((Q) => m.has(Q.id))) C.append(pe("rect", { x: U.x - 3, y: U.y - 3, width: U.width + 6, height: U.height + 6, fill: "none", stroke: "#507d9c", "stroke-dasharray": "3 3", "stroke-width": 1, "vector-effect": "non-scaling-stroke", "pointer-events": "none", "data-selected-component": U.id }));
      for (const U of i.pins()) {
        const Q = pe("circle", { cx: U.x, cy: U.y, r: 3, "data-editor-pin": U.id, "data-editor-bit": U.bit, fill: "#fff", stroke: ee(U.bit), "stroke-width": 1.5, "vector-effect": "non-scaling-stroke", "pointer-events": e("edit-tool").value === "route" ? "all" : "none", tabindex: e("edit-tool").value === "route" ? 0 : -1, role: "button", "aria-label": U.owner + " " + U.pin }), te = pe("title");
        te.textContent = U.id + " · " + (k.get(U.bit) || U.bit), Q.append(te), T.append(Q);
      }
      l.append(C, T);
    }
    I();
    const R = pe("g", { "data-airwires": "true", "pointer-events": "none" });
    for (const U of i.airwires()) R.append(pe("line", { x1: U.a.x, y1: U.a.y, x2: U.b.x, y2: U.b.y, stroke: ee(U.bit), "stroke-opacity": 0.75, "stroke-width": 0.8, "vector-effect": "non-scaling-stroke", "data-air-net": U.bit, "data-from-pin": U.a.id || "", "data-to-pin": U.b.id || "", "data-from-owner": U.a.owner || "", "data-to-owner": U.b.owner || "" }));
    l.append(R);
    const W = pe("metadata", { "data-manual-state": "true" });
    W.textContent = JSON.stringify({ version: 1, grid: b, unrouted: i.airwires().length, manual: !0 }), l.insertBefore(W, R), ze(), ve.overlay(), y();
  }
  function he(x, C) {
    if (!g) {
      g = { bit: C, points: [x], checkpoints: [] }, I(), X("Click waypoints, then a pin or wire of the same node. Backspace removes the last waypoint; Escape cancels.");
      return;
    }
    if (C !== void 0 && g.bit !== C) {
      X("Different nodes cannot be connected. Choose a pin or wire of the same node.", { severity: "warning" });
      return;
    }
    const T = g.points.at(-1), R = i.findPath(g.bit, T, x);
    if (!R) {
      X("No clear grid path. Add a waypoint around the obstacle.", { severity: "warning" });
      return;
    }
    if (C === void 0) {
      R.length > 1 && (g.checkpoints.push(g.points.length), g.points.push(...R.slice(1))), I(), X("Waypoint " + g.checkpoints.length + " confirmed.");
      return;
    }
    try {
      i.addPath(C, [...g.points, ...R.slice(1)]), g = null, Z(), X("Connection added.");
    } catch (W) {
      X(W.message, { severity: "error" });
    }
  }
  function fe(x = !1) {
    if (!(!i || d || N))
      try {
        if (x || vt(m, i.manualGroups))
          i.ungroup(m) && X("Manual group removed.");
        else {
          const C = i.group(m);
          m = new Set(C.members), X("Grouped " + C.members.length + " components for manual editing.");
        }
        Z();
      } catch (C) {
        X(C.message, { severity: "error" });
      }
  }
  function ae(x, C = []) {
    const T = new Map((i.labelOverrides || []).map((R) => [R.id, R]));
    for (const R of C) T.delete(R);
    for (const R of x) T.set(R.id, R);
    if (JSON.stringify([...T.values()]) === JSON.stringify(i.labelOverrides || [])) {
      Z();
      return;
    }
    se.push(i.labelOverrides || []), se.length > 60 && se.shift(), oe.length = 0, i.labelOverrides = structuredClone([...T.values()]), Z();
  }
  function Ae(x) {
    ae(x.map((C) => {
      const T = K.record(C.id);
      return { ...T, x: T.x + C.dx, y: T.y + C.dy };
    }));
  }
  function ge() {
    if (!N || !i || !m.size) return;
    const x = [...m].map((C) => ({ ...K.record(C), hidden: !0 }));
    m.clear(), S = null, ae(x), X("Deleted " + x.length + " label(s).");
  }
  e("label-delete").onclick = ge, e("label-reset-all").onclick = () => {
    !N || !i || (m.clear(), ae([], i.labelOverrides.map((x) => x.id)), X("All labels on this sheet restored."));
  };
  function me(x) {
    const C = x === "text";
    o = !!x, $ = "", S = null, N = C, m.clear(), g = null, f = null, u = null, M = null, L = null, e("edit-tool").value = "select", p = null, v = null, i ? Z() : Ee();
  }
  function je(x) {
    if (!i) return;
    const C = Ie(x);
    if (!C.length) {
      X(N ? "No label edit to " + (x ? "redo." : "undo.") : "No edit to " + (x ? "redo." : "undo."));
      return;
    }
    if (g = null, f = null, u = null, M = null, L = null, N)
      Ie(!x).push(i.labelOverrides || []), i.labelOverrides = C.pop();
    else {
      const T = i.labelOverrides;
      x ? i.redo() : i.undo(), i.labelOverrides = T;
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
    const C = K.record(V), T = e("label-text").value;
    e("label-dialog").close(), ae([{ ...C, text: T, automatic: !1 }]), X("Display text updated. SPICE source unchanged.");
  }, e("label-reset").onclick = () => {
    const x = V;
    e("label-dialog").close(), ae([], [x]), X("Label reset to automatic placement and original text.");
  }, t.addEventListener("pointerdown", (x) => {
    if (!$ || !l || x.button !== 0 || x.shiftKey || (x.preventDefault(), x.stopImmediatePropagation(), t.focus({ preventScroll: !0 }), d)) return;
    const C = x.target.closest("[data-editor-component]")?.getAttribute("data-editor-component");
    Y.has(C) && _e(C);
  }, { capture: !0 }), t.addEventListener("keydown", (x) => {
    if ($ && (x.key === "Enter" || x.key === " ")) {
      x.preventDefault(), x.stopImmediatePropagation();
      const C = x.target.closest("[data-editor-component]")?.getAttribute("data-editor-component");
      Y.has(C) && _e(C);
    }
  }, { capture: !0 }), t.addEventListener("pointerdown", (x) => {
    if (!N || !o || d || !i || x.button !== 0) return;
    if (x.shiftKey) {
      v = null;
      return;
    }
    v = x.pointerId, x.preventDefault(), x.stopImmediatePropagation(), t.focus({ preventScroll: !0 });
    const C = x.target.closest("[data-editor-label]"), T = C?.getAttribute("data-editor-label"), R = e("edit-tool").value, W = T && S?.id === T && x.timeStamp - S.time < 450 && Math.hypot(x.clientX - S.x, x.clientY - S.y) < 5;
    if (S = T ? { id: T, time: x.timeStamp, x: x.clientX, y: x.clientY } : null, W) {
      S = null, M = null, m = /* @__PURE__ */ new Set([T]), Z(), O(T);
      return;
    }
    if (R === "box") {
      L = { start: P(x), end: P(x), additive: x.ctrlKey || x.metaKey }, t.setPointerCapture(x.pointerId), u = L, re(), u = null;
      return;
    }
    if (!T) {
      m.clear(), Z();
      return;
    }
    if (x.ctrlKey || x.metaKey) {
      m.has(T) ? m.delete(T) : m.add(T), Z();
      return;
    }
    if ((R !== "move" || !m.has(T)) && (m = /* @__PURE__ */ new Set([T])), ["rotate", "mirror-x", "mirror-y"].includes(R)) {
      E(R);
      return;
    }
    Z(), R === "move" && (M = { start: P(x), dx: 0, dy: 0 }, t.setPointerCapture(x.pointerId));
  }, { capture: !0 }), t.addEventListener("pointermove", (x) => {
    if (!(!N || !o || !i) && (L && (x.stopImmediatePropagation(), L.end = P(x), u = L, re(), u = null), M)) {
      x.stopImmediatePropagation();
      const C = P(x), T = i.snap({ x: C.x - M.start.x, y: C.y - M.start.y });
      M.dx = T.x, M.dy = T.y, (T.x || T.y) && (S = null), K.preview([...m].map((R) => ({ id: R, dx: T.x, dy: T.y })));
    }
  }, { capture: !0 }), t.addEventListener("pointerup", (x) => {
    if (!(!N || v !== x.pointerId)) {
      if (v = null, x.stopImmediatePropagation(), t.hasPointerCapture(x.pointerId) && t.releasePointerCapture(x.pointerId), L) {
        const C = L;
        L = null;
        const T = hn(K.nodes(), C.start, P(x));
        m = C.additive ? /* @__PURE__ */ new Set([...m, ...T]) : new Set(T), Z(), X(m.size + " label(s) selected.");
      }
      if (M) {
        const C = M;
        M = null, C.dx || C.dy ? (Ae([...m].map((T) => ({ id: T, dx: C.dx, dy: C.dy }))), X("Moved " + m.size + " label(s).")) : Z();
      }
    }
  }, { capture: !0 }), t.addEventListener("pointercancel", () => {
    N && (M = null, L = null, Z());
  }), t.addEventListener("dblclick", (x) => {
    if (!N) return;
    x.preventDefault(), x.stopImmediatePropagation();
    const C = P(x), T = x.target.closest("[data-editor-label]")?.getAttribute("data-editor-label") || K.nodes().findLast((R) => C.x >= R.x - 2 && C.x <= R.x + Math.max(8, R.width) + 2 && C.y >= R.y - 2 && C.y <= R.y + Math.max(12, R.height) + 2)?.id;
    T && O(T);
  }, { capture: !0 }), t.addEventListener("pointerdown", (x) => {
    if (N || !o || d || !i || !l || x.button !== 0 || x.shiftKey) return;
    const C = e("edit-tool").value, T = x.target.closest("[data-editor-pin]"), R = x.target.closest("[data-editor-wire]"), W = T && i.pins().find((z) => z.id === T.dataset.editorPin), U = x.target.closest("[data-editor-group]"), Q = U ? i.manualGroups?.find((z) => z.id === U.getAttribute("data-editor-group")) : i.manualGroups?.length ? Ge(i.components, i.manualGroups).find((z) => {
      if (!z.groupId) return !1;
      const ne = P(x);
      return ne.x >= z.x && ne.x <= z.x + z.width && ne.y >= z.y && ne.y <= z.y + z.height;
    }) : null, te = x.target.closest("[data-editor-component]") || W && l.getElementById("cell_" + W.owner) || Q && l.getElementById("cell_" + Q.members[0]), B = te && i.components.find((z) => z.id === te.dataset.editorComponent && It(z));
    if (C === "box") {
      x.preventDefault(), x.stopImmediatePropagation(), t.focus({ preventScroll: !0 }), u = { start: P(x), end: P(x), additive: x.ctrlKey || x.metaKey }, t.setPointerCapture(x.pointerId), re();
      return;
    }
    if (C === "route" || C === "erase") {
      if (x.preventDefault(), x.stopImmediatePropagation(), t.focus({ preventScroll: !0 }), p = F(x), C === "erase") {
        R && (i.remove(+R.dataset.editorWire), Z(), X("Wire segment erased."));
        return;
      }
      if (W) {
        he({ x: W.x, y: W.y }, W.bit);
        return;
      }
      if (R) {
        const z = i.segments[+R.dataset.editorWire], ne = F(x);
        he(z.a.x === z.b.x ? { x: z.a.x, y: ne.y } : { x: ne.x, y: z.a.y }, z.bit);
        return;
      }
      g ? he(F(x)) : I();
      return;
    }
    if (!(B && te.closest("[data-view-hidden]"))) {
      if (!B) {
        m.size && (m.clear(), Z());
        return;
      }
      if (x.preventDefault(), x.stopImmediatePropagation(), t.focus({ preventScroll: !0 }), s?.(B.id, B), x.ctrlKey || x.metaKey) {
        const z = Wt([B.id], i.manualGroups), ne = [...z].every((de) => m.has(de));
        for (const de of z) ne ? m.delete(de) : m.add(de);
        Z();
        return;
      }
      if ((C !== "move" || !m.has(B.id)) && (m = Wt([B.id], i.manualGroups)), ["rotate", "mirror-x", "mirror-y"].includes(C)) {
        E(C);
        return;
      }
      if (Z(), C === "move") {
        f = { entries: i.components.filter((z) => m.has(z.id)).map((z) => ({ n: z, element: l.getElementById("cell_" + z.id) })), start: P(x), dx: 0, dy: 0 };
        for (const z of f.entries) z.element.style.opacity = ".6";
        t.setPointerCapture(x.pointerId);
      }
    }
  }, { capture: !0 }), t.addEventListener("pointermove", (x) => {
    if (!(N || !o || !i || !l)) {
      if (p = F(x), u) {
        x.stopImmediatePropagation(), u.end = P(x), re();
        return;
      }
      if (f) {
        x.stopImmediatePropagation();
        const C = P(x), T = i.snap({ x: C.x - f.start.x, y: C.y - f.start.y });
        f.dx = T.x, f.dy = T.y;
        for (const { n: R, element: W } of f.entries) {
          W.setAttribute("transform", `translate(${R.x + T.x},${R.y + T.y})`);
          const U = l.querySelector('[data-selected-component="' + CSS.escape(R.id) + '"]');
          U && (U.setAttribute("x", R.x + T.x - 3), U.setAttribute("y", R.y + T.y - 3));
        }
        for (const R of i.manualGroups || []) R.members.every((W) => m.has(W)) && l.querySelector("[data-editor-group=" + JSON.stringify(R.id) + "]")?.setAttribute("transform", `translate(${T.x},${T.y})`);
        for (const R of l.querySelectorAll("[data-airwires] line"))
          m.has(R.dataset.fromOwner) && (R.setAttribute("x1", +R.getAttribute("x1") - Number(R.dataset.dx || 0) + T.x), R.setAttribute("y1", +R.getAttribute("y1") - Number(R.dataset.dy || 0) + T.y)), m.has(R.dataset.toOwner) && (R.setAttribute("x2", +R.getAttribute("x2") - Number(R.dataset.dx || 0) + T.x), R.setAttribute("y2", +R.getAttribute("y2") - Number(R.dataset.dy || 0) + T.y)), R.dataset.dx = T.x, R.dataset.dy = T.y;
        return;
      }
      e("edit-tool").value === "route" && I();
    }
  }, { capture: !0 }), t.addEventListener("pointerup", (x) => {
    if (!u && !f) return;
    if (x.preventDefault(), x.stopImmediatePropagation(), t.hasPointerCapture(x.pointerId) && t.releasePointerCapture(x.pointerId), u) {
      const T = u;
      u = null;
      const R = Ge(i.components.filter((Q) => !l.getElementById("cell_" + Q.id)?.hasAttribute("data-view-hidden")), i.manualGroups?.filter((Q) => Q.members.every((te) => !l.getElementById("cell_" + te)?.hasAttribute("data-view-hidden")))), W = hn(R, T.start, P(x)), U = R.filter((Q) => W.includes(Q.id)).flatMap((Q) => Q.members);
      m = T.additive ? /* @__PURE__ */ new Set([...m, ...U]) : new Set(U), Z(), X(m.size + " symbol(s) selected.");
      return;
    }
    const C = f;
    f = null;
    for (const T of C.entries) T.element.style.opacity = "";
    try {
      const T = i.moveMany(C.entries.map(({ n: R }) => ({ id: R.id, dx: C.dx, dy: C.dy })));
      Z(), T && X("Moved " + C.entries.length + " symbol(s). Detached connections remain flywires.");
    } catch (T) {
      Z(), X(T.message, { severity: "error" });
    }
  }, { capture: !0 }), t.addEventListener("pointercancel", () => {
    (f || u) && (f = null, u = null, Z());
  }), t.addEventListener("pointerleave", () => {
    !f && !u && (p = null, I());
  }), t.addEventListener("wheel", (x) => {
    requestAnimationFrame(() => {
      o && i && l && e("edit-tool").value === "route" && (p = F(x), I());
    });
  }, { passive: !0 }), document.addEventListener("keydown", (x) => {
    if (e("download-dialog").open || e("label-dialog").open || e("clear-wires-dialog").open || e("upload-dialog").open || !o || !i || d || x.target.closest('input,textarea,select,[contenteditable="true"]') || !e("app").contains(x.target)) return;
    if (ke() && (x.ctrlKey || x.metaKey) && x.key.toLowerCase() === "g") {
      x.preventDefault();
      return;
    }
    if ($) {
      x.key === "Escape" && (x.preventDefault(), x.stopImmediatePropagation(), De());
      return;
    }
    const C = x.target.closest("[data-editor-pin]"), T = x.key.toLowerCase();
    if ((x.ctrlKey || x.metaKey) && T === "g") {
      x.preventDefault(), x.stopImmediatePropagation(), fe(x.shiftKey);
      return;
    }
    if (N && ["Delete", "Backspace"].includes(x.key)) {
      x.preventDefault(), x.stopImmediatePropagation(), ge();
      return;
    }
    if (N && x.key === "Enter" && m.size === 1) {
      x.preventDefault(), x.stopImmediatePropagation(), O([...m][0]);
      return;
    }
    if (C && e("edit-tool").value === "route" && (x.key === "Enter" || x.key === " ")) {
      x.preventDefault(), x.stopImmediatePropagation();
      const R = i.pins().find((W) => W.id === C.dataset.editorPin);
      he({ x: R.x, y: R.y }, R.bit);
      return;
    }
    if (x.key === "Backspace" && e("edit-tool").value === "route") {
      if (x.preventDefault(), x.stopImmediatePropagation(), g) {
        const R = g.checkpoints.pop();
        R === void 0 ? g = null : g.points.length = R, I(), X(g ? "Last waypoint removed." : "Route start removed. Choose a pin to begin.");
      }
      return;
    }
    if (x.key === "Escape")
      x.preventDefault(), x.stopImmediatePropagation(), g = null, f = null, u = null, E("select");
    else if ((x.ctrlKey || x.metaKey) && T === "z") {
      x.preventDefault(), x.stopImmediatePropagation(), je(x.shiftKey);
      return;
    } else !x.ctrlKey && !x.metaKey && !x.altKey && { s: "select", b: "box", v: "move", w: "route", d: "erase", r: "rotate", x: "mirror-x", y: "mirror-y" }[T] && (x.preventDefault(), x.stopImmediatePropagation(), E({ s: "select", b: "box", v: "move", w: "route", d: "erase", r: "rotate", x: "mirror-x", y: "mirror-y" }[T]));
  }, { capture: !0 });
  function H(x) {
    if (!(!i || d)) {
      g = null, f = null, u = null, e("edit-tool").value = "select";
      try {
        const C = N ? K.nodes() : Ge(i.components, i.manualGroups), T = N ? m : new Set(C.filter((U) => U.members.some((Q) => m.has(Q))).map((U) => U.id)), { moves: R, rounded: W } = Zo(C, T, x, b);
        N ? Ae(R) : i.moveMany(R.flatMap((U) => C.find((Q) => Q.id === U.id).members.map((Q) => ({ id: Q, dx: U.dx, dy: U.dy })))), Z(), X(`${m.size} ${N ? "labels" : "components"} arranged.${W ? " Centers or gaps rounded to the " + b + "-unit pin grid." : ""}${N ? "" : " Detached connections remain flywires."}`);
      } catch (C) {
        Z(), X(C.message, { severity: "error" });
      }
    }
  }
  async function q() {
    if (!i || d || N) return;
    const x = w;
    d = !0, y(), X("Auto-routing remaining connections…");
    try {
      if (await i.autoRoute(() => x !== w), x === w) {
        g = null, d = !1, Z();
        const C = i.airwires().length;
        X(C ? "Auto-routing finished: " + C + " connection(s) remain unrouted." : "Auto-routing complete.", { severity: C ? "warning" : "info" });
      }
    } catch (C) {
      x === w && (d = !1, Z(), X(C.message, { severity: "error" }));
    }
  }
  return {
    mount(x, C, T, R, W, { reset: U = !1, scope: Q = "" } = {}) {
      w++, d = !1, $ = "", Y = new Map(T.components.filter((z) => z.block).map((z) => [z.name, z.instanceId])), l = x, g = null, f = null, u = null, p = null, m.clear(), A = /* @__PURE__ */ new Map();
      for (const z of l.querySelectorAll('g[id^="cell_"]')) {
        const ne = z.getCTM().inverse();
        A.set(z.id.slice(5), { children: [...z.childNodes].map((de) => de.cloneNode(!0)), labels: [...z.querySelectorAll("text")].map((de) => {
          const xe = new DOMPoint(+de.getAttribute("x") || 0, +de.getAttribute("y") || 0).matrixTransform(ne.multiply(de.getCTM()));
          return { node: de.cloneNode(!0), x: xe.x, y: xe.y };
        }) });
      }
      if (b = W.gridSize || 0, k = new Map(Object.values(T.nodes).map((z) => [z.bit, z.name])), !C || !b) {
        i = null, N = !1, o = !1, Ee();
        return;
      }
      const te = kt(l, C, T, R), B = te.segments;
      Ne = new Map(te.components.map((z) => [z.id, z])), !Y.size && e("edit-tool").value === "symbol" && (e("edit-tool").value = "select"), i = new yt(te, { step: b, segments: B }), h = $e(Q, T.topology.signature, W), !U && _.has(h) && (Xt(l, _.get(h).labelOverrides), i.restore(bt({ ...te, segments: B }, _.get(h), b))), N = e("label-edit").getAttribute("aria-pressed") === "true", o = N || e("interactive").getAttribute("aria-pressed") === "true", o || !U && _.has(h) ? Z() : Ee();
    },
    invalidate() {
      ve.reset(), se.length = oe.length = 0, $ = "", Y.clear(), S = null, M = null, L = null, e("label-dialog").open && e("label-dialog").close(), i && !d && _.set(h, i.snapshot()), w++, d = !1, i = null, l = null, g = null, f = null, u = null, p = null, m.clear(), Ee();
    },
    snapshotSheets() {
      return i && !d && _.set(h, i.snapshot()), [..._].map(([x, C]) => {
        const [T, R, W] = JSON.parse(x);
        return { scope: T, topology: R, settings: W, snapshot: structuredClone(C), ...J.has(x) ? { templateSource: J.get(x) } : {} };
      });
    },
    restoreSheets(x) {
      J = new Map(x.filter((C) => C.templateSource).map((C) => [$e(C.scope, C.topology, C.settings), C.templateSource])), _ = new Map(x.map((C) => [$e(C.scope, C.topology, C.settings), structuredClone(C.snapshot)]));
    },
    clearSheets() {
      _.clear(), J.clear();
    },
    saveTemplateSheet(x) {
      const C = $e(x.scope, x.topology, x.settings);
      _.set(C, structuredClone(x.snapshot)), J.set(C, x.templateSource);
    },
    setMode: me,
    rescaleHandles: ve.rescale,
    labels: () => i?.labelOverrides || [],
    changeFont(x) {
      if (!i) return;
      const [C, T, R] = JSON.parse(h), W = $e(C, T, x);
      if (W !== h) {
        _.set(h, i.snapshot());
        for (const [U, Q] of [..._]) {
          const [te, B, z] = JSON.parse(U);
          if (JSON.stringify(z) !== JSON.stringify(R)) continue;
          const ne = $e(te, B, x);
          J.has(U) && J.set(ne, J.get(U)), J.delete(U), _.delete(U), _.set(ne, Q);
        }
        h = W;
      }
    },
    clear() {
      i && !N && (i.clear(), g = null, Z(), X("Wiring cleared. Connections remain as flywires."));
    },
    autoRoute: q,
    chooseTool: E,
    arrange: H,
    toggleGroup: fe,
    toggleLayoutBrush: De,
    layoutBrushActive: () => !!$,
    labelEditing: () => N,
    resetLabelDisplay: () => K.reset(),
    placeLabels: () => l && i ? K.layout(l, i.components, i.labelOverrides, o && N, m) : null,
    undo: () => je(!1),
    redo: () => je(!0),
    complete() {
      return !i || !d && i.airwires().length === 0;
    },
    working() {
      return d;
    },
    stats: ie,
    canEdit() {
      return !!i;
    },
    refreshControls: Ee,
    refreshColors() {
      if (l) {
        for (const x of l.querySelectorAll("[data-air-net]")) x.setAttribute("stroke", ee(+x.dataset.airNet));
        for (const x of l.querySelectorAll("[data-editor-bit]")) x.setAttribute("stroke", ee(+x.dataset.editorBit));
      }
    },
    cleanExport(x) {
      for (const C of x.querySelectorAll("[data-block-active]")) C.removeAttribute("data-block-active");
      for (const C of x.querySelectorAll("[data-view-hidden]")) C.remove();
      for (const C of x.querySelectorAll("[data-segment-index],[data-source-ref],[data-view-anchor],[data-original-arrow]"))
        C.removeAttribute("data-segment-index"), C.removeAttribute("data-source-ref"), C.removeAttribute("data-view-anchor"), C.removeAttribute("data-original-arrow");
      for (const C of x.querySelectorAll("[data-brush-dimmed]"))
        C.style.removeProperty("opacity"), C.removeAttribute("data-brush-dimmed");
      for (const C of x.querySelectorAll("[data-label-id]")) C.removeAttribute("data-label-id");
      for (const C of x.querySelectorAll("[data-editor-overlay],[data-route-preview]")) C.remove();
      for (const C of x.querySelectorAll("[data-editor-component]"))
        C.removeAttribute("data-editor-component"), C.style.removeProperty("opacity");
    }
  };
}
function bn(t, e) {
  const n = /* @__PURE__ */ new Map(), s = (r, a, c) => {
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
    for (const [i, l] of Object.entries(r.terminals)) s(a, "n:" + l, "pin:" + i);
    for (const [i, l] of (r.controlSources || []).entries()) s(a, "c:" + l, "control:" + i);
    for (const [i, l] of (r.coupledInductors || []).entries()) s(a, "c:" + l, "coupled:" + i);
    let c = 0;
    for (const i of (r.value || "").matchAll(/\b(V|I|Ix)\s*\(([^()]+)\)/gi)) {
      const l = i[1].toLowerCase();
      for (const [o, d] of i[2].split(",").map((g) => g.trim()).entries()) s(a, (l === "v" ? "n:" : "c:") + d, "expression:" + l + ":" + c + ":" + o);
      c++;
    }
  }
  return n;
}
function br(t, e, n, s) {
  if (t.size !== e.size) return null;
  const r = [...t.values(), ...e.values()];
  let a = new Map(r.map((p) => [p, p.label]));
  for (let p = 0; p < r.length; p++) {
    if (performance.now() > s.deadline) throw Error("Structure matching exceeded its search budget; no layout was changed.");
    const m = new Array(r.length);
    for (let k = 0; k < r.length; k++) {
      const _ = r[k], A = k < t.size ? t : e;
      m[k] = JSON.stringify([a.get(_), _.edges.map(([N, M]) => [M, a.get(A.get(N))]).sort((N, M) => JSON.stringify(N).localeCompare(JSON.stringify(M)))]);
    }
    const w = new Map([...new Set(m)].sort().map((k, _) => [k, _])), h = new Map(r.map((k, _) => [k, w.get(m[_])])), b = new Set(a.values()).size;
    if (a = h, w.size === b) break;
  }
  const c = (p) => {
    const m = /* @__PURE__ */ new Map();
    for (const [w, h] of p) {
      const b = a.get(h);
      m.has(b) || m.set(b, []), m.get(b).push(w);
    }
    return m;
  }, i = c(t), l = c(e);
  if ([...i].some(([p, m]) => m.length !== l.get(p)?.length)) return null;
  const o = /* @__PURE__ */ new Map(), d = /* @__PURE__ */ new Set(), g = (p, m, w) => p.get(m).edges.filter(([h]) => h === w).map(([, h]) => h).sort().join("|"), f = (p, m) => {
    if (g(t, p, p) !== g(e, m, m)) return !1;
    for (const [w, h] of o) if (g(t, p, w) !== g(e, m, h)) return !1;
    return n(t.get(p), e.get(m));
  };
  function u() {
    if (--s.states < 0 || performance.now() > s.deadline) throw Error("Structure matching exceeded its search budget; no layout was changed.");
    if (o.size === t.size) return !0;
    let p, m;
    for (const [h, b] of t) {
      if (o.has(h)) continue;
      const k = l.get(a.get(b)).filter((_) => !d.has(_) && f(h, _));
      if (!k.length) return !1;
      if ((!m || k.length < m.length) && (p = h, m = k, k.length === 1))
        break;
    }
    const w = (h) => h.split("/").at(-1);
    m.sort((h, b) => (w(b) === w(p)) - (w(h) === w(p)) || h.localeCompare(b));
    for (const h of m) {
      if (o.set(p, h), d.add(h), u()) return !0;
      o.delete(p), d.delete(h);
    }
    return !1;
  }
  return u() ? o : null;
}
function yr(t, e, n, { maxStates: s = 5e4, timeout: r = 1500 } = {}) {
  if (!e || !n || e === n || !t.contexts[e] || !t.contexts[n]) throw Error("Choose two different subcircuit blocks.");
  const a = new Set(t.ir.globals.map((p) => Ct([], p))), c = { states: s, deadline: performance.now() + r }, i = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map(), o = (p) => (l.has(p) || l.set(p, Xe(t, { focus: p })), l.get(p)), d = (p, m) => {
    const w = JSON.stringify([p, m]);
    if (i.has(w)) return i.get(w);
    const h = o(p), b = o(m), k = bn(h, a), _ = bn(b, a), A = br(k, _, (N, M) => N.kind !== "cell" || !N.component.block || !!d(N.component.instanceId, M.component.instanceId), c);
    return i.set(w, A), A;
  };
  if (!d(e, n)) throw Error("Subcircuit structures differ; no layout was changed.");
  const f = [];
  function u(p, m) {
    const w = o(p), h = o(m), b = i.get(JSON.stringify([p, m])), k = /* @__PURE__ */ new Map(), _ = /* @__PURE__ */ new Map();
    for (const [A, N] of b) A.startsWith("c:") ? k.set(A.slice(2), N.slice(2)) : _.set(w.nodes[A.slice(2)].bit, h.nodes[N.slice(2)].bit);
    f.push({ source: p, target: m, sourceCircuit: w, targetCircuit: h, components: k, bits: _ });
    for (const A of w.components.filter((N) => N.block)) u(A.instanceId, h.components.find((N) => N.name === k.get(A.name)).instanceId);
  }
  return u(e, n), { ...f[0], instances: f };
}
function wr(t, e, n, { targetLabels: s = /* @__PURE__ */ new Map(), targetOverrides: r = [] } = {}) {
  const a = new Map(n.components), c = new Map(e.components.map((o) => [o.id, o])), i = new Map(r.map((o) => [o.id, o]));
  for (const o of t.components.filter((d) => d.decoration)) {
    const d = n.bits.get(o.ports[0]?.bit), g = e.components.find((f) => f.decoration && f.ports[0]?.bit === d);
    if (!g) throw Error("Template and target ground symbols differ.");
    a.set(o.id, g.id);
  }
  const l = t.components.map((o) => {
    const d = a.get(o.id), g = c.get(d);
    if (!g) throw Error("Template and target symbols differ.");
    const f = Hn(o, g);
    if (!f) throw Error("Subcircuits are topologically identical, but target symbol geometry cannot fit the template: " + d + ". No layout was changed.");
    return { ...f, ports: o.ports.map((u) => ({ ...u, bit: n.bits.get(u.bit) })) };
  });
  return xr(l, t, n, a, i, s, e);
}
function Hn(t, e) {
  if (t.ports.length !== e.ports.length) return null;
  if (t.blockShape)
    try {
      e = Lt(e, t);
    } catch {
      return null;
    }
  const n = [t.editorMatrix || [1, 0, 0, 1, 0, 0], ...[1, -1].flatMap((c) => [1, -1].flatMap((i) => [[c, 0, 0, i, c < 0 ? e.width : 0, i < 0 ? e.height : 0], [0, c, i, 0, i < 0 ? e.height : 0, c < 0 ? e.width : 0]]))], s = { NORTH: [0, -1], SOUTH: [0, 1], WEST: [-1, 0], EAST: [1, 0] }, r = (c, i) => Math.abs(c - i) < 1e-3, a = n.find((c) => {
    const i = [[0, 0], [e.width, 0], [0, e.height], [e.width, e.height]].map(([l, o]) => [c[0] * l + c[2] * o + c[4], c[1] * l + c[3] * o + c[5]]);
    return !r(Math.min(...i.map((l) => l[0])), 0) || !r(Math.min(...i.map((l) => l[1])), 0) || !r(Math.max(...i.map((l) => l[0])), t.width) || !r(Math.max(...i.map((l) => l[1])), t.height) ? !1 : t.ports.every((l) => {
      const o = e.ports.find((p) => p.pin === l.pin);
      if (!o) return !1;
      const [d, g] = s[o.side], [f, u] = s[l.side];
      return r(t.x + c[0] * (o.x - e.x) + c[2] * (o.y - e.y) + c[4], l.x) && r(t.y + c[1] * (o.x - e.x) + c[3] * (o.y - e.y) + c[5], l.y) && c[0] * d + c[2] * g === f && c[1] * d + c[3] * g === u;
    });
  });
  return a ? { ...e, x: t.x, y: t.y, width: t.width, height: t.height, ports: t.ports.map((c) => ({ ...c, bit: e.ports.find((i) => i.pin === c.pin).bit })), ...!a.every((c, i) => c === [1, 0, 0, 1, 0, 0][i]) || t.editorMatrix ? { editorMatrix: a } : {} } : null;
}
function xr(t, e, n, s, r, a, c) {
  const i = { components: t, segments: e.segments.map((l) => ({ ...l, bit: n.bits.get(l.bit), a: { ...l.a }, b: { ...l.b } })) };
  return e.manualGroups?.length && (i.manualGroups = e.manualGroups.map((l) => ({ ...l, members: l.members.map((o) => s.get(o)) }))), e.labelOverrides?.length && (i.labelOverrides = e.labelOverrides.flatMap((l) => {
    const o = s.get(l.owner);
    if (!o) return [];
    const d = Rt(o, l.index), g = r.get(d), f = g?.text ?? a.get(d);
    if (f === void 0) throw Error("Template and target label slots differ.");
    return [{ ...l, id: d, owner: o, text: f, automatic: g ? !!g.automatic : !0, orientation: [...l.orientation] }];
  })), bt(c, i, 4);
}
const $t = 4, St = "http://www.w3.org/2000/svg";
function Nt(t, e, n = !0, s = null) {
  let r = t.querySelector("defs[data-coordinate-grid]"), a = t.querySelector("rect[data-coordinate-grid]");
  if (!r) {
    r = document.createElementNS(St, "defs"), r.dataset.coordinateGrid = "true";
    const u = document.createElementNS(St, "pattern");
    u.id = "spice-coordinate-grid", u.setAttribute("patternUnits", "userSpaceOnUse");
    const p = document.createElementNS(St, "path");
    p.setAttribute("fill", "none"), p.setAttribute("stroke", "#737b83"), p.setAttribute("stroke-opacity", ".38"), p.setAttribute("stroke-width", ".55"), p.setAttribute("vector-effect", "non-scaling-stroke"), u.append(p), r.append(u), a = document.createElementNS(St, "rect"), a.dataset.coordinateGrid = "true", a.setAttribute("fill", "url(#spice-coordinate-grid)"), a.setAttribute("stroke", "none"), a.setAttribute("pointer-events", "none"), t.prepend(a), t.prepend(r);
  }
  const c = r.firstElementChild, i = e || 8;
  c.setAttribute("width", i), c.setAttribute("height", i), c.firstElementChild.setAttribute("d", `M${i},0 H0 V${i}`), a.setAttribute("visibility", n && e ? "visible" : "hidden");
  let l = c.querySelector("[data-minor-grid]");
  l || (l = c.firstElementChild.cloneNode(), l.setAttribute("data-minor-grid", "true"), l.setAttribute("stroke-opacity", ".16"), c.append(l));
  const o = [];
  for (let u = $t; u < i; u += $t) o.push(`M${u},0 V${i} M0,${u} H${i}`);
  l.setAttribute("d", o.join(" ")), t.dataset.displayGridStep = String(i);
  let d = s;
  const g = t.closest(".spice-preview"), f = t.isConnected && g ? t.getScreenCTM() : null;
  if (f) {
    const u = g.getBoundingClientRect(), p = f.inverse(), m = [[u.left - 1, u.top - 1], [u.right + 1, u.top - 1], [u.right + 1, u.bottom + 1], [u.left - 1, u.bottom + 1]].map(([b, k]) => new DOMPoint(b, k).matrixTransform(p)), w = Math.min(...m.map((b) => b.x)), h = Math.min(...m.map((b) => b.y));
    d = { x: w, y: h, w: Math.max(...m.map((b) => b.x)) - w, h: Math.max(...m.map((b) => b.y)) - h };
  }
  if (!d) {
    const u = t.getAttribute("viewBox").split(/[ ,]+/).map(Number);
    d = { x: u[0], y: u[1], w: u[2], h: u[3] };
  }
  for (const [u, p] of Object.entries({ x: d.x, y: d.y, width: d.w, height: d.h })) a.setAttribute(u, p);
}
const vr = `<svg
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
  <circle cx="6" cy="19" r="3" />
  <path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15" />
  <circle cx="18" cy="5" r="3" />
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
  <path d="M21 21H8a2 2 0 0 1-1.42-.587l-3.994-3.999a2 2 0 0 1 0-2.828l10-10a2 2 0 0 1 2.829 0l5.999 6a2 2 0 0 1 0 2.828L12.834 21" />
  <path d="m5.082 11.09 8.828 8.828" />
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
  <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
  <path d="M21 3v5h-5" />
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
  <path d="m17 3-5 5-5-5h10" />
  <path d="m17 21-5-5-5 5h10" />
  <path d="M4 12H2" />
  <path d="M10 12H8" />
  <path d="M16 12h-2" />
  <path d="M22 12h-2" />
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
  <path d="m3 7 5 5-5 5V7" />
  <path d="m21 7-5 5 5 5V7" />
  <path d="M12 20v2" />
  <path d="M12 14v2" />
  <path d="M12 8v2" />
  <path d="M12 2v2" />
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
  <circle cx="11" cy="11" r="8" />
  <line x1="21" x2="16.65" y1="21" y2="16.65" />
  <line x1="11" x2="11" y1="8" y2="14" />
  <line x1="8" x2="14" y1="11" y2="11" />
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
  <circle cx="11" cy="11" r="8" />
  <line x1="21" x2="16.65" y1="21" y2="16.65" />
  <line x1="8" x2="14" y1="11" y2="11" />
</svg>
`, Mr = `<svg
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
  <path d="M9 14 4 9l5-5" />
  <path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11" />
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
  <path d="m15 14 5-5-5-5" />
  <path d="M20 9H9.5A5.5 5.5 0 0 0 4 14.5A5.5 5.5 0 0 0 9.5 20H13" />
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
  <path d="m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72" />
  <path d="m14 7 3 3" />
  <path d="M5 6v4" />
  <path d="M19 14v4" />
  <path d="M10 2v2" />
  <path d="M7 8H3" />
  <path d="M21 16h-4" />
  <path d="M11 3H9" />
</svg>
`, Ut = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-pin"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg>
`, Lr = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-expand"><path d="m15 15 6 6"/><path d="m15 9 6-6"/><path d="M21 16v5h-5"/><path d="M21 8V3h-5"/><path d="M3 16v5h5"/><path d="m3 21 6-6"/><path d="M3 8V3h5"/><path d="M9 9 3 3"/></svg>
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
  <path d="m15 15 6 6m-6-6v4.8m0-4.8h4.8" />
  <path d="M9 19.8V15m0 0H4.2M9 15l-6 6" />
  <path d="M15 4.2V9m0 0h4.8M15 9l6-6" />
  <path d="M9 4.2V9m0 0H4.2M9 9 3 3" />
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
  <rect width="18" height="18" x="3" y="3" rx="2" />
  <path d="M9 3v18" />
  <path d="M9 15h12" />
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
  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
  <polyline points="7 10 12 15 17 10" />
  <line x1="12" x2="12" y1="15" y2="3" />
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
  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
  <polyline points="17 8 12 3 7 8" />
  <line x1="12" x2="12" y1="3" y2="15" />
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
  <path d="M4.037 4.688a.495.495 0 0 1 .651-.651l16 6.5a.5.5 0 0 1-.063.947l-6.124 1.58a2 2 0 0 0-1.438 1.435l-1.579 6.126a.5.5 0 0 1-.947.063z" />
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
  <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
  <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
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
  <rect width="6" height="14" x="6" y="5" rx="2" />
  <rect width="6" height="10" x="16" y="7" rx="2" />
  <path d="M2 2v20" />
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
  <rect width="6" height="14" x="2" y="5" rx="2" />
  <rect width="6" height="10" x="16" y="7" rx="2" />
  <path d="M12 2v20" />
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
  <rect width="6" height="14" x="2" y="5" rx="2" />
  <rect width="6" height="10" x="12" y="7" rx="2" />
  <path d="M22 2v20" />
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
  <rect width="14" height="6" x="5" y="16" rx="2" />
  <rect width="10" height="6" x="7" y="6" rx="2" />
  <path d="M2 2h20" />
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
  <rect width="14" height="6" x="5" y="16" rx="2" />
  <rect width="10" height="6" x="7" y="2" rx="2" />
  <path d="M2 12h20" />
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
  <rect width="14" height="6" x="5" y="12" rx="2" />
  <rect width="10" height="6" x="7" y="2" rx="2" />
  <path d="M2 22h20" />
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
  <rect width="6" height="14" x="3" y="5" rx="2" />
  <rect width="6" height="10" x="15" y="7" rx="2" />
  <path d="M3 2v20" />
  <path d="M21 2v20" />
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
  <rect width="14" height="6" x="5" y="15" rx="2" />
  <rect width="10" height="6" x="7" y="3" rx="2" />
  <path d="M2 21h20" />
  <path d="M2 3h20" />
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
  <path d="M3 7V5c0-1.1.9-2 2-2h2" />
  <path d="M17 3h2c1.1 0 2 .9 2 2v2" />
  <path d="M21 17v2c0 1.1-.9 2-2 2h-2" />
  <path d="M7 21H5c-1.1 0-2-.9-2-2v-2" />
  <rect width="7" height="5" x="7" y="7" rx="1" />
  <rect width="7" height="5" x="10" y="12" rx="1" />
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
  <path d="m14.622 17.897-10.68-2.913" />
  <path d="M18.376 2.622a1 1 0 1 1 3.002 3.002L17.36 9.643a.5.5 0 0 0 0 .707l.944.944a2.41 2.41 0 0 1 0 3.408l-.944.944a.5.5 0 0 1-.707 0L8.354 7.348a.5.5 0 0 1 0-.707l.944-.944a2.41 2.41 0 0 1 3.408 0l.944.944a.5.5 0 0 0 .707 0z" />
  <path d="M9 8c-1.804 2.71-3.97 3.46-6.583 3.948a.507.507 0 0 0-.302.819l7.32 8.883a1 1 0 0 0 1.185.204C12.735 20.405 16 16.792 16 15" />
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
  <path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
  <path d="M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z" />
</svg>
`, Jr = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <path d="M12 12v5.5a1 1 0 01-7 0V10"/>
  <path d="M17 21v-2a1 1 0 01-1-1v-2"/>
  <path d="M19 13.343V6.5a3.5 3.5 0 00-6.997-.154"/>
  <path d="M19 19h-2"/>
  <path d="m2 2 20 20"/>
  <path d="M20 14a2 2 0 012 2v.343"/>
  <path d="M3 5h2"/>
  <path d="M8 8a2 2 0 01-2 2H4a2 2 0 01-2-2V6a1 1 0 011-1V3"/>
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
  <path d="M13 7 8.7 2.7a2.41 2.41 0 0 0-3.4 0L2.7 5.3a2.41 2.41 0 0 0 0 3.4L7 13" />
  <path d="m8 6 2-2" />
  <path d="m18 16 2-2" />
  <path d="m17 11 4.3 4.3c.94.94.94 2.46 0 3.4l-2.6 2.6c-.94.94-2.46.94-3.4 0L11 17" />
  <path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" />
  <path d="m15 5 4 4" />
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
  <polyline points="4 7 4 4 20 4 20 7" />
  <line x1="9" x2="15" y1="20" y2="20" />
  <line x1="12" x2="12" y1="4" y2="20" />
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
  <path d="m3 15 4-8 4 8" />
  <path d="M4 13h6" />
  <circle cx="18" cy="12" r="3" />
  <path d="M21 9v6" />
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
  <path d="M3 6h18" />
  <path d="M7 12h10" />
  <path d="M10 18h4" />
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
  <path d="M3 6h18" />
  <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
  <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
  <line x1="10" x2="10" y1="11" y2="17" />
  <line x1="14" x2="14" y1="11" y2="17" />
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
  <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
  <path d="M3 3v5h5" />
</svg>
`;
function si(t) {
  const e = { select: Ur, box: jr, move: vr, route: Er, erase: Sr, rotate: Nr, "mirror-x": kr, "mirror-y": _r }, n = { left: Gr, right: Qr, top: zr, bottom: qr, "center-x": Fr, "center-y": Hr, "space-x": Wr, "space-y": Xr }, s = { "zoom-in": Cr, "zoom-out": Ar, fit: Mr, "wire-undo": Or, "wire-redo": Tr, "auto-route": Ir, "pin-editor": Ut, "pin-info": Ut, "pin-details": Ut, fullscreen: Lr, "exit-fullscreen": Rr, "reset-windows": Pr, "open-download": Dr, upload: Br }, r = (l, o) => {
    if (!l) return;
    const d = l.title || l.getAttribute("aria-label") || l.textContent;
    l.setAttribute("aria-label", d), l.title = d, l.innerHTML = o, l.firstElementChild.setAttribute("aria-hidden", "true"), l.firstElementChild.setAttribute("focusable", "false"), l.classList.add("spice-icon-button");
  };
  r(t.querySelector("#spice-copy"), Vr), r(t.querySelector("#spice-label-delete"), ri), r(t.querySelector("#spice-label-reset-all"), ii);
  for (const l of t.querySelectorAll("[data-text-icon]"))
    l.innerHTML = { font: ti, size: ni, verbosity: oi }[l.dataset.textIcon], l.setAttribute("aria-hidden", "true");
  r(t.querySelector("#spice-label-edit"), $r), r(t.querySelector("#spice-group"), Kr), r(t.querySelector("#spice-block-edit"), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="16" rx="2"/><path d="M2 8h3M2 16h3M19 8h3M19 16h3M9 14l6-6M11 8h4v4"/></svg>'), r(t.querySelector("#spice-layout-brush"), Yr), r(t.querySelector("#spice-interactive"), Zr), r(t.querySelector("#spice-flywire"), Jr);
  const a = t.querySelector("#spice-generate");
  r(a, ei), a.setAttribute("aria-label", "Generate schematic"), a.classList.remove("spice-icon-button"), a.classList.add("spice-generate-button");
  const c = a.querySelector("svg");
  Object.assign(c.style, { width: "1em", height: "1em", color: "#fff", stroke: "#fff" });
  for (const l of c.querySelectorAll("path")) Object.assign(l.style, { stroke: "#fff", fill: "none" });
  const i = document.createElement("span");
  i.textContent = "Generate", a.prepend(i);
  for (const [l, o] of Object.entries(n)) r(t.querySelector(`[data-editor-arrange="${l}"]`), o);
  for (const [l, o] of Object.entries(e)) r(t.querySelector(`[data-editor-mode="${l}"]`), o);
  for (const [l, o] of Object.entries(s)) r(t.querySelector("#spice-" + l), o);
}
function ai(t) {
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
var jt = {};
const li = {}, ci = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: li
}, Symbol.toStringTag, { value: "Module" })), di = /* @__PURE__ */ ai(ci);
var yn;
function ui() {
  return yn || (yn = 1, (function(t) {
    (function(e) {
      e.parser = function(E, y) {
        return new s(E, y);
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
      function s(E, y) {
        if (!(this instanceof s))
          return new s(E, y);
        var D = this;
        a(D), D.q = D.c = "", D.bufferCheckPosition = e.MAX_BUFFER_LENGTH, D.encoding = null, D.opt = y || {}, D.opt.lowercase = D.opt.lowercase || D.opt.lowercasetags, D.looseCase = D.opt.lowercase ? "toLowerCase" : "toUpperCase", D.opt.maxEntityCount = D.opt.maxEntityCount || 512, D.opt.maxEntityDepth = D.opt.maxEntityDepth || 4, D.entityCount = D.entityDepth = 0, D.tags = [], D.closed = D.closedRoot = D.sawRoot = !1, D.tag = D.error = null, D.strict = !!E, D.noscript = !!(E || D.opt.noscript), D.state = v.BEGIN, D.strictEntities = D.opt.strictEntities, D.ENTITIES = D.strictEntities ? Object.create(e.XML_ENTITIES) : Object.create(e.ENTITIES), D.attribList = [], D.opt.xmlns && (D.ns = Object.create(w)), D.opt.unquotedAttributeValues === void 0 && (D.opt.unquotedAttributeValues = !E), D.trackPosition = D.opt.position !== !1, D.trackPosition && (D.position = D.line = D.column = 0), K(D, "onready");
      }
      Object.create || (Object.create = function(E) {
        function y() {
        }
        y.prototype = E;
        var D = new y();
        return D;
      }), Object.keys || (Object.keys = function(E) {
        var y = [];
        for (var D in E) E.hasOwnProperty(D) && y.push(D);
        return y;
      });
      function r(E) {
        for (var y = Math.max(e.MAX_BUFFER_LENGTH, 10), D = 0, I = 0, re = n.length; I < re; I++) {
          var Z = E[n[I]].length;
          if (Z > y)
            switch (n[I]) {
              case "textNode":
                ee(E);
                break;
              case "cdata":
                F(E, "oncdata", E.cdata), E.cdata = "";
                break;
              case "script":
                F(E, "onscript", E.script), E.script = "";
                break;
              default:
                ie(E, "Max buffer length exceeded: " + n[I]);
            }
          D = Math.max(D, Z);
        }
        var he = e.MAX_BUFFER_LENGTH - D;
        E.bufferCheckPosition = he + E.position;
      }
      function a(E) {
        for (var y = 0, D = n.length; y < D; y++)
          E[n[y]] = "";
      }
      function c(E) {
        ee(E), E.cdata !== "" && (F(E, "oncdata", E.cdata), E.cdata = ""), E.script !== "" && (F(E, "onscript", E.script), E.script = "");
      }
      s.prototype = {
        end: function() {
          se(this);
        },
        write: wt,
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
      var i;
      try {
        i = di.Stream;
      } catch {
        i = function() {
        };
      }
      i || (i = function() {
      });
      var l = e.EVENTS.filter(function(E) {
        return E !== "error" && E !== "end";
      });
      function o(E, y) {
        return new g(E, y);
      }
      function d(E, y) {
        if (E.length >= 2) {
          if (E[0] === 255 && E[1] === 254)
            return "utf-16le";
          if (E[0] === 254 && E[1] === 255)
            return "utf-16be";
        }
        return E.length >= 3 && E[0] === 239 && E[1] === 187 && E[2] === 191 ? "utf8" : E.length >= 4 ? E[0] === 60 && E[1] === 0 && E[2] === 63 && E[3] === 0 ? "utf-16le" : E[0] === 0 && E[1] === 60 && E[2] === 0 && E[3] === 63 ? "utf-16be" : "utf8" : y ? "utf8" : null;
      }
      function g(E, y) {
        if (!(this instanceof g))
          return new g(E, y);
        i.apply(this), this._parser = new s(E, y), this.writable = !0, this.readable = !0;
        var D = this;
        this._parser.onend = function() {
          D.emit("end");
        }, this._parser.onerror = function(I) {
          D.emit("error", I), D._parser.error = null;
        }, this._decoder = null, this._decoderBuffer = null, l.forEach(function(I) {
          Object.defineProperty(D, "on" + I, {
            get: function() {
              return D._parser["on" + I];
            },
            set: function(re) {
              if (!re)
                return D.removeAllListeners(I), D._parser["on" + I] = re, re;
              D.on(I, re);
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
      }), g.prototype._decodeBuffer = function(E, y) {
        if (this._decoderBuffer && (E = Buffer.concat([this._decoderBuffer, E]), this._decoderBuffer = null), !this._decoder) {
          var D = d(E, y);
          if (!D)
            return this._decoderBuffer = E, "";
          this._parser.encoding = D, this._decoder = new TextDecoder(D);
        }
        return this._decoder.decode(E, { stream: !y });
      }, g.prototype.write = function(E) {
        if (typeof Buffer == "function" && typeof Buffer.isBuffer == "function" && Buffer.isBuffer(E))
          E = this._decodeBuffer(E, !1);
        else if (this._decoderBuffer) {
          var y = this._decodeBuffer(Buffer.alloc(0), !0);
          y && (this._parser.write(y), this.emit("data", y));
        }
        return this._parser.write(E.toString()), this.emit("data", E), !0;
      }, g.prototype.end = function(E) {
        if (E && E.length && this.write(E), this._decoderBuffer) {
          var y = this._decodeBuffer(Buffer.alloc(0), !0);
          y && (this._parser.write(y), this.emit("data", y));
        } else if (this._decoder) {
          var D = this._decoder.decode();
          D && (this._parser.write(D), this.emit("data", D));
        }
        return this._parser.end(), !0;
      }, g.prototype.on = function(E, y) {
        var D = this;
        return !D._parser["on" + E] && l.indexOf(E) !== -1 && (D._parser["on" + E] = function() {
          var I = arguments.length === 1 ? [arguments[0]] : Array.apply(null, arguments);
          I.splice(0, 0, E), D.emit.apply(D, I);
        }), i.prototype.on.call(D, E, y);
      };
      var f = /^\[CDATA\[$/i, u = /^DOCTYPE$/i, p = "http://www.w3.org/XML/1998/namespace", m = "http://www.w3.org/2000/xmlns/", w = { xml: p, xmlns: m }, h = /[:_A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD]/, b = /[:_A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\u00B7\u0300-\u036F\u203F-\u2040.\d-]/, k = /[#:_A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD]/, _ = /[#:_A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\u00B7\u0300-\u036F\u203F-\u2040.\d-]/;
      function A(E) {
        return E === " " || E === `
` || E === "\r" || E === "	";
      }
      function N(E) {
        return E === '"' || E === "'";
      }
      function M(E) {
        return E === ">" || A(E);
      }
      function L(E, y) {
        return E.test(y);
      }
      function S(E, y) {
        return !L(E, y);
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
        var y = e.ENTITIES[E], D = typeof y == "number" ? String.fromCharCode(y) : y;
        e.ENTITIES[E] = D;
      });
      for (var V in e.STATE)
        e.STATE[e.STATE[V]] = V;
      v = e.STATE;
      function K(E, y, D) {
        E[y] && E[y](D);
      }
      function $(E) {
        var y = E && E.match(/(?:^|\s)encoding\s*=\s*(['"])([^'"]+)\1/i);
        return y ? y[2] : null;
      }
      function Y(E) {
        return E ? E.toLowerCase().replace(/[^a-z0-9]/g, "") : null;
      }
      function J(E, y) {
        const D = Y(E), I = Y(y);
        return !D || !I ? !0 : I === "utf16" ? D === "utf16le" || D === "utf16be" : D === I;
      }
      function P(E, y) {
        if (!(!E.strict || !E.encoding || !y || y.name !== "xml")) {
          var D = $(y.body);
          D && !J(E.encoding, D) && oe(
            E,
            "XML declaration encoding " + D + " does not match detected stream encoding " + E.encoding.toUpperCase()
          );
        }
      }
      function F(E, y, D) {
        E.textNode && ee(E), K(E, y, D);
      }
      function ee(E) {
        E.textNode = X(E.opt, E.textNode), E.textNode && K(E, "ontext", E.textNode), E.textNode = "";
      }
      function X(E, y) {
        return E.trim && (y = y.trim()), E.normalize && (y = y.replace(/\s+/g, " ")), y;
      }
      function ie(E, y) {
        return ee(E), E.trackPosition && (y += `
Line: ` + E.line + `
Column: ` + E.column + `
Char: ` + E.c), y = new Error(y), E.error = y, K(E, "onerror", y), E;
      }
      function se(E) {
        return E.sawRoot && !E.closedRoot && oe(E, "Unclosed root tag"), E.state !== v.BEGIN && E.state !== v.BEGIN_WHITESPACE && E.state !== v.TEXT && ie(E, "Unexpected end"), ee(E), E.c = "", E.closed = !0, K(E, "onend"), s.call(E, E.strict, E.opt), E;
      }
      function oe(E, y) {
        if (typeof E != "object" || !(E instanceof s))
          throw new Error("bad call to strictFail");
        E.strict && ie(E, y);
      }
      function Ie(E) {
        E.strict || (E.tagName = E.tagName[E.looseCase]());
        var y = E.tags[E.tags.length - 1] || E, D = E.tag = { name: E.tagName, attributes: {} };
        E.opt.xmlns && (D.ns = y.ns), E.attribList.length = 0, F(E, "onopentagstart", D);
      }
      function Ne(E, y) {
        var D = E.indexOf(":"), I = D < 0 ? ["", E] : E.split(":"), re = I[0], Z = I[1];
        return y && E === "xmlns" && (re = "xmlns", Z = ""), { prefix: re, local: Z };
      }
      function ke(E) {
        if (E.strict || (E.attribName = E.attribName[E.looseCase]()), E.attribList.indexOf(E.attribName) !== -1 || E.tag.attributes.hasOwnProperty(E.attribName)) {
          E.attribName = E.attribValue = "";
          return;
        }
        if (E.opt.xmlns) {
          var y = Ne(E.attribName, !0), D = y.prefix, I = y.local;
          if (D === "xmlns")
            if (I === "xml" && E.attribValue !== p)
              oe(
                E,
                "xml: prefix must be bound to " + p + `
Actual: ` + E.attribValue
              );
            else if (I === "xmlns" && E.attribValue !== m)
              oe(
                E,
                "xmlns: prefix must be bound to " + m + `
Actual: ` + E.attribValue
              );
            else {
              var re = E.tag, Z = E.tags[E.tags.length - 1] || E;
              re.ns === Z.ns && (re.ns = Object.create(Z.ns)), re.ns[I] = E.attribValue;
            }
          E.attribList.push([E.attribName, E.attribValue]);
        } else
          E.tag.attributes[E.attribName] = E.attribValue, F(E, "onattribute", {
            name: E.attribName,
            value: E.attribValue
          });
        E.attribName = E.attribValue = "";
      }
      function ve(E, y) {
        if (E.opt.xmlns) {
          var D = E.tag, I = Ne(E.tagName);
          D.prefix = I.prefix, D.local = I.local, D.uri = D.ns[I.prefix] || "", D.prefix && !D.uri && (oe(
            E,
            "Unbound namespace prefix: " + JSON.stringify(E.tagName)
          ), D.uri = I.prefix);
          var re = E.tags[E.tags.length - 1] || E;
          D.ns && re.ns !== D.ns && Object.keys(D.ns).forEach(function(q) {
            F(E, "onopennamespace", {
              prefix: q,
              uri: D.ns[q]
            });
          });
          for (var Z = 0, he = E.attribList.length; Z < he; Z++) {
            var fe = E.attribList[Z], ae = fe[0], Ae = fe[1], ge = Ne(ae, !0), me = ge.prefix, je = ge.local, O = me === "" ? "" : D.ns[me] || "", H = {
              name: ae,
              value: Ae,
              prefix: me,
              local: je,
              uri: O
            };
            me && me !== "xmlns" && !O && (oe(
              E,
              "Unbound namespace prefix: " + JSON.stringify(me)
            ), H.uri = me), E.tag.attributes[ae] = H, F(E, "onattribute", H);
          }
          E.attribList.length = 0;
        }
        E.tag.isSelfClosing = !!y, E.sawRoot = !0, E.tags.push(E.tag), F(E, "onopentag", E.tag), y || (!E.noscript && E.tagName.toLowerCase() === "script" ? E.state = v.SCRIPT : E.state = v.TEXT, E.tag = null, E.tagName = ""), E.attribName = E.attribValue = "", E.attribList.length = 0;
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
        var y = E.tags.length, D = E.tagName;
        E.strict || (D = D[E.looseCase]());
        for (var I = D; y--; ) {
          var re = E.tags[y];
          if (re.name !== I)
            oe(E, "Unexpected close tag");
          else
            break;
        }
        if (y < 0) {
          oe(E, "Unmatched closing tag: " + E.tagName), E.textNode += "</" + E.tagName + ">", E.state = v.TEXT;
          return;
        }
        E.tagName = D;
        for (var Z = E.tags.length; Z-- > y; ) {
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
        y === 0 && (E.closedRoot = !0), E.tagName = E.attribValue = E.attribName = "", E.attribList.length = 0, E.state = v.TEXT;
      }
      function at(E) {
        var y = E.entity, D = y.toLowerCase(), I, re = "";
        return E.ENTITIES[y] ? E.ENTITIES[y] : E.ENTITIES[D] ? E.ENTITIES[D] : (y = D, y.charAt(0) === "#" && (y.charAt(1) === "x" ? (y = y.slice(2), I = parseInt(y, 16), re = I.toString(16)) : (y = y.slice(1), I = parseInt(y, 10), re = I.toString(10))), y = y.replace(/^0+/, ""), isNaN(I) || re.toLowerCase() !== y || I < 0 || I > 1114111 || !ze(I) ? (oe(E, "Invalid character entity"), "&" + E.entity + ";") : String.fromCodePoint(I));
      }
      function ze(E) {
        return E === 9 || E === 10 || E === 13 || E >= 32 && E <= 55295 || E >= 57344 && E <= 65533 || E >= 65536 && E <= 1114111;
      }
      function De(E, y) {
        y === "<" ? (E.state = v.OPEN_WAKA, E.startTagPosition = E.position) : A(y) || (oe(E, "Non-whitespace before first tag."), E.textNode = y, E.state = v.TEXT);
      }
      function _e(E, y) {
        var D = "";
        return y < E.length && (D = E.charAt(y)), D;
      }
      function wt(E) {
        var y = this;
        if (this.error)
          throw this.error;
        if (y.closed)
          return ie(
            y,
            "Cannot write after close. Assign an onready handler."
          );
        if (E === null)
          return se(y);
        typeof E == "object" && (E = E.toString());
        for (var D = 0, I = ""; I = _e(E, D++), y.c = I, !!I; )
          switch (y.trackPosition && (y.position++, I === `
` ? (y.line++, y.column = 0) : y.column++), y.state) {
            case v.BEGIN:
              if (y.state = v.BEGIN_WHITESPACE, I === "\uFEFF")
                continue;
              De(y, I);
              continue;
            case v.BEGIN_WHITESPACE:
              De(y, I);
              continue;
            case v.TEXT:
              if (y.sawRoot && !y.closedRoot) {
                for (var Z = D - 1; I && I !== "<" && I !== "&"; )
                  I = _e(E, D++), I && y.trackPosition && (y.position++, I === `
` ? (y.line++, y.column = 0) : y.column++);
                y.textNode += E.substring(Z, D - 1);
              }
              I === "<" && !(y.sawRoot && y.closedRoot && !y.strict) ? (y.state = v.OPEN_WAKA, y.startTagPosition = y.position) : (!A(I) && (!y.sawRoot || y.closedRoot) && oe(y, "Text data outside of root node."), I === "&" ? y.state = v.TEXT_ENTITY : y.textNode += I);
              continue;
            case v.SCRIPT:
              I === "<" ? y.state = v.SCRIPT_ENDING : y.script += I;
              continue;
            case v.SCRIPT_ENDING:
              I === "/" ? y.state = v.CLOSE_TAG : (y.script += "<" + I, y.state = v.SCRIPT);
              continue;
            case v.OPEN_WAKA:
              if (I === "!")
                y.state = v.SGML_DECL, y.sgmlDecl = "";
              else if (!A(I)) if (L(h, I))
                y.state = v.OPEN_TAG, y.tagName = I;
              else if (I === "/")
                y.state = v.CLOSE_TAG, y.tagName = "";
              else if (I === "?")
                y.state = v.PROC_INST, y.procInstName = y.procInstBody = "";
              else {
                if (oe(y, "Unencoded <"), y.startTagPosition + 1 < y.position) {
                  var re = y.position - y.startTagPosition;
                  I = new Array(re).join(" ") + I;
                }
                y.textNode += "<" + I, y.state = v.TEXT;
              }
              continue;
            case v.SGML_DECL:
              if (y.sgmlDecl + I === "--") {
                y.state = v.COMMENT, y.comment = "", y.sgmlDecl = "";
                continue;
              }
              y.doctype && y.doctype !== !0 && y.sgmlDecl ? (y.state = v.DOCTYPE_DTD, y.doctype += "<!" + y.sgmlDecl + I, y.sgmlDecl = "") : f.test(y.sgmlDecl + I) ? (F(y, "onopencdata"), y.state = v.CDATA, y.sgmlDecl = "", y.cdata = "") : u.test(y.sgmlDecl + I) ? (y.state = v.DOCTYPE, (y.doctype || y.sawRoot) && oe(
                y,
                "Inappropriately located doctype declaration"
              ), y.doctype = "", y.sgmlDecl = "") : I === ">" ? (F(y, "onsgmldeclaration", y.sgmlDecl), y.sgmlDecl = "", y.state = v.TEXT) : (N(I) && (y.state = v.SGML_DECL_QUOTED), y.sgmlDecl += I);
              continue;
            case v.SGML_DECL_QUOTED:
              I === y.q && (y.state = v.SGML_DECL, y.q = ""), y.sgmlDecl += I;
              continue;
            case v.DOCTYPE:
              I === ">" ? (y.state = v.TEXT, F(y, "ondoctype", y.doctype), y.doctype = !0) : (y.doctype += I, I === "[" ? y.state = v.DOCTYPE_DTD : N(I) && (y.state = v.DOCTYPE_QUOTED, y.q = I));
              continue;
            case v.DOCTYPE_QUOTED:
              y.doctype += I, I === y.q && (y.q = "", y.state = v.DOCTYPE);
              continue;
            case v.DOCTYPE_DTD:
              I === "]" ? (y.doctype += I, y.state = v.DOCTYPE) : I === "<" ? (y.state = v.OPEN_WAKA, y.startTagPosition = y.position) : N(I) ? (y.doctype += I, y.state = v.DOCTYPE_DTD_QUOTED, y.q = I) : y.doctype += I;
              continue;
            case v.DOCTYPE_DTD_QUOTED:
              y.doctype += I, I === y.q && (y.state = v.DOCTYPE_DTD, y.q = "");
              continue;
            case v.COMMENT:
              I === "-" ? y.state = v.COMMENT_ENDING : y.comment += I;
              continue;
            case v.COMMENT_ENDING:
              I === "-" ? (y.state = v.COMMENT_ENDED, y.comment = X(y.opt, y.comment), y.comment && F(y, "oncomment", y.comment), y.comment = "") : (y.comment += "-" + I, y.state = v.COMMENT);
              continue;
            case v.COMMENT_ENDED:
              I !== ">" ? (oe(y, "Malformed comment"), y.comment += "--" + I, y.state = v.COMMENT) : y.doctype && y.doctype !== !0 ? y.state = v.DOCTYPE_DTD : y.state = v.TEXT;
              continue;
            case v.CDATA:
              for (var Z = D - 1; I && I !== "]"; )
                I = _e(E, D++), I && y.trackPosition && (y.position++, I === `
` ? (y.line++, y.column = 0) : y.column++);
              y.cdata += E.substring(Z, D - 1), I === "]" && (y.state = v.CDATA_ENDING);
              continue;
            case v.CDATA_ENDING:
              I === "]" ? y.state = v.CDATA_ENDING_2 : (y.cdata += "]" + I, y.state = v.CDATA);
              continue;
            case v.CDATA_ENDING_2:
              I === ">" ? (y.cdata && F(y, "oncdata", y.cdata), F(y, "onclosecdata"), y.cdata = "", y.state = v.TEXT) : I === "]" ? y.cdata += "]" : (y.cdata += "]]" + I, y.state = v.CDATA);
              continue;
            case v.PROC_INST:
              I === "?" ? y.state = v.PROC_INST_ENDING : A(I) ? y.state = v.PROC_INST_BODY : y.procInstName += I;
              continue;
            case v.PROC_INST_BODY:
              if (!y.procInstBody && A(I))
                continue;
              I === "?" ? y.state = v.PROC_INST_ENDING : y.procInstBody += I;
              continue;
            case v.PROC_INST_ENDING:
              if (I === ">") {
                const Ae = {
                  name: y.procInstName,
                  body: y.procInstBody
                };
                P(y, Ae), F(y, "onprocessinginstruction", Ae), y.procInstName = y.procInstBody = "", y.state = v.TEXT;
              } else
                y.procInstBody += "?" + I, y.state = v.PROC_INST_BODY;
              continue;
            case v.OPEN_TAG:
              L(b, I) ? y.tagName += I : (Ie(y), I === ">" ? ve(y) : I === "/" ? y.state = v.OPEN_TAG_SLASH : (A(I) || oe(y, "Invalid character in tag name"), y.state = v.ATTRIB));
              continue;
            case v.OPEN_TAG_SLASH:
              I === ">" ? (ve(y, !0), Ee(y)) : (oe(
                y,
                "Forward-slash in opening tag not followed by >"
              ), y.state = v.ATTRIB);
              continue;
            case v.ATTRIB:
              if (A(I))
                continue;
              I === ">" ? ve(y) : I === "/" ? y.state = v.OPEN_TAG_SLASH : L(h, I) ? (y.attribName = I, y.attribValue = "", y.state = v.ATTRIB_NAME) : oe(y, "Invalid attribute name");
              continue;
            case v.ATTRIB_NAME:
              I === "=" ? y.state = v.ATTRIB_VALUE : I === ">" ? (oe(y, "Attribute without value"), y.attribValue = y.attribName, ke(y), ve(y)) : A(I) ? y.state = v.ATTRIB_NAME_SAW_WHITE : L(b, I) ? y.attribName += I : oe(y, "Invalid attribute name");
              continue;
            case v.ATTRIB_NAME_SAW_WHITE:
              if (I === "=")
                y.state = v.ATTRIB_VALUE;
              else {
                if (A(I))
                  continue;
                oe(y, "Attribute without value"), y.tag.attributes[y.attribName] = "", y.attribValue = "", F(y, "onattribute", {
                  name: y.attribName,
                  value: ""
                }), y.attribName = "", I === ">" ? ve(y) : L(h, I) ? (y.attribName = I, y.state = v.ATTRIB_NAME) : (oe(y, "Invalid attribute name"), y.state = v.ATTRIB);
              }
              continue;
            case v.ATTRIB_VALUE:
              if (A(I))
                continue;
              N(I) ? (y.q = I, y.state = v.ATTRIB_VALUE_QUOTED) : (y.opt.unquotedAttributeValues || ie(y, "Unquoted attribute value"), y.state = v.ATTRIB_VALUE_UNQUOTED, y.attribValue = I);
              continue;
            case v.ATTRIB_VALUE_QUOTED:
              if (I !== y.q) {
                I === "&" ? y.state = v.ATTRIB_VALUE_ENTITY_Q : y.attribValue += I;
                continue;
              }
              ke(y), y.q = "", y.state = v.ATTRIB_VALUE_CLOSED;
              continue;
            case v.ATTRIB_VALUE_CLOSED:
              A(I) ? y.state = v.ATTRIB : I === ">" ? ve(y) : I === "/" ? y.state = v.OPEN_TAG_SLASH : L(h, I) ? (oe(y, "No whitespace between attributes"), y.attribName = I, y.attribValue = "", y.state = v.ATTRIB_NAME) : oe(y, "Invalid attribute name");
              continue;
            case v.ATTRIB_VALUE_UNQUOTED:
              if (!M(I)) {
                I === "&" ? y.state = v.ATTRIB_VALUE_ENTITY_U : y.attribValue += I;
                continue;
              }
              ke(y), I === ">" ? ve(y) : y.state = v.ATTRIB;
              continue;
            case v.CLOSE_TAG:
              if (y.tagName)
                I === ">" ? Ee(y) : L(b, I) ? y.tagName += I : y.script ? (y.script += "</" + y.tagName + I, y.tagName = "", y.state = v.SCRIPT) : (A(I) || oe(y, "Invalid tagname in closing tag"), y.state = v.CLOSE_TAG_SAW_WHITE);
              else {
                if (A(I))
                  continue;
                S(h, I) ? y.script ? (y.script += "</" + I, y.state = v.SCRIPT) : oe(y, "Invalid tagname in closing tag.") : y.tagName = I;
              }
              continue;
            case v.CLOSE_TAG_SAW_WHITE:
              if (A(I))
                continue;
              I === ">" ? Ee(y) : oe(y, "Invalid characters in closing tag");
              continue;
            case v.TEXT_ENTITY:
            case v.ATTRIB_VALUE_ENTITY_Q:
            case v.ATTRIB_VALUE_ENTITY_U:
              var he, fe;
              switch (y.state) {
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
              if (I === ";") {
                var ae = at(y);
                y.opt.unparsedEntities && !Object.values(e.XML_ENTITIES).includes(ae) ? ((y.entityCount += 1) > y.opt.maxEntityCount && ie(
                  y,
                  "Parsed entity count exceeds max entity count"
                ), (y.entityDepth += 1) > y.opt.maxEntityDepth && ie(
                  y,
                  "Parsed entity depth exceeds max entity depth"
                ), y.entity = "", y.state = he, y.write(ae), y.entityDepth -= 1) : (y[fe] += ae, y.entity = "", y.state = he);
              } else L(y.entity.length ? _ : k, I) ? y.entity += I : (oe(y, "Invalid character in entity name"), y[fe] += "&" + y.entity + I, y.entity = "", y.state = he);
              continue;
            default:
              throw new Error(y, "Unknown state: " + y.state);
          }
        return y.position >= y.bufferCheckPosition && r(y), y;
      }
      String.fromCodePoint || (function() {
        var E = String.fromCharCode, y = Math.floor, D = function() {
          var I = 16384, re = [], Z, he, fe = -1, ae = arguments.length;
          if (!ae)
            return "";
          for (var Ae = ""; ++fe < ae; ) {
            var ge = Number(arguments[fe]);
            if (!isFinite(ge) || // `NaN`, `+Infinity`, or `-Infinity`
            ge < 0 || // not a valid Unicode code point
            ge > 1114111 || // not a valid Unicode code point
            y(ge) !== ge)
              throw RangeError("Invalid code point: " + ge);
            ge <= 65535 ? re.push(ge) : (ge -= 65536, Z = (ge >> 10) + 55296, he = ge % 1024 + 56320, re.push(Z, he)), (fe + 1 === ae || re.length > I) && (Ae += E.apply(null, re), re.length = 0);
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
var Vt, wn;
function fi() {
  if (wn) return Vt;
  wn = 1;
  var t = ui().parser;
  function e(n) {
    var s = [], r = [], a = s, c;
    return c = t(!0), c.ontext = function(i) {
      i.trim() !== "" && a.push(i);
    }, c.onopentag = function(i) {
      var l;
      l = [i.name, i.attributes], r.push(a), a.push(l), a = l;
    }, c.onclosetag = function() {
      a = r.pop();
    }, c.write(n).close(), s[0];
  }
  return Vt = e, Vt;
}
var Gt, xn;
function pi() {
  if (xn) return Gt;
  xn = 1;
  function t(e, n) {
    var s = function() {
    }, r = s, a = s;
    function c() {
      this._skip = !0;
    }
    function i() {
      this._remove = !0;
    }
    function l(g) {
      this._name = g;
    }
    function o(g) {
      this._replace = g;
    }
    function d(g, f) {
      var u, p = { attr: {}, full: g }, m = {
        name: l,
        skip: c,
        // break: breakFn,
        remove: i,
        replace: o,
        _name: void 0,
        _skip: !1,
        // _break: false,
        _remove: !1,
        _replace: void 0
      }, w = !0, h, b, k;
      if (g !== void 0 && g !== null && g !== !0 && g !== !1)
        switch (u = Object.prototype.toString.call(g), u) {
          case "[object String]":
          case "[object Number]":
            return;
          case "[object Array]":
            if (g.some(function(_, A) {
              if (A === 0)
                return p.name = _, !1;
              if (A === 1)
                return Object.prototype.toString.call(_) === "[object Object]" && (w = !1, p.attr = _), !0;
            }), r.call(m, p, f), m._name && (g[0] = m._name), m._replace)
              return m._replace;
            if (m._remove)
              return null;
            if (!m._skip) {
              for (h = 0, b = g.length; h < b; ) {
                if (h > 1 || h === 1 && w) {
                  if (k = d(g[h], p), k === null) {
                    g.splice(h, 1), b -= 1;
                    continue;
                  }
                  k && (g[h] = k);
                }
                h += 1;
              }
              if (a.call(m, p, f), m._name && (g[0] = m._name), m._replace)
                return m._replace;
              if (m._remove)
                return null;
            }
        }
    }
    n && (n.enter && (r = n.enter), n.leave && (a = n.leave)), d(e, void 0);
  }
  return Gt = t, Gt;
}
var Ft, vn;
function hi() {
  if (vn) return Ft;
  vn = 1;
  const t = fi(), e = pi(), n = (r) => String(r).replace(/[&<>"']/g, (a) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[a]);
  function s(r) {
    const [a, ...c] = r, i = c[0] && typeof c[0] == "object" && !Array.isArray(c[0]) ? c.shift() : {}, l = "<" + a + Object.entries(i).map(([o, d]) => " " + o + '="' + n(d) + '"').join("");
    return c.length ? l + ">" + c.map((o) => Array.isArray(o) ? s(o) : n(o)).join("") + "</" + a + ">" : l + "/>";
  }
  return Ft = { parse: t, p: t, traverse: e, t: e, stringify: s, s }, Ft;
}
hi();
const Qt = (t, e) => Math.max(0, Math.min(t.x + t.w, e.x + e.w) - Math.max(t.x, e.x)) * Math.max(0, Math.min(t.y + t.h, e.y + e.h) - Math.max(t.y, e.y)), mi = (t, e) => [...t].reduce((n, s) => n + (s.charCodeAt(0) > 255 ? 1 : 0.64), 0) * e;
function gi(t, e, n = 12) {
  const s = [], r = t.map((c) => ({ x: c.x, y: c.y, w: c.w, h: c.h }));
  for (const [c, i] of t.entries()) {
    if (!i.labels.length) continue;
    const l = Math.max(...i.labels.map((p) => mi(p.text, n))) + 4, o = i.labels.length * (n + 4), d = [];
    for (const p of [5, 14, 28, 48]) {
      const m = { x: i.x + (i.w - l) / 2, y: i.y - p - o, w: l, h: o }, w = { x: i.x + (i.w - l) / 2, y: i.y + i.h + p, w: l, h: o }, h = { x: i.x + i.w + p, y: i.y + (i.h - o) / 2, w: l, h: o }, b = { x: i.x - p - l, y: i.y + (i.h - o) / 2, w: l, h: o };
      d.push(...i.w > i.h ? [m, w, h, b] : [h, b, m, w]);
    }
    const g = (p) => e.reduce((m, w) => {
      const h = Math.min(w.a.x, w.b.x), b = Math.min(w.a.y, w.b.y), k = { x: h - 1, y: b - 1, w: Math.abs(w.a.x - w.b.x) + 2, h: Math.abs(w.a.y - w.b.y) + 2 };
      return m + Qt(p, k) * 2;
    }, 0);
    let f = null, u = 1 / 0;
    for (const [p, m] of d.entries()) {
      const w = r.reduce((h, b, k) => h + (k === c ? 0 : Qt(m, b)) * 500, 0) + s.reduce((h, b) => h + Qt(m, b) * 100, 0) + g(m) + p * 3;
      w < u && (u = w, f = m);
    }
    i.labels.forEach((p, m) => {
      p.x = f.x - i.x, p.y = f.y - i.y + n + m * (n + 4);
    }), s.push(f);
  }
  const a = [...r, ...s];
  return { x: Math.min(0, ...a.map((c) => c.x)), y: Math.min(0, ...a.map((c) => c.y)), right: Math.max(0, ...a.map((c) => c.x + c.w)), bottom: Math.max(0, ...a.map((c) => c.y + c.h)) };
}
const bi = (t) => {
  const e = t?.match(/translate\(([^, ]+)[, ]+([^ )]+)\)/);
  return e ? { x: +e[1], y: +e[2] } : { x: 0, y: 0 };
};
function yi(t, e = 12) {
  const n = [...t.children].filter((a) => a.localName === "g" && a.id.startsWith("cell_") && !a.hasAttribute("data-view-hidden")).map((a) => ({ ...bi(a.getAttribute("transform")), w: +a.getAttribute("s:width"), h: +a.getAttribute("s:height"), labels: [...a.children].filter((c) => c.localName === "text" && c.hasAttribute("data-layout-label") && !c.closest("[data-view-hidden]")).map((c) => ({ node: c, text: c.textContent })) }));
  for (const a of n) {
    const c = a.labels[0]?.node.parentElement.dataset.viewAnchor;
    if (!c) continue;
    const i = JSON.parse(c);
    a.origin = { x: a.x, y: a.y }, a.x += i.x - 16, a.y += i.y - 6, a.w = 32, a.h = 12;
  }
  const s = [...t.children].filter((a) => a.localName === "line" && a.hasAttribute("data-net") && !a.hasAttribute("data-view-hidden")).map((a) => ({ a: { x: +a.getAttribute("x1"), y: +a.getAttribute("y1") }, b: { x: +a.getAttribute("x2"), y: +a.getAttribute("y2") } })), r = gi(n, s, e);
  for (const a of n) for (const c of a.labels)
    c.node.setAttribute("x", c.x + (a.origin ? a.x - a.origin.x : 0)), c.node.setAttribute("y", c.y + (a.origin ? a.y - a.origin.y : 0)), c.node.setAttribute("text-anchor", "start"), c.node.setAttribute("pointer-events", "none");
  return t.dataset.labelBounds = JSON.stringify(r), r;
}
function wi(t) {
  const e = ["edit", "text"].map((d, g) => ({
    name: d,
    button: t(g ? "label-edit" : "interactive"),
    inner: t(d + "-tools-inner"),
    reveal: t(d + "-tools-reveal")
  })), [n, s] = e, r = [];
  for (const d of n.inner.querySelectorAll(':scope > [data-editor-mode]:not([data-editor-mode="route"],[data-editor-mode="erase"],[data-editor-mode="symbol"]),:scope > .spice-arrange-tools,:scope > #spice-wire-undo,:scope > #spice-wire-redo')) {
    const g = document.createComment("shared tool");
    d.before(g), r.push({ node: d, anchor: g });
  }
  let a = "";
  function c() {
    for (const d of e) d.reveal.style.width = a === d.name ? d.inner.scrollWidth + "px" : "0px";
  }
  function i(d) {
    a = d;
    for (const { node: g, anchor: f } of r) d === "text" ? s.inner.append(g) : f.after(g);
    for (const { button: g, reveal: f, name: u } of e) {
      const p = u === d;
      g.setAttribute("aria-pressed", String(p)), g.setAttribute("aria-expanded", String(p)), g.title = u === "text" ? p ? "Exit Text (T)" : "Text tools (T)" : p ? "Exit Edit" : "Edit schematic", g.setAttribute("aria-label", g.title), f.inert = !p, f.classList.toggle("is-open", p);
    }
    c();
  }
  const l = new ResizeObserver(c);
  for (const { inner: d } of e) l.observe(d);
  const o = n.button.parentElement;
  return o.addEventListener("wheel", (d) => {
    o.scrollWidth <= o.clientWidth || d.ctrlKey || !d.deltaY || (d.preventDefault(), o.scrollLeft += d.deltaY);
  }, { passive: !1 }), i(""), { mode: () => a, set: i, enabled: () => a === "edit" };
}
function xi(t) {
  const e = t("diagnostics"), n = t("messages"), s = t("toggle-log");
  let r = 0, a = !0, c = !1;
  function i(p) {
    n.dataset.expanded = String(p), s.setAttribute("aria-expanded", String(p)), e.hidden = !p;
  }
  s.onclick = () => i(s.getAttribute("aria-expanded") !== "true");
  let l = [];
  const o = () => [e.clientWidth, e.clientHeight], d = () => o().some((p, m) => p !== l[m]);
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
  function u({ message: p, severity: m = "info", category: w = "Tools", line: h, source: b }) {
    if (!p) return;
    const k = a, _ = /* @__PURE__ */ new Date(), A = document.createElement("li"), N = document.createElement("time"), M = document.createElement("span"), L = document.createElement("strong");
    m = ["error", "warning", "info"].includes(m) ? m : "info", A.className = m, A.dataset.logSequence = String(++r), A.dataset.logCategory = w, A.dataset.logSeverity = m, N.dateTime = _.toISOString(), N.textContent = _.toLocaleTimeString([], { hour12: !1, hour: "2-digit", minute: "2-digit", second: "2-digit" }), N.title = N.dateTime, L.textContent = m.toUpperCase() + " · " + w + " ", M.append(L, document.createTextNode((b && b !== "input.cir" ? b + " · " : "") + (h ? "line " + h + " · " : "") + p)), A.append(N, M), e.append(A), t("message-count").textContent = r + " entries", m !== "info" && i(!0), k && g();
  }
  return { append: u };
}
const Tt = (t) => Math.round(Number(t) * 1e3) / 1e3, Je = (t) => Tt(t.x) + "," + Tt(t.y), Ue = (t, e) => Math.abs(t - e) < 2e-3, En = (t, e, n) => t >= Math.min(e, n) - 2e-3 && t <= Math.max(e, n) + 2e-3, pt = (t, e) => Ue(e.a.x, e.b.x) ? Ue(t.x, e.a.x) && En(t.y, e.a.y, e.b.y) : Ue(t.y, e.a.y) && En(t.x, e.a.x, e.b.x), Sn = (t, e) => Math.abs(t.x - e.x) + Math.abs(t.y - e.y);
function qn(t, e = [], n = [], { partial: s = !1, keepBreaks: r = !1 } = {}) {
  const a = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Set(), i = /* @__PURE__ */ new Set(), l = (M) => {
    const L = { x: Tt(M.x), y: Tt(M.y) };
    return a.set(Je(L), L), Je(L);
  };
  for (const M of t)
    l(M.a), l(M.b);
  const o = e.map(l);
  for (const M of n)
    c.add(l(M.a)), c.add(l(M.b)), i.add([Je(M.a), Je(M.b)].sort().join("|"));
  for (let M = 0; M < t.length; M++) for (let L = M + 1; L < t.length; L++) {
    const S = t[M], v = t[L], V = Ue(S.a.x, S.b.x), K = Ue(v.a.x, v.b.x);
    if (V === K) continue;
    const $ = V ? S : v, Y = V ? v : S, J = { x: $.a.x, y: Y.a.y };
    pt(J, $) && pt(J, Y) && l(J);
  }
  const d = /* @__PURE__ */ new Map();
  for (const M of t) {
    const L = [...a.values()].filter((S) => pt(S, M)).sort((S, v) => S.x - v.x || S.y - v.y);
    for (let S = 1; S < L.length; S++) {
      const v = Je(L[S - 1]), V = Je(L[S]);
      v !== V && d.set([v, V].sort().join("|"), { a: v, b: V, length: Sn(L[S - 1], L[S]) });
    }
  }
  const g = new Map([...a.keys()].map((M) => [M, M])), f = (M) => {
    let L = M;
    for (; g.get(L) !== L; ) L = g.get(L);
    for (; M !== L; ) {
      const S = g.get(M);
      g.set(M, L), M = S;
    }
    return L;
  }, u = (M) => i.has([M.a, M.b].sort().join("|")) || n.some((L) => pt(a.get(M.a), L) && pt(a.get(M.b), L)), p = [...d.entries()].sort(([M, L], [S, v]) => Number(u(v)) - Number(u(L)) || L.length - v.length || M.localeCompare(S)), m = new Map([...a.keys()].map((M) => [M, /* @__PURE__ */ new Set()]));
  let w = 0;
  for (const [, M] of p) {
    const L = f(M.a), S = f(M.b);
    if (L === S) {
      w++;
      continue;
    }
    g.set(L, S), m.get(M.a).add(M.b), m.get(M.b).add(M.a);
  }
  if (!s && o.length > 1 && o.some((M) => f(M) !== f(o[0]))) throw Error("Geometric net cleanup found disconnected terminals.");
  const h = /* @__PURE__ */ new Set([...o, ...c]), b = [...m].filter(([M, L]) => L.size === 1 && !h.has(M)).map(([M]) => M);
  let k = 0;
  for (; b.length; ) {
    const M = b.pop();
    if (h.has(M) || m.get(M).size !== 1) continue;
    const L = [...m.get(M)][0];
    m.get(M).clear(), m.get(L).delete(M), k++, m.get(L).size === 1 && !h.has(L) && b.push(L);
  }
  for (const [M, L] of m) if (!r && L.size === 2 && !h.has(M)) {
    const [S, v] = [...L], V = a.get(S), K = a.get(M), $ = a.get(v);
    (Ue(V.x, K.x) && Ue(K.x, $.x) || Ue(V.y, K.y) && Ue(K.y, $.y)) && (m.get(S).delete(M), m.get(v).delete(M), m.get(S).add(v), m.get(v).add(S), L.clear());
  }
  const _ = [], A = /* @__PURE__ */ new Set();
  for (const [M, L] of m) for (const S of L) {
    const v = [M, S].sort().join("|");
    A.has(v) || (A.add(v), _.push({ a: a.get(M), b: a.get(S) }));
  }
  const N = new Set(o);
  return { segments: _, junctions: [...m].filter(([M, L]) => L.size >= 3 || L.size >= 2 && N.has(M)).map(([M]) => a.get(M)), cyclesRemoved: w, leavesRemoved: k, wireLength: _.reduce((M, L) => M + Sn(L.a, L.b), 0) };
}
const vi = "http://www.w3.org/2000/svg", zt = (t) => /(?:^|[_./-])(?:unused|n[./]?c|no[_-]?connect|unconnected|dnp)\d*(?:$|[_./-])/i.test(t || ""), Qe = (t, e) => t + "." + e, Pe = (t) => {
  t.setAttribute("data-view-hidden", ""), t.setAttribute("display", "none");
}, Nn = (t, e, n) => {
  const s = document.createElementNS(vi, "path");
  return s.setAttribute("d", e), s.dataset.viewSymbol = n, s.setAttribute("stroke-width", "1.6"), t.append(s), s;
}, kn = ["Off", "Transistors", "Names", "Values", "Pins"];
function Ei(t, e) {
  return e.classList.contains("ref") ? ["Q", "M", "J", "Z"].includes(t?.kind) ? 1 : 2 : e.hasAttribute("data-layout-label") && t && !t.synthetic ? 3 : 4;
}
function _n(t) {
  return ["V", "I"].includes(t.kind) ? /\b(?:AC|SINE?|PULSE|PWL|EXP|SFFM|AM|TRNOISE|WAVEFILE|WAVE|RAND|NOISE)\b/i.test(t.value) ? "port" : "rail" : null;
}
function Si(t, { bulk: e, sources: n, unused: s }) {
  const r = /* @__PURE__ */ new Set(), a = /* @__PURE__ */ new Set(), c = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Set();
  if (e && n && s) return { parts: r, pins: a, replacements: c, affected: i };
  const l = new Set(t.components.flatMap((o) => [...o.controlSources || [], ...o.coupledInductors || []]));
  for (const o of t.components) for (const d of o.value.matchAll(/\bI[x]?\(([^)]+)\)/gi)) l.add(d[1]);
  for (const o of t.components) {
    if (o.block || o.kind === "PORT") continue;
    const d = Object.entries(o.terminals), g = o.layoutLabel || o.name, f = zt(g) || /^[a-z](?:unused|nc|dnp)\d*$/i.test(g), u = d.length && d.every(([, p]) => p !== "0" && t.nodes[p].terminals.length === 1) && !l.has(o.name);
    !s && (f || u) && r.add(o.name), !n && _n(o) && c.set(o.name, _n(o));
    for (const [p, [m, w]] of d.entries()) {
      const h = t.nodes[w], b = o.kind === "A" && Mn[o.value.split(/\s+/)[0].toUpperCase()], k = zt(o.pinLabels?.[p]) || zt(h.displayName.split("/").at(-1)), _ = b && !Object.hasOwn(b, p + 1);
      (r.has(o.name) || !e && o.kind === "M" && m === "B" || !s && (_ || k) || c.has(o.name) && w === "0") && (a.add(Qe(o.name, m)), i.add(w));
    }
    !s && d.length && d.every(([p]) => a.has(Qe(o.name, p))) && r.add(o.name);
  }
  if (!e) for (const o of t.components) {
    if (!["V", "I", "PORT"].includes(o.kind) || l.has(o.name)) continue;
    const d = Object.values(o.terminals).filter((g) => g !== "0");
    if (!(!d.length || !d.every((g) => i.has(g) && t.nodes[g].terminals.every((f) => f.component === o.name || a.has(Qe(f.component, f.pin)))))) {
      r.add(o.name);
      for (const [g, f] of Object.entries(o.terminals))
        a.add(Qe(o.name, g)), i.add(f);
    }
  }
  return { parts: r, pins: a, replacements: c, affected: i };
}
function Ni(t, e, n, s, r, a) {
  for (const o of t.querySelectorAll("path,circle,rect,polygon,line,polyline")) o.hasAttribute("data-editor-body-hit") || Pe(o);
  const c = s.filter((o) => !r.pins.has(Qe(e.name, o.pin))), i = [];
  for (const o of c) {
    const d = o.x, g = o.y, f = a.nodes[e.terminals[o.pin]].displayName.split("/").at(-1);
    i.push((c.length > 1 ? o.pin + " " : "") + f), n === "rail" ? Nn(t, "M" + (d - 16) + " " + g + "h32", n) : Nn(t, "M0 0 L-6 -5 H-16 V5 H-6 Z", n).setAttribute("transform", "translate(" + d + " " + g + ") rotate(" + ({ NORTH: -90, SOUTH: 90, WEST: 180, EAST: 0 }[o.side] || 0) + ")");
  }
  const l = t.querySelector("text.ref");
  l && (l.textContent = i.join(" / ")), c.length === 1 && (t.dataset.viewAnchor = JSON.stringify(c[0]));
}
function ki(t, e, n, s) {
  if (!e.affected.size) return;
  const r = new Map([...t.querySelectorAll("[data-editor-wire]")].map((a) => [a.dataset.editorWire, a]));
  for (const a of e.affected) {
    const c = n.nodes[a], i = s.filter((f) => f.bit === c.bit && !e.pins.has(f.id)), l = [...t.children].filter((f) => f.dataset.net === a), o = l.filter((f) => f.localName === "line").map((f) => ({ a: { x: +f.getAttribute("x1"), y: +f.getAttribute("y1") }, b: { x: +f.getAttribute("x2"), y: +f.getAttribute("y2") }, e: f })), d = qn(o, i, [], { partial: !0, keepBreaks: !0 });
    for (const f of l) f.localName === "circle" && !d.junctions.some((u) => u.x === +f.getAttribute("cx") && u.y === +f.getAttribute("cy")) && Pe(f);
    for (const f of o) {
      const u = r.get(f.e.dataset.segmentIndex), p = d.segments.filter((w) => Ce(w.a, f) && Ce(w.b, f)), m = (w) => Math.abs(w.a.x - w.b.x) + Math.abs(w.a.y - w.b.y);
      if (!(Math.abs(p.reduce((w, h) => w + m(h), 0) - m(f)) < 1e-3))
        for (const w of [f.e, u].filter(Boolean)) {
          for (const { a: h, b } of p) {
            const k = w.cloneNode(!0);
            k.dataset.viewSymbol = "branch", k.setAttribute("x1", h.x), k.setAttribute("y1", h.y), k.setAttribute("x2", b.x), k.setAttribute("y2", b.y), w.before(k);
          }
          Pe(w);
        }
    }
    const g = [...t.querySelectorAll("[data-air-net]")].filter((f) => +f.dataset.airNet === c.bit);
    if (g.length) {
      g.forEach(Pe);
      const f = new yt({
        components: i.map((u) => ({ id: u.owner, ports: [u] })),
        segments: d.segments.map((u) => ({ ...u, bit: c.bit }))
      });
      for (const { a: u, b: p } of f.airwires()) {
        const m = g[0].cloneNode(!1);
        m.removeAttribute("display"), m.removeAttribute("data-view-hidden"), Object.assign(m.dataset, { viewSymbol: "flywire", fromPin: u.id || "", toPin: p.id || "", fromOwner: u.owner || "", toOwner: p.owner || "" }), m.setAttribute("x1", u.x), m.setAttribute("y1", u.y), m.setAttribute("x2", p.x), m.setAttribute("y2", p.y), g[0].parentNode.append(m);
      }
    }
    if (a === "0" && !i.some((f) => !f.decoration)) for (const f of i) f.decoration && (Pe(t.getElementById("cell_" + f.owner)), e.pins.add(f.id));
  }
}
function _i(t, e, n, s) {
  for (const o of t.querySelectorAll("[data-mos-arrow]"))
    o.dataset.originalArrow || (o.dataset.originalArrow = o.getAttribute("d")), o.setAttribute("d", n.bulk ? o.dataset.originalArrow : o.dataset.mosArrow === "p" ? "M38,70 H55 M46,66 L39,70 46,74" : "M38,70 H55 M47,66 L54,70 47,74");
  for (const o of t.querySelectorAll("[data-view-anchor]")) o.removeAttribute("data-view-anchor");
  for (const o of t.querySelectorAll("[data-view-symbol]")) o.remove();
  for (const o of t.querySelectorAll("[data-view-hidden]"))
    o.removeAttribute("display"), o.removeAttribute("data-view-hidden");
  for (const o of t.querySelectorAll("[data-source-ref]"))
    o.textContent = o.dataset.sourceRef, o.removeAttribute("data-source-ref");
  const r = new Map(e.components.map((o) => [o.name, o])), a = Si(e, n), c = [], i = new Set(s.filter((o) => o.hidden).map((o) => o.id)), l = t.querySelector("style");
  if (l && (l.textContent = l.textContent.replace(/font-family:[^;]+;/, "font-family:'" + n.font + "',Arial,sans-serif;").replace(/font-size:[\d.]+px/, "font-size:" + n.fontSize + "px").replace(/\.pin-label\s*\{font-size:[\d.]+px/, ".pin-label{font-size:" + Math.max(8, n.fontSize - 2) + "px")), a.affected.size || a.replacements.size) {
    for (const o of t.querySelectorAll('g[id^="cell_"]')) {
      const d = o.id.slice(5), g = r.get(d), f = [];
      a.parts.has(d) && Pe(o);
      for (const u of o.querySelectorAll("g")) {
        const p = u.getAttribute("s:pid");
        if (!p) continue;
        const m = Qe(d, p), w = e.nodes[g ? g.terminals[p] : "0"]?.bit, b = new DOMPoint(+u.getAttribute("s:x"), +u.getAttribute("s:y")).matrixTransform(o.getCTM().inverse().multiply(u.parentNode.getCTM())), k = b.matrixTransform(t.getCTM().inverse().multiply(o.getCTM()));
        c.push({ id: m, owner: d, pin: p, bit: w, x: Math.round(k.x * 1e3) / 1e3, y: Math.round(k.y * 1e3) / 1e3, decoration: !g });
        const _ = +o.getAttribute("s:width"), A = +o.getAttribute("s:height");
        f.push({ pin: p, x: b.x, y: b.y, side: b.x < 0.01 ? "WEST" : b.x > _ - 0.01 ? "EAST" : b.y < A / 2 ? "NORTH" : "SOUTH" }), a.pins.has(m) && Pe(u);
      }
      for (const u of o.querySelectorAll("[data-pin-lead],[data-grid-pin-label]"))
        a.pins.has(Qe(d, u.dataset.pinLead || u.dataset.gridPinLabel)) && Pe(u);
      if (a.replacements.has(d) && !a.parts.has(d)) {
        const u = o.querySelector("text.ref");
        u && (u.dataset.sourceRef = u.textContent), Ni(o, g, a.replacements.get(d), f, a, e);
      }
    }
    ki(t, a, e, c);
    for (const o of t.querySelectorAll("[data-editor-pin]")) a.pins.has(o.dataset.editorPin) && Pe(o);
  }
  for (const { node: o, owner: d, id: g } of Pt(t)) {
    const f = r.get(d);
    (i.has(g) || !(f?.block && o.hasAttribute("data-grid-pin-label")) && n.verbosity < Ei(f, o) || o.classList.contains("pin-label") && !o.hasAttribute("data-layout-label") && a.pins.has(Qe(d, o.textContent))) && Pe(o);
  }
}
const Cn = (t, e, n) => ({ ...t, x: e, y: n, ports: t.ports.map((s) => ({ ...s, x: s.x + e - t.x, y: s.y + n - t.y })) }), Ci = (t, e) => Math.max(e.a.x, e.b.x) >= t.x && Math.min(e.a.x, e.b.x) <= t.x + t.width && Math.max(e.a.y, e.b.y) >= t.y && Math.min(e.a.y, e.b.y) <= t.y + t.height;
function Ai(t, e, n, s, r) {
  const a = Ge(e, n), c = new Set(t.ports.map((d) => d.bit)), i = e.flatMap((d) => d.ports.filter((g) => c.has(g.bit))), l = (d, g) => {
    const f = Cn(t, d, g);
    return !a.some((u) => u.x <= d + t.width + r && u.x + u.width >= d - r && u.y <= g + t.height + r && u.y + u.height >= g - r) && !s.some((u) => Ci(f, u)) && f.ports.every((u) => u.x % r === 0 && u.y % r === 0) ? f : null;
  };
  for (const d of [t, ...i.slice(0, 6)]) {
    const g = t.x + Math.round((d.x - t.x) / r) * r, f = t.y + Math.round((d.y - t.y) / r) * r;
    for (let u = 0; u <= 12; u++) for (const [p, m] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
      const w = l(g + p * u * r * 3, f + m * u * r * 3);
      if (w) return w;
    }
  }
  const o = Math.max(0, ...a.map((d) => d.x + d.width), ...s.map((d) => Math.max(d.a.x, d.b.x)));
  return Cn(t, t.x + Math.ceil((o + 16 - t.x) / r) * r, t.y);
}
function Mi(t, e, n, s = 4) {
  const r = new Map(t.components.map((w) => [w.id, w])), a = [], c = [];
  for (const w of e.components) {
    const h = r.get(w.id), b = h && Hn(h, w);
    b ? a.push(b) : c.push(w);
  }
  if (!a.some((w) => !w.decoration)) return null;
  const i = new Set(a.map((w) => w.id)), l = (t.manualGroups || []).map((w) => ({ ...w, members: w.members.filter((h) => i.has(h)) })).filter((w) => w.members.length >= 2), o = /* @__PURE__ */ new Map(), d = /* @__PURE__ */ new Set(), g = /* @__PURE__ */ new Map();
  for (const w of a) for (const h of w.ports) {
    const b = r.get(w.id).ports.find((k) => k.pin === h.pin);
    o.has(b.bit) || o.set(b.bit, /* @__PURE__ */ new Set()), o.get(b.bit).add(h.bit), g.has(h.bit) || g.set(h.bit, []), g.get(h.bit).push(h);
  }
  for (const w of t.components) if (!i.has(w.id)) for (const h of w.ports) d.add(h.bit);
  const f = /* @__PURE__ */ new Map();
  for (const [w, h] of o) {
    if (h.size !== 1) continue;
    const [b] = h;
    if (!d.has(w)) continue;
    const k = t.segments.filter((A) => A.bit === w), { segments: _ } = qn(k, g.get(b), [], { partial: !0, keepBreaks: !0 });
    f.set(w, _.map((A) => ({ ...A, bit: b })));
  }
  const u = t.segments.flatMap((w) => {
    const h = o.get(w.bit);
    if (h?.size !== 1) return [];
    if (f.has(w.bit)) {
      const b = f.get(w.bit);
      return f.set(w.bit, []), b;
    }
    return [{ ...w, bit: [...h][0] }];
  });
  for (const w of c) a.push(Ai(w, a, l, u, s));
  const p = new yt({ ...e, components: a, segments: u }, { step: s }), m = p.pins();
  return p.segments = p.segments.filter((w) => !m.some((h) => h.bit !== w.bit && Ce(h, w))), p.manualGroups = l, p.labelOverrides = (t.labelOverrides || []).filter((w) => i.has(w.owner) && n.has(w.id)), bt(e, p.snapshot(), s);
}
const An = tt.filter.source, G = (t) => document.getElementById("spice-" + t), Se = G("app"), Be = wi(G);
if (Se) {
  let a = function(O, { severity: H = "info", category: q = "Rendering" } = {}) {
    n.textContent = O, s.append({ message: O, severity: H, category: q });
  }, X = function() {
    const O = ee().verbosity;
    G("verbosity-value").textContent = O + " · " + kn[O], G("verbosity").setAttribute("aria-valuetext", kn[O]), G("verbosity-label").title = "0 Off · 1 Transistor names · 2 All component names · 3 Names and values · 4 All labels including pins";
  }, ie = function() {
    const O = e.querySelector("svg");
    if (!O || !u || !f) return;
    o?.resetLabelDisplay();
    const H = Number(G("size").value);
    _i(O, u, { ...ee(), font: G("font").value, fontSize: H }, o?.labels() || []);
    const q = yi(O, H), x = o?.placeLabels() || q;
    O.dataset.labelBounds = JSON.stringify(x);
    const C = Math.min(A.x, x.x - 20), T = Math.min(A.y, x.y - 20);
    A = { x: C, y: T, w: Math.max(A.x + A.w, x.right + 20) - C, h: Math.max(A.y + A.h, x.bottom + 20) - T }, d && $o(O, g, d), o?.refreshColors(), Nt(O, F(), G("show-grid").checked, _);
    const R = O.cloneNode(!0);
    o?.cleanExport(R), R.setAttribute("width", A.w), R.setAttribute("height", A.h), R.setAttribute("viewBox", `${A.x} ${A.y} ${A.w} ${A.h}`), Nt(R, F(), G("show-grid").checked, A), f = new XMLSerializer().serializeToString(R), G("source").value = f;
  }, ve = function(O) {
    const H = G("example-info");
    if (H && (H.replaceChildren(), !!O && (H.append(document.createTextNode(O.description + " ")), O.url))) {
      const q = document.createElement("a");
      q.href = O.url, q.target = "_blank", q.rel = "noopener noreferrer", q.textContent = O.reference, H.append(q);
    }
  }, Ee = function() {
    o.invalidate(), se.setEnabled(!1), c = null, i = null, f = "", J(), ve(Object.values(tt).find((O) => O.source === t.value)), n.textContent = "Input changed — generate to refresh the schematic.";
  }, at = function() {
    if (X(), !(!f || k)) {
      if (Be.enabled() && !o.working()) {
        o.setMode("edit");
        return;
      }
      ie(), o.refreshControls();
    }
  }, ze = function() {
    !G("size").checkValidity() || !G("size").value || k || !f || (o.changeFont(P()), ie());
  }, De = function(O) {
    for (const H of O) {
      const q = JSON.stringify([H.severity, H.line, H.message, H.source]);
      r.has(q) || (r.add(q), s.append({ ...H, category: "Parser / rendering" }));
    }
  }, _e = function() {
    !k && f && $.set(h, { ..._ }), e.querySelector("svg")?.setAttribute("viewBox", `${_.x} ${_.y} ${_.w} ${_.h}`);
    const O = e.querySelector("svg");
    O && Nt(O, F(), G("show-grid").checked, _), o?.rescaleHandles(), G("zoom-level").textContent = Math.round(A.w / _.w * 100) + "%";
  }, E = function(O, H = _.x + _.w / 2, q = _.y + _.h / 2) {
    if (!e.querySelector("svg")) return;
    const x = Math.max(0.05, Math.min(10, _.w * O / A.w)) * A.w / _.w;
    _ = { x: H + (_.x - H) * x, y: q + (_.y - q) * x, w: _.w * x, h: _.h * x }, _e();
  }, D = function(O) {
    const H = new URLSearchParams();
    O && H.set("instance", O);
    const q = H.toString();
    location.hash.slice(1) === q ? (h = O, fe()) : location.hash = q;
  }, I = function() {
    h = new URLSearchParams(location.hash.slice(1)).get("instance") || "";
  }, re = function() {
    const O = !!(b && b !== h && p?.contexts[b]);
    G("selection-actions").hidden = !O, G("open-instance").href = "#" + new URLSearchParams({ instance: b });
  }, Z = function() {
    G("breadcrumbs").replaceChildren();
    const O = (q, x) => {
      const C = document.createElement("button");
      C.type = "button", C.textContent = q, C.onclick = () => D(x), C.disabled = x === h, G("breadcrumbs").append(C);
    };
    if (O("Top", ""), h) {
      const q = p.contexts[h].path;
      for (let x = 0; x < q.length; x++) O(q[x], q.slice(0, x + 1).map(encodeURIComponent).join("/"));
    }
    G("instances").replaceChildren();
    const H = (q, x) => {
      for (const C of q.children) {
        const T = document.createElement("div");
        T.className = "spice-instance-row", T.style.setProperty("--depth", Math.min(x, 8)), T.dataset.instance = C.id;
        const R = document.createElement("a");
        R.href = "#" + new URLSearchParams({ instance: C.id }), R.textContent = C.name + " · " + C.definition, R.title = "Open " + C.id + " as its own sheet";
        const W = document.createElement("span");
        if (W.className = "spice-help", W.textContent = Object.entries(C.params).map(([U, Q]) => U + "=" + Q).join(" · "), T.append(R), W.textContent) {
          const U = document.createElement("details"), Q = document.createElement("summary");
          Q.textContent = "Parameters", U.append(Q, W), T.append(U);
        }
        G("instances").append(T), H(C, x + 1);
      }
    };
    H(p.contexts[h], 0), G("hierarchy-panel").hidden = !p.contexts[h].children.length, G("focus-title").textContent = h ? h + " / " + p.contexts[h].definition : "Top-level schematic", re();
  }, Ae = function(O) {
    let H = !1;
    const q = O.some((C) => C.kind === "netlist"), x = [];
    G("upload-choices").replaceChildren(), G("upload-error").textContent = "";
    for (const C of O) {
      const T = document.createElement("label"), R = document.createElement("span"), W = document.createElement("select");
      R.textContent = C.name, W.setAttribute("aria-label", "Role for " + C.name);
      for (const [Q, te] of [["netlist", "Main netlist"], ["library", "Library / include"]]) {
        const B = document.createElement("option");
        B.value = Q, B.textContent = te, W.append(B);
      }
      const U = !H && (C.kind === "netlist" || C.kind === "unknown" && !q);
      W.value = U ? "netlist" : "library", U && (H = !0), x.push(W), T.append(R, W), G("upload-choices").append(T);
    }
    return G("confirm-upload").onclick = () => {
      try {
        un(O.map((C, T) => ({ ...C, kind: x[T].value }))), ae.close("apply");
      } catch (C) {
        G("upload-error").textContent = C.message;
      }
    }, new Promise((C) => {
      ae.returnValue = "cancel", ae.addEventListener("close", () => C(ae.returnValue === "apply" ? O.map((T, R) => ({ ...T, kind: x[R].value })) : null), { once: !0 }), ae.showModal();
    });
  };
  si(Se), Yo(Se);
  const t = G("input"), e = G("preview"), n = G("status"), s = xi(G);
  let r = /* @__PURE__ */ new Set(), c = null, i = null, l = !1, o = null, d = null, g = [], f = "", u, p, m, w = "", h = "", b = "", k = !1, _ = { x: 0, y: 0, w: 1, h: 1 }, A = { ..._ }, N, M = !0, L = !1, S = !1, v = !1, V = {}, K = !1, $ = /* @__PURE__ */ new Map(), Y = !1;
  try {
    V = JSON.parse(sessionStorage.getItem("spice-libraries-v3") || "{}");
  } catch {
  }
  Se.addEventListener("click", (O) => {
    k && O.target.closest('a[href^="#"]') && O.preventDefault();
  });
  const J = () => {
    G("generate").disabled = k || Y || K || !!o?.working(), G("upload").disabled = k || Y || K || l, G("download-project").disabled = G("open-download").disabled = G("copy").disabled = G("download").disabled = !f || k || Y || o?.working(), G("download-asc").disabled = G("download-asc-bundle").disabled = !f || !c || k || l || !o?.complete();
  }, P = () => ({ font: G("font").value, fontSize: Number(G("size").value), color: Zt, gridSize: G("grid").checked && G("conventional").checked ? $t : 0, detailed: M, conventional: G("conventional").checked }), F = () => u?.layout.report?.gridSize ? Number(G("grid-size").value) : 0, ee = () => ({ verbosity: Number(G("verbosity").value), bulk: G("show-bulk").checked, sources: G("show-sources").checked, unused: G("show-unused").checked });
  X();
  const se = Ko(G, (O, H) => {
    d = O, g = H, ie();
  });
  o = gr(e, G, { report: s.append, applyLayoutTemplate: oe, getNetColor: (O) => {
    const H = g.find((q) => q.bit === O);
    return H && d && (d.auto || d.manual.has(H.name)) ? d.color(H.name) : null;
  }, inspect: (O, H) => {
    const q = u?.components.find((x) => x.name === O);
    if (q)
      b = q.instanceId || "", G("selection").textContent = q.raw, re();
    else if (H?.decoration) {
      b = "";
      const x = Object.values(u.nodes).find((C) => C.bit === H.ports[0]?.bit);
      G("selection").textContent = "Ground symbol · " + (x?.displayName || "0"), re();
    }
  }, changed: (O, H, q) => {
    c = O, i = null, A = q;
    const x = e.querySelector("svg");
    if (x) {
      x.setAttribute("width", String(A.w)), x.setAttribute("height", String(A.h));
      const C = x.querySelector("#spice-layout-report");
      if (C) {
        const T = JSON.parse(C.textContent);
        T.manualWiring = H, T.verifiedTerminals = !H.unrouted, T.geometricConnectivityVerified = !H.unrouted, C.textContent = JSON.stringify(T);
      }
    }
    u && m && (G("json").value = JSON.stringify({ circuit: u, netlist: He(u), hierarchy: m, interactive: { ...H, drawing: O } }, null, 2)), ie(), J();
  } }), G("show-grid").onchange = ie, G("grid-size").onchange = () => {
    ie(), _e();
  };
  async function oe(O, H, q) {
    const x = p, C = t.value, T = P(), R = yr(x, O, H), W = o.snapshotSheets(), U = [], Q = (B) => JSON.stringify(B) === JSON.stringify(T);
    async function te(B) {
      const z = He(B), ne = await ft(z, T), de = new DOMParser().parseFromString(ne.svg, "image/svg+xml").documentElement;
      for (const xe of Object.values(B.nodes)) for (const ye of de.querySelectorAll(".net_" + xe.bit)) ye.setAttribute("data-net", xe.name);
      return { drawing: kt(de, ne.drawing, B, z), svg: de };
    }
    for (const B of R.instances) {
      const z = W.find((Me) => Me.scope === B.source && Q(Me.settings)), ne = W.find((Me) => Me.scope === B.target && Q(Me.settings)), de = await te(B.sourceCircuit), xe = await te(B.targetCircuit), ye = z?.snapshot || de.drawing;
      bt(de.drawing, ye, 4);
      const Ye = /* @__PURE__ */ new Map(), lt = /* @__PURE__ */ new Map();
      for (const Me of xe.svg.querySelectorAll("text")) {
        if (Me.closest("defs")) continue;
        const dt = Me.closest('g[id^="cell_"]')?.id.slice(5) || "", Jt = Ye.get(dt) || 0;
        Ye.set(dt, Jt + 1), lt.set(Rt(dt, Jt), Me.textContent);
      }
      const ct = wr(ye, xe.drawing, B, { targetLabels: lt, targetOverrides: ne?.snapshot.labelOverrides || [] });
      Xt(xe.svg, ct.labelOverrides), U.push({ scope: B.target, topology: B.targetCircuit.topology.signature, settings: T, snapshot: ct, templateSource: B.source });
    }
    if (!q() || p !== x || t.value !== C || !Q(P())) throw Error("Layout template cancelled because the current circuit changed.");
    for (const B of U) o.saveTemplateSheet(B);
    s.append({ category: "Tools", message: "Layout template applied to " + U.length + " subcircuit page(s), including all nested instances." });
  }
  async function Ie(O) {
    k || o.working() || O && !o.canEdit() && (G("grid").checked = !0, G("conventional").checked = !0, await fe(), !o.canEdit()) || (Be.set(O), o.setMode(O), J(), e.focus({ preventScroll: !0 }));
  }
  G("interactive").onclick = () => Ie(Be.enabled() ? "" : "edit"), G("label-edit").onclick = () => Ie(Be.mode() === "text" ? "" : "text"), Se.addEventListener("keydown", (O) => {
    O.key.toLowerCase() !== "t" || O.altKey || O.ctrlKey || O.metaKey || O.repeat || O.target.closest("input,select,textarea,dialog,[contenteditable=true]") || (O.preventDefault(), G("label-edit").click());
  }), G("group").onclick = () => {
    o.toggleGroup(), e.focus({ preventScroll: !0 });
  };
  const Ne = G("clear-wires-dialog");
  let ke = null;
  G("flywire").onclick = () => {
    !o.canEdit() || o.working() || (ke = { tree: p, focus: h }, Ne.showModal());
  }, G("cancel-clear-wires").onclick = () => Ne.close(), G("confirm-clear-wires").onclick = () => {
    const O = ke;
    Ne.close(), !(O?.tree !== p || O?.focus !== h || !Be.enabled() || o.working()) && (o.clear(), J());
  }, Ne.addEventListener("close", () => {
    ke = null, G("flywire").focus({ preventScroll: !0 });
  }), Se.addEventListener("spice:workspacechange", () => {
    Ne.open && Ne.close();
  }), document.addEventListener("keydown", (O) => {
    Ne.open && !(O.altKey && O.key === "Escape") && (O.stopImmediatePropagation(), O.key === "Escape" && (O.preventDefault(), Ne.close()));
  }, { capture: !0 }), G("layout-brush").onclick = () => {
    o.toggleLayoutBrush(), e.focus({ preventScroll: !0 });
  }, G("auto-route").onclick = async () => {
    await o.autoRoute(), J();
  }, G("wire-undo").onclick = () => o.undo(), G("wire-redo").onclick = () => o.redo();
  for (const O of Se.querySelectorAll("[data-editor-mode]")) O.onclick = () => {
    o.chooseTool(O.dataset.editorMode), e.focus({ preventScroll: !0 });
  };
  for (const O of Se.querySelectorAll("[data-editor-arrange]")) O.onclick = () => {
    o.arrange(O.dataset.editorArrange), e.focus({ preventScroll: !0 });
  };
  se.setEnabled(!1), t.value = An;
  try {
    t.value = sessionStorage.getItem("spice-netlist-v2") || An;
  } catch {
  }
  ve(Object.values(tt).find((O) => O.source === t.value)), t.addEventListener("input", () => {
    L = !0, Ee();
  });
  for (const O of ["conventional", "grid"]) G(O).addEventListener("input", () => {
    P().gridSize || (Be.set(""), o.setMode("")), S = !0, Ee();
  });
  for (const O of ["verbosity", "show-bulk", "show-sources", "show-unused"]) G(O).oninput = at;
  G("font").onchange = ze, G("size").oninput = ze, G("size").onchange = () => {
    G("size").value = Math.max(8, Math.min(24, Math.round(Number(G("size").value) || 12))), ze();
  }, new ResizeObserver(() => {
    const O = e.querySelector("svg");
    O && Nt(O, F(), G("show-grid").checked, _);
  }).observe(e), G("zoom-in").onclick = () => E(0.8), G("zoom-out").onclick = () => E(1.25), G("fit").onclick = () => {
    _ = { ...A }, _e();
  };
  const y = (O) => {
    const H = e.querySelector("svg");
    return H ? new DOMPoint(O.clientX, O.clientY).matrixTransform(H.getScreenCTM().inverse()) : null;
  };
  e.addEventListener("wheel", (O) => {
    const H = y(O);
    H && (O.preventDefault(), E(O.deltaY > 0 ? 1.12 : 1 / 1.12, H.x, H.y));
  }, { passive: !1 }), e.addEventListener("pointerdown", (O) => {
    ![0, 1].includes(O.button) || !e.querySelector("svg") || (N = { start: y(O), x: O.clientX, y: O.clientY, view: { ..._ }, moved: !1 }, e.setPointerCapture(O.pointerId));
  }), e.addEventListener("pointermove", (O) => {
    if (!N) return;
    const H = y(O);
    Math.hypot(O.clientX - N.x, O.clientY - N.y) > 4 && (N.moved = !0), _.x += N.start.x - H.x, _.y += N.start.y - H.y, _e();
  }), e.addEventListener("pointerup", (O) => {
    if (!N) return;
    const H = N.moved;
    if (N = null, e.hasPointerCapture(O.pointerId) && e.releasePointerCapture(O.pointerId), !H && !o?.labelEditing()) {
      const q = document.elementFromPoint(O.clientX, O.clientY)?.closest("[data-component]"), x = u?.components.find((C) => C.name === q?.dataset.component);
      x && (b = x.instanceId || "", G("selection").textContent = `${x.raw}
${Object.entries(x.terminals).map(([C, T]) => `${C} → ${T}`).join("   ")}`, x.kind === "X" ? D(x.instanceId) : re());
    }
  }), window.addEventListener("hashchange", () => {
    if (k) {
      v = !0;
      return;
    }
    I(), b = "", fe();
  }), e.addEventListener("pointercancel", () => {
    N = null;
  }), e.addEventListener("keydown", (O) => {
    const H = O.target.closest("[data-instance]");
    if (H && G("edit-tool").value !== "symbol" && !o?.layoutBrushActive() && !o?.labelEditing() && (O.key === "Enter" || O.key === " ")) {
      O.preventDefault(), b = H.dataset.instance, D(b);
      return;
    }
    O.key === "+" || O.key === "=" ? E(0.8) : O.key === "-" ? E(1.25) : O.key.toLowerCase() === "f" ? (_ = { ...A }, _e()) : O.key.startsWith("Arrow") && (O.preventDefault(), _.x += ({ ArrowLeft: -0.08, ArrowRight: 0.08 }[O.key] || 0) * _.w, _.y += ({ ArrowUp: -0.08, ArrowDown: 0.08 }[O.key] || 0) * _.h, _e());
  });
  async function he(O) {
    const H = [], q = [];
    for (const x of o.snapshotSheets()) {
      const { scope: C, settings: T, snapshot: R } = x;
      if (!O.contexts[C]) {
        q.push(C);
        continue;
      }
      const W = Xe(O, { focus: C }), U = Xe(p, { focus: C }), Q = He(W), te = new Set(U.components.filter((ye) => !ye.synthetic).map((ye) => ye.name)), B = W.components.filter((ye) => !ye.synthetic && te.has(ye.name)).length;
      if (!B) {
        q.push(C);
        continue;
      }
      if (JSON.stringify(He(U)) === JSON.stringify(Q)) {
        H.push({ ...x, topology: W.topology.signature, ...x.templateSource && !O.contexts[x.templateSource] ? { templateSource: void 0 } : {} });
        continue;
      }
      (U.components.length !== W.components.length || B < te.size) && q.push(C);
      const z = await ft(Q, T), ne = new DOMParser().parseFromString(z.svg, "image/svg+xml").documentElement;
      for (const ye of Object.values(W.nodes)) for (const Ye of ne.querySelectorAll(".net_" + ye.bit)) Ye.setAttribute("data-net", ye.name);
      const de = kt(ne, z.drawing, W, Q), xe = Mi(R, de, new Set(Pt(ne).map((ye) => ye.id)), T.gridSize);
      if (!xe) {
        q.push(C);
        continue;
      }
      H.push({ scope: C, settings: T, topology: W.topology.signature, snapshot: xe }), s.append({ category: "Layout", message: (C || "Top") + " updated. Existing compatible placements and wiring retained. Use Auto-route for remaining flywires." });
    }
    for (const x of q) $.delete(x);
    o.restoreSheets(H);
  }
  async function fe() {
    if (k) return;
    r = /* @__PURE__ */ new Set(), k = !0, o.invalidate(), se.setEnabled(!1), c = null, i = null, f = "", J(), G("generate").disabled = !0, t.readOnly = !0, G("file").disabled = !0;
    for (const H of Se.querySelectorAll("[data-example], select, input[type=number], input[type=color], input[type=checkbox], #spice-instances button, #spice-breadcrumbs button")) H.disabled = !0;
    a(L ? "Updating schematic…" : "Preparing schematic…"), e.setAttribute("aria-busy", "true");
    let O = [];
    try {
      if (w !== t.value || !p || L) {
        const B = rn(t.value, { files: V });
        if (O = [...B.diagnostics], O.some((ne) => ne.severity === "error")) throw Error("Fix the parser errors below before generating.");
        const z = Mt(B);
        w && p ? (await he(z), z.contexts[h] || (h = "", history.replaceState(null, "", location.pathname + location.search)), b = "") : I(), p = z, m = B, w = t.value;
        try {
          sessionStorage.setItem("spice-netlist-v2", t.value);
        } catch {
        }
      }
      if (O = [...m.diagnostics], De(O), O.some((B) => B.severity === "error")) throw Error("Fix the parser errors below before generating.");
      u = Xe(p, { focus: h });
      for (const B of u.interfaceAliases) O.push({ severity: "info", message: `Instance boundary: ${B.ports.join(" = ")} share parent node ${B.node}. This connection belongs to the parent sheet only; local formal ports remain independent.` });
      const H = He(u);
      P().conventional && O.push(...u.layout.diagnostics);
      const q = await ft(H, P()), x = new DOMParser().parseFromString(q.svg, "image/svg+xml");
      if (x.querySelector("parsererror")) throw Error("Renderer produced invalid SVG.");
      const C = x.documentElement, T = C.querySelector("#spice-layout-report");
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
      A = { x: Math.min(-20, (U?.x ?? 0) - 20), y: Math.min(-20, (U?.y ?? 0) - 20) }, A.w = Math.max(R, U?.right || 0) + 20 - A.x, A.h = Math.max(W, U?.bottom || 0) + 20 - A.y, _ = { ...A }, C.setAttribute("viewBox", `${A.x} ${A.y} ${A.w} ${A.h}`), C.setAttribute("width", String(A.w)), C.setAttribute("height", String(A.h)), C.setAttribute("role", "img"), C.setAttribute("aria-label", u.title || "SPICE schematic"), C.setAttribute("style", "background:white");
      for (const B of u.components) {
        const z = x.getElementById("cell_" + B.name);
        if (!z) throw Error("Renderer omitted component " + B.name);
        z.setAttribute("data-component", B.name), B.kind === "X" && (z.setAttribute("data-instance", B.instanceId), z.setAttribute("role", "button"), z.setAttribute("tabindex", "0"), z.setAttribute("aria-label", "Open " + B.name));
        const ne = x.createElementNS(C.namespaceURI, "title");
        ne.textContent = B.raw + `
Resolved: ` + B.value + `
` + Object.entries(B.terminals).map(([de, xe]) => de + ": " + xe).join(", "), z.prepend(ne);
      }
      for (const B of Object.values(u.nodes))
        for (const z of C.querySelectorAll(".net_" + B.bit)) {
          z.setAttribute("data-net", B.name);
          const ne = x.createElementNS(C.namespaceURI, "title");
          ne.textContent = "Node " + B.displayName, z.append(ne);
        }
      const Q = u.components.filter((B) => B.kind === "K").map((B) => ({ name: B.name, inductors: B.coupledInductors, value: B.value }));
      if (Q.length) {
        const B = x.createElementNS(C.namespaceURI, "metadata");
        B.setAttribute("id", "spice-magnetic-couplings"), B.textContent = JSON.stringify(Q), C.append(B);
        for (const z of Q) for (const ne of z.inductors) {
          const de = x.getElementById("cell_" + ne);
          if (!de) continue;
          const xe = x.createElementNS(C.namespaceURI, "circle"), ye = [...de.children].find((Me) => Me.getAttribute("s:pid") === "A"), Ye = ye?.getAttribute("s:position"), lt = { left: [6, -8], right: [-6, -8], top: [-8, 6], bottom: [-8, -6] }[Ye] || [0, 0];
          for (const [Me, dt] of Object.entries({ cx: Number(ye?.getAttribute("s:x")) + lt[0], cy: Number(ye?.getAttribute("s:y")) + lt[1], r: 3, fill: P().color, stroke: "none", "data-coupling": z.name })) xe.setAttribute(Me, String(dt));
          const ct = x.createElementNS(C.namespaceURI, "title");
          ct.textContent = z.name + " · dotted terminal: " + z.inductors.join(", "), xe.append(ct), de.append(xe);
        }
      }
      c = q.drawing, f = new XMLSerializer().serializeToString(C), G("source").value = f, e.replaceChildren(document.importNode(C, !0)), _e();
      const te = O.filter((B) => B.severity === "warning").length;
      n.textContent = `${u.components.filter((B) => !B.synthetic).length} components · ${Object.keys(u.nodes).length} nodes · ${u.topology.leafCount} primitive devices verified${u.interfaceAliases.length ? " · Parent-connected ports: " + u.interfaceAliases.map((B) => B.ports.join(" = ")).join("; ") + "." : ""}${te ? " · Review " + te + " warning(s); drawing may be partial." : " · Schematic ready."}`, n.textContent += ` Layout rules v${gt}.`, u.layout.report?.gridVerified && (n.textContent += ` Grid ${u.layout.report.gridSize}.`), u.layout?.report?.powerOrderViolations && (n.textContent += ` Layout: ${u.layout.report.powerOrderViolations} DC ordering preference(s) unmet; see messages.`), u.layout?.report?.groundPlacement?.startsWith("ELK fallback") && (n.textContent += " Ground marker: routed fallback; no safe short attachment found."), s.append({ message: n.textContent, category: "Rendering", severity: te ? "warning" : "info" }), G("json").value = JSON.stringify({ circuit: u, netlist: H, hierarchy: m }, null, 2), P().gridSize || Be.set(""), o.mount(e.querySelector("svg"), c, u, H, P(), { scope: h }), se.setCircuit(u, t.value, L), o.stats().unrouted && (n.textContent += " " + o.stats().unrouted + " connection(s) pending. Use Auto-route or wire manually."), L = !1, S = !1, $.has(h) ? _ = { ...$.get(h) } : (_ = { ...A }, $.set(h, { ..._ })), _e(), G("selection").textContent = "Click a component to inspect its original statement and pin connections.", Z();
    } catch (H) {
      if (e.replaceChildren(), f = "", G("source").value = "", G("json").value = "", G("nets").replaceChildren(), G("selection").textContent = "", a(H.message, { severity: "error" }), !p)
        G("hierarchy-panel").hidden = !0, G("selection-actions").hidden = !0, G("breadcrumbs").replaceChildren();
      else if (!p.contexts[h]) {
        const q = document.createElement("button");
        q.type = "button", q.textContent = "Return to Top", q.onclick = () => D(""), G("breadcrumbs").replaceChildren(q);
      }
      se.setEnabled(!1), H.diagnostics && (O = H.diagnostics), O.some((q) => q.severity === "error") || O.push({ severity: "error", line: 0, message: H.message }), De(O);
    } finally {
      k = !1, G("generate").disabled = !1, t.readOnly = !1, G("file").disabled = !1;
      for (const H of Se.querySelectorAll("[data-example], select, input[type=number], input[type=color], input[type=checkbox], #spice-instances button")) H.disabled = !1;
      p && p.contexts[h] && Z(), se.setEnabled(!!f), o.refreshControls(), e.setAttribute("aria-busy", "false"), J(), v && (v = !1, I(), queueMicrotask(fe));
    }
  }
  G("generate").onclick = () => {
    if (!L && !S && f && t.value === w) {
      s.append({ category: "Rendering", message: "Up to date. Layout and manual wiring unchanged." });
      return;
    }
    return fe();
  };
  for (const O of Se.querySelectorAll("[data-example]")) O.onclick = () => {
    const H = tt[O.dataset.example];
    t.value = H.source, Ee(), o.clearSheets(), $.clear(), p = null, w = "", L = !1, h = "", history.replaceState(null, "", location.pathname + location.search), ve(H), fe();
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
      if (k || Y || K) {
        O.target.value = "";
        return;
      }
      K = !0, J();
      try {
        if (H.length > 64 || H.reduce((W, U) => W + U.size, 0) > Fn) throw Error("Upload exceeds 64 files or 32 MB.");
        const q = await Promise.all(H.map(async (W) => ({ name: W.webkitRelativePath || W.name, text: await qo(W) }))), x = zo(q, t.value), C = x.needsChoice ? await Ae(x.files) : x.files;
        if (!C) {
          s.append({ category: "Files", message: "Upload cancelled. Current work was kept." });
          return;
        }
        const T = un(C);
        if (T.project) {
          await ge(T.project.text);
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
        o.invalidate(), T.netlist && (o.clearSheets(), $.clear(), p = null, w = "", L = !1, t.value = T.netlist.text, ve(Object.values(tt).find((W) => W.source === t.value)), h = "", b = "", history.replaceState(null, "", location.pathname + location.search)), T.netlist || (L = !0), s.append({ category: "Files", message: (T.netlist ? "Opened " + T.netlist.name + ". " : "") + T.libraries.length + " library file(s) loaded." }), await fe();
      } catch (q) {
        a("File could not be opened: " + q.message, { severity: "error", category: "Files" });
      } finally {
        K = !1, O.target.value = "", J();
      }
    }
  };
  async function ge(O) {
    Y = !0, J();
    const H = Se.inert;
    Se.inert = !0;
    try {
      const q = Qn(O), x = rn(q.source, { files: q.libraries });
      if (x.diagnostics.some((R) => R.severity === "error")) throw Error("Project netlist has parser errors. Current work was kept.");
      const C = Mt(x);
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
          if (!ne || z.ports.length !== Object.keys(ne.terminals).length || z.ports.some((de) => W.nodes[ne.terminals[de.pin]]?.bit !== de.bit)) throw Error("Saved pin connectivity differs from the netlist: " + z.id);
          U.delete(z.id);
        }
        if (U.size) throw Error("Saved sheet omits components.");
        a("Checking saved sheet " + (R.scope || "Top") + "…", { category: "Files" });
        const Q = He(W), te = await ft(Q, R.settings), B = new DOMParser().parseFromString(te.svg, "image/svg+xml").documentElement;
        for (const z of Object.values(W.nodes)) for (const ne of B.querySelectorAll(".net_" + z.bit)) ne.setAttribute("data-net", z.name);
        Xt(B, R.snapshot.labelOverrides), bt(kt(B, te.drawing, W, Q), R.snapshot, R.settings.gridSize);
      }
      q.sheets.some((R) => R.scope === q.focus && JSON.stringify(R.settings) === JSON.stringify(q.settings)) || (a("Checking current sheet…", { category: "Files" }), await ft(He(Xe(C, { focus: q.focus })), q.settings)), o.invalidate(), o.restoreSheets(q.sheets), $ = new Map(q.sheets.filter((R) => R.view).map((R) => [R.scope, R.view])), $.set(q.focus, q.view), t.value = q.source, V = q.libraries, p = C, m = x, w = q.source, h = q.focus, b = "";
      for (const R of ["font", "size"]) G(R).value = R === "font" ? q.settings.font : q.settings.fontSize;
      M = q.settings.detailed, L = !1;
      const T = q.display || { verbosity: 4, bulk: !0, sources: !0, unused: !0 };
      G("verbosity").value = T.verbosity, X();
      for (const [R, W] of Object.entries({ "show-bulk": T.bulk, "show-sources": T.sources, "show-unused": T.unused, conventional: q.settings.conventional, grid: !!q.settings.gridSize, "show-grid": q.showGrid })) G(R).checked = W;
      Be.set(q.labelEditing ? "text" : q.interactive ? "edit" : ""), G("grid-size").value = q.displayGridStep, history.replaceState(null, "", location.pathname + location.search + (h ? "#" + new URLSearchParams({ instance: h }) : "")), se.restore(q.colors), ve(Object.values(tt).find((R) => R.source === t.value));
      try {
        sessionStorage.setItem("spice-libraries-v3", JSON.stringify(V)), sessionStorage.setItem("spice-netlist-v2", t.value);
      } catch {
      }
      s.append({ category: "Files", message: Object.keys(V).length + " project library file(s) loaded." }), await fe(), f && (n.textContent += " Project restored.", s.append({ message: "Project restored.", category: "Files" }));
    } finally {
      Se.inert = H, Y = !1, J();
    }
  }
  const me = G("download-dialog");
  Se.addEventListener("spice:workspacechange", () => {
    me.open && me.close();
  }), G("open-download").onclick = () => {
    J(), me.showModal();
  }, G("close-download").onclick = () => me.close(), me.addEventListener("click", (O) => {
    if (O.target !== me) return;
    const H = me.getBoundingClientRect();
    (O.clientX < H.left || O.clientX > H.right || O.clientY < H.top || O.clientY > H.bottom) && me.close();
  }), document.addEventListener("keydown", (O) => {
    me.open && !(O.altKey && O.key === "Escape") && (O.stopImmediatePropagation(), O.key === "Escape" && (O.preventDefault(), me.close()));
  }, { capture: !0 }), G("upload").onclick = () => G("file").click(), G("download-project").onclick = () => {
    try {
      const O = o.snapshotSheets().filter((C) => p?.contexts[C.scope] && Xe(p, { focus: C.scope }).topology.signature === C.topology).map((C) => ({ ...C, ...$.has(C.scope) ? { view: $.get(C.scope) } : {} })), H = pr({ source: t.value, libraries: V, settings: P(), display: ee(), displayGridStep: Number(G("grid-size").value), showGrid: G("show-grid").checked, interactive: Be.enabled(), flywire: !1, labelEditing: o.labelEditing(), focus: h, view: { ..._ }, colors: se.snapshot(), sheets: O });
      me.close();
      const q = URL.createObjectURL(new Blob([H], { type: "application/json;charset=utf-8" })), x = document.createElement("a");
      x.href = q, x.download = "spice-schematic.spiceproj", x.click(), setTimeout(() => URL.revokeObjectURL(q), 1e3), a("Project saved. Upload the .spiceproj file to resume editing.", { category: "Files" });
    } catch (O) {
      a("Project save failed: " + O.message, { severity: "error", category: "Files" });
    }
  }, G("download").onclick = () => {
    me.close();
    const O = URL.createObjectURL(new Blob([f], { type: "image/svg+xml;charset=utf-8" })), H = document.createElement("a");
    H.href = O, H.download = "spice-schematic.svg", H.click(), setTimeout(() => URL.revokeObjectURL(O), 1e3), a("SVG downloaded.", { category: "Export" });
  };
  async function je(O) {
    const H = c;
    if (!(!H || k || l)) {
      l = !0, J(), a("Generating ASC from the selected layout and checking connections…", { category: "Export" });
      try {
        const { exportAsc: q } = await import("./asc-export-ZMRJh8vg.js");
        if (c !== H) throw Error("Schematic changed. Generate again before exporting ASC.");
        i ||= q({ tree: p, circuit: u, drawing: H, source: t.value, libraries: V });
        const x = O ? i.zip : i.ascBytes, C = URL.createObjectURL(new Blob([x], { type: O ? "application/zip" : "application/octet-stream" })), T = document.createElement("a");
        T.href = C, T.download = O ? "spice-schematic-asc.zip" : "spice-schematic.asc", T.click(), setTimeout(() => URL.revokeObjectURL(C), 1e3), n.textContent = "ASC connections verified · " + i.manifest.audit.symbols + " symbols. " + (O ? "Extract all files together, then open spice-schematic.asc in LTspice." : "This ASC requires its generated .asy symbols. Download the ASC bundle and keep all files together."), i.manifest.warnings.length && (n.textContent += " " + i.manifest.warnings.join(" ")), s.append({ message: n.textContent, category: "Export", severity: i.manifest.warnings.length ? "warning" : "info" });
      } catch (q) {
        a("ASC export failed: " + q.message, { severity: "error", category: "Export" });
      } finally {
        l = !1, J();
      }
    }
  }
  G("download-asc").onclick = () => {
    me.close(), je(!1);
  }, G("download-asc-bundle").onclick = () => {
    me.close(), je(!0);
  }, G("copy").onclick = async () => {
    try {
      await navigator.clipboard.writeText(f), a("SVG source copied to clipboard.", { category: "Export" });
    } catch {
      G("source-details").open = !0, G("source").focus(), G("source").select(), a("Clipboard unavailable. SVG source selected — press Ctrl+C / ⌘C.", { severity: "warning", category: "Export" });
    }
  }, fe();
}
export {
  Ht as b,
  Mt as e,
  rt as l,
  Ct as n,
  wo as p,
  qn as s
};
