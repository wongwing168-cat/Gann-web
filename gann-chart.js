function getVisRange() {
  const lastH = Math.max(
    0,
    st.candles.length - 1
  );
  const hb =
    (Number(st.histBars) >= 6 &&
      Number(st.histBars) <= 360)
      ? Number(st.histBars) : 120;
  const hor = Number(st.horizon) || 60;
  const maxE = lastH + hor;
  const winL = hb + hor;
  const endB = Math.max(
    Math.min(maxE, winL),
    maxE - (Number(st.panOff) || 0)
  );
  const startB = Math.max(
    0,
    endB - winL
  );
  const endH = Math.min(endB, lastH);
  return {
    startB,
    endH,
    endB,
    maxE,
    winL
  };
}

function maxPanLimit() {
  const lastH = Math.max(
    0,
    st.candles.length - 1
  );
  const hb =
    (Number(st.histBars) >= 6 &&
      Number(st.histBars) <= 360)
      ? Number(st.histBars) : 120;
  const hor = Number(st.horizon) || 60;
  return Math.max(
    0,
    lastH + hor - (hb + hor)
  );
}

function focusHarmonic() {
  if (!st.res?.harm ||
    !st.candles.length) {
    return;
  }
  const h = st.res.harm;
  const xIdx = h.nodes[0].index;
  const dIdx = h.dIdx;
  const span = Math.max(
    10,
    dIdx - xIdx
  );
  if (span + 24 > st.histBars) {
    st.histBars = Math.min(
      360,
      span + 30
    );
  }
  const mid = Math.floor(
    (xIdx + dIdx) / 2
  );
  const lastH =
    st.candles.length - 1;
  const maxE = lastH + st.horizon;
  const winL =
    st.histBars + st.horizon;
  const desiredEnd =
    mid + Math.floor(winL / 2);
  const rawPan = maxE - desiredEnd;
  st.panOff = Math.max(
    0,
    Math.min(maxPanLimit(), rawPan)
  );
  if (dIdx >= 0 && dIdx <= maxE) {
    st.selBar = dIdx;
    st.customCrossP = null;
  }
  drawChart();
}

function fmtVol(v) {
  const n = Number(v);
  if (!isFinite(n) || n <= 0) {
    return "--";
  }
  if (n >= 100000000) {
    return (n / 100000000)
      .toFixed(2) + "億";
  }
  if (n >= 10000) {
    return (n / 10000)
      .toFixed(1) + "萬";
  }
  return Math.round(n).toString();
}

function drawOhlcPanel(
  ctx,
  plotW,
  plotH,
  actB,
  actX,
  actY,
  actP
) {
  if (!st.candles.length) return;
  const lastI =
    st.candles.length - 1;
  const isFut = actB > lastI;
  const boxW = 134;
  const rows = [];

  const dStr = fmtDate(
    dateForIndex(
      st.candles,
      actB,
      st.interval
    ),
    isIntraIv(st.interval)
  );
  rows.push([
    "日期",
    dStr,
    "#f8fafc"
  ]);

  if (!isFut) {
    const c = st.candles[actB];
    const prevC = actB > 0
      ? st.candles[actB - 1].close
      : c.open;
    const chg = c.close - prevC;
    const chgPct = prevC > 0
      ? (chg / prevC) * 100 : 0;
    const ampPct = prevC > 0
      ? ((c.high - c.low) / prevC) *
        100 : 0;
    const chgCol = chg >= 0
      ? "#4ade80" : "#f87171";
    const sgn = chg >= 0 ? "+" : "";

    rows.push([
      "開盤",
      fmt(c.open),
      c.open >= prevC
        ? "#4ade80" : "#f87171"
    ]);
    rows.push([
      "最高",
      fmt(c.high),
      c.high >= prevC
        ? "#4ade80" : "#f87171"
    ]);
    rows.push([
      "最低",
      fmt(c.low),
      c.low >= prevC
        ? "#4ade80" : "#f87171"
    ]);
    rows.push([
      "收盤",
      fmt(c.close),
      chgCol
    ]);
    rows.push([
      "漲跌",
      sgn + fmt(chg),
      chgCol
    ]);
    rows.push([
      "漲跌幅",
      sgn + chgPct.toFixed(2) + "%",
      chgCol
    ]);
    rows.push([
      "振幅",
      ampPct.toFixed(2) + "%",
      "#38bdf8"
    ]);
    rows.push([
      "成交量",
      fmtVol(c.volume),
      "#facc15"
    ]);
    if (st.customCrossP != null) {
      rows.push([
        "游標價",
        fmt(actP),
        "#38bdf8"
      ]);
    }
  } else {
    rows.push([
      "狀態",
      "未來+" + (actB - lastI) +
        unitNameOf(
          st.interval,
          st.timeMode
        ),
      "#fb923c"
    ]);
  }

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
    rows.push([
      "1x1線",
      fmt(p1),
      "#facc15"
    ]);
  }

  const rowH = 16;
  const boxH =
    rows.length * rowH + 10;
  const boxX = actX < plotW * 0.55
    ? Math.min(
      plotW - boxW - 8,
      Math.max(8, actX + 16)
    )
    : Math.max(
      8,
      Math.min(
        plotW - boxW - 8,
        actX - boxW - 16
      )
    );
  const rawY = actY < plotH * 0.5
    ? actY + 12
    : actY - boxH - 12;
  const boxY = Math.max(
    8,
    Math.min(plotH - boxH - 8, rawY)
  );

  ctx.save();
  ctx.fillStyle =
    "rgba(15, 20, 30, 0.88)";
  ctx.strokeStyle =
    "rgba(56, 189, 248, 0.55)";
  ctx.lineWidth = 1;
  drawRounded(
    ctx,
    boxX,
    boxY,
    boxW,
    boxH,
    7
  );
  ctx.fill();
  ctx.stroke();

  ctx.font = "11px sans-serif";
  rows.forEach((r, idx) => {
    const ry =
      boxY + 15 + idx * rowH;
    ctx.textAlign = "left";
    ctx.fillStyle = "#94a3b8";
    ctx.fillText(
      r[0],
      boxX + 8,
      ry
    );
    ctx.textAlign = "right";
    ctx.fillStyle = r[2];
    ctx.font =
      "bold 11px sans-serif";
    ctx.fillText(
      r[1],
      boxX + boxW - 8,
      ry
    );
    ctx.font = "11px sans-serif";
  });
  ctx.restore();
}

function drawRounded(
  ctx,
  x,
  y,
  w,
  h,
  r
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(
    x + w, y, x + w, y + h, r
  );
  ctx.arcTo(
    x + w, y + h, x, y + h, r
  );
  ctx.arcTo(
    x, y + h, x, y, r
  );
  ctx.arcTo(
    x, y, x + w, y, r
  );
  ctx.closePath();
}

function fmtAxisP(p) {
  const n = Number(p);
  if (!isFinite(n)) return "--";
  if (n >= 10000) {
    return n.toFixed(0);
  }
  if (n >= 1000) {
    return n.toFixed(1);
  }
  return n.toFixed(2);
}

function priceAtBar(bar) {
  if (!st.candles.length) return 0;
  if (bar >= 0 &&
    bar < st.candles.length) {
    return st.candles[bar].close;
  }
  const r = st.res;
  if (r) {
    const dt = barTimeDelta(
      st.candles,
      r.anchor.index,
      bar,
      st.interval,
      r.effTm
    );
    const s = r.isUp ? 1 : -1;
    return Math.max(
      0,
      r.anchor.price +
        s * r.vol * dt
    );
  }
  return st.candles[
    st.candles.length - 1
  ].close;
}

function activeCrossPrice(bar) {
  if (st.customCrossP != null) {
    return st.customCrossP;
  }
  return priceAtBar(bar);
}

function calcChartBounds(
  startB,
  endH,
  endB
) {
  let minP = Infinity;
  let maxP = -Infinity;
  for (
    let i = startB;
    i <= endH;
    i++
  ) {
    const lo = st.candles[i].low;
    const hi = st.candles[i].high;
    if (isFinite(lo) && lo < minP) {
      minP = lo;
    }
    if (isFinite(hi) && hi > maxP) {
      maxP = hi;
    }
  }
  const r = st.res;
  if (st.panOff === 0 && r) {
    const r1 = r.rays.find(
      x => x.primary
    );
    const lp =
      r1?.pts[r1.pts.length - 1];
    if (lp && isFinite(lp.p) &&
      lp.p > 0 && lp.p < maxP * 2.2) {
      maxP = Math.max(maxP, lp.p);
      minP = Math.min(minP, lp.p);
    }
  }
  if (st.showHarm && r?.harm) {
    const h = r.harm;
    const xI = h.nodes[0].index;
    if (h.dIdx >= startB &&
      xI <= endB) {
      for (const nd of h.nodes) {
        if (isFinite(nd.price)) {
          minP = Math.min(
            minP,
            nd.price
          );
          maxP = Math.max(
            maxP,
            nd.price
          );
        }
      }
      if (isFinite(h.przLo)) {
        minP = Math.min(minP, h.przLo);
      }
      if (isFinite(h.przHi)) {
        maxP = Math.max(maxP, h.przHi);
      }
    }
  }
  if (!isFinite(minP) ||
    !isFinite(maxP)) {
    minP = 0;
    maxP = 100;
  }
  if (maxP <= minP) {
    maxP = minP + 1;
  }
  const pad = (maxP - minP) * 0.08;
  return {
    minP: Math.max(0, minP - pad),
    maxP: maxP + pad
  };
}

function snappedPriceAtY(
  py,
  H,
  bar
) {
  const vr = getVisRange();
  const bnd = calcChartBounds(
    vr.startB,
    vr.endH,
    vr.endB
  );
  const plotH = Math.max(1, H - 28);
  const usable = Math.max(
    1,
    plotH - 16
  );
  const cy = Math.max(
    8,
    Math.min(plotH - 8, py)
  );
  const ratio =
    (plotH - 8 - cy) / usable;
  const rawP = bnd.minP +
    (bnd.maxP - bnd.minP) * ratio;

  if (bar >= 0 &&
    bar < st.candles.length) {
    const c = st.candles[bar];
    const pts = [
      c.high,
      c.open,
      c.close,
      c.low
    ];
    for (const pt of pts) {
      const yPt = plotH -
        ((pt - bnd.minP) /
          (bnd.maxP - bnd.minP)) *
        usable - 8;
      if (Math.abs(yPt - py) <= 6) {
        return pt;
      }
    }
  }
  return rawP;
}

function drawChart() {
  const cv = document.getElementById(
    "cv"
  );
  const box = document.getElementById(
    "cWrap"
  );
  const dpr =
    window.devicePixelRatio || 1;
  const W = box.clientWidth;
  const H = box.clientHeight;
  cv.width = W * dpr;
  cv.height = H * dpr;
  offCv.width = W * dpr;
  offCv.height = H * dpr;
  const ctx = offCv.getContext("2d");
  ctx.scale(dpr, dpr);
  ctx.fillStyle = "#12161f";
  ctx.fillRect(0, 0, W, H);

  const mainCtx =
    cv.getContext("2d");
  if (!st.candles.length) {
    mainCtx.drawImage(offCv, 0, 0);
    return;
  }
  const rightW = 58;
  const botH = 28;
  const plotW = Math.max(1, W - rightW);
  const plotH = Math.max(1, H - botH);

  const lastH = st.candles.length - 1;
  const vr = getVisRange();
  const startB = vr.startB;
  const endH = vr.endH;
  const endB = vr.endB;

  document.getElementById(
    "btnHistBack"
  ).style.display = startB > 0
    ? "inline-block" : "none";
  document.getElementById(
    "btnHistFwd"
  ).style.display = st.panOff > 0
    ? "inline-block" : "none";
  document.getElementById(
    "btnLatest"
  ).style.display = st.panOff > 0
    ? "inline-block" : "none";

  const bnd = calcChartBounds(
    startB,
    endH,
    endB
  );
  const minP = bnd.minP;
  const maxP = bnd.maxP;
  const r = st.res;

  const span = Math.max(
    1,
    endB - startB
  );
  const xOf = b =>
    ((b - startB) / span) *
    (plotW - 12) + 6;
  const yOf = p =>
    plotH -
    ((p - minP) / (maxP - minP)) *
    (plotH - 16) - 8;

  ctx.strokeStyle =
    "rgba(255,255,255,0.08)";
  ctx.lineWidth = 0.8;
  ctx.fillStyle = "#94a3b8";
  ctx.font = "10px sans-serif";
  ctx.textAlign = "center";
  for (let i = 0; i <= 4; i++) {
    const ratio = i / 4;
    const p = minP +
      (maxP - minP) * ratio;
    const y = plotH -
      ratio * (plotH - 16) - 8;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(plotW, y);
    ctx.stroke();
    ctx.fillText(
      fmtAxisP(p),
      plotW + rightW / 2,
      y + 3
    );
  }

  for (let i = 0; i <= 4; i++) {
    const b = Math.round(
      startB + (span * i) / 4
    );
    const x = xOf(b);
    if (i >= 1 && i <= 3) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, plotH);
      ctx.stroke();
    }
    if (x >= 22 && x <= plotW - 22) {
      const fullD = fmtDate(
        dateForIndex(
          st.candles,
          b,
          st.interval
        ),
        isIntraIv(st.interval)
      );
      const shortD =
        isIntraIv(st.interval)
          ? fullD
          : (st.interval === "1mo"
            ? fullD.slice(0, 7)
            : fullD.slice(5));
      ctx.fillText(
        shortD,
        x,
        plotH + 17
      );
    }
  }

  ctx.strokeStyle =
    "rgba(255,255,255,0.25)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, plotH);
  ctx.lineTo(plotW, plotH);
  ctx.moveTo(plotW, 0);
  ctx.lineTo(plotW, plotH);
  ctx.stroke();

  if (lastH >= startB &&
    lastH <= endB) {
    const xNow = xOf(lastH);
    ctx.fillStyle =
      "rgba(59,130,246,0.08)";
    ctx.fillRect(
      xNow,
      0,
      Math.max(0, plotW - xNow),
      plotH
    );
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle =
      "rgba(255,255,255,0.35)";
    ctx.beginPath();
    ctx.moveTo(xNow, 0);
    ctx.lineTo(xNow, plotH);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  if (r) {
    if (st.showGrid) {
      ctx.textAlign = "left";
      for (const lv of r.pcts) {
        if (lv.price < minP ||
          lv.price > maxP) {
          continue;
        }
        const y = yOf(lv.price);
        const is50 = Math.abs(
          lv.ratio - 0.5
        ) < 0.01;
        ctx.strokeStyle = is50
          ? "rgba(250,204,21,0.6)"
          : (lv.isMajor
            ? "rgba(129,140,248,0.45)"
            : "rgba(129,140,248,0.2)");
        ctx.lineWidth =
          is50 ? 1.4 : 0.8;
        ctx.setLineDash(
          is50 ? [6, 3] : [2, 4]
        );
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(plotW, y);
        ctx.stroke();
        if (lv.isMajor) {
          ctx.fillStyle =
            ctx.strokeStyle;
          ctx.font = "9px sans-serif";
          ctx.fillText(
            lv.label,
            6,
            y - 3
          );
        }
      }
      ctx.setLineDash([]);
    }

    if (st.showFib) {
      for (const f of r.fibs) {
        if (f.price < minP ||
          f.price > maxP) {
          continue;
        }
        const y = yOf(f.price);
        ctx.strokeStyle = f.conf
          ? "rgba(192,132,252,0.8)"
          : "rgba(148,163,184,0.35)";
        ctx.lineWidth =
          f.conf ? 1.5 : 0.8;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(plotW, y);
        ctx.stroke();
      }
      ctx.setLineDash([]);
    }

    ctx.textAlign = "center";
    for (const h of r.hits) {
      if (h.targetIndex < startB ||
        h.targetIndex > endB) {
        continue;
      }
      const x = xOf(h.targetIndex);
      const col = h.isMajor
        ? "#f472b6"
        : (h.strength >= 2
          ? "#fb923c"
          : "rgba(250,204,21,0.5)");
      ctx.strokeStyle = col;
      ctx.lineWidth = h.isMajor
        ? 2 : (h.strength >= 2
          ? 1.5 : 1);
      ctx.setLineDash(
        h.isMajor ? [] : [5, 3]
      );
      ctx.beginPath();
      ctx.moveTo(x, 14);
      ctx.lineTo(x, plotH);
      ctx.stroke();
      ctx.fillStyle = col;
      ctx.font = "10px sans-serif";
      const tag = h.isMajor
        ? (isIntraIv(st.interval)
          ? "◎共振" : "◎大周期")
        : (h.strength >= 2
          ? "★轉勢" : "轉");
      ctx.fillText(tag, x, 10);
    }
    ctx.setLineDash([]);

    if (st.showHarm && r.harm) {
      const h = r.harm;
      const pts = h.nodes.map(n => ({
        x: xOf(n.index),
        y: yOf(n.price),
        l: n.l,
        i: n.index
      }));
      const col = h.isBull
        ? "52,211,153"
        : "244,114,182";
      ctx.fillStyle =
        "rgba(" + col + ",0.16)";
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      ctx.lineTo(pts[1].x, pts[1].y);
      ctx.lineTo(pts[2].x, pts[2].y);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(pts[2].x, pts[2].y);
      ctx.lineTo(pts[3].x, pts[3].y);
      ctx.lineTo(pts[4].x, pts[4].y);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle =
        "rgba(" + col + ",0.9)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash(
        h.done ? [] : [4, 3]
      );
      ctx.beginPath();
      pts.forEach((p, idx) => {
        if (idx === 0) {
          ctx.moveTo(p.x, p.y);
        } else {
          ctx.lineTo(p.x, p.y);
        }
      });
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle =
        "rgb(" + col + ")";
      for (const p of pts) {
        if (p.i >= startB &&
          p.i <= endB) {
          ctx.fillText(
            p.l,
            p.x,
            p.y - 6
          );
        }
      }
    }

    if (st.showSwing &&
      r.mechSwings.length >= 2) {
      ctx.strokeStyle =
        "rgba(250,204,21,0.85)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      r.mechSwings.forEach((s, idx) => {
        const sx = xOf(s.index);
        const sy = yOf(s.price);
        if (idx === 0) {
          ctx.moveTo(sx, sy);
        } else {
          ctx.lineTo(sx, sy);
        }
      });
      ctx.stroke();
      for (const s of r.mechSwings) {
        if (s.index >= startB &&
          s.index <= endB) {
          const sx = xOf(s.index);
          const sy = yOf(s.price);
          ctx.fillStyle = s.isHigh
            ? "#fb923c" : "#34d399";
          ctx.beginPath();
          ctx.arc(
            sx,
            sy,
            3,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
      }
    }

    ctx.textAlign = "right";
    for (const ray of r.rays) {
      if (ray.pts.length < 2) {
        continue;
      }
      const is2 = ray.name === "2x1" ||
        ray.name === "1x2";
      const col = ray.primary
        ? "#facc15"
        : (is2
          ? "rgba(56,189,248,0.75)"
          : "rgba(45,212,191,0.32)");
      ctx.strokeStyle = col;
      ctx.lineWidth =
        ray.primary ? 2 : 1;
      ctx.beginPath();
      ray.pts.forEach((pt, idx) => {
        const x = xOf(pt.i);
        const y = yOf(pt.p);
        if (idx === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      });
      ctx.stroke();
      const lp =
        ray.pts[ray.pts.length - 1];
      if (lp.i >= startB &&
        lp.i <= endB &&
        lp.p >= minP &&
        lp.p <= maxP) {
        ctx.fillStyle = col;
        ctx.fillText(
          ray.name,
          plotW - 4,
          yOf(lp.p) + 3
        );
      }
    }
  }

  const stepW = plotW / span;
  const bodyW = Math.max(
    2,
    Math.min(28, stepW * 0.68)
  );
  if (st.style === "line") {
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    for (
      let i = startB;
      i <= endH;
      i++
    ) {
      const x = xOf(i);
      const y = yOf(
        st.candles[i].close
      );
      if (i === startB) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }
    ctx.stroke();
  } else {
    for (
      let i = startB;
      i <= endH;
      i++
    ) {
      const c = st.candles[i];
      const x = xOf(i);
      const up = c.close >= c.open;
      const col = up
        ? "#22c55e" : "#ef4444";
      ctx.strokeStyle = col;
      ctx.fillStyle = col;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, yOf(c.high));
      ctx.lineTo(x, yOf(c.low));
      ctx.stroke();
      const yO = yOf(c.open);
      const yC = yOf(c.close);
      const top = Math.min(yO, yC);
      const h = Math.max(
        1.5,
        Math.abs(yC - yO)
      );
      ctx.fillRect(
        x - bodyW / 2,
        top,
        bodyW,
        h
      );
    }
  }

  if (r &&
    r.anchor.index >= startB &&
    r.anchor.index <= endB) {
    const ax = xOf(r.anchor.index);
    const ay = yOf(r.anchor.price);
    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.arc(ax, ay, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.textAlign = "center";
    ctx.fillText(
      "起點",
      ax,
      ay + 14
    );
  }

  const rawAct =
    st.selBar != null
      ? st.selBar : lastH;
  const actB = Math.max(
    startB,
    Math.min(endB, rawAct)
  );
  const actX = xOf(actB);
  const actP = activeCrossPrice(actB);
  const actY = yOf(actP);
  const isFut = actB > lastH;
  const pillBg = isFut
    ? "#f97316" : "#38bdf8";

  ctx.strokeStyle = pillBg;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(actX, 0);
  ctx.lineTo(actX, plotH);
  ctx.stroke();

  if (actP >= minP && actP <= maxP) {
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(0, actY);
    ctx.lineTo(plotW, actY);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = pillBg;
    ctx.beginPath();
    ctx.arc(
      actX,
      actY,
      4,
      0,
      Math.PI * 2
    );
    ctx.fill();

    const py = Math.max(
      10,
      Math.min(plotH - 10, actY)
    );
    drawRounded(
      ctx,
      plotW + 3,
      py - 9,
      rightW - 6,
      18,
      4
    );
    ctx.fill();
    ctx.fillStyle = "#000";
    ctx.font = "bold 10px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(
      fmtAxisP(actP),
      plotW + rightW / 2,
      py + 3
    );
  }

  const fullD = fmtDate(
    dateForIndex(
      st.candles,
      actB,
      st.interval
    ),
    isIntraIv(st.interval)
  );
  const pillW =
    isIntraIv(st.interval)
      ? 116 : 108;
  const pillX = Math.max(
    pillW / 2 + 2,
    Math.min(
      plotW - pillW / 2 - 2,
      actX
    )
  );
  const pillY = plotH + 4;
  st.pillBox = {
    x: pillX - pillW / 2,
    y: pillY,
    w: pillW,
    h: 20
  };
  ctx.fillStyle = pillBg;
  drawRounded(
    ctx,
    st.pillBox.x,
    pillY,
    pillW,
    20,
    5
  );
  ctx.fill();
  ctx.fillStyle = "#000";
  ctx.font = "bold 10px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(
    "◀ " + fullD + " ▶",
    pillX,
    pillY + 13
  );

  mainCtx.clearRect(
    0,
    0,
    cv.width,
    cv.height
  );
  mainCtx.drawImage(offCv, 0, 0);
  mainCtx.save();
  mainCtx.scale(dpr, dpr);
  updateHud(actB);
  drawOhlcPanel(
    mainCtx,
    plotW,
    plotH,
    actB,
    actX,
    actY,
    actP
  );
  mainCtx.restore();
}
