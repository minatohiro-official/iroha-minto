const usage = ["よく使っている", "ときどき使っている", "最近はあまり使っていない", "まだ使い始めていない"];
const concerns = ["特にありません", "更新・管理アプリの使い方", "スマホやPCでの見え方", "リンクやボタンの動作", "ページや内容の変更", "その他"];
const satisfactionScale = ["とても満足", "満足", "ふつう", "やや不満", "不満"];
const satisfactionQuestions = [
  { name: "overall", label: "ホームページ全体" },
  { name: "design", label: "デザイン・雰囲気" },
  { name: "usability", label: "スマホでの見やすさ" },
  { name: "communication", label: "制作中のやり取り" },
];
const satisfactionPath = "/satisfaction";
const satisfactionApi = "/api/satisfaction";
const satisfactionInbox = "/satisfaction/responses";
const headers = {
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "no-referrer",
  "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'",
};

const esc = (value) => String(value).replace(/[&<>"']/g, (c) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[c]);
const clean = (value, limit) => typeof value === "string" && value.trim().length <= limit ? value.trim() : null;
const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { ...headers, "Content-Type": "application/json; charset=utf-8" },
});
const html = (body, status = 200) => new Response(body, {
  status, headers: { ...headers, "Content-Type": "text/html; charset=utf-8" },
});

const css = `
:root{color-scheme:light;--ink:#183a32;--muted:#4a655e;--mint:#d7f2e5;--green:#175c48;--edge:#bed9cf;--white:#fff;--back:#eff8f3;font-family:system-ui,-apple-system,"Hiragino Sans","Yu Gothic",sans-serif}
*{box-sizing:border-box}
[hidden]{display:none!important}
body{margin:0;color:var(--ink);background:radial-gradient(ellipse at top right,#d5efe2,transparent 42rem),var(--back);line-height:1.65}
main{width:min(100% - 32px,680px);margin:40px auto}
main:has(form.card){width:min(100% - 32px,34rem)}
.brand{display:flex;align-items:center;gap:10px;font-weight:750;letter-spacing:.08em;font-size:.9rem}
.mark{display:grid;place-items:center;width:32px;height:32px;border-radius:10px;background:var(--green);color:white;font-size:1.2rem;line-height:1}
header{margin:0 0 20px}
h1{font-size:clamp(1.6rem,5vw,2.6rem);line-height:1.3;margin:17px 0 9px;letter-spacing:-.035em}
h2{font-size:clamp(1.2rem,4vw,1.55rem);line-height:1.45;margin:0 0 5px}
p{margin:0 0 14px}
.desc{color:var(--muted);font-size:.94rem}
.steps{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;padding:0;margin:0 0 12px;list-style:none}
.steps li{display:flex;align-items:center;justify-content:center;gap:6px;padding:8px 2px;border-radius:10px;background:#e4efe9;color:#425e55;font-size:.82rem;font-weight:650}
.steps li[aria-current=step]{background:var(--green);color:white}
.steps li.done{background:var(--mint);color:var(--green)}
.card{background:var(--white);padding:clamp(17px,4vw,32px);border:1px solid #cfe2d9;border-radius:18px;box-shadow:0 8px 24px #2b684711}
form.card{padding:clamp(14px,4vw,24px)}
fieldset{padding:0;border:0;margin:0;min-width:0}
legend{padding:0;font-size:clamp(1.2rem,4vw,1.55rem);line-height:1.45;font-weight:750;margin-bottom:5px}
.choices{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;width:min(100%,28rem);margin:10px 0 14px}
.choice{display:flex;align-items:center;gap:8px;min-height:44px;padding:7px 9px;border:1px solid var(--edge);border-radius:9px;cursor:pointer;font-weight:650;font-size:.9rem;line-height:1.45}
.choice:has(input:focus-visible){outline:3px solid #c78726;outline-offset:2px}
.choice:has(input:checked){background:var(--mint);border-color:var(--green)}
input[type=radio],input[type=checkbox]{accent-color:var(--green);width:17px;height:17px;flex:none;margin:0}
label.field{display:block;margin-top:16px;font-weight:650}
.optional{color:var(--muted);font-size:.8rem;font-weight:500;margin-left:6px}
input[type=text],textarea{display:block;width:100%;border:1px solid var(--edge);border-radius:9px;padding:10px 11px;font:inherit;background:white;color:var(--ink);margin-top:5px}
input[type=text]{max-width:21rem;min-height:44px}
textarea{max-width:26rem;min-height:76px;resize:vertical}
button,a.button{font:inherit;font-weight:700;min-height:44px;border:1px solid var(--green);border-radius:9px;background:var(--green);color:white;padding:8px 15px;cursor:pointer;text-decoration:none}
button.secondary,a.secondary{background:white;color:var(--green);border-color:var(--edge)}
button:disabled{opacity:.65;cursor:wait}
:focus-visible{outline:3px solid #c78726;outline-offset:3px}
.actions{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;margin-top:18px}
.reply{display:flex;align-items:center;gap:9px;margin:15px 0;cursor:pointer}
dl{margin:14px 0}
dl>div{padding:10px 0;border-bottom:1px solid #dbe7e0}
dt{font-weight:750;font-size:.88rem}
dd{margin:3px 0 0;white-space:pre-wrap;overflow-wrap:anywhere}
.error{margin:12px 0 0;color:#9b243c;font-weight:650}
footer{margin:15px 0;color:var(--muted);font-size:.8rem}
.ratings fieldset+fieldset{margin-top:16px}
.rating-choices{grid-template-columns:repeat(5,minmax(0,1fr))}
.rating-choices .choice{position:relative;justify-content:center;text-align:center;padding-inline:4px}
.rating-choices .choice:has(input:checked){box-shadow:inset 0 0 0 1px var(--green)}
.rating-choices input[type=radio]{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}
.ratings legend{font-size:1.12rem}
.records{display:grid;gap:12px}.records p{overflow-wrap:anywhere;white-space:pre-wrap}
@media(max-width:480px){main{margin:24px auto}.rating-choices{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:370px){.choices:not(.rating-choices){grid-template-columns:1fr;max-width:19rem}}
`;

function page(title, content, script = "") {
  return `<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>${title}｜イロハミント</title><style>${css}</style></head><body><main><header><div class="brand"><span class="mark" aria-hidden="true">✦</span> イロハミント</div><h1>${title}</h1></header>${content}<footer>© イロハミント</footer></main>${script ? `<script>${script}</script>` : ""}</body></html>`;
}

function choices(name, values, type, required = type === "radio") {
  return values.map((value, i) => `<label class="choice"><input type="${type}" name="${name}" value="${esc(value)}"${required && i === 0 ? " required" : ""}> <span>${esc(value)}</span></label>`).join("");
}

function formScript(api, questions = []) {
  return `
const form = document.querySelector("form");
const pages = [...form.querySelectorAll(".panel")];
const steps = [...document.querySelectorAll(".steps li")];
const error = document.querySelector("#error");
const review = document.querySelector("#review");
let active = 0;
const receiptId = crypto.randomUUID();
const questions = ${JSON.stringify(questions)};
function show(index) {
  active = index;
  pages.forEach((panel, i) => { panel.hidden = i !== index; });
  steps.forEach((step, i) => {
    step.toggleAttribute("aria-current", i === index);
    if (i === index) step.setAttribute("aria-current", "step");
    step.classList.toggle("done", i < index);
  });
  error.textContent = "";
  pages[index].querySelector("[tabindex]").focus();
}
function read() {
  const fields = new FormData(form);
  const common = { id: receiptId, name: fields.get("name").trim(),
    note: fields.get("note").trim(), reply: fields.has("reply") };
  if (questions.length) {
    return { ...common, ratings: Object.fromEntries(questions.map(({name}) => [name, fields.get(name)])) };
  }
  return { ...common, usage: fields.get("usage"), concerns: fields.getAll("concerns") };
}
function preview() {
  const data = read();
  const answers = questions.length
    ? questions.map(({name, label}) => [label, data.ratings[name] || "未選択"])
    : [["ホームページの利用状況", data.usage], ["困りごと", data.concerns.join("、") || "未選択"]];
  const lines = [
    ["活動名・サイト名", data.name || "未入力"],
    ...answers,
    ["補足・ご相談", data.note || "未入力"],
    ["返信希望", data.reply ? "希望する" : "希望なし"],
  ];
  review.replaceChildren(...lines.map(([key, value]) => {
    const row = document.createElement("div"), label = document.createElement("dt"), text = document.createElement("dd");
    label.textContent = key;
    text.textContent = value;
    row.append(label, text);
    return row;
  }));
}
form.addEventListener("click", (event) => {
  const action = event.target.closest("button")?.dataset.action;
  if (action === "back") show(active - 1);
  if (action !== "next") return;
  if (active === 0) {
    for (const required of pages[0].querySelectorAll("[required]")) {
      if (!required.reportValidity()) return;
    }
  }
  if (active === 1) {
    const name = form.elements.name;
    const hasName = Boolean(name.value.trim());
    name.setCustomValidity(form.elements.reply.checked && !hasName ? "返信をご希望の方は活動名・サイト名を入力してください。" : "");
    if (!name.reportValidity()) return;
    preview();
  }
  show(active + 1);
});
form.addEventListener("change", (event) => {
  const input = event.target;
  if (input.name !== "concerns" || !input.checked) return;
  for (const option of form.elements.concerns) {
    if (option !== input && (input.value === "特にありません" || option.value === "特にありません")) option.checked = false;
  }
});
form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (active !== 2) return;
  const button = document.querySelector("#send");
  if (button.disabled) return;
  button.disabled = true;
  pages[2].querySelector("[data-action=back]").disabled = true;
  button.textContent = "送信中…";
  error.textContent = "";
  try {
    const response = await fetch(${JSON.stringify(api)}, { method: "POST",
      headers: { "Content-Type": "application/json" }, body: JSON.stringify(read()) });
    const result = await response.json();
    if (!response.ok || !result.ok) throw new Error(result.error);
    form.reset();
    form.hidden = true;
    document.querySelector(".steps").hidden = true;
    const thanks = document.querySelector("#thanks");
    thanks.hidden = false;
    thanks.querySelector("h2").focus();
  } catch (failure) {
    error.textContent = "送信できませんでした。時間をおいて、もう一度お試しください。";
  } finally {
    button.disabled = false;
    pages[2].querySelector("[data-action=back]").disabled = false;
    button.textContent = "回答を送信する";
  }
});
`;
}

const formPage = page("公開後のご利用状況シート", `
<p class="desc">イロハミントで制作したホームページについて、最近のご利用状況をお聞かせください。選ぶだけでも回答できます（約1分）。</p>
<ol class="steps" aria-label="入力の進み具合"><li aria-current="step">1. 利用状況</li><li>2. 困りごと</li><li>3. 回答の確認</li></ol>
<form class="card">
  <section class="panel">
    <fieldset><legend tabindex="-1">最近、ホームページを使っていますか？</legend>
      <p class="desc">今の状況に近いものを1つ選んでください。</p>
      <div class="choices">${choices("usage", usage, "radio")}</div>
    </fieldset>
    <div class="actions"><button type="button" data-action="next">次へ</button></div>
  </section>
  <section class="panel" hidden>
    <fieldset><legend tabindex="-1">困ったことや気になることはありますか？</legend>
      <p class="desc">当てはまる項目を選んでください。複数選択できます。</p>
      <div class="choices">${choices("concerns", concerns, "checkbox")}</div>
    </fieldset>
    ${surveyDetails("例：スマホで写真が見切れる")}
  </section>
  ${reviewPanel("回答はイロハミントが公開後のサポートに使用します。")}
</form>
<section id="thanks" class="card" hidden><h2 tabindex="-1">ご回答ありがとうございました</h2><p>ホームページのご利用状況を受け付けました。</p></section>
`, formScript("/api/responses"));

function surveyDetails(placeholder) {
  return `
    <label class="field" for="note">補足・ご相談<span class="optional">任意</span></label>
    <textarea name="note" id="note" maxlength="1000" placeholder="${esc(placeholder)}"></textarea>
    <label class="field" for="name">活動名・サイト名<span class="optional">任意・返信を希望する場合は必須</span></label>
    <input id="name" name="name" type="text" maxlength="100">
    <label class="reply"><input name="reply" type="checkbox"> いつもの連絡先に返信を希望する</label>
    <div class="actions"><button type="button" class="secondary" data-action="back">もどる</button><button type="button" data-action="next">回答を確認する</button></div>`;
}

function reviewPanel(description) {
  return `
  <section class="panel" hidden>
    <h2 tabindex="-1">送信する内容を確認</h2>
    <dl id="review"></dl>
    <p class="desc">${description}</p>
    <div class="actions"><button type="button" class="secondary" data-action="back">もどる</button><button id="send" type="submit">回答を送信する</button></div>
    <p id="error" class="error" role="alert"></p>
  </section>`;
}

const satisfactionPage = page("公開直後の満足度アンケート", `
<p class="desc">イロハミントにホームページ制作をお任せいただき、ありがとうございます。完成したサイトを見た感想をお聞かせください（約1分）。</p>
<ol class="steps" aria-label="入力の進み具合"><li aria-current="step">1. 仕上がり</li><li>2. ご感想</li><li>3. 回答の確認</li></ol>
<form class="card">
  <section class="panel ratings">
    <h2 tabindex="-1">ホームページの仕上がりはいかがですか？</h2>
    <p class="desc">全体の満足度をお聞かせください。ほかの項目は任意です。</p>
    ${satisfactionQuestions.slice(0, 3).map(({ name, label }, i) => `
      <fieldset><legend>${label}${i > 0 ? '<span class="optional">任意</span>' : ""}</legend>
        <div class="choices rating-choices">${choices(name, satisfactionScale, "radio", i === 0)}</div>
      </fieldset>`).join("")}
    <div class="actions"><button type="button" data-action="next">次へ</button></div>
  </section>
  <section class="panel ratings" hidden>
    <fieldset><legend tabindex="-1">制作中のやり取りはいかがでしたか？<span class="optional">任意</span></legend>
      <div class="choices rating-choices">${choices("communication", satisfactionScale, "radio", false)}</div>
    </fieldset>
    ${surveyDetails("例：イメージに合っていたところ、公開直後に気になったところ")}
  </section>
  ${reviewPanel("回答はイロハミントが制作サービスの改善と公開後のサポートに使用します。")}
</form>
<section id="thanks" class="card" hidden><h2 tabindex="-1">ご回答ありがとうございました</h2><p>ホームページと制作についてのご感想を受け付けました。</p></section>
`, formScript(satisfactionApi, satisfactionQuestions));

function readMonthlyAnswers(data) {
  if (!usage.includes(data.usage) || !Array.isArray(data.concerns) || data.concerns.length > concerns.length ||
      data.concerns.some((item) => !concerns.includes(item)) ||
      (data.concerns.includes(concerns[0]) && data.concerns.length > 1)) return null;
  return { usage: data.usage, concerns: [...new Set(data.concerns)] };
}

function readSatisfactionAnswers(data) {
  const ratings = data.ratings;
  if (!ratings || !satisfactionScale.includes(ratings.overall)) return null;

  const answers = [];
  for (const { name } of satisfactionQuestions) {
    const rating = ratings[name] ?? null;
    if (rating !== null && !satisfactionScale.includes(rating)) return null;
    answers.push([name, rating]);
  }
  return { ratings: Object.fromEntries(answers) };
}

async function receive(request, env, prefix, readAnswers) {
  if (request.headers.get("Origin") !== new URL(request.url).origin ||
      !request.headers.get("Content-Type")?.startsWith("application/json")) {
    return json({ error: "Invalid request" }, 403);
  }
  const reader = request.body?.getReader();
  if (!reader) return json({ error: "Missing response" }, 400);
  const decoder = new TextDecoder();
  let bytes = 0;
  let raw = "";
  for (;;) {
    const part = await reader.read();
    if (part.done) break;
    bytes += part.value.byteLength;
    if (bytes > 8192) {
      await reader.cancel();
      return json({ error: "Response too large" }, 413);
    }
    raw += decoder.decode(part.value, { stream: true });
  }
  let data;
  try { data = JSON.parse(raw + decoder.decode()); } catch { return json({ error: "Invalid JSON" }, 400); }

  const name = clean(data?.name, 100);
  const note = clean(data?.note, 1000);
  if (typeof data?.id !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(data.id) ||
      name === null || note === null || typeof data.reply !== "boolean" || (data.reply && !name)) {
    return json({ error: "Invalid response" }, 400);
  }
  const answers = readAnswers(data);
  if (!answers) return json({ error: "Invalid response" }, 400);
  await env.RESPONSES.put(prefix + data.id, JSON.stringify({
    ...answers, name, note, reply: data.reply, createdAt: new Date().toISOString(),
  }), { onlyIf: { etagDoesNotMatch: "*" }, httpMetadata: { contentType: "application/json" } });
  return json({ ok: true });
}

const monthlyPrefix = "responses/";
const satisfactionPrefix = "satisfaction/";

async function inbox(request, env, satisfaction = false) {
  const title = satisfaction ? "満足度アンケートの回答一覧" : "回答一覧";
  const path = satisfaction ? satisfactionInbox : "/responses";
  const prefix = satisfaction ? satisfactionPrefix : monthlyPrefix;
  const formPath = satisfaction ? satisfactionPath : "/";
  const user = request.headers.get("oai-authenticated-user-id");
  const email = request.headers.get("oai-authenticated-user-email")?.toLowerCase();
  if (!user) {
    return html(page(title, `<a class="button" href="/signin-with-chatgpt?return_to=${encodeURIComponent(path)}" target="_top">管理者としてログインする</a>`), 403);
  }
  if (!env.ADMIN_EMAIL || email !== env.ADMIN_EMAIL.trim().toLowerCase()) {
    return html(page(title, '<p>回答一覧はイロハミントの管理者が確認できます。</p>'), 403);
  }

  let cursor;
  const records = [];
  do {
    const listing = await env.RESPONSES.list({ prefix, limit: 100, cursor });
    const responses = await Promise.all(listing.objects.map(async (object) => {
      const record = await env.RESPONSES.get(object.key);
      return record ? record.json() : null;
    }));
    records.push(...responses.filter(Boolean));
    cursor = listing.truncated ? listing.cursor : undefined;
  } while (cursor);
  records.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const items = records.map((item) => {
    const date = new Date(item.createdAt).toLocaleString("ja-JP", { timeZone: "Asia/Tokyo" });
    const answers = satisfaction
      ? satisfactionQuestions.map(({ name, label }) => [label, item.ratings[name] || "未選択"])
      : [["利用状況", item.usage], ["困りごと", item.concerns.join("、") || "未選択"]];
    answers.push(["補足・ご相談", item.note || "未入力"]);
    return `<article class="card"><h2>${esc(item.name || "活動名未入力")}</h2>
      <p class="desc">${esc(date)} · ${item.reply ? "返信希望あり" : "返信希望なし"}</p>
      <dl>${answers.map(([label, value]) => `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join("")}</dl></article>`;
  }).join("");
  let summary = `${records.length} 件の回答`;
  if (satisfaction && records.length) {
    const total = records.reduce((sum, item) => sum + satisfactionScale.length - satisfactionScale.indexOf(item.ratings.overall), 0);
    summary += ` · 全体の平均 ${(total / records.length).toFixed(1)} / 5`;
  }
  return html(page(title, `<p class="desc">${summary}</p><section class="records">${items || '<p class="card">まだ回答は届いていません。</p>'}</section><div class="actions"><a class="button secondary" href="${formPath}">回答フォームを開く</a></div>`));
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    try {
      if (pathname === "/" && request.method === "GET") return html(formPage);
      if (pathname === "/api/responses" && request.method === "POST") return await receive(request, env, monthlyPrefix, readMonthlyAnswers);
      if (pathname === "/responses" && request.method === "GET") return await inbox(request, env);
      if (pathname === satisfactionPath && request.method === "GET") return html(satisfactionPage);
      if (pathname === satisfactionApi && request.method === "POST") return await receive(request, env, satisfactionPrefix, readSatisfactionAnswers);
      if (pathname === satisfactionInbox && request.method === "GET") return await inbox(request, env, true);
      return new Response("Not found", { status: 404, headers });
    } catch {
      return pathname === "/api/responses" || pathname === satisfactionApi ? json({ error: "Unable to save response" }, 503) :
        html(page("読み込めませんでした", "<p>時間をおいて、もう一度お試しください。</p>"), 503);
    }
  },
};
