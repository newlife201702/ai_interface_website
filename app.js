/* eslint-disable no-use-before-define */
(() => {
  const $app = document.getElementById("app");
  const $btnRandom = document.getElementById("btnRandom");
  const $hash = () => (location.hash || "#/").replace(/^#/, "");

  /** 示例数据：请用你自己的接口信息替换（不要直接搬运站点的源码/文案/密钥）。 */
  const providers = [
    {
      id: "openai",
      name: "OpenAI 系列",
      category: "通用大模型",
      status: "可用",
      description: "对话、编程、图像与音频等能力的聚合入口（示例）。",
      baseUrl: "https://api.openai.com/v1",
      example: "curl https://api.openai.com/v1/chat/completions \\\n  -H \"Authorization: Bearer $OPENAI_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\"model\":\"gpt-4o-mini\",\"messages\":[{\"role\":\"user\",\"content\":\"你好\"}]}'",
      tags: ["Chat Completions", "Embeddings", "Vision"]
    },
    {
      id: "azure-openai",
      name: "Azure OpenAI",
      category: "通用大模型",
      status: "可用",
      description: "适配 Azure 的部署与鉴权方式（示例）。",
      baseUrl: "https://{resource}.openai.azure.com/openai/deployments/{deployment}",
      example: "curl \"https://{resource}.openai.azure.com/openai/deployments/{deployment}/chat/completions?api-version=2024-02-15-preview\" \\\n  -H \"api-key: $AZURE_OPENAI_API_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\"messages\":[{\"role\":\"user\",\"content\":\"你好\"}]}'",
      tags: ["api-version", "Deployments"]
    },
    {
      id: "claude",
      name: "Claude 系列",
      category: "通用大模型",
      status: "可用",
      description: "Anthropic Claude 风格的对话与工具调用（示例）。",
      baseUrl: "https://api.anthropic.com/v1",
      example: "curl https://api.anthropic.com/v1/messages \\\n  -H \"x-api-key: $ANTHROPIC_API_KEY\" \\\n  -H \"content-type: application/json\" \\\n  -H \"anthropic-version: 2023-06-01\" \\\n  -d '{\"model\":\"claude-3-5-sonnet\",\"max_tokens\":200,\"messages\":[{\"role\":\"user\",\"content\":\"你好\"}]}'",
      tags: ["Messages", "Tool Use"]
    },
    {
      id: "midjourney",
      name: "Midjourney",
      category: "图像生成",
      status: "示例",
      description: "用于生成与变体制作的入口（具体实现需你自己对接）。",
      baseUrl: "https://{your-gateway}/mj",
      example: "curl https://{your-gateway}/mj \\\n  -H \"Authorization: Bearer $YOUR_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\"prompt\":\"一只机器人猫，赛博朋克风\",\"mode\":\"v6\"}'",
      tags: ["Text to Image", "Upscale"]
    },
    {
      id: "suno",
      name: "Suno",
      category: "音乐生成",
      status: "示例",
      description: "音乐创作的聚合入口（示例）。",
      baseUrl: "https://{your-gateway}/suno",
      example: "curl https://{your-gateway}/suno \\\n  -H \"Authorization: Bearer $YOUR_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\"prompt\":\"lofi, rainy night\",\"tags\":[\"lofi\"]}'",
      tags: ["Lyrics", "Genre"]
    },
    {
      id: "luma",
      name: "Luma",
      category: "视频生成",
      status: "示例",
      description: "文本到视频/运动的对接入口（示例）。",
      baseUrl: "https://{your-gateway}/luma",
      example: "curl https://{your-gateway}/luma \\\n  -H \"Authorization: Bearer $YOUR_KEY\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\"prompt\":\"风吹过城市霓虹雨幕\",\"duration\":\"5s\"}'",
      tags: ["Video Gen", "Prompt"]
    }
  ];

  function uniqueCategories() {
    const set = new Set();
    for (const p of providers) set.add(p.category);
    return Array.from(set);
  }

  function escapeHtml(s) {
    return String(s)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function providerById(id) {
    return providers.find(p => p.id === id) || null;
  }

  function parseRoute() {
    // hash: #/apis 或 #/provider/openai
    const h = $hash();
    const parts = h.split("/").filter(Boolean);
    if (parts.length === 0) return { name: "home" };
    if (parts[0] === "apis") return { name: "apis" };
    if (parts[0] === "provider" && parts[1]) return { name: "provider", id: parts[1] };
    if (parts[0] === "about") return { name: "about" };
    if (parts[0] === "contact") return { name: "contact" };
    return { name: "home" };
  }

  function renderNavActive() {
    // 仅做轻量处理，不引入依赖
    const route = parseRoute();
    const map = { home: "#/", apis: "#/apis", about: "#/about" };
    const active = map[route.name] || "#/";
    document.querySelectorAll(".nav-link").forEach(a => {
      const isActive = a.getAttribute("href") === active;
      a.style.background = isActive ? "rgba(0,123,255,.08)" : "";
    });
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      toast("已复制到剪贴板");
    } catch {
      // 兜底：创建临时 textarea
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      toast("已复制到剪贴板");
    }
  }

  let toastTimer = null;
  function toast(msg) {
    const t = document.createElement("div");
    t.textContent = msg;
    t.className = "toast";
    document.body.appendChild(t);
    t.style.cssText = `
      position:fixed; left:50%; bottom:22px; transform:translateX(-50%);
      background: rgba(20,24,31,.92); color:#fff; padding:10px 14px;
      border-radius: 14px; font-weight: 800; z-index: 99;
      box-shadow: 0 18px 50px rgba(0,0,0,.25); max-width: min(560px, calc(100% - 24px));
    `;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.remove(), 1500);
  }

  function heroView({ q = "", category = "" } = {}) {
    const cats = uniqueCategories();
    const normalizedQ = q.trim().toLowerCase();
    const filtered = providers.filter(p => {
      const matchQ = !normalizedQ
        || p.name.toLowerCase().includes(normalizedQ)
        || p.description.toLowerCase().includes(normalizedQ)
        || p.tags.some(t => t.toLowerCase().includes(normalizedQ));
      const matchCat = !category || p.category === category;
      return matchQ && matchCat;
    });

    const stats = [
      { b: String(providers.length), s: "服务入口" },
      { b: String(cats.length), s: "分类" }
    ];

    return `
      <section class="hero">
        <div class="panel hero-left">
          <div class="kicker">聚合接口 · 统一入口 · 示例数据</div>
          <h1 class="hero-title">把常用的 AI 服务入口收拢到一个地方</h1>
          <p class="hero-desc">本项目是根据 "dmxapi.cn" 的信息架构与页面结构生成的模板：你可以替换数据源、接口地址与文案，实现自己的 API 聚合站。</p>

          <div class="searchbar" role="search">
            <input class="input" id="searchInput" value="${escapeHtml(q)}" placeholder="搜索：OpenAI / 图像生成 / embeddings..." autocomplete="off" />
            <button class="btn" type="button" id="btnSearch">搜索</button>
          </div>

          <div class="chip-row" id="chipRow">
            ${cats.map(c => `
              <button type="button" class="chip ${c === category ? "chip-active" : ""}" data-cat="${escapeHtml(c)}">${escapeHtml(c)}</button>
            `).join("")}
          </div>

          <div class="section" style="margin-top:14px">
            <div class="section-head">
              <div>
                <div class="section-title">快速列表</div>
                <div class="section-sub">${filtered.length} 个匹配结果</div>
              </div>
              <a class="nav-link" href="#/apis" style="padding:8px 10px; border-radius:12px;">查看全部</a>
            </div>
            <div class="grid">
              ${filtered.slice(0, 6).map(p => cardView(p, true)).join("")}
            </div>
          </div>
        </div>

        <div class="panel hero-right">
          <div class="stat-grid">
            ${stats.map(x => `
              <div class="stat">
                <b>${escapeHtml(x.b)}</b>
                <span>${escapeHtml(x.s)}</span>
              </div>
            `).join("")}
          </div>
          <div class="tip">
            建议你把真实的接口信息放到本地 app.js 或替换成你的后端接口。
            <br/>然后访问 #/provider/{id} 查看复制与调用示例。
          </div>
          <div class="empty" style="margin:0; border-style:solid;">
            <b style="display:block; margin-bottom:8px;">提示</b>
            此模板不会抓取原站的代码/密钥/文案，仅保留“布局与功能形态”。
          </div>
        </div>
      </section>
    `;
  }

  function cardView(p, small = false) {
    const pillColor = p.category.includes("图像") ? "var(--brand)" : "var(--brand)";
    const nameLine = p.name;
    return `
      <article class="card ${small ? "" : ""}" aria-label="服务卡片：${escapeHtml(nameLine)}">
        <div class="card-top">
          <div class="pill"><i style="background:${pillColor}"></i>${escapeHtml(p.category)}</div>
          <div class="muted" style="font-weight:850; font-size:12px;">${escapeHtml(p.status)}</div>
        </div>
        <div class="card-name">${escapeHtml(nameLine)}</div>
        <p class="card-desc">${escapeHtml(p.description)}</p>
        <div class="tag-row">
          ${p.tags.slice(0, 4).map(t => `<span class="tag">${escapeHtml(t)}</span>`).join("")}
        </div>
        <div class="card-actions">
          <a class="link-btn" href="#/provider/${escapeHtml(p.id)}">查看详情</a>
          <button class="ghost-btn" type="button" data-copy-base="${escapeHtml(p.baseUrl)}">复制 URL</button>
        </div>
      </article>
    `;
  }

  function apisView() {
    const list = providers.map(p => `
      <div class="panel list-item list-item-wrap list" style="padding:0; background:transparent; border:none; box-shadow:none;">
        <div class="panel list-item" style="box-shadow:none;">
          <div style="display:flex; gap: 14px; align-items:flex-start; justify-content: space-between;">
            <div style="min-width: 240px;">
              <div class="pill" style="margin-bottom:10px"><i></i>${escapeHtml(p.category)}</div>
              <div style="font-weight:1000; font-size:18px; letter-spacing:-.2px;">${escapeHtml(p.name)}</div>
              <p class="card-desc" style="margin-top:6px; min-height:auto">${escapeHtml(p.description)}</p>
              <div class="tag-row">
                ${p.tags.map(t => `<span class="tag">${escapeHtml(t)}</span>`).join("")}
              </div>
            </div>
            <div style="flex:1; max-width:420px;">
              <div class="code" aria-label="示例 Base URL">${escapeHtml(p.baseUrl)}</div>
              <div class="card-actions" style="margin-top:12px;">
                <a class="link-btn" href="#/provider/${escapeHtml(p.id)}">进入</a>
                <button class="ghost-btn" type="button" data-copy-base="${escapeHtml(p.baseUrl)}">复制</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `).join("");

    return `
      <section class="section">
        <div class="section-head">
          <div>
            <div class="section-title">接口列表</div>
            <div class="section-sub">按分类统一展示（示例数据，可替换）</div>
          </div>
          <a class="nav-link" href="#/" style="padding:8px 10px; border-radius:12px;">返回首页</a>
        </div>
        <div class="list">
          ${list}
        </div>
      </section>
    `;
  }

  function providerView(id) {
    const p = providerById(id);
    if (!p) {
      return `
        <div class="empty">
          未找到该服务：<b>${escapeHtml(id)}</b>
          <div style="margin-top:12px;">
            <a class="link-btn" href="#/apis" style="display:inline-block;">返回接口列表</a>
          </div>
        </div>
      `;
    }

    return `
      <section class="section">
        <div class="section-head">
          <div>
            <div class="section-title">服务详情</div>
            <div class="section-sub">${escapeHtml(p.category)} · ${escapeHtml(p.status)}</div>
          </div>
          <a class="nav-link" href="#/apis" style="padding:8px 10px; border-radius:12px;">返回列表</a>
        </div>

        <div class="details">
          <div class="panel details-left">
            <div style="font-size:22px; font-weight:1000; letter-spacing:-.3px;">${escapeHtml(p.name)}</div>
            <p class="hero-desc" style="margin-top:10px">${escapeHtml(p.description)}</p>

            <div class="section" style="margin-top:14px">
              <div style="font-weight:950; margin-bottom:10px">调用示例</div>
              <div class="code" aria-label="curl 示例">${escapeHtml(p.example)}</div>
              <div class="card-actions" style="margin-top:12px;">
                <button class="ghost-btn" type="button" data-copy-example="${escapeHtml(p.example)}">复制示例</button>
                <a class="link-btn" href="#/apis">继续浏览</a>
              </div>
            </div>
          </div>

          <div class="panel details-right">
            <div style="font-weight:950; margin-bottom:10px">关键信息</div>
            <div class="kv">
              <b>服务分类</b><span>${escapeHtml(p.category)}</span>
            </div>
            <div class="kv">
              <b>Base URL</b><span>${escapeHtml(p.baseUrl)}</span>
            </div>
            <div class="kv">
              <b>鉴权方式</b><span>请按你的实际网关/平台配置</span>
            </div>
            <div class="kv">
              <b>支持能力</b><span>${escapeHtml(p.tags.join(" / "))}</span>
            </div>

            <div class="section" style="margin-top:14px">
              <div style="font-weight:950; margin-bottom:10px">快捷操作</div>
              <div class="card-actions" style="display:grid; grid-template-columns: 1fr; gap: 10px;">
                <button class="btn" type="button" data-copy-base="${escapeHtml(p.baseUrl)}">复制 Base URL</button>
                <button class="btn btn-ghost" type="button" id="btnOpenNewTab">打开外部文档（占位）</button>
              </div>
              <div class="muted" style="margin-top:12px; font-weight:700; line-height:1.7; font-size:13px;">
                你可以在这里替换为真实文档链接，例如：控制台、SDK、OpenAPI 页面等。
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function aboutView() {
    return `
      <section class="section">
        <div class="panel" style="padding:18px;">
          <div style="font-weight:1000; font-size:20px; letter-spacing:-.2px;">关于这个模板</div>
          <p class="hero-desc" style="margin-top:10px">
            这个网站是为了帮助你快速搭建“AI 接口聚合站”的前端结构：首页（搜索 + 快速列表）、接口列表页、服务详情页。
            <br/>你可以把真实数据接到你的后端接口或替换本地数据源。
          </p>

          <div class="section">
            <div class="section-title">你需要替换的内容</div>
            <div class="section-sub" style="margin-top:6px;">按优先级从上到下替换即可</div>
            <div class="chip-row" style="margin-top:12px;">
              <span class="tag">真实服务列表（providers）</span>
              <span class="tag">Base URL 与调用示例</span>
              <span class="tag">文案与站点名称</span>
              <span class="tag">外部文档链接</span>
            </div>
          </div>

          <div style="margin-top:16px;">
            <a class="link-btn" href="#/apis">去接口列表</a>
          </div>
        </div>
      </section>
    `;
  }

  function contactView() {
    return `
      <section class="section">
        <div class="panel" style="padding:18px;">
          <div style="font-weight:1000; font-size:20px; letter-spacing:-.2px;">联系与支持（占位）</div>
          <p class="hero-desc" style="margin-top:10px">
            你可以在这里加入工单/邮箱/企业微信/表单收集等功能。
            <br/>当前模板不包含后端，仅保留页面位置。
          </p>
          <div style="margin-top:14px" class="code">
填写你的联系方式/接口对接文档地址
例如：support@example.com
          </div>
        </div>
      </section>
    `;
  }

  function render() {
    renderNavActive();
    const route = parseRoute();
    if (route.name === "home") {
      // 通过 URL 参数模拟搜索（可进一步改成真正表单提交）
      const url = new URL(location.href);
      const q = url.searchParams.get("q") || "";
      const category = url.searchParams.get("cat") || "";
      $app.innerHTML = heroView({ q, category });
    } else if (route.name === "apis") {
      $app.innerHTML = apisView();
    } else if (route.name === "provider") {
      $app.innerHTML = providerView(route.id);
    } else if (route.name === "about") {
      $app.innerHTML = aboutView();
    } else if (route.name === "contact") {
      $app.innerHTML = contactView();
    } else {
      $app.innerHTML = heroView({});
    }

    // 绑定事件（委托，避免反复渲染丢失）
    bindEvents();
  }

  function bindEvents() {
    const searchInput = document.getElementById("searchInput");
    const btnSearch = document.getElementById("btnSearch");
    const chipRow = document.getElementById("chipRow");

    if (searchInput && btnSearch) {
      if (!btnSearch.dataset.bound) {
        btnSearch.dataset.bound = "1";
        btnSearch.addEventListener("click", () => {
          const q = searchInput.value || "";
          const activeChip = chipRow?.querySelector(".chip-active");
          const cat = activeChip?.getAttribute("data-cat") || "";
          const url = new URL(location.href);
          url.searchParams.set("q", q.trim());
          if (cat) url.searchParams.set("cat", cat);
          else url.searchParams.delete("cat");
          location.href = url.toString().split("#")[0] + "#/";
        });
      }
    }

    if (chipRow && !chipRow.dataset.bound) {
      chipRow.dataset.bound = "1";
      chipRow.addEventListener("click", (e) => {
        const t = e.target;
        if (!(t instanceof HTMLElement)) return;
        if (!t.classList.contains("chip")) return;

        const q = searchInput?.value || "";
        const cat = t.getAttribute("data-cat") || "";
        const url = new URL(location.href);
        url.searchParams.set("q", q.trim());
        if (cat) url.searchParams.set("cat", cat);
        location.href = url.toString().split("#")[0] + "#/";
      });
    }

    if ($btnRandom && !$btnRandom.dataset.bound) {
      $btnRandom.dataset.bound = "1";
      $btnRandom.addEventListener("click", () => {
        const p = providers[Math.floor(Math.random() * providers.length)];
        location.href = `#/provider/${encodeURIComponent(p.id)}`;
      });
    }

    // 复制 Base URL / 示例
    if (!document.body.dataset.copyBound) {
      document.body.dataset.copyBound = "1";
      document.body.addEventListener("click", async (e) => {
        const t = e.target;
        if (!(t instanceof HTMLElement)) return;
        const copyBase = t.getAttribute("data-copy-base");
        const copyExample = t.getAttribute("data-copy-example");
        if (copyBase) {
          await copyText(copyBase);
        } else if (copyExample) {
          await copyText(copyExample);
        } else if (t && t.id === "btnOpenNewTab") {
          window.open("https://example.com", "_blank", "noopener");
          toast("外部文档链接（占位）");
        }
      });
    }
  }

  window.addEventListener("hashchange", () => {
    render();
  });

  // 首次渲染
  render();
})();

