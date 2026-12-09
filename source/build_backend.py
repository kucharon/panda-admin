#!/usr/bin/env python3
"""把 pages/ 下的后台页面打包成单文件 ../后台原型.html。"""
from pathlib import Path
import base64
import re
import sys

ROOT = Path(__file__).resolve().parent
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT.parent / "后台原型.html"
PAGES = [("内容配置", 0), ("睡眠监测记录", 1), ("AB测试配置", 2), ("手动返款", 3)]

nav_css = (ROOT / "shared/nav.css").read_text()
nav_js = (ROOT / "shared/nav.js").read_text()


def inline(html, page_dir):
    html = html.replace('<link rel="stylesheet" href="../../shared/nav.css">',
                        "<style>" + nav_css + "</style>")
    for i, (_, idx) in enumerate(PAGES):
        tag = f'<script src="../../shared/nav.js" data-current="{idx}"></script>'
        if tag in html:
            html = html.replace(tag, f"<script>window.__DSH_CURRENT__={idx};</script><script>" + nav_js + "</script>")
            break

    def css(m):
        return "<style>" + (page_dir / m.group(1)).resolve().read_text() + "</style>"

    def js(m):
        return "<script>" + (page_dir / m.group(1)).resolve().read_text() + "</script>"

    html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', css, html)
    html = re.sub(r'<script src="([^"]+)"></script>', js, html)
    return html


pkgs = []
for name, i in PAGES:
    d = ROOT / "pages" / name
    html = inline((d / "index.html").read_text(), d)
    pkgs.append(base64.b64encode(html.encode("utf-8")).decode("ascii"))
    print("  打包 %-8s %6.1f KB" % (name, len(html.encode()) / 1024))

scripts = "\n".join('<script type="text/plain" data-pkg="%d">%s</script>' % (i, p) for i, p in enumerate(pkgs))
page = """<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>熊猫睡眠 · 后台原型</title><style>
html,body{margin:0;height:100%;background:#11151c}iframe{display:block;width:100vw;height:100vh;border:0}
</style></head><body><iframe id="stage" title="后台原型"></iframe>
__SCRIPTS__
<script>
(function(){
  var urls = []; var stage = document.getElementById('stage');
  function show(i){
    if(!urls[i]){
      var b64 = document.querySelector('script[data-pkg="'+i+'"]').textContent.trim();
      var bin = atob(b64), n = bin.length, bytes = new Uint8Array(n);
      for (var k = 0; k < n; k++) bytes[k] = bin.charCodeAt(k);
      var html = new TextDecoder('utf-8').decode(bytes);
      urls[i] = URL.createObjectURL(new Blob([html], {type:'text/html'}));
    }
    stage.src = urls[i];
  }
  window.addEventListener('message', function(e){
    var i = e.data && e.data.dshGo;
    if (typeof i === 'number' && i >= 0 && i < __N__) show(i);
  });
  show(0);
})();
</script></body></html>"""
page = page.replace("__SCRIPTS__", scripts).replace("__N__", str(len(PAGES)))
OUT.write_text(page)
print("输出", OUT, round(OUT.stat().st_size / 1024), "KB")
