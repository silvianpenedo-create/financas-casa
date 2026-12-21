(function () {
  var G = typeof window !== "undefined" ? window : global;
  var CFG = Object.assign({ ano: 2027, titulo: "Finanças da casa" }, G.FINANCAS_CONFIG || {});
  var ARQ = G.FINANCAS_DADOS || [];
  var nomesMes = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  var meses = nomesMes.map(function (_, i) { return CFG.ano + "-" + String(i + 1).padStart(2, "0"); });

  // ---------- Núcleo de cálculo ----------
  function casa(m, chave) {
    if (chave.indexOf(":") >= 0) {
      var p = chave.split(":");
      return m >= p[0] && m <= p[1];
    }
    return m === chave;
  }

  function valorNoMes(it, m) {
    if (it.porMes) {
      var ks = Object.keys(it.porMes);
      for (var i = 0; i < ks.length; i++) {
        if (casa(m, ks[i])) return Number(it.porMes[ks[i]]) || 0;
      }
    }
    if (it.valor == null || it.valor === "") return 0;
    if (it.inicio && m < it.inicio) return 0;
    if (it.fim && m > it.fim) return 0;
    return Number(it.valor) || 0;
  }

  function itensDe(arquivos, extras) {
    var out = [];
    arquivos.forEach(function (a) {
      (a.entradas || []).forEach(function (e) {
        out.push(Object.assign({}, e, { pessoa: a.pessoa, tipo: "entrada", categoria: "Entradas", origem: "arquivo" }));
      });
      (a.gastos || []).forEach(function (g) {
        out.push(Object.assign({}, g, { pessoa: a.pessoa, tipo: "gasto", origem: "arquivo" }));
      });
    });
    Object.keys(extras).forEach(function (p) {
      (extras[p].entradas || []).forEach(function (e, i) {
        out.push(Object.assign({}, e, { pessoa: p, tipo: "entrada", categoria: "Entradas", origem: "local", idx: i }));
      });
      (extras[p].gastos || []).forEach(function (g, i) {
        out.push(Object.assign({}, g, { pessoa: p, tipo: "gasto", origem: "local", idx: i }));
      });
    });
    return out;
  }

  function calcular(itens, filtro) {
    var sel = itens.filter(function (i) { return filtro === "Todos" || i.pessoa === filtro; });
    var entradas = meses.map(function () { return 0; });
    var gastos = meses.map(function () { return 0; });
    var porCat = {};
    sel.forEach(function (it) {
      meses.forEach(function (m, k) {
        var v = valorNoMes(it, m);
        if (!v) return;
        if (it.tipo === "entrada") entradas[k] += v;
        else {
          gastos[k] += v;
          if (!porCat[it.categoria]) porCat[it.categoria] = meses.map(function () { return 0; });
          porCat[it.categoria][k] += v;
        }
      });
    });
    var saldo = entradas.map(function (e, k) { return e - gastos[k]; });
    return { sel: sel, entradas: entradas, gastos: gastos, porCat: porCat, saldo: saldo };
  }

  if (typeof document === "undefined") {
    module.exports = { valorNoMes: valorNoMes, itensDe: itensDe, calcular: calcular, meses: meses, ARQ: ARQ };
    return;
  }

  // ---------- Interface ----------
  var brl = function (v) {
    return (Math.round(v * 100) / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  };
  var $ = function (s) { return document.querySelector(s); };
  function h(tag, props) {
    var e = document.createElement(tag);
    if (props) Object.keys(props).forEach(function (k) {
      if (k === "class") e.className = props[k];
      else if (k === "text") e.textContent = props[k];
      else if (k.indexOf("on") === 0) e.addEventListener(k.slice(2), props[k]);
      else e.setAttribute(k, props[k]);
    });
    Array.prototype.slice.call(arguments, 2).forEach(function add(c) {
      if (c == null || c === false) return;
      if (Array.isArray(c)) return c.forEach(add);
      e.append(c.nodeType ? c : document.createTextNode(String(c)));
    });
    return e;
  }

  var CHAVE = "financas-casa-extras-" + CFG.ano;
  function lerExtras() {
    try { return JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch (e) { return {}; }
  }
  function salvarExtras() {
    try { localStorage.setItem(CHAVE, JSON.stringify(extras)); } catch (e) { /* sem armazenamento */ }
  }
  var extras = lerExtras();
  var filtro = "Todos";
  var chart = null;
  var CORES = ["#2f6fed", "#e5484d", "#f5a524", "#17a773", "#8e4ec6", "#0d9aa6", "#d6409f", "#8a8f98"];

  function pessoasDe(itens) {
    var s = [];
    ARQ.forEach(function (a) { if (s.indexOf(a.pessoa) < 0) s.push(a.pessoa); });
    itens.forEach(function (i) { if (s.indexOf(i.pessoa) < 0) s.push(i.pessoa); });
    return s;
  }

  function render() {
    var itens = itensDe(ARQ, extras);
    var pessoas = pessoasDe(itens);
    if (filtro !== "Todos" && pessoas.indexOf(filtro) < 0) filtro = "Todos";
    var r = calcular(itens, filtro);

    // filtro
    var sel = $("#filtro");
    sel.innerHTML = "";
    ["Todos"].concat(pessoas).forEach(function (p) {
      var o = h("option", { value: p, text: p === "Todos" ? "Casa toda" : p });
      if (p === filtro) o.selected = true;
      sel.append(o);
    });

    // cartões de resumo
    var faltaTotal = 0, pior = 0, piorK = -1, ultimoNeg = -1, somaSaldo = 0;
    r.saldo.forEach(function (s, k) {
      somaSaldo += s;
      if (s < 0) { faltaTotal += -s; ultimoNeg = k; }
      if (s < pior) { pior = s; piorK = k; }
    });
    var quandoSobra = ultimoNeg < 0 ? "Todos os meses" : (ultimoNeg + 1 < 12 ? "A partir de " + nomesMes[ultimoNeg + 1] : "Só depois de " + CFG.ano);
    var cards = $("#cards");
    cards.innerHTML = "";
    [
      ["Falta nos meses no vermelho", brl(faltaTotal), faltaTotal > 0 ? "neg" : "pos"],
      ["Pior mês", piorK < 0 ? "Nenhum" : nomesMes[piorK] + ": " + brl(pior), piorK < 0 ? "pos" : "neg"],
      ["Mês em que passa a sobrar", quandoSobra, "pos"],
      ["Saldo do ano todo", brl(somaSaldo), somaSaldo < 0 ? "neg" : "pos"]
    ].forEach(function (c) {
      cards.append(h("div", { class: "card" }, h("div", { class: "lbl", text: c[0] }), h("div", { class: "val " + c[2], text: c[1] })));
    });

    // gráfico (SVG próprio, funciona offline)
    desenharGrafico($("#grafico"), r);

    // tabela mensal
    var tm = $("#tmensal");
    tm.innerHTML = "";
    tm.append(h("thead", null, h("tr", null, h("th", { text: "Mês" }), h("th", { class: "n", text: "Entradas" }), h("th", { class: "n", text: "Gastos" }), h("th", { class: "n", text: "Saldo" }))));
    var tb = h("tbody");
    meses.forEach(function (m, k) {
      tb.append(h("tr", null,
        h("td", { text: nomesMes[k] }),
        h("td", { class: "n", text: brl(r.entradas[k]) }),
        h("td", { class: "n", text: brl(r.gastos[k]) }),
        h("td", { class: "n " + (r.saldo[k] < 0 ? "neg" : "pos"), text: brl(r.saldo[k]) })));
    });
    tm.append(tb);

    // dívidas
    var td = $("#tdividas");
    td.innerHTML = "";
    td.append(h("thead", null, h("tr", null, h("th", { text: "Dívida / parcelamento" }), h("th", { text: "De" }), h("th", { class: "n", text: "Total no ano" }), h("th", { text: "Último mês" }))));
    var tbd = h("tbody");
    var temDivida = false;
    r.sel.forEach(function (it) {
      if (it.tipo !== "gasto" || (it.categoria !== "Cartões" && it.categoria !== "Empréstimos")) return;
      var total = 0, ult = -1;
      meses.forEach(function (m, k) { var v = valorNoMes(it, m); total += v; if (v > 0) ult = k; });
      if (!total) return;
      temDivida = true;
      tbd.append(h("tr", null, h("td", { text: it.descricao }), h("td", { text: it.pessoa }), h("td", { class: "n", text: brl(total) }), h("td", { text: nomesMes[ult] })));
    });
    td.append(tbd);
    $("#dividas-vazio").hidden = temDivida;

    renderLancamentos(itens, r);
  }

  function desenharGrafico(alvo, r) {
    var NS = "http://www.w3.org/2000/svg";
    var W = 1000, H = 320, ml = 70, mr = 12, mt = 12, mb = 28;
    var cats = Object.keys(r.porCat);
    var max = 0;
    meses.forEach(function (m, k) { max = Math.max(max, r.gastos[k], r.entradas[k]); });
    if (max <= 0) max = 1000;
    var passo = Math.pow(10, Math.floor(Math.log(max) / Math.LN10));
    [1, 2, 2.5, 5, 10].some(function (f) { if (max / (passo * f) <= 5) { passo = passo * f; return true; } return false; });
    var topo = Math.ceil(max / passo) * passo;
    var iw = W - ml - mr, ih = H - mt - mb;
    var y = function (v) { return mt + ih - (v / topo) * ih; };
    var bw = iw / 12;

    function el(tag, attrs, txt) {
      var e = document.createElementNS(NS, tag);
      Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
      if (txt != null) e.textContent = txt;
      return e;
    }
    var svg = el("svg", { viewBox: "0 0 " + W + " " + H, width: "100%", height: "100%", role: "img", "aria-label": "Entradas e gastos por mês" });
    for (var v = 0; v <= topo + 0.1; v += passo) {
      svg.append(el("line", { x1: ml, x2: W - mr, y1: y(v), y2: y(v), stroke: "currentColor", "stroke-opacity": 0.12 }));
      svg.append(el("text", { x: ml - 8, y: y(v) + 4, "text-anchor": "end", "font-size": 12, fill: "currentColor", "fill-opacity": 0.65 }, "R$ " + v.toLocaleString("pt-BR")));
    }
    meses.forEach(function (m, k) {
      var base = 0;
      var x0 = ml + k * bw + bw * 0.18, w = bw * 0.64;
      cats.forEach(function (c, i) {
        var val = r.porCat[c][k];
        if (!val) return;
        var rect = el("rect", { x: x0, y: y(base + val), width: w, height: Math.max(0, y(base) - y(base + val)), fill: CORES[i % CORES.length] });
        rect.append(el("title", {}, nomesMes[k] + " | " + c + ": " + brl(val)));
        svg.append(rect);
        base += val;
      });
      svg.append(el("text", { x: ml + k * bw + bw / 2, y: H - 8, "text-anchor": "middle", "font-size": 13, fill: "currentColor", "fill-opacity": 0.75 }, nomesMes[k]));
    });
    var pts = meses.map(function (m, k) { return (ml + k * bw + bw / 2) + "," + y(r.entradas[k]); }).join(" ");
    svg.append(el("polyline", { points: pts, fill: "none", stroke: "currentColor", "stroke-width": 2.5 }));
    meses.forEach(function (m, k) {
      var c = el("circle", { cx: ml + k * bw + bw / 2, cy: y(r.entradas[k]), r: 4, fill: "currentColor" });
      c.append(el("title", {}, nomesMes[k] + " | Entradas: " + brl(r.entradas[k])));
      svg.append(c);
    });

    var legenda = h("div", { class: "legenda" });
    cats.forEach(function (c, i) {
      legenda.append(h("span", null, h("i", { style: "background:" + CORES[i % CORES.length] }), c));
    });
    legenda.append(h("span", null, h("i", { class: "linha" }), "Entradas"));
    alvo.innerHTML = "";
    alvo.append(svg, legenda);
  }

  function periodo(it) {
    if (it.porMes && (it.valor == null || it.valor === "")) return "varia por mês";
    return (it.inicio || "") + (it.fim ? " até " + it.fim : " em diante");
  }

  function renderLancamentos(itens, r) {
    var t = $("#tlanc");
    t.innerHTML = "";
    t.append(h("thead", null, h("tr", null,
      h("th", { text: "Quem" }), h("th", { text: "Tipo" }), h("th", { text: "Categoria" }), h("th", { text: "Descrição" }),
      h("th", { class: "n", text: "Valor/mês" }), h("th", { text: "Período" }), h("th", { class: "n", text: "Total no ano" }), h("th", { text: "" }))));
    var tb = h("tbody");
    r.sel.forEach(function (it) {
      var total = 0;
      meses.forEach(function (m) { total += valorNoMes(it, m); });
      var vm = it.valor != null && it.valor !== "" ? (it.estimado ? "~" : "") + brl(Number(it.valor)) : "varia";
      var acao = it.origem === "local"
        ? h("button", { class: "lnk", text: "remover", onclick: function () {
            extras[it.pessoa][it.tipo === "entrada" ? "entradas" : "gastos"].splice(it.idx, 1);
            salvarExtras(); render();
          } })
        : h("span", { class: "mut", text: "no arquivo" });
      tb.append(h("tr", null,
        h("td", { text: it.pessoa }), h("td", { text: it.tipo === "entrada" ? "Entrada" : "Gasto" }),
        h("td", { text: it.categoria }), h("td", { text: (it.estimado ? "~ " : "") + it.descricao }),
        h("td", { class: "n", text: vm }), h("td", { text: periodo(it) }),
        h("td", { class: "n", text: brl(total) }), h("td", null, acao)));
    });
    t.append(tb);

    var dl = $("#lista-pessoas");
    dl.innerHTML = "";
    pessoasDe(itens).forEach(function (p) { dl.append(h("option", { value: p })); });
    var dc = $("#lista-cats");
    dc.innerHTML = "";
    var vistas = [];
    itens.forEach(function (i) { if (i.tipo === "gasto" && vistas.indexOf(i.categoria) < 0) { vistas.push(i.categoria); dc.append(h("option", { value: i.categoria })); } });

    var sb = $("#baixar-pessoa");
    sb.innerHTML = "";
    pessoasDe(itens).forEach(function (p) { sb.append(h("option", { value: p, text: p })); });
  }

  // ---------- Formulário ----------
  function montarMeses() {
    var box = $("#meses-box");
    box.innerHTML = "";
    meses.forEach(function (m, k) {
      box.append(h("label", { class: "mini" }, nomesMes[k], h("input", { type: "number", step: "0.01", min: "0", "data-mes": m })));
    });
  }

  function aoEnviar(ev) {
    ev.preventDefault();
    var f = ev.target;
    var pessoa = f.pessoa.value.trim();
    var descricao = f.descricao.value.trim();
    var tipo = f.tipo.value;
    if (!pessoa || !descricao) return;
    var obj = { descricao: descricao };
    if (tipo === "gasto") obj.categoria = f.categoria.value.trim() || "Outros";
    var valor = parseFloat(String(f.valor.value).replace(",", "."));
    if (!isNaN(valor)) {
      obj.valor = valor;
      obj.inicio = f.inicio.value || meses[0];
      if (f.fim.value) obj.fim = f.fim.value;
    }
    var porMes = {};
    var algum = false;
    document.querySelectorAll("#meses-box input").forEach(function (i) {
      if (i.value !== "") { porMes[i.getAttribute("data-mes")] = parseFloat(i.value); algum = true; }
    });
    if (algum) obj.porMes = porMes;
    if (isNaN(valor) && !algum) { $("#msg").textContent = "Informe um valor mensal ou os valores por mês."; return; }
    if (f.estimado.checked) obj.estimado = true;
    if (!extras[pessoa]) extras[pessoa] = { entradas: [], gastos: [] };
    extras[pessoa][tipo === "entrada" ? "entradas" : "gastos"].push(obj);
    salvarExtras();
    $("#msg").textContent = "Adicionado. Para guardar no GitHub, baixe o arquivo da pessoa e suba no repositório.";
    f.descricao.value = ""; f.valor.value = "";
    document.querySelectorAll("#meses-box input").forEach(function (i) { i.value = ""; });
    render();
  }

  function baixar() {
    var pessoa = $("#baixar-pessoa").value;
    var base = ARQ.filter(function (a) { return a.pessoa === pessoa; })[0] || { entradas: [], gastos: [] };
    var ex = extras[pessoa] || { entradas: [], gastos: [] };
    var obj = { pessoa: pessoa, entradas: (base.entradas || []).concat(ex.entradas || []), gastos: (base.gastos || []).concat(ex.gastos || []) };
    var slug = pessoa.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    var txt = "// Arquivo de " + pessoa + ". Gerado pelo painel.\nwindow.FINANCAS_DADOS = window.FINANCAS_DADOS || [];\nwindow.FINANCAS_DADOS.push(" + JSON.stringify(obj, null, 2) + ");\n";
    var a = h("a", { href: URL.createObjectURL(new Blob([txt], { type: "text/javascript" })), download: "dados-" + slug + ".js" });
    document.body.append(a); a.click(); a.remove();
  }

  function abas(nome) {
    ["painel", "lanc"].forEach(function (n) {
      $("#sec-" + n).hidden = n !== nome;
      $("#aba-" + n).classList.toggle("on", n === nome);
    });
  }

  document.title = CFG.titulo + " " + CFG.ano;
  $("#titulo").textContent = CFG.titulo + " " + CFG.ano;
  montarMeses();
  $("#filtro").addEventListener("change", function (e) { filtro = e.target.value; render(); });
  $("#form").addEventListener("submit", aoEnviar);
  $("#baixar").addEventListener("click", baixar);
  $("#aba-painel").addEventListener("click", function () { abas("painel"); });
  $("#aba-lanc").addEventListener("click", function () { abas("lanc"); });
  $("#tipo").addEventListener("change", function (e) { $("#campo-cat").hidden = e.target.value === "entrada"; });
  abas("painel");
  render();
})();
