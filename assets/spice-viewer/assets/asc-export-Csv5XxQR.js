import { e as Ye, l as Z, n as pe, b as ue, p as ze, s as Xe } from "./ui-CkVfJfDU.js";
var Y = Uint8Array, X = Uint16Array, we = Int32Array, xe = new Y([
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  1,
  1,
  1,
  1,
  2,
  2,
  2,
  2,
  3,
  3,
  3,
  3,
  4,
  4,
  4,
  4,
  5,
  5,
  5,
  5,
  0,
  /* unused */
  0,
  0,
  /* impossible */
  0
]), ye = new Y([
  0,
  0,
  0,
  0,
  1,
  1,
  2,
  2,
  3,
  3,
  4,
  4,
  5,
  5,
  6,
  6,
  7,
  7,
  8,
  8,
  9,
  9,
  10,
  10,
  11,
  11,
  12,
  12,
  13,
  13,
  /* unused */
  0,
  0
]), Ee = new Y([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]), Te = function(e, n) {
  for (var t = new X(31), o = 0; o < 31; ++o)
    t[o] = n += 1 << e[o - 1];
  for (var s = new we(t[30]), o = 1; o < 30; ++o)
    for (var a = t[o]; a < t[o + 1]; ++a)
      s[a] = a - t[o] << 5 | o;
  return { b: t, r: s };
}, _e = Te(xe, 2), qe = _e.b, de = _e.r;
qe[28] = 258, de[258] = 28;
var Ge = Te(ye, 0), Se = Ge.r, ve = new X(32768);
for (var B = 0; B < 32768; ++B) {
  var G = (B & 43690) >> 1 | (B & 21845) << 1;
  G = (G & 52428) >> 2 | (G & 13107) << 2, G = (G & 61680) >> 4 | (G & 3855) << 4, ve[B] = ((G & 65280) >> 8 | (G & 255) << 8) >> 1;
}
var re = (function(e, n, t) {
  for (var o = e.length, s = 0, a = new X(n); s < o; ++s)
    e[s] && ++a[e[s] - 1];
  var c = new X(n);
  for (s = 1; s < n; ++s)
    c[s] = c[s - 1] + a[s - 1] << 1;
  var m;
  if (t) {
    m = new X(1 << n);
    var v = 15 - n;
    for (s = 0; s < o; ++s)
      if (e[s])
        for (var w = s << 4 | e[s], f = n - e[s], x = c[e[s] - 1]++ << f, M = x | (1 << f) - 1; x <= M; ++x)
          m[ve[x] >> v] = w;
  } else
    for (m = new X(o), s = 0; s < o; ++s)
      e[s] && (m[s] = ve[c[e[s] - 1]++] >> 15 - e[s]);
  return m;
}), H = new Y(288);
for (var B = 0; B < 144; ++B)
  H[B] = 8;
for (var B = 144; B < 256; ++B)
  H[B] = 9;
for (var B = 256; B < 280; ++B)
  H[B] = 7;
for (var B = 280; B < 288; ++B)
  H[B] = 8;
var se = new Y(32);
for (var B = 0; B < 32; ++B)
  se[B] = 5;
var Ke = /* @__PURE__ */ re(H, 9, 0), Je = /* @__PURE__ */ re(se, 5, 0), Re = function(e) {
  return (e + 7) / 8 | 0;
}, je = function(e, n, t) {
  return (t == null || t > e.length) && (t = e.length), new Y(e.subarray(n, t));
}, He = [
  "unexpected EOF",
  "invalid block type",
  "invalid length/literal",
  "invalid distance",
  "stream finished",
  "no stream handler",
  ,
  "no callback",
  "invalid UTF-8 data",
  "extra field too long",
  "date not in range 1980-2099",
  "filename too long",
  "stream finishing",
  "invalid zip data"
  // determined by unknown compression method
], le = function(e, n, t) {
  var o = new Error(n || He[e]);
  if (o.code = e, Error.captureStackTrace && Error.captureStackTrace(o, le), !t)
    throw o;
  return o;
}, q = function(e, n, t) {
  t <<= n & 7;
  var o = n / 8 | 0;
  e[o] |= t, e[o + 1] |= t >> 8;
}, ee = function(e, n, t) {
  t <<= n & 7;
  var o = n / 8 | 0;
  e[o] |= t, e[o + 1] |= t >> 8, e[o + 2] |= t >> 16;
}, he = function(e, n) {
  for (var t = [], o = 0; o < e.length; ++o)
    e[o] && t.push({ s: o, f: e[o] });
  var s = t.length, a = t.slice();
  if (!s)
    return { t: De, l: 0 };
  if (s == 1) {
    var c = new Y(t[0].s + 1);
    return c[t[0].s] = 1, { t: c, l: 1 };
  }
  t.sort(function(T, P) {
    return T.f - P.f;
  }), t.push({ s: -1, f: 25001 });
  var m = t[0], v = t[1], w = 0, f = 1, x = 2;
  for (t[0] = { s: -1, f: m.f + v.f, l: m, r: v }; f != s - 1; )
    m = t[t[w].f < t[x].f ? w++ : x++], v = t[w != f && t[w].f < t[x].f ? w++ : x++], t[f++] = { s: -1, f: m.f + v.f, l: m, r: v };
  for (var M = a[0].s, o = 1; o < s; ++o)
    a[o].s > M && (M = a[o].s);
  var i = new X(M + 1), p = me(t[f - 1], i, 0);
  if (p > n) {
    var o = 0, S = 0, k = p - n, j = 1 << k;
    for (a.sort(function(P, R) {
      return i[R.s] - i[P.s] || P.f - R.f;
    }); o < s; ++o) {
      var L = a[o].s;
      if (i[L] > n)
        S += j - (1 << p - i[L]), i[L] = n;
      else
        break;
    }
    for (S >>= k; S > 0; ) {
      var O = a[o].s;
      i[O] < n ? S -= 1 << n - i[O]++ - 1 : ++o;
    }
    for (; o >= 0 && S; --o) {
      var h = a[o].s;
      i[h] == n && (--i[h], ++S);
    }
    p = n;
  }
  return { t: new Y(i), l: p };
}, me = function(e, n, t) {
  return e.s == -1 ? Math.max(me(e.l, n, t + 1), me(e.r, n, t + 1)) : n[e.s] = t;
}, Ae = function(e) {
  for (var n = e.length; n && !e[--n]; )
    ;
  for (var t = new X(++n), o = 0, s = e[0], a = 1, c = function(v) {
    t[o++] = v;
  }, m = 1; m <= n; ++m)
    if (e[m] == s && m != n)
      ++a;
    else {
      if (!s && a > 2) {
        for (; a > 138; a -= 138)
          c(32754);
        a > 2 && (c(a > 10 ? a - 11 << 5 | 28690 : a - 3 << 5 | 12305), a = 0);
      } else if (a > 3) {
        for (c(s), --a; a > 6; a -= 6)
          c(8304);
        a > 2 && (c(a - 3 << 5 | 8208), a = 0);
      }
      for (; a--; )
        c(s);
      a = 1, s = e[m];
    }
  return { c: t.subarray(0, o), n };
}, ne = function(e, n) {
  for (var t = 0, o = 0; o < n.length; ++o)
    t += e[o] * n[o];
  return t;
}, Pe = function(e, n, t) {
  var o = t.length, s = Re(n + 2);
  e[s] = o & 255, e[s + 1] = o >> 8, e[s + 2] = e[s] ^ 255, e[s + 3] = e[s + 1] ^ 255;
  for (var a = 0; a < o; ++a)
    e[s + a + 4] = t[a];
  return (s + 4 + o) * 8;
}, Le = function(e, n, t, o, s, a, c, m, v, w, f) {
  q(n, f++, t), ++s[256];
  for (var x = he(s, 15), M = x.t, i = x.l, p = he(a, 15), S = p.t, k = p.l, j = Ae(M), L = j.c, O = j.n, h = Ae(S), T = h.c, P = h.n, R = new X(19), E = 0; E < L.length; ++E)
    ++R[L[E] & 31];
  for (var E = 0; E < T.length; ++E)
    ++R[T[E] & 31];
  for (var C = he(R, 7), V = C.t, z = C.l, W = 19; W > 4 && !V[Ee[W - 1]]; --W)
    ;
  var u = w + 5 << 3, y = ne(s, H) + ne(a, se) + c, _ = ne(s, M) + ne(a, S) + c + 14 + 3 * W + ne(R, V) + 2 * R[16] + 3 * R[17] + 7 * R[18];
  if (v >= 0 && u <= y && u <= _)
    return Pe(n, f, e.subarray(v, v + w));
  var D, r, l, d;
  if (q(n, f, 1 + (_ < y)), f += 2, _ < y) {
    D = re(M, i, 0), r = M, l = re(S, k, 0), d = S;
    var I = re(V, z, 0);
    q(n, f, O - 257), q(n, f + 5, P - 1), q(n, f + 10, W - 4), f += 14;
    for (var E = 0; E < W; ++E)
      q(n, f + 3 * E, V[Ee[E]]);
    f += 3 * W;
    for (var b = [L, T], N = 0; N < 2; ++N)
      for (var A = b[N], E = 0; E < A.length; ++E) {
        var g = A[E] & 31;
        q(n, f, I[g]), f += V[g], g > 15 && (q(n, f, A[E] >> 5 & 127), f += A[E] >> 12);
      }
  } else
    D = Ke, r = H, l = Je, d = se;
  for (var E = 0; E < m; ++E) {
    var $ = o[E];
    if ($ > 255) {
      var g = $ >> 18 & 31;
      ee(n, f, D[g + 257]), f += r[g + 257], g > 7 && (q(n, f, $ >> 23 & 31), f += xe[g]);
      var U = $ & 31;
      ee(n, f, l[U]), f += d[U], U > 3 && (ee(n, f, $ >> 5 & 8191), f += ye[U]);
    } else
      ee(n, f, D[$]), f += r[$];
  }
  return ee(n, f, D[256]), f + r[256];
}, Qe = /* @__PURE__ */ new we([65540, 131080, 131088, 131104, 262176, 1048704, 1048832, 2114560, 2117632]), De = /* @__PURE__ */ new Y(0), Ze = function(e, n, t, o, s, a) {
  var c = a.z || e.length, m = new Y(o + c + 5 * (1 + Math.ceil(c / 7e3)) + s), v = m.subarray(o, m.length - s), w = a.l, f = (a.r || 0) & 7;
  if (n) {
    f && (v[0] = a.r >> 3);
    for (var x = Qe[n - 1], M = x >> 13, i = x & 8191, p = (1 << t) - 1, S = a.p || new X(32768), k = a.h || new X(p + 1), j = Math.ceil(t / 3), L = 2 * j, O = function(ce) {
      return (e[ce] ^ e[ce + 1] << j ^ e[ce + 2] << L) & p;
    }, h = new we(25e3), T = new X(288), P = new X(32), R = 0, E = 0, C = a.i || 0, V = 0, z = a.w || 0, W = 0; C + 2 < c; ++C) {
      var u = O(C), y = C & 32767, _ = k[u];
      if (S[y] = _, k[u] = y, z <= C) {
        var D = c - C;
        if ((R > 7e3 || V > 24576) && (D > 423 || !w)) {
          f = Le(e, v, 0, h, T, P, E, V, W, C - W, f), V = R = E = 0, W = C;
          for (var r = 0; r < 286; ++r)
            T[r] = 0;
          for (var r = 0; r < 30; ++r)
            P[r] = 0;
        }
        var l = 2, d = 0, I = i, b = y - _ & 32767;
        if (D > 2 && u == O(C - b))
          for (var N = Math.min(M, D) - 1, A = Math.min(32767, C), g = Math.min(258, D); b <= A && --I && y != _; ) {
            if (e[C + l] == e[C + l - b]) {
              for (var $ = 0; $ < g && e[C + $] == e[C + $ - b]; ++$)
                ;
              if ($ > l) {
                if (l = $, d = b, $ > N)
                  break;
                for (var U = Math.min(b, $ - 2), K = 0, r = 0; r < U; ++r) {
                  var J = C - b + r & 32767, te = S[J], be = J - te & 32767;
                  be > K && (K = be, _ = J);
                }
              }
            }
            y = _, _ = S[y], b += y - _ & 32767;
          }
        if (d) {
          h[V++] = 268435456 | de[l] << 18 | Se[d];
          var Me = de[l] & 31, Ce = Se[d] & 31;
          E += xe[Me] + ye[Ce], ++T[257 + Me], ++P[Ce], z = C + l, ++R;
        } else
          h[V++] = e[C], ++T[e[C]];
      }
    }
    for (C = Math.max(C, z); C < c; ++C)
      h[V++] = e[C], ++T[e[C]];
    f = Le(e, v, w, h, T, P, E, V, W, C - W, f), w || (a.r = f & 7 | v[f / 8 | 0] << 3, f -= 7, a.h = k, a.p = S, a.i = C, a.w = z);
  } else {
    for (var C = a.w || 0; C < c + w; C += 65535) {
      var fe = C + 65535;
      fe >= c && (v[f / 8 | 0] = w, fe = c), f = Pe(v, f + 1, e.subarray(C, fe));
    }
    a.i = c;
  }
  return je(m, 0, o + Re(f) + s);
}, en = /* @__PURE__ */ (function() {
  for (var e = new Int32Array(256), n = 0; n < 256; ++n) {
    for (var t = n, o = 9; --o; )
      t = (t & 1 && -306674912) ^ t >>> 1;
    e[n] = t;
  }
  return e;
})(), nn = function() {
  var e = -1;
  return {
    p: function(n) {
      for (var t = e, o = 0; o < n.length; ++o)
        t = en[t & 255 ^ n[o]] ^ t >>> 8;
      e = t;
    },
    d: function() {
      return ~e;
    }
  };
}, rn = function(e, n, t, o, s) {
  if (!s && (s = { l: 1 }, n.dictionary)) {
    var a = n.dictionary.subarray(-32768), c = new Y(a.length + e.length);
    c.set(a), c.set(e, a.length), e = c, s.w = a.length;
  }
  return Ze(e, n.level == null ? 6 : n.level, n.mem == null ? s.l ? Math.ceil(Math.max(8, Math.min(13, Math.log(e.length))) * 1.5) : 20 : 12 + n.mem, t, o, s);
}, Be = function(e, n) {
  var t = {};
  for (var o in e)
    t[o] = e[o];
  for (var o in n)
    t[o] = n[o];
  return t;
}, F = function(e, n, t) {
  for (; t; ++n)
    e[n] = t, t >>>= 8;
};
function tn(e, n) {
  return rn(e, n || {}, 0, 0);
}
var Ue = function(e, n, t, o) {
  for (var s in e) {
    var a = e[s], c = n + s, m = o;
    Array.isArray(a) && (m = Be(o, a[1]), a = a[0]), a instanceof Y ? t[c] = [a, m] : (t[c += "/"] = [new Y(0), m], Ue(a, c, t, o));
  }
}, $e = typeof TextEncoder < "u" && /* @__PURE__ */ new TextEncoder(), on = typeof TextDecoder < "u" && /* @__PURE__ */ new TextDecoder(), an = 0;
try {
  on.decode(De, { stream: !0 }), an = 1;
} catch {
}
function Q(e, n) {
  var t;
  if ($e)
    return $e.encode(e);
  for (var o = e.length, s = new Y(e.length + (e.length >> 1)), a = 0, c = function(w) {
    s[a++] = w;
  }, t = 0; t < o; ++t) {
    if (a + 5 > s.length) {
      var m = new Y(a + 8 + (o - t << 1));
      m.set(s), s = m;
    }
    var v = e.charCodeAt(t);
    v < 128 || n ? c(v) : v < 2048 ? (c(192 | v >> 6), c(128 | v & 63)) : v > 55295 && v < 57344 ? (v = 65536 + (v & 1047552) | e.charCodeAt(++t) & 1023, c(240 | v >> 18), c(128 | v >> 12 & 63), c(128 | v >> 6 & 63), c(128 | v & 63)) : (c(224 | v >> 12), c(128 | v >> 6 & 63), c(128 | v & 63));
  }
  return je(s, 0, a);
}
var ge = function(e) {
  var n = 0;
  if (e)
    for (var t in e) {
      var o = e[t].length;
      o > 65535 && le(9), n += o + 4;
    }
  return n;
}, ke = function(e, n, t, o, s, a, c, m) {
  var v = o.length, w = t.extra, f = m && m.length, x = ge(w);
  F(e, n, c != null ? 33639248 : 67324752), n += 4, c != null && (e[n++] = 20, e[n++] = t.os), e[n] = 20, n += 2, e[n++] = t.flag << 1 | (a < 0 && 8), e[n++] = s && 8, e[n++] = t.compression & 255, e[n++] = t.compression >> 8;
  var M = new Date(t.mtime == null ? Date.now() : t.mtime), i = M.getFullYear() - 1980;
  if ((i < 0 || i > 119) && le(10), F(e, n, i << 25 | M.getMonth() + 1 << 21 | M.getDate() << 16 | M.getHours() << 11 | M.getMinutes() << 5 | M.getSeconds() >> 1), n += 4, a != -1 && (F(e, n, t.crc), F(e, n + 4, a < 0 ? -a - 2 : a), F(e, n + 8, t.size)), F(e, n + 12, v), F(e, n + 14, x), n += 16, c != null && (F(e, n, f), F(e, n + 6, t.attrs), F(e, n + 10, c), n += 14), e.set(o, n), n += v, x)
    for (var p in w) {
      var S = w[p], k = S.length;
      F(e, n, +p), F(e, n + 2, k), e.set(S, n + 4), n += 4 + k;
    }
  return f && (e.set(m, n), n += f), n;
}, sn = function(e, n, t, o, s) {
  F(e, n, 101010256), F(e, n + 8, t), F(e, n + 10, t), F(e, n + 12, o), F(e, n + 16, s);
};
function ln(e, n) {
  n || (n = {});
  var t = {}, o = [];
  Ue(e, "", t, n);
  var s = 0, a = 0;
  for (var c in t) {
    var m = t[c], v = m[0], w = m[1], f = w.level == 0 ? 0 : 8, x = Q(c), M = x.length, i = w.comment, p = i && Q(i), S = p && p.length, k = ge(w.extra);
    M > 65535 && le(11);
    var j = f ? tn(v, w) : v, L = j.length, O = nn();
    O.p(v), o.push(Be(w, {
      size: v.length,
      crc: O.d(),
      c: j,
      f: x,
      m: p,
      u: M != c.length || p && i.length != S,
      o: s,
      compression: f
    })), s += 30 + M + k + L, a += 76 + 2 * (M + k) + (S || 0) + L;
  }
  for (var h = new Y(a + 22), T = s, P = a - s, R = 0; R < o.length; ++R) {
    var x = o[R];
    ke(h, x.o, x, x.f, x.u, x.c.length);
    var E = 30 + x.f.length + ge(x.extra);
    h.set(x.c, x.o + E), ke(h, s, x, x.f, x.u, x.c.length, x.o, x.m), s += 16 + E + (x.m ? x.m.length : 0);
  }
  return sn(h, s, o.length, P, T), h;
}
const Ve = (e) => e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), oe = (e, n, t) => e.replace(new RegExp("(?<![\\w./%:$])" + Ve(n) + "(?![\\w./%:$])", "gi"), () => t);
function fn(e, n) {
  n.localScope && (e = Ye(e.ir, { isolate: n.focus }));
  const t = n.components.filter((r) => !r.synthetic), o = Z(e.root), s = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), c = t.filter((r) => r.kind === "X"), m = /* @__PURE__ */ new Set(), v = (r, l) => {
    let d = l.includes("/") ? r + "_" + l.replaceAll("/", "_") : l;
    d = d.replace(/[^a-z0-9_.$@&Ö]/gi, "_"), d.toUpperCase().startsWith(r) || (d = r + "_" + d);
    const I = d;
    let b = 1;
    for (; m.has(d.toLowerCase()); ) d = I + "_" + b++;
    return m.add(d.toLowerCase()), d;
  };
  o.forEach((r) => s.set(r.name, v(r.kind, r.name)));
  const w = new Map(c.map((r) => [r.name, v("X", r.name)])), f = new Map(c.map((r, l) => [r.name, "CV_BLOCK_" + l]));
  o.forEach((r) => a.set(r.name, ""));
  for (const r of c) for (const l of Z(e.contexts[r.instanceId])) a.set(l.name, r.name);
  const x = (r) => /^(?:[a-z_][\w.$-]*|\d+)$/i.test(r), M = new Set([...o.flatMap((r) => Object.values(r.terminals)), ...Object.keys(n.nodes)].filter(x).map((r) => r.toLowerCase())), i = /* @__PURE__ */ new Map([["0", "0"]]), p = /* @__PURE__ */ new Set(["0"]);
  let S = 1;
  const k = (r) => {
    if (!i.has(r)) {
      let l = r;
      if (!x(r) || p.has(r.toLowerCase()))
        do
          l = "N_cv" + S++;
        while (M.has(l.toLowerCase()) || p.has(l.toLowerCase()));
      i.set(r, l), p.add(l.toLowerCase());
    }
    return i.get(r);
  };
  for (const r of o) Object.values(r.terminals).forEach(k);
  Object.keys(n.nodes).forEach(k);
  const j = /* @__PURE__ */ new Map();
  for (const r of c) {
    const l = new Set(r.block.ports.map((d) => d.node));
    for (const d of Z(e.contexts[r.instanceId])) for (const I of Object.values(d.terminals)) !l.has(I) && I !== "0" && !e.ir.globals.some((b) => pe([], b) === I) && j.set(I, r.name);
  }
  const L = new Map(c.map((r) => [r.name, new Map(r.block.ports.map((l, d) => [l.node, "p" + d]).reverse())])), O = (r, l = "") => {
    if (r === "0") return "0";
    if (L.get(l)?.has(r)) return L.get(l).get(r);
    const d = j.get(r);
    if (l && d && d !== l) throw Error("ASC export: cross-block internal node probe requires expanding both instances: " + r);
    return d && d !== l ? w.get(d) + ":" + k(r) : k(r);
  }, h = (r, l = "") => {
    if (!s.has(r)) throw Error("ASC: unresolved device reference " + r);
    const d = a.get(r);
    if (l && d !== l) throw Error("ASC export: cross-block current probe requires expanding both instances: " + r);
    return d && d !== l ? w.get(d) + ":" + s.get(r) : s.get(r);
  }, T = /* @__PURE__ */ new Map();
  function P(r, l = {}) {
    const d = e.ir.scopes[r.scopeId];
    let I;
    if (!r.id) I = Object.fromEntries(Object.keys(r.params).map((b) => [b, b]));
    else {
      const b = e.contexts[r.path.slice(0, -1).map(encodeURIComponent).join("/")], N = e.ir.scopes[b.scopeId].instances.find((A) => A.name === r.path.at(-1));
      I = ze(l, d.defaults, d.parameters, N.parameters);
    }
    T.set(r.id, I), r.children.forEach((b) => P(b, I));
  }
  P(e.root);
  const R = (r, l) => {
    const d = r.ports.find((N) => N.name.toLowerCase() === l.toLowerCase());
    if (d) return d.node;
    const I = r.nodes[l.toLowerCase()];
    if (I) return I;
    if (e.ir.globals.includes(l.toLowerCase())) return pe([], l);
    const b = l.split(":");
    if (b.length > 1) {
      const N = b.pop(), A = [...r.path, ...b].map(encodeURIComponent).join("/"), g = e.contexts[A] || e.contexts[b.map(encodeURIComponent).join("/")];
      if (g) return R(g, N);
    }
    return pe(r.path, l);
  }, E = (r, l) => {
    const d = r.devices.find((b) => b.localName.toLowerCase() === l.toLowerCase());
    if (d) return d.name;
    const I = l.split(":");
    if (I.length > 1) {
      const b = I.pop(), N = [...r.path, ...I].map(encodeURIComponent).join("/"), g = (e.contexts[N] || e.contexts[I.map(encodeURIComponent).join("/")])?.devices.find(($) => $.localName.toLowerCase() === b.toLowerCase());
      if (g) return g.name;
    }
    throw Error("ASC: unsupported device reference " + l);
  }, C = new Map(Object.keys(n.models).map((r, l) => [r, "CV_MODEL_" + l]));
  function V(r, l) {
    const d = e.contexts[r.instanceId], I = e.ir.scopes[d.scopeId].devices.find((g) => g.name === r.localName), b = [], N = (g) => "__CV_PROBE_" + (b.push(g) - 1) + "__";
    let A = ue(I.value, T.get(d.id), (g) => N(O(R(d, g), l)), (g) => N(h(E(d, g), l)));
    if (I.model && (A = oe(A, I.model, C.get(r.model) || r.model)), A = A.replace(/\b(V|I[bcedgsx]?)\s*\(([^()]*)\)/gi, (g, $, U) => $ + "(" + U.split(",").map((K) => {
      const J = K.trim(), te = /^__CV_PROBE_(\d+)__$/.exec(J);
      return te ? b[+te[1]] : $.toLowerCase() === "v" ? O(R(d, J), l) : h(E(d, J), l);
    }).join(",") + ")"), (I.controlSources || []).forEach((g, $) => {
      A = oe(A, g, h(r.controlSources[$], l));
    }), r.kind === "@") for (const [g, $] of Object.entries(r.terminals)) ["REFNODE", "INTNODE"].includes(g) && (A = A.replace(new RegExp("\\b" + g + "\\s*=\\s*[^\\s]+", "i"), g.toLowerCase() + "=" + O($, l)));
    return A;
  }
  const z = /* @__PURE__ */ new Map(), W = e.ir.diagnostics.filter((r) => r.severity === "warning").map((r) => r.message);
  function u(r, l = "") {
    if (r.kind === "X") {
      const g = r.block.ports.map(($) => O($.node, l));
      return { ref: w.get(r.name), kind: "X", pins: r.block.ports.map(($) => $.pin), nodes: g, value: f.get(r.name), line: [w.get(r.name), ...g, f.get(r.name)].join(" ") };
    }
    const d = s.get(r.name), I = Object.entries(r.terminals);
    if (r.kind === "K") {
      const g = V(r, l).split(" · k=").at(-1), $ = [d, ...r.coupledInductors.map((U) => h(U, l)), g].join(" ");
      return { ref: d, kind: "K", pins: [], nodes: [], value: g, line: $, directive: !0 };
    }
    let b = V(r, l), N = I.map(([g]) => g), A = I.map(([, g]) => O(g, l));
    if (["E", "G"].includes(r.kind) && r.sourceMode === "POLY") {
      const g = /^POLY\(\d+\)\s*/i.exec(b);
      if (!g) throw Error("ASC: invalid POLY source " + r.name);
      b = g[0] + A.slice(2).join(" ") + " " + b.slice(g[0].length), N = N.slice(0, 2), A = A.slice(0, 2), W.push(r.name + ": POLY control nodes remain explicit in the editable Value expression.");
    }
    return r.kind === "@" && (N = N.slice(0, 2), A = A.slice(0, 2)), { ref: d, kind: r.kind, prefix: r.kind === "M" ? r.type.includes("pmos") ? "MP" : "MN" : r.kind, pins: N, nodes: A, electricalNodes: I.map(([, g]) => O(g, l)), value: b, line: [d, ...A, b].filter(Boolean).join(" ") };
  }
  t.forEach((r) => z.set(r.name, u(r)));
  const y = [], _ = [];
  for (const r of c) {
    y.push(".subckt " + f.get(r.name) + " " + r.block.ports.map((l, d) => "p" + d).join(" "));
    for (const l of Z(e.contexts[r.instanceId])) {
      const d = u(l, r.name);
      y.push(d.line), _.push({ original: l.name, scope: r.name, ...d });
    }
    y.push(".ends " + f.get(r.name));
  }
  for (const [r, l] of Object.entries(n.models)) {
    const d = e.contexts[l.instanceId], I = e.ir.scopes[d.scopeId], b = decodeURIComponent(r.split("/").at(-1)), N = I.models[b];
    let A = N ? ue(N.raw, T.get(d.id), (g) => O(R(d, g)), (g) => h(E(d, g))) : l.raw;
    A = A.replace(/^(\.model\s+)\S+/i, (g, $) => $ + C.get(r));
    for (const [g, $] of C) A = oe(A, g, $);
    if (l.baseModel) {
      const g = d.path.length ? d.path.map(encodeURIComponent).join("/") + "/" : "";
      A = A.replace(new RegExp("(AKO:)" + Ve(l.baseModel), "i"), ($, U) => U + (C.get(g + l.baseModel.toLowerCase()) || C.get(l.baseModel.toLowerCase()) || l.baseModel));
    }
    y.push(A);
  }
  const D = [];
  for (const r of Object.values(e.contexts))
    if (!(r.id && !Z(r).some((l) => a.has(l.name) && (t.some((d) => d.name === l.name) || c.some((d) => d.name === a.get(l.name))))))
      for (const l of e.ir.scopes[r.scopeId].directives) {
        if (n.localScope && !r.id && !/^\.(?:model|title|param|func|global|options?|tran|ac|op|step|temp)\b/i.test(l.text) || /^\.(?:model|param|global|title)\b/i.test(l.text) && r.id || /^\.(?:model|title)\b/i.test(l.text)) continue;
        if (r.id && !/^\.(?:func|ic|nodeset)\b/i.test(l.text)) throw Error("ASC export: local directive requires scope-preserving export (" + r.id + "): " + l.text);
        if (r.id && /^\.func\b/i.test(l.text)) throw Error("ASC export: local .func requires scope-preserving export (" + r.id + ").");
        const d = [], I = (N) => "__CV_PROBE_" + (d.push(N) - 1) + "__";
        let b = r.id ? ue(l.text, T.get(r.id), (N) => I(O(R(r, N))), (N) => I(h(E(r, N)))) : l.text;
        if (b = b.replace(/\b(V|I[bcedgsx]?)\s*\(([^()]*)\)/gi, (N, A, g) => A + "(" + g.split(",").map(($) => {
          const U = $.trim(), K = /^__CV_PROBE_(\d+)__$/.exec(U);
          if (K) return d[+K[1]];
          if (U === "*") return U;
          if (/[*?]/.test(U)) throw Error("ASC export: wildcard probe cannot be renamed reliably: " + U);
          return A.toLowerCase() === "v" ? O(R(r, U)) : h(E(r, U));
        }).join(",") + ")"), /^\.global\b/i.test(b) && (b = ".global " + b.split(/\s+/).slice(1).map((N) => O(R(r, N))).join(" ")), /^\.(?:dc|tf|noise|sens)\b/i.test(b)) for (const N of r.devices) b = oe(b, N.localName, h(N.name));
        D.push(b);
      }
  return { cards: z, library: y, directives: D, nodeNames: i, refs: s, expected: _, warnings: [...new Set(W)], node: O, blockRefs: w, definitions: f };
}
const ae = (e) => e.x + "," + e.y, cn = (e, n) => n.a.x === n.b.x ? e.x === n.a.x && e.y >= Math.min(n.a.y, n.b.y) && e.y <= Math.max(n.a.y, n.b.y) : e.y === n.a.y && e.x >= Math.min(n.a.x, n.b.x) && e.x <= Math.max(n.a.x, n.b.x);
function pn(e) {
  return new TextDecoder(e[0] === 255 && e[1] === 254 ? "utf-16le" : "windows-1252").decode(e);
}
function un(e, n) {
  const t = [], o = [], s = [], a = [];
  let c;
  for (const i of e.split(/\r?\n/)) {
    let p;
    if (p = /^WIRE (-?\d+) (-?\d+) (-?\d+) (-?\d+)$/.exec(i)) t.push({ a: { x: +p[1], y: +p[2] }, b: { x: +p[3], y: +p[4] } });
    else if (p = /^FLAG (-?\d+) (-?\d+) (\S+)$/.exec(i)) o.push({ x: +p[1], y: +p[2], name: p[3] });
    else if (p = /^SYMBOL (\S+) (-?\d+) (-?\d+) R0$/.exec(i))
      c = { symbol: p[1], x: +p[2], y: +p[3], pins: [], value: "", ref: "" }, s.push(c);
    else if (p = /^SYMATTR (InstName|Value) (.*)$/.exec(i)) {
      if (!c) throw Error("ASC attribute without symbol.");
      c[p[1] === "InstName" ? "ref" : "value"] = p[2];
    } else (p = /^TEXT -?\d+ -?\d+ \S+ \d+ !([\s\S]*)$/.exec(i)) && a.push(...p[1].split("\\n"));
  }
  for (const i of s) {
    const p = n[i.symbol + ".asy"];
    if (!p) throw Error("Missing ASC companion " + i.symbol + ".asy");
    let S;
    for (const k of pn(p).split(/\r?\n/)) {
      let j;
      (j = /^PIN (-?\d+) (-?\d+) /.exec(k)) ? (S = { x: i.x + +j[1], y: i.y + +j[2] }, i.pins.push(S)) : (j = /^PINATTR SpiceOrder (\d+)$/.exec(k)) ? S.order = +j[1] : (j = /^SYMATTR Prefix (\S+)$/.exec(k)) && (i.prefix = j[1]);
    }
    i.pins.sort((k, j) => k.order - j.order);
  }
  const m = /* @__PURE__ */ new Map();
  for (const i of [...t.flatMap((p) => [p.a, p.b]), ...o, ...s.flatMap((p) => p.pins)]) m.set(ae(i), i);
  const v = new Map([...m.keys()].map((i) => [i, i])), w = (i) => (v.get(i) !== i && v.set(i, w(v.get(i))), v.get(i)), f = (i, p) => {
    v.set(w(i), w(p));
  };
  for (const i of t) {
    if (i.a.x !== i.b.x && i.a.y !== i.b.y) throw Error("ASC contains a diagonal wire.");
    for (const [p, S] of m) cn(S, i) && f(ae(i.a), p);
  }
  const x = /* @__PURE__ */ new Map();
  for (const i of o) {
    const p = w(ae(i));
    if (x.has(p) && x.get(p).toLowerCase() !== i.name.toLowerCase()) throw Error("ASC has a short between " + x.get(p) + " and " + i.name);
    x.set(p, i.name);
  }
  for (const i of s) for (const p of i.pins)
    if (p.node = x.get(w(ae(p))), !p.node) throw Error("ASC has an unnamed/disconnected pin on " + i.ref);
  const M = s.map((i) => [i.ref, ...i.pins.map((p) => p.node), i.value].join(" "));
  return { symbols: s, wires: t, flags: o, directives: a, netlist: ["* Viewer ASC round trip", ...M, ...a, ".end"].join(`
`) };
}
function hn(e, n, t) {
  const o = un(e, n), s = t.components.filter((c) => !c.directive);
  if (o.symbols.length !== s.length) throw Error("ASC lost or duplicated symbols.");
  let a = 0;
  for (const c of s) {
    const m = o.symbols.find((v) => v.ref === c.ref);
    if (!m || m.value !== c.value || m.prefix !== (c.prefix || c.kind) || JSON.stringify(m.pins.map((v) => v.node)) !== JSON.stringify(c.nodes)) throw Error("ASC component/pin round-trip mismatch: " + c.id);
    a += m.pins.length;
  }
  for (const c of t.components.filter((m) => m.directive)) if (!o.directives.includes(c.line)) throw Error("ASC lost directive device " + c.id);
  return { verified: !0, symbols: s.length, directiveDevices: t.components.length - s.length, pins: a, wires: o.wires.length, namedNets: new Set(o.flags.map((c) => c.name)).size };
}
const dn = (e) => e.x + "," + e.y, Ie = (e) => Math.round(e * 1e3) / 1e3, We = new Map(Array.from({ length: 256 }, (e, n) => [new TextDecoder("windows-1252").decode(new Uint8Array([n])), n]));
function Ne(e) {
  const n = [];
  for (const t of e) {
    const o = We.get(t);
    if (o === void 0) throw Error("LTspice export cannot encode " + t + " (U+" + t.codePointAt(0).toString(16) + ") in Windows-1252.");
    n.push(o);
  }
  return new Uint8Array(n);
}
const Fe = (e) => [...String(e)].map((n) => We.has(n) ? n : n === "⏚" ? "GND" : "[U+" + n.codePointAt(0).toString(16) + "]").join(""), ie = (e) => String(e).replace(/[\r\n]/g, " ");
function Oe(e) {
  const n = [...new Set(e.map(Ie))].sort((s, a) => s - a), t = /* @__PURE__ */ new Map();
  let o = -1 / 0;
  for (const s of n) {
    const a = Math.max(o + 16, Math.round(s * 2 / 16) * 16 + 64);
    t.set(s, a), o = a;
  }
  return (s) => {
    const a = t.get(Ie(s));
    if (a === void 0) throw Error("Missing layout coordinate.");
    return a;
  };
}
function vn(e, n, t, o) {
  const s = o.x(e.x), a = o.y(e.y), c = o.x(e.x + e.width) - s, m = o.y(e.y + e.height) - a, v = e.ports.map((M) => ({ ...M, x: o.x(M.x) - s, y: o.y(M.y) - a })), w = ["Version 4", "SymbolType CELL"], f = (M, i) => w.push(`LINE Normal ${Math.round(M.x)} ${Math.round(M.y)} ${Math.round(i.x)} ${Math.round(i.y)}`), x = v.length === 2 && ["R", "C", "L", "D", "V", "I", "B"].includes(n.kind);
  if (x) {
    const M = ["D", "V", "I", "B"].includes(n.kind) ? [v.find((T) => T.pin === "+") || v[0], v.find((T) => T.pin === "-") || v[1]] : v, [i, p] = M, S = Math.abs(i.x - p.x) < 0.1, k = { x: (i.x + p.x) / 2, y: (i.y + p.y) / 2 }, j = Math.abs(S ? p.y - i.y : p.x - i.x), L = Math.min(32, j / 4), O = Math.sign(S ? p.y - i.y : p.x - i.x), h = (T, P) => S ? { x: k.x + P, y: k.y + T * O } : { x: k.x + T * O, y: k.y + P };
    if (f(i, h(-L, 0)), f(h(L, 0), p), n.kind === "C")
      f(h(-6, -20), h(-6, 20)), f(h(6, -20), h(6, 20)), f(h(-L, 0), h(-6, 0)), f(h(6, 0), h(L, 0));
    else if (n.kind === "R" || n.kind === "B" && /^\s*R\s*=/i.test(n.value)) {
      const T = [[-L, 0], [-L + 6, 0], [-L + 12, -12], [-L + 22, 12], [-L + 32, -12], [L - 6, 0], [L, 0]];
      for (let P = 1; P < T.length; P++) f(h(...T[P - 1]), h(...T[P]));
    } else if (n.kind === "L") {
      let T = h(-L, 0);
      for (let P = 0; P < 4; P++) for (let R = 1; R <= 8; R++) {
        const E = h(-L + (P + R / 8) * L / 2, 16 * Math.sin(R * Math.PI / 8));
        f(T, E), T = E;
      }
    } else n.kind === "D" ? (f(h(-L, 0), h(-12, 0)), f(h(12, 0), h(L, 0)), f(h(-12, -18), h(-12, 18)), f(h(-12, 18), h(12, 0)), f(h(12, 0), h(-12, -18)), f(h(12, -18), h(12, 18))) : (w.push(`CIRCLE Normal ${Math.round(k.x - 24)} ${Math.round(k.y - 24)} ${Math.round(k.x + 24)} ${Math.round(k.y + 24)}`), f(h(-L, 0), h(-24, 0)), f(h(24, 0), h(L, 0)), n.kind === "I" || n.kind === "B" && /^\s*(?:I|P)\s*=/i.test(n.value) ? (f(h(-12, 0), h(12, 0)), f(h(12, 0), h(4, -7)), f(h(12, 0), h(4, 7))) : (f(h(-12, -6), h(-12, 6)), f(h(-18, 0), h(-6, 0)), f(h(12, -6), h(12, 6))));
  } else {
    w.push(`RECTANGLE Normal 16 16 ${Math.max(32, c - 16)} ${Math.max(32, m - 16)}`);
    for (const i of v) {
      const p = { x: Math.max(16, Math.min(c - 16, i.x)), y: Math.max(16, Math.min(m - 16, i.y)) };
      f(i, p), w.push(`TEXT ${Math.round(p.x + 4)} ${Math.round(p.y + 4)} Left 1 ${ie(Fe(n.block?.ports.find((S) => S.pin === i.pin)?.label || n.pinLabels?.[Object.keys(n.terminals).indexOf(i.pin)] || i.pin))}`);
    }
  }
  x && Math.abs(v[0].x - v[1].x) < 0.1 ? w.push(`WINDOW 0 ${Math.round(v[0].x + 40)} 24 Left 2`, `WINDOW 3 ${Math.round(v[0].x + 40)} 56 Left 2`) : x ? w.push(`WINDOW 0 ${Math.round(c / 2)} 16 Center 2`, `WINDOW 3 ${Math.round(c / 2)} 40 Center 2`) : w.push("WINDOW 0 24 32 Left 2", "WINDOW 3 24 64 Left 2"), w.push("SYMATTR Prefix " + (t.prefix || t.kind));
  for (const [M, i] of t.pins.entries()) {
    const p = v.find((S) => S.pin === i);
    if (!p) throw Error("ASC symbol missing pin " + n.name + "." + i);
    w.push(`PIN ${p.x} ${p.y} NONE 0`, "PINATTR PinName " + ie(i), "PINATTR SpiceOrder " + (M + 1));
  }
  return w.join(`\r
`) + `\r
`;
}
function gn({ tree: e, circuit: n, drawing: t, source: o = "", libraries: s = {} }) {
  if (!t) throw Error("ASC export requires a conventional layout. Enable Circuit layout rules and generate again.");
  const a = fn(e, n), c = new Map(n.components.map((u) => [u.name, u]));
  if (t.components.length !== c.size || t.components.some((u) => !c.has(u.id) || u.ports.some((y) => n.nodes[c.get(u.id).terminals[y.pin]]?.bit !== y.bit))) throw Error("ASC: stale layout or mismatched pin/net mapping. Generate again.");
  const m = [], v = [], w = (u) => {
    m.push(u.x), v.push(u.y);
  };
  for (const u of t.components)
    w(u), w({ x: u.x + u.width, y: u.y + u.height }), u.ports.forEach(w);
  t.segments.forEach((u) => {
    w(u.a), w(u.b);
  });
  const f = { x: Oe(m), y: Oe(v) }, x = (u) => ({ x: f.x(u.x), y: f.y(u.y) }), M = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map();
  for (const u of t.components) for (const y of u.ports)
    i.has(y.bit) || i.set(y.bit, []), i.get(y.bit).push(y);
  for (const u of t.segments)
    M.has(u.bit) || M.set(u.bit, []), M.get(u.bit).push(u);
  const p = [];
  for (const [u, y] of i) {
    const _ = Xe(M.get(u) || [], y);
    for (const D of _.segments) p.push({ bit: u, a: x(D.a), b: x(D.b) });
  }
  const S = Math.max(...m.map(f.x)), k = Math.max(...v.map(f.y)), j = ["Version 4", `SHEET 1 ${S + 256} ${k + 512}`], L = /* @__PURE__ */ new Map(), O = {}, h = { version: 1, focus: n.focus, viewScope: n.localScope ? "subcircuit-local" : "top-level", interfaceBindings: n.interfaceBindings || [], interfaceAliases: n.interfaceAliases || [], topology: n.topology.signature, components: [], nodes: [], warnings: a.warnings }, T = (u, y) => {
    const _ = dn(u);
    if (L.has(_) && L.get(_) !== y) throw Error("ASC grid would short two nets at " + _);
    L.set(_, y);
  }, P = /* @__PURE__ */ new Set();
  for (const u of t.components) {
    const y = c.get(u.id);
    if (!y) throw Error("Layout snapshot no longer matches circuit.");
    for (const _ of u.ports) {
      const D = a.node(y.terminals[_.pin]);
      P.has(D) || (T(x(_), D), P.add(D));
    }
  }
  for (const u of p) j.push(`WIRE ${u.a.x} ${u.a.y} ${u.b.x} ${u.b.y}`);
  for (const [u, y] of L) j.push("FLAG " + u.replace(",", " ") + " " + y);
  let R = 0;
  const E = /* @__PURE__ */ new Map();
  for (const u of t.components) {
    const y = c.get(u.id);
    if (y.synthetic) continue;
    const _ = a.cards.get(y.name);
    if (_.directive) {
      j.push(`TEXT ${f.x(u.x)} ${f.y(u.y)} Left 2 !${ie(_.line)}`), h.components.push({ id: y.name, ..._, directive: !0 });
      continue;
    }
    const D = vn(u, y, _, f);
    let r = E.get(D);
    r || (r = "cv_symbol_" + R++, E.set(D, r), O[r + ".asy"] = Ne(D)), j.push(`SYMBOL ${r} ${f.x(u.x)} ${f.y(u.y)} R0`, "SYMATTR InstName " + _.ref, "SYMATTR Value " + ie(_.value)), h.components.push({ id: y.name, ..._, symbol: r, ports: u.ports.map((l) => ({ pin: l.pin, ...x(l), node: a.node(y.terminals[l.pin]) })) });
  }
  const C = [...a.directives, ...a.library];
  if (C.some((u) => u.includes("\\n"))) throw Error("ASC export: a literal backslash-n in directive text cannot be represented safely. Use forward slashes for file paths.");
  const V = [o, ...Object.values(s)].flatMap((u) => u.split(/\r?\n/).filter((y) => /^\s*\*/.test(y))).map((u) => Fe(u).replaceAll("\\", "/").replace(/^(\s*\*\s*)@layout\b/i, "$1source @layout"));
  (C.length || V.length) && j.push(`TEXT 64 ${k + 160} Left 2 !` + [...C, ...V].map((u) => u.replace(/\r?\n/g, "\\n")).join("\\n"));
  const z = j.join(`\r
`) + `\r
`;
  h.nodes = [...a.nodeNames].map(([u, y]) => ({ original: u, exported: y })), h.leaves = [...a.expected, ...n.components.filter((u) => !u.synthetic && u.kind !== "X").map((u) => ({ original: u.name, scope: "", ...a.cards.get(u.name) }))], h.blocks = [...a.blockRefs].map(([u, y]) => ({ original: u, ref: y, ltspiceRef: "X§" + y }));
  const W = hn(z, O, h);
  h.audit = W, O["spice-schematic.asc"] = Ne(z), O["manifest.json"] = Q(JSON.stringify(h, null, 2)), O["source.cir"] = Q(o);
  for (const [u, y] of Object.entries(s)) {
    const _ = u.replaceAll("\\", "/").split("/").filter((D) => D && D !== "." && D !== "..").join("/");
    _ && (O["source-libraries/" + _] = Q(y));
  }
  return O["README.txt"] = Q(`Extract ALL files into one folder, then open spice-schematic.asc in LTspice.
The .asy files are locally generated symbols and are required by the ASC.
Positions and routes reuse the selected viewer layout, mapped monotonically onto a 16-unit grid.
manifest.json contains original/exported names, values, ports and the connectivity audit.
Collapsed blocks contain bound per-instance netlist definitions; open the instance in the viewer to export its internal layout.
source.cir retains the input and vendor notices. source-libraries/ retains uploaded library texts.
Simulation behavior depends on LTspice model support; connectivity validation is not a simulation result.
` + a.warnings.join(`
`)), { asc: z, ascBytes: O["spice-schematic.asc"], zip: ln(O, { level: 6 }), files: O, manifest: h };
}
export {
  gn as exportAsc,
  Ne as ltspiceBytes
};
