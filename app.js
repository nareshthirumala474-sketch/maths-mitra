/* MATHS MITRA – interactive features. Plain JavaScript, no libraries. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function el(tag, attrs, html) { var e = document.createElement(tag); if (attrs) for (var k in attrs) e.setAttribute(k, attrs[k]); if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* ---------- number helpers ---------- */
  var ONES = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
  var TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
  function w2(n) { if (n < 20) return ONES[n]; var t = Math.floor(n / 10), o = n % 10; return TENS[t] + (o ? "-" + ONES[o] : ""); }
  function w3(n) { var h = Math.floor(n / 100), r = n % 100, p = []; if (h) p.push(ONES[h] + " hundred"); if (r) p.push(w2(r)); return p.join(" "); }
  function words(n) {
    if (n === 0) return "Zero";
    var p = [], cr = Math.floor(n / 1e7); n %= 1e7; var lk = Math.floor(n / 1e5); n %= 1e5; var th = Math.floor(n / 1000); n %= 1000;
    if (cr) p.push(words(cr).toLowerCase() + " crore"); if (lk) p.push(w2(lk) + " lakh"); if (th) p.push(w2(th) + " thousand"); if (n) p.push(w3(n));
    var s = p.join(" "); return s.charAt(0).toUpperCase() + s.slice(1);
  }
  function indian(n) { var s = String(n); if (s.length <= 3) return s; var last = s.slice(-3), head = s.slice(0, -3); return head.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + "," + last; }
  function expanded(n) { var s = String(n), out = []; for (var i = 0; i < s.length; i++) if (s[i] !== "0") out.push(s[i] + "0".repeat(s.length - i - 1)); return out.join(" + ") || "0"; }
  var PLACES = ["Ones", "Tens", "Hundreds", "Thousands", "Ten thousands", "Lakhs", "Ten lakhs", "Crores", "Ten crores"];
  function num(v) { var n = parseInt(String(v).replace(/[, ]/g, ""), 10); return isNaN(n) ? null : n; }
  function speak(t) { try { if (window.speechSynthesis) { var u = new SpeechSynthesisUtterance(t); u.lang = "en-IN"; speechSynthesis.cancel(); speechSynthesis.speak(u); } } catch (e) {} }

  /* ---------- answer show/hide ---------- */
  var tog = $("#toggleAnswers");
  if (tog) {
    tog.addEventListener("click", function () {
      var hidden = document.body.classList.toggle("hide-answers");
      tog.textContent = hidden ? "👀 Show all answers" : "🙈 Hide answers (try first)";
      $$(".ans.show").forEach(function (a) { a.classList.remove("show"); });
    });
    document.addEventListener("click", function (e) { var a = e.target.closest && e.target.closest(".ans"); if (a && document.body.classList.contains("hide-answers")) a.classList.toggle("show"); });
  }
  var openAll = $("#openSteps");
  if (openAll) openAll.addEventListener("click", function () {
    var d = $$("details.steps"), anyClosed = d.some(function (x) { return !x.open; });
    d.forEach(function (x) { x.open = anyClosed; }); openAll.textContent = anyClosed ? "📘 Close all steps" : "📖 Open all steps";
  });

  /* ---------- page jump ---------- */
  $$("select.jump").forEach(function (s) { s.addEventListener("change", function () { if (s.value) location.href = s.value; }); });

  /* ---------- practice quiz with instant checking ---------- */
  function norm(s) { return String(s).toLowerCase().replace(/₹|rs\.?|rupees/g, "").replace(/[\s,]/g, "").replace(/\.$/, ""); }
  function isNum(s) { return /^-?\d+(\.\d+)?$/.test(norm(s)); }
  function correct(given, q) {
    var g = norm(given); if (!g) return null;
    var all = [q.a].concat(q.accept || []);
    for (var i = 0; i < all.length; i++) {
      var a = norm(all[i]);
      if (g === a) return true;
      if (isNum(all[i])) { var m = g.match(/-?\d+(\.\d+)?/); if (m && parseFloat(m[0]) === parseFloat(a) && g.replace(m[0], "").length <= 12) return true; }
    }
    return false;
  }
  var pdata = $("#practice-data");
  if (pdata) {
    var Qs = JSON.parse(pdata.textContent), box = $("#practice-list"), state = [];
    Qs.forEach(function (q, i) {
      var d = el("div", { "class": "pq" });
      d.innerHTML = '<div class="q"><b>' + (i + 1) + ".</b> " + esc(q.q) + "</div>";
      var row = el("div", { "class": "row" }), inp;
      if (q.opts) {
        q.opts.forEach(function (o) {
          var b = el("button", { "class": "btn small opt", type: "button" }, esc(o));
          b.addEventListener("click", function () { $$(".opt", row).forEach(function (x) { x.classList.remove("sel"); }); b.classList.add("sel"); state[i] = o; check(); });
          row.appendChild(b);
        });
      } else {
        inp = el("input", { type: "text", inputmode: isNum(q.a) ? "decimal" : "text", placeholder: "Your answer", "aria-label": "Answer " + (i + 1) });
        var cb = el("button", { "class": "btn small", type: "button" }, "Check");
        inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { state[i] = inp.value; check(); } });
        cb.addEventListener("click", function () { state[i] = inp.value; check(); });
        row.appendChild(inp); row.appendChild(cb);
      }
      var fb = el("span", { "class": "fb" }); row.appendChild(fb);
      d.appendChild(row);
      if (q.hint) d.appendChild(el("div", { "class": "hint" }, "💡 " + esc(q.hint)));
      box.appendChild(d);
      function check() {
        var r = correct(state[i], q);
        d.classList.remove("ok", "no"); fb.className = "fb";
        if (r === null) { fb.textContent = "Type an answer first."; return; }
        if (r) { d.classList.add("ok"); fb.classList.add("ok"); fb.textContent = "✔ Correct! Well done."; }
        else { d.classList.add("no"); fb.classList.add("no"); fb.textContent = "✘ Try again."; }
        q._r = r; score();
      }
      q._show = function () { fb.className = "fb ok"; fb.innerHTML = "Answer: <span class='ans'>" + esc(q.a) + "</span>"; };
    });
    function score() { var done = Qs.filter(function (q) { return q._r !== undefined; }).length, ok = Qs.filter(function (q) { return q._r; }).length; $("#score").textContent = "Score: " + ok + " / " + Qs.length + (done === Qs.length ? (ok === Qs.length ? "  🏆 Maths Champion!" : ok >= Qs.length * 0.6 ? "  🌟 Super Solver!" : "  💪 Keep going!") : ""); }
    var sb = $("#showPractice"); if (sb) sb.addEventListener("click", function () { Qs.forEach(function (q) { q._show(); }); });
    var rb = $("#resetPractice"); if (rb) rb.addEventListener("click", function () { location.hash = "practice"; location.reload(); });
  }

  /* ---------- search (home) ---------- */
  var sIn = $("#search"), res = $("#results");
  if (sIn && window.MM_INDEX) {
    var run = function () {
      var q = sIn.value.trim().toLowerCase(); res.innerHTML = "";
      if (!q) { $("#allPages").style.display = ""; return; }
      $("#allPages").style.display = "none";
      var terms = q.split(/\s+/), hits = window.MM_INDEX.map(function (p) {
        var t = (p.title + " " + p.te + " " + p.text).toLowerCase(), s = 0;
        terms.forEach(function (w) { if (t.indexOf(w) >= 0) s += (p.title.toLowerCase().indexOf(w) >= 0 ? 5 : 1); else s -= 100; });
        return { p: p, s: s };
      }).filter(function (h) { return h.s > 0; }).sort(function (a, b) { return b.s - a.s; });
      if (!hits.length) { res.innerHTML = "<p>No page found for “" + esc(q) + "”. Try a word like <b>fraction</b>, <b>time</b> or <b>prime</b>.</p>"; return; }
      res.innerHTML = "<p><b>" + hits.length + "</b> page(s) found:</p>" + hits.map(function (h) {
        return '<a class="pcard" style="--c:' + h.p.color + '" href="' + h.p.url + '"><span class="n">Page ' + h.p.n + '</span><b>' + esc(h.p.title) + '</b><span class="te">' + esc(h.p.te) + "</span></a>";
      }).join("");
    };
    sIn.addEventListener("input", run);
    var qp = new URLSearchParams(location.search).get("q"); if (qp) { sIn.value = qp; run(); }
  }

  /* ---------- widgets ---------- */
  var W = {};
  function mount(id, html, fn) { W[id] = function (root) { root.innerHTML = html; fn(root); }; }
  function svgNS(t, a) { var e = document.createElementNS("http://www.w3.org/2000/svg", t); for (var k in a) e.setAttribute(k, a[k]); return e; }

  mount("zero", '<p>Tap the buttons. Watch what happens when no apples are left.</p><div class="apples" id="ap"></div><div class="wrow"><button class="btn" id="m1" type="button">🍎 Take one away</button><button class="btn ghost" id="p1" type="button">➕ Add one</button></div><div class="out" id="zo"></div>', function (r) {
    var n = 4; function draw() { $("#ap", r).textContent = n ? "🍎".repeat(n) : "🌳"; $("#zo", r).innerHTML = n ? "<span class='big'>" + n + "</span> apple" + (n > 1 ? "s" : "") + " on the tree." : "<span class='big'>0</span> apples. <b>Zero means NONE!</b> 🎉"; }
    $("#m1", r).onclick = function () { if (n > 0) n--; draw(); }; $("#p1", r).onclick = function () { if (n < 10) n++; draw(); }; draw();
  });

  mount("numbers", '<label>Type any number (up to 99,99,99,999):</label><input id="nn" value="75" inputmode="numeric"> <button class="btn small" id="ns" type="button">🔊 Say it</button><div class="out" id="no"></div><p class="hint">Tip: tap any number in the chart below to hear its name.</p>', function (r) {
    var i = $("#nn", r); function go() { var n = num(i.value); $("#no", r).innerHTML = n === null || n > 999999999 ? "Type a whole number." : "<span class='big'>" + indian(n) + "</span><br>" + words(n); }
    i.oninput = go; $("#ns", r).onclick = function () { var n = num(i.value); if (n !== null) speak(words(n)); }; go();
    $$(".chart div").forEach(function (c) { c.addEventListener("click", function () { speak(words(num(c.querySelector("b").textContent))); }); });
  });

  mount("tables", '<label>Choose a table:</label><select id="ts"></select> <button class="btn small" id="tq" type="button">🎲 Quiz me</button><div class="out" id="to"></div><div class="out" id="tz"></div>', function (r) {
    var s = $("#ts", r); for (var k = 1; k <= 20; k++) s.appendChild(el("option", { value: k }, k + " ×"));
    function show() { var t = +s.value, h = "<table><tr><th>" + t + " ×</th><th>=</th></tr>"; for (var k = 1; k <= 10; k++) h += "<tr><td>" + t + " × " + k + "</td><td><b>" + t * k + "</b></td></tr>"; $("#to", r).innerHTML = h + "</table>"; }
    s.onchange = show; show();
    $("#tq", r).onclick = function () { var a = 1 + Math.floor(Math.random() * 20), b = 1 + Math.floor(Math.random() * 10); $("#tz", r).innerHTML = "<b>" + a + " × " + b + " = </b><input id='tzi' inputmode='numeric' style='width:90px'> <button class='btn small' id='tzc' type='button'>Check</button> <span id='tzf' class='fb'></span>"; var c = function () { var ok = num($("#tzi", r).value) === a * b; $("#tzf", r).className = "fb " + (ok ? "ok" : "no"); $("#tzf", r).textContent = ok ? "✔ Correct!" : "✘ It is " + a * b; }; $("#tzc", r).onclick = c; $("#tzi", r).onkeydown = function (e) { if (e.key === "Enter") c(); }; $("#tzi", r).focus(); };
  });

  mount("numberline", '<div class="wrow"><label>Start</label><input id="ls" type="number" min="0" max="20" value="3"><select id="lo"><option value="1">+ (jump right)</option><option value="-1">− (jump left)</option></select><label>Jumps</label><input id="lj" type="number" min="0" max="20" value="2"><button class="btn small" id="lg" type="button">Jump!</button></div><div id="lsvg" style="overflow-x:auto"></div><div class="out" id="lout"></div>', function (r) {
    function go() {
      var a = num($("#ls", r).value) || 0, o = +$("#lo", r).value, j = num($("#lj", r).value) || 0, end = a + o * j, box = $("#lsvg", r);
      if (a < 0 || a > 20 || end < 0 || end > 20) { $("#lout", r).textContent = "Stay between 0 and 20 on this number line."; box.innerHTML = ""; return; }
      var W0 = 640, gap = 30, svg = svgNS("svg", { viewBox: "0 0 " + W0 + " 120", width: W0, height: 120 });
      svg.appendChild(svgNS("line", { x1: 10, y1: 80, x2: 630, y2: 80, stroke: "#1b2340", "stroke-width": 2 }));
      for (var k = 0; k <= 20; k++) { var x = 20 + k * gap; svg.appendChild(svgNS("line", { x1: x, y1: 72, x2: x, y2: 88, stroke: "#1b2340" })); var t = svgNS("text", { x: x, y: 108, "text-anchor": "middle", "font-size": 14, fill: k === a ? "#1e6fd9" : k === end ? "#16a34a" : "#1b2340", "font-weight": (k === a || k === end) ? 700 : 400 }); t.textContent = k; svg.appendChild(t); }
      for (var s = 0; s < j; s++) { var x1 = 20 + (a + o * s) * gap, x2 = 20 + (a + o * (s + 1)) * gap; var p = svgNS("path", { d: "M" + x1 + " 78 Q " + (x1 + x2) / 2 + " 30 " + x2 + " 78", fill: "none", stroke: o > 0 ? "#21a052" : "#e5394a", "stroke-width": 2.5, opacity: 0 }); p.style.transition = "opacity .25s " + (s * 0.25) + "s"; svg.appendChild(p); (function (pp) { setTimeout(function () { pp.setAttribute("opacity", 1); }, 30); })(p); }
      box.innerHTML = ""; box.appendChild(svg);
      $("#lout", r).innerHTML = "Start at <b>" + a + "</b>, make <b>" + j + "</b> jump" + (j === 1 ? "" : "s") + " to the " + (o > 0 ? "right" : "left") + ": <span class='big'>" + a + (o > 0 ? " + " : " − ") + j + " = " + end + "</span>";
    }
    $("#lg", r).onclick = go; go();
  });

  function colAdd(nums) {
    var s = nums.map(String), L = Math.max.apply(null, s.map(function (x) { return x.length; })), c = 0, st = [];
    for (var p = 0; p < L; p++) { var col = s.filter(function (x) { return x.length > p; }).map(function (x) { return +x[x.length - 1 - p]; }), t = col.reduce(function (a, b) { return a + b; }, 0) + c; st.push(PLACES[p] + ": " + col.join(" + ") + (c ? " + " + c + " (carry)" : "") + " = " + t + (p < L - 1 && t >= 10 ? " → write " + t % 10 + ", carry " + Math.floor(t / 10) : " → write " + (p < L - 1 ? t % 10 : t))); c = Math.floor(t / 10); }
    return st;
  }
  function colSub(a, b) {
    var A = String(a).split("").reverse().map(Number), B = String(b).split("").reverse().map(Number), st = [];
    for (var p = 0; p < A.length; p++) { var bot = B[p] || 0, top = A[p]; if (top < bot) { var q = p + 1; while (A[q] === 0) { A[q] = 9; q++; } A[q] -= 1; top += 10; st.push(PLACES[p] + ": borrow 1 → " + top + " − " + bot + " = " + (top - bot)); } else st.push(PLACES[p] + ": " + top + " − " + bot + " = " + (top - bot)); }
    return st;
  }
  mount("column", '<div class="wrow"><input id="ca" value="863" inputmode="numeric"><select id="co"><option>+</option><option>−</option></select><input id="cb" value="749" inputmode="numeric"><button class="btn small" id="cg" type="button">Solve step by step</button></div><div class="out" id="cout"></div>', function (r) {
    function go() { var a = num($("#ca", r).value), b = num($("#cb", r).value), o = $("#co", r).value; if (a === null || b === null || a < 0 || b < 0) { $("#cout", r).textContent = "Type two whole numbers."; return; }
      var st, ans; if (o === "+") { st = colAdd([a, b]); ans = a + b; } else { if (b > a) { var t = a; a = b; b = t; } st = colSub(a, b); ans = a - b; }
      $("#cout", r).innerHTML = "<ol>" + st.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ol><span class='big'>" + a + " " + o + " " + b + " = " + ans + "</span>"; }
    $("#cg", r).onclick = go; go();
  });

  mount("division", '<div class="wrow"><label>Dividend</label><input id="dd" value="8007" inputmode="numeric"><label>Divisor</label><input id="dv" value="13" inputmode="numeric"><button class="btn small" id="dg" type="button">Divide</button></div><div class="out" id="dout"></div>', function (r) {
    function go() { var a = num($("#dd", r).value), d = num($("#dv", r).value); if (a === null || !d || a < 0 || d < 0) { $("#dout", r).textContent = "Type a dividend and a divisor (not 0)."; return; }
      var s = String(a), cur = 0, st = [], started = false;
      for (var i = 0; i < s.length; i++) { cur = cur * 10 + (+s[i]); var q = Math.floor(cur / d); if (q || started) { started = true; st.push("Bring down " + s[i] + ": " + cur + " ÷ " + d + " = " + q + " (" + d + " × " + q + " = " + d * q + "), left " + (cur - d * q)); } else st.push("Bring down " + s[i] + ": " + cur + " is smaller than " + d + ", take the next digit."); cur -= q * d; }
      var Q = Math.floor(a / d), R = a % d;
      $("#dout", r).innerHTML = "<ol>" + st.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ol>Quotient <span class='big'>" + Q + "</span> &nbsp; Remainder <span class='big'>" + R + "</span><br>Check: " + d + " × " + Q + " + " + R + " = " + (d * Q + R) + " ✔"; }
    $("#dg", r).onclick = go; go();
  });

  mount("compare", '<div class="wrow"><input id="xa" value="8650"><span class="big" id="xs">?</span><input id="xb" value="8667"></div><div class="out" id="xo"></div><hr><label>Sort numbers (use commas):</label><input id="sl" value="45, 12, 78, 34, 9, 56" style="max-width:320px"><div class="out" id="so"></div>', function (r) {
    function go() { var a = num($("#xa", r).value), b = num($("#xb", r).value); if (a === null || b === null) return; var s = a > b ? ">" : a < b ? "<" : "="; $("#xs", r).textContent = s;
      var why = String(a).length !== String(b).length ? "The number with more digits is bigger." : a === b ? "Both numbers are the same." : "Same number of digits, so compare digit by digit from the left.";
      $("#xo", r).innerHTML = "<span class='big'>" + a + " " + s + " " + b + "</span><br>" + why + " " + a + " is " + (a % 2 ? "odd" : "even") + ", " + b + " is " + (b % 2 ? "odd" : "even") + "."; }
    function so() { var L = $("#sl", r).value.split(/[,\s]+/).map(num).filter(function (x) { return x !== null; }); var asc = L.slice().sort(function (x, y) { return x - y; }); $("#so", r).innerHTML = "Ascending: <b>" + asc.join(", ") + "</b><br>Descending: <b>" + asc.slice().reverse().join(", ") + "</b>"; }
    $("#xa", r).oninput = go; $("#xb", r).oninput = go; $("#sl", r).oninput = so; go(); so();
  });

  mount("formation", '<label>Type 2 to 5 different digits (no 0):</label><input id="fd" value="346" inputmode="numeric"><div class="out" id="fo"></div>', function (r) {
    function perm(a) { if (a.length <= 1) return [a]; var out = []; a.forEach(function (x, i) { perm(a.slice(0, i).concat(a.slice(i + 1))).forEach(function (p) { out.push([x].concat(p)); }); }); return out; }
    function go() { var d = $("#fd", r).value.replace(/\D/g, "").split(""); if (d.length < 2 || d.length > 5) { $("#fo", r).textContent = "Type 2 to 5 digits."; return; }
      if (new Set(d).size !== d.length || d.indexOf("0") >= 0) { $("#fo", r).textContent = "Use different digits and no 0 (the book's rule)."; return; }
      var ps = perm(d).map(function (p) { return +p.join(""); }).sort(function (a, b) { return a - b; }), f = 1, fs = []; for (var k = d.length; k >= 1; k--) { f *= k; fs.push(k); }
      $("#fo", r).innerHTML = d.length + "! = " + fs.join(" × ") + " = <span class='big'>" + f + "</span> numbers<br>" + ps.join(", ") + "<br>Greatest: <b>" + ps[ps.length - 1] + "</b>, Smallest: <b>" + ps[0] + "</b>"; }
    $("#fd", r).oninput = go; go();
  });

  mount("beforeafter", '<label>Type a number:</label><input id="bn" value="45" inputmode="numeric"><div class="out" id="bo"></div>', function (r) {
    function go() { var n = num($("#bn", r).value); if (n === null) return; $("#bo", r).innerHTML = "Before: <span class='big'>" + (n - 1) + "</span> &nbsp; Number: <b>" + n + "</b> &nbsp; After: <span class='big'>" + (n + 1) + "</span><br>" + (n < 100 ? "Tens: <b>" + Math.floor(n / 10) + "</b>, Ones: <b>" + n % 10 + "</b>" : "Ones digit: <b>" + n % 10 + "</b>, Tens digit: <b>" + Math.floor(n / 10) % 10 + "</b>"); }
    $("#bn", r).oninput = go; go();
  });

  mount("placevalue", '<label>Type a number:</label><input id="pv" value="796400" inputmode="numeric"><div class="out" id="po"></div>', function (r) {
    function go() { var n = num($("#pv", r).value); if (n === null || n > 999999999) { $("#po", r).textContent = "Type a whole number (up to 99,99,99,999)."; return; } var s = String(n), h = "<table><tr><th>Place</th><th>Digit (face value)</th><th>Place value</th></tr>";
      for (var i = 0; i < s.length; i++) { var p = s.length - i - 1; h += "<tr><td>" + PLACES[p] + "</td><td>" + s[i] + "</td><td>" + indian(+s[i] * Math.pow(10, p)) + "</td></tr>"; }
      $("#po", r).innerHTML = "Standard form: <span class='big'>" + indian(n) + "</span><br>Word form: <b>" + words(n) + "</b><br>Expanded form: <b>" + expanded(n) + "</b>" + h + "</table>"; }
    $("#pv", r).oninput = go; go();
  });

  var RV = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
  function toR(n) { var o = ""; RV.forEach(function (p) { while (n >= p[0]) { o += p[1]; n -= p[0]; } }); return o; }
  function fromR(s) { var v = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 }, t = 0; s = s.toUpperCase(); for (var i = 0; i < s.length; i++) { var a = v[s[i]], b = v[s[i + 1]]; if (!a) return null; t += b > a ? -a : a; } return toR(t) === s ? t : null; }
  mount("roman", '<div class="wrow"><label>Number → Roman</label><input id="rn" value="2026" inputmode="numeric"><span id="ro" class="big"></span></div><div class="wrow" style="margin-top:10px"><label>Roman → Number</label><input id="rr" value="LXXVIII"><span id="rq" class="big"></span></div>', function (r) {
    function a() { var n = num($("#rn", r).value); $("#ro", r).textContent = n && n < 4000 ? "= " + toR(n) : "(1 to 3999)"; }
    function b() { var n = fromR($("#rr", r).value.trim()); $("#rq", r).textContent = n ? "= " + n : "(not a valid Roman number)"; }
    $("#rn", r).oninput = a; $("#rr", r).oninput = b; a(); b();
  });

  mount("factors", '<label>Type a number (1–500):</label><input id="fn" value="12" inputmode="numeric"><div class="out" id="fo2"></div>', function (r) {
    function go() { var n = num($("#fn", r).value); if (!n || n > 500) { $("#fo2", r).textContent = "Type a number from 1 to 500."; return; } var f = []; for (var k = 1; k <= n; k++) if (n % k === 0) f.push(k); var m = []; for (k = 1; k <= 10; k++) m.push(n * k);
      var kind = n === 1 ? "neither prime nor composite" : f.length === 2 ? "a PRIME number (exactly 2 factors)" : "a COMPOSITE number (more than 2 factors)";
      $("#fo2", r).innerHTML = "Factors: <b>" + f.join(", ") + "</b> (" + f.length + ")<br>First 10 multiples: " + m.join(", ") + "<br><span class='big'>" + n + "</span> is " + kind + (n % 2 ? ", odd." : ", even."); }
    $("#fn", r).oninput = go; go();
  });

  function pie(nu, de, size) {
    var s = svgNS("svg", { viewBox: "0 0 120 120", width: size || 160, height: size || 160 }), cx = 60, cy = 60, R = 54;
    for (var k = 0; k < de; k++) { var a1 = 2 * Math.PI * k / de - Math.PI / 2, a2 = 2 * Math.PI * (k + 1) / de - Math.PI / 2, big = (a2 - a1) > Math.PI ? 1 : 0;
      var d = de === 1 ? "M60 6 A54 54 0 1 1 59.99 6 Z" : "M" + cx + " " + cy + " L" + (cx + R * Math.cos(a1)) + " " + (cy + R * Math.sin(a1)) + " A" + R + " " + R + " 0 " + big + " 1 " + (cx + R * Math.cos(a2)) + " " + (cy + R * Math.sin(a2)) + " Z";
      s.appendChild(svgNS("path", { d: d, fill: k < nu ? "#f07f13" : "#fff", stroke: "#1b2340", "stroke-width": 1.5 })); }
    return s;
  }
  mount("fraction", '<div class="wrow"><label>Numerator</label><input id="fu" type="number" min="0" max="12" value="3"><label>Denominator</label><input id="fe" type="number" min="1" max="12" value="4"></div><div class="wrow"><div id="fp"></div><div class="out" id="fx"></div></div>', function (r) {
    function go() { var u = num($("#fu", r).value), e = num($("#fe", r).value); if (u === null || !e || e > 12 || u > e) { $("#fx", r).textContent = "Use a denominator from 1 to 12 and a numerator not bigger than it."; return; }
      $("#fp", r).innerHTML = ""; $("#fp", r).appendChild(pie(u, e));
      $("#fx", r).innerHTML = "<span class='big'>" + u + "/" + e + "</span><br>" + u + " of " + e + " equal parts are shaded.<br>Numerator = " + u + ", Denominator = " + e + (u === e ? "<br>This is one whole!" : ""); }
    $("#fu", r).oninput = go; $("#fe", r).oninput = go; go();
  });

  mount("angle", '<label>Turn the arm:</label><input id="ag" type="range" min="0" max="360" value="45" style="max-width:320px;width:100%"><div class="wrow"><div id="asvg"></div><div class="out" id="ao"></div></div>', function (r) {
    function go() { var d = +$("#ag", r).value, s = svgNS("svg", { viewBox: "0 0 200 200", width: 200, height: 200 }), rad = d * Math.PI / 180, x = 100 + 80 * Math.cos(-rad), y = 100 + 80 * Math.sin(-rad);
      if (d > 0 && d < 360) { var large = d > 180 ? 1 : 0; s.appendChild(svgNS("path", { d: "M130 100 A30 30 0 " + large + " 0 " + (100 + 30 * Math.cos(-rad)) + " " + (100 + 30 * Math.sin(-rad)), fill: "none", stroke: "#f07f13", "stroke-width": 3 })); }
      if (d === 360) s.appendChild(svgNS("circle", { cx: 100, cy: 100, r: 30, fill: "none", stroke: "#f07f13", "stroke-width": 3 }));
      s.appendChild(svgNS("line", { x1: 100, y1: 100, x2: 180, y2: 100, stroke: "#1e6fd9", "stroke-width": 4, "stroke-linecap": "round" }));
      s.appendChild(svgNS("line", { x1: 100, y1: 100, x2: x, y2: y, stroke: "#e5394a", "stroke-width": 4, "stroke-linecap": "round" }));
      s.appendChild(svgNS("circle", { cx: 100, cy: 100, r: 5, fill: "#1b2340" }));
      var t = d === 0 ? "Zero angle" : d < 90 ? "Acute angle" : d === 90 ? "Right angle" : d < 180 ? "Obtuse angle" : d === 180 ? "Straight angle" : d < 360 ? "Reflex angle (more than 180°)" : "Complete angle";
      $("#asvg", r).innerHTML = ""; $("#asvg", r).appendChild(s); $("#ao", r).innerHTML = "<span class='big'>" + d + "°</span><br><b>" + t + "</b>"; }
    $("#ag", r).oninput = go; go();
  });

  var SYM = { A: "V", B: "H", C: "H", D: "H", E: "H", H: "VH", I: "VH", K: "H", M: "V", O: "VH", T: "V", U: "V", V: "V", W: "V", X: "VH", Y: "V" };
  mount("symmetry", '<p>Tap a letter to see its lines of symmetry (block capital letters, as in the book).</p><div class="lettergrid" id="lg"></div><div class="out" id="lo"></div>', function (r) {
    "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").forEach(function (c) { var b = el("button", { type: "button" }, c); b.onclick = function () {
      var s = SYM[c] || "", lines = (s.indexOf("V") >= 0 ? 1 : 0) + (s.indexOf("H") >= 0 ? 1 : 0), svg = '<svg viewBox="0 0 100 100" width="120" height="120"><text x="50" y="78" font-size="80" text-anchor="middle" font-family="Arial" font-weight="700" fill="#1b2340">' + c + "</text>" + (s.indexOf("V") >= 0 ? '<line x1="50" y1="4" x2="50" y2="96" stroke="#e5394a" stroke-width="3" stroke-dasharray="6 4"/>' : "") + (s.indexOf("H") >= 0 ? '<line x1="4" y1="50" x2="96" y2="50" stroke="#e5394a" stroke-width="3" stroke-dasharray="6 4"/>' : "") + "</svg>";
      $("#lo", r).innerHTML = svg + "<br><b>" + c + "</b>: " + (lines ? lines + " line" + (lines > 1 ? "s" : "") + " (" + (s.indexOf("V") >= 0 ? "vertical" : "") + (s.length === 2 ? " and " : "") + (s.indexOf("H") >= 0 ? "horizontal" : "") + ")" : "no line of symmetry"); };
      $("#lg", r).appendChild(b); });
  });

  mount("perimeter", '<div class="wrow"><select id="ps"><option value="sq">Square</option><option value="re">Rectangle</option><option value="tr">Triangle</option></select><label id="l1">Side</label><input id="pa" type="number" value="4" min="1"><label id="l2">Breadth</label><input id="pb" type="number" value="3" min="1"><label id="l3">Height</label><input id="pc" type="number" value="3" min="1"></div><div class="wrow"><div id="pd"></div><div class="out" id="po2"></div></div>', function (r) {
    function go() { var t = $("#ps", r).value, a = +$("#pa", r).value || 0, b = +$("#pb", r).value || 0, c = +$("#pc", r).value || 0;
      $("#l1", r).textContent = t === "sq" ? "Side" : t === "re" ? "Length" : "Base"; $("#l2", r).style.display = $("#pb", r).style.display = t === "re" ? "" : "none"; $("#l3", r).style.display = $("#pc", r).style.display = t === "tr" ? "" : "none";
      var o, sv = '<svg viewBox="0 0 160 120" width="200" height="150">';
      if (t === "sq") { o = "Perimeter = 4 × " + a + " = <b>" + 4 * a + " cm</b><br>Area = " + a + " × " + a + " = <b>" + a * a + " sq cm</b>"; sv += '<rect x="30" y="10" width="100" height="100" fill="#dbeafe" stroke="#1e6fd9" stroke-width="3"/>'; }
      else if (t === "re") { o = "Perimeter = 2 × (" + a + " + " + b + ") = <b>" + 2 * (a + b) + " cm</b><br>Area = " + a + " × " + b + " = <b>" + a * b + " sq cm</b>"; var w = 140, h = Math.max(20, Math.min(100, 140 * b / Math.max(a, 1))); sv += '<rect x="10" y="' + (60 - h / 2) + '" width="' + w + '" height="' + h + '" fill="#dcfce7" stroke="#21a052" stroke-width="3"/>'; }
      else { o = "Area = ½ × " + a + " × " + c + " = <b>" + (a * c / 2) + " sq cm</b><br>(For the perimeter, add all three sides.)"; sv += '<polygon points="10,110 150,110 60,15" fill="#ffedd5" stroke="#f07f13" stroke-width="3"/><line x1="60" y1="15" x2="60" y2="110" stroke="#1b2340" stroke-dasharray="4 3"/>'; }
      $("#pd", r).innerHTML = sv + "</svg>"; $("#po2", r).innerHTML = o; }
    ["#ps", "#pa", "#pb", "#pc"].forEach(function (s) { $(s, r).oninput = go; }); go();
  });

  mount("clock", '<div class="wrow"><label>Hours (0–23)</label><input id="ch" type="number" min="0" max="23" value="15"><label>Minutes</label><input id="cm" type="number" min="0" max="59" value="45"></div><div class="wrow"><div id="cs"></div><div class="out" id="cout2"></div></div>', function (r) {
    function go() { var h = num($("#ch", r).value), m = num($("#cm", r).value); if (h === null || m === null || h < 0 || h > 23 || m < 0 || m > 59) { $("#cout2", r).textContent = "Hours 0–23, minutes 0–59."; return; }
      var s = svgNS("svg", { viewBox: "0 0 200 200", width: 200, height: 200 }); s.appendChild(svgNS("circle", { cx: 100, cy: 100, r: 92, fill: "#fff", stroke: "#1b2340", "stroke-width": 4 }));
      for (var k = 1; k <= 12; k++) { var a = k * Math.PI / 6, t = svgNS("text", { x: 100 + 74 * Math.sin(a), y: 106 + -74 * Math.cos(a), "text-anchor": "middle", "font-size": 16, "font-weight": 700, fill: "#1b2340" }); t.textContent = k; s.appendChild(t); }
      var ha = ((h % 12) + m / 60) * Math.PI / 6, ma = m * Math.PI / 30;
      s.appendChild(svgNS("line", { x1: 100, y1: 100, x2: 100 + 45 * Math.sin(ha), y2: 100 - 45 * Math.cos(ha), stroke: "#e5394a", "stroke-width": 7, "stroke-linecap": "round" }));
      s.appendChild(svgNS("line", { x1: 100, y1: 100, x2: 100 + 70 * Math.sin(ma), y2: 100 - 70 * Math.cos(ma), stroke: "#1b2340", "stroke-width": 4, "stroke-linecap": "round" }));
      s.appendChild(svgNS("circle", { cx: 100, cy: 100, r: 6, fill: "#1b2340" }));
      $("#cs", r).innerHTML = ""; $("#cs", r).appendChild(s);
      var h12 = h % 12 === 0 ? 12 : h % 12, suf = h < 12 ? "a.m." : "p.m.", mm = (m < 10 ? "0" : "") + m, hh = (h < 10 ? "0" : "") + h;
      var note = h === 0 && m === 0 ? " (12 midnight)" : h === 12 && m === 0 ? " (12 noon)" : "";
      $("#cout2", r).innerHTML = "24-hour: <span class='big'>" + hh + ":" + mm + "</span><br>12-hour: <span class='big'>" + h12 + ":" + mm + " " + suf + "</span>" + note + "<br><small>Red = hour hand (short), black = minute hand (long)</small>"; }
    $("#ch", r).oninput = go; $("#cm", r).oninput = go; go();
  });

  var U = { km: ["L", 1000], m: ["L", 1], cm: ["L", 0.01], mm: ["L", 0.001], kg: ["W", 1000], g: ["W", 1], litre: ["C", 1000], ml: ["C", 1] };
  mount("units", '<div class="wrow"><input id="uv" value="7650" inputmode="decimal"><select id="uf"></select><span>→</span><select id="ut"></select></div><div class="out" id="uo"></div>', function (r) {
    Object.keys(U).forEach(function (k) { $("#uf", r).appendChild(el("option", { value: k }, k)); }); $("#uf", r).value = "m";
    function fill() { var g = U[$("#uf", r).value][0], t = $("#ut", r); t.innerHTML = ""; Object.keys(U).forEach(function (k) { if (U[k][0] === g) t.appendChild(el("option", { value: k }, k)); }); t.value = g === "L" ? "km" : g === "W" ? "kg" : "litre"; if (t.value === $("#uf", r).value) t.selectedIndex = 1; }
    function go() { var v = parseFloat($("#uv", r).value), f = $("#uf", r).value, t = $("#ut", r).value; if (isNaN(v)) return; var res = Math.round(v * U[f][1] / U[t][1] * 10000) / 10000, extra = "";
      if (U[t][1] / U[f][1] === 1000 && v % 1 === 0) extra = "<br>= " + Math.floor(v / 1000) + " " + t + " " + v % 1000 + " " + f;
      $("#uo", r).innerHTML = "<span class='big'>" + v + " " + f + " = " + res + " " + t + "</span>" + extra; }
    $("#uf", r).onchange = function () { fill(); go(); }; $("#ut", r).onchange = go; $("#uv", r).oninput = go; fill(); go();
  });

  mount("tally", '<label>Type a number (1–50):</label><input id="tn" value="18" inputmode="numeric"><div class="out" id="tt"></div>', function (r) {
    function go() { var n = num($("#tn", r).value); if (!n || n > 50) { $("#tt", r).textContent = "Type 1 to 50."; return; } var g = Math.floor(n / 5), rem = n % 5, h = "";
      for (var k = 0; k < g; k++) h += '<svg viewBox="0 0 60 50" width="60" height="50"><g stroke="#1b2340" stroke-width="4" stroke-linecap="round"><line x1="10" y1="8" x2="10" y2="42"/><line x1="20" y1="8" x2="20" y2="42"/><line x1="30" y1="8" x2="30" y2="42"/><line x1="40" y1="8" x2="40" y2="42"/><line x1="2" y1="36" x2="50" y2="14" stroke="#e5394a"/></g></svg>';
      if (rem) { h += '<svg viewBox="0 0 60 50" width="60" height="50"><g stroke="#1b2340" stroke-width="4" stroke-linecap="round">'; for (k = 0; k < rem; k++) h += '<line x1="' + (10 + k * 10) + '" y1="8" x2="' + (10 + k * 10) + '" y2="42"/>'; h += "</g></svg>"; }
      $("#tt", r).innerHTML = h + "<br>" + n + " = " + (g ? Array(g + 1).join("5 + ").slice(0, -3) : "") + (g && rem ? " + " : "") + (rem ? rem : ""); }
    $("#tn", r).oninput = go; go();
  });

  mount("pattern", '<div class="wrow"><label>Start</label><input id="ps1" value="3" inputmode="numeric"><select id="po1"><option value="+">add</option><option value="-">subtract</option><option value="*">multiply by</option><option value="/">divide by</option></select><input id="ps2" value="5" inputmode="numeric"><label>How many</label><input id="ps3" type="number" value="8" min="2" max="15"></div><div class="out" id="pso"></div>', function (r) {
    function go() { var a = parseFloat($("#ps1", r).value), o = $("#po1", r).value, k = parseFloat($("#ps2", r).value), n = Math.min(15, Math.max(2, +$("#ps3", r).value || 8)); if (isNaN(a) || isNaN(k)) return; var L = [a];
      for (var i = 1; i < n; i++) { var p = L[i - 1]; L.push(o === "+" ? p + k : o === "-" ? p - k : o === "*" ? p * k : k ? Math.round(p / k * 1000) / 1000 : p); }
      $("#pso", r).innerHTML = "<span class='big'>" + L.join(", ") + "</span><br>Rule: " + $("#po1", r).selectedOptions[0].text + " " + k + " each time."; }
    ["#ps1", "#po1", "#ps2", "#ps3"].forEach(function (s) { $(s, r).oninput = go; }); go();
  });

  mount("divisibility", '<label>Type a number:</label><input id="dn" value="1208" inputmode="numeric"><div class="out" id="dout2"></div>', function (r) {
    function go() { var n = num($("#dn", r).value); if (n === null || n < 1) return; var s = String(n), ds = s.split("").reduce(function (a, b) { return a + +b; }, 0), h = "<table><tr><th>By</th><th>Rule check</th><th>Divisible?</th></tr>";
      var why = { 2: "last digit " + s.slice(-1), 3: "digit sum " + ds, 4: "last two digits " + (+s.slice(-2)), 5: "last digit " + s.slice(-1), 6: "by 2 and by 3?", 7: s.length > 1 ? s.slice(0, -1) + " − 2 × " + s.slice(-1) + " = " + (+s.slice(0, -1) - 2 * +s.slice(-1)) : "7 table", 8: "last three digits " + (+s.slice(-3)), 9: "digit sum " + ds, 10: "last digit " + s.slice(-1) };
      for (var d = 2; d <= 10; d++) h += "<tr><td><b>" + d + "</b></td><td>" + why[d] + "</td><td>" + (n % d === 0 ? "<b style='color:#16a34a'>✔ Yes</b>" : "<span style='color:#e5394a'>✘ No</span>") + "</td></tr>";
      $("#dout2", r).innerHTML = h + "</table>"; }
    $("#dn", r).oninput = go; go();
  });

  mount("magic", '<p>Fill 1 to 9 (each once). Every row, column and diagonal must make 15.</p><div class="magic" id="mg"></div><div class="wrow" style="margin-top:10px"><button class="btn small" id="mc" type="button">Check</button><button class="btn small ghost" id="ms" type="button">Show a solution</button></div><div class="out" id="mo"></div>', function (r) {
    var g = $("#mg", r); for (var k = 0; k < 9; k++) g.appendChild(el("input", { inputmode: "numeric", maxlength: 1, "aria-label": "cell " + (k + 1) }));
    var cells = $$("input", g);
    $("#mc", r).onclick = function () { var v = cells.map(function (c) { return num(c.value); }); if (v.some(function (x) { return x === null || x < 1 || x > 9; }) || new Set(v).size !== 9) { $("#mo", r).innerHTML = "<span class='fb no'>Use each number 1–9 exactly once.</span>"; return; }
      var L = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]], bad = L.filter(function (l) { return v[l[0]] + v[l[1]] + v[l[2]] !== 15; });
      $("#mo", r).innerHTML = bad.length ? "<span class='fb no'>" + bad.length + " line(s) do not make 15. Hint: put 5 in the centre.</span>" : "<span class='fb ok'>🏆 Magic! Every line makes 15.</span>"; };
    $("#ms", r).onclick = function () { [2, 7, 6, 9, 5, 1, 4, 3, 8].forEach(function (x, i) { cells[i].value = x; }); $("#mc", r).onclick(); };
  });

  $$("[data-widget]").forEach(function (box) { var f = W[box.getAttribute("data-widget")]; if (f) f(box); });
})();
