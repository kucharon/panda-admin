(function () {
  var pages = ['pages/内容配置/index.html', 'pages/睡眠监测记录/index.html', 'pages/AB测试配置/index.html', 'pages/手动返款/index.html'];
  var stage = document.getElementById('stage');
  function show(i) { if (i >= 0 && i < pages.length) stage.src = pages[i]; }
  window.addEventListener('message', function (e) {
    var i = e.data && e.data.dshGo;
    if (typeof i === 'number') show(i);
  });
  show(0);
})();
