import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import {
  LayoutDashboard,
  Table2,
  Download,
  MapPin,
  CalendarDays,
  Layers,
  ChevronDown,
  ArrowUpRight,
  ArrowDownRight,
  ShoppingBag,
  Wallet,
  ChartNoAxesCombined,
  Percent,
  RotateCcw,
  Info,
  ChevronLeft,
  ChevronRight,
  Search,
  ArrowUpDown,
  Printer,
  Database,
  MoveRight,
} from "lucide-react";
import "./ui.css";

const names = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
const colors = ["#385bea", "#10aa91", "#ffab47", "#9870e3"];
const keys = ["sales", "profit", "orders", "margin"];
const labels = ["Revenue", "Gross profit", "Orders", "Gross margin"];
const icons = [Wallet, ChartNoAxesCombined, ShoppingBag, Percent];
const num = (n) => n.toLocaleString("en-US", { maximumFractionDigits: 0 });
const short = (n) =>
  n >= 1e6
    ? (n / 1e6).toFixed(2) + "M"
    : n >= 10000
      ? (n / 1000).toFixed(1) + "K"
      : num(n);
const fmt = (v, k, full = false) =>
  k === "margin"
    ? v.toFixed(1) + "%"
    : k === "orders"
      ? num(v)
      : "৳" + (full ? num(v) : short(v));
const unique = (a, k) => [...new Set(a.map((x) => x[k]))].sort();
function sum(xs) {
  const out = { sales: 0, profit: 0, orders: 0 };
  for (const x of xs) for (const k of Object.keys(out)) out[k] += x[k];
  out.margin = out.sales ? (100 * out.profit) / out.sales : 0;
  return out;
}
function group(xs, key) {
  return unique(xs, key)
    .map((name) => ({ name, ...sum(xs.filter((x) => x[key] === name)) }))
    .sort((a, b) => b.sales - a.sales);
}
function Pick({ value, set, options, icon: Icon, label }) {
  return (
    <label className="pick">
      {Icon && <Icon />}
      <select
        aria-label={label}
        value={value}
        onChange={(e) => set(e.target.value)}
      >
        {options.map((x) => (
          <option key={x}>{x}</option>
        ))}
      </select>
      <ChevronDown />
    </label>
  );
}
function Delta({ a, b, k }) {
  if (!b) return <small>No baseline</small>;
  let d = k === "margin" ? a - b : (100 * (a - b)) / b;
  let Icon = d >= 0 ? ArrowUpRight : ArrowDownRight;
  return (
    <span className={d >= 0 ? "gain" : "loss"}>
      <Icon />
      {Math.abs(d).toFixed(1)}
      {k === "margin" ? " pp" : "%"}
    </span>
  );
}
function curve(arr, width, height, max, min = 0) {
  let step = width / (arr.length - 1),
    y = (v) => (height * (max - v)) / (max - min || 1);
  return arr
    .map((v, i) =>
      i
        ? `C${(i - 0.55) * step} ${y(arr[i - 1])} ${(i - 0.45) * step} ${y(v)} ${i * step} ${y(v)}`
        : `M0 ${y(v)}`,
    )
    .join(" ");
}
function Spark({ a, i }) {
  const path = curve(a, 92, 32, Math.max(...a), Math.min(...a));
  return (
    <svg className="spark" viewBox="-2 -3 96 44" aria-hidden="true">
      <defs>
        <linearGradient id={"s" + i} x2="0" y2="1">
          <stop stopColor={colors[i]} stopOpacity=".22" />
          <stop offset="1" stopColor={colors[i]} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={path + " L92 40H0Z"} fill={`url(#s${i})`} />
      <path d={path} stroke={colors[i]} strokeWidth="2" fill="none" />
    </svg>
  );
}
function Trend({ period, now, prev }) {
  const [key, set] = useState("sales"),
    [at, hover] = useState(null);
  let a = now.map((x) => x[key]),
    b = prev.map((x) => x[key]);
  let raw = Math.max(1, ...a, ...b) / 4,
    unit = 10 ** (Math.floor(Math.log10(raw)) - 1);
  let max = Math.ceil(raw / unit) * unit * 4;
  let path = curve(a, 800, 200, max);
  let pos = (i) => (i * 100) / (a.length - 1) + "%";
  return (
    <section className="trend">
      <div className="row">
        <h2>Performance trend</h2>
        <Pick
          label="Trend metric"
          options={labels}
          value={labels[keys.indexOf(key)]}
          set={(x) => set(keys[labels.indexOf(x)])}
        />
      </div>
      <div className="legend">
        <i />
        2026 <i />
        2025
      </div>
      <div className="plot" onMouseLeave={() => hover(null)}>
        {[4, 3, 2, 1, 0].map((x) => (
          <div className="gridline" key={x} style={{ top: (4 - x) * 25 + "%" }}>
            <span>
              {key === "margin"
                ? +((x * max) / 4).toFixed(2) + "%"
                : short((x * max) / 4)}
            </span>
          </div>
        ))}
        <svg
          viewBox="0 0 800 200"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="fade" x2="0" y2="1">
              <stop stopColor="#436bff" stopOpacity=".24" />
              <stop offset="1" stopColor="#436bff" stopOpacity=".01" />
            </linearGradient>
          </defs>
          <path d={path + " L800 200H0Z"} fill="url(#fade)" />
          <path
            d={curve(b, 800, 200, max)}
            stroke="#9daac4"
            fill="none"
            strokeWidth="2"
            strokeDasharray="5 5"
            vectorEffect="non-scaling-stroke"
          />
          <path
            className="trace"
            d={path}
            stroke={colors[0]}
            fill="none"
            strokeWidth="3"
            vectorEffect="non-scaling-stroke"
            pathLength="1"
          />
        </svg>
        {period.map((m, i) => (
          <button
            key={m}
            className="point"
            aria-label={
              names[m - 1] +
              " 2026 " +
              fmt(a[i], key, true) +
              ", 2025 " +
              fmt(b[i], key, true)
            }
            onFocus={() => hover(i)}
            onBlur={() => hover(null)}
            onMouseEnter={() => hover(i)}
            onClick={() => hover(i)}
            style={{ left: pos(i), width: 100 / period.length + "%" }}
          >
            <span
              className="dot"
              style={{ top: 100 * (1 - a[i] / max) + "%" }}
            />
            <small>{names[m - 1]}</small>
          </button>
        ))}
        {at != null && at < a.length && (
          <div
            className="tip"
            style={{
              left: `clamp(0px, calc(${pos(at)} - 72px), 100% - 148px)`,
            }}
          >
            {names[period[at] - 1]} · {labels[keys.indexOf(key)]}
            <br />
            2026　{fmt(a[at], key, true)}
            <br />
            2025　{fmt(b[at], key, true)}
          </div>
        )}
      </div>
    </section>
  );
}
function Mix({ xs, total, choose, cats }) {
  let offset = 0;
  return (
    <section className="mix">
      <h2>Revenue by category</h2>
      <div className="ring">
        <svg viewBox="0 0 100 100" aria-hidden="true">
          {xs.map((x) => {
            let pct = (x.sales * 100) / total,
              start = offset;
            offset += pct;
            return (
              <circle
                key={x.name}
                cx="50"
                cy="50"
                r="43"
                pathLength="100"
                fill="none"
                strokeWidth="12"
                stroke={colors[cats.indexOf(x.name)]}
                strokeDasharray={`${Math.max(0, pct - (xs.length > 1 ? 0.7 : 0))} 100`}
                strokeDashoffset={-start}
              />
            );
          })}
        </svg>
        <div>
          <small>Total sales</small>
          <strong>{fmt(total, "sales")}</strong>
        </div>
      </div>
      {xs.map((x) => (
        <button
          className="slice"
          key={x.name}
          onClick={() => choose(xs.length === 1 ? "All categories" : x.name)}
        >
          <i style={{ background: colors[cats.indexOf(x.name)] }} />
          {x.name}
          <b>{((100 * x.sales) / total).toFixed(1)}%</b>
        </button>
      ))}
    </section>
  );
}
function download(rows) {
  const lines = [
    "Order ID,Date,District,Category,Revenue BDT,Cost BDT,Gross profit BDT",
    ...rows.map((x) =>
      [
        x.id,
        x.sold,
        x.district,
        x.category,
        x.revenue,
        x.cost,
        x.revenue - x.cost,
      ].join(","),
    ),
  ];
  let a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([lines.join("\r\n")], { type: "text/csv;charset=utf-8" }),
  );
  a.download = "prism-orders.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

function Dashboard({ cube, rows }) {
  const [ledger, view] = useState(false),
    [city, region] = useState("All districts"),
    [cat, pick] = useState("All categories"),
    [time, when] = useState("Full year 2026");
  const [q, search] = useState(""),
    [page, go] = useState(0),
    [[key, dir], sort] = useState(["sold", -1]);
  const periods = [
    "Full year 2026",
    "Q1 2026",
    "Q2 2026",
    "Q3 2026",
    "Q4 2026",
  ];
  const ix = periods.indexOf(time),
    period = Array.from(
      { length: ix ? 3 : 12 },
      (_, i) => i + 1 + (ix ? 3 * (ix - 1) : 0),
    );
  const cats = unique(cube, "category");
  const match = (x) =>
    (city === "All districts" || x.district === city) &&
    (cat === "All categories" || x.category === cat);
  const data = cube.filter((x) => match(x) && period.includes(x.month));
  const year = (y) => data.filter((x) => x.year === y);
  const monthly = (y) =>
    period.map((m) => sum(year(y).filter((x) => x.month === m)));
  const now = monthly("2026"),
    prev = monthly("2025"),
    a = sum(year("2026")),
    b = sum(year("2025"));
  const places = group(year("2026"), "district");
  const orders = rows
    .filter(
      (x) =>
        match(x) &&
        x.sold.startsWith("2026") &&
        period.includes(+x.sold.slice(5, 7)) &&
        (!ledger || x.id.toLowerCase().includes(q.toLowerCase().trim())),
    )
    .map((x) => ({ ...x, profit: x.revenue - x.cost }))
    .sort(
      (x, y) =>
        dir *
        (typeof x[key] === "number"
          ? x[key] - y[key]
          : x[key].localeCompare(y[key])),
    );
  const change = (fn) => (v) => {
    go(0);
    search("");
    fn(v);
  };
  function reset() {
    change(region)("All districts");
    pick("All categories");
    when(periods[0]);
    sort(["sold", -1]);
  }
  const pages = Math.max(1, Math.ceil(orders.length / 12));
  return (
    <>
      <header>
        <nav>
          <div className="brand">
            <svg viewBox="0 0 36 32" aria-hidden="true">
              <path fill="#3557ed" d="M17 1L0 31H10L22 10Z" />
              <path fill="#18b8ae" d="M24 13L19 22L24 31H35Z" />
              <path fill="#8195ff" d="M17 24L13 31H21Z" />
            </svg>
            Prism
          </div>
          <button aria-pressed={!ledger} onClick={() => change(view)(false)}>
            <LayoutDashboard />
            Overview
          </button>
          <button aria-pressed={ledger} onClick={() => change(view)(true)}>
            <Table2 />
            Orders
          </button>
          <span className="source">
            <Database />
            Sample data
          </span>
          <button
            className="help"
            aria-label="Metric definitions"
            onClick={() => document.querySelector("dialog").showModal()}
          >
            <Info />
          </button>
        </nav>
      </header>
      <main>
        <div className="row hero">
          <div>
            <h1>{ledger ? "Order explorer" : "Sales overview"}</h1>
            <small>Bangladesh retail　/　BDT　/　{time}</small>
          </div>
          <div className="actions">
            <button
              hidden={ledger}
              aria-label="Print report"
              title="Print report"
              onClick={() => window.print()}
            >
              <Printer />
            </button>
            <button
              className="primary"
              disabled={!orders.length}
              onClick={() => download(orders)}
            >
              <Download />
              Export CSV
            </button>
          </div>
        </div>
        <div className="filters">
          <Pick
            icon={CalendarDays}
            label="Period"
            options={periods}
            value={time}
            set={change(when)}
          />
          <Pick
            icon={MapPin}
            label="District"
            options={["All districts", ...unique(cube, "district")]}
            value={city}
            set={change(region)}
          />
          <Pick
            icon={Layers}
            label="Category"
            options={["All categories", ...cats]}
            value={cat}
            set={change(pick)}
          />
          <button onClick={reset}>
            <RotateCcw />
            Reset
          </button>
        </div>
        {ledger ? (
          <section>
            <div className="row">
              <h2>{num(orders.length)} orders</h2>
              <label className="pick">
                <Search />
                <input
                  placeholder="Search order ID"
                  aria-label="Search order ID"
                  value={q}
                  onChange={(e) => {
                    search(e.target.value);
                    go(0);
                  }}
                />
              </label>
            </div>
            <div className="scroll">
              <table>
                <thead>
                  <tr>
                    {Object.entries({
                      id: "Order ID",
                      sold: "Date",
                      district: "District",
                      category: "Category",
                      revenue: "Revenue",
                      cost: "Cost",
                      profit: "Profit",
                    }).map(([k, n]) => (
                      <th
                        key={k}
                        aria-sort={
                          key === k
                            ? dir > 0
                              ? "ascending"
                              : "descending"
                            : "none"
                        }
                      >
                        <button
                          onClick={() => {
                            sort([k, key === k ? -dir : 1]);
                            go(0);
                          }}
                        >
                          {n}
                          {key === k ? dir > 0 ? " ↑" : " ↓" : <ArrowUpDown />}
                        </button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {orders.slice(page * 12, page * 12 + 12).map((x) => (
                    <tr key={x.id}>
                      <td>{x.id}</td>
                      <td>{x.sold}</td>
                      <td>{x.district}</td>
                      <td>{x.category}</td>
                      {[x.revenue, x.cost, x.profit].map((v, i) => (
                        <td key={i}>৳{num(v)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {!orders.length && (
              <p>No orders match. Try another ID or reset filters.</p>
            )}
            <div className="pages">
              <button
                aria-label="Previous page"
                disabled={!page}
                onClick={() => go(page - 1)}
              >
                <ChevronLeft />
              </button>
              {page + 1} of {pages}
              <button
                aria-label="Next page"
                disabled={page + 1 >= pages}
                onClick={() => go(page + 1)}
              >
                <ChevronRight />
              </button>
            </div>
          </section>
        ) : !a.orders ? (
          <section>
            No sales in this selection. Try another district or period.
          </section>
        ) : (
          <>
            <div className="cards">
              {keys.map((k, i) => {
                let Icon = icons[i];
                return (
                  <section key={k} title={fmt(a[k], k, true)}>
                    <div className="label">
                      <Icon style={{ color: colors[i] }} />
                      {labels[i]}
                    </div>
                    <strong>{fmt(a[k], k)}</strong>
                    <div className="label">
                      <Delta a={a[k]} b={b[k]} k={k} />
                      vs 2025
                    </div>
                    <Spark a={now.map((x) => x[k])} i={i} />
                  </section>
                );
              })}
            </div>
            <div className="charts">
              <Trend period={period} now={now} prev={prev} />
              <Mix
                xs={group(year("2026"), "category")}
                total={a.sales}
                choose={change(pick)}
                cats={cats}
              />
            </div>
            <section>
              <div className="row">
                <h2>District performance</h2>
                <button className="link" onClick={() => change(view)(true)}>
                  View orders <MoveRight />
                </button>
              </div>
              <div className="scroll">
                <table className="districts">
                  <thead>
                    <tr>
                      {[
                        "District",
                        "Revenue",
                        "Share",
                        "Orders",
                        "Gross profit",
                        "Margin",
                        "Revenue YoY",
                      ].map((t) => (
                        <th key={t}>{t}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {places.map((x) => (
                      <tr key={x.name}>
                        <td>
                          <button
                            className="link"
                            onClick={() => {
                              change(region)(x.name);
                              view(true);
                              window.scrollTo(0, 0);
                            }}
                          >
                            {x.name}
                          </button>
                        </td>
                        <td>৳{num(x.sales)}</td>
                        <td>
                          <meter value={x.sales} max={a.sales} />
                          {((100 * x.sales) / a.sales).toFixed(1)}%
                        </td>
                        <td>{x.orders}</td>
                        <td>৳{num(x.profit)}</td>
                        <td>{x.margin.toFixed(1)}%</td>
                        <td>
                          <Delta
                            a={x.sales}
                            b={
                              sum(
                                year("2025").filter(
                                  (r) => r.district === x.name,
                                ),
                              ).sales
                            }
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
        <footer>
          Prism / Retail intelligence　 ·　 Synthetic sales data, 2025–2026
        </footer>
      </main>
      <dialog aria-label="Metric definitions">
        <h2>About this report</h2>
        <p>
          Amounts are in Bangladeshi taka. K means thousand and M means million.
          Each order belongs to one category.
        </p>
        <p>
          Gross profit equals revenue minus cost of goods. Gross margin divides
          total gross profit by total revenue.
        </p>
        <p>
          Changes compare the same months in 2025. Margin changes are in
          percentage points (pp). A zero baseline has no growth rate.
        </p>
        <p>
          Choose a category to filter the report or a district in the table to
          inspect its orders. CSV includes every matched 2026 order across
          pages.
        </p>
        <form method="dialog">
          <button className="primary">Close</button>
        </form>
      </dialog>
    </>
  );
}
const root = createRoot(document.querySelector("#root"));
fetch("sales.json")
  .then((r) => r.json())
  .then((data) => root.render(<Dashboard {...data} />))
  .catch(() =>
    root.render(
      <p>
        Sales data unavailable.{" "}
        <button onClick={() => location.reload()}>Retry</button>
      </p>,
    ),
  );
