// Render a profile README.md into a GitHub-profile-like page (HTML).
// usage: node render.js in.md out.html [light|dark]
const fs = require('fs');
const { marked } = require('marked');
const { makeBadge } = require('badge-maker');
const si = require('simple-icons');

const [, , inp, out, theme = 'light'] = process.argv;
let md = fs.readFileSync(inp, 'utf8');

const dec = s => decodeURIComponent(s).replace(/--/g, '\u0000').replace(/__/g, '\u0001')
  .replace(/_/g, ' ').replace(/\u0000/g, '-').replace(/\u0001/g, '_');

// Replace shields.io static badges with locally generated equivalents (same library shields uses).
md = md.replace(/https:\/\/img\.shields\.io\/badge\/([^?)\s]+)(\?[^)\s]*)?/g, (m, path, q) => {
  const parts = path.replace(/--/g, '\u0002').split('-').map(p => p.replace(/\u0002/g, '--'));
  const color = parts.pop();
  const message = dec(parts.pop());
  const label = parts.length ? dec(parts.pop()) : '';
  const params = new URLSearchParams((q || '').slice(1));
  let logoBase64;
  const logo = params.get('logo');
  if (logo) {
    const key = 'si' + logo.charAt(0).toUpperCase() + logo.slice(1);
    const icon = si[key];
    if (icon) {
      const svg = icon.svg.replace('<svg ', `<svg fill="#${params.get('logoColor') === 'white' ? 'fff' : icon.hex}" `);
      logoBase64 = 'data:image/svg+xml;base64,' + Buffer.from(svg).toString('base64');
    }
  }
  const svg = makeBadge({ label, message, color: '#' + color, style: params.get('style') || 'flat', ...(logoBase64 ? { logoBase64 } : {}) });
  return 'data:image/svg+xml;base64,' + Buffer.from(svg).toString('base64');
});

const body = marked.parse(md, { gfm: true });
const css = fs.readFileSync(require.resolve(`github-markdown-css/github-markdown-${theme}.css`), 'utf8');
const dark = theme === 'dark';
const c = dark
  ? { bg: '#0d1117', fg: '#e6edf3', muted: '#8d96a0', border: '#30363d', header: '#010409', btn: '#21262d' }
  : { bg: '#ffffff', fg: '#1f2328', muted: '#59636e', border: '#d1d9e0', header: '#f6f8fa', btn: '#f6f8fa' };

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
${css}
*{box-sizing:border-box} body{margin:0;background:${c.bg};color:${c.fg};font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","Noto Sans",Helvetica,Arial,sans-serif;font-size:14px}
.top{background:${c.header};border-bottom:1px solid ${c.border};padding:16px 32px 0}
.top .row{display:flex;align-items:center;gap:12px;margin-bottom:14px}
.logo{width:32px;height:32px;border-radius:50%;background:${c.fg}}
.crumb{font-weight:600}
.tabs{display:flex;gap:22px;font-size:14px}
.tabs span{padding:8px 4px 10px;color:${c.fg}}
.tabs .on{border-bottom:2px solid #fd8c73;font-weight:600}
.wrap{max-width:1280px;margin:0 auto;padding:24px 32px;display:flex;gap:24px}
.side{width:296px;flex:none}
.avatar{width:296px;height:296px;border-radius:50%;border:1px solid ${c.border};background:linear-gradient(135deg,#2f6f5e,#9ccfb5);display:flex;align-items:center;justify-content:center;color:#fff;font-size:96px;font-weight:600;letter-spacing:-2px}
.name{font-size:26px;font-weight:600;margin:16px 0 0;line-height:1.25}
.handle{font-size:20px;color:${c.muted};font-weight:300}
.bio{margin:16px 0;font-size:16px}
.btn{display:block;text-align:center;padding:5px;border:1px solid ${c.border};border-radius:6px;background:${c.btn};font-weight:500;margin-bottom:16px}
.meta div{color:${c.muted};margin:6px 0}
.main{flex:1;min-width:0}
.card{border:1px solid ${c.border};border-radius:6px;padding:24px}
.card .fn{font-size:12px;color:${c.muted};margin-bottom:12px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace}
.markdown-body{background:transparent;font-size:16px}
.pinned{margin-top:24px}
.pinned h2{font-size:16px;font-weight:400;margin:0 0 8px}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.repo{border:1px solid ${c.border};border-radius:6px;padding:16px;height:110px}
.repo b{color:#4493f8} .repo p{color:${c.muted};font-size:12px;margin:8px 0}
</style></head><body>
<div class="top"><div class="row"><div class="logo"></div><span class="crumb">ivan-herrera</span></div>
<div class="tabs"><span class="on">Overview</span><span>Repositories</span><span>Projects</span><span>Packages</span><span>Stars</span></div></div>
<div class="wrap">
 <div class="side">
  <div class="avatar">IH</div>
  <div class="name">Ivan Herrera Olivares</div><div class="handle">ivan-herrera</div>
  <div class="bio">Founder, builder &amp; freelance embedded engineer. Low-power wireless, from silicon to app.</div>
  <div class="btn">Follow</div>
  <div class="meta"><div>📍 Antwerp, Belgium</div><div>🔗 your-site.example</div></div>
 </div>
 <div class="main">
  <div class="card"><div class="fn">ivan-herrera / README.md</div><article class="markdown-body">${body}</article></div>
  <div class="pinned"><h2>Pinned</h2><div class="grid">
   <div class="repo"><b>your-pinned-repo</b><p>Pinned repositories show up here</p></div>
   <div class="repo"><b>another-repo</b><p>Pick 2–6 that best show your work</p></div>
  </div></div>
 </div>
</div></body></html>`;
fs.writeFileSync(out, html);
