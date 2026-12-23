const Vn = { 1: "a", 2: "b", 3: "c", 4: "d", 5: "e", 6: "_Q", 7: "Q", 8: "com" }, Gn = { 1: "in", 6: "_Q", 7: "Q", 8: "com" }, Fn = { 1: "CLK", 6: "Phi2", 7: "Phi1", 8: "com" }, Qn = { 1: "D", 3: "CLK", 4: "PRE", 5: "CLR", 6: "_Q", 7: "Q", 8: "com" }, zn = { 1: "in", 2: "in-", 6: "_Q", 7: "Q", 8: "com" }, qn = { 1: "a", 2: "b", 3: "c", 4: "d", 5: "e", 6: "_Q", 7: "Q", 8: "com" }, Hn = { 1: "a", 2: "b", 7: "Q", 8: "com" }, Wn = { 1: "S", 2: "R", 6: "_Q", 7: "Q", 8: "com" }, Xn = { 1: "a", 2: "b", 3: "c", 4: "d", 5: "e", 6: "_Q", 7: "Q", 8: "com" }, $n = { 1: "FM", 2: "AM", 6: "COS", 7: "SIN", 8: "com" }, Kn = { 1: "invin", 2: "noninvin", 3: "mult+", 4: "mult-", 5: "-V", 6: "+V", 7: "out", 8: "com" }, Yn = { 1: "in+", 2: "in-", 3: "CLK", 4: "S/H", 7: "out", 8: "com" }, Zn = { 1: "invin", 2: "noninvin", 7: "out", 8: "com" }, Cn = {
  AND: Vn,
  BUF: Gn,
  COUNTER: Fn,
  DFLOP: Qn,
  SCHMITT: zn,
  OR: qn,
  PHASEDET: Hn,
  SRFLOP: Wn,
  XOR: Xn,
  MODULATOR: $n,
  OTA: Kn,
  SAMPLEHOLD: Yn,
  VARISTOR: Zn
}, Jn = "A B C D E F G H I J K L M O Q R S T U V W X Z @ & Ö", Je = (t) => t.toLowerCase(), Yt = (t) => t === void 0 || t.includes("=") || /^(?:off|on)$/i.test(t), eo = (t) => t.replace(/^\(/, "").replace(/\)$/, "").split(/[\s,]+/).filter(Boolean);
function to(t, e) {
  const o = (S) => e[Je(S || "")] || Object.entries(e).find(([y]) => y.startsWith(Je(S || "") + "."))?.[1], s = t[0][0].toUpperCase();
  let r = [], a = [], f = "", i = "", l = [], n = [], d = 0, g = "", p = "", u = "", h = !0;
  if ("RLC".includes(s))
    r = ["A", "B"], i = Je(s) + "_v";
  else if ("DVIB".includes(s))
    r = ["+", "-"], i = s === "D" ? "d_v" : s === "B" ? "spice_b" : Je(s);
  else if (s === "Q") {
    r = ["C", "B", "E"], !o(t[4]) && (o(t[5]) || !Yt(t[5]) && !/^[+\-\d.{'"]/.test(t[5])) && r.push("S"), f = t[r.length + 1] || "";
    const S = o(f)?.type;
    h = ["NPN", "PNP"].includes(S), i = h ? (r.length === 3 ? "q_" : "spice_q4_") + Je(S) : "spice_q" + r.length;
  } else if (s === "M") {
    const S = o(t[4]), y = o(t[5]), x = S?.type === "VDMOS" || !y && (!t[5] || Yt(t[5]));
    r = x ? ["D", "G", "S"] : ["D", "G", "S", "B"], f = t[r.length + 1] || "";
    const k = o(f), C = k?.type;
    if (x && k && C !== "VDMOS") throw Error("Monolithic NMOS/PMOS requires a bulk terminal; three-terminal form requires VDMOS.");
    if (!x && C === "VDMOS") throw Error("VDMOS requires exactly D/G/S terminals.");
    h = ["NMOS", "PMOS", "VDMOS"].includes(C);
    let I = null, _ = k;
    const O = /* @__PURE__ */ new Set();
    for (; _ && !O.has(_.name) && (O.add(_.name), I = /\bpchan(?:\s*=\s*([+\-\d.e]+))?/i.exec(_.raw), !I); )
      _ = o(_.baseModel);
    const R = C === "PMOS" || C === "VDMOS" && I && (I[1] === void 0 || Number(I[1]) >= 0.5);
    i = h ? "spice_" + (R ? "pmos" : "nmos") + (x ? "3" : "") : "spice_m";
  } else if ("JZ".includes(s)) {
    f = t[4] || "";
    const S = o(f)?.type, y = s === "Z" && ["NIGBT", "PIGBT"].includes(S);
    r = y ? ["C", "G", "E"] : ["D", "G", "S"], h = s === "J" ? ["NJF", "PJF"].includes(S) : ["NMF", "PMF", "NIGBT", "PIGBT"].includes(S), i = "spice_" + (y ? "igbt" : s === "J" ? "jfet" : "mesfet") + "_" + (/^P/.test(S || "") ? "p" : "n");
  } else if ("EFGH".includes(s)) {
    r = ["+", "-"], i = "spice_" + Je(s);
    let S = 3, y = /^poly\s*\(\s*(\d+)\s*\)$/i.exec(t[S] || "");
    if (/^poly$/i.test(t[S] || "") && (y = /^\(\s*(\d+)\s*\)$/.exec(t[++S] || ""), !y))
      throw Error("POLY requires a dimension.");
    if (y) {
      const x = Number(y[1]);
      if (x > 128) throw Error("POLY supports at most 128 controlling variables.");
      let k = S + 1, C = [];
      const I = "EG".includes(s), _ = x * (I ? 2 : 1);
      for (; C.length < _ && k < t.length; ) C.push(...eo(t[k++]));
      if (C.length !== _ || k >= t.length) throw Error("POLY control count or coefficient list is incomplete.");
      if (I) {
        for (let O = 0; O < x; O++) r.push("C" + (O + 1) + "+", "C" + (O + 1) + "-");
        a = [t[1], t[2], ...C];
      } else l = C;
      d = k, g = "POLY(" + x + ") " + (I ? "" : C.join(" ") + " "), p = "POLY", I && (i = "spice_device");
    } else /^(?:value|vol|cur|table|laplace|[VI]\s*=)/i.test(t[3] || "") || t[3]?.startsWith("{") ? p = "BEHAVIORAL" : "EG".includes(s) ? (r.push("C+", "C-"), p = /\blaplace\s*=/i.test(t.slice(5).join(" ")) ? "LAPLACE" : /\btable\s*=/i.test(t.slice(5).join(" ")) ? "TABLE" : "LINEAR") : (l = [t[3]], d = 4, g = t[3] + " ");
    u = { E: "VCVS", G: "VCCS", F: "CCCS", H: "CCVS" }[s] + (p ? " · " + p : "");
  } else if (s === "S")
    r = ["A", "B", "C+", "C-"], f = t[5] || "", i = "spice_device", u = "Voltage switch";
  else if (s === "W")
    r = ["A", "B"], l = [t[3]], f = t[4] || "", d = 3, i = "spice_device", u = "Current switch";
  else if ("TO".includes(s))
    r = ["L+", "L-", "R+", "R-"], s === "O" && (f = t[5] || ""), i = "spice_device", u = s === "T" ? "Transmission line" : "Lossy line";
  else if (s === "U")
    r = ["N1", "N2", "COM"], f = t[4] || "", i = "spice_device", u = "Distributed RC";
  else if (s === "A")
    r = Array.from({ length: 8 }, (S, y) => "P" + (y + 1)), i = "spice_device", u = t[9] || "A function";
  else if (s === "K") {
    if (t.length < 4) throw Error("Mutual coupling requires at least two inductors and a coefficient.");
    if (n = t.slice(1, -1), n.some((S) => !/^L/i.test(S.split(":").at(-1)))) throw Error("K references must name inductors.");
    d = t.length - 1, i = "spice_coupling", u = "Magnetic coupling", g = n.join(" ") + " · k=";
  } else if (s === "@")
    r = ["IN", "OUT"], i = "spice_device", u = "FRA";
  else if (s === "&")
    r = ["O+", "O-", "I+", "I-"], i = "spice_device", u = "FRA probe";
  else if (s === "Ö")
    r = ["OUT", "V+", "V-", "IN-", "IN+"], i = "spice_device", u = "Transconductance";
  else throw Error("Unknown LTspice element prefix: " + s);
  if (d || (d = r.length + 1), a.length || (a = t.slice(1, r.length + 1)), a.length !== r.length) throw Error("Incomplete terminal list: expected " + r.length + " nodes.");
  if (t.length <= d && !["&", "Ö"].includes(s)) throw Error("Missing value, model, or expression after " + r.length + " terminals.");
  if (a.some((S) => /[=()]/.test(S) && !/^\{[\s\S]*\}$/.test(S))) throw Error("Invalid terminal token; check terminal count.");
  if (s === "B" && !/\b[VIPR]\s*=/i.test(t.slice(d).join(" "))) throw Error("Behavioral source requires V=, I=, R= or P=.");
  if (s === "B" && /^R\s*=/i.test(t.slice(d).join(" ")) && (i = "spice_br"), s === "D" && (f = t[3] || ""), s === "@") {
    const S = t.slice(d).join(" ");
    for (const y of S.matchAll(/\b(refnode|intnode)\s*=\s*(\{[^}]*\}|"[^"]*"|[^\s]+)/gi))
      r.push(y[1].toUpperCase()), a.push(y[2]);
  }
  if (s === "A" && !t[9]) throw Error("A element requires eight terminals followed by its function name.");
  if (l.some((S) => !S)) throw Error("Missing controlling voltage source.");
  const m = r.map((S, y) => s === "A" && Cn[(t[9] || "").toUpperCase()]?.[String(y + 1)] || S);
  return { kind: s, pins: r, nodeTokens: a, pinLabels: m, model: f, type: i, controlSource: l[0] || "", controlSources: l, coupledInductors: n, value: g + t.slice(d).join(" "), sourceMode: p, symbol: u, polarityKnown: h };
}
const no = Jn, oo = new Set(no.split(" ")), Rt = () => /* @__PURE__ */ Object.create(null), Me = (t) => t.toLowerCase();
function Nt(t) {
  const e = [], o = [];
  let s = "", r = 0, a = "";
  for (let f = 0; f < t.length; f++) {
    const i = t[f];
    if (a) {
      s += i, i === a && t[f - 1] !== "\\" && (a = "");
      continue;
    }
    if (i === '"' || i === "'") {
      a = i, s += i;
      continue;
    }
    if (!r && (i === ";" || i === "$" && (!f || /\s/.test(t[f - 1])))) break;
    if ("({".includes(i) && (o.push(i), r++), ")}".includes(i) && (r--, o.pop() !== (i === ")" ? "(" : "{")))
      throw Error("Unbalanced expression delimiters.");
    /\s/.test(i) && !r ? (s && e.push(s), s = "") : s += i;
  }
  if (r || a) throw Error("Unclosed expression or quoted string.");
  return s && e.push(s), e;
}
function ro(t, e = {}) {
  const o = [], s = [], r = [], a = Object.assign(Rt(), e.models), f = Rt(), i = (y, x, k) => o.push({ severity: y, line: x, message: k });
  if (typeof t != "string") throw TypeError("Netlist must be a string.");
  if (t.length > 16e6) throw Error("Expanded netlist exceeds 16 MB.");
  const l = [];
  t.replace(/^\uFEFF/, "").split(/\r?\n/).forEach((y, x) => {
    const k = y.trim();
    !k || k.startsWith("*") || (k.startsWith("+") ? l.length ? l.at(-1).text += " " + k.slice(1).trim() : i("error", x + 1, "Continuation has no preceding statement.") : l.push({ line: x + 1, text: k }));
  });
  for (const y of l) {
    try {
      y.tokens = Nt(y.text);
    } catch (k) {
      i("error", y.line, k.message), y.tokens = [];
    }
    const x = y.tokens;
    if (/^\.model$/i.test(x[0] || ""))
      if (x.length < 3) i("error", y.line, ".model requires a name and device type.");
      else {
        const k = /^ako:(.+)$/i.exec(x[2]), C = k && x[3] && !x[3].startsWith("(") ? x[3].split("(")[0].toUpperCase() : "";
        a[Me(x[1])] = { name: x[1], type: k ? C : x[2].split("(")[0].toUpperCase(), baseModel: k?.[1] || "", raw: y.text };
      }
  }
  const n = /* @__PURE__ */ new Set();
  function d(y) {
    const x = a[Me(y)];
    if (!x) return "";
    if (x.type) return x.type;
    if (n.has(Me(y))) throw Error("Circular AKO model inheritance: " + y);
    return n.add(Me(y)), x.type = d(x.baseModel), n.delete(Me(y)), x.type;
  }
  for (const y of Object.values(a)) if (y.baseModel && !y.type)
    try {
      d(y.name);
    } catch (x) {
      i("error", 0, x.message);
    }
  let g = "", p = 0, u = !1, h = !1;
  const m = /* @__PURE__ */ new Set(), S = /* @__PURE__ */ new Set([".title", ".model", ".param", ".func", ".tran", ".ac", ".dc", ".op", ".options", ".option", ".ic", ".nodeset", ".save", ".probe", ".print", ".plot", ".meas", ".measure", ".temp", ".step", ".global", ".backanno", ".width", ".four", ".noise", ".pz", ".tf", ".sens"]);
  for (const { line: y, text: x, tokens: k } of l) {
    if (!k.length) continue;
    const C = Me(k[0]);
    if (h) {
      i("warning", y, "Statement after .end is not rendered: " + x);
      continue;
    }
    if (C === ".control") {
      u = !0, i("warning", y, ".control script retained but not executed or rendered.");
      continue;
    }
    if (C === ".endc") {
      u = !1;
      continue;
    }
    if (u) continue;
    if (C === ".subckt") {
      p++, i("error", y, "Use parseHierarchy() for subcircuit definitions.");
      continue;
    }
    if (C === ".ends") {
      p ? p-- : i("error", y, "Unmatched .ends.");
      continue;
    }
    if (p) continue;
    if (C === ".end") {
      h = !0;
      continue;
    }
    if (C.startsWith(".")) {
      s.push({ line: y, text: x }), C === ".title" ? g = k.slice(1).join(" ") : [".protect", ".unprotect", ".prot", ".unprot"].includes(C) ? i("error", y, "Protected/encrypted model bodies cannot be expanded. Provide an unencrypted definition.") : [".if", ".elseif", ".else", ".endif", ".connect", ".alias"].includes(C) ? i("error", y, "Topology-changing directive is unsupported: " + x) : S.has(C) || i("warning", y, "Directive retained but not resolved: " + x);
      continue;
    }
    const I = k[0][0].toUpperCase();
    if (!oo.has(I)) {
      y === 1 && !/\d/.test(k[0]) && k.length > 1 && I !== "X" ? (g = x, i("warning", y, "First line treated as a SPICE title; use .title for an unambiguous title.")) : i("warning", y, `Unsupported ${I} device was not rendered: ${x}`);
      continue;
    }
    const _ = I === "M" || I === "Q" ? 5 : 4;
    if (y === 1 && !/\d/.test(k[0]) && (k.length < _ || I === "T" && !/\b(?:zo|z0)\s*=/i.test(x))) {
      g = x, i("info", y, "SPICE title: " + x);
      continue;
    }
    try {
      if (m.has(C)) throw Error("Duplicate component name (SPICE names are case insensitive).");
      const O = to(k, a), { pins: R, nodeTokens: E, ...v } = O;
      O.polarityKnown || i("warning", y, `${k[0]}: model polarity unknown; explicit ${R.join("/")} terminals retained.`);
      const V = Rt();
      R.forEach((X, q) => {
        const $ = Me(E[q]);
        f[$] || (f[$] = { name: $, displayName: k[q + 1], bit: Object.keys(f).length + 2, terminals: [] }), f[$].terminals.push({ component: k[0], pin: X }), V[X] = $;
      }), r.push({ ...v, name: k[0], terminals: V, line: y, raw: x }), m.add(C);
    } catch (O) {
      i("error", y, `${k[0]}: ${O.message} Statement: ${x}`);
    }
  }
  p && i("error", 0, "Unclosed .subckt definition."), u && i("error", 0, "Unclosed .control block."), r.length || i("error", 0, "No supported components to render."), r.length > 300 && i("error", 0, "Phase 1 supports up to 300 components per drawing.");
  for (const y of r) {
    for (const x of y.controlSources || []) !x.includes(":") && !r.some((k) => Me(k.name) === Me(x) && k.kind === "V") && i("error", y.line, `${y.name}: controlling voltage source ${x} was not found.`);
    for (const x of y.coupledInductors || []) !x.includes(":") && !r.some((k) => Me(k.name) === Me(x) && k.kind === "L") && i("error", y.line, `${y.name}: coupled inductor ${x} was not found.`);
    (y.kind === "B" || y.type === "spice_b") && i("info", y.line, `${y.name}: expression retained verbatim; V()/I() references are dependencies, not electrical terminals.`);
  }
  return { title: g, components: r, nodes: f, models: a, directives: s, diagnostics: o };
}
const He = (t) => t.replace(/^['"]|['"]$/g, "").replace(/\\/g, "/").replace(/^\.\//, "").toLowerCase(), Zt = (t) => He(t).split("/").at(-1);
function io(t, { files: e = {}, filename: o = "input.cir" } = {}) {
  const s = new Map(e instanceof Map ? e : Object.entries(e)), r = [], a = [], f = [];
  let i = 0;
  const l = (d, g) => {
    const p = He(g).split("/").slice(0, -1).concat(He(d)).join("/"), u = [...s].filter(([m]) => He(m) === He(d) || He(m) === p);
    if (u.length === 1) return u[0];
    const h = [...s].filter(([m]) => Zt(m) === Zt(d));
    if (h.length !== 1) throw Error(h.length ? "Ambiguous library filename: " + d : "Missing library " + d + ". Add this file using Upload.");
    return h[0];
  };
  function n(d, g, p = "", u = []) {
    const h = He(g) + ":" + p.toLowerCase();
    if (u.includes(h)) throw Error("Circular library include: " + [...u, h].join(" → "));
    if (u.length > 32) throw Error("Library nesting exceeds 32 levels.");
    const m = [], S = /^\s*\.endl\b/im.test(d);
    let y = !p;
    const x = (C, I) => {
      if (i += C.length, i > 16e6) throw Error("Expanded library input exceeds 16 MB.");
      f.push(C), a.push({ file: g, line: I + 1 });
    };
    if (d.replace(/^\uFEFF/, "").split(/\r?\n/).forEach((C, I) => {
      const _ = C.trim();
      if (/^\.lib\b/i.test(_) && S) {
        const O = Nt(_);
        if (O.length === 2 && !/[.\\/]/.test(O[1])) {
          m.push(O[1].toLowerCase()), O[1].toLowerCase() === p.toLowerCase() && (y = !0), x("* Library section " + O[1], I);
          return;
        }
      }
      if (/^\.endl\b/i.test(_)) {
        m.pop(), x("* End library section", I);
        return;
      }
      if (p && m.length && !m.includes(p.toLowerCase())) {
        x("* Unselected library section", I);
        return;
      }
      if (/^\.(?:include|inc|lib)\b/i.test(_))
        try {
          const O = Nt(_);
          if (!O[1]) throw Error("Include requires a filename.");
          const [R, E] = l(O[1], g);
          x("* Included " + R, I), n(E, R, O[2] || "", [...u, h]);
        } catch (O) {
          r.push({ severity: "error", line: I + 1, source: g, message: O.message }), x("* Unresolved include", I);
        }
      else x(C, I);
    }), !y) throw Error("Library section " + p + " not found in " + g);
  }
  try {
    n(t, o);
  } catch (d) {
    r.push({ severity: "error", line: 0, source: o, message: d.message });
  }
  return { source: f.join(`
`), origins: a, diagnostics: r };
}
function so(t) {
  const e = [], o = /* @__PURE__ */ new Map(), s = [0], r = [];
  t.split(/\r?\n/).forEach((i, l) => {
    const n = i.trim();
    /^\.subckt\b/i.test(n) && (s.push(l + 1), o.set(l + 1, [])), s.at(-1) ? o.get(s.at(-1)).push({ raw: i, line: l + 1 }) : e[l] = i, /^\.ends\b/i.test(n) && s.length > 1 && s.pop();
  });
  const a = Jt(Array.from({ length: t.split(/\r?\n/).length }, (i, l) => e[l] || "").join(`
`));
  r.push(...a.diagnostics);
  const f = /* @__PURE__ */ new Map();
  for (const [i, l] of o) {
    const n = Jt(l.map((d) => d.raw).join(`
`));
    f.set(i, n.layout), r.push(...n.diagnostics.map((d) => ({ ...d, line: l[d.line - 1]?.line || i })));
  }
  return { layout: a.layout, scopes: f, diagnostics: r };
}
function Jt(t) {
  const e = [], o = [];
  let s = !1, r = !1, a = 0;
  if (t.split(/\r?\n/).forEach((x, k) => {
    const C = x.trim();
    if (/^\*\s*@layout\s+begin\b/i.test(C)) {
      (r || s) && e.push({ severity: "error", line: k + 1, message: "Only one @layout block is allowed." }), /^\*\s*@layout\s+begin\s+v1\s*$/i.test(C) || e.push({ severity: "error", line: k + 1, message: "Expected @layout begin v1." }), r = !0, s = !0, a = k + 1;
      return;
    }
    if (/^\*\s*@layout\s+end\s*$/i.test(C)) {
      s || e.push({ severity: "error", line: k + 1, message: "Unexpected @layout end." }), s = !1;
      return;
    }
    s && (C.startsWith("*") ? o.push(C.slice(1).trim()) : e.push({ severity: "error", line: k + 1, message: "Every @layout line must be a SPICE * comment." }));
  }), s && e.push({ severity: "error", line: a, message: "Unclosed @layout block." }), !r) return { layout: null, diagnostics: e };
  const f = o.join(" "), i = f.match(/[A-Za-z_@][\w./%:@-]*|\d+|[{}]|\S/g) || [], l = [], n = [], d = [], g = [];
  let p = 0, u = 0, h = 10;
  const m = () => i[p++], S = () => {
    const x = m();
    if (!x || !/^[A-Za-z_@][\w./%:@-]*$/.test(x)) throw Error("Expected layout identifier, got " + x);
    return x;
  };
  function y(x) {
    if (l.length >= 256) throw Error("Layout description exceeds 256 groups.");
    const k = x ? S() : "@row" + u++, C = m();
    if (!["row", "column", "classic"].includes(C)) throw Error("Expected row, column or classic.");
    if (m() !== "{") throw Error("Expected { after " + C);
    const I = { id: k, direction: C, members: [] };
    for (l.push(I); p < i.length && i[p] !== "}"; )
      i[p] === "group" ? (m(), I.members.push(y(!0))) : ["row", "column"].includes(i[p]) ? I.members.push(y(!1)) : I.members.push(S());
    if (m() !== "}") throw Error("Unclosed group " + k);
    if (!I.members.length) throw Error("Empty layout group " + k);
    return k;
  }
  try {
    for (; p < i.length; )
      if (i[p] === "group")
        m(), y(!0);
      else if (["row", "column"].includes(i[p])) y(!1);
      else if (i[p] === "face") {
        m();
        const E = S(), v = m();
        if (!["left", "right"].includes(v)) throw Error("Expected face left or right.");
        if (g.some((V) => V.device.toLowerCase() === E.toLowerCase())) throw Error("Duplicate face device.");
        g.push({ device: E, side: v });
      } else if (i[p] === "pair") {
        m();
        const E = m();
        if (!["mirror", "differential", "vbe", "darlington", "sziklai", "cascode", "current-limit", "push-pull"].includes(E)) throw Error("Unknown pair kind. Expected mirror, differential, vbe, darlington, sziklai, cascode, current-limit or push-pull.");
        if (m() !== "{") throw Error("Expected { after pair kind.");
        const v = [];
        for (; p < i.length && i[p] !== "}"; ) v.push(S());
        if (m() !== "}" || !v.length) throw Error("Empty or unclosed pair.");
        if (d.length >= 256) throw Error("Layout description exceeds 256 pairs.");
        d.push({ kind: E, members: v });
      } else if (i[p] === "priority-cap") {
        if (m(), h = Number(m()), !Number.isInteger(h) || h < 3 || h > 64) throw Error("priority-cap must be an integer from 3 to 64.");
      } else if (m() === "place") {
        const E = S(), v = m(), V = S();
        if (!["left-of", "above"].includes(v)) throw Error("Expected left-of or above.");
        n.push({ a: E, relation: v, b: V });
      } else throw Error("Unknown layout instruction near " + i[p - 1]);
    const x = /* @__PURE__ */ new Set();
    for (const E of l) {
      const v = E.id.toLowerCase();
      if (x.has(v)) throw Error("Duplicate layout group " + E.id);
      x.add(v);
    }
    const k = /* @__PURE__ */ new Set(), C = /* @__PURE__ */ new Set(), I = new Map(l.map((E) => [E.id.toLowerCase(), E])), _ = (E) => {
      if (k.has(E)) throw Error("Circular layout group " + E);
      if (!C.has(E)) {
        k.add(E);
        for (const v of I.get(E).members) I.has(v.toLowerCase()) && _(v.toLowerCase());
        k.delete(E), C.add(E);
      }
    };
    for (const E of I.keys()) _(E);
    const O = /* @__PURE__ */ new Map();
    for (const E of n) {
      if (E.a.toLowerCase() === E.b.toLowerCase()) throw Error("Self-relative layout constraint.");
      O.has(E.a.toLowerCase()) || O.set(E.a.toLowerCase(), []), O.get(E.a.toLowerCase()).push(E.b.toLowerCase());
    }
    k.clear(), C.clear();
    const R = (E) => {
      if (k.has(E)) throw Error("Circular place constraints.");
      if (!C.has(E)) {
        k.add(E);
        for (const v of O.get(E) || []) R(v);
        k.delete(E), C.add(E);
      }
    };
    for (const E of O.keys()) R(E);
  } catch (x) {
    e.push({ severity: "error", line: a, message: "Layout description: " + x.message });
  }
  return { layout: { version: 1, priorityCap: h, groups: l, relations: n, pairs: d, faces: g }, diagnostics: e };
}
function ao(t, e) {
  const o = e.focus ? t.ir.scopes[t.contexts[e.focus].scopeId].layoutDescription : null;
  let s = e.focus ? o : t.ir.layoutDescription;
  if (!s) return null;
  if (o) {
    const u = new Set(o.groups.map((m) => m.id.toLowerCase())), h = (m) => u.has(m.toLowerCase()) ? m : e.components.find((y) => y.synthetic && y.value.toLowerCase() === m.toLowerCase())?.name || e.focus + "/" + m;
    s = { ...o, groups: o.groups.map((m) => ({ ...m, members: m.members.map(h) })), relations: o.relations.map((m) => ({ ...m, a: h(m.a), b: h(m.b) })), faces: (o.faces || []).map((m) => ({ ...m, device: h(m.device) })), pairs: (o.pairs || []).map((m) => ({ ...m, members: m.members.map(h) })) };
  }
  const r = new Map(s.groups.map((u) => [u.id.toLowerCase(), u])), a = Object.values(t.contexts).flatMap((u) => u.devices.map((h) => h.name)), f = new Set([...Object.keys(t.contexts), ...a, ...e.components.map((u) => u.name)].map((u) => u.toLowerCase()));
  for (const u of r.values()) if (f.has((o ? e.focus + "/" + u.id : u.id).toLowerCase())) throw Error("Layout group name conflicts with a circuit instance/device: " + u.id);
  for (const u of r.values()) for (const h of u.members) if (!r.has(h.toLowerCase()) && !f.has(h.toLowerCase())) throw Error("Unknown @layout instance/device: " + h);
  for (const u of s.relations) for (const h of [u.a, u.b]) if (!r.has(h.toLowerCase()) && !f.has(h.toLowerCase())) throw Error("Unknown @layout place target: " + h);
  const i = (s.pairs || []).map((u) => ({ ...u, members: u.members.map((h) => {
    const m = e.components.find((S) => S.name.toLowerCase() === h.toLowerCase());
    if (!m || m.synthetic || m.block) throw Error("Unknown or non-visible @layout pair device: " + h);
    return m.name;
  }) })), l = (s.faces || []).map((u) => {
    const h = e.components.find((m) => m.name.toLowerCase() === u.device.toLowerCase());
    if (!h || !["Q", "M", "J", "Z"].includes(h.kind)) throw Error("Unknown or unsupported @layout face device: " + u.device);
    return { ...u, device: h.name };
  }), n = /* @__PURE__ */ new Map(), d = [], g = new Set(Object.keys(t.contexts).map((u) => u.toLowerCase()));
  for (const u of s.groups) {
    const h = [];
    for (const m of u.members) {
      if (r.has(m.toLowerCase())) {
        h.push({ group: m });
        continue;
      }
      for (const S of e.components) if (S.name.toLowerCase() === m.toLowerCase() || S.name.toLowerCase().startsWith(m.toLowerCase() + "/")) {
        if (n.has(S.name)) throw Error("Overlapping @layout membership: " + S.name);
        n.set(S.name, u.id), h.push({ cell: S.name, ...g.has(m.toLowerCase()) ? { instance: m } : {} });
      }
    }
    d.push({ id: u.id, direction: u.direction, members: h });
  }
  const p = /* @__PURE__ */ new Set();
  for (const u of d) for (const h of u.members) if (h.group) {
    const m = h.group.toLowerCase();
    if (p.has(m)) throw Error("Layout group has multiple parents: " + h.group);
    p.add(m);
  }
  return { version: 1, priorityCap: s.priorityCap, groups: d, relations: s.relations, pairs: i, faces: l };
}
const ot = () => /* @__PURE__ */ Object.create(null), Oe = (t) => t.toLowerCase();
function kn(t) {
  const e = ot();
  for (let o = 0; o < t.length; o++) {
    const s = t[o];
    if (/^params?:$/i.test(s)) continue;
    const r = /^([a-z_][\w.$]*)(?:=([\s\S]*))?$/i.exec(s);
    if (!r) throw Error("Expected named parameter assignment, got: " + s);
    const a = Oe(r[1]);
    let f = r[2];
    if (f === void 0) {
      const i = /^=([\s\S]*)$/.exec(t[++o] || "");
      if (!i) throw Error("Expected = after parameter " + a);
      f = i[1];
    }
    if (f || (f = t[++o]), !f || /^params?:$/i.test(f)) throw Error("Missing value for parameter " + a);
    if (Object.hasOwn(e, a)) throw Error("Duplicate parameter: " + a);
    e[a] = f;
  }
  return e;
}
function en(t) {
  const e = t.findIndex((o, s) => /^params?:$/i.test(o) || o.includes("=") || t[s + 1] === "=");
  return e < 0 ? [t, ot()] : [t.slice(0, e), kn(t.slice(e))];
}
function tn(t, e = {}) {
  if (typeof t != "string") throw TypeError("Netlist must be a string.");
  if (t.length > 2e6) throw Error("Netlist exceeds the limit of 2 MB.");
  const o = io(t, e);
  t = o.source;
  const s = so(t), r = [...o.diagnostics, ...s.diagnostics], a = ot(), f = /* @__PURE__ */ new Set(["0"]), i = (x, k, C) => r.push({ severity: x, line: k, message: C }), l = (x, k, C, I = [], _ = ot(), O = 0) => {
    const R = { id: x, name: k, parent: C, ports: I, defaults: _, parameters: ot(), definitions: ot(), devices: [], instances: [], directives: [], line: O, statements: [], layoutDescription: s.scopes.get(O) || null };
    return a[x] = R, R;
  }, n = l("root", "Top", null), d = [n], g = [];
  let p = !1, u = !1;
  t.replace(/^\uFEFF/, "").split(/\r?\n/).forEach((x, k) => {
    const C = x.trim();
    !C || C.startsWith("*") || (C.startsWith("+") ? g.length ? g.at(-1).text += " " + C.slice(1).trim() : i("error", k + 1, "Continuation has no preceding statement.") : g.push({ text: C, line: k + 1 }));
  });
  for (const { text: x, line: k } of g)
    try {
      const C = Nt(x);
      if (!C.length) continue;
      const I = Oe(C[0]), _ = d.at(-1);
      if (u) {
        i("warning", k, "Statement after .end is not rendered: " + x);
        continue;
      }
      if (I === ".control") {
        p = !0, i("warning", k, ".control script retained but not executed or rendered.");
        continue;
      }
      if (I === ".endc") {
        p = !1;
        continue;
      }
      if (p) continue;
      if (I === ".subckt") {
        if (C.length < 2) throw Error(".SUBCKT requires a name.");
        const [O, R] = en(C.slice(2)), E = Oe(C[1]);
        if (Object.hasOwn(_.definitions, E)) throw Error("Duplicate subcircuit definition: " + C[1]);
        const v = O.map(Oe);
        if (new Set(v).size !== O.length || v.includes("0")) throw Error("Subcircuit formal ports must be unique and cannot be ground 0.");
        if (O.some((X) => /[{}()=]/.test(X))) throw Error("Invalid formal port.");
        if (d.length > 64) throw Error("Definition nesting exceeds 64 levels.");
        const V = _.id + "/" + encodeURIComponent(E);
        _.definitions[E] = V, d.push(l(V, C[1], _.id, O, R, k));
        continue;
      }
      if (I === ".ends") {
        if (d.length === 1) throw Error("Unmatched .ENDS.");
        if (C[1] && Oe(C[1]) !== Oe(_.name)) throw Error(".ENDS name does not match " + _.name);
        d.pop();
        continue;
      }
      if (I === ".end") {
        if (d.length > 1) throw Error(".END inside a subcircuit; expected .ENDS.");
        u = !0;
        continue;
      }
      if (I === ".param") {
        const O = kn(C.slice(1));
        for (const [R, E] of Object.entries(O)) {
          if (Object.hasOwn(_.parameters, R)) throw Error("Repeated .param assignment requires simulator ordering semantics: " + R);
          _.parameters[R] = E;
        }
      }
      if (I === ".global") {
        if (C.length < 2) throw Error(".GLOBAL requires nodes.");
        for (const O of C.slice(1)) f.add(Oe(O));
      }
      if (I.startsWith(".") && _.directives.push({ line: k, text: x }), I.startsWith("x")) {
        const [O, R] = en(C.slice(1));
        if (!O.length) throw Error("X instance requires a subcircuit name.");
        const E = /;§pnba\s+(.+)$/i.exec(x)?.[1].split(")");
        _.instances.push({ name: C[0], nodes: O.slice(0, -1).map(Oe), definitionName: O.at(-1), definitionId: null, parameters: R, line: k, raw: x, pinNames: E });
      } else _.statements.push({ line: k, text: x });
    } catch (C) {
      i("error", k, C.message + " Statement: " + x);
    }
  d.length > 1 && i("error", d.at(-1).line, "Unclosed .SUBCKT " + d.at(-1).name), p && i("error", 0, "Unclosed .control block.");
  function h(x, k) {
    for (; x; ) {
      if (Object.hasOwn(x.definitions, Oe(k))) return x.definitions[Oe(k)];
      x = a[x.parent];
    }
    return null;
  }
  for (const x of Object.values(a)) {
    const k = [...x.statements[0]?.line === 1 ? [] : [{ line: 0, text: "* Scope" }], ...x.statements], C = ro(k.map((_) => _.text).join(`
`), { models: a[x.parent]?.models });
    x.devices = C.components.map((_) => ({ ..._, line: k[_.line - 1]?.line || x.line })), x.models = C.models, x === n && (n.title = C.title), r.push(...C.diagnostics.filter((_) => !_.message.includes("No supported components to render.") && !_.message.includes("300 components")).map((_) => ({ ..._, line: k[_.line - 1]?.line || x.line })));
    const I = new Set(x.devices.map((_) => Oe(_.name)));
    for (const _ of x.instances)
      if (I.has(Oe(_.name)) && i("error", _.line, "Duplicate instance/device name: " + _.name), I.add(Oe(_.name)), _.definitionId = h(x, _.definitionName), !_.definitionId && !/^\{[\s\S]*\}$/.test(_.definitionName)) i("error", _.line, "Undefined subcircuit: " + _.definitionName + " in " + _.name);
      else if (_.definitionId) {
        const O = a[_.definitionId];
        O.ports.length !== _.nodes.length && i("error", _.line, `${_.name}: ${O.name} expects ${O.ports.length} ports; got ${_.nodes.length}.`);
      }
  }
  for (const x of Object.values(a)) delete x.statements;
  const m = /* @__PURE__ */ new Set(), S = /* @__PURE__ */ new Set();
  function y(x, k = []) {
    if (m.has(x)) {
      i("error", a[x].line, "Circular subcircuit reference: " + [...k, a[x].name].join(" → "));
      return;
    }
    if (!S.has(x)) {
      if (m.add(x), k.length >= 64) {
        i("error", a[x].line, "Subcircuit dependency nesting exceeds 64 levels."), m.delete(x), S.add(x);
        return;
      }
      for (const C of a[x].instances) C.definitionId && y(C.definitionId, [...k, a[x].name]);
      m.delete(x), S.add(x);
    }
  }
  for (const x of Object.keys(a)) y(x);
  !n.devices.length && !n.instances.length && i("error", 0, "No supported components or instances to render.");
  for (const x of r) !x.source && x.line && o.origins[x.line - 1] && (x.source = o.origins[x.line - 1].file, x.line = o.origins[x.line - 1].line);
  return { kind: "HierarchicalCircuit", version: 2, rootId: "root", title: n.title || "", scopes: a, globals: [...f], diagnostics: r, layoutDescription: s.layout };
}
const we = () => /* @__PURE__ */ Object.create(null), tt = (t, e) => [...t, e].map((o) => encodeURIComponent(o)).join("/"), _t = (t, e) => tt(t.map((o) => o.toLowerCase()), e.toLowerCase());
function lo(t, e = []) {
  const o = we(), s = (r) => o[r] || (o[r] = { name: r, displayName: r.split("/").map((a) => decodeURIComponent(a)).join("/"), bit: Object.keys(o).length + 2, terminals: [] });
  for (const r of t) for (const [a, f] of Object.entries(r.terminals)) s(f).terminals.push({ component: r.name, pin: a });
  for (const r of e) s(r);
  return o;
}
function co(t) {
  if (t.diagnostics.some((e) => e.severity === "error")) {
    const e = Error("Fix the parser errors below before generating.");
    throw e.diagnostics = t.diagnostics, e;
  }
}
const nn = (t) => /^(?:\{[\s\S]*\}|'[\s\S]*')$/.test(t) ? t.slice(1, -1) : t, uo = new RegExp("(?<![\\w.$])[a-z_][\\w.$]*", "gi");
function Ct(t, e, o = (r) => r, s = (r) => r) {
  const r = [];
  t = t.replace(/"(?:\\.|[^"\\])*"/g, (f) => (r.push(f), "@@" + (r.length - 1) + "@@")), t = t.replace(/\b(V|I[bcedgsx]?)\s*\(([^()]*)\)/gi, (f, i, l) => {
    const n = l.split(",").map((g) => g.trim());
    if (n.some((g) => !g || /[\s{}+*()]/.test(g))) throw Error("Unsupported dynamic voltage/current reference: " + f);
    const d = i.toUpperCase() + "(" + n.map((g) => i.toLowerCase() === "v" ? o(g) : s(g, i)).join(",") + ")";
    return r.push(d), "@@" + (r.length - 1) + "@@";
  });
  let a = t.length;
  return t = t.replace(uo, (f, i, l) => {
    if (l.slice(i + f.length).trimStart().startsWith("(")) return f;
    const n = e(f.toLowerCase());
    if (n === void 0) return f;
    if (a += n.length + 2, a > 1e5) throw Error("Expanded parameter expression exceeds 100000 characters.");
    return "(" + n + ")";
  }), t.replace(/@@(\d+)@@/g, (f, i) => r[Number(i)]);
}
function fo(t, e, o, s) {
  const r = { ...e, ...o }, a = we(), f = /* @__PURE__ */ new Set(), i = we();
  for (const [n, d] of Object.entries(s)) i[n] = Ct(nn(d), (g) => t[g]);
  function l(n) {
    if (Object.hasOwn(i, n)) return i[n];
    if (Object.hasOwn(a, n)) return a[n];
    if (!Object.hasOwn(r, n)) return t[n];
    if (f.has(n)) {
      if (Object.hasOwn(t, n)) return t[n];
      throw Error("Circular parameter dependency: " + [...f, n].join(" → "));
    }
    return f.add(n), a[n] = Ct(nn(r[n]), l), f.delete(n), a[n];
  }
  for (const n of Object.keys(r)) l(n);
  return Object.assign(we(), t, a, i);
}
function Ft(t, e, o, s) {
  let r = "";
  for (let l = 0; l < t.length; ) {
    const n = t[l];
    if (n !== "{" && n !== "'") {
      r += n, l++;
      continue;
    }
    const d = l++;
    let g = 1, p = "";
    for (; l < t.length && g; l++) {
      if (n === "'") {
        t[l] === "'" && (g = 0);
        continue;
      }
      if (p) {
        t[l] === p && (p = "");
        continue;
      }
      if (t[l] === '"' || t[l] === "'") {
        p = t[l];
        continue;
      }
      t[l] === "{" && g++, t[l] === "}" && g--;
    }
    if (g) throw Error("Unclosed parameter expression.");
    r += n + Ct(t.slice(d + 1, l - 1), (u) => e[u], o, s) + (n === "{" ? "}" : "'");
  }
  const a = [];
  let f = 0, i = "";
  for (let l = 0; l < r.length; l++) {
    const n = r[l];
    if (i) {
      n === i && r[l - 1] !== "\\" && (i = "");
      continue;
    }
    if (n === '"' || n === "'") {
      i = n;
      continue;
    }
    if ("({".includes(n) && f++, ")}".includes(n) && f--, !f && (l === 0 || /\s/.test(r[l - 1]))) {
      const d = /^([a-z_][\w.$]*)\s*=(?!=)/i.exec(r.slice(l));
      d && (a.push({ start: l, end: l + d[0].length, key: d[1].toLowerCase() }), l += d[0].length - 1);
    }
  }
  if (a.length) {
    let l = r.slice(0, a[0].start);
    a.forEach((n, d) => {
      const g = a[d + 1]?.start ?? r.length, p = r.slice(n.end, g);
      l += r.slice(n.start, n.end) + (p.includes("{") || ["refnode", "intnode"].includes(n.key) ? p : Ct(p, (u) => e[u], o, s));
    }), r = l;
  } else Object.hasOwn(e, t.toLowerCase()) && (r = "{" + e[t.toLowerCase()] + "}");
  return r;
}
class po {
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
  add(e, o, s) {
    if (typeof arguments[0] != "string")
      for (let r in arguments[0])
        this.add(r, arguments[0][r], arguments[1]);
    else
      (Array.isArray(e) ? e : [e]).forEach(function(r) {
        this[r] = this[r] || [], o && this[r][s ? "unshift" : "push"](o);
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
  run(e, o) {
    this[e] = this[e] || [], this[e].forEach(function(s) {
      s.call(o && o.context ? o.context : o, o);
    });
  }
}
class ho {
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
    e.forEach((o) => {
      if (typeof o != "object" || !o.name || !o.init)
        throw new Error("Invalid JSEP plugin format");
      this.registered[o.name] || (o.init(this.jsep), this.registered[o.name] = o);
    });
  }
}
class B {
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
    return "JavaScript Expression Parser (JSEP) v" + B.version;
  }
  // ==================== CONFIG ================================
  /**
   * @method addUnaryOp
   * @param {string} op_name The name of the unary op to add
   * @returns {Jsep}
   */
  static addUnaryOp(e) {
    return B.max_unop_len = Math.max(e.length, B.max_unop_len), B.unary_ops[e] = 1, B;
  }
  /**
   * @method jsep.addBinaryOp
   * @param {string} op_name The name of the binary op to add
   * @param {number} precedence The precedence of the binary op (can be a float). Higher number = higher precedence
   * @param {boolean} [isRightAssociative=false] whether operator is right-associative
   * @returns {Jsep}
   */
  static addBinaryOp(e, o, s) {
    return B.max_binop_len = Math.max(e.length, B.max_binop_len), B.binary_ops[e] = o, s ? B.right_associative.add(e) : B.right_associative.delete(e), B;
  }
  /**
   * @method addIdentifierChar
   * @param {string} char The additional character to treat as a valid part of an identifier
   * @returns {Jsep}
   */
  static addIdentifierChar(e) {
    return B.additional_identifier_chars.add(e), B;
  }
  /**
   * @method addLiteral
   * @param {string} literal_name The name of the literal to add
   * @param {*} literal_value The value of the literal
   * @returns {Jsep}
   */
  static addLiteral(e, o) {
    return B.literals[e] = o, B;
  }
  /**
   * @method removeUnaryOp
   * @param {string} op_name The name of the unary op to remove
   * @returns {Jsep}
   */
  static removeUnaryOp(e) {
    return delete B.unary_ops[e], e.length === B.max_unop_len && (B.max_unop_len = B.getMaxKeyLen(B.unary_ops)), B;
  }
  /**
   * @method removeAllUnaryOps
   * @returns {Jsep}
   */
  static removeAllUnaryOps() {
    return B.unary_ops = {}, B.max_unop_len = 0, B;
  }
  /**
   * @method removeIdentifierChar
   * @param {string} char The additional character to stop treating as a valid part of an identifier
   * @returns {Jsep}
   */
  static removeIdentifierChar(e) {
    return B.additional_identifier_chars.delete(e), B;
  }
  /**
   * @method removeBinaryOp
   * @param {string} op_name The name of the binary op to remove
   * @returns {Jsep}
   */
  static removeBinaryOp(e) {
    return delete B.binary_ops[e], e.length === B.max_binop_len && (B.max_binop_len = B.getMaxKeyLen(B.binary_ops)), B.right_associative.delete(e), B;
  }
  /**
   * @method removeAllBinaryOps
   * @returns {Jsep}
   */
  static removeAllBinaryOps() {
    return B.binary_ops = {}, B.max_binop_len = 0, B;
  }
  /**
   * @method removeLiteral
   * @param {string} literal_name The name of the literal to remove
   * @returns {Jsep}
   */
  static removeLiteral(e) {
    return delete B.literals[e], B;
  }
  /**
   * @method removeAllLiterals
   * @returns {Jsep}
   */
  static removeAllLiterals() {
    return B.literals = {}, B;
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
    return new B(e).parse();
  }
  /**
   * Get the longest key length of any object
   * @param {object} obj
   * @returns {number}
   */
  static getMaxKeyLen(e) {
    return Math.max(0, ...Object.keys(e).map((o) => o.length));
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
    return B.binary_ops[e] || 0;
  }
  /**
   * Looks for start of identifier
   * @param {number} ch
   * @returns {boolean}
   */
  static isIdentifierStart(e) {
    return e >= 65 && e <= 90 || // A...Z
    e >= 97 && e <= 122 || // a...z
    e >= 128 && !B.binary_ops[String.fromCharCode(e)] || // any non-ASCII that is not an operator
    B.additional_identifier_chars.has(String.fromCharCode(e));
  }
  /**
   * @param {number} ch
   * @returns {boolean}
   */
  static isIdentifierPart(e) {
    return B.isIdentifierStart(e) || B.isDecimalDigit(e);
  }
  /**
   * throw error at index of the expression
   * @param {string} message
   * @throws
   */
  throwError(e) {
    const o = new Error(e + " at character " + this.index);
    throw o.index = this.index, o.description = e, o;
  }
  /**
   * Run a given hook
   * @param {string} name
   * @param {jsep.Expression|false} [node]
   * @returns {?jsep.Expression}
   */
  runHook(e, o) {
    if (B.hooks[e]) {
      const s = { context: this, node: o };
      return B.hooks.run(e, s), s.node;
    }
    return o;
  }
  /**
   * Runs a given hook until one returns a node
   * @param {string} name
   * @returns {?jsep.Expression}
   */
  searchHook(e) {
    if (B.hooks[e]) {
      const o = { context: this };
      return B.hooks[e].find(function(s) {
        return s.call(o.context, o), o.node;
      }), o.node;
    }
  }
  /**
   * Push `index` up to the next non-space character
   */
  gobbleSpaces() {
    let e = this.code;
    for (; e === B.SPACE_CODE || e === B.TAB_CODE || e === B.LF_CODE || e === B.CR_CODE; )
      e = this.expr.charCodeAt(++this.index);
    this.runHook("gobble-spaces");
  }
  /**
   * Top-level method to parse all expressions and returns compound or single node
   * @returns {jsep.Expression}
   */
  parse() {
    this.runHook("before-all");
    const e = this.gobbleExpressions(), o = e.length === 1 ? e[0] : {
      type: B.COMPOUND,
      body: e
    };
    return this.runHook("after-all", o);
  }
  /**
   * top-level parser (but can be reused within as well)
   * @param {number} [untilICode]
   * @returns {jsep.Expression[]}
   */
  gobbleExpressions(e) {
    let o = [], s, r;
    for (; this.index < this.expr.length; )
      if (s = this.code, s === B.SEMCOL_CODE || s === B.COMMA_CODE)
        this.index++;
      else if (r = this.gobbleExpression())
        o.push(r);
      else if (this.index < this.expr.length) {
        if (s === e)
          break;
        this.throwError('Unexpected "' + this.char + '"');
      }
    return o;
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
    let e = this.expr.substr(this.index, B.max_binop_len), o = e.length;
    for (; o > 0; ) {
      if (B.binary_ops.hasOwnProperty(e) && (!B.isIdentifierStart(this.code) || this.index + e.length < this.expr.length && !B.isIdentifierPart(this.expr.charCodeAt(this.index + e.length))))
        return this.index += o, e;
      e = e.substr(0, --o);
    }
    return !1;
  }
  /**
   * This function is responsible for gobbling an individual expression,
   * e.g. `1`, `1+2`, `a+(b*2)-Math.sqrt(2)`
   * @returns {?jsep.BinaryExpression}
   */
  gobbleBinaryExpression() {
    let e, o, s, r, a, f, i, l, n;
    if (f = this.gobbleToken(), !f || (o = this.gobbleBinaryOp(), !o))
      return f;
    for (a = { value: o, prec: B.binaryPrecedence(o), right_a: B.right_associative.has(o) }, i = this.gobbleToken(), i || this.throwError("Expected expression after " + o), r = [f, a, i]; o = this.gobbleBinaryOp(); ) {
      if (s = B.binaryPrecedence(o), s === 0) {
        this.index -= o.length;
        break;
      }
      a = { value: o, prec: s, right_a: B.right_associative.has(o) }, n = o;
      const d = (g) => a.right_a && g.right_a ? s > g.prec : s <= g.prec;
      for (; r.length > 2 && d(r[r.length - 2]); )
        i = r.pop(), o = r.pop().value, f = r.pop(), e = {
          type: B.BINARY_EXP,
          operator: o,
          left: f,
          right: i
        }, r.push(e);
      e = this.gobbleToken(), e || this.throwError("Expected expression after " + n), r.push(a, e);
    }
    for (l = r.length - 1, e = r[l]; l > 1; )
      e = {
        type: B.BINARY_EXP,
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
    let e, o, s, r;
    if (this.gobbleSpaces(), r = this.searchHook("gobble-token"), r)
      return this.runHook("after-token", r);
    if (e = this.code, B.isDecimalDigit(e) || e === B.PERIOD_CODE)
      return this.gobbleNumericLiteral();
    if (e === B.SQUOTE_CODE || e === B.DQUOTE_CODE)
      r = this.gobbleStringLiteral();
    else if (e === B.OBRACK_CODE)
      r = this.gobbleArray();
    else {
      for (o = this.expr.substr(this.index, B.max_unop_len), s = o.length; s > 0; ) {
        if (B.unary_ops.hasOwnProperty(o) && (!B.isIdentifierStart(this.code) || this.index + o.length < this.expr.length && !B.isIdentifierPart(this.expr.charCodeAt(this.index + o.length)))) {
          this.index += s;
          const a = this.gobbleToken();
          return a || this.throwError("missing unaryOp argument"), this.runHook("after-token", {
            type: B.UNARY_EXP,
            operator: o,
            argument: a,
            prefix: !0
          });
        }
        o = o.substr(0, --s);
      }
      B.isIdentifierStart(e) ? (r = this.gobbleIdentifier(), B.literals.hasOwnProperty(r.name) ? r = {
        type: B.LITERAL,
        value: B.literals[r.name],
        raw: r.name
      } : r.name === B.this_str && (r = { type: B.THIS_EXP })) : e === B.OPAREN_CODE && (r = this.gobbleGroup());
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
    let o = this.code;
    for (; o === B.PERIOD_CODE || o === B.OBRACK_CODE || o === B.OPAREN_CODE || o === B.QUMARK_CODE; ) {
      let s;
      if (o === B.QUMARK_CODE) {
        if (this.expr.charCodeAt(this.index + 1) !== B.PERIOD_CODE)
          break;
        s = !0, this.index += 2, this.gobbleSpaces(), o = this.code;
      }
      this.index++, o === B.OBRACK_CODE ? (e = {
        type: B.MEMBER_EXP,
        computed: !0,
        object: e,
        property: this.gobbleExpression()
      }, e.property || this.throwError('Unexpected "' + this.char + '"'), this.gobbleSpaces(), o = this.code, o !== B.CBRACK_CODE && this.throwError("Unclosed ["), this.index++) : o === B.OPAREN_CODE ? e = {
        type: B.CALL_EXP,
        arguments: this.gobbleArguments(B.CPAREN_CODE),
        callee: e
      } : (o === B.PERIOD_CODE || s) && (s && this.index--, this.gobbleSpaces(), e = {
        type: B.MEMBER_EXP,
        computed: !1,
        object: e,
        property: this.gobbleIdentifier()
      }), s && (e.optional = !0), this.gobbleSpaces(), o = this.code;
    }
    return e;
  }
  /**
   * Parse simple numeric literals: `12`, `3.4`, `.5`. Do this by using a string to
   * keep track of everything in the numeric literal and then calling `parseFloat` on that string
   * @returns {jsep.Literal}
   */
  gobbleNumericLiteral() {
    let e = "", o, s;
    for (; B.isDecimalDigit(this.code); )
      e += this.expr.charAt(this.index++);
    if (this.code === B.PERIOD_CODE)
      for (e += this.expr.charAt(this.index++); B.isDecimalDigit(this.code); )
        e += this.expr.charAt(this.index++);
    if (o = this.char, o === "e" || o === "E") {
      for (e += this.expr.charAt(this.index++), o = this.char, (o === "+" || o === "-") && (e += this.expr.charAt(this.index++)); B.isDecimalDigit(this.code); )
        e += this.expr.charAt(this.index++);
      B.isDecimalDigit(this.expr.charCodeAt(this.index - 1)) || this.throwError("Expected exponent (" + e + this.char + ")");
    }
    return s = this.code, B.isIdentifierStart(s) ? this.throwError("Variable names cannot start with a number (" + e + this.char + ")") : (s === B.PERIOD_CODE || e.length === 1 && e.charCodeAt(0) === B.PERIOD_CODE) && this.throwError("Unexpected period"), {
      type: B.LITERAL,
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
    const o = this.index, s = this.expr.charAt(this.index++);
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
      type: B.LITERAL,
      value: e,
      raw: this.expr.substring(o, this.index)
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
    let e = this.code, o = this.index;
    for (B.isIdentifierStart(e) ? this.index++ : this.throwError("Unexpected " + this.char); this.index < this.expr.length && (e = this.code, B.isIdentifierPart(e)); )
      this.index++;
    return {
      type: B.IDENTIFIER,
      name: this.expr.slice(o, this.index)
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
    const o = [];
    let s = !1, r = 0;
    for (; this.index < this.expr.length; ) {
      this.gobbleSpaces();
      let a = this.code;
      if (a === e) {
        s = !0, this.index++, e === B.CPAREN_CODE && r && r >= o.length && this.throwError("Unexpected token " + String.fromCharCode(e));
        break;
      } else if (a === B.COMMA_CODE) {
        if (this.index++, r++, r !== o.length) {
          if (e === B.CPAREN_CODE)
            this.throwError("Unexpected token ,");
          else if (e === B.CBRACK_CODE)
            for (let f = o.length; f < r; f++)
              o.push(null);
        }
      } else if (o.length !== r && r !== 0)
        this.throwError("Expected comma");
      else {
        const f = this.gobbleExpression();
        (!f || f.type === B.COMPOUND) && this.throwError("Expected comma"), o.push(f);
      }
    }
    return s || this.throwError("Expected " + String.fromCharCode(e)), o;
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
    let e = this.gobbleExpressions(B.CPAREN_CODE);
    if (this.code === B.CPAREN_CODE)
      return this.index++, e.length === 1 ? e[0] : e.length ? {
        type: B.SEQUENCE_EXP,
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
      type: B.ARRAY_EXP,
      elements: this.gobbleArguments(B.CBRACK_CODE)
    };
  }
}
const mo = new po();
Object.assign(B, {
  hooks: mo,
  plugins: new ho(B),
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
B.max_unop_len = B.getMaxKeyLen(B.unary_ops);
B.max_binop_len = B.getMaxKeyLen(B.binary_ops);
const it = (t) => new B(t).parse(), go = Object.getOwnPropertyNames(class {
});
Object.getOwnPropertyNames(B).filter((t) => !go.includes(t) && it[t] === void 0).forEach((t) => {
  it[t] = B[t];
});
it.Jsep = B;
const bo = "ConditionalExpression";
var yo = {
  name: "ternary",
  init(t) {
    t.hooks.add("after-expression", function(o) {
      if (o.node && this.code === t.QUMARK_CODE) {
        this.index++;
        const s = o.node, r = this.gobbleExpression();
        if (r || this.throwError("Expected expression"), this.gobbleSpaces(), this.code === t.COLON_CODE) {
          this.index++;
          const a = this.gobbleExpression();
          if (a || this.throwError("Expected expression"), o.node = {
            type: bo,
            test: s,
            consequent: r,
            alternate: a
          }, s.operator && t.binary_ops[s.operator] <= 0.9) {
            let f = s;
            for (; f.right.operator && t.binary_ops[f.right.operator] <= 0.9; )
              f = f.right;
            o.node.test = f.right, f.right = o.node, o.node = s;
          }
        } else
          this.throwError("Expected :");
      }
    });
  }
};
it.plugins.register(yo);
const wo = "ConditionalExpression";
var xo = {
  name: "ternary",
  init(t) {
    t.hooks.add("after-expression", function(o) {
      if (o.node && this.code === t.QUMARK_CODE) {
        this.index++;
        const s = o.node, r = this.gobbleExpression();
        if (r || this.throwError("Expected expression"), this.gobbleSpaces(), this.code === t.COLON_CODE) {
          this.index++;
          const a = this.gobbleExpression();
          if (a || this.throwError("Expected expression"), o.node = {
            type: wo,
            test: s,
            consequent: r,
            alternate: a
          }, s.operator && t.binary_ops[s.operator] <= 0.9) {
            let f = s;
            for (; f.right.operator && t.binary_ops[f.right.operator] <= 0.9; )
              f = f.right;
            o.node.test = f.right, f.right = o.node, o.node = s;
          }
        } else
          this.throwError("Expected :");
      }
    });
  }
};
it.plugins.register(xo);
const vo = { t: 1e12, g: 1e9, k: 1e3, m: 1e-3, u: 1e-6, µ: 1e-6, μ: 1e-6, n: 1e-9, p: 1e-12, f: 1e-15 }, on = { abs: Math.abs, sqrt: Math.sqrt, exp: Math.exp, ln: Math.log, log: Math.log, log10: Math.log10, sin: Math.sin, cos: Math.cos, tan: Math.tan, asin: Math.asin, acos: Math.acos, atan: Math.atan, atan2: Math.atan2, sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh, min: Math.min, max: Math.max, ceil: Math.ceil, floor: Math.floor, round: Math.round, int: Math.trunc, sgn: Math.sign, pow: Math.pow, pwr: (t, e) => Math.abs(t) ** e, mod: (t, e) => t % e, limit: (t, e, o) => Math.min(Math.max(t, e), o) }, Ae = (t) => Number(t) > 0.5;
function gt(t, e = {}) {
  const o = /* @__PURE__ */ new Set();
  let s = 0;
  function r(i) {
    return i = String(i).trim(), /^\{[\s\S]*\}$/.test(i) && (i = i.slice(1, -1)), i = i.replace(new RegExp(`"(?:\\\\.|[^"\\\\])*"|'(?:\\\\.|[^'\\\\])*'|(?<![\\w.])(?:\\d+(?:\\.\\d*)?|\\.\\d+)(?:e[+-]?\\d+)?[a-zµμΩ]*\\d*[a-zµμΩ]*(?![\\w.])`, "gi"), (l) => {
      if (l[0] === '"' || l[0] === "'") return l;
      const [, n, d, g] = /^((?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?)([a-zµμΩ]*)(\d*)[a-zµμΩ]*$/i.exec(l), p = d.toLowerCase(), u = p.startsWith("meg") ? 1e6 : p.startsWith("mil") ? 254e-7 : vo[p[0]] || 1;
      return "(" + (g ? +(n + (n.includes(".") ? "" : ".") + g) : Number(n)) * u + ")";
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
      if (o.has(l)) throw Error("Circular structural parameter: " + l);
      o.add(l);
      const n = r(e[l]);
      return o.delete(l), n;
    }
    if (i.type === "ConditionalExpression") return Ae(a(i.test)) ? a(i.consequent) : a(i.alternate);
    if (i.type === "UnaryExpression") {
      const l = a(i.argument);
      if (i.operator === "-") return -l;
      if (i.operator === "+") return +l;
      if (i.operator === "!" || i.operator === "~") return !Ae(l);
    }
    if (i.type === "BinaryExpression") {
      const l = a(i.left);
      if (i.operator === "&&") return Ae(l) && Ae(a(i.right));
      if (i.operator === "||") return Ae(l) || Ae(a(i.right));
      const n = a(i.right);
      switch (i.operator) {
        case "+":
          return l + n;
        case "-":
          return l - n;
        case "*":
          return l * n;
        case "/":
          return l / n;
        case "**":
          return l ** n;
        case "%":
          return l % n;
        case "^":
          return Ae(l) !== Ae(n);
        case "&":
          return Ae(l) && Ae(n);
        case "|":
          return Ae(l) || Ae(n);
        case ">":
          return l > n;
        case "<":
          return l < n;
        case ">=":
          return l >= n;
        case "<=":
          return l <= n;
        case "==":
        case "===":
          return l === n;
        case "!=":
        case "!==":
          return l !== n;
      }
    }
    if (i.type === "CallExpression" && i.callee.type === "Identifier") {
      const l = i.callee.name.toLowerCase();
      if (l === "if") {
        if (i.arguments.length !== 3) throw Error("if() needs three arguments.");
        return Ae(a(i.arguments[0])) ? a(i.arguments[1]) : a(i.arguments[2]);
      }
      if (Object.hasOwn(on, l)) return on[l](...i.arguments.map(a));
    }
    throw Error("Unsupported structural expression. No JavaScript execution is allowed.");
  }
  const f = r(t);
  if (typeof f == "number" && !Number.isFinite(f)) throw Error("Structural expression is not finite.");
  return f;
}
function kt(t, { isolate: e = "" } = {}) {
  co(t);
  const o = we(), s = /* @__PURE__ */ new Map();
  let r = 0, a = 0;
  function f(i, l, n, d, g, p, u) {
    if (l.length > 64) throw Error("Instance nesting exceeds 64 levels.");
    if (++r > 2e3) throw Error("Elaboration exceeds 2000 instances.");
    const h = t.scopes[i], m = l.length ? tt(l.slice(0, -1), l.at(-1)) : "", S = we();
    if (e && m === e && (n = we()), u.some((_) => _.scopeId === i)) throw Error("Circular subcircuit reference at " + m);
    const y = fo(d, h.defaults, h.parameters, g);
    function x(_) {
      if (/^\{[\s\S]*\}$/.test(_)) {
        const R = gt(_, y);
        _ = String(typeof R == "boolean" ? Number(R) : R);
      }
      /^"[\s\S]*"$/.test(_) && (_ = _.slice(1, -1));
      const O = _.toLowerCase();
      return Object.hasOwn(n, O) ? n[O] : t.globals.includes(O) ? _t([], O) : S[O] || (S[O] = _t(l, O));
    }
    const k = { id: m, path: l, scopeId: i, name: p?.name || "Top", definition: h.name, ports: h.ports.map((_) => ({ name: _, node: x(_) })), params: y, nodes: S, models: we(), devices: [], children: [], raw: p?.raw || "", line: p?.line || 0 };
    o[m] = k, s.set(m, x);
    const C = [...u, k];
    function I(_) {
      if (!_) return "";
      let O = h;
      for (; O; ) {
        if (O.directives.some((R) => new RegExp("^\\.model\\s+" + _.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?:\\.\\d+)?(?:\\s|$)", "i").test(R.text))) {
          const R = [...C].reverse().find((E) => E.scopeId === O.id);
          return tt(R?.path || [], _.toLowerCase());
        }
        O = t.scopes[O.parent];
      }
      return _;
    }
    for (const _ of h.directives.filter((O) => /^\.model\b/i.test(O.text))) {
      const O = /^\.model\s+(\S+)/i.exec(_.text)?.[1];
      if (!O) continue;
      const R = I(O), E = h.models[O.toLowerCase()], v = Ft(_.text, y, x, (V) => tt(l, V));
      k.models[R] = { ...E, name: R, raw: v.replace(/^(\.model\s+)\S+/i, (V, X) => X + R), instanceId: m, parameters: y };
    }
    for (const _ of h.devices) {
      if (++a > 3e3) throw Error("Elaboration exceeds 3000 primitive devices.");
      const O = we();
      for (const [E, v] of Object.entries(_.terminals)) O[E] = x(v);
      const R = I(_.model);
      k.devices.push({ ..._, name: tt(l, _.name), localName: _.name, instanceId: m, terminals: O, model: R, parameters: y });
    }
    for (const _ of h.instances) {
      let O = _.definitionId;
      if (!O) {
        const V = String(gt(_.definitionName, y)).toLowerCase();
        let X = h;
        for (; X && !O; )
          O = X.definitions[V], X = t.scopes[X.parent];
        if (!O) throw Error("Undefined selected subcircuit: " + V);
      }
      const R = t.scopes[O], E = we();
      if (R.ports.length !== _.nodes.length) throw Error(_.name + ": expected " + R.ports.length + " ports; got " + _.nodes.length);
      R.ports.forEach((V, X) => {
        E[V.toLowerCase()] = x(_.nodes[X]);
      });
      const v = f(O, [...l, _.name], E, y, _.parameters, _, C);
      _.pinNames?.length === v.ports.length && v.ports.forEach((V, X) => {
        V.label = _.pinNames[X];
      }), k.children.push(v);
    }
    return k;
  }
  try {
    let g = function(p, u) {
      const h = u.split(":");
      if (h.length === 1) return { owner: p, name: u };
      const m = h.pop();
      for (const S of [[...p.path, ...h], h]) {
        const y = l.get(S.map(encodeURIComponent).join("/").toLowerCase());
        if (y) return { owner: y, name: m };
      }
      throw Error("Unknown hierarchical reference: " + u);
    };
    const i = f(t.rootId, [], we(), we(), we(), null, []), l = new Map(Object.values(o).map((p) => [p.id.toLowerCase(), p])), n = Object.assign(we(), ...Object.values(o).map((p) => p.models)), d = (p) => n[p] || Object.entries(n).find(([u]) => u.startsWith(p + "."))?.[1];
    for (const p of Object.values(o)) for (const u of p.devices) {
      const h = t.scopes[p.scopeId].devices.find((y) => y.name === u.localName), m = (y) => {
        const x = g(p, y);
        return s.get(x.owner.id)(x.name);
      }, S = (y, x = "", k = "") => {
        const C = g(p, y), I = C.owner.devices.find((_) => _.localName.toLowerCase() === C.name.toLowerCase());
        if (x.toLowerCase() === "ix") {
          const _ = C.owner.ports.find((O, R) => O.name.toLowerCase() === C.name.toLowerCase() || String(R + 1) === C.name);
          if (_) return C.owner.id + ":" + _.name;
        }
        if (!I) {
          if (k) throw Error(u.name + ": referenced " + k + " device " + y + " was not found.");
          return tt(C.owner.path, C.name);
        }
        if (k && I.kind !== k) throw Error(u.name + ": " + y + " must be a " + k + " device.");
        return I.name;
      };
      if (u.value = Ft(h.value, p.params, m, S), h.model && (u.value = u.value.replace(h.model, u.model)), u.kind === "M" && Object.keys(u.terminals).length === 3) {
        let y = d(u.model), x = !1;
        const k = /* @__PURE__ */ new Set();
        for (; y?.type === "VDMOS" && !k.has(y.name); ) {
          k.add(y.name);
          const C = /\bpchan(?:\s*=\s*(\{[^}]*\}|[^\s)]+))?/i.exec(y.raw);
          if (C) {
            x = C[1] === void 0 || Number(gt(C[1], y.parameters)) >= 0.5;
            break;
          }
          const I = y.name.includes("/") ? y.name.slice(0, y.name.lastIndexOf("/") + 1) : "";
          y = d(I + (y.baseModel || "").toLowerCase()) || d((y.baseModel || "").toLowerCase());
        }
        k.size && (u.type = "spice_" + (x ? "pmos3" : "nmos3"));
      }
      u.controlSources = (h.controlSources || []).map((y) => S(y, "", "V")), u.controlSource = u.controlSources[0] || "", u.coupledInductors = (h.coupledInductors || []).map((y) => S(y, "", "L"));
      for (const y of /* @__PURE__ */ new Set([...h.controlSources || [], ...h.coupledInductors || []])) {
        const x = y.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        u.value = u.value.replace(new RegExp("(?<![\\w./%])" + x + "(?![\\w.$])", "g"), () => S(y));
      }
    }
    return { kind: "ElaboratedHierarchy", ir: t, root: i, contexts: o };
  } catch (i) {
    throw i.diagnostics = [...t.diagnostics, { severity: "error", line: 0, message: i.message }], i;
  }
}
function rt(t) {
  return [...t.devices, ...t.children.flatMap(rt)];
}
function dt(t) {
  return JSON.stringify(t.map((e) => [e.name, e.kind, Object.entries(e.terminals).sort(), e.value, e.model, e.controlSource, e.controlSources || [], e.coupledInductors || []]).sort((e, o) => e[0].localeCompare(o[0])));
}
function Wt(t, e = {}) {
  const o = new Map(t.components.map((E) => [E.name, E])), s = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map(), a = [], f = (E, v) => JSON.stringify([E, v].sort()), i = (E) => e[E]?.potential !== null && e[E]?.potential !== void 0;
  for (const E of t.components) {
    for (const [D, G] of Object.entries(E.terminals))
      s.has(G) || s.set(G, []), s.get(G).push({ device: E.name, pin: D });
    if (E.kind === "R") {
      const D = Object.values(E.terminals);
      if (D.length === 2 && D[0] !== D[1]) {
        const G = f(...D);
        r.has(G) || r.set(G, []), r.get(G).push(E);
      }
    }
    const v = E.kind === "Q" ? "bjt" : ["M", "J", "Z"].includes(E.kind) ? "fet" : null, V = v === "bjt" ? /_(npn|pnp)$/.exec(E.type)?.[1] : /_(nmos|pmos|jfet_n|jfet_p|mesfet_n|mesfet_p)$/.exec(E.type)?.[1];
    if (!v || !V) continue;
    const X = E.terminals, q = X[v === "bjt" ? "B" : "G"], $ = X[v === "bjt" ? "C" : "D"], J = X[v === "bjt" ? "E" : "S"];
    [q, $, J].some((D) => D === void 0) || q === J || $ === J || a.push({ id: E.name, family: v, polarity: V, control: q, drain: $, source: J, body: E.kind === "M" ? X.B : void 0 });
  }
  const l = [], n = /* @__PURE__ */ new Set(), d = (E, v, V, X, q, $ = "basic", J = [], D = "high") => {
    const G = [.../* @__PURE__ */ new Set([...v, ...J])], Z = JSON.stringify([E, $, [...G].sort()]);
    n.has(Z) || (n.add(Z), l.push({ id: "motif" + l.length, kind: E, variant: $, transistors: v, members: G, roles: V, nets: X, evidence: q, confidence: D }));
  }, g = (E, v) => E.family === v.family && E.polarity === v.polarity, p = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Map(), h = /* @__PURE__ */ new Map(), m = new Map(a.map((E) => [E.id, E])), S = (E, v, V) => {
    E.has(v) || E.set(v, []), E.get(v).push(V);
  }, y = (E, v) => JSON.stringify([E.family, E.polarity, v]);
  for (const E of a)
    S(p, y(E, E.control), E), S(u, y(E, E.source), E), E.family === "bjt" && (s.get(E.source) || []).some((v) => {
      const V = m.get(v.device);
      return V && V.family === "bjt" && !g(E, V) && V.source === E.source;
    }) && S(h, y(E, E.drain), E);
  const x = (E) => [{ node: E.source, resistor: null }, ...(s.get(E.source) || []).flatMap((v) => {
    const V = o.get(v.device);
    if (V.kind !== "R") return [];
    const X = Object.values(V.terminals).find((q) => q !== E.source);
    return X !== void 0 && X !== E.control && X !== E.drain ? [{ node: X, resistor: V.name }] : [];
  })];
  for (const E of a) E.control === E.drain && d("diode-connected", [E.id], { reference: E.id }, { control: E.control, return: E.source }, ["control-drain-short", E.family]);
  for (const E of a) {
    const v = p.get(y(E, E.control));
    if (v.filter((D) => D.control === D.drain).length > 1) continue;
    let V = null;
    if (E.control !== E.drain && E.family === "bjt" && (V = (p.get(y(E, E.drain)) || []).find((D) => D.id !== E.id && g(D, E) && D.control === E.drain && D.source === E.control && i(D.drain))), E.control !== E.drain && !V) continue;
    const X = x(E), q = [];
    let $ = null, J = [];
    for (const D of v) {
      if (D.id === E.id || D.id === V?.id || D.drain === E.drain || D.drain === D.control) continue;
      const G = X.flatMap((Z) => x(D).filter((z) => Z.node === z.node).map((z) => ({ node: Z.node, rs: [Z.resistor, z.resistor].filter(Boolean) }))).find((Z) => $ === null || Z.node === $);
      G && ($ = G.node, q.push(D.id), J.push(...G.rs));
    }
    if (q.length) {
      const D = q.every((G) => m.get(G).body === E.body);
      d("current-mirror", [E.id, ...q, ...V ? [V.id] : []], { reference: E.id, outputs: q, ...V ? { helper: V.id } : {} }, { control: E.control, return: $ }, ["same-polarity", "shared-control", V ? "emitter-follower-reference" : "diode-reference", J.length ? "resistive-common-return" : "shared-return", D ? "compatible-bodies" : "different-body-connections"], V ? "assisted" : J.length ? "degenerated" : "basic", [...J, ...V ? [V.id] : []], D ? "high" : "medium");
    }
  }
  const k = [], C = /* @__PURE__ */ new Set(), I = (E, v) => {
    const V = JSON.stringify([E.id, v.id].sort());
    C.has(V) || (C.add(V), k.push([E, v]));
  };
  for (const E of u.values()) if (!i(E[0].source)) {
    const v = E.filter((V) => V.control !== V.drain);
    v.length === 2 ? I(...v) : v.length > 2 && new Set(v.map((V) => V.control)).size > 1 && d("differential-pair", v.map((V) => V.id), { inputs: v.map((V) => V.id) }, { tail: v[0].source }, ["shared-tail", "multi-input-tail"], "multi-input", [], "medium");
  }
  for (const E of h.values()) for (let v = 0; v < E.length; v++) for (let V = v + 1; V < E.length; V++) I(E[v], E[V]);
  for (const [E, v] of k) {
    if (E.control === v.control || E.control === E.drain || v.control === v.drain) continue;
    if (E.source === v.source && E.drain !== v.drain && !i(E.source)) {
      const q = (s.get(E.source) || []).some((J) => J.device !== E.id && J.device !== v.id), $ = u.get(y(E, E.source)).length === 2;
      d("differential-pair", [E.id, v.id], { inputs: [E.id, v.id] }, { tail: E.source }, ["same-polarity", "distinct-controls", "shared-tail", q ? "tail-bias-connection" : "unbiased-tail", $ ? "two-input-tail" : "multi-input-tail"], "basic", [], q && $ && E.body === v.body ? "high" : "medium");
    }
    if (E.family !== "bjt" || E.drain !== v.drain || E.source === v.source) continue;
    const V = a.filter((q) => q.family === "bjt" && q.polarity !== E.polarity && q.source === E.source), X = a.filter((q) => q.family === "bjt" && q.polarity !== E.polarity && q.source === v.source);
    for (const q of V) for (const $ of X) q.id !== $.id && q.control === $.control && q.drain !== $.drain && q.control !== q.drain && $.control !== $.drain && d("differential-pair", [E.id, v.id, q.id, $.id], { inputs: [E.id, v.id], commonBase: [q.id, $.id] }, { inputCollectors: E.drain, bias: q.control }, ["same-polarity-inputs", "distinct-controls", "complementary-emitter-pairs", "shared-common-base"], "complementary-common-base");
  }
  for (const E of a) if (E.family === "bjt" && E.control !== E.drain) {
    const v = r.get(f(E.drain, E.control)) || [], V = r.get(f(E.control, E.source)) || [];
    v.length === 1 && V.length === 1 && d("vbe-multiplier", [E.id], { transistor: E.id, collectorResistor: v[0].name, emitterResistor: V[0].name }, { control: E.control, collector: E.drain, emitter: E.source }, ["collector-base-resistor", "base-emitter-resistor"], "basic", [v[0].name, V[0].name]);
  }
  const _ = a.filter((E) => E.family === "bjt"), O = /* @__PURE__ */ new Map();
  for (const E of _) S(O, E.control, E);
  const R = (E) => (s.get(E) || []).filter((v) => m.has(v.device));
  for (const E of _) if (E.control !== E.drain) {
    for (const v of O.get(E.source) || []) if (v.id !== E.id && g(E, v) && v.drain === E.control && v.source !== E.drain) {
      const V = r.get(f(E.source, v.source)) || [];
      V.length === 1 && d("current-limit-pair", [E.id, v.id], { driver: E.id, output: v.id, senseResistor: V[0].name }, { sense: E.source, drive: E.control, output: v.source }, ["same-polarity", "emitter-to-base", "base-to-collector", "emitter-sense-resistor"], "emitter-sense", [V[0].name]);
    }
    for (const v of O.get(E.source) || []) v.id !== E.id && g(E, v) && v.control !== v.drain && E.drain === v.drain && v.source !== E.control && d("darlington-pair", [E.id, v.id], { driver: E.id, output: v.id }, { link: E.source, collector: E.drain }, ["same-polarity", "shared-collector", "emitter-to-base"], "basic", [], (O.get(E.source) || []).length === 1 ? "high" : "medium");
    for (const v of O.get(E.drain) || []) v.id !== E.id && !g(E, v) && v.control !== v.drain && E.source === v.drain && v.source !== E.control && R(E.drain).length === 2 && d("sziklai-pair", [E.id, v.id], { driver: E.id, output: v.id }, { link: E.drain, feedback: E.source }, ["opposite-polarity", "collector-to-base", "emitter-to-collector", "unambiguous-drive-node"]);
    for (const v of s.get(E.drain) || []) {
      const V = m.get(v.device);
      !V || V.family !== "bjt" || V.id === E.id || !g(E, V) || V.source !== E.drain || i(E.drain) || V.control === E.control || V.control === V.drain || V.drain === E.source || R(E.drain).length !== 2 || d("cascode-pair", [E.id, V.id], { driver: E.id, output: V.id }, { link: E.drain }, ["same-polarity", "collector-to-emitter", "distinct-controls", "unambiguous-internal-node"]);
    }
  }
  for (const E of _.filter((v) => v.polarity === "npn" && i(v.drain))) for (const v of _.filter((V) => V.polarity === "pnp" && i(V.drain))) {
    if (e[E.drain].potential <= e[v.drain].potential) continue;
    const V = x(E).flatMap((X) => x(v).filter((q) => X.node === q.node && !i(X.node)).map((q) => ({ node: X.node, rs: [X.resistor, q.resistor].filter(Boolean) })))[0];
    V && d("push-pull-pair", [E.id, v.id], { upper: E.id, lower: v.id }, { output: V.node }, ["complementary-polarity", "ordered-collector-supplies", V.rs.length ? "resistive-common-output" : "shared-emitter-output"], "emitter-follower", V.rs);
  }
  return l;
}
function Xt(t, e, o = (s) => s) {
  const s = (r) => Array.isArray(r) ? r.map(e) : e(r);
  return t.map((r) => ({ ...r, members: r.members.map(e), transistors: r.transistors.map(e), roles: Object.fromEntries(Object.entries(r.roles).map(([a, f]) => [a, s(f)])), nets: Object.fromEntries(Object.entries(r.nets).map(([a, f]) => [a, o(f)])) }));
}
function Eo(t, e, o) {
  const s = [], r = /* @__PURE__ */ new Set(), a = new Map(t.components.map((f) => [f.name, f]));
  for (const f of o) {
    if (new Set(f.members).size !== f.members.length) throw Error("Duplicate @layout pair member.");
    const i = f.members.map((p) => a.get(p));
    if (i.some((p) => !p)) throw Error("Unknown @layout pair device.");
    const l = { mirror: "current-mirror", differential: "differential-pair", vbe: "vbe-multiplier", darlington: "darlington-pair", sziklai: "sziklai-pair", cascode: "cascode-pair", "current-limit": "current-limit-pair", "push-pull": "push-pull-pair" }[f.kind], n = f.kind === "differential" && i.length === 2 ? t.components.filter((p) => !f.members.includes(p.name) && Object.values(p.terminals).includes(i[0].terminals.E ?? i[0].terminals.S)) : [], d = Wt({ ...t, components: [...i, ...n] }, e), g = d.find((p) => p.kind === l && p.confidence === "high" && f.members.every((u) => p.members.includes(u)));
    if (!g) throw Error("Invalid @layout pair " + f.kind + " { " + f.members.join(" ") + " }: electrical structure does not match.");
    for (const p of d.filter((u) => u === g || u.kind === "diode-connected" && u.members.every((h) => g.members.includes(h)))) {
      const u = JSON.stringify([p.kind, [...p.members].sort()]);
      r.has(u) || (r.add(u), s.push({ ...p, id: "motif" + s.length, origin: "annotation" }));
    }
  }
  return s;
}
function So(t, e, o = Wt(t, e)) {
  const s = /* @__PURE__ */ new Map(), r = t.components.filter((p) => p.kind === "R"), a = t.components.filter((p) => p.kind === "Q"), f = new Map(t.components.map((p) => [p.name, p])), i = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map(), n = (p) => Object.values(p.terminals), d = (p, u, h) => {
    p && s.set(p.name, { reverse: n(p)[0] !== u, reason: h });
  };
  for (const p of a) {
    const { C: u, B: h, E: m } = p.terminals, S = p.type.endsWith("pnp"), y = p.type.endsWith("npn");
    !S && !y || (i.has(m) || i.set(m, []), i.get(m).push(p), u === h && e[m]?.potential !== null && e[m]?.potential !== void 0 && l.set(u, { potential: e[m].potential }));
  }
  for (const p of o) if (p.kind === "vbe-multiplier" && p.confidence === "high") {
    const u = f.get(p.roles.transistor), h = u.type.endsWith("pnp"), m = f.get(h ? p.roles.emitterResistor : p.roles.collectorResistor), S = f.get(h ? p.roles.collectorResistor : p.roles.emitterResistor);
    d(m, u.terminals[h ? "E" : "C"], "recognized VBE multiplier"), d(S, u.terminals.B, "recognized VBE multiplier");
  }
  for (const p of r) {
    const [u, h] = n(p), m = l.get(u), S = l.get(h);
    m && S && m.potential !== S.potential && d(p, m.potential > S.potential ? u : h, "diode-connected bias reference");
  }
  const g = /* @__PURE__ */ new Map();
  for (const p of r) {
    const u = n(p);
    if (!u.some((h) => e[h]?.potential !== null && e[h]?.potential !== void 0))
      for (const h of u)
        g.has(h) || g.set(h, []), g.get(h).push(p);
  }
  for (const [p, u] of g)
    if (!(u.length > 12))
      for (const h of u) for (const m of u) {
        if (h === m) continue;
        const S = n(h).find((C) => C !== p), y = n(m).find((C) => C !== p), x = i.get(S)?.find((C) => C.type.endsWith("npn")), k = i.get(y)?.find((C) => C.type.endsWith("pnp"));
        x && k && (d(h, S, "complementary emitter output"), d(m, p, "complementary emitter output"));
      }
  return s;
}
function No(t) {
  const e = t.components.filter((a) => a.kind === "Q"), o = /* @__PURE__ */ new Map(), s = new Set(t.components.filter((a) => a.kind === "R").map((a) => Object.values(a.terminals).sort().join("|"))), r = /* @__PURE__ */ new Set();
  for (const a of e) {
    const f = a.terminals.E;
    o.has(f) || o.set(f, []), o.get(f).push(a);
  }
  for (const a of e) {
    const { B: f, C: i, E: l } = a.terminals;
    if (f === l || !s.has([f, l].sort().join("|"))) continue;
    const n = o.get(f) || [];
    if (!(n.length > 16))
      for (const d of n) {
        if (d === a) continue;
        if (d.terminals.B === i) {
          r.add(a.name);
          break;
        }
        const g = o.get(d.terminals.B) || [];
        if (g.length <= 16 && g.some((p) => p !== a && p !== d && p.terminals.B === i)) {
          r.add(a.name);
          break;
        }
      }
  }
  return r;
}
const bt = 22;
function Qt(t) {
  const e = String(t).split("/").at(-1);
  let o;
  try {
    o = decodeURIComponent(e);
  } catch {
    o = e;
  }
  return o === "0" ? "ret" : /^(IN|OUT|IO|PWR|RET|BIAS|FB|N)_/i.exec(o)?.[1].toLowerCase() || "unknown";
}
const wt = (t) => ["pwr", "ret", "bias"].includes(t), _o = (t) => String(t).split("/").at(-1).toLowerCase(), An = (t) => ({ vdd: "pwr", vcc: "pwr", vee: "ret", vss: "ret" })[_o(t)] || "unknown", rn = (t) => {
  const e = Qt(t);
  return e !== "unknown" ? e : { in: "in", input: "in", out: "out", output: "out" }[String(t).toLowerCase()] || An(t);
};
function Co(t) {
  const e = /* @__PURE__ */ new Map(), o = [], s = (f, i, l) => {
    e.has(f) || e.set(f, []), e.get(f).push({ node: i, delta: l });
  };
  for (const f of t)
    if (f.kind === "V")
      try {
        let i = f.value.trim();
        const l = /\bRser\s*=\s*(\{[^}]*\}|\([^)]*\)|[^\s]+)/i.exec(i);
        if (l && Number(gt(l[1], f.parameters)) !== 0 || (i = i.replace(/\bRser\s*=\s*(\{[^}]*\}|\([^)]*\)|[^\s]+)/i, "").trim(), /\b(?:PULSE|PWL|SINE|SIN|EXP|SFFM|AM|TRNOISE|Rpar|Cpar)\b/i.test(i))) continue;
        const n = /^(?:DC\s+)?(\{[^}]*\}|\S+)(?:\s+AC\s+[^\s]+(?:\s+[^\s]+)?)?$/i.exec(i);
        if (!n) continue;
        const d = gt(n[1], f.parameters);
        if (typeof d != "number" || !Number.isFinite(d)) continue;
        s(f.terminals["-"], f.terminals["+"], d), s(f.terminals["+"], f.terminals["-"], -d);
      } catch {
      }
  const r = /* @__PURE__ */ Object.create(null), a = /* @__PURE__ */ new Set();
  for (const f of ["0", ...e.keys()]) {
    if (a.has(f)) continue;
    const i = /* @__PURE__ */ new Map([[f, 0]]), l = [f];
    a.add(f);
    let n = !1;
    for (let d = 0; d < l.length; d++) for (const g of e.get(l[d]) || []) {
      const p = i.get(l[d]) + g.delta;
      i.has(g.node) ? Math.abs(i.get(g.node) - p) > 1e-8 * Math.max(1, Math.abs(p)) && (n = !0) : (i.set(g.node, p), a.add(g.node), l.push(g.node));
    }
    n && o.push({ severity: "warning", message: "Layout: inconsistent ideal DC voltage constraints; conflicting potentials are not used." });
    for (const [d, g] of i) r[d] = { value: g, reference: f, known: f === "0" && !n, consistent: !n };
  }
  return { nodes: r, diagnostics: o };
}
function ko(t, e, o = null) {
  const s = Co(rt(e.localScope ? t.contexts[e.focus] : t.root)), r = /* @__PURE__ */ Object.create(null), a = /* @__PURE__ */ Object.create(null);
  for (const d of Object.values(e.nodes)) {
    const g = Qt(d.name), p = An(d.name);
    r[d.name] = { role: g !== "unknown" ? g : p, roleSource: g !== "unknown" ? "node-name" : p !== "unknown" ? "legacy-rail-name" : "unknown", potential: s.nodes[d.name]?.known ? s.nodes[d.name].value : null };
  }
  if (e.localScope) for (const d of e.interfaceBindings) {
    const g = r[d.local], p = rn(d.port);
    g && g.potential === null && ["pwr", "ret"].includes(p) && (g.potential = p === "pwr" ? 1 : /^(?:ret_)?(?:gnd|ground|0)$/i.test(d.port) ? 0 : -1, g.potentialSource = "symbolic-port-order");
  }
  const f = o?.pairs?.length ? Eo(e, r, o.pairs) : Wt(e, r), i = So(e, r, f), l = No(e), n = (d, g, p) => {
    const u = { role: r[p].role, roleSource: r[p].roleSource }, h = d.block?.ports.find((y) => y.pin === g);
    if (h?.implicit || !d.block && !d.synthetic) return u;
    const m = d.synthetic ? d.value : h?.name || h?.label, S = rn(m);
    return S !== "unknown" ? { role: S, roleSource: Qt(m) !== "unknown" ? "formal-prefix" : "legacy-interface-name" } : wt(u.role) ? { ...u, roleSource: "bound-rail" } : { role: "unknown", roleSource: "unknown" };
  };
  for (const d of e.components) {
    const g = Object.fromEntries(Object.entries(d.terminals).map(([R, E]) => [R, { ...r[E], ...n(d, R, E) }])), p = Object.values(g), u = ["r_v", "spice_br", "l_v", "c_v", "d_v"].includes(d.type), h = u && !i.has(d.name) && p.length === 2 && p.every((R) => !wt(R.role) && (R.potential === null || R.role !== "unknown")), m = d.terminals["+"], S = d.terminals["-"], y = [m, S].filter((R) => R && R !== "0"), x = d.kind === "V" && y.some((R) => wt(r[R]?.role)) && !y.some((R) => ["in", "out", "io", "fb"].includes(r[R]?.role)) && [m, S].every((R) => s.nodes[R]?.known), k = m === "0" ? S : m, C = Object.keys(d.terminals), I = (R) => wt(R.role) ? R.potential !== null ? R.potential > 0 ? "high" : "low" : R.role === "ret" ? "low" : "high" : "signal";
    let _ = !1;
    C.length === 2 && (d.kind === "V" && p.every((R) => R.potential !== null) ? _ = p[0].potential < p[1].potential : d.terminals[C[0]] === "0" ? _ = !0 : d.terminals[C[1]] === "0" ? _ = !1 : p.every((R) => R.potential !== null) ? _ = p[0].potential < p[1].potential : _ = I(p[0]) === "low" || I(p[1]) === "high" && I(p[0]) === "signal"), i.has(d.name) && (_ = i.get(d.name).reverse);
    const O = d.synthetic ? "" : d.name.startsWith(e.focus + "/") ? d.name.slice(e.focus.length + 1) : d.name;
    a[d.name] = { version: bt, kind: d.kind, polarity: d.type.endsWith("pnp") ? "p" : d.type.endsWith("npn") ? "n" : null, currentLimiter: l.has(d.name), orientationReason: i.get(d.name)?.reason || null, owner: O.includes("/") ? O.slice(0, O.lastIndexOf("/")) : "", passive: u, source: ["V", "I", "E", "F", "G", "H"].includes(d.kind) || d.kind === "B" && !u, ports: g, horizontal: h, orientation: h ? "horizontal" : _ ? "vertical-reversed" : "vertical", flexible: C.length === 2 && (u || ["V", "I", "B", "F", "H"].includes(d.kind)), supply: !!x, voltage: x ? s.nodes[k].value : null };
  }
  return { version: bt, nodes: r, cells: a, motifs: f, diagnostics: s.diagnostics };
}
function On(t, e) {
  const o = e.ports.map((r, a) => ({ pin: "P" + a, name: r.name, label: r.label || r.name, node: r.node, implicit: !1 })), s = new Set(rt(e).flatMap((r) => Object.values(r.terminals)));
  for (const r of o) s.has(r.node) || (r.unused = !0);
  for (const r of t.ir.globals) {
    const a = _t([], r);
    s.has(a) && !o.some((f) => f.node === a) && o.push({ pin: "G" + o.length, label: r === "0" ? "⏚ 0" : "global: " + r, node: a, implicit: !0 });
  }
  return o;
}
function We(t, { mode: e = "hierarchical", expanded: o = /* @__PURE__ */ new Set(), focus: s = "" } = {}) {
  const r = t, a = t.contexts[s];
  if (!a) throw Error("Unknown instance: " + s);
  s && (t = kt(t.ir, { isolate: s }));
  const f = t.contexts[s];
  if (!f) throw Error("Unknown instance: " + s);
  const i = [], l = [];
  function n(h) {
    l.push(...Object.values(h.nodes), ...h.ports.map((S) => S.node));
    const m = [...h.devices.map((S) => ({ line: S.line, device: S })), ...h.children.map((S) => ({ line: S.line, child: S }))].sort((S, y) => S.line - y.line);
    for (const S of m) {
      if (S.device) {
        const C = S.device;
        i.push({ ...C, layoutLabel: [...h.path.slice(f.path.length), C.localName].join("/") });
        continue;
      }
      const y = S.child;
      if (e === "flat" || o.has(y.id)) {
        n(y);
        continue;
      }
      const x = On(t, y), k = we();
      x.forEach((C) => {
        k[C.pin] = C.node;
      }), i.push({ name: y.id, kind: "X", type: "spice_subckt", terminals: k, value: y.definition, raw: y.raw, line: y.line, instanceId: y.id, layoutLabel: y.path.slice(f.path.length).join("/"), block: { definitionId: y.scopeId, ports: x, parameters: y.params } });
    }
  }
  n(f);
  for (const [h, m] of f.ports.entries()) i.push({ name: "@port/" + s + "/" + h, kind: "PORT", type: "spice_port", terminals: { A: m.node }, layoutLabel: m.name, value: m.name, raw: "Interface port " + m.name, synthetic: !0 });
  if (i.length > 1500) throw Error("This sheet exceeds 1500 symbols. Collapse instances or open a subcircuit.");
  const d = Object.assign(we(), ...Object.values(t.contexts).map((h) => h.models)), g = { title: s || t.ir.title, components: i, nodes: lo(i, l), models: d, diagnostics: t.ir.diagnostics, mode: e, focus: s, localScope: !!s };
  g.interfaceBindings = f.ports.map((h, m) => ({ port: h.name, local: h.node, parent: a.ports[m].node }));
  const p = /* @__PURE__ */ new Map();
  for (const h of a.ports)
    p.has(h.node) || p.set(h.node, []), p.get(h.node).push(h.name);
  g.interfaceAliases = [...p].filter(([, h]) => h.length > 1).map(([h, m]) => ({ node: h, ports: m })), g.topology = Ao(r, g);
  const u = ao(t, g);
  return g.layout = ko(t, g, u), g.layout.description = u, g;
}
function Ao(t, e) {
  const o = rt(t.contexts[e.focus]);
  e.localScope && (t = kt(t.ir, { isolate: e.focus }));
  const s = [], r = /* @__PURE__ */ new Set();
  for (const i of e.components)
    if (!i.synthetic)
      if (i.kind === "X") {
        const l = t.contexts[i.instanceId];
        if (!l) throw Error("Projection contains an unknown block.");
        const n = On(t, l);
        if (JSON.stringify(Object.entries(i.terminals)) !== JSON.stringify(n.map((d) => [d.pin, d.node]))) throw Error("Block interface topology mismatch: " + i.name);
        s.push(...rt(l));
      } else s.push(i);
  for (const i of s) {
    if (r.has(i.name)) throw Error("Projection duplicates " + i.name);
    r.add(i.name);
  }
  const a = dt(s), f = rt(t.contexts[e.focus]);
  if (a !== dt(f)) throw Error("Projection lost or changed electrical devices/connections.");
  if (e.localScope) {
    const i = new Map(e.interfaceBindings.map((d) => [d.local, d.parent])), l = (d) => i.get(d) ?? d, n = s.map((d) => ({ ...d, terminals: Object.fromEntries(Object.entries(d.terminals).map(([g, p]) => [g, l(p)])), value: Ft(d.value, {}, l, (g) => g) }));
    if (dt(n) !== dt(o)) throw Error("Local sheet does not reproduce instance topology when its boundary is bound.");
  }
  return { verified: !0, leafCount: s.length, signature: a, boundSignature: dt(o), boundaryVerified: !0 };
}
function ze(t) {
  const e = we(), o = we();
  for (const s of t.components) {
    const r = we(), a = we();
    for (const [f, i] of Object.entries(s.terminals))
      r[f] = [t.nodes[i].bit], a[f] = "input";
    e[s.name] = { type: s.type, port_directions: a, connections: r, parameters: {}, attributes: { ref: s.name, displayRef: s.layoutLabel || s.name, value: s.value, spice: s.raw } }, e[s.name].spiceLayout = t.layout?.cells[s.name], s.block && (e[s.name].spiceBlock = { ports: s.block.ports.map((f) => ({ pin: f.pin, label: f.label })), definitionId: s.block.definitionId }), (s.type === "spice_device" || s.type === "spice_coupling") && (e[s.name].spiceSymbol = { label: s.symbol || s.kind, ports: Object.keys(s.terminals).map((f, i) => ({ pin: f, label: s.pinLabels?.[i] || f })), references: s.coupledInductors?.length ? s.coupledInductors : s.controlSources || [] });
  }
  for (const s of Object.values(t.nodes)) o[s.name] = { hide_name: 0, bits: [s.bit], attributes: {} };
  if (t.nodes[0]) {
    let s = "__ground";
    for (; Object.hasOwn(e, s); ) s += "_";
    e[s] = { type: "gnd", connections: { A: [t.nodes[0].bit] }, port_directions: { A: "input" }, attributes: { name: "0" }, parameters: {} };
  }
  return { modules: { circuit: { attributes: { top: 1 }, ports: {}, cells: e, netnames: o, spiceMotifs: Xt(t.layout?.motifs || [], (s) => s, (s) => t.nodes[s].bit), spiceLayoutDescription: t.layout?.description || null } } };
}
function Oo(t) {
  const e = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map(), s = {}, r = (n) => (o.has(n) || o.set(n, o.size + 2), o.get(n));
  Object.entries(t.modules.circuit.cells).forEach(([n, d], g) => {
    const p = "c" + g;
    e.set(p, n);
    const u = Object.fromEntries(Object.entries(d.connections).map(([h, m]) => [h, m.map(r)]));
    s[p] = { type: d.type, connections: u, port_directions: d.port_directions, attributes: { displayRef: d.attributes.displayRef || d.attributes.ref || "", value: d.attributes.value || "", name: d.attributes.name || "" } }, d.spiceBlock && (s[p].spiceBlock = d.spiceBlock), d.spiceSymbol && (s[p].spiceSymbol = d.spiceSymbol), d.spiceLayout && (s[p].spiceLayout = d.spiceLayout);
  });
  const a = new Map([...e].map(([n, d]) => [d, n])), f = t.modules.circuit.spiceLayoutDescription, i = f ? { ...f, faces: (f.faces || []).map((n) => ({ ...n, device: a.get(n.device) })), pairs: (f.pairs || []).map((n) => ({ ...n, members: n.members.map((d) => a.get(d)) })), groups: f.groups.map((n) => ({ ...n, members: n.members.map((d) => d.cell ? { ...d, cell: a.get(d.cell) } : d) })), relations: f.relations.map((n) => ({ ...n, a: a.get(n.a) || n.a, b: a.get(n.b) || n.b })) } : null, l = Xt(t.modules.circuit.spiceMotifs || [], (n) => a.get(n), r);
  return { netlist: { modules: { circuit: { attributes: { top: 1 }, ports: {}, cells: s, spiceMotifs: l, spiceLayoutDescription: i } } }, ids: e, bits: new Map([...o].map(([n, d]) => [d, n])) };
}
const qe = /* @__PURE__ */ new Map();
async function ut(t, e) {
  const o = Oo(t), s = /* @__PURE__ */ new Map();
  for (const [n, d] of Object.entries(o.netlist.modules.circuit.cells)) {
    if (!["r_v", "l_v", "c_v", "d_v", "q_npn", "q_pnp", "spice_nmos", "spice_pmos", "spice_m", "i", "v"].includes(d.type)) continue;
    const g = d.attributes.value.trim();
    !g || g.length > (e.detailed ? 32 : 24) || /[\r\n]/.test(g) || (s.set(n, g), d.attributes.value = "VALUE");
  }
  const r = JSON.stringify([o.netlist, e]);
  let a = qe.get(r);
  a ? (qe.delete(r), qe.set(r, a)) : (a = await Io(o.netlist, e), a.svg.length < 1e6 && (qe.set(r, a), qe.size > 20 && qe.delete(qe.keys().next().value)));
  const f = new DOMParser().parseFromString(a.svg, "image/svg+xml");
  if (f.querySelector("parsererror")) throw Error("Renderer produced invalid SVG.");
  for (const [n, d] of s) {
    const p = f.getElementById("cell_" + n)?.querySelector("text[data-layout-label]:not(.ref)");
    if (!p) throw Error("Missing value label for " + o.ids.get(n));
    p.textContent = d;
  }
  for (const n of f.querySelectorAll("[id],[class]")) {
    const d = n.getAttribute("id");
    d?.startsWith("cell_") && o.ids.has(d.slice(5)) && n.setAttribute("id", "cell_" + o.ids.get(d.slice(5)));
    const g = n.getAttribute("class");
    g && n.setAttribute("class", g.split(/\s+/).map((p) => p.startsWith("cell_") && o.ids.has(p.slice(5)) ? "cell_" + o.ids.get(p.slice(5)) : /^net_\d+$/.test(p) && o.bits.has(Number(p.slice(4))) ? "net_" + o.bits.get(Number(p.slice(4))) : p).join(" "));
  }
  const i = a.drawing ? structuredClone(a.drawing) : null, l = f.querySelector("#spice-layout-report");
  if (l) {
    const n = JSON.parse(l.textContent), d = (g) => o.ids.get(g) || g;
    n.mirroredTransistors = (n.mirroredTransistors || []).map(d), n.orientationDevicesTested = (n.orientationDevicesTested || []).map(d), n.recognizedMotifs = Xt(n.recognizedMotifs || [], d, (g) => o.bits.get(g) ?? g), n.inputAttachments = (n.inputAttachments || []).map(d), n.mirroredInputPorts = (n.mirroredInputPorts || []).map(d);
    for (const g of [...n.flippedPairs || [], ...n.pairOrientationTrials || []]) g.members = g.members.map(d);
    for (const g of n.pairCompactions || [])
      g.members = g.members.map(d), g.moved = d(g.moved);
    for (const g of n.pairConstraints || []) g.members = g.members.map(d);
    for (const g of n.pairProximity || []) g.members = g.members.map(d);
    for (const g of n.motifMeasurements || [])
      g.members = g.members.map(d), g.interlopers && (g.interlopers = g.interlopers.map(d));
    for (const g of n.voltageRails || []) g.bit !== void 0 && (g.bit = o.bits.get(g.bit) ?? g.bit);
    l.textContent = JSON.stringify(n);
  }
  if (i) {
    for (const n of i.components) {
      n.id = o.ids.get(n.id) || n.id;
      for (const d of n.ports) d.bit = o.bits.get(d.bit) ?? d.bit;
    }
    for (const n of i.segments) n.bit = o.bits.get(n.bit) ?? n.bit;
  }
  return { svg: new XMLSerializer().serializeToString(f.documentElement), drawing: i };
}
function Io(t, e) {
  const o = new Worker(new URL(
    /* @vite-ignore */
    "" + new URL("render-worker-B39aJC-B.js", import.meta.url).href,
    import.meta.url
  ), { type: "module" });
  return new Promise((s, r) => {
    const a = (l, n) => {
      clearTimeout(i), o.terminate(), l ? r(Error(l)) : s(n);
    }, f = Object.keys(t.modules.circuit.cells).length > 300 ? 6e4 : 3e4, i = setTimeout(() => a("Layout timed out. Open a subcircuit sheet or collapse instances."), f);
    o.onmessage = ({ data: l }) => a(l.error, { svg: l.svg, drawing: l.drawing }), o.onerror = (l) => a(l.message || "Layout worker failed."), o.postMessage({ netlist: t, settings: e });
  });
}
const To = `* RLC low-pass filter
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
`, Mo = `* Voltage-divider biased common-emitter amplifier.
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
`, Lo = `* Common-collector voltage follower; independently chosen example values.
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
`, Ro = `* Unity-gain Sallen-Key second-order low-pass filter.\r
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
`, Po = `* Classic three-op-amp instrumentation amplifier, arranged in nested stages.\r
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
`, nt = {
  filter: { source: To, description: "Series R–L / shunt C low-pass with a resistive load; illustrative component values.", url: "https://circuits.mit.edu/S26/psets/12/series_filters", reference: "MIT 6.200, Series RLC: Filters" },
  amplifier: { source: Mo, description: "Voltage-divider biased common-emitter amplifier.", url: "https://wiki.analog.com/university/courses/electronics/text/chapter-9", reference: "Analog Devices, chapter 9.2" },
  follower: { source: Lo, description: "Common-collector emitter follower.", url: "https://wiki.analog.com/university/courses/electronics/text/chapter-9", reference: "Analog Devices, chapter 9.4" },
  sallen: { source: Ro, description: "Unity-gain Sallen–Key low-pass. Expand XU1 to inspect the 20-transistor 741-style teaching circuit.", url: "https://www.ti.com/lit/an/sloa024b/sloa024b.pdf", reference: "TI SLOA024B" },
  instrumentation: { source: Po, description: "Three-op-amp instrumentation amplifier. Open XINA → XINPUT / XDIFF → XU1 / XU2 / XU3 to inspect each transistor-level 741 circuit.", url: "https://www.ti.com/lit/an/sboa282a/sboa282a.pdf", reference: "TI SBOA282A topology, adapted with LM741" }
}, st = (t) => t.replace(/\\/g, "/").replace(/^\.\//, "").toLowerCase(), sn = (t) => st(t).split("/").at(-1);
function an(t) {
  const e = [];
  for (const o of t.split(/\r?\n/)) {
    const s = /^\s*\.(include|inc|lib)\s+(?:"([^"]+)"|'([^']+)'|([^\s;$]+))/i.exec(o);
    if (s) {
      const r = s[2] || s[3] || s[4];
      (s[1].toLowerCase() !== "lib" || /[.\\/]/.test(r) || /^\s*\.lib\s+(?:"[^"]+"|'[^']+'|\S+)\s+[^;$\s]/i.test(o)) && e.push(st(r));
    }
  }
  return e;
}
function Do(t, e, o = []) {
  if (/\.(spiceproj|json)$/i.test(t) || /^\s*\{/.test(e) && /"format"\s*:\s*"spice-viewer-project"/.test(e)) return "project";
  if (o.some((i) => i === st(t) || sn(i) === sn(t)) || /\.(lib|sub|mod|inc)$/i.test(t)) return "library";
  let s = 0, r = !1, a = !1, f = !1;
  for (const [i, l] of e.split(/\r?\n/).entries()) {
    const n = l.trim();
    if (!(!n || n.startsWith("*") || n.startsWith("+")) && !(i === 0 && !n.startsWith(".") && !/^\S*[\d_]\S*\s/.test(n))) {
      if (/^\.subckt\b/i.test(n)) {
        r = !0, s++;
        continue;
      }
      if (/^\.ends\b/i.test(n)) {
        s = Math.max(0, s - 1);
        continue;
      }
      s || (/^\.(model|param|func)\b/i.test(n) && (r = !0), /^\.(tran|ac|dc|op|tf|noise|pz|sens|four|meas)\b/i.test(n) && (f = !0), /^[RLCVIQMDJZEFGHBXSWTKOUAPY]\S*\s+\S+\s+\S+(?:\s+\S+)?/i.test(n) && !n.startsWith(".") && (a = !0));
    }
  }
  return r && !a && !f ? "library" : a || f || /\.(cir|sp|spice|net)$/i.test(t) ? "netlist" : "unknown";
}
function Uo(t, e = "") {
  if (!t.length) return { files: [], needsChoice: !1 };
  const o = /* @__PURE__ */ new Set();
  for (const f of t) {
    const i = st(f.name);
    if (!i || ["__proto__", "constructor", "prototype"].includes(i) || o.has(i)) throw Error("Duplicate or invalid upload filename: " + f.name);
    o.add(i);
  }
  const s = [...an(e), ...t.flatMap((f) => an(f.text))], r = t.map((f) => ({ ...f, kind: Do(f.name, f.text, s) }));
  if (r.filter((f) => f.kind === "project").length && r.length !== 1) throw Error("Open one project file by itself. Projects already contain their libraries.");
  return { files: r, needsChoice: r.some((f) => f.kind === "unknown") || r.filter((f) => f.kind === "netlist").length > 1 };
}
function ln(t) {
  const e = t.filter((s) => s.kind === "netlist"), o = t.filter((s) => s.kind === "project");
  if (e.length > 1) throw Error("Choose one main netlist; mark the other files as libraries.");
  if (t.some((s) => !["netlist", "library", "project"].includes(s.kind))) throw Error("Choose a role for each file.");
  if (o.length && t.length !== 1) throw Error("Open one project file by itself.");
  for (const s of t) if (new TextEncoder().encode(s.text).length > (s.kind === "project" ? 32 * 1024 * 1024 : s.kind === "library" ? 16e6 : 2e6)) throw Error(s.name + ": " + (s.kind === "library" ? "Library exceeds 16 MB." : s.kind === "project" ? "Project exceeds 32 MB." : "Netlist exceeds 2 MB."));
  return { project: o[0], netlist: e[0], libraries: t.filter((s) => s.kind === "library") };
}
function jo(t) {
  const e = new Uint8Array(t);
  if (e[0] === 255 && e[1] === 254 || e[1] === 0) return new TextDecoder("utf-16le").decode(e);
  if (e[0] === 254 && e[1] === 255 || e[0] === 0) return new TextDecoder("utf-16be").decode(e);
  try {
    return new TextDecoder("utf-8", { fatal: !0 }).decode(e);
  } catch {
    return new TextDecoder("windows-1252").decode(e);
  }
}
async function Bo(t) {
  return jo(await t.arrayBuffer());
}
const Vo = [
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
].flat(), $t = "#292b29", At = [.../* @__PURE__ */ new Set(["#f6a168", "#65a583", "#5d8bbf", "#c091ab", ...[5, 6, 7, 8, 4, 3, 2, 1, 0].flatMap((t) => [4, 2, 0, 6, 1, 3, 5, 7, 8, 9].map((e) => Vo[e * 9 + t]))])], cn = (t) => /^#[\da-f]{6}$/i.test(t), dn = "spice-node-colors-v1";
function In(t) {
  let e = 2166136261;
  for (let o = 0; o < t.length; o++) e = Math.imul(e ^ t.charCodeAt(o), 16777619);
  return t.length + ":" + (e >>> 0);
}
class Go {
  constructor() {
    this.sourceId = "", this.auto = !1, this.manual = /* @__PURE__ */ new Map(), this.assigned = /* @__PURE__ */ new Map();
  }
  setSource(e) {
    const o = In(e);
    o !== this.sourceId && (this.sourceId = o, this.manual.clear(), this.assigned.clear());
  }
  color(e) {
    return this.manual.has(e) ? this.manual.get(e) : this.auto ? (this.assigned.has(e) || this.assigned.set(e, At[this.assigned.size % At.length]), this.assigned.get(e)) : $t;
  }
  set(e, o) {
    if (!cn(o)) throw Error("Invalid node color.");
    for (const s of e) this.manual.set(s, o.toLowerCase());
  }
  reset() {
    this.auto = !1, this.manual.clear(), this.assigned.clear();
  }
  restore(e) {
    if (!(!e || typeof e.sourceId != "string")) {
      this.sourceId = e.sourceId, this.auto = e.auto === !0;
      for (const o of ["manual", "assigned"]) this[o] = new Map((Array.isArray(e[o]) ? e[o] : []).filter((s) => Array.isArray(s) && typeof s[0] == "string" && cn(s[1])));
    }
  }
  snapshot() {
    return { sourceId: this.sourceId, auto: this.auto, manual: [...this.manual], assigned: [...this.assigned] };
  }
}
function Fo(t, e, o) {
  const s = new Map(e.map((r) => [r.name, o.color(r.name)]));
  for (const r of t.children) if (["line", "path", "polyline", "circle"].includes(r.localName) && r.hasAttribute("data-net")) {
    const a = s.get(r.getAttribute("data-net"));
    if (!a) continue;
    r.style.setProperty("stroke", a, "important"), r.localName === "circle" && r.style.setProperty("fill", a, "important");
  }
}
function Qo(t, e) {
  const o = new Go(), s = /* @__PURE__ */ new Set();
  let r = [], a = !1;
  try {
    o.restore(JSON.parse(sessionStorage.getItem(dn) || "null"));
  } catch {
  }
  const f = () => {
    try {
      sessionStorage.setItem(dn, JSON.stringify(o.snapshot()));
    } catch {
    }
  }, i = () => {
    const p = t("node-search").value.trim().toLowerCase();
    return r.filter((u) => !p || [u.name, u.displayName, ...u.terminals.map((h) => h.component + "." + h.pin)].some((h) => h.toLowerCase().includes(p)));
  };
  function l() {
    const p = i(), u = p.filter((h) => s.has(h.name)).length;
    t("node-count").textContent = `${p.length} / ${r.length} nodes · ${s.size} selected`, t("node-all").checked = !!p.length && u === p.length, t("node-all").indeterminate = u > 0 && u < p.length, t("node-auto").checked = o.auto;
    for (const h of ["node-apply", "node-clear"]) t(h).disabled = !a || !s.size;
    t("node-all").disabled = !a || !p.length;
  }
  function n() {
    t("nets").replaceChildren(...i().map((p) => {
      const u = document.createElement("tr");
      u.dataset.node = p.name;
      const h = document.createElement("td"), m = document.createElement("input");
      m.type = "checkbox", m.checked = s.has(p.name), m.disabled = !a, m.setAttribute("aria-label", "Select node " + p.displayName), m.onchange = () => {
        m.checked ? s.add(p.name) : s.delete(p.name), l();
      }, h.append(m);
      const S = document.createElement("td");
      S.textContent = p.displayName;
      const y = document.createElement("td"), x = document.createElement("input");
      x.type = "color", x.value = o.color(p.name), x.disabled = !a, x.setAttribute("aria-label", "Wire color for " + p.displayName), x.onchange = () => {
        o.set([p.name], x.value), d();
      }, y.append(x);
      const k = document.createElement("td");
      return k.textContent = p.terminals.map((C) => C.component + "." + C.pin).join(", "), u.append(h, S, y, k), u;
    })), l();
  }
  function d() {
    for (const p of r) o.color(p.name);
    n(), f(), e(o, r);
  }
  t("node-search").oninput = n, t("node-all").onchange = () => {
    for (const p of i()) t("node-all").checked ? s.add(p.name) : s.delete(p.name);
    n();
  }, t("node-auto").onchange = () => {
    o.auto = t("node-auto").checked, d();
  }, t("node-apply").onclick = () => {
    o.set(s, t("node-color").value), d();
  }, t("node-clear").onclick = () => {
    o.set(s, $t), d();
  }, t("node-reset").onclick = () => {
    o.reset(), d();
  };
  function g(p) {
    a = p;
    for (const u of t("node-panel").querySelectorAll("input,button")) u.disabled = !a;
    l();
  }
  return { snapshot: () => o.snapshot(), restore(p) {
    o.restore(p), s.clear(), d();
  }, setCircuit(p, u, h = !1) {
    const m = o.sourceId;
    h ? o.sourceId = In(u) : o.setSource(u), m !== o.sourceId && s.clear(), r = Object.values(p?.nodes || {});
    const S = new Set(r.map((y) => y.name));
    for (const y of s) S.has(y) || s.delete(y);
    for (const y of r) o.color(y.name);
    a = !!p, n(), g(a), f(), e(o, r);
  }, setEnabled: g };
}
function zo(t) {
  const e = (D) => t.querySelector("#spice-" + D), o = new AbortController(), s = o.signal, r = { editor: e("editor-panel"), details: e("details-panel"), info: e("info-panel") }, a = Object.fromEntries(Object.keys(r).map((D) => [D, t.querySelector(`[data-window-handle="${D}"]`)])), f = { editor: !0, details: !0, info: !0 }, i = { editor: !0, details: !0, info: !0 }, l = [], n = { editor: {}, details: {}, info: {} }, d = [];
  let g = !1, p = !1, u = null, h = null, m = null, S = null;
  function y(D, G) {
    i[D] = G, r[D].dataset.pinned = String(G);
    const Z = e("pin-" + D), z = { editor: "netlist", details: "details", info: "messages" }[D], te = D === "info" ? "bottom edge" : D === "details" ? "lower left" : "left edge", oe = G ? `Unpin ${z} from ${te}` : `Pin ${z} to ${te}`;
    if (Z.setAttribute("aria-pressed", String(G)), Z.setAttribute("aria-label", oe), Z.title = oe, G) for (const ee of ["left", "top", "right", "bottom", "width", "height"]) r[D].style.removeProperty(ee);
    g && requestAnimationFrame(E);
  }
  for (const D of Object.keys(r)) y(D, !0);
  const x = () => t.dispatchEvent(new CustomEvent("spice:workspacechange", { detail: { fullscreen: g, panels: { ...f } } })), k = (D, G, Z, z = {}) => D.addEventListener(G, Z, { ...z, signal: s });
  function C(D, G) {
    f[D] = G, r[D].hidden = g && !G, requestAnimationFrame(E), x();
  }
  function I(D, G = e("details-content")) {
    const Z = document.createComment("workspace return");
    D.before(Z), l.push({ node: D, anchor: Z }), G === e("details-content") ? G.prepend(D) : G.append(D);
  }
  function _(D) {
    const G = D.getBoundingClientRect(), Z = t.getBoundingClientRect();
    return { x: G.left - Z.left, y: G.top - Z.top, w: G.width, h: G.height, width: Z.width, height: Z.height };
  }
  function O(D, G, Z) {
    const z = _(D), te = parseFloat(getComputedStyle(t).getPropertyValue("--spice-window-top")) || 100, oe = Math.max(8, Math.min(G, z.width - z.w - 8)), ee = Math.max(8, Math.min(te, z.height - z.h - 8)), Te = Math.max(ee, Math.min(Z, z.height - z.h - 8));
    D.style.left = Math.round(oe) + "px", D.style.top = Math.round(Te) + "px", D.style.right = "auto", D.style.bottom = "auto";
  }
  function R() {
    if (!g || !i.info || r.info.hidden) return;
    const D = t.getBoundingClientRect(), G = D.width <= 600 ? 8 : 12, Z = D.width <= 600 ? G : Math.max(G, ...["editor", "details"].filter((oe) => i[oe] && !r[oe].hidden).map((oe) => r[oe].getBoundingClientRect().right - D.left + 12)), z = Math.min(Z, Math.max(G, D.width - 160 - G)), te = r.info;
    for (const [oe, ee] of Object.entries({ left: Math.round(z) + "px", right: G + "px", width: "auto" })) te.style[oe] !== ee && (te.style[oe] = ee);
  }
  function E() {
    if (g) {
      R();
      for (const [D, G] of Object.entries(r)) if (!G.hidden && !i[D]) {
        const Z = _(G);
        O(G, Z.x, Z.y);
      }
    }
  }
  function v() {
    for (const D of Object.values(r))
      for (const G of ["left", "top", "right", "bottom", "width", "height", "z-index"]) D.style.removeProperty(G);
    for (const D of Object.keys(r))
      y(D, !0), C(D, !0);
    requestAnimationFrame(E);
  }
  function V() {
    if (g) return;
    g = !0, u = document.activeElement, h = { x: window.scrollX, y: window.scrollY, html: document.documentElement.style.overflow, body: document.body.style.overflow }, S = document.createComment("workspace mount"), t.before(S), document.body.append(t);
    for (const G of document.body.children) G !== t && (d.push({ node: G, inert: G.inert }), G.inert = !0);
    document.documentElement.style.overflow = "hidden", document.body.style.overflow = "hidden", t.classList.add("spice-is-fullscreen"), e("fullscreen").setAttribute("aria-pressed", "true");
    for (const G of Object.keys(r))
      n[G].base = r[G].style.cssText, n[G].floating && (r[G].style.cssText = n[G].floating), r[G].setAttribute("role", "dialog"), r[G].setAttribute("aria-modal", "false"), r[G].setAttribute("aria-labelledby", "spice-" + G + "-title"), a[G].tabIndex = 0, a[G].title = "Drag to move; arrow keys move the window", C(G, f[G]);
    for (const G of ["selection-actions", "selection", "hierarchy-panel"]) I(e(G));
    const D = e("workspace-strip");
    for (const G of ["hierarchy-bar", "canvas-toolbar", "edit-toolbar"]) {
      if (D.childElementCount) {
        const Z = document.createElement("span");
        Z.className = "spice-tool-divider", Z.setAttribute("role", "separator"), Z.setAttribute("aria-orientation", "vertical"), D.append(Z);
      }
      I(G === "hierarchy-bar" ? t.querySelector(".spice-hierarchy-bar") : e(G), D);
    }
    I(e("generate"), e("workspace-bar")), e("workspace-bar").insertBefore(e("generate"), e("workspace-fixed-divider")), requestAnimationFrame(E), e("exit-fullscreen").focus({ preventScroll: !0 }), x();
  }
  function X() {
    if (g) {
      g = !1, m = null, t.classList.remove("spice-is-fullscreen"), t.removeAttribute("data-native-fullscreen"), e("fullscreen").setAttribute("aria-pressed", "false");
      for (const { node: D, anchor: G } of l.splice(0))
        G.before(D), G.remove();
      e("workspace-strip").replaceChildren();
      for (const D of Object.keys(r)) {
        n[D].floating = r[D].style.cssText, r[D].style.cssText = n[D].base, r[D].hidden = !1;
        for (const G of ["role", "aria-modal", "aria-labelledby"]) r[D].removeAttribute(G);
        a[D].removeAttribute("tabindex"), a[D].removeAttribute("title");
      }
      S && (S.before(t), S.remove(), S = null);
      for (const { node: D, inert: G } of d.splice(0)) D.inert = G;
      h && (document.documentElement.style.overflow = h.html, document.body.style.overflow = h.body, window.scrollTo(h.x, h.y)), u?.focus?.({ preventScroll: !0 }), x();
    }
  }
  async function q() {
    V(), t.dataset.nativeFullscreen = "false";
  }
  async function $() {
    if (p = !1, document.fullscreenElement === t)
      try {
        await document.exitFullscreen();
      } catch {
        p = !0;
        return;
      }
    X();
  }
  k(e("fullscreen"), "click", () => g ? $() : q()), k(e("exit-fullscreen"), "click", $), k(e("reset-windows"), "click", v);
  for (const D of Object.keys(r)) {
    k(e("pin-" + D), "click", () => {
      const z = _(r[D]);
      y(D, !i[D]), i[D] || (r[D].style.width = z.w + "px", r[D].style.height = z.h + "px", O(r[D], z.x, z.y)), x();
    }), k(e("close-" + D), "click", () => {
      C(D, !1), e("reset-windows").focus({ preventScroll: !0 });
    }), k(r[D], "pointerdown", () => {
      if (g) {
        for (const z of Object.values(r)) z.style.zIndex = "20";
        r[D].style.zIndex = "30";
      }
    }, { capture: !0 });
    const G = a[D];
    k(G, "pointerdown", (z) => {
      if (!g || z.button !== 0 || z.target.closest("button,input,select,textarea,a,label")) return;
      z.preventDefault();
      const te = _(r[D]);
      y(D, !1), r[D].style.width = te.w + "px", r[D].style.height = te.h + "px", O(r[D], te.x, te.y), m = { id: D, pointer: z.pointerId, x: z.clientX, y: z.clientY, left: te.x, top: te.y }, G.setPointerCapture(z.pointerId);
    }), k(G, "pointermove", (z) => {
      m?.id === D && m.pointer === z.pointerId && O(r[D], m.left + z.clientX - m.x, m.top + z.clientY - m.y);
    });
    const Z = () => {
      m = null;
    };
    k(G, "pointerup", Z), k(G, "pointercancel", Z), k(G, "lostpointercapture", Z), k(G, "keydown", (z) => {
      if (!g || z.target !== G || !z.key.startsWith("Arrow")) return;
      z.preventDefault();
      const te = _(r[D]), oe = z.shiftKey ? 32 : 8;
      y(D, !1), r[D].style.width = te.w + "px", r[D].style.height = te.h + "px", O(r[D], te.x + ({ ArrowLeft: -oe, ArrowRight: oe }[z.key] || 0), te.y + ({ ArrowUp: -oe, ArrowDown: oe }[z.key] || 0));
    });
  }
  k(document, "fullscreenchange", () => {
    g && p && document.fullscreenElement !== t && (p = !1, X());
  }), k(document, "keydown", (D) => {
    g && D.altKey && D.key === "Escape" && (D.preventDefault(), D.stopImmediatePropagation(), $());
  }, { capture: !0 }), k(window, "resize", E);
  const J = new ResizeObserver(E);
  for (const D of Object.values(r)) J.observe(D);
  return { enter: q, exit: $, showPanel: C, reset: v, destroy() {
    $(), o.abort(), J.disconnect();
  } };
}
const qo = `<svg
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
`, It = (t) => !t.decoration || t.selectable === !0;
function un(t, e, o) {
  const s = Math.min(e.x, o.x), r = Math.max(e.x, o.x), a = Math.min(e.y, o.y), f = Math.max(e.y, o.y), i = o.x < e.x, l = 1e-3;
  return t.filter((n) => It(n) && (i ? n.x <= r + l && n.x + n.width >= s - l && n.y <= f + l && n.y + n.height >= a - l : n.x >= s - l && n.x + n.width <= r + l && n.y >= a - l && n.y + n.height <= f + l)).map((n) => n.id);
}
function Ho(t, e, o, s) {
  const r = new Set(e), a = t.filter((S) => r.has(S.id) && It(S)), f = o.startsWith("space-");
  if (a.length < (f ? 3 : 2)) throw Error(f ? "Select at least three components." : "Select at least two components.");
  const i = ["left", "right", "center-x", "space-x"].includes(o), l = ["top", "bottom", "center-y", "space-y"].includes(o);
  if (!i && !l) throw Error("Unknown arrangement.");
  const n = i ? "x" : "y", d = i ? "width" : "height", g = Math.min(...a.map((S) => S[n])), p = Math.max(...a.map((S) => S[n] + S[d])), u = /* @__PURE__ */ new Map();
  if (f) {
    const S = [...a].sort((I, _) => I[n] - _[n] || I.id.localeCompare(_.id)), y = S.at(-1), x = y[n] + y[d] - S[0][n], k = (x - S.reduce((I, _) => I + _[d], 0)) / (a.length - 1);
    if (k < -1e-3) throw Error("Not enough space for non-overlapping equal gaps. Move the outer components farther apart.");
    let C = S[0][n];
    for (const I of S)
      u.set(I.id, C), C += I[d] + k;
  } else for (const S of a) u.set(S.id, ["left", "top"].includes(o) ? g : ["right", "bottom"].includes(o) ? p - S[d] : (g + p - S[d]) / 2);
  let h = !1;
  return { moves: a.map((S) => {
    const y = u.get(S.id) - S[n], x = Math.round(y / s) * s;
    return Math.abs(x - y) > 1e-3 && (h = !0), { id: S.id, dx: i ? x : 0, dy: l ? x : 0 };
  }), rounded: h };
}
const Wo = (t) => "@manual-group/" + t;
function zt(t, e = []) {
  const o = new Set(t);
  for (const s of e) if (s.members.some((r) => o.has(r))) for (const r of s.members) o.add(r);
  return o;
}
function xt(t, e = []) {
  const o = new Set(t);
  return e.find((s) => s.members.length === o.size && s.members.every((r) => o.has(r)));
}
function Ve(t, e = []) {
  const o = new Map(t.map((a) => [a.id, a])), s = new Set(e.flatMap((a) => a.members)), r = t.filter((a) => !s.has(a.id)).map((a) => ({ ...a, members: [a.id] }));
  for (const a of e) {
    const f = a.members.map((n) => o.get(n));
    if (f.some((n) => !n)) throw Error("Unknown manual group member.");
    const i = Math.min(...f.map((n) => n.x)), l = Math.min(...f.map((n) => n.y));
    r.push({ id: Wo(a.id), groupId: a.id, members: [...a.members], x: i, y: l, width: Math.max(...f.map((n) => n.x + n.width)) - i, height: Math.max(...f.map((n) => n.y + n.height)) - l, ports: [] });
  }
  return r;
}
function ht(t, e = []) {
  if (!e.length) return !1;
  const o = Ve(t, e);
  return o.some((s, r) => o.slice(r + 1).some((a) => (s.groupId || a.groupId) && s.x < a.x + a.width - 1e-3 && s.x + s.width > a.x + 1e-3 && s.y < a.y + a.height - 1e-3 && s.y + s.height > a.y + 1e-3));
}
function Tn(t, e) {
  if (t === void 0) return;
  if (!Array.isArray(t) || t.length > 5e3) throw Error("Invalid project: invalid manual groups.");
  const o = /* @__PURE__ */ new Set(), s = /* @__PURE__ */ new Set(), r = new Map(e.map((a) => [a.id, a]));
  for (const a of t) {
    if (!a || typeof a.id != "string" || !/^[a-zA-Z0-9_-]{1,100}$/.test(a.id) || o.has(a.id) || !Array.isArray(a.members) || a.members.length < 2) throw Error("Invalid project: invalid manual group identity.");
    o.add(a.id);
    for (const f of a.members) {
      const i = r.get(f);
      if (!i || !It(i) || s.has(f)) throw Error("Invalid project: missing or duplicate manual group member.");
      s.add(f);
    }
  }
}
const Tt = (t, e) => encodeURIComponent(t) + ":" + e;
function Mn(t) {
  if (t === void 0) return;
  if (!Array.isArray(t) || t.length > 2e4) throw Error("Invalid project: invalid label overrides.");
  const e = /* @__PURE__ */ new Set();
  for (const o of t) {
    if (!o || ["hidden", "automatic"].some((r) => o[r] !== void 0 && typeof o[r] != "boolean") || typeof o.owner != "string" || !Number.isSafeInteger(o.index) || o.index < 0 || o.id !== Tt(o.owner, o.index) || e.has(o.id) || typeof o.text != "string" || o.text.length > 2e4 || /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(o.text) || ![o.x, o.y].every((r) => Number.isFinite(r) && Math.abs(r) <= 1e6)) throw Error("Invalid project: invalid label identity, text or position.");
    e.add(o.id);
    const s = o.orientation;
    if (!Array.isArray(s) || s.length !== 4 || !s.every((r) => [-1, 0, 1].includes(r)) || s[0] ** 2 + s[1] ** 2 !== 1 || s[2] ** 2 + s[3] ** 2 !== 1 || s[0] * s[2] + s[1] * s[3] !== 0) throw Error("Invalid project: label transform must be a rotation or mirror.");
  }
}
function Xo(t, e) {
  const o = { rotate: [0, 1, -1, 0], "mirror-x": [1, 0, 0, -1], "mirror-y": [-1, 0, 0, 1] }[e];
  if (!o) throw Error("Unknown label transform.");
  const s = t.orientation;
  return { ...t, orientation: [o[0] * s[0] + o[2] * s[1], o[1] * s[0] + o[3] * s[1], o[0] * s[2] + o[2] * s[3], o[1] * s[2] + o[3] * s[3]].map((r) => r || 0) };
}
const $o = "http://www.w3.org/2000/svg";
function Mt(t) {
  const e = /* @__PURE__ */ new Map();
  return [...t.querySelectorAll("text")].filter((o) => !o.closest("defs")).map((o) => {
    const s = o.closest('g[id^="cell_"]')?.id.slice(5) || "", r = e.get(s) || 0;
    return e.set(s, r + 1), { node: o, owner: s, index: r, id: Tt(s, r) };
  });
}
function qt(t, e) {
  Mn(e);
  const o = new Set(Mt(t).map((s) => s.id));
  for (const s of e || []) if (!o.has(s.id)) throw Error("Invalid project: unknown label " + s.id);
}
function Ko() {
  let t = null, e = /* @__PURE__ */ new Map(), o = [], s = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map(), a = !1, f = /* @__PURE__ */ new Set(), i = /* @__PURE__ */ new Map();
  const l = (u, h) => {
    const m = document.createElementNS($o, u);
    for (const [S, y] of Object.entries(h)) m.setAttribute(S, y);
    return m;
  };
  function n() {
    for (const u of e.values()) if (u.node.isConnected) {
      for (const h of [...u.node.attributes]) u.node.removeAttribute(h.name);
      for (const [h, m] of u.attributes) u.node.setAttribute(h, m);
      u.node.textContent = u.text;
    }
    t?.querySelector("[data-label-hit-layer]")?.remove(), e.clear(), o = [];
  }
  function d(u) {
    const h = u.getBBox(), m = t.getCTM().inverse().multiply(u.getCTM()), S = [[h.x, h.y], [h.x + h.width, h.y], [h.x, h.y + h.height], [h.x + h.width, h.y + h.height]].map(([k, C]) => new DOMPoint(k, C).matrixTransform(m)), y = Math.min(...S.map((k) => k.x)), x = Math.min(...S.map((k) => k.y));
    return { x: y, y: x, width: Math.max(...S.map((k) => k.x)) - y, height: Math.max(...S.map((k) => k.y)) - x };
  }
  function g(u, h) {
    h.automatic || (u.node.textContent = h.text);
    const m = u.node.getBBox(), [S, y, x, k] = h.orientation, C = s.get(h.owner) || { x: 0, y: 0 }, I = [0, S * m.width, x * m.height, S * m.width + x * m.height], _ = [0, y * m.width, k * m.height, y * m.width + k * m.height], O = new DOMMatrix([S, y, x, k, C.x + h.x - Math.min(...I) - S * m.x - x * m.y, C.y + h.y - Math.min(..._) - y * m.x - k * m.y]), R = t.getCTM().inverse().multiply(u.node.parentElement.getCTM()), E = new DOMMatrix([R.a, R.b, R.c, R.d, R.e, R.f]), v = E.inverse().multiply(O);
    u.node.setAttribute("transform", "matrix(" + [v.a, v.b, v.c, v.d, v.e, v.f].join(" ") + ")");
  }
  function p() {
    if (t?.querySelector("[data-label-hit-layer]")?.remove(), i.clear(), !a || !t) return;
    const u = l("g", { "data-label-hit-layer": "true", "data-editor-overlay": "true" });
    for (const m of o) {
      const S = l("rect", { x: m.x - 2, y: m.y - 2, width: Math.max(8, m.width) + 4, height: Math.max(12, m.height) + 4, fill: f.has(m.id) ? "#507d9c" : "transparent", "fill-opacity": f.has(m.id) ? 0.12 : 0, stroke: "#507d9c", "stroke-opacity": f.has(m.id) ? 1 : 0.35, "stroke-width": f.has(m.id) ? 1.5 : 0.7, "stroke-dasharray": f.has(m.id) ? "none" : "3 3", "vector-effect": "non-scaling-stroke", "pointer-events": "all", "data-editor-label": m.id, ...f.has(m.id) ? { "data-selected-label": m.id } : {} });
      i.set(m.id, S), u.append(S);
    }
    const h = t.querySelector("[data-airwires]");
    h ? t.insertBefore(u, h) : t.append(u);
  }
  return {
    reset: n,
    layout(u, h, m, S, y) {
      t = u, s = new Map(h.map((x) => [x.id, x])), r = new Map((m || []).map((x) => [x.id, x])), a = S, f = y, e.clear(), o = [];
      for (const x of Mt(t)) {
        if (x.node.closest("[data-view-hidden]")) continue;
        const k = d(x.node), C = s.get(x.owner) || { x: 0, y: 0 }, I = { ...x, attributes: [...x.node.attributes].map((O) => [O.name, O.value]), text: x.node.textContent, record: { id: x.id, owner: x.owner, index: x.index, automatic: !0, text: x.node.textContent, x: k.x - C.x, y: k.y - C.y, orientation: [1, 0, 0, 1] } };
        e.set(x.id, I);
        const _ = r.get(x.id);
        _ && g(I, _), x.node.dataset.labelId = x.id, o.push({ id: x.id, ...d(x.node), ports: [] });
      }
      if (a) for (const x of f) e.has(x) || f.delete(x);
      return p(), { x: Math.min(0, ...o.map((x) => x.x)), y: Math.min(0, ...o.map((x) => x.y)), right: Math.max(0, ...o.map((x) => x.x + x.width)), bottom: Math.max(0, ...o.map((x) => x.y + x.height)) };
    },
    nodes: () => o,
    record(u) {
      const h = e.get(u);
      if (!h) throw Error("Label no longer exists.");
      const m = structuredClone(r.get(u) || h.record);
      return m.automatic && (m.text = h.text), m;
    },
    preview(u) {
      const h = new Set(u.map((m) => m.id));
      for (const m of u) {
        const S = e.get(m.id);
        if (S) {
          const y = this.record(m.id);
          g(S, { ...y, x: y.x + m.dx, y: y.y + m.dy });
        }
      }
      o = o.map((m) => {
        if (!h.has(m.id)) return m;
        const S = { ...m, ...d(e.get(m.id).node) }, y = i.get(m.id);
        if (y) for (const [x, k] of Object.entries({ x: S.x - 2, y: S.y - 2, width: Math.max(8, S.width) + 4, height: Math.max(12, S.height) + 4 })) y.setAttribute(x, k);
        return S;
      });
    }
  };
}
const ae = 1e-3, ce = (t) => Math.round(t.x * 1e3) + "," + Math.round(t.y * 1e3), ge = (t, e) => Math.abs(t - e) < ae, Ce = (t, e) => ge(e.a.x, e.b.x) ? ge(t.x, e.a.x) && t.y >= Math.min(e.a.y, e.b.y) - ae && t.y <= Math.max(e.a.y, e.b.y) + ae : ge(t.y, e.a.y) && t.x >= Math.min(e.a.x, e.b.x) - ae && t.x <= Math.max(e.a.x, e.b.x) + ae, Yo = (t) => Math.abs(t.a.x - t.b.x) + Math.abs(t.a.y - t.b.y), Zo = (t, e) => Math.max(t.a.x, t.b.x) > e.x + ae && Math.min(t.a.x, t.b.x) < e.x + e.width - ae && Math.max(t.a.y, t.b.y) > e.y + ae && Math.min(t.a.y, t.b.y) < e.y + e.height - ae;
function Pt(t) {
  const e = [];
  for (const o of t)
    if (!(e.length && ce(e.at(-1)) === ce(o))) {
      for (; e.length > 1 && (ge(e.at(-2).x, e.at(-1).x) && ge(e.at(-1).x, o.x) || ge(e.at(-2).y, e.at(-1).y) && ge(e.at(-1).y, o.y)); ) e.pop();
      e.push({ ...o });
    }
  return e;
}
class Lt {
  constructor(e, { step: o = 8, segments: s = e.segments } = {}) {
    this.step = o, this.components = structuredClone(e.components), this.segments = structuredClone(s), this.seed = structuredClone(this.segments), this.initial = JSON.stringify(this.components), this.base = { width: e.width, height: e.height }, this.undoStack = [], this.redoStack = [], this.cache = null;
  }
  pins() {
    return this.pinCache || (this.pinCache = this.components.flatMap((e) => e.ports.map((o) => ({ ...o, owner: e.id, id: e.id + "." + o.pin }))));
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
  validSegment(e, o) {
    if (!this.onGrid(e.a) || !this.onGrid(e.b) || !ge(e.a.x, e.b.x) && !ge(e.a.y, e.b.y)) return !1;
    const s = this.pins();
    if (s.some((r) => r.bit !== o && Ce(r, e)) || this.segments.some((r) => r.bit !== o && (Ce(e.a, r) || Ce(e.b, r) || Ce(r.a, e) || Ce(r.b, e)))) return !1;
    for (const r of this.components) if (Zo(e, r) && !s.filter((f) => f.owner === r.id && f.bit === o).some((f) => f.side === "NORTH" ? ge(e.a.x, f.x) && ge(e.b.x, f.x) && Math.max(e.a.y, e.b.y) <= f.y + ae : f.side === "SOUTH" ? ge(e.a.x, f.x) && ge(e.b.x, f.x) && Math.min(e.a.y, e.b.y) >= f.y - ae : f.side === "WEST" ? ge(e.a.y, f.y) && ge(e.b.y, f.y) && Math.max(e.a.x, e.b.x) <= f.x + ae : f.side === "EAST" ? ge(e.a.y, f.y) && ge(e.b.y, f.y) && Math.min(e.a.x, e.b.x) >= f.x - ae : !1))
      return !1;
    return !0;
  }
  addPath(e, o) {
    const s = Pt(o), r = s.slice(1).map((a, f) => ({ bit: e, a: s[f], b: a })).filter((a) => Yo(a) > ae);
    if (!r.length) return !1;
    if (r.some((a) => !this.validSegment(a, e))) throw Error("Route blocked by a component or another node.");
    return this.remember(), this.segments.push(...r), !0;
  }
  move(e, o, s) {
    if (this.manualGroups?.length) return this.moveMany([{ id: e, dx: o, dy: s }]);
    if (o = Math.round(o / this.step) * this.step, s = Math.round(s / this.step) * this.step, !o && !s) return;
    const r = this.snapshot(), a = this.components.find((l) => l.id === e);
    if (!a) return;
    const f = a.ports.map((l) => ({ ...l }));
    this.segments = this.segments.filter((l) => !f.some((n) => n.bit === l.bit && (ce(n) === ce(l.a) || ce(n) === ce(l.b)))), a.x += o, a.y += s;
    for (const l of a.ports)
      l.x += o, l.y += s;
    if (this.pinCache = null, this.components.some((l) => l !== a && a.x < l.x + l.width - ae && a.x + a.width > l.x + ae && a.y < l.y + l.height - ae && a.y + a.height > l.y + ae) || this.segments.some((l) => !this.validSegment(l, l.bit)) || a.ports.some((l) => this.pins().some((n) => n.owner !== e && n.bit !== l.bit && ce(n) === ce(l))))
      throw this.restore(r), Error("Drop blocked: a component or another node occupies that position.");
    this.remember(r);
  }
  moveMany(e) {
    const o = new Map(e.map((n) => [n.id, { ...n }]));
    for (const n of this.manualGroups || []) {
      const d = n.members.map((p) => o.get(p)).filter(Boolean);
      if (!d.length) continue;
      const g = d[0];
      if (d.some((p) => p.dx !== g.dx || p.dy !== g.dy)) throw Error("Grouped components must move together.");
      for (const p of n.members) o.set(p, { id: p, dx: g.dx, dy: g.dy });
    }
    e = [...o.values()];
    const s = new Map(e.map((n) => [n.id, { dx: Math.round(n.dx / this.step) * this.step, dy: Math.round(n.dy / this.step) * this.step }]).filter(([, n]) => n.dx || n.dy)), r = this.components.filter((n) => s.has(n.id));
    if (!r.length) return !1;
    const a = this.snapshot(), f = r.flatMap((n) => n.ports);
    this.segments = this.segments.filter((n) => !f.some((d) => d.bit === n.bit && Ce(d, n)));
    for (const n of r) {
      const d = s.get(n.id);
      n.x += d.dx, n.y += d.dy;
      for (const g of n.ports)
        g.x += d.dx, g.y += d.dy;
    }
    this.pinCache = null, this.cache = null;
    const i = this.pins();
    if (r.some((n) => this.components.some((d) => d !== n && n.x < d.x + d.width - ae && n.x + n.width > d.x + ae && n.y < d.y + d.height - ae && n.y + n.height > d.y + ae)) || ht(this.components, this.manualGroups) || i.some((n) => !this.onGrid(n) || i.some((d) => d.owner !== n.owner && d.bit !== n.bit && ce(d) === ce(n))) || this.segments.some((n) => !this.validSegment(n, n.bit)))
      throw this.restore(a), Error("Arrangement blocked: a component, manual group or another node occupies the target position.");
    return this.remember(a), !0;
  }
  transform(e, o) {
    const s = this.manualGroups?.find((u) => u.members.includes(e));
    if (s) return this.transformGroup(s.id, o);
    const r = this.components.find((u) => u.id === e);
    if (!r) return;
    const a = this.snapshot(), f = r.width, i = r.height, l = o === "rotate" ? [0, 1, -1, 0, i, 0] : o === "mirror-x" ? [1, 0, 0, -1, 0, i] : o === "mirror-y" ? [-1, 0, 0, 1, f, 0] : null;
    if (!l) throw Error("Unknown transform.");
    const n = r.ports.map((u) => ({ ...u })), d = (u) => ({ x: l[0] * u.x + l[2] * u.y + l[4], y: l[1] * u.x + l[3] * u.y + l[5] });
    this.segments = this.segments.filter((u) => !n.some((h) => h.bit === u.bit && (ce(h) === ce(u.a) || ce(h) === ce(u.b))));
    const g = o === "rotate" ? { NORTH: "EAST", EAST: "SOUTH", SOUTH: "WEST", WEST: "NORTH" } : o === "mirror-x" ? { NORTH: "SOUTH", SOUTH: "NORTH" } : { EAST: "WEST", WEST: "EAST" };
    for (const u of r.ports) {
      const h = d({ x: u.x - r.x, y: u.y - r.y });
      u.x = r.x + h.x, u.y = r.y + h.y, u.side = g[u.side] || u.side;
    }
    const p = r.editorMatrix || [1, 0, 0, 1, 0, 0];
    if (r.editorMatrix = [l[0] * p[0] + l[2] * p[1], l[1] * p[0] + l[3] * p[1], l[0] * p[2] + l[2] * p[3], l[1] * p[2] + l[3] * p[3], l[0] * p[4] + l[2] * p[5] + l[4], l[1] * p[4] + l[3] * p[5] + l[5]], o === "rotate" && (r.width = i, r.height = f), this.pinCache = null, ht(this.components, this.manualGroups) || r.ports.some((u) => !this.onGrid(u)) || this.components.some((u) => u !== r && r.x < u.x + u.width - ae && r.x + r.width > u.x + ae && r.y < u.y + u.height - ae && r.y + r.height > u.y + ae) || this.segments.some((u) => !this.validSegment(u, u.bit)) || r.ports.some((u) => this.pins().some((h) => h.owner !== e && h.bit !== u.bit && ce(h) === ce(u))))
      throw this.restore(a), Error("Transform blocked: a component or wire occupies that position.");
    this.remember(a);
  }
  group(e) {
    const o = [...zt(e, this.manualGroups)], s = (this.manualGroups || []).filter((f) => !f.members.some((i) => o.includes(i)));
    if (o.length < 2) throw Error("Select at least two components to group.");
    let r = 1;
    for (; s.some((f) => f.id === "g" + r); ) r++;
    const a = { id: "g" + r, members: o };
    if (s.push(a), Tn(s, this.components), ht(this.components, s)) throw Error("Group box overlaps an unselected component or another group. Include it in the selection or move it away.");
    return this.remember(), this.manualGroups = s, a;
  }
  ungroup(e) {
    const o = new Set(e), s = (this.manualGroups || []).filter((r) => !r.members.some((a) => o.has(a)));
    return s.length === (this.manualGroups || []).length ? !1 : (this.remember(), this.manualGroups = s, !0);
  }
  transformGroup(e, o) {
    const s = this.manualGroups?.find((u) => u.id === e);
    if (!s) return;
    const r = Ve(this.components, [s]).find((u) => u.groupId === e), a = o === "rotate" ? [0, 1, -1, 0, r.height, 0] : o === "mirror-x" ? [1, 0, 0, -1, 0, r.height] : o === "mirror-y" ? [-1, 0, 0, 1, r.width, 0] : null;
    if (!a) throw Error("Unknown group transform.");
    const f = this.snapshot(), i = this.components.filter((u) => s.members.includes(u.id)), l = i.flatMap((u) => u.ports);
    this.segments = this.segments.filter((u) => !l.some((h) => h.bit === u.bit && Ce(h, u)));
    const n = (u) => ({ x: r.x + a[0] * (u.x - r.x) + a[2] * (u.y - r.y) + a[4], y: r.y + a[1] * (u.x - r.x) + a[3] * (u.y - r.y) + a[5] }), d = o === "rotate" ? { NORTH: "EAST", EAST: "SOUTH", SOUTH: "WEST", WEST: "NORTH" } : o === "mirror-x" ? { NORTH: "SOUTH", SOUTH: "NORTH" } : { EAST: "WEST", WEST: "EAST" };
    for (const u of i) {
      const h = u.width, m = u.height, S = [n(u), n({ x: u.x + h, y: u.y + m })], y = Math.min(...S.map((I) => I.x)), x = Math.min(...S.map((I) => I.y)), k = n(u), C = u.editorMatrix || [1, 0, 0, 1, 0, 0];
      u.editorMatrix = [a[0] * C[0] + a[2] * C[1], a[1] * C[0] + a[3] * C[1], a[0] * C[2] + a[2] * C[3], a[1] * C[2] + a[3] * C[3], a[0] * C[4] + a[2] * C[5] + k.x - y, a[1] * C[4] + a[3] * C[5] + k.y - x];
      for (const I of u.ports) {
        const _ = n(I);
        I.x = _.x, I.y = _.y, I.side = d[I.side] || I.side;
      }
      u.x = y, u.y = x, o === "rotate" && (u.width = m, u.height = h);
    }
    this.pinCache = null, this.cache = null;
    const g = this.pins();
    if (i.some((u) => this.components.some((h) => h !== u && u.x < h.x + h.width - ae && u.x + u.width > h.x + ae && u.y < h.y + h.height - ae && u.y + u.height > h.y + ae)) || ht(this.components, this.manualGroups) || g.some((u) => !this.onGrid(u) || g.some((h) => h.bit !== u.bit && ce(h) === ce(u))) || this.segments.some((u) => !this.validSegment(u, u.bit)))
      throw this.restore(f), Error("Group transform blocked by a component, wire or another node.");
    this.remember(f);
  }
  connectivity() {
    if (this.cache) return this.cache;
    const e = /* @__PURE__ */ new Map();
    for (const s of this.pins())
      e.has(s.bit) || e.set(s.bit, { pins: [], segments: [] }), e.get(s.bit).pins.push(s);
    for (const s of this.segments)
      e.has(s.bit) || e.set(s.bit, { pins: [], segments: [] }), e.get(s.bit).segments.push(s);
    const o = [];
    for (const [s, r] of e) {
      const a = /* @__PURE__ */ new Map(), f = (d) => {
        a.has(ce(d)) || a.set(ce(d), d);
      };
      r.pins.forEach(f);
      for (const d of r.segments)
        f(d.a), f(d.b);
      for (let d = 0; d < r.segments.length; d++) for (let g = d + 1; g < r.segments.length; g++) {
        const p = r.segments[d], u = r.segments[g];
        if (ge(p.a.x, p.b.x) === ge(u.a.x, u.b.x)) continue;
        const h = ge(p.a.x, p.b.x) ? p : u, m = h === p ? u : p, S = { x: h.a.x, y: m.a.y };
        Ce(S, h) && Ce(S, m) && f(S);
      }
      const i = new Map([...a.keys()].map((d) => [d, d])), l = (d) => {
        let g = d;
        for (; i.get(g) !== g; ) g = i.get(g);
        for (; d !== g; ) {
          const p = i.get(d);
          i.set(d, g), d = p;
        }
        return g;
      };
      for (const d of r.segments) {
        const g = [...a.values()].filter((p) => Ce(p, d));
        for (const p of g.slice(1)) i.set(l(ce(p)), l(ce(g[0])));
      }
      const n = /* @__PURE__ */ new Map();
      for (const d of r.pins) {
        const g = l(ce(d));
        n.has(g) || n.set(g, { pins: [], points: [] }), n.get(g).pins.push(d);
      }
      for (const d of a.values()) {
        const g = l(ce(d));
        n.has(g) && n.get(g).points.push(d);
      }
      o.push({ bit: s, islands: [...n.values()], points: [...a.values()], segments: r.segments });
    }
    return this.cache = o, o;
  }
  airwires() {
    const e = [];
    for (const { bit: o, islands: s } of this.connectivity()) {
      if (s.length < 2) continue;
      const r = /* @__PURE__ */ new Set([0]);
      for (; r.size < s.length; ) {
        let a;
        for (const f of r) for (let i = 0; i < s.length; i++) if (!r.has(i)) for (const l of s[f].points) for (const n of s[i].points) {
          const d = (l.x - n.x) ** 2 + (l.y - n.y) ** 2;
          (!a || d < a.d) && (a = { bit: o, a: l, b: n, d, j: i });
        }
        e.push(a), r.add(a.j);
      }
    }
    return e;
  }
  bounds() {
    const e = [-20, this.base.width + 20], o = [-20, this.base.height + 20];
    for (const a of this.components)
      e.push(a.x - 20, a.x + a.width + 20), o.push(a.y - 20, a.y + a.height + 20);
    for (const a of this.segments)
      e.push(a.a.x - 20, a.b.x + 20), o.push(a.a.y - 20, a.b.y + 20);
    const s = Math.min(...e), r = Math.min(...o);
    return { x: s, y: r, w: Math.max(...e) - s, h: Math.max(...o) - r };
  }
  drawing() {
    const e = this.bounds();
    return { version: 1, width: e.w, height: e.h, components: structuredClone(this.components.filter((o) => !o.decoration)), segments: structuredClone(this.segments), ...this.labelOverrides?.length ? { labelOverrides: structuredClone(this.labelOverrides) } : {}, ...this.manualGroups?.length ? { manualGroups: structuredClone(this.manualGroups) } : {} };
  }
  findPath(e, o, s) {
    if (!this.onGrid(o) || !this.onGrid(s)) return null;
    const r = (I) => I.slice(1).every((_, O) => this.validSegment({ a: I[O], b: _ }, e));
    for (const I of [[o, s], [o, { x: s.x, y: o.y }, s], [o, { x: o.x, y: s.y }, s]]) {
      const _ = Pt(I);
      if (r(_)) return _;
    }
    const a = this.step, f = this.bounds(), i = Math.floor(Math.min(f.x, o.x, s.x) / a) - 5, l = Math.ceil(Math.max(f.x + f.w, o.x, s.x) / a) + 5, n = Math.floor(Math.min(f.y, o.y, s.y) / a) - 5, d = Math.ceil(Math.max(f.y + f.h, o.y, s.y) / a) + 5, g = { x: o.x / a, y: o.y / a, dir: -1, cost: 0, key: o.x / a + "," + o.y / a + ",-1" }, p = [g], u = /* @__PURE__ */ new Map([[g.key, 0]]), h = /* @__PURE__ */ new Map(), m = /* @__PURE__ */ new Map([[g.key, g]]), S = [[1, 0], [-1, 0], [0, 1], [0, -1]], y = (I) => Math.abs(I.x - s.x / a) + Math.abs(I.y - s.y / a);
    let x = null, k = 0;
    for (; p.length && k++ < 3e4; ) {
      let I = 0;
      for (let O = 1; O < p.length; O++) p[O].cost + y(p[O]) < p[I].cost + y(p[I]) && (I = O);
      const _ = p.splice(I, 1)[0];
      if (_.cost === u.get(_.key)) {
        if (_.x === s.x / a && _.y === s.y / a) {
          x = _;
          break;
        }
        for (let O = 0; O < 4; O++) {
          const R = _.x + S[O][0], E = _.y + S[O][1];
          if (R < i || R > l || E < n || E > d) continue;
          const v = { x: R, y: E, dir: O, key: R + "," + E + "," + O, cost: _.cost + 1 + (_.dir !== -1 && _.dir !== O ? 3 : 0) };
          v.cost >= (u.get(v.key) ?? 1 / 0) || !this.validSegment({ a: { x: _.x * a, y: _.y * a }, b: { x: R * a, y: E * a } }, e) || (u.set(v.key, v.cost), h.set(v.key, _.key), m.set(v.key, v), p.push(v));
        }
      }
    }
    if (!x) return null;
    const C = [];
    for (let I = x; I; I = m.get(h.get(I.key))) C.push({ x: I.x * a, y: I.y * a });
    return Pt(C.reverse());
  }
  async autoRoute(e = () => !1) {
    const o = this.snapshot();
    if (this.remember(o), !this.segments.length && JSON.stringify(this.components) === this.initial) {
      this.segments = structuredClone(this.seed), this.cache = null;
      return;
    }
    const s = /* @__PURE__ */ new Set();
    let r = 0;
    for (; !e() && r++ < Math.max(20, this.pins().length * 2); ) {
      const a = this.airwires().find((i) => !s.has(i.bit + ":" + ce(i.a) + ":" + ce(i.b)));
      if (!a) break;
      const f = this.findPath(a.bit, a.a, a.b);
      f ? (this.segments.push(...f.slice(1).map((i, l) => ({ bit: a.bit, a: f[l], b: i }))), this.cache = null) : s.add(a.bit + ":" + ce(a.a) + ":" + ce(a.b)), r % 3 === 0 && await new Promise((i) => setTimeout(i, 0));
    }
    this.redoStack = [];
  }
}
const Ln = "spice-viewer-project", Rn = 5, Pn = 32 * 1024 * 1024, ie = (t) => {
  throw Error("Invalid project: " + t);
}, Le = (t) => t && typeof t == "object" && !Array.isArray(t), $e = (t) => Number.isFinite(t) && Math.abs(t) <= 1e6, mt = (t) => Le(t) && $e(t.x) && $e(t.y), Be = (t, e) => Math.abs(t - e) < 1e-3, Xe = (t, e, o) => JSON.stringify([t, e, { font: o.font, fontSize: o.fontSize, color: o.color, gridSize: o.gridSize, detailed: o.detailed, conventional: o.conventional }]);
function fn(t) {
  return Le(t) && mt(t) && $e(t.w) && $e(t.h) && t.w > 0 && t.h > 0;
}
function pn(t) {
  (!Le(t) || !["Arial", "Helvetica", "Times New Roman", "monospace"].includes(t.font) || !Number.isInteger(t.fontSize) || t.fontSize < 8 || t.fontSize > 24 || ![0, 4].includes(t.gridSize) || typeof t.detailed != "boolean" || typeof t.conventional != "boolean" || t.color !== "#292b29") && ie("unsupported drawing settings.");
}
function Dn(t) {
  new TextEncoder().encode(t).length > Pn && ie("file exceeds 32 MB.");
  let e;
  try {
    e = JSON.parse(t);
  } catch {
    ie("expected a JSON project file.");
  }
  (!Le(e) || e.format !== Ln) && ie("unrecognized file format."), [1, 2, 3, 4, Rn].includes(e.version) || ie("unsupported project version " + e.version + "."), e.layoutRulesVersion !== bt && ie("layout version differs; this project requires layout rules v" + e.layoutRulesVersion + "."), (typeof e.source != "string" || e.source.length > 2e6 || typeof e.focus != "string") && ie("missing netlist or sheet."), (!Le(e.libraries) || Object.entries(e.libraries).some(([s, r]) => !s || ["__proto__", "constructor", "prototype"].includes(s) || typeof r != "string")) && ie("invalid libraries."), pn(e.settings), e.display !== void 0 && (!Le(e.display) || ![0, 1, 2, 3, 4].includes(e.display.verbosity) || ["bulk", "sources", "unused"].some((s) => typeof e.display[s] != "boolean")) && ie("invalid visibility options."), (![4, 8, 16].includes(e.displayGridStep) || ["showGrid", "interactive", "flywire"].some((s) => typeof e[s] != "boolean") || !fn(e.view)) && ie("invalid display settings."), e.labelEditing !== void 0 && typeof e.labelEditing != "boolean" && ie("invalid label editing mode."), (!Le(e.colors) || typeof e.colors.sourceId != "string" || typeof e.colors.auto != "boolean" || ["manual", "assigned"].some((s) => !Array.isArray(e.colors[s]) || e.colors[s].some((r) => !Array.isArray(r) || r.length !== 2 || typeof r[0] != "string" || !/^#[\da-f]{6}$/i.test(r[1])))) && ie("invalid node colors."), (!Array.isArray(e.sheets) || e.sheets.length > 1e3) && ie("invalid saved sheets.");
  const o = /* @__PURE__ */ new Set();
  for (const s of e.sheets) {
    (!Le(s) || typeof s.scope != "string" || typeof s.topology != "string") && ie("invalid sheet identity."), pn(s.settings);
    const r = Xe(s.scope, s.topology, s.settings);
    o.has(r) && ie("duplicate sheet."), o.add(r), (s.settings.gridSize !== 4 || !s.settings.conventional) && ie("saved manual scenes require the fixed 4-unit grid."), s.view !== void 0 && !fn(s.view) && ie("invalid sheet viewport."), s.templateSource !== void 0 && (typeof s.templateSource != "string" || !s.templateSource || s.templateSource === s.scope || s.templateSource.length > 1e4) && ie("invalid layout template source."), Un(s.snapshot);
  }
  return e;
}
function Jo(t) {
  const e = { ...t, format: Ln, version: Rn, layoutRulesVersion: bt, createdAt: (/* @__PURE__ */ new Date()).toISOString() }, o = JSON.stringify(e, null, 2);
  return Dn(o), o;
}
function Un(t) {
  (!Le(t) || !Array.isArray(t.components) || !Array.isArray(t.segments) || t.components.length > 1e4 || t.segments.length > 5e4) && ie("invalid scene size."), Mn(t.labelOverrides), Tn(t.manualGroups, t.components);
  const e = /* @__PURE__ */ new Set();
  for (const o of t.components) {
    (!Le(o) || typeof o.id != "string" || e.has(o.id) || !mt(o) || !$e(o.width) || !$e(o.height) || o.width < 0 || o.height < 0 || !Array.isArray(o.ports) || o.ports.length > 2e3) && ie("invalid component geometry."), e.add(o.id);
    const s = /* @__PURE__ */ new Set();
    for (const r of o.ports)
      (!mt(r) || typeof r.pin != "string" || s.has(r.pin) || !Number.isInteger(r.bit) || !["NORTH", "SOUTH", "EAST", "WEST"].includes(r.side)) && ie("invalid pin."), s.add(r.pin);
    o.editorMatrix !== void 0 && (!Array.isArray(o.editorMatrix) || o.editorMatrix.length !== 6 || !o.editorMatrix.every($e)) && ie("invalid symbol transform.");
  }
  for (const o of t.segments) (!Le(o) || !Number.isInteger(o.bit) || !mt(o.a) || !mt(o.b) || !Be(o.a.x, o.b.x) && !Be(o.a.y, o.b.y)) && ie("wire must be orthogonal.");
}
function yt(t, e, o) {
  Un(e);
  const s = new Map(t.components.map((l) => [l.id, l]));
  s.size !== e.components.length && ie("component count changed.");
  const r = e.components.map((l) => {
    const n = s.get(l.id);
    (!n || !!n.decoration != !!l.decoration || n.ports.length !== l.ports.length) && ie("component identity changed: " + l.id);
    const d = l.editorMatrix || [1, 0, 0, 1, 0, 0], [g, p, u, h] = d;
    (![g, p, u, h].every((y) => [-1, 0, 1].includes(y)) || g * g + p * p !== 1 || u * u + h * h !== 1 || g * u + p * h !== 0) && ie("symbol transform must be a rotation or mirror.");
    const m = [[0, 0], [n.width, 0], [0, n.height], [n.width, n.height]].map(([y, x]) => ({ x: g * y + u * x + d[4], y: p * y + h * x + d[5] }));
    (!Be(Math.min(...m.map((y) => y.x)), 0) || !Be(Math.min(...m.map((y) => y.y)), 0) || !Be(Math.max(...m.map((y) => y.x)), l.width) || !Be(Math.max(...m.map((y) => y.y)), l.height)) && ie("symbol dimensions changed: " + l.id);
    const S = l.ports.map((y) => {
      const x = n.ports.find((I) => I.pin === y.pin);
      (!x || x.bit !== y.bit || !Be(y.x, l.x + g * (x.x - n.x) + u * (x.y - n.y) + d[4]) || !Be(y.y, l.y + p * (x.x - n.x) + h * (x.y - n.y) + d[5])) && ie("pin connectivity or position changed: " + l.id + "." + y.pin);
      const k = { NORTH: [0, -1], SOUTH: [0, 1], EAST: [1, 0], WEST: [-1, 0] }[x.side], C = Object.entries({ NORTH: [0, -1], SOUTH: [0, 1], EAST: [1, 0], WEST: [-1, 0] }).find(([, I]) => I[0] === g * k[0] + u * k[1] && I[1] === p * k[0] + h * k[1])?.[0];
      return y.side !== C && ie("pin direction changed."), { ...x, x: y.x, y: y.y, side: C };
    });
    return { ...n, x: l.x, y: l.y, width: l.width, height: l.height, ports: S, ...l.editorMatrix ? { editorMatrix: [...d] } : {} };
  }), a = new Lt({ ...t, components: r, segments: e.segments }, { step: o });
  ht(r, e.manualGroups) && ie("manual group boxes overlap other components or groups.");
  for (let l = 0; l < r.length; l++) for (let n = l + 1; n < r.length; n++) {
    const d = r[l], g = r[n];
    d.x < g.x + g.width - 1e-3 && d.x + d.width > g.x + 1e-3 && d.y < g.y + g.height - 1e-3 && d.y + d.height > g.y + 1e-3 && ie("component symbols overlap.");
  }
  const f = new Set(a.pins().map((l) => l.bit));
  (a.pins().some((l) => !a.onGrid(l)) || a.segments.some((l) => !f.has(l.bit) || !a.validSegment(l, l.bit))) && ie("off-grid wire, symbol collision or short circuit.");
  const i = /* @__PURE__ */ new Map();
  for (const l of a.pins()) {
    const n = l.x + "," + l.y;
    i.has(n) && i.get(n) !== l.bit && ie("different nodes share a pin position."), i.set(n, l.bit);
  }
  return { ...a.snapshot(), ...e.labelOverrides?.length ? { labelOverrides: structuredClone(e.labelOverrides) } : {}, ...e.manualGroups?.length ? { manualGroups: structuredClone(e.manualGroups) } : {} };
}
const er = "http://www.w3.org/2000/svg", fe = (t, e = {}) => {
  const o = document.createElementNS(er, t);
  for (const [s, r] of Object.entries(e)) o.setAttribute(s, r);
  return o;
}, tr = (t, e) => Math.abs(t.x - e.x) < 1e-3 && Math.abs(t.y - e.y) < 1e-3;
function St(t, e, o, s) {
  const r = structuredClone(e);
  for (const i of r.components) {
    const l = t.getElementById("cell_" + i.id);
    for (const n of i.ports) {
      const d = [...l.children].find((g) => g.getAttribute("s:pid") === n.pin);
      n.side = { top: "NORTH", bottom: "SOUTH", left: "WEST", right: "EAST" }[d?.getAttribute("s:position")] || n.side;
    }
  }
  for (const [i, l] of Object.entries(s.modules.circuit.cells)) if (l.attributes.name === "0") {
    const n = t.getElementById("cell_" + i), d = n?.transform.baseVal.consolidate().matrix;
    n && d && r.components.push({ id: i, decoration: !0, selectable: !0, x: d.e, y: d.f, width: +n.getAttribute("s:width"), height: +n.getAttribute("s:height"), ports: [...n.children].filter((g) => g.hasAttribute("s:pid")).map((g) => ({ pin: g.getAttribute("s:pid"), x: d.e + Number(g.getAttribute("s:x")), y: d.f + Number(g.getAttribute("s:y")), bit: l.connections[g.getAttribute("s:pid")][0], side: "NORTH" })) });
  }
  const a = new Map(Object.values(o.nodes).map((i) => [i.name, i.bit])), f = [...t.children].filter((i) => i.localName === "line" && i.hasAttribute("data-net")).map((i) => ({ bit: a.get(i.dataset.net), a: { x: +i.getAttribute("x1"), y: +i.getAttribute("y1") }, b: { x: +i.getAttribute("x2"), y: +i.getAttribute("y2") } }));
  return { ...r, segments: f };
}
function nr(t, e, { changed: o, inspect: s, getNetColor: r, report: a, applyLayoutTemplate: f }) {
  let i = null, l = null, n = !1, d = !1, g = null, p = null, u = null, h = null, m = /* @__PURE__ */ new Set(), S = 0, y = "", x = 8, k = /* @__PURE__ */ new Map(), C = /* @__PURE__ */ new Map(), I = /* @__PURE__ */ new Map(), _ = !1, O = null, R = null, E = null, v = null, V = "";
  const X = Ko();
  let q = "", $ = /* @__PURE__ */ new Map(), J = /* @__PURE__ */ new Map();
  const D = (c) => new DOMPoint(c.clientX, c.clientY).matrixTransform(l.getScreenCTM().inverse()), G = (c) => i.snap(D(c)), Z = (c) => r?.(c) || At[Number(c) % At.length], z = (c, { severity: N = "info", log: A = !0 } = {}) => {
    e("editor-status").textContent = c, A && a?.({ message: c, severity: N, category: "Tools" });
  };
  function te() {
    return { unrouted: i?.airwires().length || 0, wires: i?.segments.length || 0, editing: n, routing: d, selectedComponents: _ ? [] : [...m], selectedLabels: _ ? [...m] : [], labelEditing: _ };
  }
  const oe = [], ee = [], Te = (c) => _ ? c ? ee : oe : c ? i.redoStack : i.undoStack;
  function be() {
    const c = !!i, N = d || !!q, A = i && !_ && xt(m, i.manualGroups), M = e("layout-brush"), j = m.size === 1 && $.has([...m][0]);
    M.disabled = !n || !c || d || _ || !q && (!j || e("edit-tool").value !== "select"), M.setAttribute("aria-pressed", String(!!q)), M.title = q ? "Exit layout format brush (Escape)" : "Copy the selected subcircuit's internal layout", e("group").disabled = !n || !c || N || _ || m.size < 2, e("group").setAttribute("aria-pressed", String(!!A)), e("group").title = A ? "Ungroup selected components (Ctrl+G or Ctrl+Shift+G)" : "Group selected components (Ctrl+G)", e("group").setAttribute("aria-label", e("group").title);
    for (const U of ["interactive", "flywire", "auto-route"]) e(U).disabled = !l || (U === "interactive" ? d : N) || _ && U !== "interactive";
    e("label-edit").disabled = !l || N, e("label-delete").disabled = !c || N || !_ || !m.size, e("label-reset-all").disabled = !c || N || !_ || !i?.labelOverrides?.length, e("edit-tool").disabled = !c || N;
    for (const U of document.querySelectorAll("[data-editor-mode]"))
      U.disabled = !l || N || _ && ["route", "erase"].includes(U.dataset.editorMode), U.setAttribute("aria-pressed", String(n && U.dataset.editorMode === e("edit-tool").value));
    const P = _ ? m.size : i ? Ve(i.components, i.manualGroups).filter((U) => U.members.some((H) => m.has(H))).length : 0;
    for (const U of document.querySelectorAll("[data-editor-arrange]")) U.disabled = !n || !c || N || P < (U.dataset.editorArrange.startsWith("space-") ? 3 : 2);
    e("wire-undo").disabled = !c || N || !Te(!1).length, e("wire-redo").disabled = !c || N || !Te(!0).length, t.classList.toggle("spice-editing", n), t.dataset.toolMode = q ? "layout-brush" : n ? e("edit-tool").value : "none", t.dataset.labelEditing = String(n && _);
  }
  function De(c) {
    const N = JSON.stringify(JSON.parse(y)[2]);
    return [...J].find(([A]) => {
      const M = JSON.parse(A);
      return M[0] === c && JSON.stringify(M[2]) === N;
    })?.[1];
  }
  function Ee() {
    for (const A of l.querySelectorAll("[data-brush-dimmed]"))
      A.style.removeProperty("opacity"), A.removeAttribute("data-brush-dimmed");
    const c = fe("g", { "data-editor-overlay": "true", "data-layout-brush-layer": "true", "pointer-events": "none" });
    if (q) {
      for (const A of [...l.children]) A.hasAttribute("data-net") && (A.style.opacity = ".18", A.setAttribute("data-brush-dimmed", "true"));
      for (const A of i.components) {
        if (!$.has(A.id)) {
          const j = l.getElementById("cell_" + A.id);
          j.style.opacity = ".18", j.setAttribute("data-brush-dimmed", "true");
          continue;
        }
        const M = A.id === q;
        c.append(fe("rect", { x: A.x - 4, y: A.y - 4, width: A.width + 8, height: A.height + 8, fill: "none", stroke: M ? "#507d9c" : "#65a583", "stroke-width": 2, "vector-effect": "non-scaling-stroke", "data-brush-block": A.id }));
      }
    }
    const N = new DOMParser().parseFromString(qo, "image/svg+xml").documentElement;
    for (const A of i.components) {
      const M = $.has(A.id) && De($.get(A.id));
      if (!M) continue;
      const j = fe("g", { "data-layout-template-applied": A.id, transform: "translate(" + (A.x + A.width - 12) + "," + (A.y - 12) + ") scale(.75)", stroke: "#367757", "stroke-width": 2, fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round" }), P = fe("title");
      P.textContent = "Layout copied from " + M, j.append(P, fe("circle", { cx: 12, cy: 12, r: 12, fill: "white", stroke: "none" }), ...[...N.children].map((U) => U.cloneNode(!0))), c.append(j);
    }
    Qe(c);
  }
  function Re() {
    if (!i || d || _) return;
    if (q) {
      q = "", L(), z("Layout format brush cancelled.");
      return;
    }
    const c = m.size === 1 && [...m][0];
    !n || e("edit-tool").value !== "select" || !$.has(c) || (q = c, g = null, p = null, u = null, L(), z("Choose a target subcircuit block. Escape exits the layout format brush."));
  }
  async function Ke(c) {
    if (d || c === q) return;
    const N = q, A = S;
    d = !0, be(), z("Checking subcircuit structures…");
    try {
      if (await f($.get(N), $.get(c), () => A === S && q === N), A !== S) return;
      d = !1, L(), z("Layout applied from " + N + " to " + c + ".");
    } catch (M) {
      if (A !== S) return;
      d = !1, L(), z(M.message, { severity: "error" });
    }
  }
  function Fe(c, N) {
    const A = I.get(c.id);
    if (A && (N.replaceChildren(...A.children.map((M) => M.cloneNode(!0))), c.editorMatrix)) {
      const M = c.editorMatrix, j = fe("g", { transform: "matrix(" + M.join(" ") + ")", "data-editor-glyph": "true" });
      j.append(...N.childNodes);
      for (const P of j.querySelectorAll("text")) P.remove();
      N.append(j);
      for (const [P, U] of A.labels.entries()) {
        const H = U.node.cloneNode(!0);
        H.removeAttribute("transform");
        let K = M[0] * U.x + M[2] * U.y + M[4], W = M[1] * U.x + M[3] * U.y + M[5];
        if (c.ports.length === 2 && A.labels.length === 2) {
          const re = Math.abs(c.ports[0].y - c.ports[1].y) < 1e-3;
          K = re ? c.width / 2 : c.ports[0].x - c.x + 20, W = re ? c.ports[0].y - c.y - 26 + P * 16 : c.height / 2 - 8 + P * 16, H.setAttribute("text-anchor", re ? "middle" : "start");
        }
        H.setAttribute("x", K), H.setAttribute("y", W), N.append(H);
      }
    }
  }
  function Ie(c) {
    if (q = "", E = null, g = null, u = null, p = null, O = null, R = null, _ && ["route", "erase"].includes(c)) {
      z("Components and wires are locked in label mode.", { severity: "warning" });
      return;
    }
    if (_ && ["rotate", "mirror-x", "mirror-y"].includes(c) && m.size) {
      se([...m].map((N) => Xo(X.record(N), c))), z(c + " applied to " + m.size + " label(s).");
      return;
    }
    if (!_ && ["rotate", "mirror-x", "mirror-y"].includes(c) && xt(m, i.manualGroups)) {
      try {
        i.transformGroup(xt(m, i.manualGroups).id, c), L(), z("Manual group " + c + " applied.");
      } catch (N) {
        z(N.message, { severity: "error" });
      }
      return;
    }
    if (["rotate", "mirror-x", "mirror-y"].includes(c) && m.size === 1) {
      try {
        i.transform([...m][0], c), L(), z(c + " applied to " + [...m][0] + ".");
      } catch (N) {
        z(N.message, { severity: "error" });
      }
      return;
    }
    e("edit-tool").value = c, i ? (L(), z("Tool: " + c + ".")) : be();
  }
  function Se() {
    if (!i) return;
    const c = te();
    z(`${m.size ? m.size + " selected · " : ""}${c.unrouted} connection${c.unrouted === 1 ? "" : "s"} unrouted · ${c.wires} wire segments${d ? " · Auto-routing…" : ""}`, { log: !1 }), be(), o(i.drawing(), c, i.bounds());
    const N = i.snapshot();
    if (C.has(y) && JSON.stringify(C.get(y)) !== JSON.stringify(N)) {
      const [A, , M] = JSON.parse(y);
      for (const j of J.keys()) {
        const [P, , U] = JSON.parse(j);
        (A === P || A.startsWith(P + "/")) && JSON.stringify(M) === JSON.stringify(U) && J.delete(j);
      }
    }
    C.set(y, N);
  }
  function Qe(c) {
    const N = l.querySelector("[data-airwires]");
    N ? l.insertBefore(c, N) : l.append(c);
  }
  function w() {
    if (l?.querySelector("[data-route-preview]")?.remove(), l?.querySelector("[data-route-guides]")?.remove(), !l) return;
    if (n && e("edit-tool").value === "route" && h) {
      const A = t.getBoundingClientRect(), M = l.getScreenCTM().inverse(), j = new DOMPoint(A.left, A.top).matrixTransform(M), P = new DOMPoint(A.right, A.bottom).matrixTransform(M), U = fe("g", { "data-route-guides": "true", "data-editor-overlay": "true", "pointer-events": "none", stroke: "#507d9c", "stroke-opacity": 0.65, "stroke-width": 0.8, "stroke-dasharray": "5 4" });
      U.append(fe("line", { x1: j.x, y1: h.y, x2: P.x, y2: h.y, "vector-effect": "non-scaling-stroke" }), fe("line", { x1: h.x, y1: j.y, x2: h.x, y2: P.y, "vector-effect": "non-scaling-stroke" })), Qe(U);
    }
    if (!g) return;
    const c = [...g.points];
    if (h) {
      const A = c.at(-1);
      c.push({ x: h.x, y: A.y }, h);
    }
    const N = fe("g", { "data-route-preview": "true", "data-waypoints": g.checkpoints.length, "data-editor-overlay": "true", "pointer-events": "none" });
    N.append(fe("polyline", { points: c.map((A) => A.x + "," + A.y).join(" "), fill: "none", stroke: Z(g.bit), "stroke-width": 1.6, "stroke-dasharray": "4 3", "vector-effect": "non-scaling-stroke" })), Qe(N);
  }
  function b() {
    if (l?.querySelector("[data-selection-box]")?.remove(), !u || !l) return;
    const c = u.start, N = u.end, A = N.x < c.x;
    Qe(fe("rect", { x: Math.min(c.x, N.x), y: Math.min(c.y, N.y), width: Math.abs(c.x - N.x), height: Math.abs(c.y - N.y), fill: A ? "#4c9675" : "#507d9c", "fill-opacity": 0.12, stroke: A ? "#4c9675" : "#507d9c", "stroke-dasharray": A ? "5 3" : "none", "stroke-width": 1, "vector-effect": "non-scaling-stroke", "data-selection-box": A ? "crossing" : "window", "data-editor-overlay": "true", "pointer-events": "none" }));
  }
  function L() {
    if (!l || !i) return;
    for (const P of l.querySelectorAll("[data-editor-body-hit]")) P.remove();
    for (const P of [...l.children]) (P.hasAttribute("data-editor-overlay") || P.hasAttribute("data-airwires") || P.hasAttribute("data-manual-state") || P.hasAttribute("data-net") && ["line", "circle", "path", "polyline"].includes(P.localName)) && P.remove();
    for (const P of i.components) {
      const U = l.getElementById("cell_" + P.id);
      U && (U.style.removeProperty("opacity"), Fe(P, U), U.setAttribute("s:width", P.width), U.setAttribute("s:height", P.height), U.setAttribute("transform", `translate(${P.x},${P.y})`), U.dataset.editorComponent = P.id, n && !_ && U.prepend(fe("rect", { x: 0, y: 0, width: P.width, height: P.height, fill: "transparent", stroke: "none", "pointer-events": "all", "data-editor-body-hit": "true", "data-editor-overlay": "true" })));
    }
    if (n && !d && !_) {
      const P = fe("g", { "data-editor-overlay": "true", "data-manual-group-layer": "true" });
      for (const U of Ve(i.components, i.manualGroups).filter((H) => H.groupId)) {
        const H = U.members.every((K) => m.has(K));
        P.append(fe("rect", { x: U.x, y: U.y, width: U.width, height: U.height, fill: "transparent", stroke: H ? "#507d9c" : "#89958c", "stroke-width": H ? 1.5 : 0.8, "stroke-dasharray": "5 3", "vector-effect": "non-scaling-stroke", "pointer-events": ["route", "erase"].includes(e("edit-tool").value) ? "none" : "all", "data-editor-group": U.groupId }));
      }
      l.insertBefore(P, l.querySelector('g[id^="cell_"]'));
    }
    const c = l.querySelector('g[id^="cell_"]'), N = fe("g", { "data-editor-overlay": "true", class: "spice-wire-hit-layer" }), A = fe("g", { "data-editor-overlay": "true", class: "spice-pin-layer" });
    for (const [P, U] of i.segments.entries()) {
      const H = fe("line", { x1: U.a.x, y1: U.a.y, x2: U.b.x, y2: U.b.y, class: "net_" + U.bit, "data-net": k.get(U.bit) || String(U.bit), "stroke-width": 1.4 });
      H.append(fe("title")), H.firstChild.textContent = "Node " + (k.get(U.bit) || U.bit), l.insertBefore(H, c), H.setAttribute("data-segment-index", P), n && !_ && ["route", "erase"].includes(e("edit-tool").value) && N.append(fe("line", { x1: U.a.x, y1: U.a.y, x2: U.b.x, y2: U.b.y, "data-editor-wire": P, stroke: "transparent", "stroke-width": 9, "vector-effect": "non-scaling-stroke", "pointer-events": "stroke" }));
    }
    for (const P of i.connectivity()) for (const U of P.points) {
      const H = /* @__PURE__ */ new Set();
      for (const K of P.segments) Ce(U, K) && (Math.min(K.a.x, K.b.x) < U.x - 1e-3 && H.add("w"), Math.max(K.a.x, K.b.x) > U.x + 1e-3 && H.add("e"), Math.min(K.a.y, K.b.y) < U.y - 1e-3 && H.add("n"), Math.max(K.a.y, K.b.y) > U.y + 1e-3 && H.add("s"));
      (H.size >= 3 || H.size >= 2 && P.islands.some((K) => K.pins.some((W) => tr(U, W)))) && l.insertBefore(fe("circle", { cx: U.x, cy: U.y, r: 2, class: "net_" + P.bit, "data-net": k.get(P.bit) || String(P.bit), fill: Z(P.bit) }), c);
    }
    if (n && !_) {
      for (const P of i.components.filter((U) => m.has(U.id))) N.append(fe("rect", { x: P.x - 3, y: P.y - 3, width: P.width + 6, height: P.height + 6, fill: "none", stroke: "#507d9c", "stroke-dasharray": "3 3", "stroke-width": 1, "vector-effect": "non-scaling-stroke", "pointer-events": "none", "data-selected-component": P.id }));
      for (const P of i.pins()) {
        const U = fe("circle", { cx: P.x, cy: P.y, r: 3, "data-editor-pin": P.id, "data-editor-bit": P.bit, fill: "#fff", stroke: Z(P.bit), "stroke-width": 1.5, "vector-effect": "non-scaling-stroke", "pointer-events": e("edit-tool").value === "route" ? "all" : "none", tabindex: e("edit-tool").value === "route" ? 0 : -1, role: "button", "aria-label": P.owner + " " + P.pin }), H = fe("title");
        H.textContent = P.id + " · " + (k.get(P.bit) || P.bit), U.append(H), A.append(U);
      }
      l.append(N, A);
    }
    w();
    const M = fe("g", { "data-airwires": "true", "pointer-events": "none" });
    for (const P of i.airwires()) M.append(fe("line", { x1: P.a.x, y1: P.a.y, x2: P.b.x, y2: P.b.y, stroke: Z(P.bit), "stroke-opacity": 0.75, "stroke-width": 0.8, "vector-effect": "non-scaling-stroke", "data-air-net": P.bit, "data-from-pin": P.a.id || "", "data-to-pin": P.b.id || "", "data-from-owner": P.a.owner || "", "data-to-owner": P.b.owner || "" }));
    l.append(M);
    const j = fe("metadata", { "data-manual-state": "true" });
    j.textContent = JSON.stringify({ version: 1, grid: x, unrouted: i.airwires().length, manual: !0 }), l.insertBefore(j, M), Ee(), Se();
  }
  function T(c, N) {
    if (!g) {
      g = { bit: N, points: [c], checkpoints: [] }, w(), z("Click waypoints, then a pin or wire of the same node. Backspace removes the last waypoint; Escape cancels.");
      return;
    }
    if (N !== void 0 && g.bit !== N) {
      z("Different nodes cannot be connected. Choose a pin or wire of the same node.", { severity: "warning" });
      return;
    }
    const A = g.points.at(-1), M = i.findPath(g.bit, A, c);
    if (!M) {
      z("No clear grid path. Add a waypoint around the obstacle.", { severity: "warning" });
      return;
    }
    if (N === void 0) {
      M.length > 1 && (g.checkpoints.push(g.points.length), g.points.push(...M.slice(1))), w(), z("Waypoint " + g.checkpoints.length + " confirmed.");
      return;
    }
    try {
      i.addPath(N, [...g.points, ...M.slice(1)]), g = null, L(), z("Connection added.");
    } catch (j) {
      z(j.message, { severity: "error" });
    }
  }
  function ne(c = !1) {
    if (!(!i || d || _))
      try {
        if (c || xt(m, i.manualGroups))
          i.ungroup(m) && z("Manual group removed.");
        else {
          const N = i.group(m);
          m = new Set(N.members), z("Grouped " + N.members.length + " components for manual editing.");
        }
        L();
      } catch (N) {
        z(N.message, { severity: "error" });
      }
  }
  function se(c, N = []) {
    const A = new Map((i.labelOverrides || []).map((M) => [M.id, M]));
    for (const M of N) A.delete(M);
    for (const M of c) A.set(M.id, M);
    if (JSON.stringify([...A.values()]) === JSON.stringify(i.labelOverrides || [])) {
      L();
      return;
    }
    oe.push(i.labelOverrides || []), oe.length > 60 && oe.shift(), ee.length = 0, i.labelOverrides = structuredClone([...A.values()]), L();
  }
  function he(c) {
    se(c.map((N) => {
      const A = X.record(N.id);
      return { ...A, x: A.x + N.dx, y: A.y + N.dy };
    }));
  }
  function de() {
    if (!_ || !i || !m.size) return;
    const c = [...m].map((N) => ({ ...X.record(N), hidden: !0 }));
    m.clear(), E = null, se(c), z("Deleted " + c.length + " label(s).");
  }
  e("label-delete").onclick = de, e("label-reset-all").onclick = () => {
    !_ || !i || (m.clear(), se([], i.labelOverrides.map((c) => c.id)), z("All labels on this sheet restored."));
  };
  function le(c) {
    const N = c === "text";
    n = !!c, q = "", E = null, _ = N, m.clear(), g = null, p = null, u = null, O = null, R = null, e("edit-tool").value = "select", h = null, v = null, i ? L() : be();
  }
  function Ne(c) {
    if (!i) return;
    const N = Te(c);
    if (!N.length) {
      z(_ ? "No label edit to " + (c ? "redo." : "undo.") : "No edit to " + (c ? "redo." : "undo."));
      return;
    }
    if (g = null, p = null, u = null, O = null, R = null, _)
      Te(!c).push(i.labelOverrides || []), i.labelOverrides = N.pop();
    else {
      const A = i.labelOverrides;
      c ? i.redo() : i.undo(), i.labelOverrides = A;
    }
    L(), z(c ? "Redo." : "Undo.");
  }
  function me(c) {
    v = null, V = c, e("label-text").value = X.record(c).text, e("label-dialog").showModal(), e("label-text").focus(), e("label-text").select();
  }
  e("close-label").onclick = () => e("label-dialog").close(), e("label-dialog").addEventListener("close", () => t.focus({ preventScroll: !0 })), e("app").addEventListener("spice:workspacechange", () => {
    e("label-dialog").open && e("label-dialog").close();
  }), e("label-form").onsubmit = (c) => {
    c.preventDefault();
    const N = X.record(V), A = e("label-text").value;
    e("label-dialog").close(), se([{ ...N, text: A, automatic: !1 }]), z("Display text updated. SPICE source unchanged.");
  }, e("label-reset").onclick = () => {
    const c = V;
    e("label-dialog").close(), se([], [c]), z("Label reset to automatic placement and original text.");
  }, t.addEventListener("pointerdown", (c) => {
    if (!q || !l || c.button !== 0 || c.shiftKey || (c.preventDefault(), c.stopImmediatePropagation(), t.focus({ preventScroll: !0 }), d)) return;
    const N = c.target.closest("[data-editor-component]")?.getAttribute("data-editor-component");
    $.has(N) && Ke(N);
  }, { capture: !0 }), t.addEventListener("keydown", (c) => {
    if (q && (c.key === "Enter" || c.key === " ")) {
      c.preventDefault(), c.stopImmediatePropagation();
      const N = c.target.closest("[data-editor-component]")?.getAttribute("data-editor-component");
      $.has(N) && Ke(N);
    }
  }, { capture: !0 }), t.addEventListener("pointerdown", (c) => {
    if (!_ || !n || d || !i || c.button !== 0) return;
    if (c.shiftKey) {
      v = null;
      return;
    }
    v = c.pointerId, c.preventDefault(), c.stopImmediatePropagation(), t.focus({ preventScroll: !0 });
    const N = c.target.closest("[data-editor-label]"), A = N?.getAttribute("data-editor-label"), M = e("edit-tool").value, j = A && E?.id === A && c.timeStamp - E.time < 450 && Math.hypot(c.clientX - E.x, c.clientY - E.y) < 5;
    if (E = A ? { id: A, time: c.timeStamp, x: c.clientX, y: c.clientY } : null, j) {
      E = null, O = null, m = /* @__PURE__ */ new Set([A]), L(), me(A);
      return;
    }
    if (M === "box") {
      R = { start: D(c), end: D(c), additive: c.ctrlKey || c.metaKey }, t.setPointerCapture(c.pointerId), u = R, b(), u = null;
      return;
    }
    if (!A) {
      m.clear(), L();
      return;
    }
    if (c.ctrlKey || c.metaKey) {
      m.has(A) ? m.delete(A) : m.add(A), L();
      return;
    }
    if ((M !== "move" || !m.has(A)) && (m = /* @__PURE__ */ new Set([A])), ["rotate", "mirror-x", "mirror-y"].includes(M)) {
      Ie(M);
      return;
    }
    L(), M === "move" && (O = { start: D(c), dx: 0, dy: 0 }, t.setPointerCapture(c.pointerId));
  }, { capture: !0 }), t.addEventListener("pointermove", (c) => {
    if (!(!_ || !n || !i) && (R && (c.stopImmediatePropagation(), R.end = D(c), u = R, b(), u = null), O)) {
      c.stopImmediatePropagation();
      const N = D(c), A = i.snap({ x: N.x - O.start.x, y: N.y - O.start.y });
      O.dx = A.x, O.dy = A.y, (A.x || A.y) && (E = null), X.preview([...m].map((M) => ({ id: M, dx: A.x, dy: A.y })));
    }
  }, { capture: !0 }), t.addEventListener("pointerup", (c) => {
    if (!(!_ || v !== c.pointerId)) {
      if (v = null, c.stopImmediatePropagation(), t.hasPointerCapture(c.pointerId) && t.releasePointerCapture(c.pointerId), R) {
        const N = R;
        R = null;
        const A = un(X.nodes(), N.start, D(c));
        m = N.additive ? /* @__PURE__ */ new Set([...m, ...A]) : new Set(A), L(), z(m.size + " label(s) selected.");
      }
      if (O) {
        const N = O;
        O = null, N.dx || N.dy ? (he([...m].map((A) => ({ id: A, dx: N.dx, dy: N.dy }))), z("Moved " + m.size + " label(s).")) : L();
      }
    }
  }, { capture: !0 }), t.addEventListener("pointercancel", () => {
    _ && (O = null, R = null, L());
  }), t.addEventListener("dblclick", (c) => {
    if (!_) return;
    c.preventDefault(), c.stopImmediatePropagation();
    const N = D(c), A = c.target.closest("[data-editor-label]")?.getAttribute("data-editor-label") || X.nodes().findLast((M) => N.x >= M.x - 2 && N.x <= M.x + Math.max(8, M.width) + 2 && N.y >= M.y - 2 && N.y <= M.y + Math.max(12, M.height) + 2)?.id;
    A && me(A);
  }, { capture: !0 }), t.addEventListener("pointerdown", (c) => {
    if (_ || !n || d || !i || !l || c.button !== 0 || c.shiftKey) return;
    const N = e("edit-tool").value, A = c.target.closest("[data-editor-pin]"), M = c.target.closest("[data-editor-wire]"), j = A && i.pins().find((W) => W.id === A.dataset.editorPin), P = c.target.closest("[data-editor-group]"), U = P ? i.manualGroups?.find((W) => W.id === P.getAttribute("data-editor-group")) : i.manualGroups?.length ? Ve(i.components, i.manualGroups).find((W) => {
      if (!W.groupId) return !1;
      const re = D(c);
      return re.x >= W.x && re.x <= W.x + W.width && re.y >= W.y && re.y <= W.y + W.height;
    }) : null, H = c.target.closest("[data-editor-component]") || j && l.getElementById("cell_" + j.owner) || U && l.getElementById("cell_" + U.members[0]), K = H && i.components.find((W) => W.id === H.dataset.editorComponent && It(W));
    if (N === "box") {
      c.preventDefault(), c.stopImmediatePropagation(), t.focus({ preventScroll: !0 }), u = { start: D(c), end: D(c), additive: c.ctrlKey || c.metaKey }, t.setPointerCapture(c.pointerId), b();
      return;
    }
    if (N === "route" || N === "erase") {
      if (c.preventDefault(), c.stopImmediatePropagation(), t.focus({ preventScroll: !0 }), h = G(c), N === "erase") {
        M && (i.remove(+M.dataset.editorWire), L(), z("Wire segment erased."));
        return;
      }
      if (j) {
        T({ x: j.x, y: j.y }, j.bit);
        return;
      }
      if (M) {
        const W = i.segments[+M.dataset.editorWire], re = G(c);
        T(W.a.x === W.b.x ? { x: W.a.x, y: re.y } : { x: re.x, y: W.a.y }, W.bit);
        return;
      }
      g ? T(G(c)) : w();
      return;
    }
    if (!(K && H.closest("[data-view-hidden]"))) {
      if (!K) {
        m.size && (m.clear(), L());
        return;
      }
      if (c.preventDefault(), c.stopImmediatePropagation(), t.focus({ preventScroll: !0 }), s?.(K.id, K), c.ctrlKey || c.metaKey) {
        const W = zt([K.id], i.manualGroups), re = [...W].every((Q) => m.has(Q));
        for (const Q of W) re ? m.delete(Q) : m.add(Q);
        L();
        return;
      }
      if ((N !== "move" || !m.has(K.id)) && (m = zt([K.id], i.manualGroups)), ["rotate", "mirror-x", "mirror-y"].includes(N)) {
        Ie(N);
        return;
      }
      if (L(), N === "move") {
        p = { entries: i.components.filter((W) => m.has(W.id)).map((W) => ({ n: W, element: l.getElementById("cell_" + W.id) })), start: D(c), dx: 0, dy: 0 };
        for (const W of p.entries) W.element.style.opacity = ".6";
        t.setPointerCapture(c.pointerId);
      }
    }
  }, { capture: !0 }), t.addEventListener("pointermove", (c) => {
    if (!(_ || !n || !i || !l)) {
      if (h = G(c), u) {
        c.stopImmediatePropagation(), u.end = D(c), b();
        return;
      }
      if (p) {
        c.stopImmediatePropagation();
        const N = D(c), A = i.snap({ x: N.x - p.start.x, y: N.y - p.start.y });
        p.dx = A.x, p.dy = A.y;
        for (const { n: M, element: j } of p.entries) {
          j.setAttribute("transform", `translate(${M.x + A.x},${M.y + A.y})`);
          const P = l.querySelector('[data-selected-component="' + CSS.escape(M.id) + '"]');
          P && (P.setAttribute("x", M.x + A.x - 3), P.setAttribute("y", M.y + A.y - 3));
        }
        for (const M of i.manualGroups || []) M.members.every((j) => m.has(j)) && l.querySelector("[data-editor-group=" + JSON.stringify(M.id) + "]")?.setAttribute("transform", `translate(${A.x},${A.y})`);
        for (const M of l.querySelectorAll("[data-airwires] line"))
          m.has(M.dataset.fromOwner) && (M.setAttribute("x1", +M.getAttribute("x1") - Number(M.dataset.dx || 0) + A.x), M.setAttribute("y1", +M.getAttribute("y1") - Number(M.dataset.dy || 0) + A.y)), m.has(M.dataset.toOwner) && (M.setAttribute("x2", +M.getAttribute("x2") - Number(M.dataset.dx || 0) + A.x), M.setAttribute("y2", +M.getAttribute("y2") - Number(M.dataset.dy || 0) + A.y)), M.dataset.dx = A.x, M.dataset.dy = A.y;
        return;
      }
      e("edit-tool").value === "route" && w();
    }
  }, { capture: !0 }), t.addEventListener("pointerup", (c) => {
    if (!u && !p) return;
    if (c.preventDefault(), c.stopImmediatePropagation(), t.hasPointerCapture(c.pointerId) && t.releasePointerCapture(c.pointerId), u) {
      const A = u;
      u = null;
      const M = Ve(i.components.filter((U) => !l.getElementById("cell_" + U.id)?.hasAttribute("data-view-hidden")), i.manualGroups?.filter((U) => U.members.every((H) => !l.getElementById("cell_" + H)?.hasAttribute("data-view-hidden")))), j = un(M, A.start, D(c)), P = M.filter((U) => j.includes(U.id)).flatMap((U) => U.members);
      m = A.additive ? /* @__PURE__ */ new Set([...m, ...P]) : new Set(P), L(), z(m.size + " symbol(s) selected.");
      return;
    }
    const N = p;
    p = null;
    for (const A of N.entries) A.element.style.opacity = "";
    try {
      const A = i.moveMany(N.entries.map(({ n: M }) => ({ id: M.id, dx: N.dx, dy: N.dy })));
      L(), A && z("Moved " + N.entries.length + " symbol(s). Detached connections remain flywires.");
    } catch (A) {
      L(), z(A.message, { severity: "error" });
    }
  }, { capture: !0 }), t.addEventListener("pointercancel", () => {
    (p || u) && (p = null, u = null, L());
  }), t.addEventListener("pointerleave", () => {
    !p && !u && (h = null, w());
  }), t.addEventListener("wheel", (c) => {
    requestAnimationFrame(() => {
      n && i && l && e("edit-tool").value === "route" && (h = G(c), w());
    });
  }, { passive: !0 }), document.addEventListener("keydown", (c) => {
    if (e("download-dialog").open || e("label-dialog").open || e("clear-wires-dialog").open || e("upload-dialog").open || !n || !i || d || c.target.closest('input,textarea,select,[contenteditable="true"]') || !e("app").contains(c.target)) return;
    if (q) {
      c.key === "Escape" && (c.preventDefault(), c.stopImmediatePropagation(), Re());
      return;
    }
    const N = c.target.closest("[data-editor-pin]"), A = c.key.toLowerCase();
    if ((c.ctrlKey || c.metaKey) && A === "g") {
      c.preventDefault(), c.stopImmediatePropagation(), ne(c.shiftKey);
      return;
    }
    if (_ && ["Delete", "Backspace"].includes(c.key)) {
      c.preventDefault(), c.stopImmediatePropagation(), de();
      return;
    }
    if (_ && c.key === "Enter" && m.size === 1) {
      c.preventDefault(), c.stopImmediatePropagation(), me([...m][0]);
      return;
    }
    if (N && e("edit-tool").value === "route" && (c.key === "Enter" || c.key === " ")) {
      c.preventDefault(), c.stopImmediatePropagation();
      const M = i.pins().find((j) => j.id === N.dataset.editorPin);
      T({ x: M.x, y: M.y }, M.bit);
      return;
    }
    if (c.key === "Backspace" && e("edit-tool").value === "route") {
      if (c.preventDefault(), c.stopImmediatePropagation(), g) {
        const M = g.checkpoints.pop();
        M === void 0 ? g = null : g.points.length = M, w(), z(g ? "Last waypoint removed." : "Route start removed. Choose a pin to begin.");
      }
      return;
    }
    if (c.key === "Escape")
      c.preventDefault(), c.stopImmediatePropagation(), g = null, p = null, u = null, Ie("select");
    else if ((c.ctrlKey || c.metaKey) && A === "z") {
      c.preventDefault(), c.stopImmediatePropagation(), Ne(c.shiftKey);
      return;
    } else !c.ctrlKey && !c.metaKey && !c.altKey && { s: "select", b: "box", v: "move", w: "route", d: "erase", r: "rotate", x: "mirror-x", y: "mirror-y" }[A] && (c.preventDefault(), c.stopImmediatePropagation(), Ie({ s: "select", b: "box", v: "move", w: "route", d: "erase", r: "rotate", x: "mirror-x", y: "mirror-y" }[A]));
  }, { capture: !0 });
  function pe(c) {
    if (!(!i || d)) {
      g = null, p = null, u = null, e("edit-tool").value = "select";
      try {
        const N = _ ? X.nodes() : Ve(i.components, i.manualGroups), A = _ ? m : new Set(N.filter((P) => P.members.some((U) => m.has(U))).map((P) => P.id)), { moves: M, rounded: j } = Ho(N, A, c, x);
        _ ? he(M) : i.moveMany(M.flatMap((P) => N.find((U) => U.id === P.id).members.map((U) => ({ id: U, dx: P.dx, dy: P.dy })))), L(), z(`${m.size} ${_ ? "labels" : "components"} arranged.${j ? " Centers or gaps rounded to the " + x + "-unit pin grid." : ""}${_ ? "" : " Detached connections remain flywires."}`);
      } catch (N) {
        L(), z(N.message, { severity: "error" });
      }
    }
  }
  async function Ye() {
    if (!i || d || _) return;
    const c = S;
    d = !0, Se(), z("Auto-routing remaining connections…");
    try {
      if (await i.autoRoute(() => c !== S), c === S) {
        g = null, d = !1, L();
        const N = i.airwires().length;
        z(N ? "Auto-routing finished: " + N + " connection(s) remain unrouted." : "Auto-routing complete.", { severity: N ? "warning" : "info" });
      }
    } catch (N) {
      c === S && (d = !1, L(), z(N.message, { severity: "error" }));
    }
  }
  return {
    mount(c, N, A, M, j, { reset: P = !1, scope: U = "" } = {}) {
      S++, d = !1, q = "", $ = new Map(A.components.filter((W) => W.block).map((W) => [W.name, W.instanceId])), l = c, g = null, p = null, u = null, h = null, m.clear(), I = /* @__PURE__ */ new Map();
      for (const W of l.querySelectorAll('g[id^="cell_"]')) {
        const re = W.getCTM().inverse();
        I.set(W.id.slice(5), { children: [...W.childNodes].map((Q) => Q.cloneNode(!0)), labels: [...W.querySelectorAll("text")].map((Q) => {
          const Y = new DOMPoint(+Q.getAttribute("x") || 0, +Q.getAttribute("y") || 0).matrixTransform(re.multiply(Q.getCTM()));
          return { node: Q.cloneNode(!0), x: Y.x, y: Y.y };
        }) });
      }
      if (x = j.gridSize || 0, k = new Map(Object.values(A.nodes).map((W) => [W.bit, W.name])), !N || !x) {
        i = null, _ = !1, n = !1, be();
        return;
      }
      const H = St(l, N, A, M), K = H.segments;
      i = new Lt(H, { step: x, segments: K }), y = Xe(U, A.topology.signature, j), !P && C.has(y) && (qt(l, C.get(y).labelOverrides), i.restore(yt({ ...H, segments: K }, C.get(y), x))), _ = e("label-edit").getAttribute("aria-pressed") === "true", n = _ || e("interactive").getAttribute("aria-pressed") === "true", n || !P && C.has(y) ? L() : be();
    },
    invalidate() {
      oe.length = ee.length = 0, q = "", $.clear(), E = null, O = null, R = null, e("label-dialog").open && e("label-dialog").close(), i && !d && C.set(y, i.snapshot()), S++, d = !1, i = null, l = null, g = null, p = null, u = null, h = null, m.clear(), be();
    },
    snapshotSheets() {
      return i && !d && C.set(y, i.snapshot()), [...C].map(([c, N]) => {
        const [A, M, j] = JSON.parse(c);
        return { scope: A, topology: M, settings: j, snapshot: structuredClone(N), ...J.has(c) ? { templateSource: J.get(c) } : {} };
      });
    },
    restoreSheets(c) {
      J = new Map(c.filter((N) => N.templateSource).map((N) => [Xe(N.scope, N.topology, N.settings), N.templateSource])), C = new Map(c.map((N) => [Xe(N.scope, N.topology, N.settings), structuredClone(N.snapshot)]));
    },
    clearSheets() {
      C.clear(), J.clear();
    },
    saveTemplateSheet(c) {
      const N = Xe(c.scope, c.topology, c.settings);
      C.set(N, structuredClone(c.snapshot)), J.set(N, c.templateSource);
    },
    setMode: le,
    labels: () => i?.labelOverrides || [],
    changeFont(c) {
      if (!i) return;
      const [N, A, M] = JSON.parse(y), j = Xe(N, A, c);
      if (j !== y) {
        C.set(y, i.snapshot());
        for (const [P, U] of [...C]) {
          const [H, K, W] = JSON.parse(P);
          if (JSON.stringify(W) !== JSON.stringify(M)) continue;
          const re = Xe(H, K, c);
          J.has(P) && J.set(re, J.get(P)), J.delete(P), C.delete(P), C.set(re, U);
        }
        y = j;
      }
    },
    clear() {
      i && !_ && (i.clear(), g = null, L(), z("Wiring cleared. Connections remain as flywires."));
    },
    autoRoute: Ye,
    chooseTool: Ie,
    arrange: pe,
    toggleGroup: ne,
    toggleLayoutBrush: Re,
    layoutBrushActive: () => !!q,
    labelEditing: () => _,
    resetLabelDisplay: () => X.reset(),
    placeLabels: () => l && i ? X.layout(l, i.components, i.labelOverrides, n && _, m) : null,
    undo: () => Ne(!1),
    redo: () => Ne(!0),
    complete() {
      return !i || !d && i.airwires().length === 0;
    },
    working() {
      return d;
    },
    stats: te,
    canEdit() {
      return !!i;
    },
    refreshControls: be,
    refreshColors() {
      if (l) {
        for (const c of l.querySelectorAll("[data-air-net]")) c.setAttribute("stroke", Z(+c.dataset.airNet));
        for (const c of l.querySelectorAll("[data-editor-bit]")) c.setAttribute("stroke", Z(+c.dataset.editorBit));
      }
    },
    cleanExport(c) {
      for (const N of c.querySelectorAll("[data-view-hidden]")) N.remove();
      for (const N of c.querySelectorAll("[data-segment-index],[data-source-ref],[data-view-anchor],[data-original-arrow]"))
        N.removeAttribute("data-segment-index"), N.removeAttribute("data-source-ref"), N.removeAttribute("data-view-anchor"), N.removeAttribute("data-original-arrow");
      for (const N of c.querySelectorAll("[data-brush-dimmed]"))
        N.style.removeProperty("opacity"), N.removeAttribute("data-brush-dimmed");
      for (const N of c.querySelectorAll("[data-label-id]")) N.removeAttribute("data-label-id");
      for (const N of c.querySelectorAll("[data-editor-overlay],[data-route-preview]")) N.remove();
      for (const N of c.querySelectorAll("[data-editor-component]"))
        N.removeAttribute("data-editor-component"), N.style.removeProperty("opacity");
    }
  };
}
function hn(t, e) {
  const o = /* @__PURE__ */ new Map(), s = (r, a, f) => {
    if (!o.has(r) || !o.has(a)) throw Error("Layout template has an unresolved control/reference.");
    o.get(r).edges.push([a, ">" + f]), o.get(a).edges.push([r, "<" + f]);
  };
  for (const r of Object.values(t.nodes)) o.set("n:" + r.name, { id: r.name, kind: "net", label: "net:" + (e.has(r.name) ? r.name : ""), edges: [] });
  for (const r of t.components) {
    const a = Object.keys(r.terminals).sort();
    o.set("c:" + r.name, { id: r.name, kind: "cell", component: r, label: JSON.stringify([r.kind, a, r.synthetic ? Number(r.name.split("/").at(-1)) : null]), edges: [] });
  }
  for (const r of t.components) {
    const a = "c:" + r.name;
    for (const [i, l] of Object.entries(r.terminals)) s(a, "n:" + l, "pin:" + i);
    for (const [i, l] of (r.controlSources || []).entries()) s(a, "c:" + l, "control:" + i);
    for (const [i, l] of (r.coupledInductors || []).entries()) s(a, "c:" + l, "coupled:" + i);
    let f = 0;
    for (const i of (r.value || "").matchAll(/\b(V|I|Ix)\s*\(([^()]+)\)/gi)) {
      const l = i[1].toLowerCase();
      for (const [n, d] of i[2].split(",").map((g) => g.trim()).entries()) s(a, (l === "v" ? "n:" : "c:") + d, "expression:" + l + ":" + f + ":" + n);
      f++;
    }
  }
  return o;
}
function or(t, e, o, s) {
  if (t.size !== e.size) return null;
  const r = [...t.values(), ...e.values()];
  let a = new Map(r.map((h) => [h, h.label]));
  for (let h = 0; h < r.length; h++) {
    if (performance.now() > s.deadline) throw Error("Structure matching exceeded its search budget; no layout was changed.");
    const m = new Array(r.length);
    for (let k = 0; k < r.length; k++) {
      const C = r[k], I = k < t.size ? t : e;
      m[k] = JSON.stringify([a.get(C), C.edges.map(([_, O]) => [O, a.get(I.get(_))]).sort((_, O) => JSON.stringify(_).localeCompare(JSON.stringify(O)))]);
    }
    const S = new Map([...new Set(m)].sort().map((k, C) => [k, C])), y = new Map(r.map((k, C) => [k, S.get(m[C])])), x = new Set(a.values()).size;
    if (a = y, S.size === x) break;
  }
  const f = (h) => {
    const m = /* @__PURE__ */ new Map();
    for (const [S, y] of h) {
      const x = a.get(y);
      m.has(x) || m.set(x, []), m.get(x).push(S);
    }
    return m;
  }, i = f(t), l = f(e);
  if ([...i].some(([h, m]) => m.length !== l.get(h)?.length)) return null;
  const n = /* @__PURE__ */ new Map(), d = /* @__PURE__ */ new Set(), g = (h, m, S) => h.get(m).edges.filter(([y]) => y === S).map(([, y]) => y).sort().join("|"), p = (h, m) => {
    if (g(t, h, h) !== g(e, m, m)) return !1;
    for (const [S, y] of n) if (g(t, h, S) !== g(e, m, y)) return !1;
    return o(t.get(h), e.get(m));
  };
  function u() {
    if (--s.states < 0 || performance.now() > s.deadline) throw Error("Structure matching exceeded its search budget; no layout was changed.");
    if (n.size === t.size) return !0;
    let h, m;
    for (const [y, x] of t) {
      if (n.has(y)) continue;
      const k = l.get(a.get(x)).filter((C) => !d.has(C) && p(y, C));
      if (!k.length) return !1;
      if ((!m || k.length < m.length) && (h = y, m = k, k.length === 1))
        break;
    }
    const S = (y) => y.split("/").at(-1);
    m.sort((y, x) => (S(x) === S(h)) - (S(y) === S(h)) || y.localeCompare(x));
    for (const y of m) {
      if (n.set(h, y), d.add(y), u()) return !0;
      n.delete(h), d.delete(y);
    }
    return !1;
  }
  return u() ? n : null;
}
function rr(t, e, o, { maxStates: s = 5e4, timeout: r = 1500 } = {}) {
  if (!e || !o || e === o || !t.contexts[e] || !t.contexts[o]) throw Error("Choose two different subcircuit blocks.");
  const a = new Set(t.ir.globals.map((h) => _t([], h))), f = { states: s, deadline: performance.now() + r }, i = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map(), n = (h) => (l.has(h) || l.set(h, We(t, { focus: h })), l.get(h)), d = (h, m) => {
    const S = JSON.stringify([h, m]);
    if (i.has(S)) return i.get(S);
    const y = n(h), x = n(m), k = hn(y, a), C = hn(x, a), I = or(k, C, (_, O) => _.kind !== "cell" || !_.component.block || !!d(_.component.instanceId, O.component.instanceId), f);
    return i.set(S, I), I;
  };
  if (!d(e, o)) throw Error("Subcircuit structures differ; no layout was changed.");
  const p = [];
  function u(h, m) {
    const S = n(h), y = n(m), x = i.get(JSON.stringify([h, m])), k = /* @__PURE__ */ new Map(), C = /* @__PURE__ */ new Map();
    for (const [I, _] of x) I.startsWith("c:") ? k.set(I.slice(2), _.slice(2)) : C.set(S.nodes[I.slice(2)].bit, y.nodes[_.slice(2)].bit);
    p.push({ source: h, target: m, sourceCircuit: S, targetCircuit: y, components: k, bits: C });
    for (const I of S.components.filter((_) => _.block)) u(I.instanceId, y.components.find((_) => _.name === k.get(I.name)).instanceId);
  }
  return u(e, o), { ...p[0], instances: p };
}
function ir(t, e, o, { targetLabels: s = /* @__PURE__ */ new Map(), targetOverrides: r = [] } = {}) {
  const a = new Map(o.components), f = new Map(e.components.map((n) => [n.id, n])), i = new Map(r.map((n) => [n.id, n]));
  for (const n of t.components.filter((d) => d.decoration)) {
    const d = o.bits.get(n.ports[0]?.bit), g = e.components.find((p) => p.decoration && p.ports[0]?.bit === d);
    if (!g) throw Error("Template and target ground symbols differ.");
    a.set(n.id, g.id);
  }
  const l = t.components.map((n) => {
    const d = a.get(n.id), g = f.get(d);
    if (!g) throw Error("Template and target symbols differ.");
    const p = jn(n, g);
    if (!p) throw Error("Subcircuits are topologically identical, but target symbol geometry cannot fit the template: " + d + ". No layout was changed.");
    return { ...p, ports: n.ports.map((u) => ({ ...u, bit: o.bits.get(u.bit) })) };
  });
  return sr(l, t, o, a, i, s, e);
}
function jn(t, e) {
  if (t.ports.length !== e.ports.length) return null;
  const o = [t.editorMatrix || [1, 0, 0, 1, 0, 0], ...[1, -1].flatMap((f) => [1, -1].flatMap((i) => [[f, 0, 0, i, f < 0 ? e.width : 0, i < 0 ? e.height : 0], [0, f, i, 0, i < 0 ? e.height : 0, f < 0 ? e.width : 0]]))], s = { NORTH: [0, -1], SOUTH: [0, 1], WEST: [-1, 0], EAST: [1, 0] }, r = (f, i) => Math.abs(f - i) < 1e-3, a = o.find((f) => {
    const i = [[0, 0], [e.width, 0], [0, e.height], [e.width, e.height]].map(([l, n]) => [f[0] * l + f[2] * n + f[4], f[1] * l + f[3] * n + f[5]]);
    return !r(Math.min(...i.map((l) => l[0])), 0) || !r(Math.min(...i.map((l) => l[1])), 0) || !r(Math.max(...i.map((l) => l[0])), t.width) || !r(Math.max(...i.map((l) => l[1])), t.height) ? !1 : t.ports.every((l) => {
      const n = e.ports.find((h) => h.pin === l.pin);
      if (!n) return !1;
      const [d, g] = s[n.side], [p, u] = s[l.side];
      return r(t.x + f[0] * (n.x - e.x) + f[2] * (n.y - e.y) + f[4], l.x) && r(t.y + f[1] * (n.x - e.x) + f[3] * (n.y - e.y) + f[5], l.y) && f[0] * d + f[2] * g === p && f[1] * d + f[3] * g === u;
    });
  });
  return a ? { ...e, x: t.x, y: t.y, width: t.width, height: t.height, ports: t.ports.map((f) => ({ ...f, bit: e.ports.find((i) => i.pin === f.pin).bit })), ...!a.every((f, i) => f === [1, 0, 0, 1, 0, 0][i]) || t.editorMatrix ? { editorMatrix: a } : {} } : null;
}
function sr(t, e, o, s, r, a, f) {
  const i = { components: t, segments: e.segments.map((l) => ({ ...l, bit: o.bits.get(l.bit), a: { ...l.a }, b: { ...l.b } })) };
  return e.manualGroups?.length && (i.manualGroups = e.manualGroups.map((l) => ({ ...l, members: l.members.map((n) => s.get(n)) }))), e.labelOverrides?.length && (i.labelOverrides = e.labelOverrides.flatMap((l) => {
    const n = s.get(l.owner);
    if (!n) return [];
    const d = Tt(n, l.index), g = r.get(d), p = g?.text ?? a.get(d);
    if (p === void 0) throw Error("Template and target label slots differ.");
    return [{ ...l, id: d, owner: n, text: p, automatic: g ? !!g.automatic : !0, orientation: [...l.orientation] }];
  })), yt(f, i, 4);
}
const Ht = 4, vt = "http://www.w3.org/2000/svg";
function Et(t, e, o = !0, s = null) {
  let r = t.querySelector("defs[data-coordinate-grid]"), a = t.querySelector("rect[data-coordinate-grid]");
  if (!r) {
    r = document.createElementNS(vt, "defs"), r.dataset.coordinateGrid = "true";
    const u = document.createElementNS(vt, "pattern");
    u.id = "spice-coordinate-grid", u.setAttribute("patternUnits", "userSpaceOnUse");
    const h = document.createElementNS(vt, "path");
    h.setAttribute("fill", "none"), h.setAttribute("stroke", "#737b83"), h.setAttribute("stroke-opacity", ".38"), h.setAttribute("stroke-width", ".55"), h.setAttribute("vector-effect", "non-scaling-stroke"), u.append(h), r.append(u), a = document.createElementNS(vt, "rect"), a.dataset.coordinateGrid = "true", a.setAttribute("fill", "url(#spice-coordinate-grid)"), a.setAttribute("stroke", "none"), a.setAttribute("pointer-events", "none"), t.prepend(a), t.prepend(r);
  }
  const f = r.firstElementChild, i = e || 8;
  f.setAttribute("width", i), f.setAttribute("height", i), f.firstElementChild.setAttribute("d", `M${i},0 H0 V${i}`), a.setAttribute("visibility", o && e ? "visible" : "hidden");
  let l = f.querySelector("[data-minor-grid]");
  l || (l = f.firstElementChild.cloneNode(), l.setAttribute("data-minor-grid", "true"), l.setAttribute("stroke-opacity", ".16"), f.append(l));
  const n = [];
  for (let u = Ht; u < i; u += Ht) n.push(`M${u},0 V${i} M0,${u} H${i}`);
  l.setAttribute("d", n.join(" ")), t.dataset.displayGridStep = String(i);
  let d = s;
  const g = t.closest(".spice-preview"), p = t.isConnected && g ? t.getScreenCTM() : null;
  if (p) {
    const u = g.getBoundingClientRect(), h = p.inverse(), m = [[u.left - 1, u.top - 1], [u.right + 1, u.top - 1], [u.right + 1, u.bottom + 1], [u.left - 1, u.bottom + 1]].map(([x, k]) => new DOMPoint(x, k).matrixTransform(h)), S = Math.min(...m.map((x) => x.x)), y = Math.min(...m.map((x) => x.y));
    d = { x: S, y, w: Math.max(...m.map((x) => x.x)) - S, h: Math.max(...m.map((x) => x.y)) - y };
  }
  if (!d) {
    const u = t.getAttribute("viewBox").split(/[ ,]+/).map(Number);
    d = { x: u[0], y: u[1], w: u[2], h: u[3] };
  }
  for (const [u, h] of Object.entries({ x: d.x, y: d.y, width: d.w, height: d.h })) a.setAttribute(u, h);
}
const ar = `<svg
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
`, lr = `<svg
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
`, cr = `<svg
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
`, dr = `<svg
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
`, ur = `<svg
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
`, fr = `<svg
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
`, pr = `<svg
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
`, hr = `<svg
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
`, mr = `<svg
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
`, gr = `<svg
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
`, br = `<svg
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
  <path d="m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72" />
  <path d="m14 7 3 3" />
  <path d="M5 6v4" />
  <path d="M19 14v4" />
  <path d="M10 2v2" />
  <path d="M7 8H3" />
  <path d="M21 16h-4" />
  <path d="M11 3H9" />
</svg>
`, Dt = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-pin"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg>
`, wr = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-expand"><path d="m15 15 6 6"/><path d="m15 9 6-6"/><path d="M21 16v5h-5"/><path d="M21 8V3h-5"/><path d="M3 16v5h5"/><path d="m3 21 6-6"/><path d="M3 8V3h5"/><path d="M9 9 3 3"/></svg>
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
  <path d="m15 15 6 6m-6-6v4.8m0-4.8h4.8" />
  <path d="M9 19.8V15m0 0H4.2M9 15l-6 6" />
  <path d="M15 4.2V9m0 0h4.8M15 9l6-6" />
  <path d="M9 4.2V9m0 0H4.2M9 9 3 3" />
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
  <rect width="18" height="18" x="3" y="3" rx="2" />
  <path d="M9 3v18" />
  <path d="M9 15h12" />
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
  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
  <polyline points="7 10 12 15 17 10" />
  <line x1="12" x2="12" y1="15" y2="3" />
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
  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
  <polyline points="17 8 12 3 7 8" />
  <line x1="12" x2="12" y1="3" y2="15" />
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
  <path d="M4.037 4.688a.495.495 0 0 1 .651-.651l16 6.5a.5.5 0 0 1-.063.947l-6.124 1.58a2 2 0 0 0-1.438 1.435l-1.579 6.126a.5.5 0 0 1-.947.063z" />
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
  <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
  <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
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
  <rect width="6" height="14" x="6" y="5" rx="2" />
  <rect width="6" height="10" x="16" y="7" rx="2" />
  <path d="M2 2v20" />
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
  <rect width="6" height="14" x="2" y="5" rx="2" />
  <rect width="6" height="10" x="16" y="7" rx="2" />
  <path d="M12 2v20" />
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
  <rect width="6" height="14" x="2" y="5" rx="2" />
  <rect width="6" height="10" x="12" y="7" rx="2" />
  <path d="M22 2v20" />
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
  <rect width="14" height="6" x="5" y="16" rx="2" />
  <rect width="10" height="6" x="7" y="6" rx="2" />
  <path d="M2 2h20" />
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
  <rect width="14" height="6" x="5" y="16" rx="2" />
  <rect width="10" height="6" x="7" y="2" rx="2" />
  <path d="M2 12h20" />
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
  <rect width="14" height="6" x="5" y="12" rx="2" />
  <rect width="10" height="6" x="7" y="2" rx="2" />
  <path d="M2 22h20" />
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
  <rect width="6" height="14" x="3" y="5" rx="2" />
  <rect width="6" height="10" x="15" y="7" rx="2" />
  <path d="M3 2v20" />
  <path d="M21 2v20" />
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
  <rect width="14" height="6" x="5" y="15" rx="2" />
  <rect width="10" height="6" x="7" y="3" rx="2" />
  <path d="M2 21h20" />
  <path d="M2 3h20" />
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
  <path d="M3 7V5c0-1.1.9-2 2-2h2" />
  <path d="M17 3h2c1.1 0 2 .9 2 2v2" />
  <path d="M21 17v2c0 1.1-.9 2-2 2h-2" />
  <path d="M7 21H5c-1.1 0-2-.9-2-2v-2" />
  <rect width="7" height="5" x="7" y="7" rx="1" />
  <rect width="7" height="5" x="10" y="12" rx="1" />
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
  <path d="m14.622 17.897-10.68-2.913" />
  <path d="M18.376 2.622a1 1 0 1 1 3.002 3.002L17.36 9.643a.5.5 0 0 0 0 .707l.944.944a2.41 2.41 0 0 1 0 3.408l-.944.944a.5.5 0 0 1-.707 0L8.354 7.348a.5.5 0 0 1 0-.707l.944-.944a2.41 2.41 0 0 1 3.408 0l.944.944a.5.5 0 0 0 .707 0z" />
  <path d="M9 8c-1.804 2.71-3.97 3.46-6.583 3.948a.507.507 0 0 0-.302.819l7.32 8.883a1 1 0 0 0 1.185.204C12.735 20.405 16 16.792 16 15" />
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
  <path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
  <path d="M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z" />
</svg>
`, Br = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <path d="M12 12v5.5a1 1 0 01-7 0V10"/>
  <path d="M17 21v-2a1 1 0 01-1-1v-2"/>
  <path d="M19 13.343V6.5a3.5 3.5 0 00-6.997-.154"/>
  <path d="M19 19h-2"/>
  <path d="m2 2 20 20"/>
  <path d="M20 14a2 2 0 012 2v.343"/>
  <path d="M3 5h2"/>
  <path d="M8 8a2 2 0 01-2 2H4a2 2 0 01-2-2V6a1 1 0 011-1V3"/>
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
  <path d="M13 7 8.7 2.7a2.41 2.41 0 0 0-3.4 0L2.7 5.3a2.41 2.41 0 0 0 0 3.4L7 13" />
  <path d="m8 6 2-2" />
  <path d="m18 16 2-2" />
  <path d="m17 11 4.3 4.3c.94.94.94 2.46 0 3.4l-2.6 2.6c-.94.94-2.46.94-3.4 0L11 17" />
  <path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" />
  <path d="m15 5 4 4" />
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
  <polyline points="4 7 4 4 20 4 20 7" />
  <line x1="9" x2="15" y1="20" y2="20" />
  <line x1="12" x2="12" y1="4" y2="20" />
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
  <path d="m3 15 4-8 4 8" />
  <path d="M4 13h6" />
  <circle cx="18" cy="12" r="3" />
  <path d="M21 9v6" />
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
  <path d="M3 6h18" />
  <path d="M7 12h10" />
  <path d="M10 18h4" />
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
  <path d="M3 6h18" />
  <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
  <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
  <line x1="10" x2="10" y1="11" y2="17" />
  <line x1="14" x2="14" y1="11" y2="17" />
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
  <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
  <path d="M3 3v5h5" />
</svg>
`;
function Hr(t) {
  const e = { select: Nr, box: _r, move: ar, route: lr, erase: cr, rotate: dr, "mirror-x": ur, "mirror-y": fr }, o = { left: kr, right: Or, top: Ir, bottom: Mr, "center-x": Ar, "center-y": Tr, "space-x": Lr, "space-y": Rr }, s = { "zoom-in": pr, "zoom-out": hr, fit: mr, "wire-undo": gr, "wire-redo": br, "auto-route": yr, "pin-editor": Dt, "pin-info": Dt, "pin-details": Dt, fullscreen: wr, "exit-fullscreen": xr, "reset-windows": vr, "open-download": Er, upload: Sr }, r = (l, n) => {
    if (!l) return;
    const d = l.title || l.getAttribute("aria-label") || l.textContent;
    l.setAttribute("aria-label", d), l.title = d, l.innerHTML = n, l.firstElementChild.setAttribute("aria-hidden", "true"), l.firstElementChild.setAttribute("focusable", "false"), l.classList.add("spice-icon-button");
  };
  r(t.querySelector("#spice-copy"), Cr), r(t.querySelector("#spice-label-delete"), zr), r(t.querySelector("#spice-label-reset-all"), qr);
  for (const l of t.querySelectorAll("[data-text-icon]"))
    l.innerHTML = { font: Gr, size: Fr, verbosity: Qr }[l.dataset.textIcon], l.setAttribute("aria-hidden", "true");
  r(t.querySelector("#spice-label-edit"), Pr), r(t.querySelector("#spice-group"), Dr), r(t.querySelector("#spice-layout-brush"), Ur), r(t.querySelector("#spice-interactive"), jr), r(t.querySelector("#spice-flywire"), Br);
  const a = t.querySelector("#spice-generate");
  r(a, Vr), a.setAttribute("aria-label", "Generate schematic"), a.classList.remove("spice-icon-button"), a.classList.add("spice-generate-button");
  const f = a.querySelector("svg");
  Object.assign(f.style, { width: "1em", height: "1em", color: "#fff", stroke: "#fff" });
  for (const l of f.querySelectorAll("path")) Object.assign(l.style, { stroke: "#fff", fill: "none" });
  const i = document.createElement("span");
  i.textContent = "Generate", a.prepend(i);
  for (const [l, n] of Object.entries(o)) r(t.querySelector(`[data-editor-arrange="${l}"]`), n);
  for (const [l, n] of Object.entries(e)) r(t.querySelector(`[data-editor-mode="${l}"]`), n);
  for (const [l, n] of Object.entries(s)) r(t.querySelector("#spice-" + l), n);
}
function Wr(t) {
  if (Object.prototype.hasOwnProperty.call(t, "__esModule")) return t;
  var e = t.default;
  if (typeof e == "function") {
    var o = function s() {
      var r = !1;
      try {
        r = this instanceof s;
      } catch {
      }
      return r ? Reflect.construct(e, arguments, this.constructor) : e.apply(this, arguments);
    };
    o.prototype = e.prototype;
  } else o = {};
  return Object.defineProperty(o, "__esModule", { value: !0 }), Object.keys(t).forEach(function(s) {
    var r = Object.getOwnPropertyDescriptor(t, s);
    Object.defineProperty(o, s, r.get ? r : {
      enumerable: !0,
      get: function() {
        return t[s];
      }
    });
  }), o;
}
var Ut = {};
const Xr = {}, $r = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: Xr
}, Symbol.toStringTag, { value: "Module" })), Kr = /* @__PURE__ */ Wr($r);
var mn;
function Yr() {
  return mn || (mn = 1, (function(t) {
    (function(e) {
      e.parser = function(w, b) {
        return new s(w, b);
      }, e.SAXParser = s, e.SAXStream = g, e.createStream = n, e.MAX_BUFFER_LENGTH = 64 * 1024;
      var o = [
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
      function s(w, b) {
        if (!(this instanceof s))
          return new s(w, b);
        var L = this;
        a(L), L.q = L.c = "", L.bufferCheckPosition = e.MAX_BUFFER_LENGTH, L.encoding = null, L.opt = b || {}, L.opt.lowercase = L.opt.lowercase || L.opt.lowercasetags, L.looseCase = L.opt.lowercase ? "toLowerCase" : "toUpperCase", L.opt.maxEntityCount = L.opt.maxEntityCount || 512, L.opt.maxEntityDepth = L.opt.maxEntityDepth || 4, L.entityCount = L.entityDepth = 0, L.tags = [], L.closed = L.closedRoot = L.sawRoot = !1, L.tag = L.error = null, L.strict = !!w, L.noscript = !!(w || L.opt.noscript), L.state = v.BEGIN, L.strictEntities = L.opt.strictEntities, L.ENTITIES = L.strictEntities ? Object.create(e.XML_ENTITIES) : Object.create(e.ENTITIES), L.attribList = [], L.opt.xmlns && (L.ns = Object.create(S)), L.opt.unquotedAttributeValues === void 0 && (L.opt.unquotedAttributeValues = !w), L.trackPosition = L.opt.position !== !1, L.trackPosition && (L.position = L.line = L.column = 0), X(L, "onready");
      }
      Object.create || (Object.create = function(w) {
        function b() {
        }
        b.prototype = w;
        var L = new b();
        return L;
      }), Object.keys || (Object.keys = function(w) {
        var b = [];
        for (var L in w) w.hasOwnProperty(L) && b.push(L);
        return b;
      });
      function r(w) {
        for (var b = Math.max(e.MAX_BUFFER_LENGTH, 10), L = 0, T = 0, ne = o.length; T < ne; T++) {
          var se = w[o[T]].length;
          if (se > b)
            switch (o[T]) {
              case "textNode":
                Z(w);
                break;
              case "cdata":
                G(w, "oncdata", w.cdata), w.cdata = "";
                break;
              case "script":
                G(w, "onscript", w.script), w.script = "";
                break;
              default:
                te(w, "Max buffer length exceeded: " + o[T]);
            }
          L = Math.max(L, se);
        }
        var he = e.MAX_BUFFER_LENGTH - L;
        w.bufferCheckPosition = he + w.position;
      }
      function a(w) {
        for (var b = 0, L = o.length; b < L; b++)
          w[o[b]] = "";
      }
      function f(w) {
        Z(w), w.cdata !== "" && (G(w, "oncdata", w.cdata), w.cdata = ""), w.script !== "" && (G(w, "onscript", w.script), w.script = "");
      }
      s.prototype = {
        end: function() {
          oe(this);
        },
        write: Qe,
        resume: function() {
          return this.error = null, this;
        },
        close: function() {
          return this.write(null);
        },
        flush: function() {
          f(this);
        }
      };
      var i;
      try {
        i = Kr.Stream;
      } catch {
        i = function() {
        };
      }
      i || (i = function() {
      });
      var l = e.EVENTS.filter(function(w) {
        return w !== "error" && w !== "end";
      });
      function n(w, b) {
        return new g(w, b);
      }
      function d(w, b) {
        if (w.length >= 2) {
          if (w[0] === 255 && w[1] === 254)
            return "utf-16le";
          if (w[0] === 254 && w[1] === 255)
            return "utf-16be";
        }
        return w.length >= 3 && w[0] === 239 && w[1] === 187 && w[2] === 191 ? "utf8" : w.length >= 4 ? w[0] === 60 && w[1] === 0 && w[2] === 63 && w[3] === 0 ? "utf-16le" : w[0] === 0 && w[1] === 60 && w[2] === 0 && w[3] === 63 ? "utf-16be" : "utf8" : b ? "utf8" : null;
      }
      function g(w, b) {
        if (!(this instanceof g))
          return new g(w, b);
        i.apply(this), this._parser = new s(w, b), this.writable = !0, this.readable = !0;
        var L = this;
        this._parser.onend = function() {
          L.emit("end");
        }, this._parser.onerror = function(T) {
          L.emit("error", T), L._parser.error = null;
        }, this._decoder = null, this._decoderBuffer = null, l.forEach(function(T) {
          Object.defineProperty(L, "on" + T, {
            get: function() {
              return L._parser["on" + T];
            },
            set: function(ne) {
              if (!ne)
                return L.removeAllListeners(T), L._parser["on" + T] = ne, ne;
              L.on(T, ne);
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
      }), g.prototype._decodeBuffer = function(w, b) {
        if (this._decoderBuffer && (w = Buffer.concat([this._decoderBuffer, w]), this._decoderBuffer = null), !this._decoder) {
          var L = d(w, b);
          if (!L)
            return this._decoderBuffer = w, "";
          this._parser.encoding = L, this._decoder = new TextDecoder(L);
        }
        return this._decoder.decode(w, { stream: !b });
      }, g.prototype.write = function(w) {
        if (typeof Buffer == "function" && typeof Buffer.isBuffer == "function" && Buffer.isBuffer(w))
          w = this._decodeBuffer(w, !1);
        else if (this._decoderBuffer) {
          var b = this._decodeBuffer(Buffer.alloc(0), !0);
          b && (this._parser.write(b), this.emit("data", b));
        }
        return this._parser.write(w.toString()), this.emit("data", w), !0;
      }, g.prototype.end = function(w) {
        if (w && w.length && this.write(w), this._decoderBuffer) {
          var b = this._decodeBuffer(Buffer.alloc(0), !0);
          b && (this._parser.write(b), this.emit("data", b));
        } else if (this._decoder) {
          var L = this._decoder.decode();
          L && (this._parser.write(L), this.emit("data", L));
        }
        return this._parser.end(), !0;
      }, g.prototype.on = function(w, b) {
        var L = this;
        return !L._parser["on" + w] && l.indexOf(w) !== -1 && (L._parser["on" + w] = function() {
          var T = arguments.length === 1 ? [arguments[0]] : Array.apply(null, arguments);
          T.splice(0, 0, w), L.emit.apply(L, T);
        }), i.prototype.on.call(L, w, b);
      };
      var p = /^\[CDATA\[$/i, u = /^DOCTYPE$/i, h = "http://www.w3.org/XML/1998/namespace", m = "http://www.w3.org/2000/xmlns/", S = { xml: h, xmlns: m }, y = /[:_A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD]/, x = /[:_A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\u00B7\u0300-\u036F\u203F-\u2040.\d-]/, k = /[#:_A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD]/, C = /[#:_A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\u00B7\u0300-\u036F\u203F-\u2040.\d-]/;
      function I(w) {
        return w === " " || w === `
` || w === "\r" || w === "	";
      }
      function _(w) {
        return w === '"' || w === "'";
      }
      function O(w) {
        return w === ">" || I(w);
      }
      function R(w, b) {
        return w.test(b);
      }
      function E(w, b) {
        return !R(w, b);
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
      }), Object.keys(e.ENTITIES).forEach(function(w) {
        var b = e.ENTITIES[w], L = typeof b == "number" ? String.fromCharCode(b) : b;
        e.ENTITIES[w] = L;
      });
      for (var V in e.STATE)
        e.STATE[e.STATE[V]] = V;
      v = e.STATE;
      function X(w, b, L) {
        w[b] && w[b](L);
      }
      function q(w) {
        var b = w && w.match(/(?:^|\s)encoding\s*=\s*(['"])([^'"]+)\1/i);
        return b ? b[2] : null;
      }
      function $(w) {
        return w ? w.toLowerCase().replace(/[^a-z0-9]/g, "") : null;
      }
      function J(w, b) {
        const L = $(w), T = $(b);
        return !L || !T ? !0 : T === "utf16" ? L === "utf16le" || L === "utf16be" : L === T;
      }
      function D(w, b) {
        if (!(!w.strict || !w.encoding || !b || b.name !== "xml")) {
          var L = q(b.body);
          L && !J(w.encoding, L) && ee(
            w,
            "XML declaration encoding " + L + " does not match detected stream encoding " + w.encoding.toUpperCase()
          );
        }
      }
      function G(w, b, L) {
        w.textNode && Z(w), X(w, b, L);
      }
      function Z(w) {
        w.textNode = z(w.opt, w.textNode), w.textNode && X(w, "ontext", w.textNode), w.textNode = "";
      }
      function z(w, b) {
        return w.trim && (b = b.trim()), w.normalize && (b = b.replace(/\s+/g, " ")), b;
      }
      function te(w, b) {
        return Z(w), w.trackPosition && (b += `
Line: ` + w.line + `
Column: ` + w.column + `
Char: ` + w.c), b = new Error(b), w.error = b, X(w, "onerror", b), w;
      }
      function oe(w) {
        return w.sawRoot && !w.closedRoot && ee(w, "Unclosed root tag"), w.state !== v.BEGIN && w.state !== v.BEGIN_WHITESPACE && w.state !== v.TEXT && te(w, "Unexpected end"), Z(w), w.c = "", w.closed = !0, X(w, "onend"), s.call(w, w.strict, w.opt), w;
      }
      function ee(w, b) {
        if (typeof w != "object" || !(w instanceof s))
          throw new Error("bad call to strictFail");
        w.strict && te(w, b);
      }
      function Te(w) {
        w.strict || (w.tagName = w.tagName[w.looseCase]());
        var b = w.tags[w.tags.length - 1] || w, L = w.tag = { name: w.tagName, attributes: {} };
        w.opt.xmlns && (L.ns = b.ns), w.attribList.length = 0, G(w, "onopentagstart", L);
      }
      function be(w, b) {
        var L = w.indexOf(":"), T = L < 0 ? ["", w] : w.split(":"), ne = T[0], se = T[1];
        return b && w === "xmlns" && (ne = "xmlns", se = ""), { prefix: ne, local: se };
      }
      function De(w) {
        if (w.strict || (w.attribName = w.attribName[w.looseCase]()), w.attribList.indexOf(w.attribName) !== -1 || w.tag.attributes.hasOwnProperty(w.attribName)) {
          w.attribName = w.attribValue = "";
          return;
        }
        if (w.opt.xmlns) {
          var b = be(w.attribName, !0), L = b.prefix, T = b.local;
          if (L === "xmlns")
            if (T === "xml" && w.attribValue !== h)
              ee(
                w,
                "xml: prefix must be bound to " + h + `
Actual: ` + w.attribValue
              );
            else if (T === "xmlns" && w.attribValue !== m)
              ee(
                w,
                "xmlns: prefix must be bound to " + m + `
Actual: ` + w.attribValue
              );
            else {
              var ne = w.tag, se = w.tags[w.tags.length - 1] || w;
              ne.ns === se.ns && (ne.ns = Object.create(se.ns)), ne.ns[T] = w.attribValue;
            }
          w.attribList.push([w.attribName, w.attribValue]);
        } else
          w.tag.attributes[w.attribName] = w.attribValue, G(w, "onattribute", {
            name: w.attribName,
            value: w.attribValue
          });
        w.attribName = w.attribValue = "";
      }
      function Ee(w, b) {
        if (w.opt.xmlns) {
          var L = w.tag, T = be(w.tagName);
          L.prefix = T.prefix, L.local = T.local, L.uri = L.ns[T.prefix] || "", L.prefix && !L.uri && (ee(
            w,
            "Unbound namespace prefix: " + JSON.stringify(w.tagName)
          ), L.uri = T.prefix);
          var ne = w.tags[w.tags.length - 1] || w;
          L.ns && ne.ns !== L.ns && Object.keys(L.ns).forEach(function(A) {
            G(w, "onopennamespace", {
              prefix: A,
              uri: L.ns[A]
            });
          });
          for (var se = 0, he = w.attribList.length; se < he; se++) {
            var de = w.attribList[se], le = de[0], Ne = de[1], me = be(le, !0), pe = me.prefix, Ye = me.local, c = pe === "" ? "" : L.ns[pe] || "", N = {
              name: le,
              value: Ne,
              prefix: pe,
              local: Ye,
              uri: c
            };
            pe && pe !== "xmlns" && !c && (ee(
              w,
              "Unbound namespace prefix: " + JSON.stringify(pe)
            ), N.uri = pe), w.tag.attributes[le] = N, G(w, "onattribute", N);
          }
          w.attribList.length = 0;
        }
        w.tag.isSelfClosing = !!b, w.sawRoot = !0, w.tags.push(w.tag), G(w, "onopentag", w.tag), b || (!w.noscript && w.tagName.toLowerCase() === "script" ? w.state = v.SCRIPT : w.state = v.TEXT, w.tag = null, w.tagName = ""), w.attribName = w.attribValue = "", w.attribList.length = 0;
      }
      function Re(w) {
        if (!w.tagName) {
          ee(w, "Weird empty close tag."), w.textNode += "</>", w.state = v.TEXT;
          return;
        }
        if (w.script) {
          if (w.tagName !== "script") {
            w.script += "</" + w.tagName + ">", w.tagName = "", w.state = v.SCRIPT;
            return;
          }
          G(w, "onscript", w.script), w.script = "";
        }
        var b = w.tags.length, L = w.tagName;
        w.strict || (L = L[w.looseCase]());
        for (var T = L; b--; ) {
          var ne = w.tags[b];
          if (ne.name !== T)
            ee(w, "Unexpected close tag");
          else
            break;
        }
        if (b < 0) {
          ee(w, "Unmatched closing tag: " + w.tagName), w.textNode += "</" + w.tagName + ">", w.state = v.TEXT;
          return;
        }
        w.tagName = L;
        for (var se = w.tags.length; se-- > b; ) {
          var he = w.tag = w.tags.pop();
          w.tagName = w.tag.name, G(w, "onclosetag", w.tagName);
          var de = {};
          for (var le in he.ns)
            de[le] = he.ns[le];
          var Ne = w.tags[w.tags.length - 1] || w;
          w.opt.xmlns && he.ns !== Ne.ns && Object.keys(he.ns).forEach(function(me) {
            var pe = he.ns[me];
            G(w, "onclosenamespace", { prefix: me, uri: pe });
          });
        }
        b === 0 && (w.closedRoot = !0), w.tagName = w.attribValue = w.attribName = "", w.attribList.length = 0, w.state = v.TEXT;
      }
      function Ke(w) {
        var b = w.entity, L = b.toLowerCase(), T, ne = "";
        return w.ENTITIES[b] ? w.ENTITIES[b] : w.ENTITIES[L] ? w.ENTITIES[L] : (b = L, b.charAt(0) === "#" && (b.charAt(1) === "x" ? (b = b.slice(2), T = parseInt(b, 16), ne = T.toString(16)) : (b = b.slice(1), T = parseInt(b, 10), ne = T.toString(10))), b = b.replace(/^0+/, ""), isNaN(T) || ne.toLowerCase() !== b || T < 0 || T > 1114111 || !Fe(T) ? (ee(w, "Invalid character entity"), "&" + w.entity + ";") : String.fromCodePoint(T));
      }
      function Fe(w) {
        return w === 9 || w === 10 || w === 13 || w >= 32 && w <= 55295 || w >= 57344 && w <= 65533 || w >= 65536 && w <= 1114111;
      }
      function Ie(w, b) {
        b === "<" ? (w.state = v.OPEN_WAKA, w.startTagPosition = w.position) : I(b) || (ee(w, "Non-whitespace before first tag."), w.textNode = b, w.state = v.TEXT);
      }
      function Se(w, b) {
        var L = "";
        return b < w.length && (L = w.charAt(b)), L;
      }
      function Qe(w) {
        var b = this;
        if (this.error)
          throw this.error;
        if (b.closed)
          return te(
            b,
            "Cannot write after close. Assign an onready handler."
          );
        if (w === null)
          return oe(b);
        typeof w == "object" && (w = w.toString());
        for (var L = 0, T = ""; T = Se(w, L++), b.c = T, !!T; )
          switch (b.trackPosition && (b.position++, T === `
` ? (b.line++, b.column = 0) : b.column++), b.state) {
            case v.BEGIN:
              if (b.state = v.BEGIN_WHITESPACE, T === "\uFEFF")
                continue;
              Ie(b, T);
              continue;
            case v.BEGIN_WHITESPACE:
              Ie(b, T);
              continue;
            case v.TEXT:
              if (b.sawRoot && !b.closedRoot) {
                for (var se = L - 1; T && T !== "<" && T !== "&"; )
                  T = Se(w, L++), T && b.trackPosition && (b.position++, T === `
` ? (b.line++, b.column = 0) : b.column++);
                b.textNode += w.substring(se, L - 1);
              }
              T === "<" && !(b.sawRoot && b.closedRoot && !b.strict) ? (b.state = v.OPEN_WAKA, b.startTagPosition = b.position) : (!I(T) && (!b.sawRoot || b.closedRoot) && ee(b, "Text data outside of root node."), T === "&" ? b.state = v.TEXT_ENTITY : b.textNode += T);
              continue;
            case v.SCRIPT:
              T === "<" ? b.state = v.SCRIPT_ENDING : b.script += T;
              continue;
            case v.SCRIPT_ENDING:
              T === "/" ? b.state = v.CLOSE_TAG : (b.script += "<" + T, b.state = v.SCRIPT);
              continue;
            case v.OPEN_WAKA:
              if (T === "!")
                b.state = v.SGML_DECL, b.sgmlDecl = "";
              else if (!I(T)) if (R(y, T))
                b.state = v.OPEN_TAG, b.tagName = T;
              else if (T === "/")
                b.state = v.CLOSE_TAG, b.tagName = "";
              else if (T === "?")
                b.state = v.PROC_INST, b.procInstName = b.procInstBody = "";
              else {
                if (ee(b, "Unencoded <"), b.startTagPosition + 1 < b.position) {
                  var ne = b.position - b.startTagPosition;
                  T = new Array(ne).join(" ") + T;
                }
                b.textNode += "<" + T, b.state = v.TEXT;
              }
              continue;
            case v.SGML_DECL:
              if (b.sgmlDecl + T === "--") {
                b.state = v.COMMENT, b.comment = "", b.sgmlDecl = "";
                continue;
              }
              b.doctype && b.doctype !== !0 && b.sgmlDecl ? (b.state = v.DOCTYPE_DTD, b.doctype += "<!" + b.sgmlDecl + T, b.sgmlDecl = "") : p.test(b.sgmlDecl + T) ? (G(b, "onopencdata"), b.state = v.CDATA, b.sgmlDecl = "", b.cdata = "") : u.test(b.sgmlDecl + T) ? (b.state = v.DOCTYPE, (b.doctype || b.sawRoot) && ee(
                b,
                "Inappropriately located doctype declaration"
              ), b.doctype = "", b.sgmlDecl = "") : T === ">" ? (G(b, "onsgmldeclaration", b.sgmlDecl), b.sgmlDecl = "", b.state = v.TEXT) : (_(T) && (b.state = v.SGML_DECL_QUOTED), b.sgmlDecl += T);
              continue;
            case v.SGML_DECL_QUOTED:
              T === b.q && (b.state = v.SGML_DECL, b.q = ""), b.sgmlDecl += T;
              continue;
            case v.DOCTYPE:
              T === ">" ? (b.state = v.TEXT, G(b, "ondoctype", b.doctype), b.doctype = !0) : (b.doctype += T, T === "[" ? b.state = v.DOCTYPE_DTD : _(T) && (b.state = v.DOCTYPE_QUOTED, b.q = T));
              continue;
            case v.DOCTYPE_QUOTED:
              b.doctype += T, T === b.q && (b.q = "", b.state = v.DOCTYPE);
              continue;
            case v.DOCTYPE_DTD:
              T === "]" ? (b.doctype += T, b.state = v.DOCTYPE) : T === "<" ? (b.state = v.OPEN_WAKA, b.startTagPosition = b.position) : _(T) ? (b.doctype += T, b.state = v.DOCTYPE_DTD_QUOTED, b.q = T) : b.doctype += T;
              continue;
            case v.DOCTYPE_DTD_QUOTED:
              b.doctype += T, T === b.q && (b.state = v.DOCTYPE_DTD, b.q = "");
              continue;
            case v.COMMENT:
              T === "-" ? b.state = v.COMMENT_ENDING : b.comment += T;
              continue;
            case v.COMMENT_ENDING:
              T === "-" ? (b.state = v.COMMENT_ENDED, b.comment = z(b.opt, b.comment), b.comment && G(b, "oncomment", b.comment), b.comment = "") : (b.comment += "-" + T, b.state = v.COMMENT);
              continue;
            case v.COMMENT_ENDED:
              T !== ">" ? (ee(b, "Malformed comment"), b.comment += "--" + T, b.state = v.COMMENT) : b.doctype && b.doctype !== !0 ? b.state = v.DOCTYPE_DTD : b.state = v.TEXT;
              continue;
            case v.CDATA:
              for (var se = L - 1; T && T !== "]"; )
                T = Se(w, L++), T && b.trackPosition && (b.position++, T === `
` ? (b.line++, b.column = 0) : b.column++);
              b.cdata += w.substring(se, L - 1), T === "]" && (b.state = v.CDATA_ENDING);
              continue;
            case v.CDATA_ENDING:
              T === "]" ? b.state = v.CDATA_ENDING_2 : (b.cdata += "]" + T, b.state = v.CDATA);
              continue;
            case v.CDATA_ENDING_2:
              T === ">" ? (b.cdata && G(b, "oncdata", b.cdata), G(b, "onclosecdata"), b.cdata = "", b.state = v.TEXT) : T === "]" ? b.cdata += "]" : (b.cdata += "]]" + T, b.state = v.CDATA);
              continue;
            case v.PROC_INST:
              T === "?" ? b.state = v.PROC_INST_ENDING : I(T) ? b.state = v.PROC_INST_BODY : b.procInstName += T;
              continue;
            case v.PROC_INST_BODY:
              if (!b.procInstBody && I(T))
                continue;
              T === "?" ? b.state = v.PROC_INST_ENDING : b.procInstBody += T;
              continue;
            case v.PROC_INST_ENDING:
              if (T === ">") {
                const Ne = {
                  name: b.procInstName,
                  body: b.procInstBody
                };
                D(b, Ne), G(b, "onprocessinginstruction", Ne), b.procInstName = b.procInstBody = "", b.state = v.TEXT;
              } else
                b.procInstBody += "?" + T, b.state = v.PROC_INST_BODY;
              continue;
            case v.OPEN_TAG:
              R(x, T) ? b.tagName += T : (Te(b), T === ">" ? Ee(b) : T === "/" ? b.state = v.OPEN_TAG_SLASH : (I(T) || ee(b, "Invalid character in tag name"), b.state = v.ATTRIB));
              continue;
            case v.OPEN_TAG_SLASH:
              T === ">" ? (Ee(b, !0), Re(b)) : (ee(
                b,
                "Forward-slash in opening tag not followed by >"
              ), b.state = v.ATTRIB);
              continue;
            case v.ATTRIB:
              if (I(T))
                continue;
              T === ">" ? Ee(b) : T === "/" ? b.state = v.OPEN_TAG_SLASH : R(y, T) ? (b.attribName = T, b.attribValue = "", b.state = v.ATTRIB_NAME) : ee(b, "Invalid attribute name");
              continue;
            case v.ATTRIB_NAME:
              T === "=" ? b.state = v.ATTRIB_VALUE : T === ">" ? (ee(b, "Attribute without value"), b.attribValue = b.attribName, De(b), Ee(b)) : I(T) ? b.state = v.ATTRIB_NAME_SAW_WHITE : R(x, T) ? b.attribName += T : ee(b, "Invalid attribute name");
              continue;
            case v.ATTRIB_NAME_SAW_WHITE:
              if (T === "=")
                b.state = v.ATTRIB_VALUE;
              else {
                if (I(T))
                  continue;
                ee(b, "Attribute without value"), b.tag.attributes[b.attribName] = "", b.attribValue = "", G(b, "onattribute", {
                  name: b.attribName,
                  value: ""
                }), b.attribName = "", T === ">" ? Ee(b) : R(y, T) ? (b.attribName = T, b.state = v.ATTRIB_NAME) : (ee(b, "Invalid attribute name"), b.state = v.ATTRIB);
              }
              continue;
            case v.ATTRIB_VALUE:
              if (I(T))
                continue;
              _(T) ? (b.q = T, b.state = v.ATTRIB_VALUE_QUOTED) : (b.opt.unquotedAttributeValues || te(b, "Unquoted attribute value"), b.state = v.ATTRIB_VALUE_UNQUOTED, b.attribValue = T);
              continue;
            case v.ATTRIB_VALUE_QUOTED:
              if (T !== b.q) {
                T === "&" ? b.state = v.ATTRIB_VALUE_ENTITY_Q : b.attribValue += T;
                continue;
              }
              De(b), b.q = "", b.state = v.ATTRIB_VALUE_CLOSED;
              continue;
            case v.ATTRIB_VALUE_CLOSED:
              I(T) ? b.state = v.ATTRIB : T === ">" ? Ee(b) : T === "/" ? b.state = v.OPEN_TAG_SLASH : R(y, T) ? (ee(b, "No whitespace between attributes"), b.attribName = T, b.attribValue = "", b.state = v.ATTRIB_NAME) : ee(b, "Invalid attribute name");
              continue;
            case v.ATTRIB_VALUE_UNQUOTED:
              if (!O(T)) {
                T === "&" ? b.state = v.ATTRIB_VALUE_ENTITY_U : b.attribValue += T;
                continue;
              }
              De(b), T === ">" ? Ee(b) : b.state = v.ATTRIB;
              continue;
            case v.CLOSE_TAG:
              if (b.tagName)
                T === ">" ? Re(b) : R(x, T) ? b.tagName += T : b.script ? (b.script += "</" + b.tagName + T, b.tagName = "", b.state = v.SCRIPT) : (I(T) || ee(b, "Invalid tagname in closing tag"), b.state = v.CLOSE_TAG_SAW_WHITE);
              else {
                if (I(T))
                  continue;
                E(y, T) ? b.script ? (b.script += "</" + T, b.state = v.SCRIPT) : ee(b, "Invalid tagname in closing tag.") : b.tagName = T;
              }
              continue;
            case v.CLOSE_TAG_SAW_WHITE:
              if (I(T))
                continue;
              T === ">" ? Re(b) : ee(b, "Invalid characters in closing tag");
              continue;
            case v.TEXT_ENTITY:
            case v.ATTRIB_VALUE_ENTITY_Q:
            case v.ATTRIB_VALUE_ENTITY_U:
              var he, de;
              switch (b.state) {
                case v.TEXT_ENTITY:
                  he = v.TEXT, de = "textNode";
                  break;
                case v.ATTRIB_VALUE_ENTITY_Q:
                  he = v.ATTRIB_VALUE_QUOTED, de = "attribValue";
                  break;
                case v.ATTRIB_VALUE_ENTITY_U:
                  he = v.ATTRIB_VALUE_UNQUOTED, de = "attribValue";
                  break;
              }
              if (T === ";") {
                var le = Ke(b);
                b.opt.unparsedEntities && !Object.values(e.XML_ENTITIES).includes(le) ? ((b.entityCount += 1) > b.opt.maxEntityCount && te(
                  b,
                  "Parsed entity count exceeds max entity count"
                ), (b.entityDepth += 1) > b.opt.maxEntityDepth && te(
                  b,
                  "Parsed entity depth exceeds max entity depth"
                ), b.entity = "", b.state = he, b.write(le), b.entityDepth -= 1) : (b[de] += le, b.entity = "", b.state = he);
              } else R(b.entity.length ? C : k, T) ? b.entity += T : (ee(b, "Invalid character in entity name"), b[de] += "&" + b.entity + T, b.entity = "", b.state = he);
              continue;
            default:
              throw new Error(b, "Unknown state: " + b.state);
          }
        return b.position >= b.bufferCheckPosition && r(b), b;
      }
      String.fromCodePoint || (function() {
        var w = String.fromCharCode, b = Math.floor, L = function() {
          var T = 16384, ne = [], se, he, de = -1, le = arguments.length;
          if (!le)
            return "";
          for (var Ne = ""; ++de < le; ) {
            var me = Number(arguments[de]);
            if (!isFinite(me) || // `NaN`, `+Infinity`, or `-Infinity`
            me < 0 || // not a valid Unicode code point
            me > 1114111 || // not a valid Unicode code point
            b(me) !== me)
              throw RangeError("Invalid code point: " + me);
            me <= 65535 ? ne.push(me) : (me -= 65536, se = (me >> 10) + 55296, he = me % 1024 + 56320, ne.push(se, he)), (de + 1 === le || ne.length > T) && (Ne += w.apply(null, ne), ne.length = 0);
          }
          return Ne;
        };
        Object.defineProperty ? Object.defineProperty(String, "fromCodePoint", {
          value: L,
          configurable: !0,
          writable: !0
        }) : String.fromCodePoint = L;
      })();
    })(t);
  })(Ut)), Ut;
}
var jt, gn;
function Zr() {
  if (gn) return jt;
  gn = 1;
  var t = Yr().parser;
  function e(o) {
    var s = [], r = [], a = s, f;
    return f = t(!0), f.ontext = function(i) {
      i.trim() !== "" && a.push(i);
    }, f.onopentag = function(i) {
      var l;
      l = [i.name, i.attributes], r.push(a), a.push(l), a = l;
    }, f.onclosetag = function() {
      a = r.pop();
    }, f.write(o).close(), s[0];
  }
  return jt = e, jt;
}
var Bt, bn;
function Jr() {
  if (bn) return Bt;
  bn = 1;
  function t(e, o) {
    var s = function() {
    }, r = s, a = s;
    function f() {
      this._skip = !0;
    }
    function i() {
      this._remove = !0;
    }
    function l(g) {
      this._name = g;
    }
    function n(g) {
      this._replace = g;
    }
    function d(g, p) {
      var u, h = { attr: {}, full: g }, m = {
        name: l,
        skip: f,
        // break: breakFn,
        remove: i,
        replace: n,
        _name: void 0,
        _skip: !1,
        // _break: false,
        _remove: !1,
        _replace: void 0
      }, S = !0, y, x, k;
      if (g !== void 0 && g !== null && g !== !0 && g !== !1)
        switch (u = Object.prototype.toString.call(g), u) {
          case "[object String]":
          case "[object Number]":
            return;
          case "[object Array]":
            if (g.some(function(C, I) {
              if (I === 0)
                return h.name = C, !1;
              if (I === 1)
                return Object.prototype.toString.call(C) === "[object Object]" && (S = !1, h.attr = C), !0;
            }), r.call(m, h, p), m._name && (g[0] = m._name), m._replace)
              return m._replace;
            if (m._remove)
              return null;
            if (!m._skip) {
              for (y = 0, x = g.length; y < x; ) {
                if (y > 1 || y === 1 && S) {
                  if (k = d(g[y], h), k === null) {
                    g.splice(y, 1), x -= 1;
                    continue;
                  }
                  k && (g[y] = k);
                }
                y += 1;
              }
              if (a.call(m, h, p), m._name && (g[0] = m._name), m._replace)
                return m._replace;
              if (m._remove)
                return null;
            }
        }
    }
    o && (o.enter && (r = o.enter), o.leave && (a = o.leave)), d(e, void 0);
  }
  return Bt = t, Bt;
}
var Vt, yn;
function ei() {
  if (yn) return Vt;
  yn = 1;
  const t = Zr(), e = Jr(), o = (r) => String(r).replace(/[&<>"']/g, (a) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[a]);
  function s(r) {
    const [a, ...f] = r, i = f[0] && typeof f[0] == "object" && !Array.isArray(f[0]) ? f.shift() : {}, l = "<" + a + Object.entries(i).map(([n, d]) => " " + n + '="' + o(d) + '"').join("");
    return f.length ? l + ">" + f.map((n) => Array.isArray(n) ? s(n) : o(n)).join("") + "</" + a + ">" : l + "/>";
  }
  return Vt = { parse: t, p: t, traverse: e, t: e, stringify: s, s }, Vt;
}
ei();
const Gt = (t, e) => Math.max(0, Math.min(t.x + t.w, e.x + e.w) - Math.max(t.x, e.x)) * Math.max(0, Math.min(t.y + t.h, e.y + e.h) - Math.max(t.y, e.y)), ti = (t, e) => [...t].reduce((o, s) => o + (s.charCodeAt(0) > 255 ? 1 : 0.64), 0) * e;
function ni(t, e, o = 12) {
  const s = [], r = t.map((f) => ({ x: f.x, y: f.y, w: f.w, h: f.h }));
  for (const [f, i] of t.entries()) {
    if (!i.labels.length) continue;
    const l = Math.max(...i.labels.map((h) => ti(h.text, o))) + 4, n = i.labels.length * (o + 4), d = [];
    for (const h of [5, 14, 28, 48]) {
      const m = { x: i.x + (i.w - l) / 2, y: i.y - h - n, w: l, h: n }, S = { x: i.x + (i.w - l) / 2, y: i.y + i.h + h, w: l, h: n }, y = { x: i.x + i.w + h, y: i.y + (i.h - n) / 2, w: l, h: n }, x = { x: i.x - h - l, y: i.y + (i.h - n) / 2, w: l, h: n };
      d.push(...i.w > i.h ? [m, S, y, x] : [y, x, m, S]);
    }
    const g = (h) => e.reduce((m, S) => {
      const y = Math.min(S.a.x, S.b.x), x = Math.min(S.a.y, S.b.y), k = { x: y - 1, y: x - 1, w: Math.abs(S.a.x - S.b.x) + 2, h: Math.abs(S.a.y - S.b.y) + 2 };
      return m + Gt(h, k) * 2;
    }, 0);
    let p = null, u = 1 / 0;
    for (const [h, m] of d.entries()) {
      const S = r.reduce((y, x, k) => y + (k === f ? 0 : Gt(m, x)) * 500, 0) + s.reduce((y, x) => y + Gt(m, x) * 100, 0) + g(m) + h * 3;
      S < u && (u = S, p = m);
    }
    i.labels.forEach((h, m) => {
      h.x = p.x - i.x, h.y = p.y - i.y + o + m * (o + 4);
    }), s.push(p);
  }
  const a = [...r, ...s];
  return { x: Math.min(0, ...a.map((f) => f.x)), y: Math.min(0, ...a.map((f) => f.y)), right: Math.max(0, ...a.map((f) => f.x + f.w)), bottom: Math.max(0, ...a.map((f) => f.y + f.h)) };
}
const oi = (t) => {
  const e = t?.match(/translate\(([^, ]+)[, ]+([^ )]+)\)/);
  return e ? { x: +e[1], y: +e[2] } : { x: 0, y: 0 };
};
function ri(t, e = 12) {
  const o = [...t.children].filter((a) => a.localName === "g" && a.id.startsWith("cell_") && !a.hasAttribute("data-view-hidden")).map((a) => ({ ...oi(a.getAttribute("transform")), w: +a.getAttribute("s:width"), h: +a.getAttribute("s:height"), labels: [...a.children].filter((f) => f.localName === "text" && f.hasAttribute("data-layout-label") && !f.closest("[data-view-hidden]")).map((f) => ({ node: f, text: f.textContent })) }));
  for (const a of o) {
    const f = a.labels[0]?.node.parentElement.dataset.viewAnchor;
    if (!f) continue;
    const i = JSON.parse(f);
    a.origin = { x: a.x, y: a.y }, a.x += i.x - 16, a.y += i.y - 6, a.w = 32, a.h = 12;
  }
  const s = [...t.children].filter((a) => a.localName === "line" && a.hasAttribute("data-net") && !a.hasAttribute("data-view-hidden")).map((a) => ({ a: { x: +a.getAttribute("x1"), y: +a.getAttribute("y1") }, b: { x: +a.getAttribute("x2"), y: +a.getAttribute("y2") } })), r = ni(o, s, e);
  for (const a of o) for (const f of a.labels)
    f.node.setAttribute("x", f.x + (a.origin ? a.x - a.origin.x : 0)), f.node.setAttribute("y", f.y + (a.origin ? a.y - a.origin.y : 0)), f.node.setAttribute("text-anchor", "start"), f.node.setAttribute("pointer-events", "none");
  return t.dataset.labelBounds = JSON.stringify(r), r;
}
function ii(t) {
  const e = ["edit", "text"].map((d, g) => ({
    name: d,
    button: t(g ? "label-edit" : "interactive"),
    inner: t(d + "-tools-inner"),
    reveal: t(d + "-tools-reveal")
  })), [o, s] = e, r = [];
  for (const d of o.inner.querySelectorAll(':scope > [data-editor-mode]:not([data-editor-mode="route"],[data-editor-mode="erase"]),:scope > .spice-arrange-tools,:scope > #spice-wire-undo,:scope > #spice-wire-redo')) {
    const g = document.createComment("shared tool");
    d.before(g), r.push({ node: d, anchor: g });
  }
  let a = "";
  function f() {
    for (const d of e) d.reveal.style.width = a === d.name ? d.inner.scrollWidth + "px" : "0px";
  }
  function i(d) {
    a = d;
    for (const { node: g, anchor: p } of r) d === "text" ? s.inner.append(g) : p.after(g);
    for (const { button: g, reveal: p, name: u } of e) {
      const h = u === d;
      g.setAttribute("aria-pressed", String(h)), g.setAttribute("aria-expanded", String(h)), g.title = u === "text" ? h ? "Exit Text (T)" : "Text tools (T)" : h ? "Exit Edit" : "Edit schematic", g.setAttribute("aria-label", g.title), p.inert = !h, p.classList.toggle("is-open", h);
    }
    f();
  }
  const l = new ResizeObserver(f);
  for (const { inner: d } of e) l.observe(d);
  const n = o.button.parentElement;
  return n.addEventListener("wheel", (d) => {
    n.scrollWidth <= n.clientWidth || d.ctrlKey || !d.deltaY || (d.preventDefault(), n.scrollLeft += d.deltaY);
  }, { passive: !1 }), i(""), { mode: () => a, set: i, enabled: () => a === "edit" };
}
function si(t) {
  const e = t("diagnostics"), o = t("messages"), s = t("toggle-log");
  let r = 0, a = !0, f = !1;
  function i(h) {
    o.dataset.expanded = String(h), s.setAttribute("aria-expanded", String(h)), e.hidden = !h;
  }
  s.onclick = () => i(s.getAttribute("aria-expanded") !== "true");
  let l = [];
  const n = () => [e.clientWidth, e.clientHeight], d = () => n().some((h, m) => h !== l[m]);
  function g() {
    f || (f = !0, requestAnimationFrame(() => {
      a && (e.scrollTop = e.scrollHeight), l = n(), f = !1;
    }));
  }
  e.setAttribute("role", "log"), e.setAttribute("aria-live", "polite"), e.setAttribute("aria-relevant", "additions"), e.setAttribute("aria-label", "Schematic activity log"), e.tabIndex = 0, e.addEventListener("scroll", () => {
    if (d()) {
      l = n(), a && g();
      return;
    }
    f || (a = e.scrollHeight - e.scrollTop - e.clientHeight < 24);
  }), new ResizeObserver(() => {
    l = n(), a && g();
  }).observe(e);
  function u({ message: h, severity: m = "info", category: S = "Tools", line: y, source: x }) {
    if (!h) return;
    const k = a, C = /* @__PURE__ */ new Date(), I = document.createElement("li"), _ = document.createElement("time"), O = document.createElement("span"), R = document.createElement("strong");
    m = ["error", "warning", "info"].includes(m) ? m : "info", I.className = m, I.dataset.logSequence = String(++r), I.dataset.logCategory = S, I.dataset.logSeverity = m, _.dateTime = C.toISOString(), _.textContent = C.toLocaleTimeString([], { hour12: !1, hour: "2-digit", minute: "2-digit", second: "2-digit" }), _.title = _.dateTime, R.textContent = m.toUpperCase() + " · " + S + " ", O.append(R, document.createTextNode((x && x !== "input.cir" ? x + " · " : "") + (y ? "line " + y + " · " : "") + h)), I.append(_, O), e.append(I), t("message-count").textContent = r + " entries", m !== "info" && i(!0), k && g();
  }
  return { append: u };
}
const Ot = (t) => Math.round(Number(t) * 1e3) / 1e3, et = (t) => Ot(t.x) + "," + Ot(t.y), je = (t, e) => Math.abs(t - e) < 2e-3, wn = (t, e, o) => t >= Math.min(e, o) - 2e-3 && t <= Math.max(e, o) + 2e-3, ft = (t, e) => je(e.a.x, e.b.x) ? je(t.x, e.a.x) && wn(t.y, e.a.y, e.b.y) : je(t.y, e.a.y) && wn(t.x, e.a.x, e.b.x), xn = (t, e) => Math.abs(t.x - e.x) + Math.abs(t.y - e.y);
function Bn(t, e = [], o = [], { partial: s = !1, keepBreaks: r = !1 } = {}) {
  const a = /* @__PURE__ */ new Map(), f = /* @__PURE__ */ new Set(), i = /* @__PURE__ */ new Set(), l = (O) => {
    const R = { x: Ot(O.x), y: Ot(O.y) };
    return a.set(et(R), R), et(R);
  };
  for (const O of t)
    l(O.a), l(O.b);
  const n = e.map(l);
  for (const O of o)
    f.add(l(O.a)), f.add(l(O.b)), i.add([et(O.a), et(O.b)].sort().join("|"));
  for (let O = 0; O < t.length; O++) for (let R = O + 1; R < t.length; R++) {
    const E = t[O], v = t[R], V = je(E.a.x, E.b.x), X = je(v.a.x, v.b.x);
    if (V === X) continue;
    const q = V ? E : v, $ = V ? v : E, J = { x: q.a.x, y: $.a.y };
    ft(J, q) && ft(J, $) && l(J);
  }
  const d = /* @__PURE__ */ new Map();
  for (const O of t) {
    const R = [...a.values()].filter((E) => ft(E, O)).sort((E, v) => E.x - v.x || E.y - v.y);
    for (let E = 1; E < R.length; E++) {
      const v = et(R[E - 1]), V = et(R[E]);
      v !== V && d.set([v, V].sort().join("|"), { a: v, b: V, length: xn(R[E - 1], R[E]) });
    }
  }
  const g = new Map([...a.keys()].map((O) => [O, O])), p = (O) => {
    let R = O;
    for (; g.get(R) !== R; ) R = g.get(R);
    for (; O !== R; ) {
      const E = g.get(O);
      g.set(O, R), O = E;
    }
    return R;
  }, u = (O) => i.has([O.a, O.b].sort().join("|")) || o.some((R) => ft(a.get(O.a), R) && ft(a.get(O.b), R)), h = [...d.entries()].sort(([O, R], [E, v]) => Number(u(v)) - Number(u(R)) || R.length - v.length || O.localeCompare(E)), m = new Map([...a.keys()].map((O) => [O, /* @__PURE__ */ new Set()]));
  let S = 0;
  for (const [, O] of h) {
    const R = p(O.a), E = p(O.b);
    if (R === E) {
      S++;
      continue;
    }
    g.set(R, E), m.get(O.a).add(O.b), m.get(O.b).add(O.a);
  }
  if (!s && n.length > 1 && n.some((O) => p(O) !== p(n[0]))) throw Error("Geometric net cleanup found disconnected terminals.");
  const y = /* @__PURE__ */ new Set([...n, ...f]), x = [...m].filter(([O, R]) => R.size === 1 && !y.has(O)).map(([O]) => O);
  let k = 0;
  for (; x.length; ) {
    const O = x.pop();
    if (y.has(O) || m.get(O).size !== 1) continue;
    const R = [...m.get(O)][0];
    m.get(O).clear(), m.get(R).delete(O), k++, m.get(R).size === 1 && !y.has(R) && x.push(R);
  }
  for (const [O, R] of m) if (!r && R.size === 2 && !y.has(O)) {
    const [E, v] = [...R], V = a.get(E), X = a.get(O), q = a.get(v);
    (je(V.x, X.x) && je(X.x, q.x) || je(V.y, X.y) && je(X.y, q.y)) && (m.get(E).delete(O), m.get(v).delete(O), m.get(E).add(v), m.get(v).add(E), R.clear());
  }
  const C = [], I = /* @__PURE__ */ new Set();
  for (const [O, R] of m) for (const E of R) {
    const v = [O, E].sort().join("|");
    I.has(v) || (I.add(v), C.push({ a: a.get(O), b: a.get(E) }));
  }
  const _ = new Set(n);
  return { segments: C, junctions: [...m].filter(([O, R]) => R.size >= 3 || R.size >= 2 && _.has(O)).map(([O]) => a.get(O)), cyclesRemoved: S, leavesRemoved: k, wireLength: C.reduce((O, R) => O + xn(R.a, R.b), 0) };
}
const ai = "http://www.w3.org/2000/svg", pt = (t) => /(?:^|[_./-])(?:unused|n[./]?c|no[_-]?connect|unconnected|dnp)\d*(?:$|[_./-])/i.test(t || ""), Ge = (t, e) => t + "." + e, Pe = (t) => {
  t.setAttribute("data-view-hidden", ""), t.setAttribute("display", "none");
}, vn = (t, e, o) => {
  const s = document.createElementNS(ai, "path");
  return s.setAttribute("d", e), s.dataset.viewSymbol = o, s.setAttribute("stroke-width", "1.6"), t.append(s), s;
}, En = ["Off", "Transistors", "Names", "Values", "Pins"];
function li(t, e) {
  return e.classList.contains("ref") ? ["Q", "M", "J", "Z"].includes(t?.kind) ? 1 : 2 : e.hasAttribute("data-layout-label") && t && !t.synthetic ? 3 : 4;
}
function Sn(t) {
  return ["V", "I"].includes(t.kind) ? /\b(?:AC|SINE?|PULSE|PWL|EXP|SFFM|AM|TRNOISE|WAVEFILE|WAVE|RAND|NOISE)\b/i.test(t.value) ? "port" : "rail" : null;
}
function ci(t, { bulk: e, sources: o, unused: s }) {
  const r = /* @__PURE__ */ new Set(), a = /* @__PURE__ */ new Set(), f = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Set();
  if (e && o && s) return { parts: r, pins: a, replacements: f, affected: i };
  const l = new Set(t.components.flatMap((n) => [...n.controlSources || [], ...n.coupledInductors || []]));
  for (const n of t.components) for (const d of n.value.matchAll(/\bI[x]?\(([^)]+)\)/gi)) l.add(d[1]);
  for (const n of t.components) {
    const d = Object.entries(n.terminals), g = n.layoutLabel || n.name, p = pt(g) || /^[a-z](?:unused|nc|dnp)\d*$/i.test(g), u = d.length && d.every(([, h]) => h !== "0" && t.nodes[h].terminals.length === 1) && !l.has(n.name);
    !s && (p || u) && r.add(n.name), !o && Sn(n) && f.set(n.name, Sn(n));
    for (const [h, [m, S]] of d.entries()) {
      const y = n.block?.ports.find((O) => O.pin === m), x = t.nodes[S], k = n.kind === "A" && Cn[n.value.split(/\s+/)[0].toUpperCase()], C = pt(y?.name) || pt(y?.label) || pt(n.pinLabels?.[h]) || pt(x.displayName.split("/").at(-1)), I = y && !y.implicit && (x.terminals.length === 1 && S !== "0" || y.unused), _ = k && !Object.hasOwn(k, h + 1);
      (r.has(n.name) || !e && n.kind === "M" && m === "B" || !s && (I || _ || C) || f.has(n.name) && S === "0") && (a.add(Ge(n.name, m)), i.add(S));
    }
    !s && d.length && d.every(([h]) => a.has(Ge(n.name, h))) && r.add(n.name);
  }
  if (!e) for (const n of t.components) {
    if (!["V", "I", "PORT"].includes(n.kind) || l.has(n.name)) continue;
    const d = Object.values(n.terminals).filter((g) => g !== "0");
    if (!(!d.length || !d.every((g) => i.has(g) && t.nodes[g].terminals.every((p) => p.component === n.name || a.has(Ge(p.component, p.pin)))))) {
      r.add(n.name);
      for (const [g, p] of Object.entries(n.terminals))
        a.add(Ge(n.name, g)), i.add(p);
    }
  }
  return { parts: r, pins: a, replacements: f, affected: i };
}
function di(t, e, o, s, r, a) {
  for (const n of t.querySelectorAll("path,circle,rect,polygon,line,polyline")) n.hasAttribute("data-editor-body-hit") || Pe(n);
  const f = s.filter((n) => !r.pins.has(Ge(e.name, n.pin))), i = [];
  for (const n of f) {
    const d = n.x, g = n.y, p = a.nodes[e.terminals[n.pin]].displayName.split("/").at(-1);
    i.push((f.length > 1 ? n.pin + " " : "") + p), o === "rail" ? vn(t, "M" + (d - 16) + " " + g + "h32", o) : vn(t, "M0 0 L-6 -5 H-16 V5 H-6 Z", o).setAttribute("transform", "translate(" + d + " " + g + ") rotate(" + ({ NORTH: -90, SOUTH: 90, WEST: 180, EAST: 0 }[n.side] || 0) + ")");
  }
  const l = t.querySelector("text.ref");
  l && (l.textContent = i.join(" / ")), f.length === 1 && (t.dataset.viewAnchor = JSON.stringify(f[0]));
}
function ui(t, e, o, s) {
  if (!e.affected.size) return;
  const r = new Map([...t.querySelectorAll("[data-editor-wire]")].map((a) => [a.dataset.editorWire, a]));
  for (const a of e.affected) {
    const f = o.nodes[a], i = s.filter((p) => p.bit === f.bit && !e.pins.has(p.id)), l = [...t.children].filter((p) => p.dataset.net === a), n = l.filter((p) => p.localName === "line").map((p) => ({ a: { x: +p.getAttribute("x1"), y: +p.getAttribute("y1") }, b: { x: +p.getAttribute("x2"), y: +p.getAttribute("y2") }, e: p })), d = Bn(n, i, [], { partial: !0, keepBreaks: !0 });
    for (const p of l) p.localName === "circle" && !d.junctions.some((u) => u.x === +p.getAttribute("cx") && u.y === +p.getAttribute("cy")) && Pe(p);
    for (const p of n) {
      const u = r.get(p.e.dataset.segmentIndex), h = d.segments.filter((S) => Ce(S.a, p) && Ce(S.b, p)), m = (S) => Math.abs(S.a.x - S.b.x) + Math.abs(S.a.y - S.b.y);
      if (!(Math.abs(h.reduce((S, y) => S + m(y), 0) - m(p)) < 1e-3))
        for (const S of [p.e, u].filter(Boolean)) {
          for (const { a: y, b: x } of h) {
            const k = S.cloneNode(!0);
            k.dataset.viewSymbol = "branch", k.setAttribute("x1", y.x), k.setAttribute("y1", y.y), k.setAttribute("x2", x.x), k.setAttribute("y2", x.y), S.before(k);
          }
          Pe(S);
        }
    }
    const g = [...t.querySelectorAll("[data-air-net]")].filter((p) => +p.dataset.airNet === f.bit);
    if (g.length) {
      g.forEach(Pe);
      const p = new Lt({
        components: i.map((u) => ({ id: u.owner, ports: [u] })),
        segments: d.segments.map((u) => ({ ...u, bit: f.bit }))
      });
      for (const { a: u, b: h } of p.airwires()) {
        const m = g[0].cloneNode(!1);
        m.removeAttribute("display"), m.removeAttribute("data-view-hidden"), Object.assign(m.dataset, { viewSymbol: "flywire", fromPin: u.id || "", toPin: h.id || "", fromOwner: u.owner || "", toOwner: h.owner || "" }), m.setAttribute("x1", u.x), m.setAttribute("y1", u.y), m.setAttribute("x2", h.x), m.setAttribute("y2", h.y), g[0].parentNode.append(m);
      }
    }
    if (a === "0" && !i.some((p) => !p.decoration)) for (const p of i) p.decoration && (Pe(t.getElementById("cell_" + p.owner)), e.pins.add(p.id));
  }
}
function fi(t, e, o, s) {
  for (const n of t.querySelectorAll("[data-mos-arrow]"))
    n.dataset.originalArrow || (n.dataset.originalArrow = n.getAttribute("d")), n.setAttribute("d", o.bulk ? n.dataset.originalArrow : n.dataset.mosArrow === "p" ? "M38,70 H55 M46,66 L39,70 46,74" : "M38,70 H55 M47,66 L54,70 47,74");
  for (const n of t.querySelectorAll("[data-view-anchor]")) n.removeAttribute("data-view-anchor");
  for (const n of t.querySelectorAll("[data-view-symbol]")) n.remove();
  for (const n of t.querySelectorAll("[data-view-hidden]"))
    n.removeAttribute("display"), n.removeAttribute("data-view-hidden");
  for (const n of t.querySelectorAll("[data-source-ref]"))
    n.textContent = n.dataset.sourceRef, n.removeAttribute("data-source-ref");
  const r = new Map(e.components.map((n) => [n.name, n])), a = ci(e, o), f = [], i = new Set(s.filter((n) => n.hidden).map((n) => n.id)), l = t.querySelector("style");
  if (l && (l.textContent = l.textContent.replace(/font-family:[^;]+;/, "font-family:'" + o.font + "',Arial,sans-serif;").replace(/font-size:[\d.]+px/, "font-size:" + o.fontSize + "px").replace(/\.pin-label\s*\{font-size:[\d.]+px/, ".pin-label{font-size:" + Math.max(8, o.fontSize - 2) + "px")), a.affected.size || a.replacements.size) {
    for (const n of t.querySelectorAll('g[id^="cell_"]')) {
      const d = n.id.slice(5), g = r.get(d), p = [];
      a.parts.has(d) && Pe(n);
      for (const u of n.querySelectorAll("g")) {
        const h = u.getAttribute("s:pid");
        if (!h) continue;
        const m = Ge(d, h), S = e.nodes[g ? g.terminals[h] : "0"]?.bit, x = new DOMPoint(+u.getAttribute("s:x"), +u.getAttribute("s:y")).matrixTransform(n.getCTM().inverse().multiply(u.parentNode.getCTM())), k = x.matrixTransform(t.getCTM().inverse().multiply(n.getCTM()));
        f.push({ id: m, owner: d, pin: h, bit: S, x: Math.round(k.x * 1e3) / 1e3, y: Math.round(k.y * 1e3) / 1e3, decoration: !g });
        const C = +n.getAttribute("s:width"), I = +n.getAttribute("s:height");
        p.push({ pin: h, x: x.x, y: x.y, side: x.x < 0.01 ? "WEST" : x.x > C - 0.01 ? "EAST" : x.y < I / 2 ? "NORTH" : "SOUTH" }), a.pins.has(m) && Pe(u);
      }
      for (const u of n.querySelectorAll("[data-pin-lead],[data-grid-pin-label]"))
        a.pins.has(Ge(d, u.dataset.pinLead || u.dataset.gridPinLabel)) && Pe(u);
      if (a.replacements.has(d) && !a.parts.has(d)) {
        const u = n.querySelector("text.ref");
        u && (u.dataset.sourceRef = u.textContent), di(n, g, a.replacements.get(d), p, a, e);
      }
    }
    ui(t, a, e, f);
    for (const n of t.querySelectorAll("[data-editor-pin]")) a.pins.has(n.dataset.editorPin) && Pe(n);
  }
  for (const { node: n, owner: d, id: g } of Mt(t)) {
    const p = r.get(d);
    (i.has(g) || o.verbosity < li(p, n) || n.classList.contains("pin-label") && !n.hasAttribute("data-layout-label") && a.pins.has(Ge(d, n.textContent))) && Pe(n);
  }
}
const Nn = (t, e, o) => ({ ...t, x: e, y: o, ports: t.ports.map((s) => ({ ...s, x: s.x + e - t.x, y: s.y + o - t.y })) }), pi = (t, e) => Math.max(e.a.x, e.b.x) >= t.x && Math.min(e.a.x, e.b.x) <= t.x + t.width && Math.max(e.a.y, e.b.y) >= t.y && Math.min(e.a.y, e.b.y) <= t.y + t.height;
function hi(t, e, o, s, r) {
  const a = Ve(e, o), f = new Set(t.ports.map((d) => d.bit)), i = e.flatMap((d) => d.ports.filter((g) => f.has(g.bit))), l = (d, g) => {
    const p = Nn(t, d, g);
    return !a.some((u) => u.x <= d + t.width + r && u.x + u.width >= d - r && u.y <= g + t.height + r && u.y + u.height >= g - r) && !s.some((u) => pi(p, u)) && p.ports.every((u) => u.x % r === 0 && u.y % r === 0) ? p : null;
  };
  for (const d of [t, ...i.slice(0, 6)]) {
    const g = t.x + Math.round((d.x - t.x) / r) * r, p = t.y + Math.round((d.y - t.y) / r) * r;
    for (let u = 0; u <= 12; u++) for (const [h, m] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
      const S = l(g + h * u * r * 3, p + m * u * r * 3);
      if (S) return S;
    }
  }
  const n = Math.max(0, ...a.map((d) => d.x + d.width), ...s.map((d) => Math.max(d.a.x, d.b.x)));
  return Nn(t, t.x + Math.ceil((n + 16 - t.x) / r) * r, t.y);
}
function mi(t, e, o, s = 4) {
  const r = new Map(t.components.map((S) => [S.id, S])), a = [], f = [];
  for (const S of e.components) {
    const y = r.get(S.id), x = y && jn(y, S);
    x ? a.push(x) : f.push(S);
  }
  if (!a.some((S) => !S.decoration)) return null;
  const i = new Set(a.map((S) => S.id)), l = (t.manualGroups || []).map((S) => ({ ...S, members: S.members.filter((y) => i.has(y)) })).filter((S) => S.members.length >= 2), n = /* @__PURE__ */ new Map(), d = /* @__PURE__ */ new Set(), g = /* @__PURE__ */ new Map();
  for (const S of a) for (const y of S.ports) {
    const x = r.get(S.id).ports.find((k) => k.pin === y.pin);
    n.has(x.bit) || n.set(x.bit, /* @__PURE__ */ new Set()), n.get(x.bit).add(y.bit), g.has(y.bit) || g.set(y.bit, []), g.get(y.bit).push(y);
  }
  for (const S of t.components) if (!i.has(S.id)) for (const y of S.ports) d.add(y.bit);
  const p = /* @__PURE__ */ new Map();
  for (const [S, y] of n) {
    if (y.size !== 1) continue;
    const [x] = y;
    if (!d.has(S)) continue;
    const k = t.segments.filter((I) => I.bit === S), { segments: C } = Bn(k, g.get(x), [], { partial: !0, keepBreaks: !0 });
    p.set(S, C.map((I) => ({ ...I, bit: x })));
  }
  const u = t.segments.flatMap((S) => {
    const y = n.get(S.bit);
    if (y?.size !== 1) return [];
    if (p.has(S.bit)) {
      const x = p.get(S.bit);
      return p.set(S.bit, []), x;
    }
    return [{ ...S, bit: [...y][0] }];
  });
  for (const S of f) a.push(hi(S, a, l, u, s));
  const h = new Lt({ ...e, components: a, segments: u }, { step: s }), m = h.pins();
  return h.segments = h.segments.filter((S) => !m.some((y) => y.bit !== S.bit && Ce(y, S))), h.manualGroups = l, h.labelOverrides = (t.labelOverrides || []).filter((S) => i.has(S.owner) && o.has(S.id)), yt(e, h.snapshot(), s);
}
const _n = nt.filter.source, F = (t) => document.getElementById("spice-" + t), ve = F("app"), Ue = ii(F);
if (ve) {
  let a = function(c, { severity: N = "info", category: A = "Rendering" } = {}) {
    o.textContent = c, s.append({ message: c, severity: N, category: A });
  }, z = function() {
    const c = Z().verbosity;
    F("verbosity-value").textContent = c + " · " + En[c], F("verbosity").setAttribute("aria-valuetext", En[c]), F("verbosity-label").title = "0 Off · 1 Transistor names · 2 All component names · 3 Names and values · 4 All labels including pins";
  }, te = function() {
    const c = e.querySelector("svg");
    if (!c || !u || !p) return;
    n?.resetLabelDisplay();
    const N = Number(F("size").value);
    fi(c, u, { ...Z(), font: F("font").value, fontSize: N }, n?.labels() || []);
    const A = ri(c, N), M = n?.placeLabels() || A;
    c.dataset.labelBounds = JSON.stringify(M);
    const j = Math.min(I.x, M.x - 20), P = Math.min(I.y, M.y - 20);
    I = { x: j, y: P, w: Math.max(I.x + I.w, M.right + 20) - j, h: Math.max(I.y + I.h, M.bottom + 20) - P }, d && Fo(c, g, d), n?.refreshColors(), Et(c, G(), F("show-grid").checked, C);
    const U = c.cloneNode(!0);
    n?.cleanExport(U), U.setAttribute("width", I.w), U.setAttribute("height", I.h), U.setAttribute("viewBox", `${I.x} ${I.y} ${I.w} ${I.h}`), Et(U, G(), F("show-grid").checked, I), p = new XMLSerializer().serializeToString(U), F("source").value = p;
  }, Ee = function(c) {
    const N = F("example-info");
    if (N && (N.replaceChildren(), !!c && (N.append(document.createTextNode(c.description + " ")), c.url))) {
      const A = document.createElement("a");
      A.href = c.url, A.target = "_blank", A.rel = "noopener noreferrer", A.textContent = c.reference, N.append(A);
    }
  }, Re = function() {
    n.invalidate(), oe.setEnabled(!1), f = null, i = null, p = "", J(), Ee(Object.values(nt).find((c) => c.source === t.value)), o.textContent = "Input changed — generate to refresh the schematic.";
  }, Ke = function() {
    if (z(), !(!p || k)) {
      if (Ue.enabled() && !n.working()) {
        n.setMode("edit");
        return;
      }
      te(), n.refreshControls();
    }
  }, Fe = function() {
    !F("size").checkValidity() || !F("size").value || k || !p || (n.changeFont(D()), te());
  }, Ie = function(c) {
    for (const N of c) {
      const A = JSON.stringify([N.severity, N.line, N.message, N.source]);
      r.has(A) || (r.add(A), s.append({ ...N, category: "Parser / rendering" }));
    }
  }, Se = function() {
    !k && p && q.set(y, { ...C }), e.querySelector("svg")?.setAttribute("viewBox", `${C.x} ${C.y} ${C.w} ${C.h}`);
    const c = e.querySelector("svg");
    c && Et(c, G(), F("show-grid").checked, C), F("zoom-level").textContent = Math.round(I.w / C.w * 100) + "%";
  }, w = function(c, N = C.x + C.w / 2, A = C.y + C.h / 2) {
    if (!e.querySelector("svg")) return;
    const M = Math.max(0.05, Math.min(10, C.w * c / I.w)) * I.w / C.w;
    C = { x: N + (C.x - N) * M, y: A + (C.y - A) * M, w: C.w * M, h: C.h * M }, Se();
  }, L = function(c) {
    const N = new URLSearchParams();
    c && N.set("instance", c);
    const A = N.toString();
    location.hash.slice(1) === A ? (y = c, de()) : location.hash = A;
  }, T = function() {
    y = new URLSearchParams(location.hash.slice(1)).get("instance") || "";
  }, ne = function() {
    const c = !!(x && x !== y && h?.contexts[x]);
    F("selection-actions").hidden = !c, F("open-instance").href = "#" + new URLSearchParams({ instance: x });
  }, se = function() {
    F("breadcrumbs").replaceChildren();
    const c = (A, M) => {
      const j = document.createElement("button");
      j.type = "button", j.textContent = A, j.onclick = () => L(M), j.disabled = M === y, F("breadcrumbs").append(j);
    };
    if (c("Top", ""), y) {
      const A = h.contexts[y].path;
      for (let M = 0; M < A.length; M++) c(A[M], A.slice(0, M + 1).map(encodeURIComponent).join("/"));
    }
    F("instances").replaceChildren();
    const N = (A, M) => {
      for (const j of A.children) {
        const P = document.createElement("div");
        P.className = "spice-instance-row", P.style.setProperty("--depth", Math.min(M, 8)), P.dataset.instance = j.id;
        const U = document.createElement("a");
        U.href = "#" + new URLSearchParams({ instance: j.id }), U.textContent = j.name + " · " + j.definition, U.title = "Open " + j.id + " as its own sheet";
        const H = document.createElement("span");
        if (H.className = "spice-help", H.textContent = Object.entries(j.params).map(([K, W]) => K + "=" + W).join(" · "), P.append(U), H.textContent) {
          const K = document.createElement("details"), W = document.createElement("summary");
          W.textContent = "Parameters", K.append(W, H), P.append(K);
        }
        F("instances").append(P), N(j, M + 1);
      }
    };
    N(h.contexts[y], 0), F("hierarchy-panel").hidden = !h.contexts[y].children.length, F("focus-title").textContent = y ? y + " / " + h.contexts[y].definition : "Top-level schematic", ne();
  }, Ne = function(c) {
    let N = !1;
    const A = c.some((j) => j.kind === "netlist"), M = [];
    F("upload-choices").replaceChildren(), F("upload-error").textContent = "";
    for (const j of c) {
      const P = document.createElement("label"), U = document.createElement("span"), H = document.createElement("select");
      U.textContent = j.name, H.setAttribute("aria-label", "Role for " + j.name);
      for (const [W, re] of [["netlist", "Main netlist"], ["library", "Library / include"]]) {
        const Q = document.createElement("option");
        Q.value = W, Q.textContent = re, H.append(Q);
      }
      const K = !N && (j.kind === "netlist" || j.kind === "unknown" && !A);
      H.value = K ? "netlist" : "library", K && (N = !0), M.push(H), P.append(U, H), F("upload-choices").append(P);
    }
    return F("confirm-upload").onclick = () => {
      try {
        ln(c.map((j, P) => ({ ...j, kind: M[P].value }))), le.close("apply");
      } catch (j) {
        F("upload-error").textContent = j.message;
      }
    }, new Promise((j) => {
      le.returnValue = "cancel", le.addEventListener("close", () => j(le.returnValue === "apply" ? c.map((P, U) => ({ ...P, kind: M[U].value })) : null), { once: !0 }), le.showModal();
    });
  };
  Hr(ve), zo(ve);
  const t = F("input"), e = F("preview"), o = F("status"), s = si(F);
  let r = /* @__PURE__ */ new Set(), f = null, i = null, l = !1, n = null, d = null, g = [], p = "", u, h, m, S = "", y = "", x = "", k = !1, C = { x: 0, y: 0, w: 1, h: 1 }, I = { ...C }, _, O = !0, R = !1, E = !1, v = !1, V = {}, X = !1, q = /* @__PURE__ */ new Map(), $ = !1;
  try {
    V = JSON.parse(sessionStorage.getItem("spice-libraries-v3") || "{}");
  } catch {
  }
  ve.addEventListener("click", (c) => {
    k && c.target.closest('a[href^="#"]') && c.preventDefault();
  });
  const J = () => {
    F("generate").disabled = k || $ || X || !!n?.working(), F("upload").disabled = k || $ || X || l, F("download-project").disabled = F("open-download").disabled = F("copy").disabled = F("download").disabled = !p || k || $ || n?.working(), F("download-asc").disabled = F("download-asc-bundle").disabled = !p || !f || k || l || !n?.complete();
  }, D = () => ({ font: F("font").value, fontSize: Number(F("size").value), color: $t, gridSize: F("grid").checked && F("conventional").checked ? Ht : 0, detailed: O, conventional: F("conventional").checked }), G = () => u?.layout.report?.gridSize ? Number(F("grid-size").value) : 0, Z = () => ({ verbosity: Number(F("verbosity").value), bulk: F("show-bulk").checked, sources: F("show-sources").checked, unused: F("show-unused").checked });
  z();
  const oe = Qo(F, (c, N) => {
    d = c, g = N, te();
  });
  n = nr(e, F, { report: s.append, applyLayoutTemplate: ee, getNetColor: (c) => {
    const N = g.find((A) => A.bit === c);
    return N && d && (d.auto || d.manual.has(N.name)) ? d.color(N.name) : null;
  }, inspect: (c, N) => {
    const A = u?.components.find((M) => M.name === c);
    if (A)
      x = A.instanceId || "", F("selection").textContent = A.raw, ne();
    else if (N?.decoration) {
      x = "";
      const M = Object.values(u.nodes).find((j) => j.bit === N.ports[0]?.bit);
      F("selection").textContent = "Ground symbol · " + (M?.displayName || "0"), ne();
    }
  }, changed: (c, N, A) => {
    f = c, i = null, I = A;
    const M = e.querySelector("svg");
    if (M) {
      M.setAttribute("width", String(I.w)), M.setAttribute("height", String(I.h));
      const j = M.querySelector("#spice-layout-report");
      if (j) {
        const P = JSON.parse(j.textContent);
        P.manualWiring = N, P.verifiedTerminals = !N.unrouted, P.geometricConnectivityVerified = !N.unrouted, j.textContent = JSON.stringify(P);
      }
    }
    u && m && (F("json").value = JSON.stringify({ circuit: u, netlist: ze(u), hierarchy: m, interactive: { ...N, drawing: c } }, null, 2)), te(), J();
  } }), F("show-grid").onchange = te, F("grid-size").onchange = () => {
    te(), Se();
  };
  async function ee(c, N, A) {
    const M = h, j = t.value, P = D(), U = rr(M, c, N), H = n.snapshotSheets(), K = [], W = (Q) => JSON.stringify(Q) === JSON.stringify(P);
    async function re(Q) {
      const Y = ze(Q), ue = await ut(Y, P), xe = new DOMParser().parseFromString(ue.svg, "image/svg+xml").documentElement;
      for (const _e of Object.values(Q.nodes)) for (const ye of xe.querySelectorAll(".net_" + _e.bit)) ye.setAttribute("data-net", _e.name);
      return { drawing: St(xe, ue.drawing, Q, Y), svg: xe };
    }
    for (const Q of U.instances) {
      const Y = H.find((ke) => ke.scope === Q.source && W(ke.settings)), ue = H.find((ke) => ke.scope === Q.target && W(ke.settings)), xe = await re(Q.sourceCircuit), _e = await re(Q.targetCircuit), ye = Y?.snapshot || xe.drawing;
      yt(xe.drawing, ye, 4);
      const Ze = /* @__PURE__ */ new Map(), at = /* @__PURE__ */ new Map();
      for (const ke of _e.svg.querySelectorAll("text")) {
        if (ke.closest("defs")) continue;
        const ct = ke.closest('g[id^="cell_"]')?.id.slice(5) || "", Kt = Ze.get(ct) || 0;
        Ze.set(ct, Kt + 1), at.set(Tt(ct, Kt), ke.textContent);
      }
      const lt = ir(ye, _e.drawing, Q, { targetLabels: at, targetOverrides: ue?.snapshot.labelOverrides || [] });
      qt(_e.svg, lt.labelOverrides), K.push({ scope: Q.target, topology: Q.targetCircuit.topology.signature, settings: P, snapshot: lt, templateSource: Q.source });
    }
    if (!A() || h !== M || t.value !== j || !W(D())) throw Error("Layout template cancelled because the current circuit changed.");
    for (const Q of K) n.saveTemplateSheet(Q);
    s.append({ category: "Tools", message: "Layout template applied to " + K.length + " subcircuit page(s), including all nested instances." });
  }
  async function Te(c) {
    k || n.working() || c && !n.canEdit() && (F("grid").checked = !0, F("conventional").checked = !0, await de(), !n.canEdit()) || (Ue.set(c), n.setMode(c), J(), e.focus({ preventScroll: !0 }));
  }
  F("interactive").onclick = () => Te(Ue.enabled() ? "" : "edit"), F("label-edit").onclick = () => Te(Ue.mode() === "text" ? "" : "text"), ve.addEventListener("keydown", (c) => {
    c.key.toLowerCase() !== "t" || c.altKey || c.ctrlKey || c.metaKey || c.repeat || c.target.closest("input,select,textarea,dialog,[contenteditable=true]") || (c.preventDefault(), F("label-edit").click());
  }), F("group").onclick = () => {
    n.toggleGroup(), e.focus({ preventScroll: !0 });
  };
  const be = F("clear-wires-dialog");
  let De = null;
  F("flywire").onclick = () => {
    !n.canEdit() || n.working() || (De = { tree: h, focus: y }, be.showModal());
  }, F("cancel-clear-wires").onclick = () => be.close(), F("confirm-clear-wires").onclick = () => {
    const c = De;
    be.close(), !(c?.tree !== h || c?.focus !== y || !Ue.enabled() || n.working()) && (n.clear(), J());
  }, be.addEventListener("close", () => {
    De = null, F("flywire").focus({ preventScroll: !0 });
  }), ve.addEventListener("spice:workspacechange", () => {
    be.open && be.close();
  }), document.addEventListener("keydown", (c) => {
    be.open && !(c.altKey && c.key === "Escape") && (c.stopImmediatePropagation(), c.key === "Escape" && (c.preventDefault(), be.close()));
  }, { capture: !0 }), F("layout-brush").onclick = () => {
    n.toggleLayoutBrush(), e.focus({ preventScroll: !0 });
  }, F("auto-route").onclick = async () => {
    await n.autoRoute(), J();
  }, F("wire-undo").onclick = () => n.undo(), F("wire-redo").onclick = () => n.redo();
  for (const c of ve.querySelectorAll("[data-editor-mode]")) c.onclick = () => {
    n.chooseTool(c.dataset.editorMode), e.focus({ preventScroll: !0 });
  };
  for (const c of ve.querySelectorAll("[data-editor-arrange]")) c.onclick = () => {
    n.arrange(c.dataset.editorArrange), e.focus({ preventScroll: !0 });
  };
  oe.setEnabled(!1), t.value = _n;
  try {
    t.value = sessionStorage.getItem("spice-netlist-v2") || _n;
  } catch {
  }
  Ee(Object.values(nt).find((c) => c.source === t.value)), t.addEventListener("input", () => {
    R = !0, Re();
  });
  for (const c of ["conventional", "grid"]) F(c).addEventListener("input", () => {
    D().gridSize || (Ue.set(""), n.setMode("")), E = !0, Re();
  });
  for (const c of ["verbosity", "show-bulk", "show-sources", "show-unused"]) F(c).oninput = Ke;
  F("font").onchange = Fe, F("size").oninput = Fe, F("size").onchange = () => {
    F("size").value = Math.max(8, Math.min(24, Math.round(Number(F("size").value) || 12))), Fe();
  }, new ResizeObserver(() => {
    const c = e.querySelector("svg");
    c && Et(c, G(), F("show-grid").checked, C);
  }).observe(e), F("zoom-in").onclick = () => w(0.8), F("zoom-out").onclick = () => w(1.25), F("fit").onclick = () => {
    C = { ...I }, Se();
  };
  const b = (c) => {
    const N = e.querySelector("svg");
    return N ? new DOMPoint(c.clientX, c.clientY).matrixTransform(N.getScreenCTM().inverse()) : null;
  };
  e.addEventListener("wheel", (c) => {
    const N = b(c);
    N && (c.preventDefault(), w(c.deltaY > 0 ? 1.12 : 1 / 1.12, N.x, N.y));
  }, { passive: !1 }), e.addEventListener("pointerdown", (c) => {
    ![0, 1].includes(c.button) || !e.querySelector("svg") || (_ = { start: b(c), x: c.clientX, y: c.clientY, view: { ...C }, moved: !1 }, e.setPointerCapture(c.pointerId));
  }), e.addEventListener("pointermove", (c) => {
    if (!_) return;
    const N = b(c);
    Math.hypot(c.clientX - _.x, c.clientY - _.y) > 4 && (_.moved = !0), C.x += _.start.x - N.x, C.y += _.start.y - N.y, Se();
  }), e.addEventListener("pointerup", (c) => {
    if (!_) return;
    const N = _.moved;
    if (_ = null, e.hasPointerCapture(c.pointerId) && e.releasePointerCapture(c.pointerId), !N && !n?.labelEditing()) {
      const A = document.elementFromPoint(c.clientX, c.clientY)?.closest("[data-component]"), M = u?.components.find((j) => j.name === A?.dataset.component);
      M && (x = M.instanceId || "", F("selection").textContent = `${M.raw}
${Object.entries(M.terminals).map(([j, P]) => `${j} → ${P}`).join("   ")}`, M.kind === "X" ? L(M.instanceId) : ne());
    }
  }), window.addEventListener("hashchange", () => {
    if (k) {
      v = !0;
      return;
    }
    T(), x = "", de();
  }), e.addEventListener("pointercancel", () => {
    _ = null;
  }), e.addEventListener("keydown", (c) => {
    const N = c.target.closest("[data-instance]");
    if (N && !n?.layoutBrushActive() && !n?.labelEditing() && (c.key === "Enter" || c.key === " ")) {
      c.preventDefault(), x = N.dataset.instance, L(x);
      return;
    }
    c.key === "+" || c.key === "=" ? w(0.8) : c.key === "-" ? w(1.25) : c.key.toLowerCase() === "f" ? (C = { ...I }, Se()) : c.key.startsWith("Arrow") && (c.preventDefault(), C.x += ({ ArrowLeft: -0.08, ArrowRight: 0.08 }[c.key] || 0) * C.w, C.y += ({ ArrowUp: -0.08, ArrowDown: 0.08 }[c.key] || 0) * C.h, Se());
  });
  async function he(c) {
    const N = [], A = [];
    for (const M of n.snapshotSheets()) {
      const { scope: j, settings: P, snapshot: U } = M;
      if (!c.contexts[j]) {
        A.push(j);
        continue;
      }
      const H = We(c, { focus: j }), K = We(h, { focus: j }), W = ze(H), re = new Set(K.components.filter((ye) => !ye.synthetic).map((ye) => ye.name)), Q = H.components.filter((ye) => !ye.synthetic && re.has(ye.name)).length;
      if (!Q) {
        A.push(j);
        continue;
      }
      if (JSON.stringify(ze(K)) === JSON.stringify(W)) {
        N.push({ ...M, topology: H.topology.signature, ...M.templateSource && !c.contexts[M.templateSource] ? { templateSource: void 0 } : {} });
        continue;
      }
      (K.components.length !== H.components.length || Q < re.size) && A.push(j);
      const Y = await ut(W, P), ue = new DOMParser().parseFromString(Y.svg, "image/svg+xml").documentElement;
      for (const ye of Object.values(H.nodes)) for (const Ze of ue.querySelectorAll(".net_" + ye.bit)) Ze.setAttribute("data-net", ye.name);
      const xe = St(ue, Y.drawing, H, W), _e = mi(U, xe, new Set(Mt(ue).map((ye) => ye.id)), P.gridSize);
      if (!_e) {
        A.push(j);
        continue;
      }
      N.push({ scope: j, settings: P, topology: H.topology.signature, snapshot: _e }), s.append({ category: "Layout", message: (j || "Top") + " updated. Existing compatible placements and wiring retained. Use Auto-route for remaining flywires." });
    }
    for (const M of A) q.delete(M);
    n.restoreSheets(N);
  }
  async function de() {
    if (k) return;
    r = /* @__PURE__ */ new Set(), k = !0, n.invalidate(), oe.setEnabled(!1), f = null, i = null, p = "", J(), F("generate").disabled = !0, t.readOnly = !0, F("file").disabled = !0;
    for (const N of ve.querySelectorAll("[data-example], select, input[type=number], input[type=color], input[type=checkbox], #spice-instances button, #spice-breadcrumbs button")) N.disabled = !0;
    a(R ? "Updating schematic…" : "Preparing schematic…"), e.setAttribute("aria-busy", "true");
    let c = [];
    try {
      if (S !== t.value || !h || R) {
        const Q = tn(t.value, { files: V });
        if (c = [...Q.diagnostics], c.some((ue) => ue.severity === "error")) throw Error("Fix the parser errors below before generating.");
        const Y = kt(Q);
        S && h ? (await he(Y), Y.contexts[y] || (y = "", history.replaceState(null, "", location.pathname + location.search)), x = "") : T(), h = Y, m = Q, S = t.value;
        try {
          sessionStorage.setItem("spice-netlist-v2", t.value);
        } catch {
        }
      }
      if (c = [...m.diagnostics], Ie(c), c.some((Q) => Q.severity === "error")) throw Error("Fix the parser errors below before generating.");
      u = We(h, { focus: y });
      for (const Q of u.interfaceAliases) c.push({ severity: "info", message: `Instance boundary: ${Q.ports.join(" = ")} share parent node ${Q.node}. This connection belongs to the parent sheet only; local formal ports remain independent.` });
      const N = ze(u);
      D().conventional && c.push(...u.layout.diagnostics);
      const A = await ut(N, D()), M = new DOMParser().parseFromString(A.svg, "image/svg+xml");
      if (M.querySelector("parsererror")) throw Error("Renderer produced invalid SVG.");
      const j = M.documentElement, P = j.querySelector("#spice-layout-report");
      if (P) {
        u.layout.report = JSON.parse(P.textContent);
        const Q = u.layout.report;
        if (c.push({ severity: "info", message: `Layout: compact signal flow; ${Q.powerSourcesChecked} DC/ground symbols checked, ${Q.powerOrderViolations} DC order preference(s) unmet. ${Q.powerPass}. ${Q.classicRails ? "Fixed local voltage rails." : "Global voltage bands are a preference."}` }), Q.classicTemplateFallback && c.push({ severity: "info", message: "Some local branches could not use the classic template without crossing symbols; automatic layout was used." }), Q.groundPlacement && c.push({ severity: "info", message: `Ground: ${Q.groundPlacement}; ${Q.straightenedGroundDrops || 0} return-path simplification(s).` }), Q.explicitGroups && c.push({ severity: "info", message: `Layout comments: ${Q.explicitGroups} visual groups; nested row/column placement retained on expansion.` }), Q.classicRails && c.push({ severity: "info", message: `Transistor layout: local load/bias branches; ${Q.railCount} shared voltage rails.` }), Q.localClassicInstances?.length && c.push({ severity: "info", message: `${Q.localClassicInstances.length} expanded instance(s) retain independent transistor layouts.` }), Q.localClassicStages?.length && c.push({ severity: "info", message: `Classic transistor proximity active: ${Q.localClassicStages.join(", ")}.` }), Q.sharedClassicRails && c.push({ severity: "info", message: "Classic stages share voltage-ordered sheet rails; supplies do not follow stage-boundary signal routes." }), Q.mirroredTransistors?.length && c.push({ severity: "info", message: `Control-pin mirror choices: ${Q.mirroredTransistors.join(", ")}.` }), Q.recognizedMotifs?.length && c.push({ severity: "info", message: `Transistor structures: ${Q.recognizedMotifs.map((Y) => `${Y.kind} (${Y.members.join(", ")}; ${Y.confidence})`).join("; ")}.` }), Q.appliedMotifs?.length && c.push({ severity: "info", message: `Topology preferences applied to ${Q.appliedMotifs.length} local structure(s); ELK still determines placement and routing.` }), Q.subnetFirstFallback && c.push({ severity: "warning", message: "Subnet attachment kept the previous safe placement: " + Q.subnetFirstFallback }), Q.pairCompactionFallback && c.push({ severity: "warning", message: "Pair proximity kept the original regions: " + Q.pairCompactionFallback }), Q.compoundPairFallback && c.push({ severity: "warning", message: "Compound-pair placement fell back to proximity rules: " + Q.compoundPairFallback }), Q.pairConstraints?.length) {
          const Y = Q.pairConstraints.filter((ue) => ue.crossRegion && !ue.compacted).length;
          c.push({ severity: "info", message: `${Q.pairConstraints.length - Y} adjacent transistor pair(s); ${Y} cross-region mirror row constraint(s).` });
        }
        Q.netShortcuts && c.push({ severity: "info", message: `${Q.netShortcuts} safe straight net shortcut(s); ${Q.netWireSaved.toFixed(1)} units of redundant wire removed before SVG/ASC export.` }), Q.sharedRailFallback && c.push({ severity: "warning", message: `Shared rail layout uses an automatic fallback: ${Q.sharedRailFallback}.` });
        for (const Y of Q.localClassicFallbacks || []) Y.stage && c.push({ severity: "info", message: `Classic stage ${Y.stage} uses automatic layout: ${Y.reason || "No unobstructed local template"}.` });
        Q.geometricConnectivityVerified && c.push({ severity: "info", message: `Net geometry verified; ${Q.cyclesRemoved} same-net loop(s) and ${Q.leavesRemoved} unused wire branch(es) removed.` }), Ie(c);
      }
      if (j.localName !== "svg" || j.querySelector("script,foreignObject")) throw Error("Invalid schematic output.");
      const U = Number(j.getAttribute("width")), H = Number(j.getAttribute("height")), K = JSON.parse(j.getAttribute("data-label-bounds") || "null");
      I = { x: Math.min(-20, (K?.x ?? 0) - 20), y: Math.min(-20, (K?.y ?? 0) - 20) }, I.w = Math.max(U, K?.right || 0) + 20 - I.x, I.h = Math.max(H, K?.bottom || 0) + 20 - I.y, C = { ...I }, j.setAttribute("viewBox", `${I.x} ${I.y} ${I.w} ${I.h}`), j.setAttribute("width", String(I.w)), j.setAttribute("height", String(I.h)), j.setAttribute("role", "img"), j.setAttribute("aria-label", u.title || "SPICE schematic"), j.setAttribute("style", "background:white");
      for (const Q of u.components) {
        const Y = M.getElementById("cell_" + Q.name);
        if (!Y) throw Error("Renderer omitted component " + Q.name);
        Y.setAttribute("data-component", Q.name), Q.kind === "X" && (Y.setAttribute("data-instance", Q.instanceId), Y.setAttribute("role", "button"), Y.setAttribute("tabindex", "0"), Y.setAttribute("aria-label", "Open " + Q.name));
        const ue = M.createElementNS(j.namespaceURI, "title");
        ue.textContent = Q.raw + `
Resolved: ` + Q.value + `
` + Object.entries(Q.terminals).map(([xe, _e]) => xe + ": " + _e).join(", "), Y.prepend(ue);
      }
      for (const Q of Object.values(u.nodes))
        for (const Y of j.querySelectorAll(".net_" + Q.bit)) {
          Y.setAttribute("data-net", Q.name);
          const ue = M.createElementNS(j.namespaceURI, "title");
          ue.textContent = "Node " + Q.displayName, Y.append(ue);
        }
      const W = u.components.filter((Q) => Q.kind === "K").map((Q) => ({ name: Q.name, inductors: Q.coupledInductors, value: Q.value }));
      if (W.length) {
        const Q = M.createElementNS(j.namespaceURI, "metadata");
        Q.setAttribute("id", "spice-magnetic-couplings"), Q.textContent = JSON.stringify(W), j.append(Q);
        for (const Y of W) for (const ue of Y.inductors) {
          const xe = M.getElementById("cell_" + ue);
          if (!xe) continue;
          const _e = M.createElementNS(j.namespaceURI, "circle"), ye = [...xe.children].find((ke) => ke.getAttribute("s:pid") === "A"), Ze = ye?.getAttribute("s:position"), at = { left: [6, -8], right: [-6, -8], top: [-8, 6], bottom: [-8, -6] }[Ze] || [0, 0];
          for (const [ke, ct] of Object.entries({ cx: Number(ye?.getAttribute("s:x")) + at[0], cy: Number(ye?.getAttribute("s:y")) + at[1], r: 3, fill: D().color, stroke: "none", "data-coupling": Y.name })) _e.setAttribute(ke, String(ct));
          const lt = M.createElementNS(j.namespaceURI, "title");
          lt.textContent = Y.name + " · dotted terminal: " + Y.inductors.join(", "), _e.append(lt), xe.append(_e);
        }
      }
      f = A.drawing, p = new XMLSerializer().serializeToString(j), F("source").value = p, e.replaceChildren(document.importNode(j, !0)), Se();
      const re = c.filter((Q) => Q.severity === "warning").length;
      o.textContent = `${u.components.filter((Q) => !Q.synthetic).length} components · ${Object.keys(u.nodes).length} nodes · ${u.topology.leafCount} primitive devices verified${u.interfaceAliases.length ? " · Parent-connected ports: " + u.interfaceAliases.map((Q) => Q.ports.join(" = ")).join("; ") + "." : ""}${re ? " · Review " + re + " warning(s); drawing may be partial." : " · Schematic ready."}`, o.textContent += ` Layout rules v${bt}.`, u.layout.report?.gridVerified && (o.textContent += ` Grid ${u.layout.report.gridSize}.`), u.layout?.report?.powerOrderViolations && (o.textContent += ` Layout: ${u.layout.report.powerOrderViolations} DC ordering preference(s) unmet; see messages.`), u.layout?.report?.groundPlacement?.startsWith("ELK fallback") && (o.textContent += " Ground marker: routed fallback; no safe short attachment found."), s.append({ message: o.textContent, category: "Rendering", severity: re ? "warning" : "info" }), F("json").value = JSON.stringify({ circuit: u, netlist: N, hierarchy: m }, null, 2), D().gridSize || Ue.set(""), n.mount(e.querySelector("svg"), f, u, N, D(), { scope: y }), oe.setCircuit(u, t.value, R), n.stats().unrouted && (o.textContent += " " + n.stats().unrouted + " connection(s) pending. Use Auto-route or wire manually."), R = !1, E = !1, q.has(y) ? C = { ...q.get(y) } : (C = { ...I }, q.set(y, { ...C })), Se(), F("selection").textContent = "Click a component to inspect its original statement and pin connections.", se();
    } catch (N) {
      if (e.replaceChildren(), p = "", F("source").value = "", F("json").value = "", F("nets").replaceChildren(), F("selection").textContent = "", a(N.message, { severity: "error" }), !h)
        F("hierarchy-panel").hidden = !0, F("selection-actions").hidden = !0, F("breadcrumbs").replaceChildren();
      else if (!h.contexts[y]) {
        const A = document.createElement("button");
        A.type = "button", A.textContent = "Return to Top", A.onclick = () => L(""), F("breadcrumbs").replaceChildren(A);
      }
      oe.setEnabled(!1), N.diagnostics && (c = N.diagnostics), c.some((A) => A.severity === "error") || c.push({ severity: "error", line: 0, message: N.message }), Ie(c);
    } finally {
      k = !1, F("generate").disabled = !1, t.readOnly = !1, F("file").disabled = !1;
      for (const N of ve.querySelectorAll("[data-example], select, input[type=number], input[type=color], input[type=checkbox], #spice-instances button")) N.disabled = !1;
      h && h.contexts[y] && se(), oe.setEnabled(!!p), n.refreshControls(), e.setAttribute("aria-busy", "false"), J(), v && (v = !1, T(), queueMicrotask(de));
    }
  }
  F("generate").onclick = () => {
    if (!R && !E && p && t.value === S) {
      s.append({ category: "Rendering", message: "Up to date. Layout and manual wiring unchanged." });
      return;
    }
    return de();
  };
  for (const c of ve.querySelectorAll("[data-example]")) c.onclick = () => {
    const N = nt[c.dataset.example];
    t.value = N.source, Re(), n.clearSheets(), q.clear(), h = null, S = "", R = !1, y = "", history.replaceState(null, "", location.pathname + location.search), Ee(N), de();
  };
  const le = F("upload-dialog");
  F("cancel-upload").onclick = () => le.close("cancel"), le.addEventListener("cancel", (c) => {
    c.preventDefault(), le.close("cancel");
  }), ve.addEventListener("spice:workspacechange", () => {
    le.open && le.close("cancel");
  }), document.addEventListener("keydown", (c) => {
    le.open && !(c.altKey && c.key === "Escape") && (c.stopImmediatePropagation(), c.key === "Escape" && (c.preventDefault(), le.close("cancel")));
  }, { capture: !0 }), F("file").onchange = async (c) => {
    const N = [...c.target.files];
    if (N.length) {
      if (k || $ || X) {
        c.target.value = "";
        return;
      }
      X = !0, J();
      try {
        if (N.length > 64 || N.reduce((H, K) => H + K.size, 0) > Pn) throw Error("Upload exceeds 64 files or 32 MB.");
        const A = await Promise.all(N.map(async (H) => ({ name: H.webkitRelativePath || H.name, text: await Bo(H) }))), M = Uo(A, t.value), j = M.needsChoice ? await Ne(M.files) : M.files;
        if (!j) {
          s.append({ category: "Files", message: "Upload cancelled. Current work was kept." });
          return;
        }
        const P = ln(j);
        if (P.project) {
          await me(P.project.text);
          return;
        }
        const U = { ...V };
        for (const H of P.libraries) {
          for (const K of Object.keys(U)) st(K) === st(H.name) && delete U[K];
          Object.defineProperty(U, H.name, { value: H.text, enumerable: !0, configurable: !0, writable: !0 });
        }
        V = U;
        try {
          sessionStorage.setItem("spice-libraries-v3", JSON.stringify(V));
        } catch {
        }
        n.invalidate(), P.netlist && (n.clearSheets(), q.clear(), h = null, S = "", R = !1, t.value = P.netlist.text, Ee(Object.values(nt).find((H) => H.source === t.value)), y = "", x = "", history.replaceState(null, "", location.pathname + location.search)), P.netlist || (R = !0), s.append({ category: "Files", message: (P.netlist ? "Opened " + P.netlist.name + ". " : "") + P.libraries.length + " library file(s) loaded." }), await de();
      } catch (A) {
        a("File could not be opened: " + A.message, { severity: "error", category: "Files" });
      } finally {
        X = !1, c.target.value = "", J();
      }
    }
  };
  async function me(c) {
    $ = !0, J();
    const N = ve.inert;
    ve.inert = !0;
    try {
      const A = Dn(c), M = tn(A.source, { files: A.libraries });
      if (M.diagnostics.some((U) => U.severity === "error")) throw Error("Project netlist has parser errors. Current work was kept.");
      const j = kt(M);
      if (!j.contexts[A.focus]) throw Error("Saved sheet is not present in the netlist.");
      for (const U of A.sheets) {
        if (!j.contexts[U.scope]) throw Error("Unknown saved sheet: " + U.scope);
        if (U.templateSource && !j.contexts[U.templateSource]) throw Error("Unknown layout template source: " + U.templateSource);
        const H = We(j, { focus: U.scope });
        if (H.topology.signature !== U.topology) throw Error("Saved topology differs from the netlist: " + (U.scope || "Top"));
        const K = new Map(H.components.filter((Y) => Y.kind !== "K").map((Y) => [Y.name, Y]));
        for (const Y of U.snapshot.components) {
          if (Y.decoration) continue;
          const ue = K.get(Y.id);
          if (!ue || Y.ports.length !== Object.keys(ue.terminals).length || Y.ports.some((xe) => H.nodes[ue.terminals[xe.pin]]?.bit !== xe.bit)) throw Error("Saved pin connectivity differs from the netlist: " + Y.id);
          K.delete(Y.id);
        }
        if (K.size) throw Error("Saved sheet omits components.");
        a("Checking saved sheet " + (U.scope || "Top") + "…", { category: "Files" });
        const W = ze(H), re = await ut(W, U.settings), Q = new DOMParser().parseFromString(re.svg, "image/svg+xml").documentElement;
        for (const Y of Object.values(H.nodes)) for (const ue of Q.querySelectorAll(".net_" + Y.bit)) ue.setAttribute("data-net", Y.name);
        qt(Q, U.snapshot.labelOverrides), yt(St(Q, re.drawing, H, W), U.snapshot, U.settings.gridSize);
      }
      A.sheets.some((U) => U.scope === A.focus && JSON.stringify(U.settings) === JSON.stringify(A.settings)) || (a("Checking current sheet…", { category: "Files" }), await ut(ze(We(j, { focus: A.focus })), A.settings)), n.invalidate(), n.restoreSheets(A.sheets), q = new Map(A.sheets.filter((U) => U.view).map((U) => [U.scope, U.view])), q.set(A.focus, A.view), t.value = A.source, V = A.libraries, h = j, m = M, S = A.source, y = A.focus, x = "";
      for (const U of ["font", "size"]) F(U).value = U === "font" ? A.settings.font : A.settings.fontSize;
      O = A.settings.detailed, R = !1;
      const P = A.display || { verbosity: 4, bulk: !0, sources: !0, unused: !0 };
      F("verbosity").value = P.verbosity, z();
      for (const [U, H] of Object.entries({ "show-bulk": P.bulk, "show-sources": P.sources, "show-unused": P.unused, conventional: A.settings.conventional, grid: !!A.settings.gridSize, "show-grid": A.showGrid })) F(U).checked = H;
      Ue.set(A.labelEditing ? "text" : A.interactive ? "edit" : ""), F("grid-size").value = A.displayGridStep, history.replaceState(null, "", location.pathname + location.search + (y ? "#" + new URLSearchParams({ instance: y }) : "")), oe.restore(A.colors), Ee(Object.values(nt).find((U) => U.source === t.value));
      try {
        sessionStorage.setItem("spice-libraries-v3", JSON.stringify(V)), sessionStorage.setItem("spice-netlist-v2", t.value);
      } catch {
      }
      s.append({ category: "Files", message: Object.keys(V).length + " project library file(s) loaded." }), await de(), p && (o.textContent += " Project restored.", s.append({ message: "Project restored.", category: "Files" }));
    } finally {
      ve.inert = N, $ = !1, J();
    }
  }
  const pe = F("download-dialog");
  ve.addEventListener("spice:workspacechange", () => {
    pe.open && pe.close();
  }), F("open-download").onclick = () => {
    J(), pe.showModal();
  }, F("close-download").onclick = () => pe.close(), pe.addEventListener("click", (c) => {
    if (c.target !== pe) return;
    const N = pe.getBoundingClientRect();
    (c.clientX < N.left || c.clientX > N.right || c.clientY < N.top || c.clientY > N.bottom) && pe.close();
  }), document.addEventListener("keydown", (c) => {
    pe.open && !(c.altKey && c.key === "Escape") && (c.stopImmediatePropagation(), c.key === "Escape" && (c.preventDefault(), pe.close()));
  }, { capture: !0 }), F("upload").onclick = () => F("file").click(), F("download-project").onclick = () => {
    try {
      const c = n.snapshotSheets().filter((j) => h?.contexts[j.scope] && We(h, { focus: j.scope }).topology.signature === j.topology).map((j) => ({ ...j, ...q.has(j.scope) ? { view: q.get(j.scope) } : {} })), N = Jo({ source: t.value, libraries: V, settings: D(), display: Z(), displayGridStep: Number(F("grid-size").value), showGrid: F("show-grid").checked, interactive: Ue.enabled(), flywire: !1, labelEditing: n.labelEditing(), focus: y, view: { ...C }, colors: oe.snapshot(), sheets: c });
      pe.close();
      const A = URL.createObjectURL(new Blob([N], { type: "application/json;charset=utf-8" })), M = document.createElement("a");
      M.href = A, M.download = "spice-schematic.spiceproj", M.click(), setTimeout(() => URL.revokeObjectURL(A), 1e3), a("Project saved. Upload the .spiceproj file to resume editing.", { category: "Files" });
    } catch (c) {
      a("Project save failed: " + c.message, { severity: "error", category: "Files" });
    }
  }, F("download").onclick = () => {
    pe.close();
    const c = URL.createObjectURL(new Blob([p], { type: "image/svg+xml;charset=utf-8" })), N = document.createElement("a");
    N.href = c, N.download = "spice-schematic.svg", N.click(), setTimeout(() => URL.revokeObjectURL(c), 1e3), a("SVG downloaded.", { category: "Export" });
  };
  async function Ye(c) {
    const N = f;
    if (!(!N || k || l)) {
      l = !0, J(), a("Generating ASC from the selected layout and checking connections…", { category: "Export" });
      try {
        const { exportAsc: A } = await import("./asc-export-Csv5XxQR.js");
        if (f !== N) throw Error("Schematic changed. Generate again before exporting ASC.");
        i ||= A({ tree: h, circuit: u, drawing: N, source: t.value, libraries: V });
        const M = c ? i.zip : i.ascBytes, j = URL.createObjectURL(new Blob([M], { type: c ? "application/zip" : "application/octet-stream" })), P = document.createElement("a");
        P.href = j, P.download = c ? "spice-schematic-asc.zip" : "spice-schematic.asc", P.click(), setTimeout(() => URL.revokeObjectURL(j), 1e3), o.textContent = "ASC connections verified · " + i.manifest.audit.symbols + " symbols. " + (c ? "Extract all files together, then open spice-schematic.asc in LTspice." : "This ASC requires its generated .asy symbols. Download the ASC bundle and keep all files together."), i.manifest.warnings.length && (o.textContent += " " + i.manifest.warnings.join(" ")), s.append({ message: o.textContent, category: "Export", severity: i.manifest.warnings.length ? "warning" : "info" });
      } catch (A) {
        a("ASC export failed: " + A.message, { severity: "error", category: "Export" });
      } finally {
        l = !1, J();
      }
    }
  }
  F("download-asc").onclick = () => {
    pe.close(), Ye(!1);
  }, F("download-asc-bundle").onclick = () => {
    pe.close(), Ye(!0);
  }, F("copy").onclick = async () => {
    try {
      await navigator.clipboard.writeText(p), a("SVG source copied to clipboard.", { category: "Export" });
    } catch {
      F("source-details").open = !0, F("source").focus(), F("source").select(), a("Clipboard unavailable. SVG source selected — press Ctrl+C / ⌘C.", { severity: "warning", category: "Export" });
    }
  }, de();
}
export {
  Ft as b,
  kt as e,
  rt as l,
  _t as n,
  fo as p,
  Bn as s
};
