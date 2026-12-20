/*! wud-queue-card 2.0.0 | MIT License */
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __decorateClass = (decorators, target, key, kind) => {
  var result = kind > 1 ? void 0 : kind ? __getOwnPropDesc(target, key) : target;
  for (var i5 = decorators.length - 1, decorator; i5 >= 0; i5--)
    if (decorator = decorators[i5])
      result = (kind ? decorator(target, key, result) : decorator(result)) || result;
  if (kind && result) __defProp(target, key, result);
  return result;
};

// node_modules/@lit/reactive-element/css-tag.js
var t = globalThis;
var e = t.ShadowRoot && (void 0 === t.ShadyCSS || t.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype;
var s = /* @__PURE__ */ Symbol();
var o = /* @__PURE__ */ new WeakMap();
var n = class {
  constructor(t4, e5, o6) {
    if (this._$cssResult$ = true, o6 !== s) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t4, this.t = e5;
  }
  get styleSheet() {
    let t4 = this.o;
    const s4 = this.t;
    if (e && void 0 === t4) {
      const e5 = void 0 !== s4 && 1 === s4.length;
      e5 && (t4 = o.get(s4)), void 0 === t4 && ((this.o = t4 = new CSSStyleSheet()).replaceSync(this.cssText), e5 && o.set(s4, t4));
    }
    return t4;
  }
  toString() {
    return this.cssText;
  }
};
var r = (t4) => new n("string" == typeof t4 ? t4 : t4 + "", void 0, s);
var i = (t4, ...e5) => {
  const o6 = 1 === t4.length ? t4[0] : e5.reduce((e6, s4, o7) => e6 + ((t5) => {
    if (true === t5._$cssResult$) return t5.cssText;
    if ("number" == typeof t5) return t5;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + t5 + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s4) + t4[o7 + 1], t4[0]);
  return new n(o6, t4, s);
};
var S = (s4, o6) => {
  if (e) s4.adoptedStyleSheets = o6.map((t4) => t4 instanceof CSSStyleSheet ? t4 : t4.styleSheet);
  else for (const e5 of o6) {
    const o7 = document.createElement("style"), n5 = t.litNonce;
    void 0 !== n5 && o7.setAttribute("nonce", n5), o7.textContent = e5.cssText, s4.appendChild(o7);
  }
};
var c = e ? (t4) => t4 : (t4) => t4 instanceof CSSStyleSheet ? ((t5) => {
  let e5 = "";
  for (const s4 of t5.cssRules) e5 += s4.cssText;
  return r(e5);
})(t4) : t4;

// node_modules/@lit/reactive-element/reactive-element.js
var { is: i2, defineProperty: e2, getOwnPropertyDescriptor: h, getOwnPropertyNames: r2, getOwnPropertySymbols: o2, getPrototypeOf: n2 } = Object;
var a = globalThis;
var c2 = a.trustedTypes;
var l = c2 ? c2.emptyScript : "";
var p = a.reactiveElementPolyfillSupport;
var d = (t4, s4) => t4;
var u = { toAttribute(t4, s4) {
  switch (s4) {
    case Boolean:
      t4 = t4 ? l : null;
      break;
    case Object:
    case Array:
      t4 = null == t4 ? t4 : JSON.stringify(t4);
  }
  return t4;
}, fromAttribute(t4, s4) {
  let i5 = t4;
  switch (s4) {
    case Boolean:
      i5 = null !== t4;
      break;
    case Number:
      i5 = null === t4 ? null : Number(t4);
      break;
    case Object:
    case Array:
      try {
        i5 = JSON.parse(t4);
      } catch (t5) {
        i5 = null;
      }
  }
  return i5;
} };
var f = (t4, s4) => !i2(t4, s4);
var b = { attribute: true, type: String, converter: u, reflect: false, useDefault: false, hasChanged: f };
Symbol.metadata ?? (Symbol.metadata = /* @__PURE__ */ Symbol("metadata")), a.litPropertyMetadata ?? (a.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
var y = class extends HTMLElement {
  static addInitializer(t4) {
    this._$Ei(), (this.l ?? (this.l = [])).push(t4);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t4, s4 = b) {
    if (s4.state && (s4.attribute = false), this._$Ei(), this.prototype.hasOwnProperty(t4) && ((s4 = Object.create(s4)).wrapped = true), this.elementProperties.set(t4, s4), !s4.noAccessor) {
      const i5 = /* @__PURE__ */ Symbol(), h3 = this.getPropertyDescriptor(t4, i5, s4);
      void 0 !== h3 && e2(this.prototype, t4, h3);
    }
  }
  static getPropertyDescriptor(t4, s4, i5) {
    const { get: e5, set: r6 } = h(this.prototype, t4) ?? { get() {
      return this[s4];
    }, set(t5) {
      this[s4] = t5;
    } };
    return { get: e5, set(s5) {
      const h3 = e5?.call(this);
      r6?.call(this, s5), this.requestUpdate(t4, h3, i5);
    }, configurable: true, enumerable: true };
  }
  static getPropertyOptions(t4) {
    return this.elementProperties.get(t4) ?? b;
  }
  static _$Ei() {
    if (this.hasOwnProperty(d("elementProperties"))) return;
    const t4 = n2(this);
    t4.finalize(), void 0 !== t4.l && (this.l = [...t4.l]), this.elementProperties = new Map(t4.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(d("finalized"))) return;
    if (this.finalized = true, this._$Ei(), this.hasOwnProperty(d("properties"))) {
      const t5 = this.properties, s4 = [...r2(t5), ...o2(t5)];
      for (const i5 of s4) this.createProperty(i5, t5[i5]);
    }
    const t4 = this[Symbol.metadata];
    if (null !== t4) {
      const s4 = litPropertyMetadata.get(t4);
      if (void 0 !== s4) for (const [t5, i5] of s4) this.elementProperties.set(t5, i5);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [t5, s4] of this.elementProperties) {
      const i5 = this._$Eu(t5, s4);
      void 0 !== i5 && this._$Eh.set(i5, t5);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(s4) {
    const i5 = [];
    if (Array.isArray(s4)) {
      const e5 = new Set(s4.flat(1 / 0).reverse());
      for (const s5 of e5) i5.unshift(c(s5));
    } else void 0 !== s4 && i5.push(c(s4));
    return i5;
  }
  static _$Eu(t4, s4) {
    const i5 = s4.attribute;
    return false === i5 ? void 0 : "string" == typeof i5 ? i5 : "string" == typeof t4 ? t4.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = false, this.hasUpdated = false, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    this._$ES = new Promise((t4) => this.enableUpdating = t4), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((t4) => t4(this));
  }
  addController(t4) {
    (this._$EO ?? (this._$EO = /* @__PURE__ */ new Set())).add(t4), void 0 !== this.renderRoot && this.isConnected && t4.hostConnected?.();
  }
  removeController(t4) {
    this._$EO?.delete(t4);
  }
  _$E_() {
    const t4 = /* @__PURE__ */ new Map(), s4 = this.constructor.elementProperties;
    for (const i5 of s4.keys()) this.hasOwnProperty(i5) && (t4.set(i5, this[i5]), delete this[i5]);
    t4.size > 0 && (this._$Ep = t4);
  }
  createRenderRoot() {
    const t4 = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return S(t4, this.constructor.elementStyles), t4;
  }
  connectedCallback() {
    this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this.enableUpdating(true), this._$EO?.forEach((t4) => t4.hostConnected?.());
  }
  enableUpdating(t4) {
  }
  disconnectedCallback() {
    this._$EO?.forEach((t4) => t4.hostDisconnected?.());
  }
  attributeChangedCallback(t4, s4, i5) {
    this._$AK(t4, i5);
  }
  _$ET(t4, s4) {
    const i5 = this.constructor.elementProperties.get(t4), e5 = this.constructor._$Eu(t4, i5);
    if (void 0 !== e5 && true === i5.reflect) {
      const h3 = (void 0 !== i5.converter?.toAttribute ? i5.converter : u).toAttribute(s4, i5.type);
      this._$Em = t4, null == h3 ? this.removeAttribute(e5) : this.setAttribute(e5, h3), this._$Em = null;
    }
  }
  _$AK(t4, s4) {
    const i5 = this.constructor, e5 = i5._$Eh.get(t4);
    if (void 0 !== e5 && this._$Em !== e5) {
      const t5 = i5.getPropertyOptions(e5), h3 = "function" == typeof t5.converter ? { fromAttribute: t5.converter } : void 0 !== t5.converter?.fromAttribute ? t5.converter : u;
      this._$Em = e5;
      const r6 = h3.fromAttribute(s4, t5.type);
      this[e5] = r6 ?? this._$Ej?.get(e5) ?? r6, this._$Em = null;
    }
  }
  requestUpdate(t4, s4, i5, e5 = false, h3) {
    if (void 0 !== t4) {
      const r6 = this.constructor;
      if (false === e5 && (h3 = this[t4]), i5 ?? (i5 = r6.getPropertyOptions(t4)), !((i5.hasChanged ?? f)(h3, s4) || i5.useDefault && i5.reflect && h3 === this._$Ej?.get(t4) && !this.hasAttribute(r6._$Eu(t4, i5)))) return;
      this.C(t4, s4, i5);
    }
    false === this.isUpdatePending && (this._$ES = this._$EP());
  }
  C(t4, s4, { useDefault: i5, reflect: e5, wrapped: h3 }, r6) {
    i5 && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(t4) && (this._$Ej.set(t4, r6 ?? s4 ?? this[t4]), true !== h3 || void 0 !== r6) || (this._$AL.has(t4) || (this.hasUpdated || i5 || (s4 = void 0), this._$AL.set(t4, s4)), true === e5 && this._$Em !== t4 && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(t4));
  }
  async _$EP() {
    this.isUpdatePending = true;
    try {
      await this._$ES;
    } catch (t5) {
      Promise.reject(t5);
    }
    const t4 = this.scheduleUpdate();
    return null != t4 && await t4, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this._$Ep) {
        for (const [t6, s5] of this._$Ep) this[t6] = s5;
        this._$Ep = void 0;
      }
      const t5 = this.constructor.elementProperties;
      if (t5.size > 0) for (const [s5, i5] of t5) {
        const { wrapped: t6 } = i5, e5 = this[s5];
        true !== t6 || this._$AL.has(s5) || void 0 === e5 || this.C(s5, void 0, i5, e5);
      }
    }
    let t4 = false;
    const s4 = this._$AL;
    try {
      t4 = this.shouldUpdate(s4), t4 ? (this.willUpdate(s4), this._$EO?.forEach((t5) => t5.hostUpdate?.()), this.update(s4)) : this._$EM();
    } catch (s5) {
      throw t4 = false, this._$EM(), s5;
    }
    t4 && this._$AE(s4);
  }
  willUpdate(t4) {
  }
  _$AE(t4) {
    this._$EO?.forEach((t5) => t5.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = true, this.firstUpdated(t4)), this.updated(t4);
  }
  _$EM() {
    this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = false;
  }
  get updateComplete() {
    return this.getUpdateComplete();
  }
  getUpdateComplete() {
    return this._$ES;
  }
  shouldUpdate(t4) {
    return true;
  }
  update(t4) {
    this._$Eq && (this._$Eq = this._$Eq.forEach((t5) => this._$ET(t5, this[t5]))), this._$EM();
  }
  updated(t4) {
  }
  firstUpdated(t4) {
  }
};
y.elementStyles = [], y.shadowRootOptions = { mode: "open" }, y[d("elementProperties")] = /* @__PURE__ */ new Map(), y[d("finalized")] = /* @__PURE__ */ new Map(), p?.({ ReactiveElement: y }), (a.reactiveElementVersions ?? (a.reactiveElementVersions = [])).push("2.1.2");

// node_modules/lit-html/lit-html.js
var t2 = globalThis;
var i3 = (t4) => t4;
var s2 = t2.trustedTypes;
var e3 = s2 ? s2.createPolicy("lit-html", { createHTML: (t4) => t4 }) : void 0;
var h2 = "$lit$";
var o3 = `lit$${Math.random().toFixed(9).slice(2)}$`;
var n3 = "?" + o3;
var r3 = `<${n3}>`;
var l2 = document;
var c3 = () => l2.createComment("");
var a2 = (t4) => null === t4 || "object" != typeof t4 && "function" != typeof t4;
var u2 = Array.isArray;
var d2 = (t4) => u2(t4) || "function" == typeof t4?.[Symbol.iterator];
var f2 = "[ 	\n\f\r]";
var v = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g;
var _ = /-->/g;
var m = />/g;
var p2 = RegExp(`>|${f2}(?:([^\\s"'>=/]+)(${f2}*=${f2}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g");
var g = /'/g;
var $ = /"/g;
var y2 = /^(?:script|style|textarea|title)$/i;
var x = (t4) => (i5, ...s4) => ({ _$litType$: t4, strings: i5, values: s4 });
var b2 = x(1);
var w = x(2);
var T = x(3);
var E = /* @__PURE__ */ Symbol.for("lit-noChange");
var A = /* @__PURE__ */ Symbol.for("lit-nothing");
var C = /* @__PURE__ */ new WeakMap();
var P = l2.createTreeWalker(l2, 129);
function V(t4, i5) {
  if (!u2(t4) || !t4.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return void 0 !== e3 ? e3.createHTML(i5) : i5;
}
var N = (t4, i5) => {
  const s4 = t4.length - 1, e5 = [];
  let n5, l3 = 2 === i5 ? "<svg>" : 3 === i5 ? "<math>" : "", c4 = v;
  for (let i6 = 0; i6 < s4; i6++) {
    const s5 = t4[i6];
    let a3, u3, d3 = -1, f3 = 0;
    for (; f3 < s5.length && (c4.lastIndex = f3, u3 = c4.exec(s5), null !== u3); ) f3 = c4.lastIndex, c4 === v ? "!--" === u3[1] ? c4 = _ : void 0 !== u3[1] ? c4 = m : void 0 !== u3[2] ? (y2.test(u3[2]) && (n5 = RegExp("</" + u3[2], "g")), c4 = p2) : void 0 !== u3[3] && (c4 = p2) : c4 === p2 ? ">" === u3[0] ? (c4 = n5 ?? v, d3 = -1) : void 0 === u3[1] ? d3 = -2 : (d3 = c4.lastIndex - u3[2].length, a3 = u3[1], c4 = void 0 === u3[3] ? p2 : '"' === u3[3] ? $ : g) : c4 === $ || c4 === g ? c4 = p2 : c4 === _ || c4 === m ? c4 = v : (c4 = p2, n5 = void 0);
    const x2 = c4 === p2 && t4[i6 + 1].startsWith("/>") ? " " : "";
    l3 += c4 === v ? s5 + r3 : d3 >= 0 ? (e5.push(a3), s5.slice(0, d3) + h2 + s5.slice(d3) + o3 + x2) : s5 + o3 + (-2 === d3 ? i6 : x2);
  }
  return [V(t4, l3 + (t4[s4] || "<?>") + (2 === i5 ? "</svg>" : 3 === i5 ? "</math>" : "")), e5];
};
var S2 = class _S {
  constructor({ strings: t4, _$litType$: i5 }, e5) {
    let r6;
    this.parts = [];
    let l3 = 0, a3 = 0;
    const u3 = t4.length - 1, d3 = this.parts, [f3, v2] = N(t4, i5);
    if (this.el = _S.createElement(f3, e5), P.currentNode = this.el.content, 2 === i5 || 3 === i5) {
      const t5 = this.el.content.firstChild;
      t5.replaceWith(...t5.childNodes);
    }
    for (; null !== (r6 = P.nextNode()) && d3.length < u3; ) {
      if (1 === r6.nodeType) {
        if (r6.hasAttributes()) for (const t5 of r6.getAttributeNames()) if (t5.endsWith(h2)) {
          const i6 = v2[a3++], s4 = r6.getAttribute(t5).split(o3), e6 = /([.?@])?(.*)/.exec(i6);
          d3.push({ type: 1, index: l3, name: e6[2], strings: s4, ctor: "." === e6[1] ? I : "?" === e6[1] ? L : "@" === e6[1] ? z : H }), r6.removeAttribute(t5);
        } else t5.startsWith(o3) && (d3.push({ type: 6, index: l3 }), r6.removeAttribute(t5));
        if (y2.test(r6.tagName)) {
          const t5 = r6.textContent.split(o3), i6 = t5.length - 1;
          if (i6 > 0) {
            r6.textContent = s2 ? s2.emptyScript : "";
            for (let s4 = 0; s4 < i6; s4++) r6.append(t5[s4], c3()), P.nextNode(), d3.push({ type: 2, index: ++l3 });
            r6.append(t5[i6], c3());
          }
        }
      } else if (8 === r6.nodeType) if (r6.data === n3) d3.push({ type: 2, index: l3 });
      else {
        let t5 = -1;
        for (; -1 !== (t5 = r6.data.indexOf(o3, t5 + 1)); ) d3.push({ type: 7, index: l3 }), t5 += o3.length - 1;
      }
      l3++;
    }
  }
  static createElement(t4, i5) {
    const s4 = l2.createElement("template");
    return s4.innerHTML = t4, s4;
  }
};
function M(t4, i5, s4 = t4, e5) {
  if (i5 === E) return i5;
  let h3 = void 0 !== e5 ? s4._$Co?.[e5] : s4._$Cl;
  const o6 = a2(i5) ? void 0 : i5._$litDirective$;
  return h3?.constructor !== o6 && (h3?._$AO?.(false), void 0 === o6 ? h3 = void 0 : (h3 = new o6(t4), h3._$AT(t4, s4, e5)), void 0 !== e5 ? (s4._$Co ?? (s4._$Co = []))[e5] = h3 : s4._$Cl = h3), void 0 !== h3 && (i5 = M(t4, h3._$AS(t4, i5.values), h3, e5)), i5;
}
var R = class {
  constructor(t4, i5) {
    this._$AV = [], this._$AN = void 0, this._$AD = t4, this._$AM = i5;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(t4) {
    const { el: { content: i5 }, parts: s4 } = this._$AD, e5 = (t4?.creationScope ?? l2).importNode(i5, true);
    P.currentNode = e5;
    let h3 = P.nextNode(), o6 = 0, n5 = 0, r6 = s4[0];
    for (; void 0 !== r6; ) {
      if (o6 === r6.index) {
        let i6;
        2 === r6.type ? i6 = new k(h3, h3.nextSibling, this, t4) : 1 === r6.type ? i6 = new r6.ctor(h3, r6.name, r6.strings, this, t4) : 6 === r6.type && (i6 = new Z(h3, this, t4)), this._$AV.push(i6), r6 = s4[++n5];
      }
      o6 !== r6?.index && (h3 = P.nextNode(), o6++);
    }
    return P.currentNode = l2, e5;
  }
  p(t4) {
    let i5 = 0;
    for (const s4 of this._$AV) void 0 !== s4 && (void 0 !== s4.strings ? (s4._$AI(t4, s4, i5), i5 += s4.strings.length - 2) : s4._$AI(t4[i5])), i5++;
  }
};
var k = class _k {
  get _$AU() {
    return this._$AM?._$AU ?? this._$Cv;
  }
  constructor(t4, i5, s4, e5) {
    this.type = 2, this._$AH = A, this._$AN = void 0, this._$AA = t4, this._$AB = i5, this._$AM = s4, this.options = e5, this._$Cv = e5?.isConnected ?? true;
  }
  get parentNode() {
    let t4 = this._$AA.parentNode;
    const i5 = this._$AM;
    return void 0 !== i5 && 11 === t4?.nodeType && (t4 = i5.parentNode), t4;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(t4, i5 = this) {
    t4 = M(this, t4, i5), a2(t4) ? t4 === A || null == t4 || "" === t4 ? (this._$AH !== A && this._$AR(), this._$AH = A) : t4 !== this._$AH && t4 !== E && this._(t4) : void 0 !== t4._$litType$ ? this.$(t4) : void 0 !== t4.nodeType ? this.T(t4) : d2(t4) ? this.k(t4) : this._(t4);
  }
  O(t4) {
    return this._$AA.parentNode.insertBefore(t4, this._$AB);
  }
  T(t4) {
    this._$AH !== t4 && (this._$AR(), this._$AH = this.O(t4));
  }
  _(t4) {
    this._$AH !== A && a2(this._$AH) ? this._$AA.nextSibling.data = t4 : this.T(l2.createTextNode(t4)), this._$AH = t4;
  }
  $(t4) {
    const { values: i5, _$litType$: s4 } = t4, e5 = "number" == typeof s4 ? this._$AC(t4) : (void 0 === s4.el && (s4.el = S2.createElement(V(s4.h, s4.h[0]), this.options)), s4);
    if (this._$AH?._$AD === e5) this._$AH.p(i5);
    else {
      const t5 = new R(e5, this), s5 = t5.u(this.options);
      t5.p(i5), this.T(s5), this._$AH = t5;
    }
  }
  _$AC(t4) {
    let i5 = C.get(t4.strings);
    return void 0 === i5 && C.set(t4.strings, i5 = new S2(t4)), i5;
  }
  k(t4) {
    u2(this._$AH) || (this._$AH = [], this._$AR());
    const i5 = this._$AH;
    let s4, e5 = 0;
    for (const h3 of t4) e5 === i5.length ? i5.push(s4 = new _k(this.O(c3()), this.O(c3()), this, this.options)) : s4 = i5[e5], s4._$AI(h3), e5++;
    e5 < i5.length && (this._$AR(s4 && s4._$AB.nextSibling, e5), i5.length = e5);
  }
  _$AR(t4 = this._$AA.nextSibling, s4) {
    for (this._$AP?.(false, true, s4); t4 !== this._$AB; ) {
      const s5 = i3(t4).nextSibling;
      i3(t4).remove(), t4 = s5;
    }
  }
  setConnected(t4) {
    void 0 === this._$AM && (this._$Cv = t4, this._$AP?.(t4));
  }
};
var H = class {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t4, i5, s4, e5, h3) {
    this.type = 1, this._$AH = A, this._$AN = void 0, this.element = t4, this.name = i5, this._$AM = e5, this.options = h3, s4.length > 2 || "" !== s4[0] || "" !== s4[1] ? (this._$AH = Array(s4.length - 1).fill(new String()), this.strings = s4) : this._$AH = A;
  }
  _$AI(t4, i5 = this, s4, e5) {
    const h3 = this.strings;
    let o6 = false;
    if (void 0 === h3) t4 = M(this, t4, i5, 0), o6 = !a2(t4) || t4 !== this._$AH && t4 !== E, o6 && (this._$AH = t4);
    else {
      const e6 = t4;
      let n5, r6;
      for (t4 = h3[0], n5 = 0; n5 < h3.length - 1; n5++) r6 = M(this, e6[s4 + n5], i5, n5), r6 === E && (r6 = this._$AH[n5]), o6 || (o6 = !a2(r6) || r6 !== this._$AH[n5]), r6 === A ? t4 = A : t4 !== A && (t4 += (r6 ?? "") + h3[n5 + 1]), this._$AH[n5] = r6;
    }
    o6 && !e5 && this.j(t4);
  }
  j(t4) {
    t4 === A ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t4 ?? "");
  }
};
var I = class extends H {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t4) {
    this.element[this.name] = t4 === A ? void 0 : t4;
  }
};
var L = class extends H {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t4) {
    this.element.toggleAttribute(this.name, !!t4 && t4 !== A);
  }
};
var z = class extends H {
  constructor(t4, i5, s4, e5, h3) {
    super(t4, i5, s4, e5, h3), this.type = 5;
  }
  _$AI(t4, i5 = this) {
    if ((t4 = M(this, t4, i5, 0) ?? A) === E) return;
    const s4 = this._$AH, e5 = t4 === A && s4 !== A || t4.capture !== s4.capture || t4.once !== s4.once || t4.passive !== s4.passive, h3 = t4 !== A && (s4 === A || e5);
    e5 && this.element.removeEventListener(this.name, this, s4), h3 && this.element.addEventListener(this.name, this, t4), this._$AH = t4;
  }
  handleEvent(t4) {
    "function" == typeof this._$AH ? this._$AH.call(this.options?.host ?? this.element, t4) : this._$AH.handleEvent(t4);
  }
};
var Z = class {
  constructor(t4, i5, s4) {
    this.element = t4, this.type = 6, this._$AN = void 0, this._$AM = i5, this.options = s4;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t4) {
    M(this, t4);
  }
};
var B = t2.litHtmlPolyfillSupport;
B?.(S2, k), (t2.litHtmlVersions ?? (t2.litHtmlVersions = [])).push("3.3.3");
var D = (t4, i5, s4) => {
  const e5 = s4?.renderBefore ?? i5;
  let h3 = e5._$litPart$;
  if (void 0 === h3) {
    const t5 = s4?.renderBefore ?? null;
    e5._$litPart$ = h3 = new k(i5.insertBefore(c3(), t5), t5, void 0, s4 ?? {});
  }
  return h3._$AI(t4), h3;
};

// node_modules/lit-element/lit-element.js
var s3 = globalThis;
var i4 = class extends y {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    var _a;
    const t4 = super.createRenderRoot();
    return (_a = this.renderOptions).renderBefore ?? (_a.renderBefore = t4.firstChild), t4;
  }
  update(t4) {
    const r6 = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t4), this._$Do = D(r6, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    super.connectedCallback(), this._$Do?.setConnected(true);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this._$Do?.setConnected(false);
  }
  render() {
    return E;
  }
};
i4._$litElement$ = true, i4["finalized"] = true, s3.litElementHydrateSupport?.({ LitElement: i4 });
var o4 = s3.litElementPolyfillSupport;
o4?.({ LitElement: i4 });
(s3.litElementVersions ?? (s3.litElementVersions = [])).push("4.2.2");

// node_modules/@lit/reactive-element/decorators/custom-element.js
var t3 = (t4) => (e5, o6) => {
  void 0 !== o6 ? o6.addInitializer(() => {
    customElements.define(t4, e5);
  }) : customElements.define(t4, e5);
};

// node_modules/@lit/reactive-element/decorators/property.js
var o5 = { attribute: true, type: String, converter: u, reflect: false, hasChanged: f };
var r4 = (t4 = o5, e5, r6) => {
  const { kind: n5, metadata: i5 } = r6;
  let s4 = globalThis.litPropertyMetadata.get(i5);
  if (void 0 === s4 && globalThis.litPropertyMetadata.set(i5, s4 = /* @__PURE__ */ new Map()), "setter" === n5 && ((t4 = Object.create(t4)).wrapped = true), s4.set(r6.name, t4), "accessor" === n5) {
    const { name: o6 } = r6;
    return { set(r7) {
      const n6 = e5.get.call(this);
      e5.set.call(this, r7), this.requestUpdate(o6, n6, t4, true, r7);
    }, init(e6) {
      return void 0 !== e6 && this.C(o6, void 0, t4, e6), e6;
    } };
  }
  if ("setter" === n5) {
    const { name: o6 } = r6;
    return function(r7) {
      const n6 = this[o6];
      e5.call(this, r7), this.requestUpdate(o6, n6, t4, true, r7);
    };
  }
  throw Error("Unsupported decorator location: " + n5);
};
function n4(t4) {
  return (e5, o6) => "object" == typeof o6 ? r4(t4, e5, o6) : ((t5, e6, o7) => {
    const r6 = e6.hasOwnProperty(o7);
    return e6.constructor.createProperty(o7, t5), r6 ? Object.getOwnPropertyDescriptor(e6, o7) : void 0;
  })(t4, e5, o6);
}

// node_modules/@lit/reactive-element/decorators/state.js
function r5(r6) {
  return n4({ ...r6, state: true, attribute: false });
}

// src/const.ts
var CARD_VERSION = "2.0.0";
var START_TIMEOUT = 6e4;
var VERSION_GRACE = 12e4;
var DONE_KEEP = 6e5;

// src/containers.ts
var WUD_IMAGE = /(^|\/)(getwud\/wud|fmartinou\/whats-up-docker)$/;
function isWud(entity) {
  return !!entity && entity.entity_id.startsWith("update.") && typeof entity.attributes.watcher === "string" && typeof entity.attributes.image_name === "string";
}
function isSelfUpdateHelper(entity) {
  return /-self-update-\d+$/.test(String(entity.attributes.name ?? ""));
}
var updateIds = /* @__PURE__ */ new WeakMap();
function updateEntities(hass) {
  const entities = hass.entities;
  if (!entities) {
    return { all: [], mqtt: [] };
  }
  let found = updateIds.get(entities);
  if (!found) {
    const all = Object.keys(entities).filter((id) => id.startsWith("update.")).sort();
    found = { all, mqtt: all.filter((id) => entities[id]?.platform === "mqtt") };
    updateIds.set(entities, found);
  }
  return found;
}
function wudEntities(hass, device) {
  return updateEntities(hass).all.filter(
    (id) => isWud(hass.states[id]) && !isSelfUpdateHelper(hass.states[id]) && (!device || hass.entities?.[id]?.device_id === device)
  );
}
function selectedEntities(hass, config) {
  const exclude = new Set(config.exclude ?? []);
  const ids = config.entities?.length ? config.entities : wudEntities(hass, config.device);
  return ids.filter((id) => {
    const entity = hass.states[id];
    return !exclude.has(id) && isWud(entity) && !isSelfUpdateHelper(entity);
  });
}
var isAway = (entity) => entity?.state === "unavailable" || entity?.state === "unknown";
function unshownEntities(hass, config, shown) {
  const unshown = [...new Set(config.entities ?? [])].filter((id) => {
    const entity = hass.states[id];
    return !shown.has(id) && !config.exclude?.includes(id) && !(entity && isSelfUpdateHelper(entity));
  });
  return { missing: unshown.filter((id) => !isAway(hass.states[id])), away: unshown.filter((id) => isAway(hass.states[id])) };
}
function mqttAway(hass) {
  const ids = updateEntities(hass).mqtt;
  return ids.length > 0 && ids.every((id) => isAway(hass.states[id]));
}
function text(value) {
  return typeof value === "string" ? value : "";
}
function containerOf(entity) {
  if (entity.state !== "on" && entity.state !== "off") {
    return void 0;
  }
  const a3 = entity.attributes;
  return {
    entity_id: entity.entity_id,
    watcher: text(a3.watcher),
    stack: text(a3.stack) || text(a3.labels_com_docker_compose_project),
    // A name given with WUD's own label wins; WUD's default display name is the container's, which
    // compose fills with the project and a number.
    name: text(a3.labels_wud_display_name) || text(a3.labels_com_docker_compose_service) || text(a3.display_name) || text(a3.name) || entity.entity_id,
    image: text(a3.image_name),
    installed: text(a3.installed_version),
    latest: text(a3.latest_version),
    pending: entity.state === "on",
    // WUD sets this while it installs. Home Assistant turns a percentage into true, and gives the number as
    // update_percentage. After WUD has replaced itself its entity keeps saying so, so only a container still without
    // its update counts.
    installing: entity.state === "on" && a3.in_progress === true,
    status: text(a3.status),
    created: text(a3.image_created)
  };
}
function byName(a3, b3) {
  return a3.name.localeCompare(b3.name);
}
function projectsOf(containers) {
  const watchers = new Set(containers.map((c4) => c4.watcher)).size > 1;
  const projects = /* @__PURE__ */ new Map();
  for (const container of containers) {
    const key = `${container.watcher}|${container.stack || `:${container.entity_id}`}`;
    projects.set(key, [...projects.get(key) ?? [], container]);
  }
  const result = [...projects.entries()].map(([key, members]) => {
    const host = watchers && members[0].watcher ? ` (${members[0].watcher})` : "";
    const name = (members[0].stack || members[0].name) + host;
    const images = /* @__PURE__ */ new Map();
    for (const container of members) {
      const image = `${container.image || container.entity_id}@${container.latest}`;
      images.set(image, [...images.get(image) ?? [], container]);
    }
    const single = images.size === 1;
    const units = [...images.entries()].map(([unitKey, list]) => {
      const sorted = [...list].sort(byName);
      const image = list[0].image || list[0].entity_id;
      return {
        key: `${key}/${unitKey}`,
        // A unit of several services is named after its project when it is all there is in it,
        // otherwise after its image.
        name: sorted.length === 1 ? sorted[0].name : single ? name : image.split("/").pop() ?? image,
        containers: sorted,
        pending: sorted.some((c4) => c4.pending),
        installing: sorted.some((c4) => c4.installing),
        wud: WUD_IMAGE.test(image)
      };
    });
    if (units.length === 1 && units[0].containers.length === 1) {
      units[0].name += host;
    }
    units.sort((a3, b3) => Number(a3.wud) - Number(b3.wud) || byName(a3, b3));
    return { key, name, units };
  });
  const hasWud = (project) => project.units.some((unit) => unit.wud);
  const shown = (project) => ({
    name: project.units.length === 1 ? project.units[0].name : project.name
  });
  return result.sort((a3, b3) => Number(hasWud(a3)) - Number(hasWud(b3)) || byName(shown(a3), shown(b3)));
}
function follow(unit, install, now) {
  const started = install.started || unit.installing;
  const ended = unit.installing ? void 0 : started ? install.ended ?? now : void 0;
  const next = { ...install, started, ended };
  if (unit.containers.every((c4) => c4.installed === install.targets[c4.entity_id])) {
    return { install: { ...next, ended: install.ended ?? ended ?? now }, status: "done" };
  }
  if (install.error !== void 0) {
    return { install: next, status: "failed", reason: "service" };
  }
  if (unit.installing) {
    return { install: next, status: "running" };
  }
  if (started) {
    return now - (ended ?? now) > VERSION_GRACE ? { install: next, status: "failed", reason: "version" } : { install: next, status: "running" };
  }
  return now - install.at > START_TIMEOUT ? { install: next, status: "failed", reason: "start" } : { install: next, status: "running" };
}
function servicesDone(unit, install) {
  return install ? unit.containers.filter((c4) => c4.installed === install.targets[c4.entity_id]).length : 0;
}
var queueIds = /* @__PURE__ */ new WeakMap();
function queueEntityId(hass) {
  const entities = hass.entities;
  if (!entities) {
    return void 0;
  }
  if (!queueIds.has(entities)) {
    queueIds.set(
      entities,
      Object.keys(entities).find((id) => id.startsWith("sensor.") && entities[id]?.platform === "wud_queue")
    );
  }
  return queueIds.get(entities);
}
function queueOf(hass) {
  const id = queueEntityId(hass);
  const state = id && hass.states[id];
  if (!state || !Array.isArray(state.attributes.items)) {
    return void 0;
  }
  return {
    state: state.state,
    stopping: state.attributes.stopping === true,
    items: state.attributes.items
  };
}
function followQueue(unit, queue) {
  const ids = new Set(unit.containers.map((c4) => c4.entity_id));
  const item = [...queue.items].reverse().find((i5) => i5.entities.some((e5) => ids.has(e5.entity_id)));
  if (!item) {
    return void 0;
  }
  const versions = new Map(item.entities.map((e5) => [e5.entity_id, e5]));
  const install = {
    at: 0,
    from: Object.fromEntries(unit.containers.map((c4) => [c4.entity_id, versions.get(c4.entity_id)?.from ?? c4.installed])),
    targets: Object.fromEntries(unit.containers.map((c4) => [c4.entity_id, versions.get(c4.entity_id)?.to ?? c4.installed])),
    started: true
  };
  if (unit.containers.every((c4) => c4.installed === install.targets[c4.entity_id])) {
    return { install, status: "done" };
  }
  return {
    install: { ...install, ...item.error ? { error: item.error } : {} },
    status: item.status,
    ...item.reason ? { reason: item.reason } : {}
  };
}
function retryable(hass, queue) {
  return queue.items.some((item) => item.status !== "done" && item.entities.some((e5) => hass.states[e5.entity_id]?.state === "on"));
}

// src/editor-parts.ts
function helperOf(text2, name, title = "") {
  const key = `editor.${name}_helper`;
  const helper = text2(key);
  return helper === key ? void 0 : helper.replace("{title}", () => title);
}
function dropdown(name, values, text2) {
  return {
    name,
    required: true,
    selector: { select: { mode: "dropdown", options: values.map((value) => ({ value, label: text2(`editor.${name}_${value}`) })) } }
  };
}
function layoutField(layouts, text2) {
  return dropdown("layout", layouts, text2);
}
function listRowsField(held) {
  return held ? [] : [{ name: "list_rows", selector: { number: { min: 1, max: 20, step: 1, mode: "box" } } }];
}

// src/list-size.ts
var ROW_PX = 56;
var ROW_GAP_PX = 8;
var DEFAULT_LIST_ROWS = 4;
var REMOVED_OPTIONS = ["height_mode", "max_height", "row_step", "scroll_indicator"];
function removedOptions(config) {
  return REMOVED_OPTIONS.filter((name) => name in config);
}
function rowsHeight(rows) {
  return rows * (ROW_PX + ROW_GAP_PX) - ROW_GAP_PX;
}
function rowsOf(height) {
  return Math.max(1, Math.ceil((height + ROW_GAP_PX) / (ROW_PX + ROW_GAP_PX)));
}
function validRows(config, minRows) {
  const rows = config.rows;
  return rows === void 0 || rows === null || Number.isInteger(rows) && rows >= minRows;
}
function validHeight(config, minRows) {
  const height = config.height;
  return height === void 0 || height === null || typeof height === "number" && height >= rowsHeight(minRows);
}
function validListRows(config) {
  const rows = config.list_rows;
  return rows === void 0 || rows === null || Number.isInteger(rows) && rows >= 1;
}
function layoutRows(config) {
  return config.grid_options ? config.grid_options.rows : config.layout_options?.grid_rows;
}
function wholeRows(height) {
  return rowsHeight(rowsOf(height));
}
function listHeight(config) {
  return (config.list_rows ?? DEFAULT_LIST_ROWS) * (ROW_PX + ROW_GAP_PX);
}
function ownHeight(config) {
  if (typeof config.rows === "number") {
    return rowsHeight(config.rows);
  }
  return typeof config.height === "number" ? config.height : void 0;
}
function gridRows(config) {
  const height = ownHeight(config);
  return height === void 0 ? void 0 : rowsOf(height);
}
function heightStyle(config, layout) {
  if (layout === "grid" && typeof layoutRows(config) === "number") {
    return "height: 100%";
  }
  const height = ownHeight(config);
  return height === void 0 ? "" : `height: ${height}px`;
}
function cardSize(config, rest = 2) {
  const set = layoutRows(config);
  const held = typeof set === "number" ? rowsHeight(set) : ownHeight(config);
  return Math.ceil((held ?? wholeRows(listHeight(config) + rest * (ROW_PX + ROW_GAP_PX))) / 50);
}
function filledHeights(rest, list, most) {
  const content = rest + Math.min(list, most);
  const card = wholeRows(content - 0.01);
  return list > most ? { card, list: most + card - content } : { card };
}

// src/localize/languages/en.json
var en_default = {
  common: {
    name: "WUD Queue card",
    description: "What's Up Docker's container updates, grouped by compose project",
    title: "Docker containers",
    invalid_configuration: "Invalid configuration",
    removed_options: "These options are no longer in use, {options}. Remove them. The README's section on upgrading tells more.",
    invalid_rows: "Invalid rows. It must be a whole number of at least {min}.",
    invalid_height: "Invalid height. It must be a number of pixels, at least {min}.",
    invalid_list_rows: "Invalid list_rows. It must be a whole number of at least 1.",
    invalid_when_quiet: "Invalid when_quiet. It must be groups, tiles or line.",
    invalid_layout: "Invalid layout. It must be full or line.",
    invalid_read_only: "Invalid read_only. It must be true or false.",
    invalid_icon_mode: "Invalid icon_mode. It must be auto or custom.",
    invalid_icon_color: "Invalid icon_color. It must be true or false.",
    no_entities: "What's Up Docker's update entities not found",
    unavailable: "What's Up Docker's data is not available right now",
    missing: "{n} containers not found",
    missing_one: "Container not found",
    away: "The data of {n} containers is not available right now",
    away_one: "The container's data is not available right now",
    all_current: "All up to date",
    updating: "Updating {name}",
    failed: "{name} was not updated",
    current_count: "{n} up to date",
    pending_count: "{n} waiting for an update",
    show: "Show",
    hide: "Hide",
    services: "{n} services",
    services_done: "{done}/{n} services",
    install: "Update {name}",
    update_all: "Update all",
    stop: "Stop queue",
    stopping: "Stopping",
    retry: "Retry",
    queue_stopped: "Queue stopped",
    clear: "Clear",
    containers: "{n} containers",
    containers_one: "{n} container",
    not_running: "{n} containers not running",
    not_running_one: "{n} container not running",
    projects: "{n} projects",
    projects_one: "{n} project"
  },
  line: {
    pending: "{n} waiting",
    queued: "{n} queued",
    not_run: "{n} not run",
    done: "{n} updated"
  },
  tile: {
    containers: "Containers",
    projects: "Compose projects",
    not_running: "Not running",
    oldest_image: "Oldest image"
  },
  status: {
    stopped: "Not running",
    manual: "By hand",
    queued: "Queued",
    running: "Updating",
    done: "Updated",
    failed: "Failed",
    not_run: "Not installed"
  },
  error: {
    service: "Home Assistant did not send the update to What's Up Docker. {message}",
    start: "What's Up Docker did not start the update. Is it running?",
    version: "The update ended, but the container is still on {version}. Check What's Up Docker's logs.",
    timeout: "The update did not finish within half an hour. Check What's Up Docker's logs."
  },
  editor: {
    layout: "Layout",
    layout_helper: "Full shows everything. Line is a single row with the card's status and its button.",
    layout_full: "Full",
    layout_line: "Line",
    read_only: "Read only",
    read_only_helper: "The card gets no buttons. Meant for a static dashboard, such as a kiosk screen without touch.",
    title: "Title",
    title_helper: "Left empty, the title shown is {title}. If a space is set as its content, the title is hidden. In place of a hidden title, the status of the updates is shown.",
    icon_mode: "Icon",
    icon_mode_auto: "Automatic",
    icon_mode_custom: "Custom",
    icon: "Custom icon",
    icon_helper: "Left empty, no icon is shown",
    icon_color: "Colour the icon by state",
    device: "What's Up Docker device",
    device_helper: "Shows every update of the chosen WUD device. Leave empty to show the updates of all WUD devices.",
    entities: "Containers",
    entities_helper: "If you set update entities by hand, only they are shown",
    exclude: "Leave out",
    exclude_helper: "Update entities never shown. For when you want to show everything from a device except these.",
    manual: "Updated by hand",
    manual_helper: "Update entities whose updates are shown, but updating them through the card is blocked. For example containers that What's Up Docker watches but can't update.",
    when_quiet: "When nothing is waiting",
    when_quiet_groups: "A row for each compose project",
    when_quiet_tiles: "Tiles of what there is",
    when_quiet_line: "One line",
    list_rows: "Greatest height of the list, in rows",
    list_rows_helper: "Rows mean the rows of a sections view. A list longer than this scrolls."
  }
};

// src/localize/languages/fi.json
var fi_default = {
  common: {
    name: "WUD-jonokortti",
    description: "What's Up Dockerin konttip\xE4ivitykset compose-projekteittain",
    title: "Docker-kontit",
    invalid_configuration: "Virheelliset asetukset",
    removed_options: "N\xE4m\xE4 asetukset eiv\xE4t ole en\xE4\xE4 k\xE4yt\xF6ss\xE4, {options}. Poista ne. Lis\xE4tietoja README:n p\xE4ivitysosiosta.",
    invalid_rows: "Virheellinen rows. Sen on oltava kokonaisluku, v\xE4hint\xE4\xE4n {min}.",
    invalid_height: "Virheellinen height. Sen on oltava luku pikselein\xE4, v\xE4hint\xE4\xE4n {min}.",
    invalid_list_rows: "Virheellinen list_rows. Sen on oltava kokonaisluku, v\xE4hint\xE4\xE4n 1.",
    invalid_when_quiet: "Virheellinen when_quiet. Sen on oltava groups, tiles tai line.",
    invalid_layout: "Virheellinen layout. Sen on oltava full tai line.",
    invalid_read_only: "Virheellinen read_only. Sen on oltava true tai false.",
    invalid_icon_mode: "Virheellinen icon_mode. Sen on oltava auto tai custom.",
    invalid_icon_color: "Virheellinen icon_color. Sen on oltava true tai false.",
    no_entities: "What's Up Dockerin p\xE4ivitysentiteettej\xE4 ei l\xF6ydy",
    unavailable: "What's Up Dockerin tiedot eiv\xE4t ole juuri nyt saatavilla",
    missing: "{n} konttia ei l\xF6ydy",
    missing_one: "Konttia ei l\xF6ydy",
    away: "{n} kontin tiedot eiv\xE4t ole juuri nyt saatavilla",
    away_one: "Kontin tiedot eiv\xE4t ole juuri nyt saatavilla",
    all_current: "Kaikki ajan tasalla",
    updating: "P\xE4ivitet\xE4\xE4n {name}",
    failed: "{name} ei p\xE4ivittynyt",
    current_count: "{n} ajan tasalla",
    pending_count: "{n} odottaa p\xE4ivityst\xE4",
    show: "N\xE4yt\xE4",
    hide: "Piilota",
    services: "{n} palvelua",
    services_done: "{done}/{n} palvelua",
    install: "P\xE4ivit\xE4 {name}",
    update_all: "P\xE4ivit\xE4 kaikki",
    stop: "Pys\xE4yt\xE4 jono",
    stopping: "Pys\xE4htyy",
    retry: "Yrit\xE4 uudelleen",
    queue_stopped: "Jono pys\xE4ytetty",
    clear: "Kuittaa",
    containers: "{n} konttia",
    containers_one: "{n} kontti",
    not_running: "{n} konttia ei k\xE4ynniss\xE4",
    not_running_one: "{n} kontti ei k\xE4ynniss\xE4",
    projects: "{n} projektia",
    projects_one: "{n} projekti"
  },
  line: {
    pending: "{n} odottaa",
    queued: "{n} jonossa",
    not_run: "{n} ei ajettu",
    done: "{n} p\xE4ivitetty"
  },
  tile: {
    containers: "Kontteja",
    projects: "Compose-projekteja",
    not_running: "Ei k\xE4ynniss\xE4",
    oldest_image: "Vanhin image"
  },
  status: {
    stopped: "Ei k\xE4ynniss\xE4",
    manual: "K\xE4sin",
    queued: "Jonossa",
    running: "P\xE4ivitet\xE4\xE4n",
    done: "P\xE4ivitetty",
    failed: "Ep\xE4onnistui",
    not_run: "Ei asennettu"
  },
  error: {
    service: "Home Assistant ei v\xE4litt\xE4nyt p\xE4ivityst\xE4 What's Up Dockerille. {message}",
    start: "What's Up Docker ei aloittanut p\xE4ivityst\xE4. Onko se k\xE4ynniss\xE4?",
    version: "P\xE4ivitys p\xE4\xE4ttyi, mutta kontti on yh\xE4 versiossa {version}. Tarkista What's Up Dockerin lokit.",
    timeout: "P\xE4ivitys ei valmistunut puolessa tunnissa. Tarkista What's Up Dockerin lokit."
  },
  editor: {
    layout: "Asettelu",
    layout_helper: "T\xE4ysi n\xE4ytt\xE4\xE4 kaiken. Rivi on yksi ainoa rivi, jossa on kortin tila ja sen painike.",
    layout_full: "T\xE4ysi",
    layout_line: "Rivi",
    read_only: "Vain luku",
    read_only_helper: "Kortille ei lis\xE4t\xE4 painikkeita. Tarkoitettu staattiselle kojelaudalle, esim. kioskin\xE4yt\xF6lle, joka ei tue kosketusta.",
    title: "Otsikko",
    title_helper: "Tyhj\xE4ksi j\xE4tettyn\xE4 otsikkona n\xE4ytet\xE4\xE4n {title}. Jos sis\xE4ll\xF6ksi asetetaan v\xE4lily\xF6nti, otsikko piilotetaan. Piilotetun otsikon paikalla n\xE4ytet\xE4\xE4n p\xE4ivitysten tilanne.",
    icon_mode: "Kuvake",
    icon_mode_auto: "Automaattinen",
    icon_mode_custom: "Oma",
    icon: "Oma kuvake",
    icon_helper: "Tyhj\xE4ksi j\xE4tettyn\xE4 kuvaketta ei n\xE4ytet\xE4",
    icon_color: "V\xE4rit\xE4 kuvake tilan mukaan",
    device: "What's Up Docker -laite",
    device_helper: "N\xE4ytt\xE4\xE4 kaikki valitun WUD-laitteen p\xE4ivitykset. J\xE4t\xE4 tyhj\xE4ksi n\xE4ytt\xE4\xE4ksesi kaikkien WUD-laitteiden p\xE4ivitykset.",
    entities: "Kontit",
    entities_helper: "Jos asetat k\xE4sin p\xE4ivitysentiteettej\xE4, ainoastaan ne n\xE4ytet\xE4\xE4n",
    exclude: "J\xE4t\xE4 pois",
    exclude_helper: "P\xE4ivitysentiteetit, joita ei koskaan n\xE4ytet\xE4. Kun haluat n\xE4ytt\xE4\xE4 laitteelta kaiken, paitsi n\xE4m\xE4.",
    manual: "P\xE4ivitet\xE4\xE4n k\xE4sin",
    manual_helper: "P\xE4ivitysentiteetit, joiden p\xE4ivitykset n\xE4ytet\xE4\xE4n, mutta p\xE4ivitys kortin kautta on estetty. Esimerkiksi kontit, joita What's Up Docker seuraa, muttei osaa p\xE4ivitt\xE4\xE4.",
    when_quiet: "Kun mik\xE4\xE4n ei odota",
    when_quiet_groups: "Rivi jokaiselle compose-projektille",
    when_quiet_tiles: "Laatat siit\xE4, mit\xE4 on",
    when_quiet_line: "Yksi rivi",
    list_rows: "Listan suurin korkeus rivein\xE4",
    list_rows_helper: "Riveill\xE4 tarkoitetaan osiot-n\xE4kym\xE4n rivej\xE4. T\xE4t\xE4 pidempi lista vierii."
  }
};

// src/localize/localize.ts
var FILES = { "./languages/en.json": en_default, "./languages/fi.json": fi_default };
var LANGUAGES = Object.fromEntries(
  Object.entries(FILES).map(([path, table]) => [path.replace(/^.*\/|\.json$/g, "").toLowerCase(), table])
);
var LANGUAGE_CODES = Object.keys(LANGUAGES).sort();
function translate(language, key) {
  for (const code of languageCodes(language)) {
    const text2 = read(LANGUAGES[code], key);
    if (text2 !== void 0) {
      return text2;
    }
  }
  return read(LANGUAGES.en, key) ?? key;
}
function languageCodes(language) {
  const tag = (language ?? "en").trim().toLowerCase().replace(/_/g, "-");
  const base = tag.split("-")[0];
  return tag === base ? [base] : [tag, base];
}
function read(table, key) {
  let value = table;
  for (const part of key.split(".")) {
    if (value === null || typeof value !== "object") {
      return void 0;
    }
    value = value[part];
  }
  return typeof value === "string" ? value : void 0;
}
function browserLanguage() {
  return document.documentElement.lang || navigator.language || "en";
}

// src/types.ts
var WHEN_QUIET = ["groups", "tiles", "line"];
var LAYOUTS = ["full", "line"];
var ICON_MODES = ["auto", "custom"];
function iconModeOf(config) {
  return config.icon_mode ?? (config.icon ? "custom" : "auto");
}

// src/editor.ts
function schema(hass, config, text2) {
  const entities = wudEntities(hass);
  const line = config.layout === "line";
  const customIcon = iconModeOf(config) === "custom";
  return [
    layoutField(LAYOUTS, text2),
    ...line ? [] : [{ name: "title", selector: { text: {} } }],
    dropdown("icon_mode", ICON_MODES, text2),
    ...customIcon ? [{ name: "icon", selector: { icon: {} } }] : [],
    ...customIcon && !config.icon ? [] : [{ name: "icon_color", selector: { boolean: {} } }],
    // WUD reaches Home Assistant over MQTT; its devices are the ones that own WUD's update entities.
    {
      name: "device",
      selector: { device: { filter: { integration: "mqtt" }, entity: { domain: "update" } } }
    },
    { name: "entities", selector: { entity: { multiple: true, include_entities: entities } } },
    { name: "exclude", selector: { entity: { multiple: true, include_entities: entities } } },
    { name: "manual", selector: { entity: { multiple: true, include_entities: entities } } },
    ...line ? [] : [dropdown("when_quiet", WHEN_QUIET, text2)],
    ...listRowsField(line || heightStyle(config, "grid") !== ""),
    { name: "read_only", selector: { boolean: {} } }
  ];
}
var WudQueueCardEditor = class extends i4 {
  constructor() {
    super(...arguments);
    this.config = { type: "custom:wud-queue-card" };
  }
  setConfig(config) {
    this.config = { ...config };
  }
  render() {
    if (!this.hass) {
      return A;
    }
    return b2`
            <ha-form
                .hass=${this.hass}
                .data=${{
      ...this.config,
      layout: this.config.layout ?? LAYOUTS[0],
      icon_mode: iconModeOf(this.config),
      icon_color: this.config.icon_color ?? true,
      when_quiet: this.config.when_quiet ?? WHEN_QUIET[0],
      list_rows: this.config.list_rows ?? DEFAULT_LIST_ROWS
    }}
                .schema=${schema(this.hass, this.config, (key) => this.text(key))}
                .computeLabel=${(entry) => this.text(`editor.${entry.name}`)}
                .computeHelper=${(entry) => this.helper(entry.name)}
                @value-changed=${this.valueChanged}
            ></ha-form>
        `;
  }
  valueChanged(event) {
    const config = { ...event.detail.value };
    if (config.when_quiet === WHEN_QUIET[0]) delete config.when_quiet;
    if (config.layout === LAYOUTS[0]) delete config.layout;
    if (!config.read_only) delete config.read_only;
    if (config.icon_mode === ICON_MODES[0]) {
      delete config.icon_mode;
      delete config.icon;
    }
    if (!config.icon) delete config.icon;
    if (config.icon_color !== false) delete config.icon_color;
    if (config.list_rows == null || config.list_rows === DEFAULT_LIST_ROWS) delete config.list_rows;
    if (config.title == null) delete config.title;
    for (const key of ["device", "entities", "exclude", "manual"]) {
      const value = config[key];
      if (value === void 0 || value === null || String(value) === "" || Array.isArray(value) && value.length === 0) {
        delete config[key];
      }
    }
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true }));
  }
  text(key) {
    return translate(this.language(), key);
  }
  helper(name) {
    return helperOf((key) => this.text(key), name, this.text("common.title"));
  }
  language() {
    return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
  }
};
__decorateClass([
  n4({ attribute: false })
], WudQueueCardEditor.prototype, "hass", 2);
__decorateClass([
  r5()
], WudQueueCardEditor.prototype, "config", 2);
WudQueueCardEditor = __decorateClass([
  t3("wud-queue-card-editor")
], WudQueueCardEditor);

// src/fade.ts
var fadeStyles = i`
    .fades {
        --fade-length: min(24px, 25%);
        scroll-padding-block: calc(var(--fade-top-offset, 0px) + var(--fade-length, 24px)) var(--fade-length, 24px);
    }

    .fade-top {
        mask-image:
            linear-gradient(
                to bottom,
                #000 var(--fade-top-offset, 0px),
                transparent var(--fade-top-offset, 0px),
                #000 calc(var(--fade-top-offset, 0px) + var(--fade-length, 24px))
            ),
            linear-gradient(#000, #000);
    }

    .fade-bottom {
        mask-image: linear-gradient(to top, transparent, #000 var(--fade-length, 24px)), linear-gradient(#000, #000);
    }

    .fade-top.fade-bottom {
        mask-image:
            linear-gradient(
                to bottom,
                #000 var(--fade-top-offset, 0px),
                transparent var(--fade-top-offset, 0px),
                #000 calc(var(--fade-top-offset, 0px) + var(--fade-length, 24px)),
                #000 calc(100% - var(--fade-length, 24px)),
                transparent
            ),
            linear-gradient(#000, #000);
    }

    /*
     * The fade stops short of the part's own scrollbar, which a second layer keeps whole. --look-bar is what the bar
     * takes, from look.ts, and nothing in a card without it.
     */
    .fade-top,
    .fade-bottom {
        mask-size:
            calc(100% - var(--look-bar, 0px)) 100%,
            var(--look-bar, 0px) 100%;
        mask-position:
            0 0,
            100% 0;
        mask-repeat: no-repeat;
    }

    /* Over the card's own scrollbar style, whatever its selector. */
    .scroll-hidden {
        scrollbar-width: none !important;
    }

    .scroll-hidden::-webkit-scrollbar {
        display: none;
    }
`;
function markFade(part) {
  const hidden = part.scrollHeight - part.clientHeight;
  part.classList.toggle("fade-top", hidden > 1 && part.scrollTop > 1);
  part.classList.toggle("fade-bottom", hidden > 1 && hidden - part.scrollTop > 1);
}
var onScroll = (event) => markFade(event.currentTarget);
var ScrollFade = class {
  constructor(host, parts, hidesBar = () => false) {
    this.host = host;
    this.parts = parts;
    this.hidesBar = hidesBar;
    /** Each followed part with the children whose size it watches. */
    this.followed = /* @__PURE__ */ new Map();
    this.resized = typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver((entries) => {
      for (const { target } of entries) {
        const part = this.followed.has(target) ? target : target.parentElement;
        if (part && this.followed.has(part)) {
          markFade(part);
        }
      }
    });
    host.addController(this);
  }
  hostConnected() {
    if (this.host.hasUpdated) {
      this.follow();
    }
  }
  hostUpdated() {
    if (this.host.isConnected) {
      this.follow();
    }
  }
  hostDisconnected() {
    for (const part of [...this.followed.keys()]) {
      this.forget(part);
    }
  }
  follow() {
    const hidesBar = this.hidesBar();
    const now = new Set(this.parts());
    for (const part of [...this.followed.keys()]) {
      if (!now.has(part)) {
        this.forget(part);
      }
    }
    for (const part of now) {
      if (!this.followed.has(part)) {
        part.addEventListener("scroll", onScroll, { passive: true });
        this.resized?.observe(part);
      }
      part.classList.add("fades");
      part.classList.toggle("scroll-hidden", hidesBar);
      const before = this.followed.get(part) ?? [];
      const children = [...part.children];
      before.filter((child) => !children.includes(child)).forEach((child) => this.resized?.unobserve(child));
      children.filter((child) => !before.includes(child)).forEach((child) => this.resized?.observe(child));
      this.followed.set(part, children);
      markFade(part);
    }
  }
  forget(part) {
    this.followed.get(part)?.forEach((child) => this.resized?.unobserve(child));
    this.followed.delete(part);
    part.removeEventListener("scroll", onScroll);
    this.resized?.unobserve(part);
    part.classList.remove("fades", "fade-top", "fade-bottom", "scroll-hidden");
  }
};

// src/look.ts
var lookHeader = /* @__PURE__ */ (() => i`
    .look-header {
        flex: none;
        display: flex;
        align-items: center;
        gap: 8px;
        height: 32px;
        min-width: 0;
    }

    .look-title {
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 20px;
        line-height: 24px;
        font-weight: 400;
        color: var(--primary-text-color);
    }

    /* Flex boxes without a line height: an inline icon's line box sits it below the disc's centre. */
    .look-disc {
        flex: none;
        display: flex;
        align-items: center;
        justify-content: center;
        line-height: 0;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        background: color-mix(in srgb, var(--look-state, var(--secondary-text-color)) 16%, transparent);
        color: var(--look-state, var(--state-icon-color, var(--secondary-text-color)));
        --mdc-icon-size: 20px;
    }

    .look-disc ha-icon {
        display: flex;
    }

    /* The title's 24 px line ends 4 px above the row's end, so this line starts 2 px under it. */
    .look-sub {
        flex: none;
        min-width: 0;
        margin-top: -2px;
        font-size: 12px;
        line-height: 16px;
        color: var(--secondary-text-color);
    }

    /* Indented to the title: the disc and the gap. */
    .look-header:has(.look-disc) + .look-sub {
        padding-inline-start: 40px;
    }
`)();
var lookScroll = /* @__PURE__ */ (() => i`
    .look-scroll {
        overflow-y: auto;
        scrollbar-gutter: stable;
        scrollbar-color: auto;
        --look-before-bar: max(4px, (var(--look-pad, 16px) - var(--look-bar, 0px)) / 2);
        margin-inline-end: calc(-1 * (var(--look-before-bar) + var(--look-bar, 0px)));
        padding-inline-end: var(--look-before-bar);
    }

    .look-scroll::-webkit-scrollbar {
        width: 4px;
    }

    .look-scroll::-webkit-scrollbar-thumb {
        border-radius: 999px;
        background: color-mix(in srgb, var(--secondary-text-color) 45%, transparent);
    }

    .look-scroll::-webkit-scrollbar-thumb:hover {
        background: var(--secondary-text-color);
    }

    /* While a fold slides, set by the card on an ancestor, the thumb would change size on every frame. */
    .look-sliding .look-scroll::-webkit-scrollbar-thumb {
        background: transparent;
    }

    @supports not selector(::-webkit-scrollbar) {
        .look-scroll {
            scrollbar-width: thin;
            scrollbar-color: color-mix(in srgb, var(--secondary-text-color) 45%, transparent) transparent;
        }
    }
`)();
function markBar(host, scroller) {
  host.style.setProperty("--look-bar", `${scroller ? scroller.offsetWidth - scroller.clientWidth : 0}px`);
}
function revealIn(scroller, first, last) {
  const box = scroller.getBoundingClientRect();
  const down = Math.min(last.getBoundingClientRect().bottom - box.bottom, first.getBoundingClientRect().top - box.top);
  if (down > 0) {
    scroller.scrollBy({ top: down, behavior: "smooth" });
  }
}
var lookLine = /* @__PURE__ */ (() => i`
    .look-line {
        display: flex;
        flex-direction: row;
        align-items: center;
        gap: 10px;
        box-sizing: border-box;
        height: 56px;
        padding: 12px;
    }

    /* A line inside a card of 56 px, rather than the card itself, has what the card's border leaves, or it runs past the
       card's inside and its content sits below the middle. A panel view and some themes set the border's width to a 0
       without a unit, which makes the sum invalid, so the least height fills the card where a line has no disc. */
    .look-line.look-line-inset {
        height: calc(56px - 2 * var(--ha-card-border-width, 1px));
        min-height: min(56px, 100%);
    }

    .look-line-main {
        flex: 0 1 auto;
        min-width: 0;
        font-size: 16px;
        line-height: 24px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    /* Its basis is 0, so the main text has the first claim on the room. The words and the icons lie in one cell, the
       hidden one keeping its width, so each can be measured whichever is shown. */
    .look-line-rest {
        flex: 1 1 0;
        min-width: 0;
        display: grid;
        justify-items: end;
        font-size: 13px;
        line-height: 20px;
        color: var(--secondary-text-color);
    }

    .look-rest-long,
    .look-rest-short {
        grid-area: 1 / 1;
        max-width: 100%;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .look-rest-short {
        display: flex;
        align-items: center;
        gap: 10px;
        visibility: hidden;
    }

    .look-fit-icons .look-rest-long,
    .look-fit-none .look-rest-long {
        visibility: hidden;
    }

    .look-fit-icons .look-rest-short {
        visibility: visible;
    }

    .look-rest-item {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        --mdc-icon-size: 16px;
    }

    .look-rest-item ha-icon {
        display: flex;
    }

    /* A part that is only an icon, in the words before the rest. */
    .look-rest-icon {
        display: inline-flex;
        vertical-align: -3px;
        margin-inline-end: 6px;
        --mdc-icon-size: 16px;
    }

    .look-rest-short .look-rest-icon {
        margin-inline-end: 0;
    }

    /* Hidden but still laid out, out of the flow at the row's end, so measureLine() can read the room it needs. */
    .look-line-iconic .look-line-label {
        position: absolute;
        inset-inline-end: 0;
        visibility: hidden;
        white-space: nowrap;
        pointer-events: none;
    }
`)();
function lineRest(parts, fit) {
  const icon = (part) => {
    const title = part.title ?? part.long ?? "";
    return b2`<ha-icon
            class="look-rest-icon ${part.tone ?? ""}"
            icon=${part.icon ?? ""}
            title=${title}
            aria-label=${title}
        ></ha-icon>`;
  };
  const worded = parts.filter((part) => part.long);
  return b2`<span class="look-line-rest">
        <span class="look-rest-long" aria-hidden=${fit.rest === "words" ? "false" : "true"}
            >${parts.filter((part) => !part.long && part.icon).map(icon)}${worded.map(
    (part, index) => b2`${index ? " \xB7 " : ""}<span class=${part.tone ?? ""} title=${part.title ?? A}>${part.long}</span>`
  )}</span
        >
        <span class="look-rest-short" aria-hidden=${fit.rest === "icons" ? "false" : "true"}>
            ${parts.filter((part) => part.icon && !part.minor).map(
    (part) => part.long || part.short !== void 0 ? b2`<span
                              class="look-rest-item ${part.tone ?? ""}"
                              title=${part.title ?? part.long ?? ""}
                              aria-label=${part.title ?? part.long ?? ""}
                              ><ha-icon icon=${part.icon}></ha-icon>${part.short ?? A}</span
                          >` : icon(part)
  )}
        </span>
    </span>`;
}
var SLACK_PX = 0.01;
var LABEL_ROOM_PX = 24;
function measureLine(root, drawn) {
  const cut = (part) => !!part && part.scrollWidth > part.clientWidth + SLACK_PX;
  const empty = (part) => !part || !part.textContent?.trim() && !part.childElementCount;
  const main = root.querySelector(".look-line-main");
  const text2 = root.querySelector(".look-line-label");
  let label = true;
  if (text2 && main) {
    if (drawn.label) {
      label = !cut(main);
    } else {
      const free = root.querySelector(".look-line-rest")?.clientWidth ?? 0;
      label = !cut(main) && free >= text2.offsetWidth + LABEL_ROOM_PX;
    }
  }
  const long = root.querySelector(".look-rest-long");
  const short = root.querySelector(".look-rest-short");
  const rest = empty(long) || !cut(long) ? "words" : !empty(short) && !cut(short) ? "icons" : "none";
  return { rest, label };
}
var PROBLEM_ICONS = {
  /** Nothing has been chosen in the card's settings yet. */
  setup: "mdi:cog-outline",
  /** What is chosen doesn't exist, or the card can't draw it. */
  missing: "mdi:help-circle-outline",
  /** It exists, but has no data right now. */
  unavailable: "mdi:cloud-off-outline"
};
var IDS_GAP_PX = 6;
var IDS_EDGE_PX = 8;
var lookMessage = /* @__PURE__ */ (() => i`
    .look-message {
        flex: none;
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
        font-size: 13px;
        line-height: 18px;
        color: var(--secondary-text-color);
        --mdc-icon-size: 20px;
    }

    .look-message > ha-icon {
        flex: none;
        display: flex;
    }

    .look-message-text {
        min-width: 0;
        overflow-wrap: anywhere;
    }

    .look-header + .look-message:not(.look-middle) {
        margin-top: 8px;
    }

    .look-message.look-middle {
        flex: 1 1 auto;
        box-sizing: border-box;
        justify-content: center;
        text-align: center;
    }

    .look-message.look-middle:not(.look-beside) {
        flex-direction: column;
        gap: 6px;
        --mdc-icon-size: 24px;
    }

    .look-plot > .look-message.look-middle {
        position: absolute;
        inset: 0;
        padding: 0 12px;
    }

    /* Beside its icon the text has one line, and the button after it stays whole. */
    .look-message.look-beside .look-message-text {
        display: flex;
        align-items: center;
        gap: 4px;
    }

    .look-message.look-beside .look-message-words {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    /* A 24 px target that leaves the line 18 px high. */
    .look-ids-button {
        flex: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        box-sizing: border-box;
        width: 24px;
        height: 24px;
        margin: -3px 0;
        padding: 0;
        border: 0;
        border-radius: 50%;
        vertical-align: middle;
        line-height: 0;
        background: none;
        color: inherit;
        cursor: pointer;
        --mdc-icon-size: 16px;
    }

    .look-ids-button ha-icon {
        display: flex;
    }

    .look-ids-button.look-pinned {
        background: color-mix(in srgb, var(--secondary-text-color) 16%, transparent);
    }

    .look-ids-button:focus-visible {
        outline: 2px solid var(--primary-color);
    }

    @media (hover: hover) {
        .look-ids-button:hover {
            background: color-mix(in srgb, var(--secondary-text-color) 16%, transparent);
        }
    }

    /* The tooltip's box, in the top layer, where no card clips it. */
    .look-ids {
        position: fixed;
        inset: auto;
        margin: 0;
        box-sizing: border-box;
        max-width: calc(100vw - 16px);
        padding: 6px 8px;
        border-radius: 8px;
        border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.25));
        background: var(--card-background-color, #fff);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
        color: var(--primary-text-color);
        font-size: 11px;
        line-height: 15px;
        text-align: start;
        overflow-wrap: anywhere;
        user-select: text;
    }
`)();
var shownIds;
function hideIds() {
  shownIds?.togglePopover(false);
}
function showIds(button) {
  const popup = button.nextElementSibling;
  popup.togglePopover(true);
  const at = button.getBoundingClientRect();
  const { offsetWidth: width, offsetHeight: height } = popup;
  const left = Math.min(at.left + at.width / 2 - width / 2, window.innerWidth - width - IDS_EDGE_PX);
  const above = at.top - IDS_GAP_PX - height;
  popup.style.left = `${Math.max(left, IDS_EDGE_PX)}px`;
  popup.style.top = `${above >= IDS_EDGE_PX ? above : at.bottom + IDS_GAP_PX}px`;
  shownIds = popup;
  window.addEventListener("scroll", hideIds, true);
}
function enterIds(event) {
  const button = event.currentTarget;
  button.popoverTargetElement = button.nextElementSibling;
  if (event.pointerType === "mouse" && !button.classList.contains("look-pinned")) showIds(button);
}
function leaveIds(event) {
  const button = event.currentTarget;
  if (event.pointerType === "mouse" && !button.classList.contains("look-pinned")) {
    button.nextElementSibling.togglePopover(false);
  }
}
function pinIds(event) {
  event.preventDefault();
  event.stopPropagation();
  const button = event.currentTarget;
  if (button.classList.toggle("look-pinned")) showIds(button);
  else button.nextElementSibling.togglePopover(false);
}
function closingIds(event) {
  if (event.newState !== "closed") return;
  const popup = event.currentTarget;
  popup.previousElementSibling?.classList.remove("look-pinned");
  if (shownIds === popup) {
    shownIds = void 0;
    window.removeEventListener("scroll", hideIds, true);
  }
}
function idsInfo(ids) {
  return b2`<button
            class="look-ids-button"
            type="button"
            aria-label=${ids.join(", ")}
            @pointerenter=${enterIds}
            @pointerleave=${leaveIds}
            @click=${pinIds}
        >
            <ha-icon icon="mdi:information-outline"></ha-icon>
        </button>
        <div class="look-ids" popover="auto" @beforetoggle=${closingIds} @click=${(event) => event.stopPropagation()}>
            ${ids.map((id) => b2`<div>${id}</div>`)}
        </div>`;
}
function message(classes, icon, text2, ids) {
  return b2`<div class="look-message ${classes}">
        <ha-icon icon=${icon}></ha-icon>
        <div class="look-message-text">
            <span class="look-message-words" title=${classes.includes("look-beside") ? text2 : A}>${text2}</span>
            ${ids.length ? idsInfo(ids) : A}
        </div>
    </div>`;
}
function problem(kind, text2, { ids = [], beside = false } = {}) {
  return message(beside ? "look-middle look-beside" : "look-middle", PROBLEM_ICONS[kind], text2, ids);
}

// src/wud-queue-card.ts
console.info(
  `%c  WUD-QUEUE-CARD 
%c  ${CARD_VERSION}    `,
  "color: orange; font-weight: bold; background: black",
  "color: white; font-weight: bold; background: dimgray"
);
var registry = window;
registry.customCards = registry.customCards ?? [];
registry.customCards.push({
  type: "wud-queue-card",
  name: translate(browserLanguage(), "common.name"),
  description: translate(browserLanguage(), "common.description"),
  documentationURL: "https://github.com/jesmak/wud-queue-card",
  preview: true
});
var DOCKER_EPOCH = Date.UTC(2013, 0, 1);
var px = (value) => parseFloat(value) || 0;
var SLACK_PX2 = 0.01;
var MIN_ROWS = 5;
var LIST_END_PX = 8;
var NARROW_PX = 400;
function slideLeft(part) {
  return [...part.querySelectorAll(".fold")].filter((fold) => !fold.parentElement?.closest(".fold:not(.open)")).reduce((sum, fold) => {
    const full = fold.classList.contains("open") ? fold.firstElementChild?.scrollHeight ?? 0 : 0;
    return sum + full - fold.getBoundingClientRect().height;
  }, 0);
}
var HEADER_ICONS = {
  current: "mdi:check-circle-outline",
  stopped: "mdi:stop-circle-outline",
  pending: "mdi:arrow-up-circle-outline",
  running: "mdi:sync",
  failed: "mdi:alert-circle-outline"
};
var STATELESS_ICON = "mdi:docker";
var ageFormats = /* @__PURE__ */ new Map();
function running(unit, followed) {
  return unit.installing || followed.get(unit.key)?.status === "running";
}
function stopped(container) {
  return container.status !== "" && container.status !== "running";
}
var WudQueueCard = class extends i4 {
  constructor() {
    super();
    this.open = false;
    this.opened = /* @__PURE__ */ new Set();
    this.installs = /* @__PURE__ */ new Map();
    this.now = Date.now();
    /** Each container as last seen with a usable entity, for while WUD recreates it. */
    this.known = /* @__PURE__ */ new Map();
    this.acting = false;
    this.sliding = false;
    this.narrow = false;
    this.tight = false;
    this.lineFit = { rest: "words", label: true };
    this.beside = false;
    this.resizes = typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver(() => this.measureSoon());
    /** How each remembered install is going, worked out once per update. */
    this.followed = /* @__PURE__ */ new Map();
    /** The projects to show, worked out once per update. */
    this.projectList = [];
    /** The listed entities that have no row, worked out once per update. */
    this.unshown = { missing: [], away: [] };
    this.toggleAll = () => {
      this.open = !this.open;
      this.slide();
    };
    /** A fold that has slid open is scrolled into view. */
    this.slid = (event) => {
      const target = event.target;
      if (event.propertyName !== "grid-template-rows" || !target.classList?.contains("fold")) {
        return;
      }
      if (target.classList.contains("open")) {
        this.reveal(target);
      }
      const moving = [...this.renderRoot.querySelectorAll(".fold")].some(
        (fold) => fold !== target && (fold.getAnimations?.().length ?? 0) > 0
      );
      if (!moving) {
        window.clearTimeout(this.slideTimer);
        this.sliding = false;
      }
    };
    new ScrollFade(
      this,
      () => this.renderRoot.querySelectorAll(".list"),
      () => this.config?.hide_scrollbar === true
    );
  }
  static getConfigElement() {
    return document.createElement("wud-queue-card-editor");
  }
  static getStubConfig() {
    return {};
  }
  setConfig(config) {
    const error = (key, values = {}) => new Error(translate(browserLanguage(), key).replace(/\{(\w+)\}/g, (match, name) => values[name] ?? match));
    const list = (value) => {
      if (value === void 0 || Array.isArray(value) && value.every((v2) => typeof v2 === "string")) {
        return value;
      }
      if (typeof value === "string") {
        return [value];
      }
      throw error("common.invalid_configuration");
    };
    if (!config) {
      throw error("common.invalid_configuration");
    }
    const entities = list(config.entities);
    const exclude = list(config.exclude);
    const manual = list(config.manual);
    const removed = removedOptions(config);
    if (removed.length > 0) {
      throw error("common.removed_options", { options: removed.join(", ") });
    }
    if (!validRows(config, MIN_ROWS)) {
      throw error("common.invalid_rows", { min: String(MIN_ROWS) });
    }
    if (!validHeight(config, MIN_ROWS)) {
      throw error("common.invalid_height", { min: String(rowsHeight(MIN_ROWS)) });
    }
    if (!validListRows(config)) {
      throw error("common.invalid_list_rows");
    }
    if (config.when_quiet !== void 0 && !WHEN_QUIET.includes(config.when_quiet)) {
      throw error("common.invalid_when_quiet");
    }
    if (config.layout != null && !LAYOUTS.includes(config.layout)) {
      throw error("common.invalid_layout");
    }
    if (config.read_only != null && typeof config.read_only !== "boolean") {
      throw error("common.invalid_read_only");
    }
    if (config.icon_mode != null && !ICON_MODES.includes(config.icon_mode)) {
      throw error("common.invalid_icon_mode");
    }
    if (config.icon_color != null && typeof config.icon_color !== "boolean") {
      throw error("common.invalid_icon_color");
    }
    const typed = (value, type) => value === void 0 || value === null || typeof value === type;
    const texts = [config.title, config.icon, config.device];
    if (!typed(config.hide_scrollbar, "boolean") || !texts.every((value) => typed(value, "string"))) {
      throw error("common.invalid_configuration");
    }
    this.config = { ...config, entities, exclude, manual };
  }
  getCardSize() {
    return this.config?.layout === "line" ? 2 : cardSize(this.config ?? {});
  }
  // Below 9 columns, a waiting row has too little room left for its name beside its icon and its button. With no rows or height of its own the card
  // follows its content, which the layout tab calls automatic. The line is always one row, and six columns are enough.
  getGridOptions() {
    if (this.config?.layout === "line") {
      return { columns: 12, min_columns: 6, max_columns: 12, rows: 1, min_rows: 1, max_rows: 1 };
    }
    const rows = gridRows(this.config ?? {});
    return { columns: 12, min_columns: 9, max_columns: 12, min_rows: MIN_ROWS, ...rows === void 0 ? {} : { rows } };
  }
  connectedCallback() {
    super.connectedCallback();
    this.now = Date.now();
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    window.clearInterval(this.timer);
    this.timer = void 0;
    window.clearTimeout(this.slideTimer);
    this.sliding = false;
    this.resizes?.disconnect();
    cancelAnimationFrame(this.frame ?? 0);
  }
  updated() {
    if (!this.isConnected) {
      return;
    }
    const card = this.renderRoot.querySelector("ha-card");
    if (card) {
      this.resizes?.observe(card);
    }
    this.measureSoon();
  }
  measureSoon() {
    cancelAnimationFrame(this.frame ?? 0);
    this.frame = requestAnimationFrame(() => {
      markBar(this, this.renderRoot.querySelector(".look-scroll"));
      const width = this.renderRoot.querySelector("ha-card")?.offsetWidth ?? 0;
      if (width > 0 && width < NARROW_PX !== this.narrow) {
        this.narrow = !this.narrow;
        return;
      }
      if (this.config?.layout === "line") {
        this.fitLine();
        return;
      }
      if (!this.measureAction()) {
        return;
      }
      if (this.measureBeside()) {
        this.fillRows();
      }
    });
  }
  /**
   * Following its content in a sections view, the card ends on a whole row, so the cards under it stay on the rows. What
   * that leaves over goes to a list that scrolls, and otherwise is between the list and the line under it. The height
   * is the one the card comes to once its folds have slid, so the card slides there with them rather than a row at a time.
   */
  fillRows() {
    const card = this.renderRoot.querySelector("ha-card");
    const list = card?.querySelector(":scope > .list");
    if (!card) {
      return;
    }
    if (this.layout !== "grid" || heightStyle(this.config ?? {}, this.layout) !== "") {
      card.style.minHeight = "";
      list?.style.removeProperty("max-height");
      return;
    }
    if (!list) {
      card.style.minHeight = "";
      card.style.minHeight = `${wholeRows(card.getBoundingClientRect().height - SLACK_PX2)}px`;
      return;
    }
    const box = card.getBoundingClientRect();
    const style = getComputedStyle(card);
    const foot = px(style.paddingBottom) + px(style.borderBottomWidth);
    const line = list.nextElementSibling;
    const under = (line instanceof HTMLElement ? LIST_END_PX + line.getBoundingClientRect().height : 0) + foot;
    const listBox = list.getBoundingClientRect();
    const tall = (list.scrollHeight > list.clientHeight ? list.scrollHeight : listBox.height) + slideLeft(list);
    const fill = filledHeights(listBox.top - box.top + under, tall, listHeight(this.config ?? {}));
    card.style.minHeight = `${fill.card}px`;
    if (fill.list === void 0) {
      list.style.removeProperty("max-height");
    } else {
      list.style.maxHeight = `${fill.list}px`;
    }
  }
  /**
   * Puts the waiting rows' versions beside their names only when they fit there: when a name's longest word, the gap and
   * the whole version fit in the row's texts, and no row is taller than with its version under its name. Then every
   * waiting row, so the list keeps one layout. The list is held to its drawn height meanwhile, its overflow clipped,
   * so nothing around it moves. Returns false when the layout changed.
   */
  measureBeside() {
    const card = this.renderRoot.querySelector("ha-card");
    const list = card?.querySelector(":scope > .list");
    const infos = list ? [...list.querySelectorAll(".row.unit > .info")] : [];
    if (!card || !list?.clientWidth || infos.length === 0) {
      return true;
    }
    const heights = () => infos.map((info) => px(getComputedStyle(info).height));
    const was = card.classList.contains("beside");
    const content = list.firstElementChild;
    list.style.height = `${Math.round(px(getComputedStyle(list).height) * 64) / 64}px`;
    list.style.overflow = "hidden";
    list.style.overflowAnchor = "none";
    content?.style.setProperty("min-height", `${Math.round(px(getComputedStyle(content).height) * 64) / 64}px`);
    card.classList.remove("beside");
    const under = heights();
    card.classList.add("beside");
    const sideBySide = heights();
    card.classList.add("measuring");
    const fits = infos.every((info, i5) => {
      const style = getComputedStyle(info);
      const parts = [...info.children].reduce((sum, part) => sum + px(getComputedStyle(part).width), 0);
      return parts + px(style.columnGap) <= px(style.width) + SLACK_PX2 && sideBySide[i5] <= under[i5] + SLACK_PX2;
    });
    card.classList.remove("measuring");
    card.classList.toggle("beside", was);
    list.style.height = "";
    list.style.overflow = "";
    list.style.overflowAnchor = "";
    content?.style.removeProperty("min-height");
    if (fits === this.beside) return true;
    this.beside = fits;
    return false;
  }
  /**
   * The header's button gives up its text when the title would be cut short beside it, as measured with the text shown.
   * Returns false when that changed.
   */
  measureAction() {
    const card = this.renderRoot.querySelector("ha-card");
    const texts = card?.querySelector(".action") ? [...card.querySelectorAll(".look-header .look-title")] : [];
    if (!card || texts.length === 0) {
      return true;
    }
    const was = card.classList.contains("tight");
    card.classList.remove("tight");
    const cut = texts.some((text2) => text2.scrollWidth > text2.clientWidth);
    card.classList.toggle("tight", was);
    if (cut === this.tight) {
      return true;
    }
    this.tight = cut;
    return false;
  }
  /** The card's inline style: the height it is held to, or the most its list takes while it follows its content. */
  cardStyle() {
    return heightStyle(this.config ?? {}, this.layout) || `--wq-list: ${listHeight(this.config ?? {})}px`;
  }
  cardClass() {
    const held = heightStyle(this.config ?? {}, this.layout) !== "";
    return [
      held ? "held" : "follows",
      this.beside && "beside",
      this.narrow && "narrow",
      this.tight && "tight",
      this.sliding && "look-sliding"
    ].filter(Boolean).join(" ");
  }
  toggle(key) {
    const opened = new Set(this.opened);
    if (!opened.delete(key)) {
      opened.add(key);
    }
    this.opened = opened;
    this.slide();
  }
  /** A fold set sliding, until its slide ends, or a second in case no end comes. */
  slide() {
    this.sliding = true;
    window.clearTimeout(this.slideTimer);
    this.slideTimer = window.setTimeout(() => this.sliding = false, 1e3);
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      const before = new Set(this.renderRoot.querySelectorAll(".fold.open"));
      void this.updateComplete.then(
        () => requestAnimationFrame(() => {
          this.renderRoot.querySelectorAll(".fold.open").forEach((fold) => !before.has(fold) && this.reveal(fold));
          window.clearTimeout(this.slideTimer);
          this.sliding = false;
        })
      );
    }
  }
  /** Scrolls the list to show a fold that opened, with the line that opened it, as it may have opened under the list's edge. */
  reveal(fold) {
    const scroller = fold.closest(".list");
    if (!scroller) {
      return;
    }
    const opener = fold.previousElementSibling;
    revealIn(scroller, opener instanceof HTMLElement && opener.matches(".sum") ? opener : fold, fold);
  }
  shouldUpdate(changed) {
    if (!this.config || !changed.has("hass") || changed.size > 1) {
      return true;
    }
    const previous = changed.get("hass");
    if (!previous || !this.hass) {
      return true;
    }
    if ((previous.locale?.language ?? previous.language) !== (this.hass.locale?.language ?? this.hass.language)) {
      return true;
    }
    if (previous.entities !== this.hass.entities) {
      return true;
    }
    const queue = queueEntityId(this.hass);
    if (queue && previous.states[queue] !== this.hass.states[queue]) {
      return true;
    }
    if (this.config.entities?.some((id) => previous.states[id] !== this.hass?.states[id])) {
      return true;
    }
    if (this.projectList.length === 0 && mqttAway(previous) !== mqttAway(this.hass)) {
      return true;
    }
    const before = selectedEntities(previous, this.config);
    const after = selectedEntities(this.hass, this.config);
    return before.length !== after.length || after.some((id) => previous.states[id] !== this.hass?.states[id]);
  }
  /**
   * Brings what the card remembers of its installs up to date, and keeps a clock running while one is going.
   * An install is forgotten when its row is gone, which is also what happens when an even newer version
   * comes out, and a finished one after `DONE_KEEP`.
   */
  willUpdate() {
    this.projectList = this.projects();
    const shown = new Set(this.projectList.flatMap((p3) => p3.units.flatMap((u3) => u3.containers.map((c4) => c4.entity_id))));
    this.unshown = this.hass && this.config ? unshownEntities(this.hass, this.config, shown) : { missing: [], away: [] };
    const units = new Map(this.projectList.flatMap((p3) => p3.units.map((u3) => [u3.key, u3])));
    const installs = /* @__PURE__ */ new Map();
    this.followed = /* @__PURE__ */ new Map();
    for (const [key, install] of this.installs) {
      const unit = units.get(key);
      if (!unit) {
        continue;
      }
      const followed = follow(unit, install, this.now);
      if (followed.status === "done" && this.now - (followed.install.ended ?? this.now) > DONE_KEEP) {
        continue;
      }
      installs.set(key, followed.install);
      this.followed.set(key, followed);
    }
    this.installs = installs;
    const queue = this.hass && queueOf(this.hass);
    if (queue) {
      for (const [key, unit] of units) {
        const followed = followQueue(unit, queue);
        if (followed) {
          this.followed.set(key, followed);
        }
      }
    }
    const ticking = [...this.followed.values()].some((f3) => f3.status === "running" || f3.status === "done");
    if (ticking && this.timer === void 0) {
      this.timer = window.setInterval(() => this.now = Date.now(), 5e3);
    } else if (!ticking && this.timer !== void 0) {
      window.clearInterval(this.timer);
      this.timer = void 0;
    }
  }
  render() {
    if (!this.hass || !this.config) {
      return A;
    }
    const projects = this.projectList;
    const title = this.config.title ?? this.text("common.title");
    const line = this.config.layout === "line";
    if (projects.length === 0) {
      return this.renderProblem(this.hass, title);
    }
    const followed = this.followed;
    const queue = queueOf(this.hass);
    const active = (unit) => unit.pending || unit.installing || followed.has(unit.key);
    const pendingProjects = projects.filter((p3) => p3.units.some(active));
    const currentProjects = projects.filter((p3) => !p3.units.some(active));
    const pendingUnits = pendingProjects.flatMap((p3) => p3.units).filter(active);
    const currentCount = currentProjects.reduce((n5, p3) => n5 + p3.units.length, 0);
    const down = projects.flatMap((p3) => p3.units.flatMap((u3) => u3.containers)).filter(stopped).length;
    const busy = queueEntityId(this.hass) !== void 0 ? !queue || queue.stopping || this.acting : pendingUnits.some((u3) => running(u3, followed));
    const state = pendingUnits.some((u3) => running(u3, followed)) ? "running" : pendingUnits.some((u3) => followed.get(u3.key)?.status === "failed") ? "failed" : pendingUnits.some((u3) => u3.pending) ? "pending" : down > 0 ? "stopped" : "current";
    const status = this.statusText(pendingUnits, followed, queue, down);
    const action = queue && !this.config.read_only ? this.queueAction(queue, pendingUnits, followed) : A;
    if (line) {
      const { main, parts } = this.lineParts(projects, pendingUnits, followed, queue, down);
      return this.renderLine(state, action, { main, parts: [...parts, ...this.unshownParts()] });
    }
    const card = (content) => b2`<ha-card class=${this.cardClass()} style=${this.cardStyle()} @transitionend=${this.slid}>
                ${this.header(this.headerIcon(state), title, status, action)}
                ${queue && queue.items.length > 0 ? this.progress(queue) : A} ${this.unshownLines()} ${content}
            </ha-card>`;
    const rest = () => this.fold(
      this.open,
      b2`<div class="rest">${currentProjects.map((p3) => this.currentProject(p3, pendingUnits.length > 0))}</div>`
    );
    if (pendingUnits.length === 0) {
      const mode = this.config.when_quiet ?? "groups";
      if (mode === "groups") {
        return card(
          b2`<div class="list look-scroll">
                        <div class="body">${currentProjects.map((p3) => this.quietProject(p3))}</div>
                    </div>`
        );
      }
      return card(
        b2`${mode === "tiles" ? this.tiles() : A} ${this.switchLine(currentCount, true)}
                    <div class="list look-scroll"><div class="body">${rest()}</div></div>`
      );
    }
    return card(
      b2`<div class="list look-scroll">
                    <div class="body">
                        ${pendingProjects.map((p3) => this.pendingProject(p3, active, followed, busy))} ${currentCount > 0 ? rest() : A}
                    </div>
                </div>
                ${currentCount > 0 ? this.switchLine(currentCount) : A}`
    );
  }
  /**
   * With no container to show: that none was found, with the IDs of those listed, or that none of them has data right
   * now. Of the header only the icon and the title stay.
   */
  renderProblem(hass, title) {
    const line = this.config?.layout === "line";
    const { missing, away } = this.unshown;
    const text2 = missing.length === 0 && (away.length > 0 || mqttAway(hass)) ? problem("unavailable", this.text("common.unavailable"), { beside: line }) : problem("missing", this.text("common.no_entities"), { ids: missing, beside: line });
    if (line) {
      return b2`<ha-card class="look-line">${text2}</ha-card>`;
    }
    const icon = this.headerIcon();
    return b2`<ha-card class=${this.cardClass()} style=${this.cardStyle()}>
            ${icon === A && this.untitled() ? A : b2`<div class="look-header hd">
                          ${icon}
                          <div class="look-title hd-title" title=${title}>${title}</div>
                      </div>`}
            ${text2}
        </ha-card>`;
  }
  /** The listed entities that have no row, as a text, an icon and their IDs for each kind there is. */
  unshownTexts() {
    return [
      ["missing", "mdi:help-circle-outline"],
      ["away", "mdi:cloud-off-outline"]
    ].map(([kind, icon]) => ({ text: this.count(kind, this.unshown[kind].length), icon, ids: this.unshown[kind] })).filter(({ ids }) => ids.length > 0);
  }
  unshownLines() {
    return this.unshownTexts().map(
      ({ text: text2, icon, ids }) => b2`<div class="look-message unshown">
                    <ha-icon icon=${icon}></ha-icon>
                    <div class="look-message-text"><span class="look-message-words">${text2}</span> ${idsInfo(ids)}</div>
                </div>`
    );
  }
  /** The same on the line, which has no room for the button, so the IDs are its tooltip. */
  unshownParts() {
    return this.unshownTexts().map(({ text: text2, icon, ids }) => ({ long: text2, icon, short: ids.length, title: ids.join(", ") }));
  }
  /**
   * The icon before the title, which tells at a glance what the status line under it says: its picture unless the user
   * has chosen one, and its colour unless the user has turned it off.
   */
  headerIcon(state) {
    const { icon, icon_color: color } = this.config;
    const custom = iconModeOf(this.config) === "custom";
    if (custom && !icon) {
      return A;
    }
    const picture = custom ? icon : state ? HEADER_ICONS[state] : STATELESS_ICON;
    return b2`<span class="look-disc hd-icon ${color === false ? "" : state ?? ""}"
            ><ha-icon class=${!custom && state === "running" ? "spin" : ""} icon=${picture}></ha-icon
        ></span>`;
  }
  /** The line: the state's disc, the status in words in its colour, the rest after it, and the header's button. */
  renderLine(state, action, { main, parts }) {
    const classes = ["as-line", "look-line", `look-fit-${this.lineFit.rest}`, this.lineFit.label ? "" : "look-line-iconic"];
    return b2`<ha-card class=${classes.join(" ")}>
            ${this.headerIcon(state)}
            <span class="look-line-main line-tone ${state}" title=${main}>${main}</span>
            ${lineRest(parts, this.lineFit)} ${action}
        </ha-card>`;
  }
  /**
   * What the line says, as the status line does: what is being updated and how far the queue is, what failed and what
   * the run left, what waits and which, what isn't running, or that all is up to date, how many containers there are
   * and in how many compose projects.
   */
  lineParts(projects, units, followed, queue, down) {
    const containers = projects.flatMap((p3) => p3.units.flatMap((u3) => u3.containers));
    const items = queue?.items ?? [];
    const counted = (status) => items.filter((item) => item.status === status).length;
    const queued = counted("queued");
    const stoppedPart = down > 0 ? [{ long: this.count("not_running", down), icon: "mdi:docker", short: down, tone: "warns" }] : [];
    const installing = units.filter((u3) => running(u3, followed));
    if (installing.length > 0) {
      const done2 = items.filter((item) => ["done", "failed", "not_run"].includes(item.status)).length;
      return {
        main: this.text("common.updating", { name: installing.map((u3) => u3.name).join(", ") }),
        parts: [
          ...items.length > 1 ? [{ long: `${done2 + 1}/${items.length}` }] : [],
          ...queued > 0 ? [{ long: this.text("line.queued", { n: queued }), icon: "mdi:tray-full", short: queued }] : []
        ]
      };
    }
    const failed = units.filter((u3) => followed.get(u3.key)?.status === "failed");
    if (failed.length > 0) {
      const left = counted("not_run");
      return {
        main: this.text("common.failed", { name: failed.map((u3) => u3.name).join(", ") }),
        parts: left > 0 ? [{ long: this.text("line.not_run", { n: left }), icon: "mdi:tray-full", short: left }] : []
      };
    }
    const pending = units.filter((u3) => u3.pending);
    const waiting = pending.length > 0 ? [{ long: pending.map((u3) => u3.name).join(", ") }] : [];
    if (queue?.state === "stopped") {
      return { main: this.text("common.queue_stopped"), parts: [...waiting, ...stoppedPart] };
    }
    if (pending.length > 0) {
      return { main: this.text("line.pending", { n: pending.length }), parts: [...waiting, ...stoppedPart] };
    }
    const done = counted("done");
    if (done > 0) {
      return { main: this.text("line.done", { n: done }), parts: [{ long: this.text("common.all_current") }, ...stoppedPart] };
    }
    if (down > 0) {
      const names = containers.filter(stopped).map((c4) => c4.name);
      return { main: this.count("not_running", down), parts: [{ long: names.join(", ") }] };
    }
    const composed = new Set(containers.filter((c4) => c4.stack).map((c4) => `${c4.watcher}|${c4.stack}`)).size;
    return {
      main: this.text("common.all_current"),
      parts: [
        { long: this.count("containers", containers.length), icon: "mdi:docker", short: containers.length },
        ...composed > 0 ? [{ long: this.count("projects", composed), minor: true }] : []
      ]
    };
  }
  /** Measures the line, as `measureLine()` says. */
  fitLine() {
    const fit = measureLine(this.renderRoot, this.lineFit);
    if (fit.rest !== this.lineFit.rest || fit.label !== this.lineFit.label) {
      this.lineFit = fit;
    }
  }
  /** The header: the icon and the title, or without a title the status line in its place, and the line under it. */
  header(icon, title, status, action) {
    if (this.untitled()) {
      return b2`<div class="look-header hd">
                ${icon}
                <div class="look-title hd-title hd-status" title=${status}>${status}</div>
                ${action}
            </div>`;
    }
    return b2`<div class="look-header hd">
                ${icon}
                <div class="look-title hd-title" title=${title}>${title}</div>
                ${action}
            </div>
            <div class="look-sub hd-sub" title=${status}>${status}</div>`;
  }
  /** The line of those up to date, with the button that opens them. While nothing waits it is above the list. */
  switchLine(count, quiet = false) {
    const text2 = this.text("common.current_count", { n: count });
    return b2`<div class="switch ${quiet ? "quiet" : ""}">
            <span class="switch-text" title=${text2}>${text2}</span>
            ${this.config?.read_only ? A : b2`<button class="show" aria-expanded=${this.open ? "true" : "false"} @click=${this.toggleAll}>
                          ${this.text(this.open ? "common.hide" : "common.show")}
                      </button>`}
        </div>`;
  }
  /**
   * Tiles for while nothing waits: how many containers and compose projects there are, how many containers aren't
   * running, and the age of the oldest installed image by when it was built.
   */
  tiles() {
    const containers = this.projectList.flatMap((p3) => p3.units.flatMap((u3) => u3.containers));
    const projects = new Set(containers.filter((c4) => c4.stack).map((c4) => `${c4.watcher}|${c4.stack}`)).size;
    const down = containers.filter(stopped).length;
    const oldest = containers.filter((c4) => Date.parse(c4.created) >= DOCKER_EPOCH).sort((a3, b3) => Date.parse(a3.created) - Date.parse(b3.created))[0];
    const tile = (value, name, warns = false) => b2`<div class="tile ${warns ? "warns" : ""}">
                <div class="tile-name" title=${name}>${name}</div>
                <div class="tile-value">${value}</div>
            </div>`;
    const age = oldest ? b2`<span class="tile-pair"
                  ><span class="tile-line" title=${oldest.name}>${oldest.name}</span
                  ><span class="tile-line">${this.age(oldest.created)}</span></span
              >` : "\u2013";
    return b2`<div class="tiles">
            ${tile(containers.length, this.text("tile.containers"))} ${tile(projects, this.text("tile.projects"))}
            ${tile(down, this.text("tile.not_running"), down > 0)} ${tile(age, this.text("tile.oldest_image"))}
        </div>`;
  }
  /** A count with its noun, which takes the singular for one. */
  count(key, n5) {
    return this.text(`common.${key}${n5 === 1 ? "_one" : ""}`, { n: n5 });
  }
  /** How long ago a date was, as a short count of days, months or years in the viewer's language. */
  age(date) {
    const days = Math.max(0, Math.floor((Date.now() - Date.parse(date)) / 864e5));
    const [n5, unit] = days < 60 ? [days, "day"] : days < 730 ? [Math.round(days / 30.44), "month"] : [Math.round(days / 365.25), "year"];
    const key = `${this.language()}|${unit}`;
    const format = ageFormats.get(key) ?? new Intl.NumberFormat(this.language(), { style: "unit", unit, unitDisplay: "short" });
    ageFormats.set(key, format);
    return format.format(n5);
  }
  /** The line under the title, or in its place without one: what is going on, what is waiting, or what isn't running. */
  statusText(units, followed, queue, down) {
    const installing = units.filter((u3) => running(u3, followed));
    if (installing.length > 0) {
      return this.text("common.updating", { name: installing.map((u3) => u3.name).join(", ") });
    }
    const failed = units.filter((u3) => followed.get(u3.key)?.status === "failed");
    if (failed.length > 0) {
      return this.text("common.failed", { name: failed.map((u3) => u3.name).join(", ") });
    }
    if (queue?.state === "stopped") {
      return this.text("common.queue_stopped");
    }
    const pending = units.filter((u3) => u3.pending).length;
    if (pending > 0) {
      return this.text("common.pending_count", { n: pending });
    }
    return down > 0 ? this.count("not_running", down) : this.text("common.all_current");
  }
  /** Whether the title is set empty or to spaces, the one way to have none in the editor, so the status line takes its place. */
  untitled() {
    return this.config?.title?.trim() === "";
  }
  /** A project with something to install: a panel with its name when it has several rows, then the rows. */
  pendingProject(project, active, followed, busy) {
    const rows = project.units.map(
      (unit) => active(unit) ? this.unitRow(unit, followed.get(unit.key), busy) : this.currentRow(unit, false, true)
    );
    if (project.units.length === 1) {
      return b2`<div class="plain">${rows}</div>`;
    }
    return b2`<div class="panel">${this.projectName(project)} ${rows}</div>`;
  }
  /** A project that is up to date, among the rows that open under the waiting ones. */
  currentProject(project, slot) {
    if (project.units.length === 1) {
      return b2`<div class="plain">${this.currentRow(project.units[0], false, slot)}</div>`;
    }
    return b2`<div class="panel">
            ${this.projectName(project)} ${project.units.map((unit) => this.currentRow(unit, false, slot))}
        </div>`;
  }
  /** A compose project's name with how many containers it has, a panel's first line. */
  projectName(project) {
    const containers = project.units.reduce((n5, u3) => n5 + u3.containers.length, 0);
    return b2`<div class="grp-h">
            <span class="grp-name" title=${project.name}>${project.name}</span><span class="count">${containers}</span>
        </div>`;
  }
  /**
   * A project's row while nothing waits. One with several rows has its name, how many containers it has and how many
   * of them aren't running, and opens to its rows. One with a single row is that row.
   */
  quietProject(project) {
    if (project.units.length === 1) {
      return b2`<div class="group">${this.currentRow(project.units[0], true)}</div>`;
    }
    const containers = project.units.flatMap((u3) => u3.containers);
    const down = containers.filter(stopped).length;
    const isOpen = this.opened.has(project.key);
    return b2`<div class="group">
            <button class="sum" aria-expanded=${isOpen ? "true" : "false"} @click=${() => this.toggle(project.key)}>
                <span class="info"><span class="name" title=${project.name}>${project.name}</span></span>
                <span class="end">
                    ${down > 0 ? b2`<span class="away">${this.count("not_running", down)}</span>` : A}
                    <span>${this.count("containers", containers.length)}</span>
                    <span class="chev-end"><ha-icon class="chev" icon="mdi:chevron-right"></ha-icon></span>
                </span>
            </button>
            ${this.fold(isOpen, b2`<div class="panel">${project.units.map((unit) => this.currentRow(unit))}</div>`)}
        </div>`;
  }
  /** A row with an update, or one the card has installed since the page was opened. */
  unitRow(unit, followed, busy) {
    const manual = this.manual(unit);
    const status = followed?.status ?? (unit.installing ? "running" : manual ? "manual" : "pending");
    const moved = followed?.install.from ?? {};
    const shown = status === "done" ? unit.containers.find((c4) => moved[c4.entity_id] !== c4.installed) ?? unit.containers[0] : unit.containers.find((c4) => c4.pending) ?? unit.containers[0];
    const from = status === "done" ? moved[shown.entity_id] ?? "" : shown.installed;
    const to = status === "done" ? shown.installed : shown.latest;
    const label = this.text("common.install", { name: unit.name });
    const failure = followed?.reason ? this.text(`error.${followed.reason}`, { version: shown.installed, message: followed.install.error ?? "" }) : followed?.install.error ?? "";
    const installs = !manual && (status === "pending" || status === "failed" || status === "not_run");
    return b2`
            <div class="row unit" role="button" tabindex="0" @click=${() => this.moreInfo(unit)} @keydown=${this.onKey(unit)}>
                ${this.statusIcon(status)}
                <div class="info">
                    <div class="name">
                        ${unit.name}${this.serviceCount(unit, followed)}${installs && status === "pending" ? A : b2`<span class="pill ${status}">${this.text(`status.${status}`)}</span>`}
                    </div>
                    <span class="ver"
                        ><span class="old"
                            >${from} <span class="arrow"><ha-icon icon="mdi:arrow-right"></ha-icon>→</span></span
                        >
                        <span class="new">${to}</span></span
                    >
                </div>
                <div class="end">
                    ${installs && !this.config?.read_only ? b2`<button
                                  class="install"
                                  ?disabled=${busy}
                                  title=${label}
                                  aria-label=${label}
                                  @click=${(event) => this.install(event, unit)}
                              >
                                  <ha-icon icon="mdi:arrow-up"></ha-icon>
                              </button>` : A}
                </div>
            </div>
            ${status === "failed" && failure ? b2`<div class="errline">${failure}</div>` : A}
        `;
  }
  /**
   * An up-to-date row with its version, and a mark when a container of it isn't running. As a compose project's own
   * row while nothing waits it is as tall as the rows that open. Beside waiting rows it keeps their icon's slot empty,
   * so the names start at one line.
   */
  currentRow(unit, own = false, slot = false) {
    const down = unit.containers.some(stopped);
    return b2`<div
            class="row sib ${own ? "own" : ""} ${down || own ? "" : "muted"}"
            role="button"
            tabindex="0"
            @click=${() => this.moreInfo(unit)}
            @keydown=${this.onKey(unit)}
        >
            ${slot ? b2`<span class="ico slot"></span>` : A}
            <div class="info">
                <div class="name">
                    ${unit.name}${this.serviceCount(unit)}${down ? b2`<span class="pill stopped">${this.text("status.stopped")}</span>` : A}
                </div>
            </div>
            <div class="end"><span class="ver">${unit.containers[0].installed}</span></div>
        </div>`;
  }
  /** A waiting row's icon, which tells how its install is going. */
  statusIcon(status) {
    const icons = {
      pending: "mdi:docker",
      manual: "mdi:hand-back-right-outline",
      queued: "mdi:timer-sand",
      not_run: "mdi:minus-circle-outline",
      running: "mdi:sync",
      done: "mdi:check",
      failed: "mdi:alert-circle-outline"
    };
    return b2`<ha-icon class="ico ${status} ${status === "running" ? "spin" : ""}" icon=${icons[status]}></ha-icon>`;
  }
  /** "5 services", or "2/5 services" while they install. Nothing for a row of one container. */
  serviceCount(unit, followed) {
    const n5 = unit.containers.length;
    if (n5 < 2) {
      return A;
    }
    const label = followed?.status === "running" ? this.text("common.services_done", { done: servicesDone(unit, followed.install), n: n5 }) : this.text("common.services", { n: n5 });
    return b2`<span class="count">${label}</span>`;
  }
  /** Content that slides open and shut. A shut one stays in the page, so the change can be animated. */
  fold(isOpen, content) {
    return b2`<div class="fold ${isOpen ? "open" : ""}" ?inert=${!isOpen}>
            <div class="fold-in">${content}</div>
        </div>`;
  }
  async install(event, unit) {
    event.stopPropagation();
    if (!this.hass) {
      return;
    }
    const pending = unit.containers.filter((c4) => c4.pending);
    if (queueEntityId(this.hass) !== void 0) {
      const installs = new Map(this.installs);
      installs.delete(unit.key);
      this.installs = installs;
      this.call("enqueue", { entity_id: pending.map((c4) => c4.entity_id) });
      return;
    }
    const install = {
      at: Date.now(),
      from: Object.fromEntries(unit.containers.map((c4) => [c4.entity_id, c4.installed])),
      targets: Object.fromEntries(unit.containers.map((c4) => [c4.entity_id, c4.pending ? c4.latest : c4.installed])),
      started: false
    };
    this.installs = new Map(this.installs).set(unit.key, install);
    this.now = Date.now();
    try {
      await this.hass.callService("update", "install", {}, { entity_id: pending.map((c4) => c4.entity_id) });
    } catch (error) {
      const message2 = error instanceof Error ? error.message : String(error?.message ?? error);
      this.installs = new Map(this.installs).set(unit.key, { ...install, error: message2 });
    }
  }
  /** A row whose update is made by hand, which WUD can't install, so the card offers no install for it. */
  manual(unit) {
    const manual = this.config?.manual ?? [];
    return unit.containers.some((c4) => manual.includes(c4.entity_id));
  }
  /** Opens a row's entity from the keyboard, as a click does. */
  onKey(unit) {
    return (event) => {
      if (event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) {
        event.preventDefault();
        this.moreInfo(unit);
      }
    };
  }
  /** The queue's one button: update everything waiting, stop the run, try again after a failure, or clear a finished run. */
  queueAction(queue, units, followed) {
    if (queue.state === "running") {
      return this.actionButton(
        this.text(queue.stopping ? "common.stopping" : "common.stop"),
        "mdi:stop",
        queue.stopping,
        () => this.call("stop"),
        true
      );
    }
    if (queue.state === "failed") {
      return this.hass && retryable(this.hass, queue) ? this.actionButton(this.text("common.retry"), "mdi:refresh", false, () => this.call("retry")) : this.actionButton(this.text("common.clear"), "mdi:check", false, () => this.call("clear"));
    }
    const waiting = units.filter((u3) => u3.pending && !this.manual(u3) && !["queued", "running"].includes(followed.get(u3.key)?.status ?? "")).flatMap((u3) => u3.containers.filter((c4) => c4.pending).map((c4) => c4.entity_id));
    if (waiting.length > 0) {
      return this.actionButton(
        this.text("common.update_all"),
        "mdi:update",
        false,
        () => this.call("enqueue", { entity_id: waiting })
      );
    }
    if (queue.items.some((i5) => i5.status === "done")) {
      return this.actionButton(this.text("common.clear"), "mdi:check", false, () => this.call("clear"));
    }
    return A;
  }
  /** The header's button, which gives up its text for its icon where the text would cut the title short. Stopping the run keeps both. */
  actionButton(label, icon, disabled, action, ends = false) {
    return b2`<button
            class="action ${ends ? "ghost" : ""}"
            title=${label}
            aria-label=${label}
            ?disabled=${disabled || this.acting}
            @click=${action}
        >
            <ha-icon icon=${icon}></ha-icon><span class="look-line-label">${label}</span>
        </button>`;
  }
  call(service, data = {}) {
    if (!this.hass) {
      return;
    }
    this.acting = true;
    void this.hass.callService("wud_queue", service, data).catch(() => void 0).finally(() => this.acting = false);
  }
  /** A thin bar with a segment per item of the queue, coloured by how it went. */
  progress(queue) {
    return b2`<div class="bar" role="presentation">
            ${queue.items.map((item) => b2`<span class="seg ${item.status}" title=${item.name}></span>`)}
        </div>`;
  }
  moreInfo(unit) {
    this.dispatchEvent(
      new CustomEvent("hass-more-info", {
        detail: { entityId: unit.containers[0].entity_id },
        bubbles: true,
        composed: true
      })
    );
  }
  projects() {
    if (!this.hass || !this.config) {
      return [];
    }
    const hass = this.hass;
    const ids = selectedEntities(hass, this.config);
    const installing = /* @__PURE__ */ new Set([
      ...[...this.installs.values()].flatMap((install) => Object.keys(install.targets)),
      ...(queueOf(hass)?.items ?? []).flatMap((item) => item.entities.map((e5) => e5.entity_id))
    ]);
    for (const id of installing) {
      if (!ids.includes(id) && this.known.has(id) && hass.states[id] !== void 0) {
        ids.push(id);
      }
    }
    const containers = ids.map((id) => {
      const state = hass.states[id];
      const container = state && isWud(state) ? containerOf(state) : void 0;
      if (container) {
        this.known.set(id, container);
      }
      return container ?? this.known.get(id);
    }).filter((c4) => c4 !== void 0);
    for (const id of this.known.keys()) {
      if (hass.states[id] === void 0) {
        this.known.delete(id);
      }
    }
    return projectsOf(containers);
  }
  text(key, values = {}) {
    return translate(this.language(), key).replace(
      /\{(\w+)\}/g,
      (match, name) => name in values ? String(values[name]) : match
    );
  }
  language() {
    return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
  }
  static get styles() {
    return [
      lookHeader,
      lookLine,
      lookMessage,
      lookScroll,
      i`
                /* A column held to its rows: the header and the bottom line stay put and the list scrolls. */
                ha-card {
                    /* ha-card's own transition covers every property, so a change of its height would animate. */
                    transition: none;
                    box-sizing: border-box;
                    display: flex;
                    flex-direction: column;
                    overflow: hidden;
                    padding: 16px;
                    container-type: inline-size;
                    --wq-info: var(--info-color, #039be5);
                    --wq-neutral: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                    /* How far a row's hover reaches past its text. */
                    --wq-tint: 6px;
                }

                /* Under 400 px the card's padding is 12 px. A hover still reaches 4 px. */
                ha-card.narrow {
                    padding: 12px;
                    --look-pad: 12px;
                    --wq-tint: 4px;
                }

                /* The scrollbar is 1 px out of the padding's middle, so it stays off a row's hover. */
                .narrow .list {
                    --look-before-bar: 5px;
                }

                button {
                    font: inherit;
                    color: inherit;
                    background: none;
                    border: 0;
                    padding: 0;
                    text-align: left;
                    cursor: pointer;
                }

                button:focus-visible,
                .row:focus-visible {
                    outline: 2px solid var(--primary-color);
                    outline-offset: -2px;
                }

                .action:focus-visible,
                .show:focus-visible,
                .install:focus-visible {
                    outline-offset: 1px;
                }

                /* The disc before the title takes the colour of the card's state. Green is for nothing to do. */
                :is(.hd-icon, .line-tone).current {
                    --look-state: var(--success-color, #43a047);
                }

                :is(.hd-icon, .line-tone):is(.pending, .running) {
                    --look-state: var(--wq-info);
                }

                :is(.hd-icon, .line-tone).stopped {
                    --look-state: var(--warning-color, #ffa600);
                }

                :is(.hd-icon, .line-tone).failed {
                    --look-state: var(--error-color, #db4437);
                }

                /* The line says the card's status in the state's colour, as the disc beside it. Not named line, which
                   when_quiet's line already is. */
                .line-tone {
                    color: var(--look-state);
                }

                .as-line .warns {
                    color: var(--warning-color, #ffa600);
                }

                /* On a narrow line the button is its icon, as the header's on a tight card. */
                .look-line-iconic .action {
                    width: 32px;
                    height: 32px;
                    padding: 0;
                    border-radius: 50%;
                    justify-content: center;
                    --mdc-icon-size: 20px;
                }

                .look-line-iconic .action ha-icon {
                    display: inline-flex;
                }

                /* With no title, the status line takes its place beside the icon, at its own size. */
                .hd-title.hd-status {
                    font-size: 12px;
                    line-height: 16px;
                }

                /* The texts above the list and the line under it keep to one line, cut short with their text as a tooltip. */
                .hd-sub,
                .grp-name,
                .switch-text,
                .tile-name,
                .tile-value {
                    min-width: 0;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }

                /* How many of the listed containers have no row. */
                .unshown {
                    margin-top: 8px;
                }

                /* The card's one call to action, so it looks like one on any theme. */
                .action {
                    flex: none;
                    display: flex;
                    align-items: center;
                    gap: 4px;
                    font-size: 12px;
                    line-height: 18px;
                    font-weight: 500;
                    color: var(--text-primary-color, #fff);
                    background: var(--primary-color);
                    border-radius: 999px;
                    padding: 5px 12px;
                    white-space: nowrap;
                    --mdc-icon-size: 16px;
                }

                .action ha-icon {
                    display: none;
                }

                /* Stopping the run: the error colour says that it ends something. */
                .action.ghost {
                    color: var(--primary-text-color);
                    background: color-mix(in srgb, var(--error-color, #db4437) 15%, transparent);
                }

                .action.ghost ha-icon {
                    display: inline-flex;
                }

                .action:disabled {
                    opacity: 0.5;
                    cursor: default;
                }

                .bar {
                    flex: none;
                    display: flex;
                    gap: 3px;
                    margin-top: 8px;
                }

                .seg {
                    flex: 1 1 0;
                    height: 4px;
                    border-radius: 2px;
                    background-color: color-mix(in srgb, var(--secondary-text-color) 14%, transparent);
                    transition: background-color 0.6s ease-out;
                }

                .seg.running {
                    background-color: color-mix(in srgb, var(--wq-info) 60%, transparent);
                }

                .seg.done {
                    background-color: var(--success-color, #43a047);
                }

                .seg.failed {
                    background-color: var(--error-color, #db4437);
                }

                /* What there is while nothing waits, two tiles side by side. */
                .tiles {
                    flex: none;
                    display: grid;
                    grid-template-columns: repeat(2, minmax(0, 1fr));
                    gap: 8px;
                    margin-top: 10px;
                }

                .tile {
                    min-width: 0;
                    padding: 8px 10px;
                    border-radius: 12px;
                    background: color-mix(in srgb, var(--secondary-text-color) 6%, transparent);
                }

                .tile-name {
                    font-size: 12px;
                    line-height: 16px;
                    color: var(--secondary-text-color);
                }

                .tile-value {
                    font-size: 24px;
                    line-height: 30px;
                }

                /* Two lines in the 30 px of one value, both in the text colour. */
                .tile-pair {
                    display: flex;
                    flex-direction: column;
                    min-width: 0;
                    font-size: 13px;
                    line-height: 15px;
                    color: var(--primary-text-color);
                }

                .tile-line {
                    min-width: 0;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }

                .tile.warns .tile-value {
                    color: var(--warning-color, #ffa600);
                }

                /*
                 * The room above it is a margin, so the scrollbar starts where the first row does. A row's hover reaches
                 * past its text at both ends: the list makes room for it at its start, and at its end it is the room the
                 * scrollbar leaves.
                 */
                .list {
                    flex: 1 1 auto;
                    min-height: 0;
                    margin-top: 10px;
                    margin-inline-start: calc(-1 * var(--wq-tint));
                    padding-inline-start: var(--wq-tint);
                }

                /*
                 * The scrollbar starts and ends where the list's content does: at a panel's edge, and otherwise at the text
                 * of the first and last rows, whose paddings the track leaves out.
                 */
                .list::-webkit-scrollbar-track {
                    margin-block: 4px;
                }

                .list:has(.group)::-webkit-scrollbar-track {
                    margin-block: 13px;
                }

                .list:has(.body > .panel:first-child, .body > .fold:first-child .rest > .panel:first-child)::-webkit-scrollbar-track {
                    margin-top: 0;
                }

                .list:has(
                        .body > .panel:last-child,
                        .body > .panel:has(+ .fold:not(.open)),
                        .body > .fold.open .rest > .panel:last-child
                    )::-webkit-scrollbar-track {
                    margin-bottom: 0;
                }

                .list:has(.group:last-child > .fold.open)::-webkit-scrollbar-track {
                    margin-bottom: 8px;
                }

                /* Following its content, the list is as tall as its rows, up to the height the config gives it. */
                .follows > .list {
                    flex: 0 1 auto;
                    max-height: var(--wq-list);
                }

                /* The list's end keeps off the line under it. */
                .list + .switch {
                    margin-top: 8px;
                }

                /* Following its content, the line under the list is at the card's end, whatever a whole row leaves over. */
                .follows > .list:not(:last-child) {
                    margin-bottom: 8px;
                }

                .follows > .list + .switch {
                    margin-top: auto;
                }

                /* The card slides to its new height with the fold that changes it. */
                ha-card.look-sliding {
                    transition: min-height var(--ha-animation-duration-normal, 250ms) ease;
                }

                .fold {
                    display: grid;
                    grid-template-rows: 0fr;
                    min-width: 0;
                    transition: grid-template-rows var(--ha-animation-duration-normal, 250ms) ease;
                }

                .fold.open {
                    grid-template-rows: 1fr;
                }

                /* It clips what slides, so it reaches as far as a row's hover does. */
                .fold-in {
                    min-height: 0;
                    overflow: hidden;
                    margin: 0 calc(-1 * var(--wq-tint));
                    padding: 0 var(--wq-tint);
                }

                /* A panel is 10 px from what is before and after it, among the waiting rows and among those that open under them. */
                :is(.body, .rest) > * + .panel,
                :is(.body, .rest) > .panel + .plain,
                .body > * + .fold .rest {
                    margin-top: 10px;
                }

                .grp-h {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    padding: 6px 0 7px;
                    font-size: 14px;
                    line-height: 18px;
                    font-weight: 600;
                }

                .grp-name {
                    flex: 0 1 auto;
                }

                .grp-h .count {
                    margin-left: 0;
                    font-weight: 400;
                }

                /*
                 * A compose project is a panel, its name the first line, so what belongs to it is plain to see. The
                 * paddings leave a lit row 4 px from the panel's bottom edge, and the name as much room under it as above.
                 */
                .panel {
                    padding: 4px calc(var(--wq-tint) + 4px) 2px;
                    border-radius: 10px;
                    background: color-mix(in srgb, var(--secondary-text-color) 6%, transparent);
                }

                .panel:not(:has(.grp-h)) {
                    padding-top: 1px;
                }

                /*
                 * A rule above each waiting row but the first after a panel's name, and above each project's row while
                 * nothing waits but the first. It is a line of its own, as wide as the row's text, as one drawn by the row
                 * would bend with its corners.
                 */
                .row.unit::before,
                .group + .group > :is(.sum, .row)::before {
                    content: "";
                    position: absolute;
                    top: 0;
                    left: var(--wq-tint);
                    right: var(--wq-tint);
                    border-top: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
                }

                .grp-h + .row.unit::before,
                :is(.body, .rest) > .plain:first-child > .row.unit::before,
                .panel + .plain > .row.unit::before {
                    content: none;
                }

                .row,
                .sum {
                    position: relative;
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    width: calc(100% + 2 * var(--wq-tint));
                    box-sizing: border-box;
                    margin: 0 calc(-1 * var(--wq-tint));
                    /* A pixel more above than under, as the lit area is: what the row holds is in the lit area's middle. */
                    padding: 3px var(--wq-tint) 2px;
                    border-radius: 8px;
                    min-height: 40px;
                    cursor: pointer;
                }

                /*
                 * What lights on hover is drawn inside the row and reaches 4 px past the row's text at both ends, which
                 * keeps it off the scrollbar. It is 2 px off the rule above the row and the one under it.
                 */
                .row {
                    /* Keeps the lit area behind the row's own content and in front of what is behind the row. */
                    isolation: isolate;
                }

                .row::after {
                    content: "";
                    position: absolute;
                    inset: 3px calc(var(--wq-tint) - 4px) 2px;
                    z-index: -1;
                    border-radius: 8px;
                }

                .sum,
                .row.own {
                    min-height: 44px;
                }

                /* A row outside a panel is as far in as a panel's rows, so every icon, name, version and button is in one column. */
                .plain {
                    padding: 0 calc(var(--wq-tint) + 4px);
                }

                /* The button's place, kept by a row without one. */
                .row.unit > .end {
                    width: 32px;
                }

                /*
                 * A fold's chevron at a row's end stands where the row's content ends, as the row's start does. The
                 * arrow is narrower than its 20 px icon, so the icon is in a box that shows 15 px of it: pointing right
                 * the arrow ends 2 px short of the box's end, pointing down at it. The box clips, so the icon's corners
                 * reach nowhere as it turns, and nothing scrolls sideways for them.
                 */
                .chev-end {
                    flex: none;
                    width: 15px;
                    height: 20px;
                    overflow: hidden;
                }

                .chev-end > .chev {
                    display: flex;
                    width: 20px;
                }

                /* Points right while its fold is shut and turns down as it opens. */
                .chev {
                    flex: none;
                    --mdc-icon-size: 20px;
                    color: var(--secondary-text-color);
                    transition: transform var(--ha-animation-duration-normal, 250ms) ease;
                }

                .sum[aria-expanded="true"] .chev {
                    transform: rotate(90deg);
                }

                /* An opened project's panel keeps off the rule of the project after it. */
                .sum ~ .fold .panel {
                    margin-bottom: 8px;
                }

                .ico {
                    flex: none;
                    display: flex;
                    --mdc-icon-size: 20px;
                    color: var(--secondary-text-color);
                }

                .ico.running {
                    color: var(--wq-info);
                }

                .ico.done {
                    color: var(--success-color, #43a047);
                }

                .ico.failed {
                    color: var(--error-color, #db4437);
                }

                .ico.slot {
                    width: 20px;
                }

                .info {
                    flex: 1 1 auto;
                    min-width: 0;
                    display: block;
                }

                /* Names and versions wrap rather than being cut, digests and long build tags included. */
                .name,
                .ver {
                    display: block;
                    line-height: 1.3;
                    overflow-wrap: anywhere;
                }

                /* The name with its count and its status, which go to a new line, from its start, when they don't fit. */
                .name {
                    display: flex;
                    flex-wrap: wrap;
                    align-items: center;
                    gap: 2px 6px;
                    font-size: 14px;
                }

                .ver {
                    font-family: var(--ha-font-family-code, ui-monospace, monospace);
                    font-size: 12px;
                    color: var(--secondary-text-color);
                }

                .ver .new {
                    color: var(--primary-color);
                    font-weight: 500;
                }

                /*
                 * The old version with its arrow and the new one each break inside only when wider than the line, so a version
                 * that doesn't fit on one line has the new one whole on a line of its own.
                 */
                .ver .old,
                .ver .new {
                    display: inline-block;
                    max-width: 100%;
                }

                /*
                 * The monospace font's arrow is a small dash low on the line, so an icon centred on the digits is drawn in its
                 * place. The arrow stays as text, for reading aloud and copying. Clipped, the box's baseline is its bottom
                 * edge, which puts the icon's middle on the digits' middle. The box is as wide as the arrow's own 9.3 px, so the
                 * line is hardly longer than with the font's arrow.
                 */
                .ver .arrow {
                    display: inline-block;
                    overflow: hidden;
                    width: 10px;
                    height: 14px;
                    vertical-align: -2.5px;
                    font-size: 0;
                    --mdc-icon-size: 14px;
                }

                .ver .arrow ha-icon {
                    display: block;
                    margin-left: -2px;
                }

                .end {
                    flex: none;
                    max-width: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: flex-end;
                    gap: 6px;
                    color: var(--secondary-text-color);
                }

                /* A project's row while nothing waits: its counts are at its end, and go under its name where they don't fit beside it. */
                .sum {
                    flex-wrap: wrap;
                    row-gap: 0;
                }

                .sum .info {
                    flex: 1 0 auto;
                    max-width: 100%;
                }

                .sum .end {
                    max-width: 100%;
                    margin-left: auto;
                    flex-wrap: wrap;
                    gap: 0 8px;
                    font-size: 12px;
                    white-space: nowrap;
                }

                .away {
                    color: var(--warning-color, #ffa600);
                }

                .muted {
                    opacity: 0.62;
                }

                .count {
                    display: inline-block;
                    font-size: 12px;
                    line-height: 18px;
                    color: var(--secondary-text-color);
                    background: var(--wq-neutral);
                    border-radius: 999px;
                    padding: 0 8px;
                    margin-left: 6px;
                    white-space: nowrap;
                }

                .name > .count,
                .name > .pill {
                    margin-left: 0;
                }

                /* Out by 2 px, which leaves its 28 px hover disc 4 px from the lit row's end, as the text is from its start. */
                .install {
                    margin-right: -2px;
                    width: 32px;
                    height: 32px;
                    border-radius: 50%;
                    color: var(--secondary-text-color);
                    display: grid;
                    place-items: center;
                    --mdc-icon-size: 20px;
                }

                .install:disabled {
                    opacity: 0.35;
                    cursor: default;
                }

                .pill {
                    display: inline-flex;
                    align-items: center;
                    font-size: 12px;
                    line-height: 18px;
                    border-radius: 999px;
                    padding: 0 8px;
                    white-space: nowrap;
                    background: var(--wq-neutral);
                    color: var(--secondary-text-color);
                }

                .pill.running {
                    background: color-mix(in srgb, var(--wq-info) 15%, transparent);
                    color: var(--wq-info);
                }

                .pill.done {
                    background: color-mix(in srgb, var(--success-color, #43a047) 15%, transparent);
                    color: var(--success-color, #43a047);
                }

                .pill.failed {
                    background: color-mix(in srgb, var(--error-color, #db4437) 15%, transparent);
                    color: var(--error-color, #db4437);
                }

                .pill.stopped {
                    background: color-mix(in srgb, var(--warning-color, #ffa600) 15%, transparent);
                    color: var(--warning-color, #ffa600);
                }

                .spin {
                    animation: spin 1.4s linear infinite;
                }

                @keyframes spin {
                    to {
                        transform: rotate(360deg);
                    }
                }

                /* A notice belongs to the row above it: it keeps off that row's hover and is as wide as it. */
                .errline {
                    margin: 2px -4px;
                    padding: 6px 9px;
                    border-radius: 8px;
                    font-size: 12px;
                    color: var(--error-color, #db4437);
                    background: color-mix(in srgb, var(--error-color, #db4437) 10%, transparent);
                }

                /* As the last thing a panel shows, a notice is as far from its end as from its sides. */
                .panel > .errline:last-child {
                    margin-bottom: 0;
                }

                /* A thin row that can't fit its name and version side by side puts the version under the name. */
                .row.sib {
                    min-height: 26px;
                    padding-top: 2px;
                    padding-bottom: 1px;
                    flex-wrap: wrap;
                    row-gap: 0;
                }

                .row.sib.own {
                    min-height: 44px;
                }

                /*
                 * A pill on the name's line keeps 3 px off the lit row's edges, also where the line wraps. So a row with
                 * its versions under the name is taller than one with them beside it, and so is a thin row with a pill.
                 */
                ha-card:not(.beside) .row.unit {
                    padding-top: 6px;
                    padding-bottom: 5px;
                }

                .row.sib:not(.own):has(.pill, .count) {
                    min-height: 30px;
                    padding-top: 6px;
                    padding-bottom: 5px;
                }

                .row.sib:not(.own) .name {
                    font-size: 13px;
                }

                .row.sib .info {
                    flex: 1 0 auto;
                    max-width: 100%;
                }

                .row.sib .end {
                    margin-left: auto;
                    max-width: 100%;
                }

                .switch {
                    flex: none;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 8px;
                    width: 100%;
                    box-sizing: border-box;
                    border-top: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
                    padding-top: 9px;
                    font-size: 12px;
                    line-height: 18px;
                    color: var(--secondary-text-color);
                }

                /* While nothing waits, the line of those up to date is above the list. */
                .switch.quiet {
                    margin-top: 10px;
                }

                /* Where the button's text would cut the title short, as measured, the button is only its icon. */
                .tight .action {
                    width: 32px;
                    height: 32px;
                    padding: 0;
                    border-radius: 50%;
                    justify-content: center;
                    --mdc-icon-size: 20px;
                }

                .tight .action ha-icon {
                    display: inline-flex;
                }

                .tight .action span {
                    display: none;
                }

                /*
                 * A waiting row's versions go beside its name when every waiting row's fit there, as measured, on one
                 * line. Its name wraps between words only, as its longest word was measured to fit.
                 */
                .beside .row.unit > .info {
                    display: flex;
                    align-items: baseline;
                    justify-content: space-between;
                    gap: 16px;
                }

                .beside .row.unit > .info > .name {
                    overflow-wrap: break-word;
                }

                .beside .row.unit > .info > .ver {
                    flex: none;
                    white-space: nowrap;
                    text-align: end;
                }

                /*
                 * An up-to-date row beside waiting ones keeps a button's 32 px and the gap free, as they do, so every version
                 * ends at the same line.
                 */
                .beside .row.sib:has(.slot) {
                    padding-right: calc(var(--wq-tint) + 42px);
                }

                /* Measuring: each name at its longest word, never broken inside one, beside its whole version. */
                .measuring .row.unit > .info > .name {
                    flex: none;
                    width: min-content;
                    overflow-wrap: normal;
                }

                /* A touch leaves nothing lit, and nothing lights in the primary colour, which is for what is chosen. */
                @media (hover: hover) {
                    /* A row opens its entity. */
                    .row:hover::after {
                        background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                    }

                    .sum:hover .chev,
                    .show:hover {
                        color: var(--primary-text-color);
                    }

                    /*
                     * A click of its own on a row that is lit already, so its disc is a tint on the row's: 28 px inside
                     * the button's 32, which keeps it off the lit row's edges.
                     */
                    .install:not(:disabled):hover {
                        color: var(--primary-text-color);
                        background: radial-gradient(
                            closest-side,
                            color-mix(in srgb, var(--secondary-text-color) 24%, transparent) calc(100% - 2.5px),
                            transparent calc(100% - 2px)
                        );
                    }

                    .action.ghost:not(:disabled):hover {
                        filter: none;
                        background: color-mix(in srgb, var(--error-color, #db4437) 26%, transparent);
                    }

                    .action:not(:disabled):hover {
                        filter: brightness(1.1);
                    }
                }

                @media (prefers-reduced-motion: reduce) {
                    .spin {
                        animation: none;
                    }

                    .fold,
                    .chev,
                    .seg,
                    ha-card.look-sliding {
                        transition: none;
                    }
                }
            `,
      fadeStyles
    ];
  }
};
__decorateClass([
  n4({ attribute: false })
], WudQueueCard.prototype, "hass", 2);
__decorateClass([
  n4({ attribute: false })
], WudQueueCard.prototype, "layout", 2);
__decorateClass([
  r5()
], WudQueueCard.prototype, "config", 2);
__decorateClass([
  r5()
], WudQueueCard.prototype, "open", 2);
__decorateClass([
  r5()
], WudQueueCard.prototype, "opened", 2);
__decorateClass([
  r5()
], WudQueueCard.prototype, "installs", 2);
__decorateClass([
  r5()
], WudQueueCard.prototype, "now", 2);
__decorateClass([
  r5()
], WudQueueCard.prototype, "acting", 2);
__decorateClass([
  r5()
], WudQueueCard.prototype, "sliding", 2);
__decorateClass([
  r5()
], WudQueueCard.prototype, "narrow", 2);
__decorateClass([
  r5()
], WudQueueCard.prototype, "tight", 2);
__decorateClass([
  r5()
], WudQueueCard.prototype, "lineFit", 2);
__decorateClass([
  r5()
], WudQueueCard.prototype, "beside", 2);
WudQueueCard = __decorateClass([
  t3("wud-queue-card")
], WudQueueCard);
export {
  WudQueueCard
};
