function savePrefs() {
  try {
    localStorage.setItem(
      PREF_KEY,
      JSON.stringify({
        market: st.market,
        code: st.code,
        name: st.name,
        style: st.style,
        interval: st.interval,
        horizon: st.horizon,
        dir: st.dir,
        timeMode: st.timeMode,
        volMult: st.volMult,
        showSwing: st.showSwing,
        showGrid: st.showGrid,
        showFib: st.showFib,
        showHarm: st.showHarm,
        histBars: st.histBars,
        moveLine: st.moveLine,
        dataSource: st.dataSource
      })
    );
  } catch (e) {}
}

function loadPrefs() {
  try {
    const raw =
      localStorage.getItem(PREF_KEY);
    if (!raw) return;
    const p = JSON.parse(raw);
    if (p.market) st.market = p.market;
    if (p.code) st.code = p.code;
    if (p.name) st.name = p.name;
    if (p.style) st.style = p.style;
    if (p.interval) {
      st.interval = p.interval;
    }
    if (p.horizon) {
      st.horizon = Number(p.horizon);
    }
    if (p.dir) st.dir = p.dir;
    if (p.timeMode) {
      st.timeMode = p.timeMode;
    }
    if (p.volMult) {
      st.volMult = Number(p.volMult);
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
  } catch (e) {}
}

function loadSavedList() {
  try {
    const raw = localStorage.getItem(
      SAVED_KEY
    );
    if (raw) {
      st.saved = JSON.parse(raw);
      return;
    }
  } catch (e) {}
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
      s: "NVDA",
      n: "輝達 NVIDIA",
      m: "us"
    },
    {
      s: "IONQ",
      n: "IonQ Inc.",
      m: "us"
    }
  ];
  saveSavedList();
}

function saveSavedList() {
  try {
    localStorage.setItem(
      SAVED_KEY,
      JSON.stringify(st.saved)
    );
  } catch (e) {}
}

function recordSaved(sym, nm, mkt) {
  const disp = nm || sym;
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
  saveSavedList();
  renderSavedSelect();
}

function renderSavedSelect() {
  const sel = document.getElementById(
    "presetSel"
  );
  if (!sel) return;
  sel.innerHTML =
    '<option value="">自選紀錄(' +
    st.saved.length + ')</option>';
  for (const item of st.saved) {
    const opt = document
      .createElement("option");
    opt.value = item.s + "|" + item.m;
    opt.textContent =
      item.s + " " + item.n;
    if (item.s === st.code) {
      opt.selected = true;
    }
    sel.appendChild(opt);
  }
}

function syncControlsUI() {
  document.getElementById(
    "codeInp"
  ).value = st.code;
  document.getElementById(
    "srcSel"
  ).value = st.dataSource;
  document.getElementById(
    "volLbl"
  ).textContent =
    "波動:" +
    st.volMult.toFixed(1) + "x";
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
  const mb = document.getElementById(
    "btnMode"
  );
  mb.textContent = st.moveLine
    ? "移動時間線" : "拖動歷史";
  mb.classList.toggle(
    "btn-hi",
    st.moveLine
  );

  const syncSeg = (id, val) => {
    const box = document.getElementById(
      id
    );
    if (!box) return;
    box.querySelectorAll("button")
      .forEach(b => {
        b.classList.toggle(
          "on",
          b.dataset.v === String(val)
        );
      });
  };
  syncSeg("mktSeg", st.market);
  syncSeg("stySeg", st.style);
  syncSeg("intSeg", st.interval);
  syncSeg("horSeg", st.horizon);
  syncSeg("dirSeg", st.dir);
  syncSeg("tModeSeg", st.timeMode);
  renderSavedSelect();
}

function normSym(raw, mkt) {
  let s = raw.trim().toUpperCase();
  if (!s) {
    return mkt === "hk"
      ? "^HSI" : "^IXIC";
  }
  const idxList = [
    "HSI", "HSCE", "IXIC",
    "GSPC", "DJI", "RUT",
    "VIX", "SOX"
  ];
  if (idxList.includes(s)) {
    return "^" + s;
  }
  if (s === "BRK.B") s = "BRK-B";
  if (s === "BRK.A") s = "BRK-A";
  if (mkt === "hk" &&
    !s.endsWith(".HK") &&
    !s.startsWith("^")) {
    const d = s.replace(/\D/g, "");
    if (d) {
      return d.padStart(4, "0") +
        ".HK";
    }
  }
  return s;
}

function showErr(msg, isWarn) {
  const el = document.getElementById(
    "errBox"
  );
  if (!msg) {
    el.style.display = "none";
    return;
  }
  el.textContent = msg;
  el.className = isWarn
    ? "err warn" : "err";
  el.style.display = "block";
}

function getTencentCode(sym) {
  const s = sym.toUpperCase();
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
    const b = s.replace("-", ".");
    return {
      api: "usfqkline",
      codes: [
        "us" + b + ".OQ",
        "us" + b + ".N",
        "us" + b + ".P",
        "us" + b + ".A"
      ]
    };
  }
  return null;
}

async function tryDirectTencent(
  sym,
  iv
) {
  if (isIntraIv(iv)) return null;
  const spec = getTencentCode(sym);
  if (!spec) return null;
  const per = iv === "1mo"
    ? "month"
    : (iv === "1wk" ? "week" : "day");
  const cnt = iv === "1mo"
    ? 480 : 1260;
  for (const tc of spec.codes) {
    try {
      const url =
        "https://web.ifzq.gtimg.cn" +
        "/appstock/app/" +
        spec.api + "/get?param=" +
        encodeURIComponent(
          tc + "," + per + ",,," +
          cnt + ",qfq"
        );
      const r = await fetch(url);
      if (!r.ok) continue;
      const j = await r.json();
      const node = j?.data?.[tc];
      if (!node) continue;
      const arr =
        node["qfq" + per] ||
        node[per];
      if (!Array.isArray(arr) ||
        arr.length < 15) {
        continue;
      }
      const qt = node.qt?.[tc];
      const cname = Array.isArray(qt)
        ? qt[1] : "";
      const list = [];
      for (const row of arr) {
        const dt = new Date(row[0]);
        if (isNaN(dt.getTime())) {
          continue;
        }
        list.push({
          id: list.length,
          date: dt,
          open: parseFloat(row[1]),
          close: parseFloat(row[2]),
          high: parseFloat(row[3]),
          low: parseFloat(row[4]),
          volume:
            parseFloat(row[5]) || 0
        });
      }
      if (list.length >= 15) {
        return {
          src: "Tencent-Direct",
          name: NAMES[sym] ||
            cname || sym,
          candles: list
        };
      }
    } catch (e) {}
  }
  return null;
}

function parseYahooPayload(
  obj,
  sym,
  srcTag
) {
  const res = obj?.chart?.result?.[0];
  const ts = res?.timestamp;
  const q =
    res?.indicators?.quote?.[0];
  if (!Array.isArray(ts) || !q) {
    return null;
  }
  const list = [];
  for (let i = 0; i < ts.length; i++) {
    const o = q.open?.[i];
    const h = q.high?.[i];
    const l = q.low?.[i];
    const c = q.close?.[i];
    if (o == null || h == null ||
      l == null || c == null) {
      continue;
    }
    list.push({
      id: list.length,
      date: new Date(ts[i] * 1000),
      open: Number(o),
      high: Number(h),
      low: Number(l),
      close: Number(c),
      volume:
        Number(q.volume?.[i]) || 0
    });
  }
  if (list.length < 10) return null;
  const metaName =
    res?.meta?.shortName ||
    res?.meta?.longName || "";
  return {
    src: srcTag,
    name: NAMES[sym] ||
      metaName || sym,
    candles: list
  };
}

async function tryCloudEngine(
  sym,
  iv,
  srcPref
) {
  let rng = "5y";
  if (iv === "15m") rng = "30d";
  else if (iv === "30m") rng = "60d";
  else if (iv === "60m") rng = "180d";
  else if (iv === "1wk") rng = "15y";
  else if (iv === "1mo") rng = "max";

  const url = CLOUD_URL +
    "?symbol=" +
    encodeURIComponent(sym) +
    "&interval=" + iv +
    "&range=" + rng +
    "&source=" + srcPref;
  const r = await fetch(url);
  if (!r.ok) return null;
  const obj = await r.json();
  const hdrSrc =
    r.headers.get("X-Source") ||
    "Cloud-API";
  return parseYahooPayload(
    obj,
    sym,
    hdrSrc
  );
}

async function fetchSeriesMulti(
  sym,
  iv
) {
  const pref = st.dataSource;
  if (pref === "tencent") {
    const t = await tryDirectTencent(
      sym,
      iv
    );
    if (t) return t;
  }
  if (pref === "auto" &&
    !isIntraIv(iv)) {
    const t = await tryDirectTencent(
      sym,
      iv
    );
    if (t) return t;
  }
  const c = await tryCloudEngine(
    sym,
    iv,
    pref === "tencent"
      ? "auto" : pref
  );
  if (c) return c;
  throw new Error("All sources failed");
}

async function loadData() {
  const myId = ++st.reqId;
  const inp = document.getElementById(
    "codeInp"
  );
  const sym = normSym(
    inp.value,
    st.market
  );
  inp.value = sym;
  st.code = sym;
  st.name = NAMES[sym] || sym;
  st.customAnc = null;
  st.selBar = null;
  st.customCrossP = null;
  st.optionContracts = [];
  st.panOff = 0;
  savePrefs();

  document.getElementById(
    "loadBox"
  ).style.display = "flex";
  showErr("");

  try {
    const data =
      await fetchSeriesMulti(
        sym,
        st.interval
      );
    if (myId !== st.reqId) return;
    st.candles = data.candles;
    st.name = data.name;
    document.getElementById(
      "srcTag"
    ).textContent = data.src;

    if (st.interval === "1d") {
      st.dailyCandles = data.candles;
    } else if (isIntraIv(st.interval)) {
      fetchSeriesMulti(sym, "1d")
        .then(dRes => {
          if (myId === st.reqId &&
            dRes?.candles) {
            st.dailyCandles =
              dRes.candles;
            runAnalysis();
          }
        })
        .catch(() => {});
    }

    recordSaved(
      sym,
      st.name,
      st.market
    );
    savePrefs();
    runAnalysis();

    if (st.market === "us" &&
      typeof fetchOptionChain ===
      "function") {
      fetchOptionChain(sym, false)
        .then(optRes => {
          if (myId === st.reqId &&
            optRes?.list?.length) {
            st.optionContracts =
              optRes.list;
            runAnalysis();
          }
        })
        .catch(() => {});
    }
  } catch (err) {
    if (myId !== st.reqId) return;
    showErr(
      "報價抓取失敗，請切換線路或檢查代碼：" +
      sym,
      false
    );
  } finally {
    if (myId === st.reqId) {
      document.getElementById(
        "loadBox"
      ).style.display = "none";
    }
  }
}

function runAnalysis() {
  if (st.candles.length < 20) {
    drawChart();
    return;
  }
  const effTm = isIntraIv(st.interval)
    ? "trading" : st.timeMode;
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
  const isUp = st.dir === "up"
    ? true
    : (st.dir === "down"
      ? false : !anchor.isHigh);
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
  const pctData = calcGannPct(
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
    effTm,
    rays,
    hits,
    fibs,
    pcts: pctData.levels,
    gm: pctData.gm,
    harm,
    mechSwings,
    stopInfo,
    obMsg,
    volMsg,
    dailyHint,
    optPlan
  };

  renderSideCards();
  drawChart();
}

function renderSideCards() {
  const r = st.res;
  if (!r) return;
  const isIntra = isIntraIv(
    st.interval
  );

  document.getElementById(
    "turnCardTitle"
  ).textContent = isIntra
    ? "日內圓周與短線轉勢窗口"
    : "大級別圓周與轉勢窗口";

  const dhEl = document.getElementById(
    "dailyHintBadge"
  );
  if (r.dailyHint) {
    dhEl.textContent = r.dailyHint;
    dhEl.style.display = "block";
  } else {
    dhEl.style.display = "none";
  }

  const maj =
    r.hits.find(h => h.isMajor) ||
    r.hits[0];
  const tbEl = document.getElementById(
    "turnBadge"
  );
  if (maj) {
    tbEl.style.display =
      maj.isMajor ? "block" : "none";
    document.getElementById(
      "turnDate"
    ).textContent =
      "預計時間：" +
      fmtDate(maj.estDate, isIntra);
    document.getElementById(
      "turnWhy"
    ).textContent =
      "共振原因：" +
      maj.reasons.join(" + ");
    const dt = barTimeDelta(
      st.candles,
      r.anchor.index,
      maj.targetIndex,
      st.interval,
      r.effTm
    );
    const s = r.isUp ? 1 : -1;
    const p1 = Math.max(
      0,
      r.anchor.price +
        s * r.vol * dt
    );
    document.getElementById(
      "turnPrice"
    ).textContent =
      "屆時 1x1 目標價：" + fmt(p1);
  } else {
    tbEl.style.display = "none";
    document.getElementById(
      "turnDate"
    ).textContent = "延伸期內暫無強共振";
    document.getElementById(
      "turnWhy"
    ).textContent =
      "可切換更長延伸期數觀察";
    document.getElementById(
      "turnPrice"
    ).textContent = "--";
  }

  const hbEl = document.getElementById(
    "harmBadge"
  );
  const locBtn = document.getElementById(
    "btnLocHarm"
  );
  if (r.harm) {
    const isBack =
      r.harm.name.includes("回溯");
    hbEl.style.display =
      isBack ? "block" : "none";
    locBtn.style.display =
      "inline-block";
    document.getElementById(
      "harmName"
    ).textContent =
      "形態：" + r.harm.name;
    document.getElementById(
      "harmDate"
    ).textContent =
      "D點時間窗口：" +
      fmtDate(r.harm.dDate, isIntra);
    document.getElementById(
      "harmPrz"
    ).textContent =
      "反轉目標區：" +
      fmt(r.harm.przLo) + " ~ " +
      fmt(r.harm.przHigh);
  } else {
    hbEl.style.display = "none";
    locBtn.style.display = "none";
    document.getElementById(
      "harmName"
    ).textContent =
      "暫無有效" +
      ivTitle(st.interval) +
      "和諧形態";
    document.getElementById(
      "harmDate"
    ).textContent =
      "當前處於單邊趨勢延伸中";
    document.getElementById(
      "harmPrz"
    ).textContent = "--";
  }

  const opt = r.optPlan;
  const bdg = document.getElementById(
    "optDirBadge"
  );
  bdg.textContent = opt.directionTag;
  bdg.style.background =
    opt.isBullish
      ? "rgba(52,211,153,0.22)"
      : "rgba(244,114,182,0.22)";
  bdg.style.color = opt.isBullish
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

  const liveEl = document.getElementById(
    "optLive"
  );
  if (opt.liveQuoteSummary) {
    liveEl.textContent =
      opt.liveQuoteSummary;
    liveEl.style.display = "block";
  } else {
    liveEl.style.display = "none";
  }

  const ivEl = document.getElementById(
    "optIv"
  );
  if (opt.ivDiagnosis) {
    ivEl.textContent =
      opt.ivDiagnosis;
    ivEl.style.display = "block";
  } else {
    ivEl.style.display = "none";
  }

  document.getElementById(
    "optExp"
  ).textContent =
    "到期：" + opt.expiryAdvice;
  document.getElementById(
    "optWhy"
  ).textContent = opt.rationale;

  const last =
    st.candles[st.candles.length - 1];
  const dtNow = barTimeDelta(
    st.candles,
    r.anchor.index,
    last.id,
    st.interval,
    r.effTm
  );
  const s = r.isUp ? 1 : -1;
  const p1x1 = Math.max(
    0,
    r.anchor.price + s * r.vol * dtNow
  );
  const posHint = last.close >= p1x1
    ? "位於 1x1(45度) 強勢線上方"
    : "處於 1x1(45度) 弱勢線下方";
  const unit = unitNameOf(
    st.interval,
    r.effTm
  );

  document.getElementById(
    "repTitle"
  ).textContent =
    st.code + " " + st.name +
    " 江恩策略建議";

  const lines = [
    "【江恩時空推演報告】",
    "標的：" + st.code + " " + st.name,
    "維度：" + ivTitle(st.interval) +
      " | 現價：" + fmt(last.close),
    "起點：" +
      fmtDate(r.anchor.date, isIntra) +
      " (" + fmt(r.anchor.price) + ")",
    "角度方向：" +
      (r.isUp ? "上升" : "下跌") +
      "江恩線",
    "獨立波動率：" +
      fmt(r.vol) + "/" + unit,
    "1x1主線現值：" + fmt(p1x1),
    "強弱診斷：" + posHint,
    "平衡超越：" + r.obMsg,
    "量能結構：" + r.volMsg,
    "",
    "【江恩期權作戰參謀】",
    "建議策略：" + opt.strategyName,
    "主力行權價：" +
      opt.conservativeStrike,
    "目標價差腿：" +
      opt.aggressiveStrike,
    "到期窗口：" + opt.expiryAdvice
  ];
  if (opt.liveQuoteSummary) {
    lines.push(opt.liveQuoteSummary);
  }
  if (opt.ivDiagnosis) {
    lines.push(
      "引伸波幅診斷：" +
      opt.ivDiagnosis
    );
  }
  lines.push(
    "推演依據：" + opt.rationale,
    "",
    "【江恩機械擺動風控】",
    "動態機械止損：" +
      fmt(r.stopInfo.price),
    "止損依據：" + r.stopInfo.reason,
    "資金控管：單筆不超總資金10%"
  );
  document.getElementById(
    "repBody"
  ).textContent = lines.join("\n");
}

function updateHud(actB) {
  if (!st.candles.length) return;
  const lastI =
    st.candles.length - 1;
  const dStr = fmtDate(
    dateForIndex(
      st.candles,
      actB,
      st.interval
    ),
    isIntraIv(st.interval)
  );
  let pStr = "";
  if (actB >= 0 && actB <= lastI) {
    pStr = "收 " + fmt(
      st.candles[actB].close
    );
  } else {
    pStr = "未來+" + (actB - lastI) +
      unitNameOf(
        st.interval,
        st.timeMode
      );
  }
  let gStr = "";
  if (st.res) {
    const dt = barTimeDelta(
      st.candles,
      st.res.anchor.index,
      actB,
      st.interval,
      st.res.effTm
    );
    const s = st.res.isUp ? 1 : -1;
    const p1 = Math.max(
      0,
      st.res.anchor.price +
        s * st.res.vol * dt
    );
    gStr = " | 1x1:" + fmt(p1);
  }
  document.getElementById(
    "hudTxt"
  ).textContent =
    st.code + " " + st.name +
    " | " + dStr + " " + pStr + gStr;

  const setBtn = document.getElementById(
    "btnSetAnc"
  );
  setBtn.style.display =
    (st.selBar != null &&
      st.selBar >= 0 &&
      st.selBar <= lastI)
      ? "inline-block" : "none";
}

function bindSeg(id, onPick) {
  const box = document.getElementById(
    id
  );
  if (!box) return;
  box.querySelectorAll("button")
    .forEach(btn => {
      btn.onclick = () => {
        box.querySelectorAll("button")
          .forEach(b =>
            b.classList.remove("on")
          );
        btn.classList.add("on");
        onPick(btn.dataset.v);
      };
    });
}

function renderAcList(q) {
  const box = document.getElementById(
    "acBox"
  );
  const up = q.trim().toUpperCase();
  if (!up) {
    box.style.display = "none";
    return;
  }
  const hits = CATALOG.filter(
    x => x.s.includes(up) ||
      x.n.toUpperCase().includes(up)
  ).slice(0, 8);
  if (!hits.length) {
    box.style.display = "none";
    return;
  }
  box.innerHTML = "";
  for (const item of hits) {
    const row = document
      .createElement("div");
    row.className = "ac-item";
    row.innerHTML =
      '<span class="ac-sym">' +
      item.s + '</span>' +
      '<span class="ac-nm">' +
      item.n + '</span>' +
      '<span class="ac-bdg">' +
      item.ex + '</span>';
    row.onclick = () => {
      box.style.display = "none";
      st.market = item.m;
      syncControlsUI();
      document.getElementById(
        "codeInp"
      ).value = item.s;
      loadData();
    };
    box.appendChild(row);
  }
  box.style.display = "block";
}

function unlockAudio() {
  try {
    const AC =
      window.AudioContext ||
      window.webkitAudioContext;
    if (!st.audioCtx && AC) {
      st.audioCtx = new AC();
    }
    if (st.audioCtx &&
      st.audioCtx.state ===
      "suspended") {
      st.audioCtx.resume();
    }
  } catch (e) {}
}

function playBeep() {
  unlockAudio();
  const ctx = st.audioCtx;
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type =
      st.ringTone === "minuet"
        ? "sine" : "triangle";
    osc.frequency.value =
      st.ringTone === "bell"
        ? 1046 : 880;
    gain.gain.setValueAtTime(
      0.25,
      ctx.currentTime
    );
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      ctx.currentTime + 0.6
    );
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.6);
  } catch (e) {}
}

function requestDesktopNotify() {
  if ("Notification" in window &&
    Notification.permission ===
    "default") {
    Notification.requestPermission();
  }
}

function loadAlertsLocal() {
  try {
    const raw = localStorage.getItem(
      ALERT_KEY
    );
    if (raw) {
      st.alerts = JSON.parse(raw);
    }
    st.barkKey = localStorage.getItem(
      BARK_KEY
    ) || "";
    st.ringTone = localStorage.getItem(
      TONE_KEY
    ) || "alarm";
  } catch (e) {}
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
  syncAlertsToCloud();
}

async function syncAlertsToCloud() {
  try {
    await fetch(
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
  } catch (e) {}
}

function openAlertModal(prefillNote) {
  st.editingAlertId = null;
  document.getElementById(
    "alertModal"
  ).style.display = "flex";
  document.getElementById(
    "barkKeyInp"
  ).value = st.barkKey;
  document.getElementById(
    "ringToneSel"
  ).value = st.ringTone;

  const last =
    st.candles[st.candles.length - 1];
  const curP = last ? last.close : 0;
  document.getElementById(
    "alCurSym"
  ).textContent =
    st.code + " " + st.name;
  document.getElementById(
    "alCurP"
  ).textContent =
    "現價：" + fmt(curP);
  document.getElementById(
    "alTargetInp"
  ).value = curP > 0
    ? fmt(curP) : "";
  document.getElementById(
    "alNoteInp"
  ).value = prefillNote || "";
  document.getElementById(
    "btnCancelEdit"
  ).style.display = "none";
  document.getElementById(
    "btnAddAlert"
  ).textContent = "新增並同步雲端監控";

  const qf = document.getElementById(
    "alQuickFill"
  );
  qf.innerHTML = "";
  if (st.res && last) {
    const dt = barTimeDelta(
      st.candles,
      st.res.anchor.index,
      last.id,
      st.interval,
      st.res.effTm
    );
    const s = st.res.isUp ? 1 : -1;
    const p1 = Math.max(
      0,
      st.res.anchor.price +
        s * st.res.vol * dt
    );
    const addChip = (lbl, val) => {
      if (!val || val <= 0) return;
      const b = document
        .createElement("button");
      b.className = "btn btn-y";
      b.style.fontSize = "11px";
      b.textContent =
        lbl + "(" + fmt(val) + ")";
      b.onclick = () => {
        document.getElementById(
          "alTargetInp"
        ).value = fmt(val);
        document.getElementById(
          "alCondSel"
        ).value = val >= curP
          ? "向上突破" : "向下跌破";
      };
      qf.appendChild(b);
    };
    addChip("1x1主線", p1);
    if (st.res.harm) {
      const hd =
        (st.res.harm.przLo +
          st.res.harm.przHigh) / 2;
      addChip("和諧D點", hd);
    }
    if (st.res.stopInfo) {
      addChip(
        "擺動止損",
        st.res.stopInfo.price
      );
    }
  }
  renderAlertList();
}

function renderAlertList() {
  const box = document.getElementById(
    "alListBox"
  );
  document.getElementById(
    "alListCnt"
  ).textContent =
    "監控清單 (" +
    st.alerts.length + ")";
  box.innerHTML = "";
  for (const item of st.alerts) {
    const row = document
      .createElement("div");
    row.className = "al-row";
    const stTxt = item.isTriggered
      ? "已觸發"
      : (item.isEnabled
        ? "監控中" : "已暫停");
    row.innerHTML =
      '<div style="display:flex;' +
      'justify-content:space-between;' +
      'font-size:12px">' +
      '<b style="color:#facc15">' +
      item.symbol + ' ' +
      item.condition + ' ' +
      fmt(item.targetPrice) +
      '</b><span style="color:#34d399">' +
      stTxt + '</span></div>' +
      '<div style="font-size:11.5px;' +
      'color:#e2e8f0;white-space:pre-wrap">' +
      item.planNote + '</div>';
    const actBar = document
      .createElement("div");
    actBar.style.display = "flex";
    actBar.style.gap = "6px";

    const delBtn = document
      .createElement("button");
    delBtn.className = "btn btn-del";
    delBtn.textContent = "刪除";
    delBtn.onclick = () => {
      st.alerts = st.alerts.filter(
        x => x.id !== item.id
      );
      saveAlertsLocal();
      renderAlertList();
    };
    actBar.appendChild(delBtn);
    row.appendChild(actBar);
    box.appendChild(row);
  }
}

function bindEvents() {
  bindSeg("mktSeg", v => {
    st.market = v;
    document.getElementById(
      "codeInp"
    ).value = v === "hk"
      ? "^HSI" : "^IXIC";
    loadData();
  });
  bindSeg("stySeg", v => {
    st.style = v;
    savePrefs();
    drawChart();
  });
  bindSeg("intSeg", v => {
    st.interval = v;
    savePrefs();
    loadData();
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
    const [sym, mkt] = val.split("|");
    st.market = mkt;
    syncControlsUI();
    document.getElementById(
      "codeInp"
    ).value = sym;
    e.target.value = "";
    loadData();
  };

  document.getElementById(
    "presetSel"
  ).onchange = e => {
    const val = e.target.value;
    if (!val) return;
    const [sym, mkt] = val.split("|");
    st.market = mkt;
    syncControlsUI();
    document.getElementById(
      "codeInp"
    ).value = sym;
    loadData();
  };

  document.getElementById(
    "btnDelSaved"
  ).onclick = () => {
    st.saved = st.saved.filter(
      x => x.s !== st.code
    );
    saveSavedList();
    renderSavedSelect();
  };

  const inp = document.getElementById(
    "codeInp"
  );
  inp.oninput = () =>
    renderAcList(inp.value);
  inp.onkeydown = e => {
    if (e.key === "Enter") {
      document.getElementById(
        "acBox"
      ).style.display = "none";
      loadData();
    }
  };
  document.getElementById(
    "btnGo"
  ).onclick = () => {
    document.getElementById(
      "acBox"
    ).style.display = "none";
    loadData();
  };

  document.getElementById(
    "srcSel"
  ).onchange = e => {
    st.dataSource = e.target.value;
    savePrefs();
    loadData();
  };

  document.getElementById(
    "togSwing"
  ).onclick = function() {
    st.showSwing = !st.showSwing;
    this.classList.toggle(
      "on",
      st.showSwing
    );
    savePrefs();
    drawChart();
  };
  document.getElementById(
    "togGrid"
  ).onclick = function() {
    st.showGrid = !st.showGrid;
    this.classList.toggle(
      "on",
      st.showGrid
    );
    savePrefs();
    drawChart();
  };
  document.getElementById(
    "togFib"
  ).onclick = function() {
    st.showFib = !st.showFib;
    this.classList.toggle(
      "on",
      st.showFib
    );
    savePrefs();
    drawChart();
  };
  document.getElementById(
    "togHarm"
  ).onclick = function() {
    st.showHarm = !st.showHarm;
    this.classList.toggle(
      "on",
      st.showHarm
    );
    savePrefs();
    drawChart();
  };

  document.getElementById(
    "volDn"
  ).onclick = () => {
    st.volMult = Math.max(
      0.4,
      Number(
        (st.volMult - 0.1).toFixed(1)
      )
    );
    syncControlsUI();
    savePrefs();
    runAnalysis();
  };
  document.getElementById(
    "volUp"
  ).onclick = () => {
    st.volMult = Math.min(
      2.5,
      Number(
        (st.volMult + 0.1).toFixed(1)
      )
    );
    syncControlsUI();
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
  ).onclick = function() {
    st.moveLine = !st.moveLine;
    this.textContent = st.moveLine
      ? "移動時間線" : "拖動歷史";
    this.classList.toggle(
      "btn-hi",
      st.moveLine
    );
    savePrefs();
  };
  document.getElementById(
    "btnZoomIn"
  ).onclick = () => {
    const step = st.histBars <= 24
      ? 4 : (st.histBars <= 60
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
    const step = st.histBars < 24
      ? 4 : (st.histBars < 60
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
    if (st.selBar != null) {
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
  ).onclick = function() {
    const txt = document.getElementById(
      "repBody"
    ).textContent;
    navigator.clipboard
      ?.writeText(txt);
    this.textContent = "已複製";
    setTimeout(() => {
      this.textContent = "複製報告";
    }, 1500);
  };

  document.getElementById(
    "btnOptAlert"
  ).onclick = function() {
    if (!st.res?.optPlan) return;
    const opt = st.res.optPlan;
    const last =
      st.candles[st.candles.length - 1];
    const curP = last
      ? last.close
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
    this.textContent = "✓ 已加入響鬧";
  };

  document.getElementById(
    "btnOptCustom"
  ).onclick = () => {
    const note =
      st.res?.optPlan?.quickAlertNote ||
      "";
    openAlertModal(note);
  };

  document.getElementById(
    "btnAlerts"
  ).onclick = () => openAlertModal("");
  document.getElementById(
    "btnCloseAlert"
  ).onclick = () => {
    document.getElementById(
      "alertModal"
    ).style.display = "none";
  };
  document.getElementById(
    "btnTestRing"
  ).onclick = playBeep;
  document.getElementById(
    "ringToneSel"
  ).onchange = e => {
    st.ringTone = e.target.value;
    saveAlertsLocal();
  };
  document.getElementById(
    "btnSaveBark"
  ).onclick = () => {
    st.barkKey = document
      .getElementById("barkKeyInp")
      .value.trim();
    saveAlertsLocal();
    alert("Bark Key 已儲存並同步雲端！");
  };
  document.getElementById(
    "alModeSel"
  ).onchange = e => {
    const isSch =
      e.target.value === "scheduled";
    document.getElementById(
      "alTimeInp"
    ).style.display = isSch
      ? "inline-block" : "none";
    document.getElementById(
      "alModeTip"
    ).textContent = isSch
      ? "觸價先暫存，到點再響鬧"
      : "到價立刻響鬧";
  };
  document.getElementById(
    "btnAddAlert"
  ).onclick = () => {
    const val = parseFloat(
      document.getElementById(
        "alTargetInp"
      ).value
    );
    if (!val || val <= 0) return;
    const cond = document.getElementById(
      "alCondSel"
    ).value;
    const mode = document.getElementById(
      "alModeSel"
    ).value;
    const tStr = document.getElementById(
      "alTimeInp"
    ).value || "08:30";
    const [hh, mm] = tStr
      .split(":")
      .map(Number);
    const note = document
      .getElementById("alNoteInp")
      .value.trim() ||
      "執行既定江恩轉勢交易計劃";
    st.alerts.unshift({
      id: String(Date.now()),
      symbol: st.code,
      name: st.name || st.code,
      market: st.market,
      targetPrice: val,
      condition: cond,
      notifyMode: mode,
      schedHour: hh || 8,
      schedMinute: mm || 30,
      planNote: note,
      isEnabled: true,
      isTriggered: false,
      isPendingDelivery: false
    });
    saveAlertsLocal();
    document.getElementById(
      "alNoteInp"
    ).value = "";
    renderAlertList();
  };

  document.getElementById(
    "btnAckTrig"
  ).onclick = () => {
    if (st.ringTimer) {
      clearInterval(st.ringTimer);
      st.ringTimer = null;
    }
    document.getElementById(
      "trigModal"
    ).style.display = "none";
  };

  const cv = document.getElementById(
    "cv"
  );
  let dragStartX = 0;
  let dragBasePan = 0;
  let isDragging = false;
  let dragAxis = false;

  const xToBar = px => {
    const W = cv.clientWidth;
    const plotW = Math.max(1, W - 58);
    const vr = getVisRange();
    const span = Math.max(
      1,
      vr.endB - vr.startB
    );
    const ratio =
      (px - 6) / (plotW - 12);
    const off = Math.round(
      ratio * span
    );
    return Math.max(
      vr.startB,
      Math.min(
        vr.endB,
        vr.startB + off
      )
    );
  };

  cv.onpointerdown = e => {
    if (!st.candles.length) return;
    const rect =
      cv.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const H = cv.clientHeight;

    if (st.pillBox &&
      py >= st.pillBox.y - 4 &&
      py <= st.pillBox.y + 24 &&
      px >= st.pillBox.x &&
      px <= st.pillBox.x +
        st.pillBox.w) {
      const mid = st.pillBox.x +
        st.pillBox.w / 2;
      const cur = st.selBar != null
        ? st.selBar
        : st.candles.length - 1;
      const maxE =
        st.candles.length - 1 +
        st.horizon;
      st.selBar = Math.max(
        0,
        Math.min(
          maxE,
          cur + (px < mid ? -1 : 1)
        )
      );
      st.customCrossP = null;
      drawChart();
      return;
    }

    isDragging = true;
    dragStartX = px;
    dragBasePan = st.panOff;
    dragAxis = py >= H - 36;
    cv.setPointerCapture(e.pointerId);

    if (st.moveLine || dragAxis) {
      const b = xToBar(px);
      st.selBar = b;
      st.customCrossP = dragAxis
        ? null
        : snappedPriceAtY(py, H, b);
      drawChart();
    }
  };

  cv.onpointermove = e => {
    if (!isDragging ||
      !st.candles.length) {
      return;
    }
    const rect =
      cv.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const H = cv.clientHeight;

    if (st.moveLine || dragAxis) {
      const b = xToBar(px);
      st.selBar = b;
      st.customCrossP = dragAxis
        ? null
        : snappedPriceAtY(py, H, b);
      drawChart();
      return;
    }
    const vr = getVisRange();
    const span = Math.max(
      1,
      vr.endB - vr.startB
    );
    const usable = Math.max(
      1,
      cv.clientWidth - 58
    );
    const dBars = Math.round(
      ((px - dragStartX) / usable) *
      span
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

  cv.onpointerup = () => {
    isDragging = false;
    dragAxis = false;
  };

  window.addEventListener(
    "resize",
    drawChart
  );
  if (typeof bindOptionEvents ===
    "function") {
    bindOptionEvents();
  }
}

window.addEventListener(
  "DOMContentLoaded",
  () => {
    loadPrefs();
    loadSavedList();
    loadAlertsLocal();
    syncControlsUI();
    bindEvents();
    loadData();
  }
);
