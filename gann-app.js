function showMsg(txt, isWarn) {
  const el = document.getElementById(
    "errBox"
  );
  if (!txt) {
    el.style.display = "none";
    return;
  }
  el.textContent = txt;
  el.className = isWarn
    ? "err warn" : "err";
  el.style.display = "block";
}

function syncControlsUI() {
  setSegVal("mktSeg", st.market);
  setSegVal("stySeg", st.style);
  setSegVal("intSeg", st.interval);
  setSegVal(
    "horSeg",
    String(st.horizon)
  );
  setSegVal("dirSeg", st.dir);
  setSegVal(
    "tModeSeg",
    st.timeMode
  );
  document.getElementById(
    "tModeSeg"
  ).style.display = isIntraIv(
    st.interval
  ) ? "none" : "inline-flex";
  document.getElementById(
    "codeInp"
  ).value = st.code;
  document.getElementById(
    "togSwing"
  ).classList.toggle(
    "on",
    st.showSwing
  );
  document.getElementById(
    "togGrid"
  ).classList.toggle(
    "on",
    st.showGrid
  );
  document.getElementById(
    "togFib"
  ).classList.toggle(
    "on",
    st.showFib
  );
  document.getElementById(
    "togHarm"
  ).classList.toggle(
    "on",
    st.showHarm
  );
  document.getElementById(
    "volLbl"
  ).textContent =
    "波動:" +
    st.volMult.toFixed(1) + "x";
}

function savePrefs() {
  try {
    const obj = {
      market: st.market,
      code: st.code,
      name: st.name,
      style: st.style,
      interval: st.interval,
      horizon: st.horizon,
      dir: st.dir,
      timeMode: st.timeMode,
      showSwing: st.showSwing,
      showGrid: st.showGrid,
      showFib: st.showFib,
      showHarm: st.showHarm,
      volMult: st.volMult,
      histBars: st.histBars,
      moveLine: st.moveLine,
      dataSource: st.dataSource
    };
    localStorage.setItem(
      PREF_KEY,
      JSON.stringify(obj)
    );
  } catch (e) {}
}

function restoreState() {
  try {
    const rawS = localStorage.getItem(
      SAVED_KEY
    );
    if (rawS) {
      st.saved = JSON.parse(rawS);
    } else {
      st.saved = [
        {
          s: "^HSI",
          n: "恒生指數",
          m: "hk"
        },
        {
          s: "0700.HK",
          n: "騰訊控股",
          m: "hk"
        },
        {
          s: "^IXIC",
          n: "納斯達克指數",
          m: "us"
        },
        {
          s: "AAPL",
          n: "蘋果公司",
          m: "us"
        }
      ];
      persistSaved();
    }
    const rawP = localStorage.getItem(
      PREF_KEY
    );
    if (rawP) {
      const p = JSON.parse(rawP);
      if (p.market) st.market = p.market;
      if (p.code) st.code = p.code;
      if (p.name) st.name = p.name;
      if (p.style) st.style = p.style;
      if (p.interval) {
        st.interval = p.interval;
      }
      if (p.horizon) {
        st.horizon = p.horizon;
      }
      if (p.dir) st.dir = p.dir;
      if (p.timeMode) {
        st.timeMode = p.timeMode;
      }
      if (typeof p.showSwing ===
        "boolean") {
        st.showSwing = p.showSwing;
      }
      if (typeof p.showGrid ===
        "boolean") {
        st.showGrid = p.showGrid;
      }
      if (typeof p.showFib ===
        "boolean") {
        st.showFib = p.showFib;
      }
      if (typeof p.showHarm ===
        "boolean") {
        st.showHarm = p.showHarm;
      }
      if (p.volMult) {
        st.volMult = p.volMult;
      }
      const hb = Number(p.histBars);
      if (hb >= 6 && hb <= 360) {
        st.histBars = hb;
      }
      if (typeof p.moveLine ===
        "boolean") {
        st.moveLine = p.moveLine;
      }
      if (p.dataSource) {
        st.dataSource = p.dataSource;
      }
    }
  } catch (e) {}
  const sel = document.getElementById(
    "srcSel"
  );
  if ([...sel.options].some(
    o => o.value === st.dataSource
  )) {
    sel.value = st.dataSource;
  } else {
    st.dataSource = "auto";
    sel.value = "auto";
  }
  syncControlsUI();
  syncModeBtn();
}

function persistSaved() {
  try {
    localStorage.setItem(
      SAVED_KEY,
      JSON.stringify(st.saved)
    );
  } catch (e) {}
}

function recordSaved(sym, name, mkt) {
  const disp = name || sym;
  st.saved = st.saved.filter(
    x => x.s !== sym
  );
  st.saved.unshift({
    s: sym,
    n: disp,
    m: mkt
  });
  if (st.saved.length > 30) {
    st.saved = st.saved.slice(0, 30);
  }
  persistSaved();
  fillPresets();
}

function normSym(raw, mkt) {
  let s = raw.trim().toUpperCase();
  if (!s) {
    return mkt === "hk"
      ? "^HSI" : "^IXIC";
  }
  if (
    s === "HSI" ||
    s === "HSCE" ||
    s === "IXIC" ||
    s === "GSPC" ||
    s === "DJI" ||
    s === "RUT" ||
    s === "VIX" ||
    s === "SOX"
  ) {
    return "^" + s;
  }
  if (s === "BRK.B") s = "BRK-B";
  if (s === "BRK.A") s = "BRK-A";
  if (
    mkt === "hk" &&
    !s.endsWith(".HK") &&
    !s.startsWith("^")
  ) {
    const d = s.replace(/\D/g, "");
    if (d) {
      return d.padStart(4, "0") +
        ".HK";
    }
  }
  return s;
}

function getRange(iv) {
  if (iv === "15m") return "30d";
  if (iv === "30m") return "60d";
  if (iv === "60m") return "180d";
  if (iv === "1d") return "5y";
  if (iv === "1wk") return "15y";
  return "max";
}

function getTencentSpec(sym) {
  const s = sym.trim().toUpperCase();
  if (s === "^HSI") {
    return {
      api: "hkfqkline",
      codes: ["hkHSI"]
    };
  }
  if (s === "^HSCE") {
    return {
      api: "hkfqkline",
      codes: ["hkHSCEI"]
    };
  }
  if (s === "^IXIC") {
    return {
      api: "usfqkline",
      codes: ["us.IXIC"]
    };
  }
  if (s === "^GSPC") {
    return {
      api: "usfqkline",
      codes: ["us.INX"]
    };
  }
  if (s === "^DJI") {
    return {
      api: "usfqkline",
      codes: ["us.DJI"]
    };
  }
  if (s.endsWith(".HK")) {
    const num = parseInt(
      s.slice(0, -3),
      10
    );
    const pad = isNaN(num)
      ? s.slice(0, -3)
      : String(num).padStart(5, "0");
    return {
      api: "hkfqkline",
      codes: ["hk" + pad]
    };
  }
  if (!s.startsWith("^")) {
    const base = s.replace("-", ".");
    return {
      api: "usfqkline",
      codes: [
        "us" + base + ".N",
        "us" + base + ".OQ",
        "us" + base + ".P",
        "us" + base + ".A"
      ]
    };
  }
  return null;
}

function loadTencentJsonp(
  tc,
  api,
  per,
  cnt
) {
  return new Promise(resolve => {
    const vName =
      "kline_" +
      per + "_" +
      tc.replace(/\W/g, "_") +
      "_" +
      Math.floor(
        Math.random() * 99999
      );
    const param =
      tc + "," + per + ",,," +
      cnt + ",qfq";
    const url =
      "https://proxy.finance.qq.com" +
      "/ifzqgtimg/appstock/app/" +
      api + "/get?_var=" + vName +
      "&param=" +
      encodeURIComponent(param);
    const sc = document
      .createElement("script");
    const tid = setTimeout(() => {
      sc.remove();
      delete window[vName];
      resolve(null);
    }, 6000);

    sc.onload = () => {
      clearTimeout(tid);
      const j = window[vName];
      sc.remove();
      delete window[vName];
      const node = j?.data?.[tc];
      const arr =
        node?.["qfq" + per] ||
        node?.[per];
      if (!Array.isArray(arr) ||
        arr.length < 15) {
        resolve(null);
        return;
      }
      const qt = node.qt?.[tc];
      const cname = Array.isArray(qt)
        ? qt[1] : "";
      const out = [];
      let idx = 0;
      for (const r of arr) {
        const dt = new Date(r[0]);
        if (isNaN(dt.getTime())) {
          continue;
        }
        out.push({
          id: idx++,
          date: dt,
          open: parseFloat(r[1]),
          close: parseFloat(r[2]),
          high: parseFloat(r[3]),
          low: parseFloat(r[4]),
          volume:
            parseFloat(r[5]) || 0
        });
      }
      if (out.length < 15) {
        resolve(null);
        return;
      }
      resolve({
        lastTs: out[out.length - 1]
          .date.getTime(),
        name: cname,
        candles: out
      });
    };
    sc.onerror = () => {
      clearTimeout(tid);
      sc.remove();
      delete window[vName];
      resolve(null);
    };
    sc.src = url;
    document.head.appendChild(sc);
  });
}

async function fetchTencentDirect(
  sym,
  iv
) {
  if (isIntraIv(iv)) return null;
  const spec = getTencentSpec(sym);
  if (!spec) return null;
  const per = iv === "1mo"
    ? "month"
    : (iv === "1wk"
      ? "week" : "day");
  const cnt = iv === "1mo"
    ? 480 : 1260;
  const all = await Promise.all(
    spec.codes.map(tc =>
      loadTencentJsonp(
        tc,
        spec.api,
        per,
        cnt
      )
    )
  );
  const valid = all.filter(Boolean);
  if (!valid.length) return null;
  valid.sort(
    (a, b) => b.lastTs - a.lastTs
  );
  return {
    name: valid[0].name,
    candles: valid[0].candles,
    src: "Tencent-Direct"
  };
}

function loadSinaJsonp(
  sinaSym,
  scale,
  datalen
) {
  return new Promise(resolve => {
    const vName =
      "sina_kl_" +
      Math.floor(
        Math.random() * 999999
      );
    const url =
      "https://money.finance" +
      ".sina.com.cn/quotes_service" +
      "/api/jsonp_v2.php/var%20" +
      vName + "=/CN_MarketData" +
      ".getKLineData?symbol=" +
      encodeURIComponent(sinaSym) +
      "&scale=" + scale +
      "&ma=no&datalen=" + datalen;
    const sc = document
      .createElement("script");
    const tid = setTimeout(() => {
      sc.remove();
      delete window[vName];
      resolve(null);
    }, 6000);

    sc.onload = () => {
      clearTimeout(tid);
      const arr = window[vName];
      sc.remove();
      delete window[vName];
      if (!Array.isArray(arr) ||
        arr.length < 15) {
        resolve(null);
        return;
      }
      const out = [];
      let idx = 0;
      for (const r of arr) {
        const dt = new Date(
          r.day.replace(/-/g, "/")
        );
        if (isNaN(dt.getTime())) {
          continue;
        }
        out.push({
          id: idx++,
          date: dt,
          open: parseFloat(r.open),
          high: parseFloat(r.high),
          low: parseFloat(r.low),
          close: parseFloat(r.close),
          volume:
            parseFloat(r.volume) || 0
        });
      }
      if (out.length < 15) {
        resolve(null);
        return;
      }
      resolve({
        name: "",
        candles: out,
        src: "Sina-Direct"
      });
    };
    sc.onerror = () => {
      clearTimeout(tid);
      sc.remove();
      delete window[vName];
      resolve(null);
    };
    sc.src = url;
    document.head.appendChild(sc);
  });
}

async function fetchSinaDirect(
  sym,
  iv
) {
  const s = sym.trim().toUpperCase();
  let sinaCode = "";
  if (s === "^HSI") {
    sinaCode = "rt_hkHSI";
  } else if (s === "^HSCE") {
    sinaCode = "rt_hkHSCEI";
  } else if (s.endsWith(".HK")) {
    const num = parseInt(
      s.slice(0, -3),
      10
    );
    if (!isNaN(num)) {
      sinaCode = "rt_hk" +
        String(num).padStart(5, "0");
    }
  } else if (s === "^IXIC") {
    sinaCode = "gb_ixic";
  } else if (s === "^GSPC") {
    sinaCode = "gb_inx";
  } else if (s === "^DJI") {
    sinaCode = "gb_dji";
  } else if (!s.startsWith("^")) {
    sinaCode = "gb_" +
      s.replace("-", ".")
        .toLowerCase();
  }
  if (!sinaCode) return null;
  let scale = 240;
  let len = 1000;
  if (iv === "15m") {
    scale = 15;
    len = 400;
  } else if (iv === "30m") {
    scale = 30;
    len = 400;
  } else if (iv === "60m") {
    scale = 60;
    len = 400;
  } else if (iv === "1wk") {
    scale = 1680;
    len = 800;
  } else if (iv === "1mo") {
    scale = 7200;
    len = 360;
  }
  return await loadSinaJsonp(
    sinaCode,
    scale,
    len
  );
}

function parseYahooObj(json, iv) {
  const res =
    json?.chart?.result?.[0];
  if (!res || !res.timestamp) {
    return null;
  }
  const ts = res.timestamp;
  const q = res.indicators.quote[0];
  const reg =
    res.meta?.currentTradingPeriod
      ?.regular;
  const rStart = reg?.start;
  const rEnd = reg?.end;
  const out = [];
  let idx = 0;
  for (let i = 0; i < ts.length; i++) {
    const o = q.open[i];
    const h = q.high[i];
    const l = q.low[i];
    const c = q.close[i];
    if (
      o == null || h == null ||
      l == null || c == null
    ) {
      continue;
    }
    if (
      isIntraIv(iv) &&
      typeof rStart === "number" &&
      typeof rEnd === "number"
    ) {
      const dm = ts[i] % 86400;
      const sm = rStart % 86400;
      const em = rEnd % 86400;
      if (sm < em &&
        (dm < sm || dm > em)) {
        continue;
      }
    }
    const v = Array.isArray(q.volume)
      ? (q.volume[i] || 0) : 0;
    out.push({
      id: idx++,
      date: new Date(ts[i] * 1000),
      open: o,
      high: h,
      low: l,
      close: c,
      volume: v
    });
  }
  const nm =
    res.meta?.shortName ||
    res.meta?.longName || "";
  return { name: nm, candles: out };
}

async function fetchYahooCloud(
  sym,
  iv
) {
  const rng = getRange(iv);
  const url =
    CLOUD_URL +
    "?symbol=" +
    encodeURIComponent(sym) +
    "&interval=" + iv +
    "&range=" + rng +
    "&source=yahoo";
  const r = await fetch(url);
  if (!r.ok) {
    throw new Error("cloud err");
  }
  const j = await r.json();
  const p = parseYahooObj(j, iv);
  if (!p || p.candles.length < 15) {
    throw new Error("empty");
  }
  return {
    ...p,
    src: "Vercel-Yahoo"
  };
}

async function fetchSeries(sym, iv) {
  const mode =
    st.dataSource || "auto";

  if (mode === "tencent") {
    const tq =
      await fetchTencentDirect(
        sym,
        iv
      );
    if (tq) return tq;
    throw new Error(
      "騰訊直連無數據（日內線請選自動或Yahoo）"
    );
  }

  if (mode === "sina") {
    const sn =
      await fetchSinaDirect(
        sym,
        iv
      );
    if (sn) return sn;
    throw new Error("新浪直連無數據");
  }

  if (mode === "yahoo") {
    return await fetchYahooCloud(
      sym,
      iv
    );
  }

  if (!isIntraIv(iv)) {
    const tq =
      await fetchTencentDirect(
        sym,
        iv
      );
    if (tq) return tq;
  }

  try {
    return await fetchYahooCloud(
      sym,
      iv
    );
  } catch (e) {}

  const sn = await fetchSinaDirect(
    sym,
    iv
  );
  if (sn) return sn;

  throw new Error(
    "所有線路暫時無法取得 " + sym
  );
}

function fillPresets() {
  const sel = document.getElementById(
    "presetSel"
  );
  sel.innerHTML =
    '<option value="">自選紀錄(' +
    st.saved.length +
    ')</option>';
  for (const p of st.saved) {
    const opt = document
      .createElement("option");
    opt.value = p.s + "|" + p.m;
    opt.textContent =
      p.s + " " + p.n;
    if (p.s === st.code) {
      opt.selected = true;
    }
    sel.appendChild(opt);
  }
}

async function searchCandidates(q) {
  const up = q.trim().toUpperCase();
  if (!up) return [];
  const res = [];
  const seen = new Set();
  for (const c of CATALOG) {
    if (
      c.s.toUpperCase().includes(up) ||
      c.n.toUpperCase().includes(up)
    ) {
      res.push(c);
      seen.add(c.s);
    }
  }
  try {
    const r = await fetch(
      CLOUD_URL +
      "?action=search&q=" +
      encodeURIComponent(q)
    );
    if (r.ok) {
      const j = await r.json();
      const qs = j?.quotes || [];
      for (const qt of qs) {
        const sym = qt.symbol;
        if (!sym || seen.has(sym)) {
          continue;
        }
        const ex = (
          qt.exchDisp ||
          qt.exchange || "US"
        ).toUpperCase();
        const isHK =
          sym.endsWith(".HK") ||
          ex.includes("HKG");
        const isOtc =
          ex.includes("OTC") ||
          ex.includes("PNK");
        const tp =
          qt.quoteType === "ETF"
            ? "ETF"
            : (qt.quoteType === "INDEX"
              ? "指數" : "股票");
        res.push({
          s: sym,
          n: NAMES[sym] ||
            qt.shortname ||
            qt.longname || sym,
          ex: isHK
            ? "HKEX"
            : (isOtc ? "OTC" : ex),
          tp,
          m: isHK ? "hk" : "us",
          otc: isOtc
        });
        seen.add(sym);
      }
    }
  } catch (e) {}
  res.sort((a, b) =>
    (a.otc === b.otc)
      ? 0 : (a.otc ? 1 : -1)
  );
  return res.slice(0, 8);
}

function renderAcBox(list) {
  const box = document.getElementById(
    "acBox"
  );
  if (!list || list.length === 0) {
    box.style.display = "none";
    return;
  }
  box.innerHTML = "";
  for (const item of list) {
    const row = document
      .createElement("div");
    row.className = "ac-item";
    const bdgCls = item.otc
      ? "ac-bdg ac-otc" : "ac-bdg";
    row.innerHTML =
      '<span class="ac-sym">' +
      item.s + '</span>' +
      '<span class="ac-nm">' +
      item.n + '</span>' +
      '<span class="' + bdgCls + '">' +
      item.ex + '·' + item.tp +
      '</span>';
    row.onmousedown = e => {
      e.preventDefault();
      box.style.display = "none";
      st.market = item.m;
      st.code = item.s;
      syncControlsUI();
      loadSymbol();
    };
    box.appendChild(row);
  }
  box.style.display = "block";
}

async function loadSymbol() {
  const myId = ++st.reqId;
  const raw = document.getElementById(
    "codeInp"
  ).value;
  const sym = normSym(
    raw,
    st.market
  );
  st.code = sym;
  document.getElementById(
    "codeInp"
  ).value = sym;
  document.getElementById(
    "acBox"
  ).style.display = "none";
  st.name = NAMES[sym] || "";
  st.customAnc = null;
  st.selBar = null;
  st.customCrossP = null;
  st.panOff = 0;
  savePrefs();
  showMsg("");
  document.getElementById(
    "loadBox"
  ).style.display = "flex";
  try {
    const data = await fetchSeries(
      sym,
      st.interval
    );
    if (myId !== st.reqId) return;
    st.candles = data.candles;
    if (st.interval === "1d") {
      st.dailyCandles = data.candles;
    } else if (isIntraIv(
      st.interval
    )) {
      try {
        const dRes =
          await fetchTencentDirect(
            sym,
            "1d"
          ) ||
          await fetchYahooCloud(
            sym,
            "1d"
          );
        if (myId === st.reqId &&
          dRes) {
          st.dailyCandles =
            dRes.candles;
        }
      } catch (e) {}
    }
    if (NAMES[sym]) {
      st.name = NAMES[sym];
    } else if (data.name) {
      st.name = data.name;
    }
    recordSaved(
      sym,
      st.name,
      st.market
    );
    savePrefs();
    document.getElementById(
      "srcTag"
    ).textContent = data.src;
    runAnalysis();
  } catch (err) {
    if (myId !== st.reqId) return;
    showMsg(
      err?.message ||
      ("無法讀取 " + sym +
      "，請檢查代碼或網絡")
    );
  }
  if (myId === st.reqId) {
    document.getElementById(
      "loadBox"
    ).style.display = "none";
  }
}

function runAnalysis() {
  if (st.candles.length < 20) return;
  const effTm = isIntraIv(
    st.interval
  ) ? "trading" : st.timeMode;
  const swings = detectSwings(
    st.candles,
    st.interval
  );
  const mechSwings = buildMechSwings(
    st.candles,
    2
  );
  const anchor = pickAnchor(
    st.candles,
    swings,
    st.customAnc,
    st.dir
  );
  let isUp = !anchor.isHigh;
  if (st.dir === "up") isUp = true;
  if (st.dir === "down") isUp = false;
  const baseVol = calcVolatility(
    st.candles,
    anchor,
    swings,
    st.interval,
    effTm
  );
  const vol = Math.max(
    0.0001,
    baseVol * st.volMult
  );
  const lastI =
    st.candles.length - 1;
  const endI = lastI + st.horizon;
  const rays = buildRays(
    st.candles,
    anchor,
    isUp,
    vol,
    endI,
    st.interval,
    effTm
  );
  const hits = calcTimeHits(
    st.candles,
    anchor,
    swings,
    vol,
    st.horizon,
    st.interval,
    effTm
  );
  const fibs = calcFibs(
    st.candles,
    swings
  );
  const pctObj = calcGannPct(
    st.candles
  );
  const harm = detectHarmonics(
    st.candles,
    swings,
    st.interval
  );
  const stopInfo = calcMechStop(
    st.candles,
    mechSwings,
    isUp,
    st.interval
  );
  const obMsg = calcOverbalance(
    st.candles,
    swings,
    isUp,
    st.interval,
    effTm
  );
  const volMsg = calcVolumeDiag(
    st.candles
  );
  const dailyHint = calcDailyGuide(
    st.dailyCandles,
    st.interval,
    isUp
  );
  const optPlan = calcOptionPlan(
    st.code,
    st.candles,
    anchor,
    isUp,
    vol,
    st.interval,
    effTm,
    hits,
    harm,
    stopInfo,
    obMsg
  );
  st.res = {
    anchor,
    isUp,
    vol,
    rays,
    hits,
    fibs,
    pcts: pctObj.levels,
    gm: pctObj.gm,
    harm,
    mechSwings,
    stopInfo,
    obMsg,
    volMsg,
    dailyHint,
    optPlan,
    effTm
  };
  updateCards();
  drawChart();
}

function updateCards() {
  const r = st.res;
  if (!r) return;
  const last =
    st.candles[st.candles.length - 1];
  const isIntra = isIntraIv(
    st.interval
  );
  const dtNow = barTimeDelta(
    st.candles,
    r.anchor.index,
    last.id,
    st.interval,
    r.effTm
  );
  const sign = r.isUp ? 1 : -1;
  const p1x1 = Math.max(
    0,
    r.anchor.price +
      sign * r.vol * dtNow
  );
  const pos = last.close >= p1x1
    ? "位於 1x1(45度) 強勢線上方"
    : "處於 1x1(45度) 弱勢線下方";
  const unit = unitNameOf(
    st.interval,
    r.effTm
  );
  const tModeTag = isIntra
    ? "交易K線連續"
    : (r.effTm === "calendar"
      ? "自然日" : "交易日");
  const titleFull = st.name
    ? st.code + " " + st.name
    : st.code;

  document.getElementById(
    "turnCardTitle"
  ).textContent = isIntra
    ? "日內圓周與短線轉勢窗口"
    : "大級別圓周與轉勢窗口";

  const dBadge = document.getElementById(
    "dailyHintBadge"
  );
  if (r.dailyHint) {
    dBadge.textContent = r.dailyHint;
    dBadge.style.display = "block";
  } else {
    dBadge.style.display = "none";
  }

  document.getElementById(
    "repTitle"
  ).textContent =
    titleFull + " 江恩策略建議";

  const majHit = r.hits.find(
    h => h.isMajor
  );
  const h0 = majHit || r.hits[0];
  const badge = document.getElementById(
    "turnBadge"
  );
  if (h0) {
    badge.style.display =
      h0.isMajor ? "block" : "none";
    const dtFut = barTimeDelta(
      st.candles,
      r.anchor.index,
      h0.targetIndex,
      st.interval,
      r.effTm
    );
    const tp = Math.max(
      0,
      r.anchor.price +
        sign * r.vol * dtFut
    );
    document.getElementById(
      "turnDate"
    ).textContent = "預計時間：" +
      fmtDate(h0.estDate, isIntra);
    document.getElementById(
      "turnWhy"
    ).textContent = "共振原因：" +
      h0.reasons.join(" + ");
    document.getElementById(
      "turnPrice"
    ).textContent =
      "屆時 1x1 目標價：" + fmt(tp);
  } else {
    badge.style.display = "none";
    document.getElementById(
      "turnDate"
    ).textContent = "延伸期內暫無強共振";
    document.getElementById(
      "turnWhy"
    ).textContent =
      "可拉長延伸觀察大周期";
    document.getElementById(
      "turnPrice"
    ).textContent = "--";
  }

  const hBadge = document.getElementById(
    "harmBadge"
  );
  const locBtn = document.getElementById(
    "btnLocHarm"
  );
  if (r.harm) {
    const isBack =
      r.harm.name.includes("回溯");
    hBadge.style.display =
      isBack ? "block" : "none";
    locBtn.style.display =
      st.showHarm
        ? "inline-block" : "none";
    document.getElementById(
      "harmName"
    ).textContent =
      "形態：" + r.harm.name;
    document.getElementById(
      "harmDate"
    ).textContent = "D點時間窗口：" +
      fmtDate(r.harm.dDate, isIntra);
    document.getElementById(
      "harmPrz"
    ).textContent = "反轉目標區：" +
      fmt(r.harm.przLo) + " ~ " +
      fmt(r.harm.przHi);
  } else {
    hBadge.style.display = "none";
    locBtn.style.display = "none";
    document.getElementById(
      "harmName"
    ).textContent =
      "當前處於單邊趨勢延伸中，" +
      "暫無有效" +
      ivTitle(st.interval) +
      "和諧形態";
    document.getElementById(
      "harmDate"
    ).textContent =
      "（建議切換其他週期檢視結構）";
    document.getElementById(
      "harmPrz"
    ).textContent = "--";
  }

  const opt = r.optPlan;
  const optBdg = document.getElementById(
    "optDirBadge"
  );
  optBdg.textContent =
    opt.directionTag;
  optBdg.style.background =
    opt.isBullish
      ? "#064e3b" : "#831843";
  optBdg.style.color =
    opt.isBullish
      ? "#34d399" : "#f472b6";
  document.getElementById(
    "optStrat"
  ).textContent = opt.strategyName;
  document.getElementById(
    "optCons"
  ).textContent =
    "主力：" +
    opt.conservativeStrike;
  document.getElementById(
    "optAgg"
  ).textContent =
    "目標：" +
    opt.aggressiveStrike;
  document.getElementById(
    "optExp"
  ).textContent =
    "到期：" + opt.expiryAdvice;
  document.getElementById(
    "optWhy"
  ).textContent = opt.rationale;
  const btnOpt = document.getElementById(
    "btnOptAlert"
  );
  btnOpt.textContent =
    "一鍵寫入到價響鬧";

  const dirTxt =
    st.dir === "up"
      ? "向上(手動)"
      : (st.dir === "down"
        ? "向下(手動)"
        : (r.isUp
          ? "上升(自動)"
          : "下跌(自動)"));

  const lines = [
    "【江恩時空推演報告】",
    "標的：" + titleFull,
    "維度：" + ivTitle(st.interval) +
      "(" + tModeTag + ") | 現價：" +
      fmt(last.close)
  ];
  if (r.dailyHint) {
    lines.push(
      "多週期過濾：" + r.dailyHint
    );
  }
  lines.push(
    "起點：" +
      fmtDate(
        r.anchor.date,
        isIntra
      ) + " (" +
      fmt(r.anchor.price) + ")",
    "角度方向：" + dirTxt,
    "獨立波動率：" +
      fmt(r.vol) + "/" + unit,
    "1x1主線現值：" + fmt(p1x1),
    "強弱診斷：" + pos,
    "平衡超越：" + r.obMsg,
    "量能結構：" + r.volMsg,
    "",
    "【江恩期權作戰參謀】",
    "建議策略：" + opt.strategyName,
    "主力行權價：" +
      opt.conservativeStrike,
    "目標價差腿：" +
      opt.aggressiveStrike,
    "到期窗口：" + opt.expiryAdvice,
    "推演依據：" + opt.rationale,
    "",
    isIntra
      ? "【日內圓周與短線轉勢窗口】"
      : "【大級別圓周與轉勢窗口】"
  );
  const showH = majHit
    ? r.hits
      .filter(h => h.isMajor)
      .slice(0, 3)
    : r.hits.slice(0, 3);
  if (!showH.length) {
    lines.push("延伸期內暫無重大共振");
  } else {
    for (const h of showH) {
      const dtF = barTimeDelta(
        st.candles,
        r.anchor.index,
        h.targetIndex,
        st.interval,
        r.effTm
      );
      const t1 = Math.max(
        0,
        r.anchor.price +
          sign * r.vol * dtF
      );
      const t2 = Math.max(
        0,
        r.anchor.price +
          sign * r.vol * 2 * dtF
      );
      const t3 = Math.max(
        0,
        r.anchor.price +
          sign * r.vol * 0.5 * dtF
      );
      const tag = h.isMajor
        ? "★核心轉折：" : "轉勢窗：";
      lines.push(
        tag + fmtDate(
          h.estDate,
          isIntra
        ),
        "共振因數：" +
          h.reasons.join("+"),
        "屆時1x1目標價：" + fmt(t1),
        "強弱區間：" +
          fmt(t3) + " ~ " + fmt(t2)
      );
    }
  }
  lines.push(
    "",
    "【江恩八分位與幾何中項】"
  );
  for (const p of r.pcts) {
    if (p.isMajor) {
      lines.push(
        p.label + "：" + fmt(p.price)
      );
    }
  }
  lines.push(
    "幾何和諧中項√(H×L)：" +
      fmt(r.gm),
    "",
    "【黃金比率匯聚位】"
  );
  const confs = r.fibs.filter(
    f => f.conf
  );
  const sf = confs.length
    ? confs : r.fibs.slice(0, 3);
  for (const f of sf) {
    lines.push(
      f.label + "：" +
      fmt(f.price) +
      (f.conf ? " (雙重匯聚)" : "")
    );
  }
  lines.push(
    "",
    "【機械擺動動態風控】",
    "動態止損位：" +
      fmt(r.stopInfo.price),
    "止損依據：" +
      r.stopInfo.reason,
    isIntra
      ? "短線鐵則：嚴禁過度交易，" +
        "單筆風險控管於2%~5%內"
      : "資金控管：單筆不超總資金10%"
  );
  document.getElementById(
    "repBody"
  ).textContent = lines.join("\n");
}

function updateHud(idx) {
  const lastI =
    st.candles.length - 1;
  const dStr = fmtDate(
    dateForIndex(
      st.candles,
      idx,
      st.interval
    ),
    isIntraIv(st.interval)
  );
  const pTxt = idx <= lastI
    ? "收 " + fmt(
      st.candles[idx].close
    )
    : "未來+" + (idx - lastI) +
      unitNameOf(
        st.interval,
        st.timeMode
      );
  let gTxt = "";
  if (st.res) {
    const dt = barTimeDelta(
      st.candles,
      st.res.anchor.index,
      idx,
      st.interval,
      st.res.effTm
    );
    const s = st.res.isUp ? 1 : -1;
    const p1 = Math.max(
      0,
      st.res.anchor.price +
        s * st.res.vol * dt
    );
    gTxt = " | 1x1:" + fmt(p1);
  }
  const titleHead = st.name
    ? st.code + " " + st.name
    : st.code;
  document.getElementById(
    "hudTxt"
  ).textContent =
    titleHead + " | " + dStr +
    " " + pTxt + gTxt;
  document.getElementById(
    "btnSetAnc"
  ).style.display =
    (st.selBar != null &&
      st.selBar <= lastI)
      ? "inline-block" : "none";
}

function stepBar(delta) {
  if (!st.candles.length) return;
  const lastH =
    st.candles.length - 1;
  const maxE = lastH + st.horizon;
  const cur =
    st.selBar != null
      ? st.selBar : lastH;
  const next = Math.max(
    0,
    Math.min(maxE, cur + delta)
  );
  st.selBar = next;
  st.customCrossP = null;
  const vr = getVisRange();
  const maxP = maxPanLimit();
  if (next < vr.startB) {
    st.panOff = Math.min(
      maxP,
      st.panOff + (vr.startB - next)
    );
  } else if (next > vr.endB) {
    st.panOff = Math.max(
      0,
      st.panOff - (next - vr.endB)
    );
  }
  drawChart();
}

function setSegVal(id, val) {
  const el = document.getElementById(
    id
  );
  el.querySelectorAll("button")
    .forEach(b => {
      b.classList.toggle(
        "on",
        b.dataset.v === val
      );
    });
}

function bindSeg(id, cb) {
  const el = document.getElementById(
    id
  );
  el.querySelectorAll("button")
    .forEach(b => {
      b.onclick = () => {
        el.querySelectorAll("button")
          .forEach(x =>
            x.classList.remove("on")
          );
        b.classList.add("on");
        cb(b.dataset.v);
      };
    });
}

function syncModeBtn() {
  const btn = document.getElementById(
    "btnMode"
  );
  if (st.moveLine) {
    btn.textContent = "移動時間線";
    btn.className = "btn btn-hi";
  } else {
    btn.textContent = "拖動歷史";
    btn.className = "btn btn-m";
  }
}

function bindEvents() {
  bindSeg("mktSeg", v => {
    st.market = v;
    document.getElementById(
      "codeInp"
    ).value = v === "hk"
      ? "^HSI" : "^IXIC";
    loadSymbol();
  });
  bindSeg("stySeg", v => {
    st.style = v;
    savePrefs();
    drawChart();
  });
  bindSeg("intSeg", v => {
    st.interval = v;
    syncControlsUI();
    savePrefs();
    loadSymbol();
  });
  bindSeg("horSeg", v => {
    st.horizon = Number(v);
    savePrefs();
    runAnalysis();
  });
  bindSeg("dirSeg", v => {
    st.dir = v;
    savePrefs();
    runAnalysis();
  });
  bindSeg("tModeSeg", v => {
    st.timeMode = v;
    savePrefs();
    runAnalysis();
  });

  document.getElementById(
    "idxSel"
  ).onchange = e => {
    const val = e.target.value;
    if (!val) return;
    const [sym, mkt] =
      val.split("|");
    st.market = mkt;
    setSegVal("mktSeg", mkt);
    document.getElementById(
      "codeInp"
    ).value = sym;
    e.target.value = "";
    loadSymbol();
  };
  document.getElementById(
    "presetSel"
  ).onchange = e => {
    const val = e.target.value;
    if (!val) return;
    const [sym, mkt] =
      val.split("|");
    st.market = mkt;
    setSegVal("mktSeg", mkt);
    document.getElementById(
      "codeInp"
    ).value = sym;
    loadSymbol();
  };
  document.getElementById(
    "btnDelSaved"
  ).onclick = () => {
    st.saved = st.saved.filter(
      x => x.s !== st.code
    );
    persistSaved();
    fillPresets();
  };
  document.getElementById(
    "btnGo"
  ).onclick = loadSymbol;
  document.getElementById(
    "srcSel"
  ).onchange = e => {
    st.dataSource = e.target.value;
    savePrefs();
    loadSymbol();
  };

  document.getElementById(
    "btnOptAlert"
  ).onclick = () => {
    if (!st.res?.optPlan) return;
    unlockAudio();
    requestDesktopNotify();
    const opt = st.res.optPlan;
    const curP = st.candles.length
      ? st.candles[
        st.candles.length - 1
      ].close
      : opt.stockTriggerPrice;
    const cond =
      opt.stockTriggerPrice >= curP
        ? "向上突破" : "向下跌破";
    st.alerts.unshift({
      id: String(Date.now()),
      symbol: st.code,
      name: st.name || st.code,
      market: st.market,
      targetPrice:
        opt.stockTriggerPrice,
      condition: cond,
      notifyMode: st.market === "us"
        ? "scheduled" : "immediate",
      schedHour: 8,
      schedMinute: 30,
      planNote: opt.quickAlertNote,
      isEnabled: true,
      isTriggered: false,
      isPendingDelivery: false
    });
    saveAlertsLocal();
    document.getElementById(
      "btnOptAlert"
    ).textContent = "✓ 已同步響鬧";
  };

  document.getElementById(
    "btnOptCustom"
  ).onclick = () => {
    const note = st.res?.optPlan
      ?.quickAlertNote || "";
    openAlertModal(note);
  };

  const inp = document.getElementById(
    "codeInp"
  );
  inp.oninput = () => {
    clearTimeout(st.acTimer);
    const q = inp.value.trim();
    if (!q) {
      document.getElementById(
        "acBox"
      ).style.display = "none";
      return;
    }
    st.acTimer = setTimeout(
      async () => {
        const list =
          await searchCandidates(q);
        renderAcBox(list);
      },
      220
    );
  };
  inp.onblur = () => {
    setTimeout(() => {
      document.getElementById(
        "acBox"
      ).style.display = "none";
    }, 180);
  };
  inp.onkeydown = e => {
    if (e.key === "Enter") {
      document.getElementById(
        "acBox"
      ).style.display = "none";
      loadSymbol();
    }
  };

  document.getElementById(
    "togSwing"
  ).onclick = function() {
    st.showSwing = !st.showSwing;
    this.classList.toggle("on");
    savePrefs();
    drawChart();
  };
  document.getElementById(
    "togGrid"
  ).onclick = function() {
    st.showGrid = !st.showGrid;
    this.classList.toggle("on");
    savePrefs();
    drawChart();
  };
  document.getElementById(
    "togFib"
  ).onclick = function() {
    st.showFib = !st.showFib;
    this.classList.toggle("on");
    savePrefs();
    drawChart();
  };
  document.getElementById(
    "togHarm"
  ).onclick = function() {
    st.showHarm = !st.showHarm;
    this.classList.toggle("on");
    savePrefs();
    updateCards();
    drawChart();
  };

  document.getElementById(
    "volDn"
  ).onclick = () => {
    st.volMult = Math.max(
      0.4,
      st.volMult - 0.1
    );
    document.getElementById(
      "volLbl"
    ).textContent =
      "波動:" +
      st.volMult.toFixed(1) + "x";
    savePrefs();
    runAnalysis();
  };
  document.getElementById(
    "volUp"
  ).onclick = () => {
    st.volMult = Math.min(
      2.5,
      st.volMult + 0.1
    );
    document.getElementById(
      "volLbl"
    ).textContent =
      "波動:" +
      st.volMult.toFixed(1) + "x";
    savePrefs();
    runAnalysis();
  };

  document.getElementById(
    "btnLocHarm"
  ).onclick = focusHarmonic;
  document.getElementById(
    "btnHistBack"
  ).onclick = () => {
    const step = Math.max(
      15,
      Math.floor(st.histBars / 3)
    );
    st.panOff = Math.min(
      maxPanLimit(),
      st.panOff + step
    );
    drawChart();
  };
  document.getElementById(
    "btnHistFwd"
  ).onclick = () => {
    const step = Math.max(
      15,
      Math.floor(st.histBars / 3)
    );
    st.panOff = Math.max(
      0,
      st.panOff - step
    );
    drawChart();
  };
  document.getElementById(
    "btnLatest"
  ).onclick = () => {
    st.panOff = 0;
    drawChart();
  };
  document.getElementById(
    "btnMode"
  ).onclick = () => {
    st.moveLine = !st.moveLine;
    syncModeBtn();
    savePrefs();
  };
  document.getElementById(
    "btnZoomIn"
  ).onclick = () => {
    const step =
      st.histBars <= 24
        ? 4
        : (st.histBars <= 60
          ? 12 : 25);
    st.histBars = Math.max(
      6,
      st.histBars - step
    );
    savePrefs();
    drawChart();
  };
  document.getElementById(
    "btnZoomOut"
  ).onclick = () => {
    const step =
      st.histBars < 24
        ? 4
        : (st.histBars < 60
          ? 12 : 25);
    st.histBars = Math.min(
      360,
      st.histBars + step
    );
    savePrefs();
    drawChart();
  };
  document.getElementById(
    "btnSetAnc"
  ).onclick = () => {
    if (st.selBar != null &&
      st.selBar < st.candles.length) {
      st.customAnc = st.selBar;
      runAnalysis();
    }
  };
  document.getElementById(
    "btnAutoAnc"
  ).onclick = () => {
    st.customAnc = null;
    st.selBar = null;
    st.customCrossP = null;
    runAnalysis();
  };
  document.getElementById(
    "btnCopy"
  ).onclick = () => {
    const txt = document
      .getElementById("repBody")
      .textContent;
    navigator.clipboard
      ?.writeText(txt);
    document.getElementById(
      "btnCopy"
    ).textContent = "已複製";
  };

  const cv = document.getElementById(
    "cv"
  );
  let dragX = null;
  let dragBasePan = 0;
  let dragAxisMode = false;
  let moved = false;

  const xToBar = clientX => {
    const rect =
      cv.getBoundingClientRect();
    const vr = getVisRange();
    const span = Math.max(
      1,
      vr.endB - vr.startB
    );
    const usable = Math.max(
      1,
      rect.width - 70
    );
    const rx = (
      clientX - rect.left - 6
    ) / usable;
    return Math.max(
      vr.startB,
      Math.min(
        vr.endB,
        vr.startB +
          Math.round(rx * span)
      )
    );
  };

  cv.onpointerdown = e => {
    if (!st.candles.length) return;
    cv.setPointerCapture(e.pointerId);
    const rect =
      cv.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    st.ptrPt = { x: px, y: py };
    const pb = st.pillBox;
    if (pb &&
      px >= pb.x - 6 &&
      px <= pb.x + pb.w + 6 &&
      py >= pb.y - 6 &&
      py <= pb.y + pb.h + 6) {
      const mid = pb.x + pb.w / 2;
      stepBar(px < mid ? -1 : 1);
      return;
    }
    dragX = e.clientX;
    dragBasePan = st.panOff;
    dragAxisMode =
      py >= rect.height - 42;
    moved = false;
    if (st.moveLine || dragAxisMode) {
      const b = xToBar(e.clientX);
      st.selBar = b;
      st.customCrossP =
        dragAxisMode
          ? null
          : snappedPriceAtY(
            py,
            rect.height,
            b
          );
      drawChart();
    }
  };
  cv.onpointermove = e => {
    const rect =
      cv.getBoundingClientRect();
    if (dragX === null) return;
    const dx = e.clientX - dragX;
    if (Math.abs(dx) > 3) {
      moved = true;
    }
    if (st.moveLine || dragAxisMode) {
      const plotW = rect.width - 58;
      const rx = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      if (rx < 22) {
        st.panOff = Math.min(
          maxPanLimit(),
          st.panOff + 2
        );
      } else if (rx > plotW - 22 &&
        st.panOff > 0) {
        st.panOff = Math.max(
          0,
          st.panOff - 2
        );
      }
      const b = xToBar(e.clientX);
      st.selBar = b;
      st.customCrossP =
        dragAxisMode
          ? null
          : snappedPriceAtY(
            py,
            rect.height,
            b
          );
      drawChart();
      return;
    }
    const vr = getVisRange();
    const span = Math.max(
      1,
      vr.endB - vr.startB
    );
    const dBars = Math.round(
      (dx / (rect.width - 58)) * span
    );
    st.panOff = Math.max(
      0,
      Math.min(
        maxPanLimit(),
        dragBasePan + dBars
      )
    );
    drawChart();
  };
  cv.onpointerup = e => {
    if (dragX !== null && !moved) {
      const rect =
        cv.getBoundingClientRect();
      const py = e.clientY - rect.top;
      const b = xToBar(e.clientX);
      st.selBar = b;
      st.customCrossP =
        snappedPriceAtY(
          py,
          rect.height,
          b
        );
      drawChart();
    }
    dragX = null;
    dragAxisMode = false;
  };
  window.onresize = drawChart;
}

function unlockAudio() {
  try {
    if (!st.audioCtx) {
      const AC =
        window.AudioContext ||
        window.webkitAudioContext;
      st.audioCtx = new AC();
    }
    if (st.audioCtx.state ===
      "suspended") {
      st.audioCtx.resume();
    }
  } catch (e) {}
}

function requestDesktopNotify() {
  try {
    if ("Notification" in window &&
      Notification.permission ===
        "default") {
      Notification.requestPermission();
    }
  } catch (e) {}
}

function showDesktopNotify(
  title,
  body
) {
  try {
    if ("Notification" in window &&
      Notification.permission ===
        "granted") {
      new Notification(title, {
        body,
        requireInteraction: true
      });
    }
  } catch (e) {}
}

function loadAlertState() {
  try {
    st.barkKey = localStorage.getItem(
      BARK_KEY
    ) || "";
    st.ringTone = localStorage.getItem(
      TONE_KEY
    ) || "alarm";
    const raw = localStorage.getItem(
      ALERT_KEY
    );
    if (raw) {
      st.alerts = JSON.parse(raw);
    }
  } catch (e) {}
  document.getElementById(
    "barkKeyInp"
  ).value = st.barkKey;
  document.getElementById(
    "ringToneSel"
  ).value = st.ringTone;
  updateAlertBtnBadge();
}

function updateAlertBtnBadge() {
  const cnt = st.alerts.filter(
    a => a.isEnabled && !a.isTriggered
  ).length;
  document.getElementById(
    "btnAlerts"
  ).textContent = cnt > 0
    ? "🔔 到價(" + cnt + ")"
    : "🔔 到價";
}

function saveAlertsLocal() {
  try {
    localStorage.setItem(
      ALERT_KEY,
      JSON.stringify(st.alerts)
    );
    localStorage.setItem(
      BARK_KEY,
      st.barkKey
    );
    localStorage.setItem(
      TONE_KEY,
      st.ringTone
    );
  } catch (e) {}
  updateAlertBtnBadge();
  syncAlertsToCloud();
}

async function syncAlertsToCloud() {
  const infoEl = document
    .getElementById("alScanInfo");
  try {
    const r = await fetch(
      CLOUD_URL +
      "?action=sync_alerts",
      {
        method: "POST",
        headers: {
          "Content-Type":
            "application/json"
        },
        body: JSON.stringify({
          barkKey: st.barkKey,
          ringTone: st.ringTone,
          alerts: st.alerts
        })
      }
    );
    if (r.ok && infoEl) {
      const j = await r.json();
      infoEl.textContent = j.persistent
        ? "已同步 Upstash 雲端資料庫"
        : "雲端記憶體已同步";
    }
  } catch (e) {}
}

function playWebAlarm() {
  try {
    unlockAudio();
    const ctx = st.audioCtx;
    if (!ctx) return;
    const tone =
      st.ringTone || "alarm";
    const now = ctx.currentTime;

    if (tone === "bell") {
      [523.25, 659.25, 783.99, 1046.5]
        .forEach((f, idx) => {
          const osc =
            ctx.createOscillator();
          const gain =
            ctx.createGain();
          osc.type = "sine";
          osc.frequency.value = f;
          const t0 = now + idx * 0.14;
          gain.gain.setValueAtTime(
            0.22,
            t0
          );
          gain.gain
            .exponentialRampToValueAtTime(
              0.001,
              t0 + 0.55
            );
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(t0);
          osc.stop(t0 + 0.56);
        });
    } else if (tone === "electronic") {
      for (let i = 0; i < 4; i++) {
        const osc =
          ctx.createOscillator();
        const gain =
          ctx.createGain();
        osc.type = "triangle";
        osc.frequency.value =
          i % 2 === 0 ? 1320 : 990;
        const t0 = now + i * 0.16;
        gain.gain.setValueAtTime(
          0.25,
          t0
        );
        gain.gain.setValueAtTime(
          0.001,
          t0 + 0.12
        );
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t0);
        osc.stop(t0 + 0.13);
      }
    } else if (tone === "minuet") {
      [440, 554.37, 659.25]
        .forEach((f, idx) => {
          const osc =
            ctx.createOscillator();
          const gain =
            ctx.createGain();
          osc.type = "sine";
          osc.frequency.value = f;
          const t0 = now + idx * 0.22;
          gain.gain.setValueAtTime(
            0.16,
            t0
          );
          gain.gain
            .exponentialRampToValueAtTime(
              0.001,
              t0 + 0.65
            );
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(t0);
          osc.stop(t0 + 0.66);
        });
    } else {
      for (let i = 0; i < 3; i++) {
        const osc =
          ctx.createOscillator();
        const gain =
          ctx.createGain();
        osc.type = "square";
        osc.frequency.value = 880;
        gain.gain.setValueAtTime(
          0.2,
          now + i * 0.22
        );
        gain.gain.setValueAtTime(
          0.001,
          now + i * 0.22 + 0.14
        );
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.22);
        osc.stop(
          now + i * 0.22 + 0.15
        );
      }
    }
  } catch (e) {}
}

function startContinuousRing() {
  stopContinuousRing();
  playWebAlarm();
  st.ringTimer = setInterval(
    playWebAlarm,
    1800
  );
}

function stopContinuousRing() {
  if (st.ringTimer) {
    clearInterval(st.ringTimer);
    st.ringTimer = null;
  }
}

function cancelEditAlert() {
  st.editingAlertId = null;
  const fBox = document.getElementById(
    "alFormBox"
  );
  fBox.classList.remove("al-form-ed");
  document.getElementById(
    "btnCancelEdit"
  ).style.display = "none";
  document.getElementById(
    "btnAddAlert"
  ).textContent = "新增並同步雲端監控";
  const lastP = st.candles.length
    ? st.candles[
      st.candles.length - 1
    ].close : 0;
  document.getElementById(
    "alCurSym"
  ).textContent =
    st.code + " " + st.name;
  document.getElementById(
    "alCurP"
  ).textContent =
    "現價：" + fmt(lastP);
  document.getElementById(
    "alTargetInp"
  ).value = lastP > 0
    ? fmt(lastP) : "";
  document.getElementById(
    "alNoteInp"
  ).value = "";
  const mSel = document.getElementById(
    "alModeSel"
  );
  mSel.value = st.market === "us"
    ? "scheduled" : "immediate";
  syncAlertModeUI();
}

function startEditAlert(item) {
  st.editingAlertId = item.id;
  const fBox = document.getElementById(
    "alFormBox"
  );
  fBox.classList.add("al-form-ed");
  document.getElementById(
    "btnCancelEdit"
  ).style.display = "inline-block";
  document.getElementById(
    "btnAddAlert"
  ).textContent = "儲存修改並同步";
  document.getElementById(
    "alCurSym"
  ).textContent =
    "編輯：" + item.symbol +
    " " + item.name;
  document.getElementById(
    "alCurP"
  ).textContent = "修改模式";
  document.getElementById(
    "alCondSel"
  ).value = item.condition;
  document.getElementById(
    "alTargetInp"
  ).value = fmt(item.targetPrice);
  document.getElementById(
    "alModeSel"
  ).value = item.notifyMode ||
    "immediate";
  const hh = String(
    item.schedHour ?? 8
  ).padStart(2, "0");
  const mm = String(
    item.schedMinute ?? 30
  ).padStart(2, "0");
  document.getElementById(
    "alTimeInp"
  ).value = hh + ":" + mm;
  document.getElementById(
    "alNoteInp"
  ).value = item.planNote || "";
  syncAlertModeUI();
}

function openAlertModal(prefill) {
  unlockAudio();
  requestDesktopNotify();
  cancelEditAlert();
  if (typeof prefill === "string" &&
    prefill.length > 0) {
    document.getElementById(
      "alNoteInp"
    ).value = prefill;
  }
  const lastP = st.candles.length
    ? st.candles[
      st.candles.length - 1
    ].close : 0;

  const qBox = document.getElementById(
    "alQuickFill"
  );
  qBox.innerHTML = "";
  const addFill = (lbl, val, cls) => {
    if (!val || val <= 0) return;
    const b = document
      .createElement("button");
    b.className = "btn " + cls;
    b.textContent =
      lbl + "(" + fmt(val) + ")";
    b.onclick = () => {
      document.getElementById(
        "alTargetInp"
      ).value = fmt(val);
      if (!st.editingAlertId) {
        document.getElementById(
          "alCondSel"
        ).value = val >= lastP
          ? "向上突破" : "向下跌破";
      }
    };
    qBox.appendChild(b);
  };

  if (st.res && st.candles.length) {
    const dt = barTimeDelta(
      st.candles,
      st.res.anchor.index,
      st.candles.length - 1,
      st.interval,
      st.res.effTm
    );
    const s = st.res.isUp ? 1 : -1;
    const p1 = st.res.anchor.price +
      s * st.res.vol * dt;
    addFill("1x1主線", p1, "btn-y");
    if (st.res.harm) {
      const hd = (
        st.res.harm.przLo +
        st.res.harm.przHi
      ) / 2;
      addFill("和諧D點", hd, "btn-m");
    }
    if (st.res.stopInfo) {
      addFill(
        "擺動止損",
        st.res.stopInfo.price,
        "btn-del"
      );
    }
  }
  renderAlertList();
  document.getElementById(
    "alertModal"
  ).style.display = "flex";
}

function renderAlertList() {
  document.getElementById(
    "alListCnt"
  ).textContent =
    "監控清單 (" +
    st.alerts.length + ")";
  const box = document.getElementById(
    "alListBox"
  );
  box.innerHTML = "";
  if (!st.alerts.length) {
    box.innerHTML =
      '<div class="lbl">暫無到價警報' +
      '</div>';
    return;
  }
  for (const item of st.alerts) {
    const row = document
      .createElement("div");
    row.className = "al-row";
    const tStr = String(
      item.schedHour ?? 8
    ).padStart(2, "0") + ":" +
      String(
        item.schedMinute ?? 30
      ).padStart(2, "0");
    const modeTag =
      item.notifyMode === "scheduled"
        ? "定時" + tStr : "即時";
    const stTxt = item.isTriggered
      ? "已觸發"
      : (item.isPendingDelivery
        ? "待" + tStr + "派發"
        : (item.isEnabled
          ? "監控中" : "已暫停"));
    const stCol = item.isTriggered
      ? "#fb923c"
      : (item.isPendingDelivery
        ? "#facc15"
        : (item.isEnabled
          ? "#34d399" : "#94a3b8"));
    row.innerHTML =
      '<div style="display:flex;' +
      'justify-content:space-between;' +
      'align-items:center">' +
      '<span style="color:#facc15;' +
      'font-weight:700;font-size:13px">' +
      item.symbol + ' ' +
      item.condition + ' ' +
      fmt(item.targetPrice) +
      ' <span style="font-size:10px;' +
      'background:#581c87;' +
      'color:#e9d5ff;padding:1px 5px;' +
      'border-radius:4px">' +
      modeTag + '</span>' +
      '</span>' +
      '<span style="color:' + stCol +
      ';font-size:11px">' + stTxt +
      '</span></div>' +
      '<div style="font-size:12px;' +
      'color:#e2e8f0;' +
      'white-space:pre-wrap">方案：' +
      item.planNote + '</div>';
    const actBar = document
      .createElement("div");
    actBar.style.display = "flex";
    actBar.style.gap = "6px";
    actBar.style.marginTop = "2px";

    const bEdit = document
      .createElement("button");
    bEdit.className = "btn btn-c";
    bEdit.textContent = "編輯";
    bEdit.onclick = () => {
      startEditAlert(item);
    };

    const bTog = document
      .createElement("button");
    bTog.className = "btn";
    bTog.textContent = item.isTriggered
      ? "重啟"
      : (item.isEnabled
        ? "暫停" : "啟用");
    bTog.onclick = () => {
      item.isTriggered = false;
      item.isPendingDelivery = false;
      item.isEnabled = !item.isEnabled;
      saveAlertsLocal();
      renderAlertList();
    };

    const bDel = document
      .createElement("button");
    bDel.className = "btn btn-del";
    bDel.textContent = "刪除";
    bDel.onclick = () => {
      if (st.editingAlertId ===
        item.id) {
        cancelEditAlert();
      }
      st.alerts = st.alerts.filter(
        x => x.id !== item.id
      );
      saveAlertsLocal();
      renderAlertList();
    };
    actBar.appendChild(bEdit);
    actBar.appendChild(bTog);
    actBar.appendChild(bDel);
    row.appendChild(actBar);
    box.appendChild(row);
  }
}

async function pollCloudAlerts() {
  try {
    const r = await fetch(
      CLOUD_URL +
      "?action=check_alerts"
    );
    if (!r.ok) return;
    const j = await r.json();
    if (Array.isArray(j.alerts)) {
      st.alerts = j.alerts;
      localStorage.setItem(
        ALERT_KEY,
        JSON.stringify(st.alerts)
      );
      updateAlertBtnBadge();
    }
    if (Array.isArray(j.triggered) &&
      j.triggered.length > 0) {
      const item = j.triggered[0];
      const p = item.triggeredPrice ??
        item.targetPrice;
      const titleStr =
        "🔔 " + item.symbol +
        " 到價警報觸發！";
      const detStr =
        "已" + item.condition + " " +
        fmt(item.targetPrice) +
        "（觸發價：" + fmt(p) + "）";
      document.getElementById(
        "trigSym"
      ).textContent =
        item.symbol + " " + item.name;
      document.getElementById(
        "trigDetail"
      ).textContent = detStr;
      document.getElementById(
        "trigPlan"
      ).textContent = item.planNote;
      document.getElementById(
        "trigModal"
      ).style.display = "flex";
      startContinuousRing();
      showDesktopNotify(
        titleStr,
        detStr + "\n方案：" +
          item.planNote
      );
    }
  } catch (e) {}
}

function syncAlertModeUI() {
  const mode = document.getElementById(
    "alModeSel"
  ).value;
  const tInp = document.getElementById(
    "alTimeInp"
  );
  const tip = document.getElementById(
    "alModeTip"
  );
  if (mode === "scheduled") {
    tInp.style.display =
      "inline-block";
    tip.textContent =
      "觸價先暫存，到點再響鬧";
  } else {
    tInp.style.display = "none";
    tip.textContent =
      "到價立刻響鬧";
  }
}

function bindAlertEvents() {
  document.getElementById(
    "alModeSel"
  ).onchange = syncAlertModeUI;
  document.getElementById(
    "ringToneSel"
  ).onchange = e => {
    st.ringTone = e.target.value;
    saveAlertsLocal();
    playWebAlarm();
  };
  document.getElementById(
    "btnAlerts"
  ).onclick = () => {
    openAlertModal("");
  };
  document.getElementById(
    "btnCloseAlert"
  ).onclick = () => {
    cancelEditAlert();
    document.getElementById(
      "alertModal"
    ).style.display = "none";
  };
  document.getElementById(
    "btnCancelEdit"
  ).onclick = cancelEditAlert;
  document.getElementById(
    "btnTestRing"
  ).onclick = playWebAlarm;
  document.getElementById(
    "btnSaveBark"
  ).onclick = () => {
    st.barkKey = document
      .getElementById("barkKeyInp")
      .value.trim();
    saveAlertsLocal();
    document.getElementById(
      "btnSaveBark"
    ).textContent = "已同步";
  };
  document.getElementById(
    "btnAddAlert"
  ).onclick = () => {
    unlockAudio();
    requestDesktopNotify();
    const val = parseFloat(
      document.getElementById(
        "alTargetInp"
      ).value
    );
    if (!val || val <= 0) return;
    const cond = document
      .getElementById("alCondSel")
      .value;
    const mode = document
      .getElementById("alModeSel")
      .value;
    const tParts = (
      document.getElementById(
        "alTimeInp"
      ).value || "08:30"
    ).split(":");
    const sh = parseInt(
      tParts[0],
      10
    ) || 8;
    const sm = parseInt(
      tParts[1],
      10
    ) || 30;
    const note = document
      .getElementById("alNoteInp")
      .value.trim() ||
      "執行既定江恩轉勢交易計劃";

    if (st.editingAlertId) {
      const found = st.alerts.find(
        x => x.id ===
          st.editingAlertId
      );
      if (found) {
        found.targetPrice = val;
        found.condition = cond;
        found.notifyMode = mode;
        found.schedHour = sh;
        found.schedMinute = sm;
        found.planNote = note;
      }
      cancelEditAlert();
      saveAlertsLocal();
      renderAlertList();
      return;
    }

    st.alerts.unshift({
      id: String(Date.now()),
      symbol: st.code,
      name: st.name || st.code,
      market: st.market,
      targetPrice: val,
      condition: cond,
      notifyMode: mode,
      schedHour: sh,
      schedMinute: sm,
      planNote: note,
      isEnabled: true,
      isTriggered: false,
      isPendingDelivery: false
    });
    document.getElementById(
      "alNoteInp"
    ).value = "";
    saveAlertsLocal();
    renderAlertList();
  };
  document.getElementById(
    "btnAckTrig"
  ).onclick = () => {
    stopContinuousRing();
    document.getElementById(
      "trigModal"
    ).style.display = "none";
  };
}

function startBgMonitor() {
  try {
    const code =
      "setInterval(()=>" +
      "postMessage(1), 30000);";
    const blob = new Blob(
      [code],
      { type: "text/javascript" }
    );
    const url =
      URL.createObjectURL(blob);
    st.bgWorker = new Worker(url);
    st.bgWorker.onmessage = () => {
      pollCloudAlerts();
    };
  } catch (e) {
    setInterval(
      pollCloudAlerts,
      30000
    );
  }
  window.addEventListener(
    "pointerdown",
    unlockAudio,
    { once: true }
  );
  syncAlertsToCloud();
}

restoreState();
fillPresets();
loadAlertState();
bindEvents();
bindAlertEvents();
bindOptionEvents();
startBgMonitor();
loadSymbol();
